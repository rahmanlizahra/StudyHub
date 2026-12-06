import { Router } from 'express';
import sql from 'mssql';
import { getDatabasePool } from '../config/database.js';
import { requireAuth } from '../middleware/requireAuth.js';

const sqlRepository = {
  async findProfile(userId) {
    const pool = await getDatabasePool();
    const result = await pool.request().input('userId', sql.Int, userId).query(`
      SELECT u.UserID AS userId, u.FullName AS fullName, u.Email AS email,
        u.UniversityID AS universityId, u.FacultyID AS facultyId,
        un.Name AS universityName, f.Name AS facultyName, u.Major AS major,
        u.StudyYear AS studyYear, u.Role AS role
      FROM dbo.Users AS u
      INNER JOIN dbo.Universities AS un ON un.UniversityID = u.UniversityID
      INNER JOIN dbo.Faculties AS f ON f.FacultyID = u.FacultyID AND f.UniversityID = u.UniversityID
      WHERE u.UserID = @userId
    `);
    return result.recordset[0] || null;
  },
  async findQuizAttempts(userId) {
    const pool = await getDatabasePool();
    const result = await pool.request().input('userId', sql.Int, userId).query(`
      SELECT attempt.QuizAttemptID AS attemptId, quiz.Title AS quizTitle,
        subject.Name AS subjectName, attempt.Score AS score,
        attempt.TotalQuestions AS totalQuestions,
        CAST(attempt.Score * 100.0 / attempt.TotalQuestions AS DECIMAL(5,2)) AS percentage,
        attempt.SubmittedAt AS submittedAt
      FROM dbo.QuizAttempts AS attempt
      INNER JOIN dbo.Quizzes AS quiz ON quiz.QuizID=attempt.QuizID
      INNER JOIN dbo.Subjects AS subject ON subject.SubjectID=quiz.SubjectID
      WHERE attempt.UserID=@userId
      ORDER BY attempt.SubmittedAt DESC, attempt.QuizAttemptID DESC
    `);
    return result.recordset;
  },
  async updateProfile(userId, profile) {
    const pool = await getDatabasePool();
    const transaction = new sql.Transaction(pool);
    let started = false;
    try {
      await transaction.begin(sql.ISOLATION_LEVEL.SERIALIZABLE);
      started = true;
      const facultyResult = await new sql.Request(transaction)
        .input('universityId', sql.Int, profile.universityId)
        .input('facultyId', sql.Int, profile.facultyId)
        .query('SELECT 1 AS found FROM dbo.Faculties WITH (UPDLOCK, HOLDLOCK) WHERE UniversityID=@universityId AND FacultyID=@facultyId');
      if (facultyResult.recordset.length !== 1) {
        const error = new Error('Faculty does not belong to the selected university.');
        error.code = 'FACULTY_MISMATCH';
        throw error;
      }

      const updateResult = await new sql.Request(transaction)
        .input('userId', sql.Int, userId)
        .input('fullName', sql.NVarChar(150), profile.fullName)
        .input('universityId', sql.Int, profile.universityId)
        .input('facultyId', sql.Int, profile.facultyId)
        .input('major', sql.NVarChar(150), profile.major)
        .input('studyYear', sql.Int, profile.studyYear)
        .query(`
          UPDATE dbo.Users
          SET FullName=@fullName, UniversityID=@universityId, FacultyID=@facultyId,
              Major=@major, StudyYear=@studyYear
          WHERE UserID=@userId
        `);
      if (updateResult.rowsAffected[0] !== 1) {
        await transaction.rollback();
        started = false;
        return null;
      }

      const profileResult = await new sql.Request(transaction)
        .input('userId', sql.Int, userId)
        .query(`
          SELECT u.UserID AS userId, u.FullName AS fullName, u.Email AS email,
            u.UniversityID AS universityId, u.FacultyID AS facultyId,
            un.Name AS universityName, f.Name AS facultyName, u.Major AS major,
            u.StudyYear AS studyYear, u.Role AS role
          FROM dbo.Users AS u
          INNER JOIN dbo.Universities AS un ON un.UniversityID=u.UniversityID
          INNER JOIN dbo.Faculties AS f ON f.FacultyID=u.FacultyID AND f.UniversityID=u.UniversityID
          WHERE u.UserID=@userId
        `);
      if (!profileResult.recordset[0]) {
        await transaction.rollback();
        started = false;
        return null;
      }
      await transaction.commit();
      started = false;
      return profileResult.recordset[0];
    } catch (error) {
      if (started) {
        try { await transaction.rollback(); } catch { /* Preserve the original safe error result. */ }
      }
      throw error;
    }
  },
};

function publicProfile(profile) {
  return {
    userId: profile.userId,
    fullName: profile.fullName,
    email: profile.email,
    universityId: profile.universityId,
    facultyId: profile.facultyId,
    universityName: profile.universityName,
    facultyName: profile.facultyName,
    major: profile.major,
    studyYear: profile.studyYear,
    role: profile.role,
  };
}

function validateProfile(input = {}) {
  const body = input && typeof input === 'object' && !Array.isArray(input) ? input : {};
  const profile = {
    fullName: typeof body.fullName === 'string' ? body.fullName.trim() : '',
    universityId: Number(body.universityId),
    facultyId: Number(body.facultyId),
    major: typeof body.major === 'string' ? body.major.trim() : '',
    studyYear: Number(body.studyYear),
  };
  const fields = {};
  if (profile.fullName.length < 2 || profile.fullName.length > 150) fields.fullName = 'Full name must be 2 to 150 characters.';
  if (!Number.isSafeInteger(profile.universityId) || profile.universityId < 1) fields.universityId = 'Select a valid university.';
  if (!Number.isSafeInteger(profile.facultyId) || profile.facultyId < 1) fields.facultyId = 'Select a valid faculty.';
  if (!profile.major || profile.major.length > 150) fields.major = 'Major is required and must be at most 150 characters.';
  if (!Number.isSafeInteger(profile.studyYear) || profile.studyYear < 1 || profile.studyYear > 6) fields.studyYear = 'Study year must be between 1 and 6.';
  return { profile, fields };
}

export function createUsersRouter(repository = sqlRepository, authenticate = requireAuth) {
  const router = Router();

  router.get('/users/me/quiz-attempts', authenticate, async (request, response) => {
    const userId = Number(request.auth?.sub);
    if (!Number.isSafeInteger(userId) || userId < 1) {
      return response.status(401).json({ error: 'Invalid authentication token' });
    }
    try {
      const attempts = await repository.findQuizAttempts(userId);
      return response.json({ data: attempts });
    } catch {
      return response.status(500).json({ error: 'Could not retrieve quiz history' });
    }
  });

  router.get('/users/me', authenticate, async (request, response) => {
    const userId = Number(request.auth?.sub);
    if (!Number.isSafeInteger(userId) || userId < 1) {
      return response.status(401).json({ error: 'Invalid authentication token' });
    }

    try {
      const profile = await repository.findProfile(userId);
      if (!profile) return response.status(404).json({ error: 'User profile not found' });
      return response.json({ data: publicProfile(profile) });
    } catch {
      return response.status(500).json({ error: 'Could not retrieve user profile' });
    }
  });

  router.put('/users/me', authenticate, async (request, response) => {
    const userId = Number(request.auth?.sub);
    if (!Number.isSafeInteger(userId) || userId < 1) {
      return response.status(401).json({ error: 'Invalid authentication token' });
    }
    const { profile, fields } = validateProfile(request.body);
    if (Object.keys(fields).length) return response.status(400).json({ error: 'Validation failed', fields });

    try {
      const updated = await repository.updateProfile(userId, profile);
      if (!updated) return response.status(404).json({ error: 'User profile not found' });
      return response.json({ data: publicProfile(updated) });
    } catch (error) {
      if (error?.code === 'FACULTY_MISMATCH') {
        return response.status(400).json({ error: 'Faculty does not belong to the selected university', fields: { facultyId: 'Select a faculty for the selected university.' } });
      }
      if (error?.number === 547) return response.status(400).json({ error: 'Profile references are invalid' });
      return response.status(500).json({ error: 'Could not update user profile' });
    }
  });

  return router;
}

export default createUsersRouter();
