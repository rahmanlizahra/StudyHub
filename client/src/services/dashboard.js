import { getAuthToken } from './auth.js';

const unavailable = () => { throw new Error('DASHBOARD_NOT_CONFIGURED'); };

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000').replace(/\/$/, '');

export async function getStudentProfile() {
  const token = getAuthToken();
  if (!token) throw new Error('AUTHENTICATION_REQUIRED');
  const response = await fetch(`${API_BASE_URL}/api/users/me`, {
    headers: { authorization: `Bearer ${token}` },
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(body.error || 'PROFILE_REQUEST_FAILED');
    error.status = response.status;
    throw error;
  }
  return body.data || null;
}

export async function updateStudentProfile(profile) {
  const token = getAuthToken();
  if (!token) throw new Error('AUTHENTICATION_REQUIRED');
  const response = await fetch(`${API_BASE_URL}/api/users/me`, {
    method: 'PUT',
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      fullName: profile.fullName,
      universityId: profile.universityId,
      facultyId: profile.facultyId,
      major: profile.major,
      studyYear: profile.studyYear,
    }),
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(body.error || 'PROFILE_UPDATE_FAILED');
    error.status = response.status;
    error.fields = body.fields;
    throw error;
  }
  return body.data || null;
}

export const getRecentActivity = unavailable;
export const getStudyMaterials = unavailable;
export const getSavedMaterials = unavailable;
export const uploadStudyMaterial = unavailable;
