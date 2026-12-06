import { getAuthToken } from './auth.js';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000').replace(/\/$/, '');

async function request(path, options = {}) {
  const token = getAuthToken();
  const response = await fetch(`${API_BASE_URL}/api/admin${path}`, {
    ...options,
    headers: {
      ...(options.body ? { 'content-type': 'application/json' } : {}),
      ...(token ? { authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(body.error || 'Admin request failed');
    error.status = response.status;
    error.fields = body.fields;
    throw error;
  }
  return body.data;
}

export const getAdminOverview = () => request('/overview');
export const getAdminUniversities = () => request('/universities');
export const getAdminUser = (id) => request(`/users/${encodeURIComponent(id)}`);
export const getAdminUsers = (filters = {}) => {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) if (value !== '' && value != null) query.set(key, value);
  return request(`/users${query.size ? `?${query}` : ''}`);
};
export const updateAdminUserRole = (id, role) => request(`/users/${encodeURIComponent(id)}/role`, { method: 'PATCH', body: JSON.stringify({ role }) });
export const getAdminMaterials = (filters = {}) => {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) if (value !== '' && value != null) query.set(key, value);
  return request(`/materials${query.size ? `?${query}` : ''}`);
};
export const getAdminMaterial = (id) => request(`/materials/${encodeURIComponent(id)}`);
export const updateAdminMaterialStatus = (id, status) => request(`/materials/${encodeURIComponent(id)}/status`, { method: 'PATCH', body: JSON.stringify({ status }) });
export const getAdminSubjects = () => request('/subjects');
export const getAdminQuizzes = () => request('/quizzes');
export const getAdminQuiz = (id) => request(`/quizzes/${encodeURIComponent(id)}`);
export const createAdminQuiz = (quiz) => request('/quizzes', { method: 'POST', body: JSON.stringify(quiz) });
export const updateAdminQuiz = (id, quiz) => request(`/quizzes/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(quiz) });
