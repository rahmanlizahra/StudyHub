import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import express from 'express';
import { createAcademicRouter } from '../src/routes/academic.routes.js';

const servers = new Set();

async function start(database) {
  const app = express();
  app.use('/api', createAcademicRouter(database));
  const server = app.listen(0);
  servers.add(server);
  await new Promise((resolve, reject) => {
    server.once('listening', resolve);
    server.once('error', reject);
  });
  return `http://127.0.0.1:${server.address().port}`;
}

afterEach(async () => {
  await Promise.all([...servers].map((server) => new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  })));
  servers.clear();
});

test('GET /universities returns SQL-shaped university data', async () => {
  const baseUrl = await start({ listUniversities: async () => [{ universityId: 7, name: 'Example University' }] });
  const response = await fetch(`${baseUrl}/api/universities`);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { data: [{ universityId: 7, name: 'Example University' }] });
});

test('GET university faculties returns 400 for invalid IDs and 404 for missing university', async () => {
  const baseUrl = await start({ universityExists: async () => false, listFaculties: async () => [] });
  const invalid = await fetch(`${baseUrl}/api/universities/abc/faculties`);
  assert.equal(invalid.status, 400);
  assert.deepEqual(await invalid.json(), { error: 'universityId must be a positive integer' });
  const missing = await fetch(`${baseUrl}/api/universities/42/faculties`);
  assert.equal(missing.status, 404);
  assert.deepEqual(await missing.json(), { error: 'University not found' });
});

test('GET university faculties only asks for the requested university', async () => {
  const seen = [];
  const baseUrl = await start({
    universityExists: async (id) => id === 7,
    listFaculties: async (id) => { seen.push(id); return [{ facultyId: 3, universityId: id, name: 'Computing' }]; },
  });
  const response = await fetch(`${baseUrl}/api/universities/7/faculties`);
  assert.equal(response.status, 200);
  assert.deepEqual(seen, [7]);
  assert.deepEqual(await response.json(), { data: [{ facultyId: 3, universityId: 7, name: 'Computing' }] });
});

test('GET faculty subjects returns 400 for invalid IDs and 404 for missing faculty', async () => {
  const baseUrl = await start({ facultyExists: async () => false, listSubjects: async () => [] });
  const invalid = await fetch(`${baseUrl}/api/faculties/0/subjects`);
  assert.equal(invalid.status, 400);
  const missing = await fetch(`${baseUrl}/api/faculties/42/subjects`);
  assert.equal(missing.status, 404);
  assert.deepEqual(await missing.json(), { error: 'Faculty not found' });
});

test('database errors return a generic 500 response', async () => {
  const baseUrl = await start({ listUniversities: async () => { throw new Error('private driver detail'); } });
  const response = await fetch(`${baseUrl}/api/universities`);
  assert.equal(response.status, 500);
  assert.deepEqual(await response.json(), { error: 'Database request failed' });
});
