import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { mkdtemp, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import express from 'express';
import jwt from 'jsonwebtoken';
import { createRequireAuth } from '../src/middleware/requireAuth.js';
import { createMaterialsRouter } from '../src/routes/materials.routes.js';
import { createAdminRouter } from '../src/routes/admin.routes.js';

const secret = 'materials-test-jwt-secret-long-enough-for-tests-456';
const servers = new Set();
const storageDirs = new Set();

function createRepository() {
  const materials = new Map();
  const roles = new Map([[1, 'Student'], [2, 'Admin']]);
  let nextId = 1;
  return {
    roles,
    async getRole(userId) { return roles.get(userId) || null; },
    async getUploadProfile(userId) {
      if (!roles.has(userId)) return null;
      return { role: roles.get(userId), universityId: 4, facultyId: 8, major: 'Mathematics' };
    },
    async subjectBelongsToFaculty(subjectId, facultyId) { return subjectId === 21 && facultyId === 8; },
    async createMaterial(material, upload) {
      const materialId = nextId++;
      materials.set(materialId, { materialId, ...material, status: 'Pending', upload: { ...upload, fileType: 'application/pdf' } });
      return { materialId, title: material.title, status: 'Pending' };
    },
    async listApproved() {
      return [...materials.values()].filter((item) => item.status === 'Approved').map(({ upload, status, ...item }) => ({ id: item.materialId, title: item.title }));
    },
    async getFile(materialId) {
      const item = materials.get(materialId);
      return item ? { status: item.status, ...item.upload } : null;
    },
    async listMaterials({ status }) {
      return [...materials.values()].filter((item) => !status || item.status === status).map(({ materialId, title, status: materialStatus }) => ({ materialId, title, status: materialStatus }));
    },
    async getMaterial(materialId) {
      const item = materials.get(materialId);
      return item ? { materialId, title: item.title, status: item.status, fileName: item.upload.fileName } : null;
    },
    async updateMaterialStatus(materialId, status) {
      const item = materials.get(materialId);
      if (!item) return false;
      item.status = status;
      return true;
    },
  };
}

function createVotingRepository() {
  const roles = new Map([[1, 'Student'], [2, 'Admin'], [3, 'Student']]);
  const materials = new Map([[10, 'Approved'], [11, 'Pending']]);
  const votes = new Map();
  function getState(materialId, userId) {
    const materialVotes = [...votes.entries()].filter(([key]) => key.startsWith(`${materialId}:`)).map(([, value]) => value);
    return {
      likes: materialVotes.filter((value) => value === 1).length,
      dislikes: materialVotes.filter((value) => value === -1).length,
      userVote: votes.get(`${materialId}:${userId}`) ?? null,
    };
  }
  return {
    async getVoteState(materialId, userId) {
      if (materials.get(materialId) !== 'Approved') return null;
      if (roles.get(userId) !== 'Student') return { error: 'NOT_STUDENT' };
      return getState(materialId, userId);
    },
    async setVote(materialId, userId, voteValue) {
      if (roles.get(userId) !== 'Student') return { error: 'NOT_STUDENT' };
      if (materials.get(materialId) !== 'Approved') return null;
      votes.set(`${materialId}:${userId}`, voteValue);
      return getState(materialId, userId);
    },
    async removeVote(materialId, userId) {
      if (roles.get(userId) !== 'Student') return { error: 'NOT_STUDENT' };
      if (!materials.has(materialId)) return null;
      votes.delete(`${materialId}:${userId}`);
      return getState(materialId, userId);
    },
  };
}

async function start(repository = createRepository()) {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'studyhub-material-test-'));
  storageDirs.add(directory);
  const app = express();
  app.use(express.json());
  const auth = createRequireAuth(secret);
  app.use('/api', createMaterialsRouter(repository, auth, directory));
  app.use('/api', createAdminRouter(repository, auth));
  const server = app.listen(0);
  servers.add(server);
  await new Promise((resolve, reject) => { server.once('listening', resolve); server.once('error', reject); });
  return { base: `http://127.0.0.1:${server.address().port}`, repository };
}

function headers(userId = 1, role = 'Student') {
  return { authorization: `Bearer ${jwt.sign({ sub: String(userId), role }, secret, { algorithm: 'HS256' })}` };
}

function form(fileName = 'lecture.pdf', content = Buffer.from('%PDF-1.4\nStudyHub test PDF\n%%EOF'), type = 'application/pdf') {
  const data = new FormData();
  data.append('title', 'Calculus notes');
  data.append('subjectId', '21');
  data.append('studyYear', '2');
  data.append('language', 'en');
  data.append('category', 'lecture-notes');
  data.append('description', 'Integration notes');
  data.append('userId', '999'); // Must be ignored; identity comes from the verified token.
  data.append('file', new Blob([content], { type }), fileName);
  return data;
}

afterEach(async () => {
  await Promise.all([...servers].map((server) => new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()))));
  servers.clear();
  await Promise.all([...storageDirs].map((directory) => rm(directory, { recursive: true, force: true })));
  storageDirs.clear();
});

test('student uploads a valid PDF as pending; pending material is hidden from students and visible to admins', async () => {
  const { base, repository } = await start();
  const response = await fetch(`${base}/api/materials`, { method: 'POST', headers: headers(), body: form() });
  assert.equal(response.status, 201);
  const uploaded = (await response.json()).data;
  assert.deepEqual(uploaded, { materialId: 1, title: 'Calculus notes', status: 'Pending' });
  assert.equal(repository.listApproved && (await repository.listApproved()).length, 0);
  assert.equal((await fetch(`${base}/api/materials/1/file`, { headers: headers() })).status, 404);
  const adminList = await fetch(`${base}/api/admin/materials?status=Pending`, { headers: headers(2, 'Admin') });
  assert.equal(adminList.status, 200);
  assert.equal((await adminList.json()).data.length, 1);
});

test('upload rejects invalid file types, invalid PDF signatures, and files over 20 MB', async () => {
  const { base } = await start();
  let response = await fetch(`${base}/api/materials`, { method: 'POST', headers: headers(), body: form('notes.txt', Buffer.from('plain text'), 'text/plain') });
  assert.equal(response.status, 400);
  response = await fetch(`${base}/api/materials`, { method: 'POST', headers: headers(), body: form('fake.pdf', Buffer.from('not a PDF')) });
  assert.equal(response.status, 400);
  response = await fetch(`${base}/api/materials`, { method: 'POST', headers: headers(), body: form('large.pdf', Buffer.alloc(20 * 1024 * 1024 + 1, 65)) });
  assert.equal(response.status, 413);
});

test('admin approval makes a PDF visible and readable; rejection removes student access', async () => {
  const { base } = await start();
  let response = await fetch(`${base}/api/materials`, { method: 'POST', headers: headers(), body: form() });
  assert.equal(response.status, 201);
  response = await fetch(`${base}/api/admin/materials/1/status`, { method: 'PATCH', headers: { ...headers(2, 'Admin'), 'content-type': 'application/json' }, body: JSON.stringify({ status: 'Approved' }) });
  assert.equal(response.status, 200);
  const list = await fetch(`${base}/api/materials`, { headers: headers() });
  assert.equal((await list.json()).data.length, 1);
  const pdf = await fetch(`${base}/api/materials/1/file`, { headers: headers() });
  assert.equal(pdf.status, 200);
  assert.match(pdf.headers.get('content-type'), /application\/pdf/);
  assert.match(Buffer.from(await pdf.arrayBuffer()).toString('ascii'), /^%PDF-/);
  response = await fetch(`${base}/api/admin/materials/1/status`, { method: 'PATCH', headers: { ...headers(2, 'Admin'), 'content-type': 'application/json' }, body: JSON.stringify({ status: 'Rejected' }) });
  assert.equal(response.status, 200);
  assert.equal((await (await fetch(`${base}/api/materials`, { headers: headers() })).json()).data.length, 0);
  assert.equal((await fetch(`${base}/api/materials/1/file`, { headers: headers() })).status, 404);
  assert.equal((await fetch(`${base}/api/materials/1/file`, { headers: headers(2, 'Admin') })).status, 200);
});

test('materials upload, listing, and file routes require authentication; students cannot upload as another role', async () => {
  const { base, repository } = await start();
  assert.equal((await fetch(`${base}/api/materials`)).status, 401);
  assert.equal((await fetch(`${base}/api/materials`, { method: 'POST', body: form() })).status, 401);
  assert.equal((await fetch(`${base}/api/materials/1/file`)).status, 401);
  const response = await fetch(`${base}/api/materials`, { method: 'POST', headers: headers(2, 'Student'), body: form() });
  assert.equal(response.status, 403);
  assert.equal((await repository.listApproved()).length, 0);
});

test('material upload validates required metadata and subject faculty relationship', async () => {
  const { base } = await start();
  const noTitle = form();
  noTitle.set('title', '');
  let response = await fetch(`${base}/api/materials`, { method: 'POST', headers: headers(), body: noTitle });
  assert.equal(response.status, 400);
  const wrongSubject = form();
  wrongSubject.set('subjectId', '22');
  response = await fetch(`${base}/api/materials`, { method: 'POST', headers: headers(), body: wrongSubject });
  assert.equal(response.status, 400);
});

test('students can like, change to dislike, and remove one SQL-backed vote per approved material', async () => {
  const { base } = await start(createVotingRepository());
  const vote = (userId, voteValue) => fetch(`${base}/api/materials/10/vote`, {
    method: 'PUT', headers: { ...headers(userId), 'content-type': 'application/json' }, body: JSON.stringify({ voteValue }),
  });

  let response = await fetch(`${base}/api/materials/10/vote`, { headers: headers(1) });
  assert.deepEqual((await response.json()).data, { likes: 0, dislikes: 0, userVote: null });
  response = await vote(1, 1);
  assert.equal(response.status, 200);
  assert.deepEqual((await response.json()).data, { likes: 1, dislikes: 0, userVote: 1 });
  response = await vote(1, 1);
  assert.equal((await response.json()).data.likes, 1);
  response = await vote(3, 1);
  assert.deepEqual((await response.json()).data, { likes: 2, dislikes: 0, userVote: 1 });
  response = await vote(1, -1);
  assert.deepEqual((await response.json()).data, { likes: 1, dislikes: 1, userVote: -1 });
  response = await fetch(`${base}/api/materials/10/vote`, { method: 'DELETE', headers: headers(1) });
  assert.deepEqual((await response.json()).data, { likes: 1, dislikes: 0, userVote: null });
});

test('voting requires authentication, accepts only students, and rejects unapproved materials', async () => {
  const { base } = await start(createVotingRepository());
  assert.equal((await fetch(`${base}/api/materials/10/vote`, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: '{"voteValue":1}' })).status, 401);
  const admin = await fetch(`${base}/api/materials/10/vote`, { method: 'PUT', headers: { ...headers(2, 'Admin'), 'content-type': 'application/json' }, body: JSON.stringify({ voteValue: 1 }) });
  assert.equal(admin.status, 403);
  const adminRead = await fetch(`${base}/api/materials/10/vote`, { headers: headers(2, 'Admin') });
  assert.equal(adminRead.status, 403);
  const pending = await fetch(`${base}/api/materials/11/vote`, { method: 'PUT', headers: { ...headers(), 'content-type': 'application/json' }, body: JSON.stringify({ voteValue: -1 }) });
  assert.equal(pending.status, 404);
  const invalid = await fetch(`${base}/api/materials/10/vote`, { method: 'PUT', headers: { ...headers(), 'content-type': 'application/json' }, body: JSON.stringify({ voteValue: 0 }) });
  assert.equal(invalid.status, 400);
});
