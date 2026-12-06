import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createDatabaseConfig, getSafeDatabaseErrorDetails } from '../src/config/database.js';

const validSettings = {
  DB_SERVER: 'localhost',
  DB_PORT: '1433',
  DB_NAME: 'StudyHub',
  DB_USER: 'studyhub_test_user',
  DB_PASSWORD: 'test-password-only',
};

test('database config maps SQL Server settings from environment values', () => {
  const config = createDatabaseConfig({
    ...validSettings,
    DB_ENCRYPT: 'true',
    DB_TRUST_SERVER_CERTIFICATE: 'false',
  });

  assert.deepEqual(config, {
    server: 'localhost',
    port: 1433,
    database: 'StudyHub',
    user: 'studyhub_test_user',
    password: 'test-password-only',
    options: { encrypt: true, trustServerCertificate: false },
  });
});

test('database config supports a named instance and blank port', () => {
  const config = createDatabaseConfig({
    ...validSettings,
    DB_PORT: '',
    DB_INSTANCE_NAME: 'SQLEXPRESS',
  });

  assert.equal(config.port, undefined);
  assert.equal(config.options.instanceName, 'SQLEXPRESS');
});

test('database config reports missing setting names without exposing values', () => {
  assert.throws(
    () => createDatabaseConfig({ DB_PASSWORD: 'do-not-print-this-password' }),
    (error) => {
      assert.match(error.message, /DB_SERVER/);
      assert.match(error.message, /DB_NAME/);
      assert.match(error.message, /DB_USER/);
      assert.doesNotMatch(error.message, /do-not-print-this-password/);
      return true;
    },
  );
});

test('database config rejects invalid ports and boolean settings', () => {
  assert.throws(() => createDatabaseConfig({ ...validSettings, DB_PORT: '70000' }), /DB_PORT/);
  assert.throws(() => createDatabaseConfig({ ...validSettings, DB_ENCRYPT: 'sometimes' }), /DB_ENCRYPT/);
});

test('database diagnostics redact the login, password, and password-like values', () => {
  const details = getSafeDatabaseErrorDetails(
    { code: 'ELOGIN', message: "Login failed for studyhub_app; password=not-safe-to-log" },
    { DB_USER: 'studyhub_app', DB_PASSWORD: 'not-safe-to-log' },
  );

  assert.equal(details.code, 'ELOGIN');
  assert.doesNotMatch(details.message, /studyhub_app|not-safe-to-log/i);
  assert.match(details.message, /\[REDACTED\]/);
});
