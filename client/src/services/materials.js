import { getAuthToken } from './auth.js';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000').replace(/\/$/, '');

async function request(path, options = {}) {
  const token = getAuthToken();
  if (!token) throw new Error('AUTHENTICATION_REQUIRED');
  const { raw = false, ...fetchOptions } = options;
  const response = await fetch(`${API_BASE_URL}/api/materials${path}`, {
    ...fetchOptions,
    headers: {
      ...(fetchOptions.body ? { 'content-type': 'application/json' } : {}),
      authorization: `Bearer ${token}`,
      ...fetchOptions.headers,
    },
  });
  if (raw) {
    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      const error = new Error(body.error || 'Could not retrieve the PDF');
      error.status = response.status;
      throw error;
    }
    return response.blob();
  }
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(body.error || 'Materials request failed');
    error.status = response.status;
    error.fields = body.fields;
    throw error;
  }
  return body.data;
}

export const listStudyMaterials = () => request('');
export const getStudyMaterialPdf = (materialId) => request(`/${encodeURIComponent(materialId)}/file`, { raw: true });
export const getStudyMaterialVotes = (materialId) => request(`/${encodeURIComponent(materialId)}/vote`);
export const setStudyMaterialVote = (materialId, voteValue) => request(`/${encodeURIComponent(materialId)}/vote`, {
  method: 'PUT', body: JSON.stringify({ voteValue }),
});
export const removeStudyMaterialVote = (materialId) => request(`/${encodeURIComponent(materialId)}/vote`, { method: 'DELETE' });
