const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000').replace(/\/$/, '');

async function getData(path) {
  const response = await fetch(`${API_BASE_URL}/api${path}`);
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(body.error || 'API request failed');
    error.status = response.status;
    throw error;
  }
  return body.data;
}

export function getUniversities() {
  return getData('/universities');
}

export function getFaculties(universityId) {
  return getData(`/universities/${encodeURIComponent(universityId)}/faculties`);
}

export function getSubjects(facultyId) {
  return getData(`/faculties/${encodeURIComponent(facultyId)}/subjects`);
}
