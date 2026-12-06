import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import express from 'express';
import jwt from 'jsonwebtoken';
import { createRequireAuth } from '../src/middleware/requireAuth.js';
import { createQuizzesRouter, gradeQuizQuestions } from '../src/routes/quizzes.routes.js';

const secret = 'quiz-test-jwt-secret-long-enough-for-authentication';
const servers = new Set();

async function start(repository) {
  const app = express(); app.use(express.json());
  app.use('/api', createQuizzesRouter(repository, createRequireAuth(secret)));
  const server = app.listen(0); servers.add(server);
  await new Promise((resolve, reject) => { server.once('listening', resolve); server.once('error', reject); });
  return `http://127.0.0.1:${server.address().port}`;
}

const auth = (userId = 23) => ({ authorization: `Bearer ${jwt.sign({ sub: String(userId), role: 'Student' }, secret, { algorithm: 'HS256' })}` });

afterEach(async () => {
  await Promise.all([...servers].map((server) => new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()))));
  servers.clear();
});

test('all quiz endpoints require authentication', async () => {
  const base = await start({ list: async () => [], getQuestions: async () => null, submit: async () => null });
  for (const [path, method] of [['/api/quizzes', 'GET'], ['/api/quizzes/1/questions', 'GET'], ['/api/quizzes/1/attempts', 'POST']]) {
    const response = await fetch(`${base}${path}`, { method });
    assert.equal(response.status, 401);
  }
});

test('server grading counts correct answers, treats omissions as incorrect, and rejects foreign question IDs', () => {
  const questions = [
    { questionId: 2, prompt: 'First?', optionA: 'a', optionB: 'b', optionC: 'c', optionD: 'd', correctAnswer: 'B ' },
    { questionId: 3, prompt: 'Second?', optionA: 'a', optionB: 'b', optionC: 'c', optionD: 'd', correctAnswer: 'D ' },
  ];
  const graded = gradeQuizQuestions(questions, [{ questionId: 2, answer: 'B' }]);
  assert.equal(graded.score, 1);
  assert.equal(graded.review[1].isCorrect, false);
  assert.equal(graded.review[1].selectedAnswer, null);
  assert.equal(gradeQuizQuestions(questions, [{ questionId: 99, answer: 'A' }]), null);
});

test('quiz list and question retrieval return public data without answer keys', async () => {
  const base = await start({
    list: async () => [{ quizId: 4, title: 'Calculus Quiz', subject: 'Calculus', questionCount: 10 }],
    getQuestions: async () => ({ quizId: 4, title: 'Calculus Quiz', questions: [{ questionId: 1, prompt: 'Question?', options: ['one', 'two', 'three', 'four'] }] }),
  });
  const listResponse = await fetch(`${base}/api/quizzes`, { headers: auth() });
  assert.equal(listResponse.status, 200);
  assert.deepEqual((await listResponse.json()).data, [{ quizId: 4, title: 'Calculus Quiz', subject: 'Calculus', category: 'mathematics', questionCount: 10 }]);
  const questionsResponse = await fetch(`${base}/api/quizzes/4/questions`, { headers: auth() });
  const body = await questionsResponse.json();
  assert.equal(questionsResponse.status, 200);
  assert.equal(JSON.stringify(body).includes('correctAnswer'), false);
  assert.equal(JSON.stringify(body).includes('answer'), false);
});

test('quiz listing includes arbitrary subjects with stable subject-based categories', async () => {
  const base = await start({
    list: async () => [
      { quizId: 1, title: 'Calculus Quiz', subject: 'Calculus', questionCount: 10 },
      { quizId: 2, title: 'Programming Fundamentals Quiz', subject: 'Programming Fundamentals', questionCount: 20 },
      { quizId: 3, title: 'Database Management Systems Quiz', subject: 'Database Management Systems', questionCount: 20 },
    ],
  });
  const response = await fetch(`${base}/api/quizzes`, { headers: auth() });
  assert.equal(response.status, 200);
  assert.deepEqual((await response.json()).data.map(({ category, questionCount }) => ({ category, questionCount })), [
    { category: 'mathematics', questionCount: 10 },
    { category: 'programming-fundamentals', questionCount: 20 },
    { category: 'database-management-systems', questionCount: 20 },
  ]);
});

test('quiz question route validates IDs and missing quizzes', async () => {
  const base = await start({ getQuestions: async () => null });
  assert.equal((await fetch(`${base}/api/quizzes/no/questions`, { headers: auth() })).status, 400);
  assert.equal((await fetch(`${base}/api/quizzes/99/questions`, { headers: auth() })).status, 404);
});

test('attempt route validates answer shape and duplicates before repository access', async () => {
  let called = false;
  const base = await start({ submit: async () => { called = true; return {}; } });
  const invalid = await fetch(`${base}/api/quizzes/4/attempts`, { method: 'POST', headers: { ...auth(), 'content-type': 'application/json' }, body: JSON.stringify({ answers: [{ questionId: 1, answer: 'E' }] }) });
  assert.equal(invalid.status, 400);
  const duplicate = await fetch(`${base}/api/quizzes/4/attempts`, { method: 'POST', headers: { ...auth(), 'content-type': 'application/json' }, body: JSON.stringify({ answers: [{ questionId: 1, answer: 'A' }, { questionId: 1, answer: 'B' }] }) });
  assert.equal(duplicate.status, 400);
  assert.equal(called, false);
});

test('attempt submission takes UserID from the verified JWT and returns server grade', async () => {
  let args;
  const base = await start({ submit: async (...values) => { args = values; return { title: 'Calculus Quiz', score: 1, totalQuestions: 1, review: [{ questionId: 2, correctAnswer: 'B', isCorrect: true }] }; } });
  const response = await fetch(`${base}/api/quizzes/4/attempts?userId=999`, { method: 'POST', headers: { ...auth(23), 'content-type': 'application/json' }, body: JSON.stringify({ userId: 999, answers: [{ questionId: 2, answer: 'B' }] }) });
  assert.equal(response.status, 201);
  assert.equal(args[0], 4);
  assert.equal(args[1], 23);
  assert.deepEqual(args[2], [{ questionId: 2, answer: 'B' }]);
});

test('attempt route handles missing quiz and hides database errors', async () => {
  const missing = await start({ submit: async () => null });
  const response = await fetch(`${missing}/api/quizzes/8/attempts`, { method: 'POST', headers: { ...auth(), 'content-type': 'application/json' }, body: JSON.stringify({ answers: [] }) });
  assert.equal(response.status, 404);
  const broken = await start({ submit: async () => { throw new Error('private SQL details'); } });
  const failure = await fetch(`${broken}/api/quizzes/8/attempts`, { method: 'POST', headers: { ...auth(), 'content-type': 'application/json' }, body: JSON.stringify({ answers: [] }) });
  assert.equal(failure.status, 500);
  assert.deepEqual(await failure.json(), { error: 'Could not save quiz attempt' });
});
