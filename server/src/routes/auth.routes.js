import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import sql from 'mssql';
import { env } from '../config/env.js';
import { getDatabasePool } from '../config/database.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const roles = new Set(['Student', 'Admin']);
const publicUser = (user) => ({
  userId: user.userId,
  fullName: user.fullName,
  email: user.email,
  universityId: user.universityId,
  facultyId: user.facultyId,
  major: user.major,
  studyYear: user.studyYear,
  role: user.role,
});

const sqlRepository = {
  async facultyBelongsToUniversity(universityId, facultyId) {
    const pool = await getDatabasePool();
    const result = await pool.request()
      .input('universityId', sql.Int, universityId)
      .input('facultyId', sql.Int, facultyId)
      .query('SELECT 1 AS found FROM dbo.Faculties WHERE UniversityID=@universityId AND FacultyID=@facultyId');
    return result.recordset.length === 1;
  },
  async findByEmail(email) {
    const pool = await getDatabasePool();
    const result = await pool.request().input('email', sql.NVarChar(255), email).query(`
      SELECT UserID AS userId, FullName AS fullName, Email AS email, PasswordHash AS passwordHash,
        UniversityID AS universityId, FacultyID AS facultyId, Major AS major, StudyYear AS studyYear, Role AS role
      FROM dbo.Users WHERE Email=@email
    `);
    return result.recordset[0] || null;
  },
  async createStudent(user) {
    const pool = await getDatabasePool();
    const result = await pool.request()
      .input('fullName', sql.NVarChar(150), user.fullName)
      .input('email', sql.NVarChar(255), user.email)
      .input('passwordHash', sql.NVarChar(255), user.passwordHash)
      .input('universityId', sql.Int, user.universityId)
      .input('facultyId', sql.Int, user.facultyId)
      .input('major', sql.NVarChar(150), user.major)
      .input('studyYear', sql.Int, user.studyYear)
      .query(`
        INSERT INTO dbo.Users (UniversityID, FacultyID, Major, StudyYear, FullName, Email, PasswordHash, Role)
        OUTPUT inserted.UserID AS userId, inserted.FullName AS fullName, inserted.Email AS email,
          inserted.UniversityID AS universityId, inserted.FacultyID AS facultyId,
          inserted.Major AS major, inserted.StudyYear AS studyYear, inserted.Role AS role
        VALUES (@universityId, @facultyId, @major, @studyYear, @fullName, @email, @passwordHash, N'Student')
      `);
    return result.recordset[0];
  },
};

function positiveInt(value) {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

function validateRegister(body) {
  const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  const major = typeof body.major === 'string' ? body.major.trim() : '';
  const universityId = positiveInt(body.universityId);
  const facultyId = positiveInt(body.facultyId);
  const studyYear = positiveInt(body.studyYear);
  const errors = {};
  if (fullName.length < 2 || fullName.length > 150) errors.fullName = 'Full name must be 2 to 150 characters.';
  if (email.length > 255 || !EMAIL_RE.test(email)) errors.email = 'Enter a valid email address.';
  if (password.length < 8 || password.length > 72) errors.password = 'Password must be 8 to 72 characters.';
  if (!universityId) errors.universityId = 'Select a valid university.';
  if (!facultyId) errors.facultyId = 'Select a valid faculty.';
  if (!major || major.length > 150) errors.major = 'Major is required and must be at most 150 characters.';
  if (!studyYear || studyYear > 6) errors.studyYear = 'Study year must be between 1 and 6.';
  return { errors, value: { fullName, email, password, major, universityId, facultyId, studyYear } };
}

function signToken(user, secret) {
  return jwt.sign({ sub: String(user.userId), role: user.role }, secret, { algorithm: 'HS256', expiresIn: '2h' });
}

export function createAuthRouter(repository = sqlRepository, secret = env.jwtSecret) {
  const router = Router();

  router.post('/auth/register', async (request, response) => {
    if (!secret || secret.length < 32) return response.status(503).json({ error: 'Authentication is not configured' });
    const { errors, value } = validateRegister(request.body || {});
    if (Object.keys(errors).length) return response.status(400).json({ error: 'Validation failed', fields: errors });
    try {
      if (!await repository.facultyBelongsToUniversity(value.universityId, value.facultyId)) {
        return response.status(400).json({ error: 'Faculty does not belong to the selected university' });
      }
      if (await repository.findByEmail(value.email)) return response.status(409).json({ error: 'An account with this email already exists' });
      const passwordHash = await bcrypt.hash(value.password, 12);
      const user = await repository.createStudent({ ...value, passwordHash });
      return response.status(201).json({ token: signToken(user, secret), user: publicUser(user) });
    } catch (error) {
      if (error?.number === 2627 || error?.number === 2601) return response.status(409).json({ error: 'An account with this email already exists' });
      console.error('Registration request failed.');
      return response.status(500).json({ error: 'Registration failed' });
    }
  });

  router.post('/auth/login', async (request, response) => {
    if (!secret || secret.length < 32) return response.status(503).json({ error: 'Authentication is not configured' });
    const email = typeof request.body?.email === 'string' ? request.body.email.trim().toLowerCase() : '';
    const password = typeof request.body?.password === 'string' ? request.body.password : '';
    if (!EMAIL_RE.test(email) || !password || password.length > 72) {
      return response.status(400).json({ error: 'Valid email and password are required' });
    }
    try {
      const user = await repository.findByEmail(email);
      if (!user || !roles.has(user.role) || !await bcrypt.compare(password, user.passwordHash)) {
        return response.status(401).json({ error: 'Invalid email or password' });
      }
      return response.json({ token: signToken(user, secret), user: publicUser(user) });
    } catch {
      console.error('Login request failed.');
      return response.status(500).json({ error: 'Login failed' });
    }
  });

  return router;
}

export default createAuthRouter();
