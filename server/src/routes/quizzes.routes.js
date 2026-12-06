import { Router } from 'express';
import sql from 'mssql';
import { getDatabasePool } from '../config/database.js';
import { requireAuth } from '../middleware/requireAuth.js';

function parseId(value) {
  if (!/^\d+$/.test(value || '')) return null;
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

export function gradeQuizQuestions(questions, answers) {
  const ids = new Set(questions.map((question) => question.questionId));
  if (answers.some(({ questionId }) => !ids.has(questionId))) return null;
  const selected = new Map(answers.map(({ questionId, answer }) => [questionId, answer]));
  const review = questions.map((question) => ({
    questionId: question.questionId,
    prompt: question.prompt,
    options: [question.optionA, question.optionB, question.optionC, question.optionD],
    correctAnswer: question.correctAnswer.trim(),
    selectedAnswer: selected.get(question.questionId) || null,
    isCorrect: selected.get(question.questionId) === question.correctAnswer.trim(),
  }));
  return { review, score: review.filter((question) => question.isCorrect).length };
}

const sqlRepository = {
  async list() {
    const pool = await getDatabasePool();
    const result = await pool.request().query(`
      SELECT q.QuizID AS quizId, q.Title AS title, s.Name AS subject,
        COUNT(question.QuestionID) AS questionCount
      FROM dbo.Quizzes q
      JOIN dbo.Subjects s ON s.SubjectID=q.SubjectID
      LEFT JOIN dbo.Questions question ON question.QuizID=q.QuizID
      GROUP BY q.QuizID,q.Title,s.Name ORDER BY q.Title
    `);
    return result.recordset;
  },
  async getQuestions(quizId) {
    const pool = await getDatabasePool();
    const result = await pool.request().input('quizId', sql.Int, quizId).query(`
      SELECT q.QuizID AS quizId,q.Title AS title,x.QuestionID AS questionId,
        x.QuestionText AS prompt,x.OptionA AS optionA,x.OptionB AS optionB,
        x.OptionC AS optionC,x.OptionD AS optionD
      FROM dbo.Quizzes q LEFT JOIN dbo.Questions x ON x.QuizID=q.QuizID
      WHERE q.QuizID=@quizId ORDER BY x.QuestionID
    `);
    if (!result.recordset.length) return null;
    return { quizId: result.recordset[0].quizId, title: result.recordset[0].title,
      questions: result.recordset.filter((row) => row.questionId).map(({ questionId, prompt, optionA, optionB, optionC, optionD }) => ({ questionId, prompt, options: [optionA, optionB, optionC, optionD] })) };
  },
  async submit(quizId, userId, answers) {
    const pool = await getDatabasePool();
    const transaction = new sql.Transaction(pool);
    let started = false;
    try {
      await transaction.begin(sql.ISOLATION_LEVEL.SERIALIZABLE);
      started = true;
      const result = await new sql.Request(transaction)
        .input('quizId', sql.Int, quizId)
        .query(`SELECT q.Title AS title,x.QuestionID AS questionId,x.QuestionText AS prompt,
          x.OptionA AS optionA,x.OptionB AS optionB,x.OptionC AS optionC,x.OptionD AS optionD,
          x.CorrectAnswer AS correctAnswer FROM dbo.Quizzes q WITH (UPDLOCK,HOLDLOCK)
          JOIN dbo.Questions x WITH (HOLDLOCK) ON x.QuizID=q.QuizID WHERE q.QuizID=@quizId ORDER BY x.QuestionID`);
      const questions = result.recordset;
      if (!questions.length) {
        const exists = await new sql.Request(transaction).input('quizId', sql.Int, quizId).query('SELECT 1 AS found FROM dbo.Quizzes WHERE QuizID=@quizId');
        await transaction.rollback(); started = false;
        return exists.recordset.length ? { error: 'EMPTY_QUIZ' } : null;
      }
      const graded = gradeQuizQuestions(questions, answers);
      if (!graded) {
        await transaction.rollback(); started = false;
        return { error: 'INVALID_ANSWERS' };
      }
      const { review, score } = graded;
      await new sql.Request(transaction)
        .input('quizId', sql.Int, quizId).input('userId', sql.Int, userId)
        .input('score', sql.Decimal(7, 2), score).input('totalQuestions', sql.Int, questions.length)
        .query('INSERT dbo.QuizAttempts (QuizID,UserID,Score,TotalQuestions) VALUES (@quizId,@userId,@score,@totalQuestions)');
      await transaction.commit(); started = false;
      return { title: questions[0].title, score, totalQuestions: questions.length, review };
    } catch (error) {
      if (started) { try { await transaction.rollback(); } catch { /* Preserve the original failure. */ } }
      throw error;
    }
  },
};

function publicQuiz(quiz) {
  const category = /^calculus$/i.test(quiz.subject) ? 'mathematics' : quiz.subject.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return { quizId: quiz.quizId, title: quiz.title, subject: quiz.subject, category, questionCount: quiz.questionCount };
}

export function createQuizzesRouter(repository = sqlRepository, authenticate = requireAuth) {
  const router = Router();
  router.get('/quizzes', authenticate, async (_request, response) => {
    try { return response.json({ data: (await repository.list()).map(publicQuiz) }); }
    catch { return response.status(500).json({ error: 'Could not retrieve quizzes' }); }
  });
  router.get('/quizzes/:quizId/questions', authenticate, async (request, response) => {
    const quizId = parseId(request.params.quizId);
    if (!quizId) return response.status(400).json({ error: 'quizId must be a positive integer' });
    try {
      const quiz = await repository.getQuestions(quizId);
      if (!quiz) return response.status(404).json({ error: 'Quiz not found' });
      if (!quiz.questions.length) return response.status(409).json({ error: 'Quiz has no questions' });
      return response.json({ data: quiz });
    } catch { return response.status(500).json({ error: 'Could not retrieve quiz questions' }); }
  });
  router.post('/quizzes/:quizId/attempts', authenticate, async (request, response) => {
    const quizId = parseId(request.params.quizId);
    if (!quizId) return response.status(400).json({ error: 'quizId must be a positive integer' });
    const userId = Number(request.auth?.sub);
    if (!Number.isSafeInteger(userId) || userId < 1) return response.status(401).json({ error: 'Invalid authentication token' });
    const answers = request.body?.answers;
    if (!Array.isArray(answers) || answers.some((answer) => !answer || !Number.isSafeInteger(answer.questionId) || answer.questionId < 1 || !['A', 'B', 'C', 'D'].includes(answer.answer)) || new Set(answers.map((answer) => answer.questionId)).size !== answers.length) {
      return response.status(400).json({ error: 'answers must contain unique question IDs and A/B/C/D answers' });
    }
    try {
      const result = await repository.submit(quizId, userId, answers);
      if (!result) return response.status(404).json({ error: 'Quiz not found' });
      if (result.error === 'EMPTY_QUIZ') return response.status(409).json({ error: 'Quiz has no questions' });
      if (result.error === 'INVALID_ANSWERS') return response.status(400).json({ error: 'Answers contain a question outside this quiz' });
      return response.status(201).json({ data: result });
    } catch { return response.status(500).json({ error: 'Could not save quiz attempt' }); }
  });
  return router;
}

export default createQuizzesRouter();
