import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import express from 'express';
import jwt from 'jsonwebtoken';
import { createRequireAuth } from '../src/middleware/requireAuth.js';
import { createUsersRouter } from '../src/routes/users.routes.js';

const secret = 'profile-test-jwt-secret-long-enough-12345';
const servers = new Set();

async function start(repository) {
  const app = express();
  app.use(express.json());
  app.use('/api', createUsersRouter(repository, createRequireAuth(secret)));
  const server = app.listen(0);
  servers.add(server);
  await new Promise((resolve, reject) => { server.once('listening', resolve); server.once('error', reject); });
  return `http://127.0.0.1:${server.address().port}`;
}

function authHeader(userId = 17) {
  return { authorization: `Bearer ${jwt.sign({ sub: String(userId), role: 'Student' }, secret, { algorithm: 'HS256' })}` };
}

afterEach(async () => {
  await Promise.all([...servers].map((server) => new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()))));
  servers.clear();
});

test('GET /api/users/me/quiz-attempts requires authentication', async () => {
  const baseUrl = await start({ findQuizAttempts: async () => [] });
  const response = await fetch(`${baseUrl}/api/users/me/quiz-attempts`);
  assert.equal(response.status, 401);
  assert.deepEqual(await response.json(), { error: 'Authentication required' });
});

test('GET /api/users/me/quiz-attempts uses only the authenticated user and returns safe attempt fields', async () => {
  let requestedUserId;
  const attempts = [{ attemptId: 8, quizTitle: 'Calculus Quiz', subjectName: 'Calculus', score: 8, totalQuestions: 10, percentage: 80, submittedAt: '2026-04-02T09:20:00.000Z' }];
  const baseUrl = await start({ findQuizAttempts: async (userId) => { requestedUserId = userId; return attempts; } });
  const response = await fetch(`${baseUrl}/api/users/me/quiz-attempts?userId=999`, { headers: authHeader(17) });
  assert.equal(response.status, 200);
  assert.equal(requestedUserId, 17);
  assert.deepEqual(await response.json(), { data: attempts });
});

test('GET /api/users/me/quiz-attempts returns an empty list for a user without attempts', async () => {
  const baseUrl = await start({ findQuizAttempts: async () => [] });
  const response = await fetch(`${baseUrl}/api/users/me/quiz-attempts`, { headers: authHeader() });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { data: [] });
});

test('GET /api/users/me/quiz-attempts hides database errors', async () => {
  const baseUrl = await start({ findQuizAttempts: async () => { throw new Error('private SQL details'); } });
  const response = await fetch(`${baseUrl}/api/users/me/quiz-attempts`, { headers: authHeader() });
  assert.equal(response.status, 500);
  assert.deepEqual(await response.json(), { error: 'Could not retrieve quiz history' });
});

test('GET /api/users/me requires authentication', async () => {
  const baseUrl = await start({ findProfile: async () => null });
  const response = await fetch(`${baseUrl}/api/users/me`);
  assert.equal(response.status, 401);
  assert.deepEqual(await response.json(), { error: 'Authentication required' });
});

test('GET /api/users/me returns only the authenticated user profile', async () => {
  let requestedId;
  const profile = { userId: 17, fullName: 'Example Student', email: 'student@example.com', universityId: 4, facultyId: 9, universityName: 'Study University', facultyName: 'Computing', major: 'Computer Science', studyYear: 2, role: 'Student', passwordHash: 'never-return-this' };
  const baseUrl = await start({ findProfile: async (id) => { requestedId = id; return profile; } });
  const response = await fetch(`${baseUrl}/api/users/me?userId=999`, { headers: authHeader(17) });
  assert.equal(response.status, 200);
  assert.equal(requestedId, 17);
  const body = await response.json();
  assert.deepEqual(body, { data: { userId: 17, fullName: 'Example Student', email: 'student@example.com', universityId: 4, facultyId: 9, universityName: 'Study University', facultyName: 'Computing', major: 'Computer Science', studyYear: 2, role: 'Student' } });
  assert.equal(JSON.stringify(body).includes('never-return-this'), false);
});

test('GET /api/users/me reports a missing profile', async () => {
  const baseUrl = await start({ findProfile: async () => null });
  const response = await fetch(`${baseUrl}/api/users/me`, { headers: authHeader(77) });
  assert.equal(response.status, 404);
  assert.deepEqual(await response.json(), { error: 'User profile not found' });
});

test('GET /api/users/me hides database errors', async () => {
  const baseUrl = await start({ findProfile: async () => { throw new Error('private SQL detail'); } });
  const response = await fetch(`${baseUrl}/api/users/me`, { headers: authHeader() });
  assert.equal(response.status, 500);
  assert.deepEqual(await response.json(), { error: 'Could not retrieve user profile' });
});

const validUpdate = { fullName: 'Updated Student', universityId: 4, facultyId: 9, major: 'Software Engineering', studyYear: 4 };

test('PUT /api/users/me requires authentication', async () => {
  const baseUrl = await start({ updateProfile: async () => { throw new Error('must not call'); } });
  const response = await fetch(`${baseUrl}/api/users/me`, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify(validUpdate) });
  assert.equal(response.status, 401);
});

test('PUT /api/users/me updates only allowed fields for the token user', async () => {
  let seenUserId;
  let seenProfile;
  const updated = { userId: 17, fullName: validUpdate.fullName, email: 'original@example.com', universityId: 4, facultyId: 9, universityName: 'Study University', facultyName: 'Computing', major: validUpdate.major, studyYear: 4, role: 'Student' };
  const baseUrl = await start({ updateProfile: async (id, profile) => { seenUserId = id; seenProfile = profile; return updated; } });
  const response = await fetch(`${baseUrl}/api/users/me?userId=999`, { method: 'PUT', headers: { ...authHeader(17), 'content-type': 'application/json' }, body: JSON.stringify({ ...validUpdate, userId: 999, email: 'attacker@example.com', role: 'Admin', passwordHash: 'not-allowed' }) });
  assert.equal(response.status, 200);
  assert.equal(seenUserId, 17);
  assert.deepEqual(seenProfile, validUpdate);
  const body = await response.json();
  assert.equal(body.data.email, 'original@example.com');
  assert.equal(body.data.role, 'Student');
  assert.equal('passwordHash' in body.data, false);
});

test('PUT /api/users/me rejects invalid fields before update', async () => {
  let called = false;
  const baseUrl = await start({ updateProfile: async () => { called = true; } });
  const response = await fetch(`${baseUrl}/api/users/me`, { method: 'PUT', headers: { ...authHeader(), 'content-type': 'application/json' }, body: JSON.stringify({ ...validUpdate, studyYear: 7 }) });
  assert.equal(response.status, 400);
  assert.ok((await response.json()).fields.studyYear);
  assert.equal(called, false);
});

test('PUT /api/users/me reports faculty/university mismatch safely', async () => {
  const baseUrl = await start({ updateProfile: async () => { const error = new Error('mismatch'); error.code = 'FACULTY_MISMATCH'; throw error; } });
  const response = await fetch(`${baseUrl}/api/users/me`, { method: 'PUT', headers: { ...authHeader(), 'content-type': 'application/json' }, body: JSON.stringify(validUpdate) });
  assert.equal(response.status, 400);
  assert.deepEqual((await response.json()).fields, { facultyId: 'Select a faculty for the selected university.' });
});

test('PUT /api/users/me handles missing users and database errors', async () => {
  const missingBase = await start({ updateProfile: async () => null });
  const missing = await fetch(`${missingBase}/api/users/me`, { method: 'PUT', headers: { ...authHeader(), 'content-type': 'application/json' }, body: JSON.stringify(validUpdate) });
  assert.equal(missing.status, 404);
  const failureBase = await start({ updateProfile: async () => { throw new Error('private sql details'); } });
  const failure = await fetch(`${failureBase}/api/users/me`, { method: 'PUT', headers: { ...authHeader(), 'content-type': 'application/json' }, body: JSON.stringify(validUpdate) });
  assert.equal(failure.status, 500);
  assert.deepEqual(await failure.json(), { error: 'Could not update user profile' });
});
