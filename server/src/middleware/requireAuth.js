import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export function createRequireAuth(secret = env.jwtSecret) {
  return function requireAuth(request, response, next) {
    if (!secret || secret.length < 32) return response.status(503).json({ error: 'Authentication is not configured' });
    const authorization = request.get('authorization') || '';
    const match = /^Bearer\s+(.+)$/i.exec(authorization);
    if (!match) return response.status(401).json({ error: 'Authentication required' });
    try {
      request.auth = jwt.verify(match[1], secret, { algorithms: ['HS256'] });
      return next();
    } catch {
      return response.status(401).json({ error: 'Invalid or expired token' });
    }
  };
}

export const requireAuth = createRequireAuth();

export function requireRole(...allowedRoles) {
  return function authorizeRole(request, response, next) {
    if (!request.auth) return response.status(401).json({ error: 'Authentication required' });
    if (!allowedRoles.includes(request.auth.role)) return response.status(403).json({ error: 'Insufficient permissions' });
    return next();
  };
}
