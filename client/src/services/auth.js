const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000').replace(/\/$/, '');
const TOKEN_KEY = 'studyhub-auth-token';
const USER_KEY = 'studyhub-auth-user';

async function request(path, payload) {
  const isLogin = path === 'login';
  if (isLogin) signOut();

  const response = await fetch(`${API_BASE_URL}/api/auth/${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(body.error || 'Authentication request failed');
    error.status = response.status;
    error.fields = body.fields;
    throw error;
  }
  if (isLogin && (!body.token || !body.user || !['Student', 'Admin'].includes(body.user.role))) {
    signOut();
    throw new Error('Login response did not include a valid session');
  }
  if (body.token) {
    try { sessionStorage.setItem(TOKEN_KEY, body.token); }
    catch {
      signOut();
      if (isLogin) throw new Error('Login session could not be saved');
    }
  }
  if (body.user) {
    try { sessionStorage.setItem(USER_KEY, JSON.stringify(body.user)); }
    catch {
      signOut();
      if (isLogin) throw new Error('Login session could not be saved');
    }
  }
  return body;
}

export function signIn(credentials) {
  return request('login', credentials);
}

export function signUp(profile) {
  return request('register', profile);
}

export function getAuthToken() {
  try { return sessionStorage.getItem(TOKEN_KEY); } catch { return null; }
}

export function getAuthUser() {
  try {
    const value = sessionStorage.getItem(USER_KEY);
    return value ? JSON.parse(value) : null;
  } catch { return null; }
}

export function signOut() {
  try { sessionStorage.removeItem(TOKEN_KEY); } catch { /* Storage can be unavailable. */ }
  try { sessionStorage.removeItem(USER_KEY); } catch { /* Storage can be unavailable. */ }
}
