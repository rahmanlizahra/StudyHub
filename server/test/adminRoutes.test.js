import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import express from 'express';
import jwt from 'jsonwebtoken';
import { createRequireAuth } from '../src/middleware/requireAuth.js';
import { createAdminRouter } from '../src/routes/admin.routes.js';

const secret = 'admin-test-jwt-secret-long-enough-for-tests-123';
const servers = new Set();

async function start(repository, currentRole = 'Admin') {
  const app = express(); app.use(express.json());
  app.use('/api', createAdminRouter({ getRole: async () => currentRole, ...repository }, createRequireAuth(secret)));
  const server = app.listen(0); servers.add(server);
  await new Promise((resolve, reject) => { server.once('listening', resolve); server.once('error', reject); });
  return `http://127.0.0.1:${server.address().port}`;
}

const auth = (role = 'Admin', userId = 7) => ({ authorization: `Bearer ${jwt.sign({ sub: String(userId), role }, secret, { algorithm: 'HS256' })}` });

afterEach(async () => {
  await Promise.all([...servers].map((server) => new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()))));
  servers.clear();
});

test('student receives 403 on admin endpoints before repository access', async () => {
  let calls = 0;
  const base = await start(new Proxy({}, { get: () => async () => { calls += 1; return []; } }));
  const paths = [
    ['/api/admin/overview', 'GET'], ['/api/admin/users', 'GET'], ['/api/admin/users/3', 'GET'],
    ['/api/admin/users/3/role', 'PATCH'], ['/api/admin/materials', 'GET'], ['/api/admin/materials/3', 'GET'],
    ['/api/admin/materials/3/status', 'PATCH'], ['/api/admin/subjects', 'GET'], ['/api/admin/quizzes', 'GET'],
    ['/api/admin/quizzes/3', 'GET'], ['/api/admin/quizzes', 'POST'], ['/api/admin/quizzes/3', 'PUT'],
  ];
  for (const [path, method] of paths) {
    const response = await fetch(`${base}${path}`, { method, headers: { ...auth('Student'), 'content-type': 'application/json' }, body: ['PATCH','POST','PUT'].includes(method) ? '{}' : undefined });
    assert.equal(response.status, 403, `${method} ${path}`);
  }
  assert.equal(calls, 0);
});

test('unauthenticated clients are rejected and admins can read overview stats', async () => {
  const overview = { totalUsers: 12, totalStudents: 10, totalAdmins: 2, totalMaterials: 5, pendingMaterials: 1, totalQuizzes: 4, totalQuizAttempts: 9, recentActivity: [] };
  const base = await start({ getOverview: async () => overview });
  assert.equal((await fetch(`${base}/api/admin/overview`)).status, 401);
  const response = await fetch(`${base}/api/admin/overview`, { headers: auth() });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { data: overview });
});

test('an old Admin JWT cannot access admin APIs after its account is no longer Admin in SQL', async () => {
  const base = await start({ getOverview: async () => ({}) }, 'Student');
  const response = await fetch(`${base}/api/admin/overview`, { headers: auth('Admin') });
  assert.equal(response.status, 403);
});

test('admin user listing passes role, university, and search filters; invalid filters are rejected', async () => {
  let filters;
  const base = await start({ listUsers: async (value) => { filters = value; return [{ userId: 5, fullName: 'Student', role: 'Student' }]; } });
  const response = await fetch(`${base}/api/admin/users?search=Sam&role=Student&universityId=3`, { headers: auth() });
  assert.equal(response.status, 200);
  assert.deepEqual(filters, { search: 'Sam', role: 'Student', universityId: 3 });
  assert.equal(JSON.stringify(await response.json()).includes('passwordHash'), false);
  const invalid = await fetch(`${base}/api/admin/users?role=Owner`, { headers: auth() });
  assert.equal(invalid.status, 400);
});

test('admin can update material moderation status and invalid status is rejected', async () => {
  let updated;
  const material = { materialId: 22, title: 'Notes', status: 'Approved' };
  const base = await start({ updateMaterialStatus: async (id, status) => { updated = [id, status]; return true; }, getMaterial: async () => material });
  const response = await fetch(`${base}/api/admin/materials/22/status`, { method: 'PATCH', headers: { ...auth(), 'content-type': 'application/json' }, body: JSON.stringify({ status: 'Approved' }) });
  assert.equal(response.status, 200);
  assert.deepEqual(updated, [22, 'Approved']);
  const invalid = await fetch(`${base}/api/admin/materials/22/status`, { method: 'PATCH', headers: { ...auth(), 'content-type': 'application/json' }, body: JSON.stringify({ status: 'Deleted' }) });
  assert.equal(invalid.status, 400);
});

test('admin can create a validated quiz; invalid question data is rejected', async () => {
  let created;
  const quiz = { title: 'Quiz', subjectId: 2, questions: [{ questionText: 'Q?', optionA: 'A', optionB: 'B', optionC: 'C', optionD: 'D', correctAnswer: 'A' }] };
  const base = await start({ createQuiz: async (actorId, data) => { created = [actorId, data]; return { quizId: 14, ...data }; } });
  const response = await fetch(`${base}/api/admin/quizzes`, { method: 'POST', headers: { ...auth('Admin', 7), 'content-type': 'application/json' }, body: JSON.stringify(quiz) });
  assert.equal(response.status, 201);
  assert.equal(created[0], 7);
  assert.equal(created[1].subjectId, 2);
  const invalidQuiz = { ...quiz, questions: [{ ...quiz.questions[0], correctAnswer: 'E' }] };
  const invalid = await fetch(`${base}/api/admin/quizzes`, { method: 'POST', headers: { ...auth(), 'content-type': 'application/json' }, body: JSON.stringify(invalidQuiz) });
  assert.equal(invalid.status, 400);
});

test('role changes reject self-demotion and last-admin demotion safeguards', async () => {
  const base = await start({ updateUserRole: async (target, actor) => target === actor ? { error: 'SELF_ROLE_CHANGE' } : { error: 'LAST_ADMIN' } });
  const self = await fetch(`${base}/api/admin/users/7/role`, { method: 'PATCH', headers: { ...auth(), 'content-type': 'application/json' }, body: JSON.stringify({ role: 'Student' }) });
  assert.equal(self.status, 409);
  const last = await fetch(`${base}/api/admin/users/8/role`, { method: 'PATCH', headers: { ...auth(), 'content-type': 'application/json' }, body: JSON.stringify({ role: 'Student' }) });
  assert.equal(last.status, 409);
});
