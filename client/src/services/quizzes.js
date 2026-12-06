import { getAuthToken } from './auth.js';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000').replace(/\/$/, '');

async function request(path, options = {}) {
  const token = getAuthToken();
  const response = await fetch(`${API_BASE_URL}/api${path}`, {
    ...options,
    headers: {
      ...(options.body ? { 'content-type': 'application/json' } : {}),
      ...(token ? { authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(body.error || 'Quiz request failed');
    error.status = response.status;
    throw error;
  }
  return body.data;
}

export function getAvailableQuizzes() {
  return request('/quizzes');
}

export function getQuizQuestions(quizId) {
  return request(`/quizzes/${encodeURIComponent(quizId)}/questions`);
}

export function submitQuizAttempt(quizId, answers) {
  return request(`/quizzes/${encodeURIComponent(quizId)}/attempts`, {
    method: 'POST', body: JSON.stringify({ answers }),
  });
}

export function getMyQuizAttempts() {
  return request('/users/me/quiz-attempts');
}
