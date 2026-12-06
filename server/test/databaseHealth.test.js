import assert from 'node:assert/strict';
import express from 'express';
import { after, before, test } from 'node:test';
import { createHealthRouter } from '../src/routes/health.routes.js';

let server;
let baseUrl;

async function startTestServer(checkDatabase) {
  const app = express();
  app.use('/api', createHealthRouter(checkDatabase));
  const testServer = app.listen(0);
  await new Promise((resolve, reject) => {
    testServer.once('listening', resolve);
    testServer.once('error', reject);
  });
  return testServer;
}

before(async () => {
  server = await startTestServer(async () => true);
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (server?.listening) {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
});

test('database health endpoint reports a successful connectivity check', async () => {
  const response = await fetch(`${baseUrl}/api/health/db`);

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: 'ok', database: 'connected' });
});

test('database health endpoint hides connection errors', async () => {
  const failingServer = await startTestServer(async () => {
    throw new Error('SQL login secret must not be returned');
  });
  const originalConsoleError = console.error;
  console.error = () => {};

  try {
    const response = await fetch(`http://127.0.0.1:${failingServer.address().port}/api/health/db`);
    const body = await response.json();

    assert.equal(response.status, 503);
    assert.deepEqual(body, { status: 'error', database: 'unavailable' });
    assert.doesNotMatch(JSON.stringify(body), /secret|login/i);
  } finally {
    console.error = originalConsoleError;
    await new Promise((resolve, reject) => {
      failingServer.close((error) => (error ? reject(error) : resolve()));
    });
  }
});
