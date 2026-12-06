export function getPostLoginPath(user) {
  if (user?.role === 'Admin') return '/admin';
  if (user?.role === 'Student') return '/dashboard';
  return '/login';
}
