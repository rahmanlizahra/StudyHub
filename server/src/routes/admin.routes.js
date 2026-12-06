import { Router } from 'express';
import sql from 'mssql';
import { getDatabasePool } from '../config/database.js';
import { requireAuth, requireRole } from '../middleware/requireAuth.js';

const roles = new Set(['Student', 'Admin']);
const materialStatuses = new Set(['Pending', 'Approved', 'Rejected']);

function parseId(value) {
  if (!/^\d+$/.test(value || '')) return null;
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

function validateQuiz(body = {}) {
  const value = {
    title: typeof body.title === 'string' ? body.title.trim() : '',
    subjectId: Number(body.subjectId),
    questions: body.questions,
  };
  const fields = {};
  if (!value.title || value.title.length > 250) fields.title = 'Title is required and must be at most 250 characters.';
  if (!Number.isSafeInteger(value.subjectId) || value.subjectId < 1) fields.subjectId = 'Choose a valid subject.';
  if (!Array.isArray(value.questions) || value.questions.length < 1 || value.questions.length > 100) fields.questions = 'Provide between 1 and 100 questions.';
  if (Array.isArray(value.questions)) {
    const ids = new Set();
    value.questions.forEach((question, index) => {
      if (!question || typeof question !== 'object') { fields[`questions.${index}`] = 'Question data is invalid.'; return; }
      const text = typeof question.questionText === 'string' ? question.questionText.trim() : '';
      if (!text || text.length > 10000) fields[`questions.${index}.questionText`] = 'Question text is required and must be at most 10000 characters.';
      for (const option of ['optionA', 'optionB', 'optionC', 'optionD']) {
        if (typeof question[option] !== 'string' || !question[option].trim() || question[option].length > 500) fields[`questions.${index}.${option}`] = 'Each answer option is required and must be at most 500 characters.';
      }
      if (!['A', 'B', 'C', 'D'].includes(question.correctAnswer)) fields[`questions.${index}.correctAnswer`] = 'Correct answer must be A, B, C, or D.';
      if (question.questionId !== undefined) {
        if (!Number.isSafeInteger(question.questionId) || question.questionId < 1 || ids.has(question.questionId)) fields[`questions.${index}.questionId`] = 'Question ID is invalid or duplicated.';
        ids.add(question.questionId);
      }
    });
  }
  return { value, fields };
}

const sqlRepository = {
  async getRole(userId) {
    const pool = await getDatabasePool();
    const result = await pool.request().input('userId', sql.Int, userId)
      .query('SELECT Role AS role FROM dbo.Users WHERE UserID=@userId');
    return result.recordset[0]?.role || null;
  },
  async getOverview() {
    const pool = await getDatabasePool();
    const counts = await pool.request().query(`
      SELECT (SELECT COUNT(*) FROM dbo.Users) AS totalUsers,
        (SELECT COUNT(*) FROM dbo.Users WHERE Role=N'Student') AS totalStudents,
        (SELECT COUNT(*) FROM dbo.Users WHERE Role=N'Admin') AS totalAdmins,
        (SELECT COUNT(*) FROM dbo.Materials) AS totalMaterials,
        (SELECT COUNT(*) FROM dbo.Materials WHERE Status=N'Pending') AS pendingMaterials,
        (SELECT COUNT(*) FROM dbo.Quizzes) AS totalQuizzes,
        (SELECT COUNT(*) FROM dbo.QuizAttempts) AS totalQuizAttempts
    `);
    const activity = await pool.request().query(`
      SELECT TOP (8) attempt.QuizAttemptID AS activityId,
        attempt.SubmittedAt AS occurredAt, userAccount.FullName AS userName,
        quiz.Title AS quizTitle, subject.Name AS subjectName,
        attempt.Score AS score, attempt.TotalQuestions AS totalQuestions
      FROM dbo.QuizAttempts AS attempt
      INNER JOIN dbo.Users AS userAccount ON userAccount.UserID=attempt.UserID
      INNER JOIN dbo.Quizzes AS quiz ON quiz.QuizID=attempt.QuizID
      INNER JOIN dbo.Subjects AS subject ON subject.SubjectID=quiz.SubjectID
      ORDER BY attempt.SubmittedAt DESC, attempt.QuizAttemptID DESC
    `);
    return { ...counts.recordset[0], recentActivity: activity.recordset };
  },
  async listUniversities() {
    const pool = await getDatabasePool();
    const result = await pool.request().query('SELECT UniversityID AS universityId, Name AS name FROM dbo.Universities ORDER BY Name');
    return result.recordset;
  },
  async listUsers({ search, role, universityId }) {
    const pool = await getDatabasePool();
    const request = pool.request()
      .input('search', sql.NVarChar(255), search ? `%${search}%` : null)
      .input('role', sql.NVarChar(20), role || null)
      .input('universityId', sql.Int, universityId || null);
    const result = await request.query(`
      SELECT u.UserID AS userId,u.FullName AS fullName,u.Email AS email,u.Role AS role,
        u.UniversityID AS universityId,un.Name AS universityName,f.Name AS facultyName,
        u.Major AS major,u.StudyYear AS studyYear
      FROM dbo.Users u
      INNER JOIN dbo.Universities un ON un.UniversityID=u.UniversityID
      INNER JOIN dbo.Faculties f ON f.FacultyID=u.FacultyID AND f.UniversityID=u.UniversityID
      WHERE (@search IS NULL OR u.FullName LIKE @search OR u.Email LIKE @search)
        AND (@role IS NULL OR u.Role=@role)
        AND (@universityId IS NULL OR u.UniversityID=@universityId)
      ORDER BY u.FullName,u.UserID
    `);
    return result.recordset;
  },
  async getUser(userId) {
    const pool = await getDatabasePool();
    const result = await pool.request().input('userId', sql.Int, userId).query(`
      SELECT u.UserID AS userId,u.FullName AS fullName,u.Email AS email,u.Role AS role,
        u.UniversityID AS universityId,un.Name AS universityName,f.Name AS facultyName,
        u.Major AS major,u.StudyYear AS studyYear
      FROM dbo.Users u
      INNER JOIN dbo.Universities un ON un.UniversityID=u.UniversityID
      INNER JOIN dbo.Faculties f ON f.FacultyID=u.FacultyID AND f.UniversityID=u.UniversityID
      WHERE u.UserID=@userId
    `);
    return result.recordset[0] || null;
  },
  async updateUserRole(targetUserId, actorUserId, role) {
    const pool = await getDatabasePool();
    const transaction = new sql.Transaction(pool);
    await transaction.begin(sql.ISOLATION_LEVEL.SERIALIZABLE);
    try {
      const current = await new sql.Request(transaction).input('userId', sql.Int, targetUserId)
        .query('SELECT Role AS role FROM dbo.Users WITH (UPDLOCK,HOLDLOCK) WHERE UserID=@userId');
      if (!current.recordset[0]) { await transaction.rollback(); return { error: 'NOT_FOUND' }; }
      const previousRole = current.recordset[0].role;
      if (targetUserId === actorUserId) { await transaction.rollback(); return { error: 'SELF_ROLE_CHANGE' }; }
      if (previousRole === 'Admin' && role === 'Student') {
        const admins = await new sql.Request(transaction)
          .query("SELECT COUNT_BIG(*) AS adminCount FROM dbo.Users WITH (UPDLOCK,HOLDLOCK) WHERE Role=N'Admin'");
        if (Number(admins.recordset[0].adminCount) <= 1) { await transaction.rollback(); return { error: 'LAST_ADMIN' }; }
      }
      await new sql.Request(transaction).input('userId', sql.Int, targetUserId).input('role', sql.NVarChar(20), role)
        .query('UPDATE dbo.Users SET Role=@role WHERE UserID=@userId');
      await transaction.commit();
      return await this.getUser(targetUserId);
    } catch (error) {
      try { await transaction.rollback(); } catch { /* Keep the original error. */ }
      throw error;
    }
  },
  async listMaterials({ search, status }) {
    const pool = await getDatabasePool();
    const result = await pool.request()
      .input('search', sql.NVarChar(255), search ? `%${search}%` : null)
      .input('status', sql.NVarChar(20), status || null)
      .query(`
        SELECT m.MaterialID AS materialId,m.Title AS title,m.Status AS status,
          u.FullName AS authorName,u.UserID AS authorId,un.Name AS universityName,
          f.Name AS facultyName,s.Name AS subjectName,m.Category AS category,
          m.StudyYear AS studyYear,m.Language AS language,
          upload.FileName AS fileName,upload.FileType AS fileType,upload.FileSize AS fileSize
        FROM dbo.Materials m
        INNER JOIN dbo.Users u ON u.UserID=m.UserID
        INNER JOIN dbo.Universities un ON un.UniversityID=m.UniversityID
        INNER JOIN dbo.Faculties f ON f.FacultyID=m.FacultyID AND f.UniversityID=m.UniversityID
        INNER JOIN dbo.Subjects s ON s.SubjectID=m.SubjectID AND s.FacultyID=m.FacultyID
        LEFT JOIN dbo.Uploads upload ON upload.MaterialID=m.MaterialID
        WHERE (@search IS NULL OR m.Title LIKE @search OR u.FullName LIKE @search OR s.Name LIKE @search)
          AND (@status IS NULL OR m.Status=@status)
        ORDER BY CASE m.Status WHEN N'Pending' THEN 0 ELSE 1 END,m.MaterialID DESC
      `);
    return result.recordset;
  },
  async getMaterial(materialId) {
    const pool = await getDatabasePool();
    const result = await pool.request().input('materialId', sql.Int, materialId).query(`
      SELECT m.MaterialID AS materialId,m.Title AS title,m.Description AS description,m.Status AS status,
        u.UserID AS authorId,u.FullName AS authorName,un.Name AS universityName,
        f.Name AS facultyName,s.Name AS subjectName,m.Category AS category,
        m.StudyYear AS studyYear,m.Language AS language,
        upload.FileName AS fileName,upload.FileType AS fileType,upload.FileSize AS fileSize
      FROM dbo.Materials m
      INNER JOIN dbo.Users u ON u.UserID=m.UserID
      INNER JOIN dbo.Universities un ON un.UniversityID=m.UniversityID
      INNER JOIN dbo.Faculties f ON f.FacultyID=m.FacultyID AND f.UniversityID=m.UniversityID
      INNER JOIN dbo.Subjects s ON s.SubjectID=m.SubjectID AND s.FacultyID=m.FacultyID
      LEFT JOIN dbo.Uploads upload ON upload.MaterialID=m.MaterialID
      WHERE m.MaterialID=@materialId
    `);
    return result.recordset[0] || null;
  },
  async updateMaterialStatus(materialId, status) {
    const pool = await getDatabasePool();
    const result = await pool.request().input('materialId', sql.Int, materialId).input('status', sql.NVarChar(20), status)
      .query('UPDATE dbo.Materials SET Status=@status WHERE MaterialID=@materialId; SELECT @@ROWCOUNT AS affected;');
    return Number(result.recordset[0]?.affected) === 1;
  },
  async listSubjects() {
    const pool = await getDatabasePool();
    const result = await pool.request().query(`
      SELECT s.SubjectID AS subjectId,s.Name AS name,f.Name AS facultyName,u.Name AS universityName
      FROM dbo.Subjects s JOIN dbo.Faculties f ON f.FacultyID=s.FacultyID
      JOIN dbo.Universities u ON u.UniversityID=f.UniversityID ORDER BY s.Name,u.Name
    `);
    return result.recordset;
  },
  async listQuizzes() {
    const pool = await getDatabasePool();
    const result = await pool.request().query(`
      SELECT q.QuizID AS quizId,q.Title AS title,s.SubjectID AS subjectId,s.Name AS subjectName,
        u.FullName AS createdBy,COUNT(question.QuestionID) AS questionCount
      FROM dbo.Quizzes q JOIN dbo.Subjects s ON s.SubjectID=q.SubjectID
      JOIN dbo.Users u ON u.UserID=q.CreatedBy LEFT JOIN dbo.Questions question ON question.QuizID=q.QuizID
      GROUP BY q.QuizID,q.Title,s.SubjectID,s.Name,u.FullName ORDER BY q.Title,q.QuizID
    `);
    return result.recordset;
  },
  async getQuiz(quizId) {
    const pool = await getDatabasePool();
    const result = await pool.request().input('quizId', sql.Int, quizId).query(`
      SELECT q.QuizID AS quizId,q.Title AS title,s.SubjectID AS subjectId,s.Name AS subjectName,
        x.QuestionID AS questionId,x.QuestionText AS questionText,x.OptionA AS optionA,
        x.OptionB AS optionB,x.OptionC AS optionC,x.OptionD AS optionD,x.CorrectAnswer AS correctAnswer
      FROM dbo.Quizzes q JOIN dbo.Subjects s ON s.SubjectID=q.SubjectID
      LEFT JOIN dbo.Questions x ON x.QuizID=q.QuizID
      WHERE q.QuizID=@quizId ORDER BY x.QuestionID
    `);
    if (!result.recordset.length) return null;
    const { quizId: id, title, subjectId, subjectName } = result.recordset[0];
    return { quizId: id,title,subjectId,subjectName,questions: result.recordset.filter((row) => row.questionId).map(({ questionId,questionText,optionA,optionB,optionC,optionD,correctAnswer }) => ({ questionId,questionText,optionA,optionB,optionC,optionD,correctAnswer: correctAnswer.trim() })) };
  },
  async createQuiz(actorId, quiz) {
    const pool = await getDatabasePool();
    const transaction = new sql.Transaction(pool);
    await transaction.begin(sql.ISOLATION_LEVEL.SERIALIZABLE);
    try {
      const inserted = await new sql.Request(transaction).input('title', sql.NVarChar(250), quiz.title)
        .input('subjectId', sql.Int, quiz.subjectId).input('createdBy', sql.Int, actorId)
        .query('INSERT dbo.Quizzes (SubjectID,CreatedBy,Title) OUTPUT inserted.QuizID AS quizId VALUES (@subjectId,@createdBy,@title)');
      const quizId = inserted.recordset[0].quizId;
      for (const question of quiz.questions) await insertQuestion(transaction, quizId, question);
      await transaction.commit();
      return this.getQuiz(quizId);
    } catch (error) { try { await transaction.rollback(); } catch { /* Preserve the original failure. */ } throw error; }
  },
  async updateQuiz(quizId, quiz) {
    const pool = await getDatabasePool();
    const transaction = new sql.Transaction(pool);
    await transaction.begin(sql.ISOLATION_LEVEL.SERIALIZABLE);
    try {
      const update = await new sql.Request(transaction).input('quizId', sql.Int, quizId)
        .input('title', sql.NVarChar(250), quiz.title).input('subjectId', sql.Int, quiz.subjectId)
        .query('UPDATE dbo.Quizzes SET Title=@title,SubjectID=@subjectId WHERE QuizID=@quizId; SELECT @@ROWCOUNT AS affected;');
      if (Number(update.recordset[0]?.affected) !== 1) { await transaction.rollback(); return null; }
      for (const question of quiz.questions) {
        if (question.questionId) {
          const changed = await updateQuestion(transaction, quizId, question);
          if (!changed) { await transaction.rollback(); return { error: 'QUESTION_NOT_FOUND' }; }
        } else await insertQuestion(transaction, quizId, question);
      }
      await transaction.commit();
      return this.getQuiz(quizId);
    } catch (error) { try { await transaction.rollback(); } catch { /* Preserve the original failure. */ } throw error; }
  },
};

function bindQuestion(request, question) {
  return request.input('questionText', sql.NVarChar(sql.MAX), question.questionText.trim())
    .input('optionA', sql.NVarChar(500), question.optionA.trim())
    .input('optionB', sql.NVarChar(500), question.optionB.trim())
    .input('optionC', sql.NVarChar(500), question.optionC.trim())
    .input('optionD', sql.NVarChar(500), question.optionD.trim())
    .input('correctAnswer', sql.NChar(1), question.correctAnswer);
}

async function insertQuestion(transaction, quizId, question) {
  await bindQuestion(new sql.Request(transaction).input('quizId', sql.Int, quizId), question).query(`
    INSERT dbo.Questions (QuizID,QuestionText,OptionA,OptionB,OptionC,OptionD,CorrectAnswer)
    VALUES (@quizId,@questionText,@optionA,@optionB,@optionC,@optionD,@correctAnswer)
  `);
}

async function updateQuestion(transaction, quizId, question) {
  const result = await bindQuestion(new sql.Request(transaction).input('quizId', sql.Int, quizId)
    .input('questionId', sql.Int, question.questionId), question).query(`
      UPDATE dbo.Questions SET QuestionText=@questionText,OptionA=@optionA,OptionB=@optionB,
        OptionC=@optionC,OptionD=@optionD,CorrectAnswer=@correctAnswer
      WHERE QuizID=@quizId AND QuestionID=@questionId
    `);
  return result.rowsAffected[0] === 1;
}

export function createAdminRoleGuard(repository) {
  const requireAdminClaim = requireRole('Admin');
  return (request, response, next) => requireAdminClaim(request, response, async () => {
    const userId = Number(request.auth?.sub);
    if (!Number.isSafeInteger(userId) || userId < 1) return response.status(401).json({ error: 'Invalid authentication token' });
    try {
      if (await repository.getRole(userId) !== 'Admin') return response.status(403).json({ error: 'Insufficient permissions' });
      return next();
    } catch { return response.status(500).json({ error: 'Could not verify admin permissions' }); }
  });
}

export function createAdminRouter(repository = sqlRepository, authenticate = requireAuth, authorizeAdmin) {
  const router = Router();
  const guards = [authenticate, authorizeAdmin || createAdminRoleGuard(repository)];

  router.get('/admin/overview', ...guards, async (_request, response) => {
    try { return response.json({ data: await repository.getOverview() }); }
    catch { return response.status(500).json({ error: 'Could not retrieve admin overview' }); }
  });
  router.get('/admin/universities', ...guards, async (_request, response) => {
    try { return response.json({ data: await repository.listUniversities() }); }
    catch { return response.status(500).json({ error: 'Could not retrieve universities' }); }
  });
  router.get('/admin/users', ...guards, async (request, response) => {
    const role = request.query.role ? String(request.query.role) : '';
    const universityId = request.query.universityId ? parseId(String(request.query.universityId)) : null;
    const search = typeof request.query.search === 'string' ? request.query.search.trim().slice(0, 253) : '';
    if (role && !roles.has(role)) return response.status(400).json({ error: 'role must be Student or Admin' });
    if (request.query.universityId && !universityId) return response.status(400).json({ error: 'universityId must be a positive integer' });
    try { return response.json({ data: await repository.listUsers({ search, role, universityId }) }); }
    catch { return response.status(500).json({ error: 'Could not retrieve users' }); }
  });
  router.get('/admin/users/:userId', ...guards, async (request, response) => {
    const userId = parseId(request.params.userId);
    if (!userId) return response.status(400).json({ error: 'userId must be a positive integer' });
    try {
      const user = await repository.getUser(userId);
      if (!user) return response.status(404).json({ error: 'User not found' });
      return response.json({ data: user });
    } catch { return response.status(500).json({ error: 'Could not retrieve user' }); }
  });
  router.patch('/admin/users/:userId/role', ...guards, async (request, response) => {
    const userId = parseId(request.params.userId);
    const actorId = Number(request.auth?.sub);
    const role = request.body?.role;
    if (!userId) return response.status(400).json({ error: 'userId must be a positive integer' });
    if (!Number.isSafeInteger(actorId) || actorId < 1) return response.status(401).json({ error: 'Invalid authentication token' });
    if (!roles.has(role)) return response.status(400).json({ error: 'role must be Student or Admin' });
    try {
      const user = await repository.updateUserRole(userId, actorId, role);
      if (!user) return response.status(404).json({ error: 'User not found' });
      if (user.error === 'SELF_ROLE_CHANGE') return response.status(409).json({ error: 'You cannot change your own role' });
      if (user.error === 'LAST_ADMIN') return response.status(409).json({ error: 'The last administrator cannot be demoted' });
      if (user.error === 'NOT_FOUND') return response.status(404).json({ error: 'User not found' });
      return response.json({ data: user });
    } catch { return response.status(500).json({ error: 'Could not update user role' }); }
  });
  router.get('/admin/materials', ...guards, async (request, response) => {
    const status = request.query.status ? String(request.query.status) : '';
    if (status && !materialStatuses.has(status)) return response.status(400).json({ error: 'status must be Pending, Approved, or Rejected' });
    const search = typeof request.query.search === 'string' ? request.query.search.trim().slice(0, 253) : '';
    try { return response.json({ data: await repository.listMaterials({ search, status }) }); }
    catch { return response.status(500).json({ error: 'Could not retrieve materials' }); }
  });
  router.get('/admin/materials/:materialId', ...guards, async (request, response) => {
    const materialId = parseId(request.params.materialId);
    if (!materialId) return response.status(400).json({ error: 'materialId must be a positive integer' });
    try {
      const material = await repository.getMaterial(materialId);
      if (!material) return response.status(404).json({ error: 'Material not found' });
      return response.json({ data: material });
    } catch { return response.status(500).json({ error: 'Could not retrieve material' }); }
  });
  router.patch('/admin/materials/:materialId/status', ...guards, async (request, response) => {
    const materialId = parseId(request.params.materialId);
    const status = request.body?.status;
    if (!materialId) return response.status(400).json({ error: 'materialId must be a positive integer' });
    if (!materialStatuses.has(status)) return response.status(400).json({ error: 'status must be Pending, Approved, or Rejected' });
    try {
      const updated = await repository.updateMaterialStatus(materialId, status);
      if (!updated) return response.status(404).json({ error: 'Material not found' });
      const material = await repository.getMaterial(materialId);
      return response.json({ data: material });
    } catch { return response.status(500).json({ error: 'Could not update material status' }); }
  });
  router.get('/admin/subjects', ...guards, async (_request, response) => {
    try { return response.json({ data: await repository.listSubjects() }); }
    catch { return response.status(500).json({ error: 'Could not retrieve subjects' }); }
  });
  router.get('/admin/quizzes', ...guards, async (_request, response) => {
    try { return response.json({ data: await repository.listQuizzes() }); }
    catch { return response.status(500).json({ error: 'Could not retrieve quizzes' }); }
  });
  router.get('/admin/quizzes/:quizId', ...guards, async (request, response) => {
    const quizId = parseId(request.params.quizId);
    if (!quizId) return response.status(400).json({ error: 'quizId must be a positive integer' });
    try {
      const quiz = await repository.getQuiz(quizId);
      if (!quiz) return response.status(404).json({ error: 'Quiz not found' });
      return response.json({ data: quiz });
    } catch { return response.status(500).json({ error: 'Could not retrieve quiz' }); }
  });
  router.post('/admin/quizzes', ...guards, async (request, response) => {
    const actorId = Number(request.auth?.sub);
    if (!Number.isSafeInteger(actorId) || actorId < 1) return response.status(401).json({ error: 'Invalid authentication token' });
    const { value, fields } = validateQuiz(request.body);
    if (Object.keys(fields).length) return response.status(400).json({ error: 'Validation failed', fields });
    try { return response.status(201).json({ data: await repository.createQuiz(actorId, value) }); }
    catch (error) { if (error?.number === 547) return response.status(400).json({ error: 'The selected subject is invalid' }); return response.status(500).json({ error: 'Could not create quiz' }); }
  });
  router.put('/admin/quizzes/:quizId', ...guards, async (request, response) => {
    const quizId = parseId(request.params.quizId);
    if (!quizId) return response.status(400).json({ error: 'quizId must be a positive integer' });
    const { value, fields } = validateQuiz(request.body);
    if (Object.keys(fields).length) return response.status(400).json({ error: 'Validation failed', fields });
    try {
      const quiz = await repository.updateQuiz(quizId, value);
      if (!quiz) return response.status(404).json({ error: 'Quiz not found' });
      if (quiz.error === 'QUESTION_NOT_FOUND') return response.status(400).json({ error: 'A question does not belong to this quiz' });
      return response.json({ data: quiz });
    } catch (error) { if (error?.number === 547) return response.status(400).json({ error: 'The selected subject is invalid' }); return response.status(500).json({ error: 'Could not update quiz' }); }
  });
  return router;
}

export default createAdminRouter();
