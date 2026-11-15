// Provider boundary for Supabase or another trusted auth backend.
// Until configured, actions fail explicitly and no local session is fabricated.
let authProvider = null;

export const ACCOUNT_ROLES = Object.freeze({ STUDENT: 'student', ADMIN: 'admin' });

export function configureAuthProvider(provider) {
  authProvider = provider;
}

export async function signIn(credentials) {
  if (!authProvider?.signIn) throw new Error('AUTH_NOT_CONFIGURED');
  return authProvider.signIn(credentials);
}

export async function signUp(profile) {
  if (!authProvider?.signUp) throw new Error('AUTH_NOT_CONFIGURED');
  return authProvider.signUp({ ...profile, role: ACCOUNT_ROLES.STUDENT });
}
