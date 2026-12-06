import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { createAuthRouter } from '../src/routes/auth.routes.js';
import { createRequireAuth } from '../src/middleware/requireAuth.js';

const servers = new Set();
const secret = 'test-only-jwt-secret-that-is-long-enough-123';
const valid = { fullName: 'Test Student', email: 'STUDENT@example.com', password: 'StrongPassword1', universityId: 2, facultyId: 5, major: 'Computer Science', studyYear: 3 };

async function start(repository, middleware) {
  const app = express();
  app.use(express.json());
  app.use('/api', createAuthRouter(repository, secret));
  if (middleware) app.get('/protected', middleware, (req, res) => res.json({ sub: req.auth.sub, role: req.auth.role }));
  const server = app.listen(0);
  servers.add(server);
  await new Promise((resolve, reject) => { server.once('listening', resolve); server.once('error', reject); });
  return `http://127.0.0.1:${server.address().port}`;
}

afterEach(async () => {
  await Promise.all([...servers].map((server) => new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()))));
  servers.clear();
});

test('registration validates input and rejects faculty from another university', async () => {
  const base = await start({ facultyBelongsToUniversity: async () => false, findByEmail: async () => null });
  const bad = await fetch(`${base}/api/auth/register`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...valid, studyYear: 9 }) });
  assert.equal(bad.status, 400);
  assert.ok((await bad.json()).fields.studyYear);
  const mismatch = await fetch(`${base}/api/auth/register`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(valid) });
  assert.equal(mismatch.status, 400);
  assert.match((await mismatch.json()).error, /does not belong/);
});

test('registration hashes password, creates Student, and returns a verifiable JWT without password data', async () => {
  let inserted;
  const base = await start({
    facultyBelongsToUniversity: async () => true,
    findByEmail: async () => null,
    createStudent: async (data) => { inserted = data; return { userId: 21, ...data, passwordHash: undefined, role: 'Student' }; },
  });
  const response = await fetch(`${base}/api/auth/register`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(valid) });
  assert.equal(response.status, 201);
  const body = await response.json();
  assert.equal(inserted.email, 'student@example.com');
  assert.notEqual(inserted.passwordHash, valid.password);
  assert.equal(await bcrypt.compare(valid.password, inserted.passwordHash), true);
  assert.equal(body.user.passwordHash, undefined);
  assert.equal(body.user.password, undefined);
  assert.equal(jwt.verify(body.token, secret).role, 'Student');
});

test('registration reports duplicate email and database failures safely', async () => {
  const duplicateBase = await start({ facultyBelongsToUniversity: async () => true, findByEmail: async () => ({ userId: 1 }) });
  const duplicate = await fetch(`${duplicateBase}/api/auth/register`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(valid) });
  assert.equal(duplicate.status, 409);
  const failureBase = await start({ facultyBelongsToUniversity: async () => { throw new Error('db details'); } });
  const failed = await fetch(`${failureBase}/api/auth/register`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(valid) });
  assert.equal(failed.status, 500);
  assert.deepEqual(await failed.json(), { error: 'Registration failed' });
});

test('login rejects bad credentials, accepts Student and Admin roles, and issues token', async () => {
  const hash = await bcrypt.hash(valid.password, 4);
  let role = 'Admin';
  const base = await start({ findByEmail: async () => ({ userId: 9, fullName: 'Admin User', email: 'student@example.com', passwordHash: hash, universityId: 2, facultyId: 5, major: 'CS', studyYear: 2, role }) });
  const wrong = await fetch(`${base}/api/auth/login`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: valid.email, password: 'wrong-password' }) });
  assert.equal(wrong.status, 401);
  const response = await fetch(`${base}/api/auth/login`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: valid.email, password: valid.password }) });
  const body = await response.json();
  assert.equal(response.status, 200);
  assert.equal(body.user.role, 'Admin');
  assert.equal(body.user.passwordHash, undefined);
  assert.equal(jwt.verify(body.token, secret).role, role);
  role = 'Student';
});

test('each new login reflects the current database role in its response and JWT', async () => {
  const hash = await bcrypt.hash(valid.password, 4);
  let currentRole = 'Student';
  const base = await start({ findByEmail: async () => ({
    userId: 18, fullName: 'Role Sync User', email: valid.email, passwordHash: hash,
    universityId: 2, facultyId: 5, major: 'Computer Science', studyYear: 3, role: currentRole,
  }) });

  async function login() {
    return fetch(`${base}/api/auth/login`, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: valid.email, password: valid.password }),
    });
  }

  const studentResponse = await login();
  const studentSession = await studentResponse.json();
  assert.equal(studentResponse.status, 200);
  assert.equal(studentSession.user.role, 'Student');
  assert.equal(jwt.verify(studentSession.token, secret).role, 'Student');

  currentRole = 'Admin';
  const adminResponse = await login();
  const adminSession = await adminResponse.json();
  assert.equal(adminResponse.status, 200);
  assert.equal(adminSession.user.role, 'Admin');
  assert.equal(jwt.verify(adminSession.token, secret).role, 'Admin');
});

test('JWT middleware rejects missing/invalid tokens and accepts a valid token', async () => {
  const base = await start({}, createRequireAuth(secret));
  assert.equal((await fetch(`${base}/protected`)).status, 401);
  assert.equal((await fetch(`${base}/protected`, { headers: { authorization: 'Bearer invalid' } })).status, 401);
  const token = jwt.sign({ sub: '4', role: 'Student' }, secret, { algorithm: 'HS256', expiresIn: '2h' });
  const accepted = await fetch(`${base}/protected`, { headers: { authorization: `Bearer ${token}` } });
  assert.equal(accepted.status, 200);
  assert.deepEqual(await accepted.json(), { sub: '4', role: 'Student' });
});
