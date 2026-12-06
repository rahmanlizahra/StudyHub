import { Router } from 'express';
import sql from 'mssql';
import { getDatabasePool } from '../config/database.js';

function parseId(value) {
  if (!/^\d+$/.test(value || '')) return null;
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

function sendDatabaseError(response) {
  return response.status(500).json({ error: 'Database request failed' });
}

const sqlDatabase = {
  async listUniversities() {
    const pool = await getDatabasePool();
    const result = await pool.request().query(
      'SELECT UniversityID AS universityId, Name AS name FROM dbo.Universities ORDER BY Name, UniversityID',
    );
    return result.recordset;
  },
  async universityExists(universityId) {
    const pool = await getDatabasePool();
    const result = await pool.request()
      .input('universityId', sql.Int, universityId)
      .query('SELECT 1 AS found FROM dbo.Universities WHERE UniversityID = @universityId');
    return result.recordset.length > 0;
  },
  async listFaculties(universityId) {
    const pool = await getDatabasePool();
    const result = await pool.request()
      .input('universityId', sql.Int, universityId)
      .query('SELECT FacultyID AS facultyId, UniversityID AS universityId, Name AS name FROM dbo.Faculties WHERE UniversityID = @universityId ORDER BY Name, FacultyID');
    return result.recordset;
  },
  async facultyExists(facultyId) {
    const pool = await getDatabasePool();
    const result = await pool.request()
      .input('facultyId', sql.Int, facultyId)
      .query('SELECT 1 AS found FROM dbo.Faculties WHERE FacultyID = @facultyId');
    return result.recordset.length > 0;
  },
  async listSubjects(facultyId) {
    const pool = await getDatabasePool();
    const result = await pool.request()
      .input('facultyId', sql.Int, facultyId)
      .query('SELECT SubjectID AS subjectId, FacultyID AS facultyId, Name AS name FROM dbo.Subjects WHERE FacultyID = @facultyId ORDER BY Name, SubjectID');
    return result.recordset;
  },
};

export function createAcademicRouter(database = sqlDatabase) {
const router = Router();

router.get('/universities', async (request, response) => {
  try {
    return response.json({ data: await database.listUniversities() });
  } catch {
    return sendDatabaseError(response);
  }
});

router.get('/universities/:universityId/faculties', async (request, response) => {
  const universityId = parseId(request.params.universityId);
  if (!universityId) return response.status(400).json({ error: 'universityId must be a positive integer' });
  try {
    if (!await database.universityExists(universityId)) {
      return response.status(404).json({ error: 'University not found' });
    }
    return response.json({ data: await database.listFaculties(universityId) });
  } catch {
    return sendDatabaseError(response);
  }
});

router.get('/faculties/:facultyId/subjects', async (request, response) => {
  const facultyId = parseId(request.params.facultyId);
  if (!facultyId) return response.status(400).json({ error: 'facultyId must be a positive integer' });
  try {
    if (!await database.facultyExists(facultyId)) {
      return response.status(404).json({ error: 'Faculty not found' });
    }
    return response.json({ data: await database.listSubjects(facultyId) });
  } catch {
    return sendDatabaseError(response);
  }
});

return router;
}

export default createAcademicRouter();
