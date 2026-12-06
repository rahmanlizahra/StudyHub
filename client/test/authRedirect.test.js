import assert from 'node:assert/strict';
import test from 'node:test';
import { getPostLoginPath } from '../src/utils/authRedirect.js';

test('fresh Admin login response routes to the Admin Panel', () => {
  assert.equal(getPostLoginPath({ role: 'Admin' }), '/admin');
});

test('fresh Student login response routes to the Student Dashboard', () => {
  assert.equal(getPostLoginPath({ role: 'Student' }), '/dashboard');
});

test('unknown or missing roles do not enter a protected dashboard', () => {
  assert.equal(getPostLoginPath(null), '/login');
  assert.equal(getPostLoginPath({ role: 'Owner' }), '/login');
});
