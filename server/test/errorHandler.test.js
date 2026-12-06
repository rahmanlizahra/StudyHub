import assert from 'node:assert/strict';
import { test } from 'node:test';
import { errorHandler } from '../src/middleware/errorHandler.js';

function createResponse() {
  return {
    headersSent: false,
    statusCode: null,
    body: null,
    status(statusCode) {
      this.statusCode = statusCode;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
}

test('error handler uses a client error status and message', () => {
  const response = createResponse();

  errorHandler({ statusCode: 422, message: 'Invalid input' }, {}, response, () => {});

  assert.equal(response.statusCode, 422);
  assert.deepEqual(response.body, { error: 'Invalid input' });
});

test('error handler hides internal server error details', () => {
  const response = createResponse();
  const originalConsoleError = console.error;
  console.error = () => {};

  try {
    errorHandler(new Error('database password leaked'), {}, response, () => {});
  } finally {
    console.error = originalConsoleError;
  }

  assert.equal(response.statusCode, 500);
  assert.deepEqual(response.body, { error: 'Internal server error' });
});

test('error handler delegates when response headers were already sent', () => {
  const response = createResponse();
  response.headersSent = true;
  let forwardedError;

  errorHandler(new Error('late failure'), {}, response, (error) => {
    forwardedError = error;
  });

  assert.equal(forwardedError.message, 'late failure');
  assert.equal(response.statusCode, null);
  assert.equal(response.body, null);
});
