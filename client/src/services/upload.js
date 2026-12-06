import { getAuthToken } from './auth.js';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000').replace(/\/$/, '');

export async function uploadStudyMaterial(metadata, file) {
  const token = getAuthToken();
  if (!token) throw new Error('AUTHENTICATION_REQUIRED');
  const form = new FormData();
  for (const [key, value] of Object.entries(metadata)) form.append(key, String(value ?? ''));
  form.append('file', file);
  const response = await fetch(`${API_BASE_URL}/api/materials`, {
    method: 'POST', headers: { authorization: `Bearer ${token}` }, body: form,
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(body.error || 'Material upload failed');
    error.status = response.status;
    error.fields = body.fields;
    throw error;
  }
  return body.data;
}
