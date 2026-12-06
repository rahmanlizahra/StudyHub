import { Router } from 'express';
import sql from 'mssql';
import multer from 'multer';
import { randomUUID } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { mkdir, open, rename, rm, stat } from 'node:fs/promises';
import path from 'node:path';
import { pipeline } from 'node:stream/promises';
import { env } from '../config/env.js';
import { getDatabasePool } from '../config/database.js';
import { requireAuth } from '../middleware/requireAuth.js';

const MAX_FILE_BYTES = 20 * 1024 * 1024;
const categories = new Set(['lecture-notes', 'exam-questions', 'presentations', 'summaries', 'practice-exercises']);
const fileKeyPattern = /^[0-9a-f-]{36}\.pdf$/i;

function parseId(value) {
  if (!/^\d+$/.test(value || '')) return null;
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

function validateMetadata(body) {
  const fields = {};
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const description = typeof body.description === 'string' ? body.description.trim() : '';
  const subjectId = parseId(String(body.subjectId || ''));
  const studyYear = Number(body.studyYear);
  const language = typeof body.language === 'string' ? body.language.toUpperCase() : '';
  const category = typeof body.category === 'string' ? body.category : '';
  if (!title || title.length > 250) fields.title = 'Title is required and must be at most 250 characters.';
  if (description.length > 2000) fields.description = 'Description must be at most 2000 characters.';
  if (!subjectId) fields.subjectId = 'Choose a valid subject.';
  if (!Number.isInteger(studyYear) || studyYear < 1 || studyYear > 6) fields.studyYear = 'Study year must be from 1 to 6.';
  if (!['AZ', 'EN'].includes(language)) fields.language = 'Language must be az or en.';
  if (!categories.has(category)) fields.category = 'Choose a valid category.';
  return { value: { title, description: description || null, subjectId, studyYear, language, category }, fields };
}

const sqlRepository = {
  async getRole(userId) {
    const pool = await getDatabasePool();
    const result = await pool.request().input('userId', sql.Int, userId)
      .query('SELECT Role AS role FROM dbo.Users WHERE UserID=@userId');
    return result.recordset[0]?.role || null;
  },
  async getUploadProfile(userId) {
    const pool = await getDatabasePool();
    const result = await pool.request().input('userId', sql.Int, userId).query(`
      SELECT u.Role AS role,u.UniversityID AS universityId,u.FacultyID AS facultyId,
        u.Major AS major,un.Name AS universityName,f.Name AS facultyName
      FROM dbo.Users u
      JOIN dbo.Universities un ON un.UniversityID=u.UniversityID
      JOIN dbo.Faculties f ON f.FacultyID=u.FacultyID AND f.UniversityID=u.UniversityID
      WHERE u.UserID=@userId
    `);
    return result.recordset[0] || null;
  },
  async subjectBelongsToFaculty(subjectId, facultyId) {
    const pool = await getDatabasePool();
    const result = await pool.request().input('subjectId', sql.Int, subjectId).input('facultyId', sql.Int, facultyId)
      .query('SELECT 1 AS found FROM dbo.Subjects WHERE SubjectID=@subjectId AND FacultyID=@facultyId');
    return result.recordset.length === 1;
  },
  async createMaterial(material, upload) {
    const pool = await getDatabasePool();
    const transaction = new sql.Transaction(pool);
    try {
      await transaction.begin(sql.ISOLATION_LEVEL.SERIALIZABLE);
      const inserted = await new sql.Request(transaction)
        .input('userId', sql.Int, material.userId).input('universityId', sql.Int, material.universityId)
        .input('facultyId', sql.Int, material.facultyId).input('subjectId', sql.Int, material.subjectId)
        .input('title', sql.NVarChar(250), material.title).input('description', sql.NVarChar(sql.MAX), material.description)
        .input('studyYear', sql.Int, material.studyYear).input('language', sql.NVarChar(5), material.language)
        .input('category', sql.NVarChar(100), material.category)
        .query(`INSERT dbo.Materials (UserID,UniversityID,FacultyID,SubjectID,Title,Description,StudyYear,Language,Category,Status)
          OUTPUT inserted.MaterialID AS materialId
          VALUES (@userId,@universityId,@facultyId,@subjectId,@title,@description,@studyYear,@language,@category,N'Pending')`);
      const materialId = inserted.recordset[0].materialId;
      await new sql.Request(transaction).input('materialId', sql.Int, materialId)
        .input('fileName', sql.NVarChar(255), upload.fileName).input('filePath', sql.NVarChar(500), upload.filePath)
        .input('fileType', sql.NVarChar(50), 'application/pdf').input('fileSize', sql.BigInt, upload.fileSize)
        .query('INSERT dbo.Uploads (MaterialID,FileName,FilePath,FileType,FileSize) VALUES (@materialId,@fileName,@filePath,@fileType,@fileSize)');
      await transaction.commit();
      return { materialId, title: material.title, status: 'Pending' };
    } catch (error) {
      try { await transaction.rollback(); } catch { /* Keep the original database error. */ }
      throw error;
    }
  },
  async listApproved(userId) {
    const pool = await getDatabasePool();
    const result = await pool.request().input('userId', sql.Int, userId).query(`
      SELECT m.MaterialID AS id,m.Title AS title,m.Description AS description,
        un.Name AS university,f.Name AS faculty,u.Major AS major,s.Name AS subject,
        m.StudyYear AS studyYear,m.Language AS language,m.Category AS category,
        upload.FileName AS fileName,upload.FileType AS fileType,upload.FileSize AS fileSize,
        (SELECT COUNT(*) FROM dbo.Votes vote WHERE vote.MaterialID=m.MaterialID AND vote.VoteValue=1) AS likes,
        (SELECT COUNT(*) FROM dbo.Votes vote WHERE vote.MaterialID=m.MaterialID AND vote.VoteValue=-1) AS dislikes,
        (SELECT vote.VoteValue FROM dbo.Votes vote WHERE vote.MaterialID=m.MaterialID AND vote.UserID=@userId) AS userVote
      FROM dbo.Materials m
      JOIN dbo.Users u ON u.UserID=m.UserID
      JOIN dbo.Universities un ON un.UniversityID=m.UniversityID
      JOIN dbo.Faculties f ON f.FacultyID=m.FacultyID AND f.UniversityID=m.UniversityID
      JOIN dbo.Subjects s ON s.SubjectID=m.SubjectID AND s.FacultyID=m.FacultyID
      JOIN dbo.Uploads upload ON upload.MaterialID=m.MaterialID
      WHERE m.Status=N'Approved' AND LOWER(upload.FileType) IN (N'application/pdf',N'pdf')
      ORDER BY m.MaterialID DESC
    `);
    return result.recordset;
  },
  async getVoteState(materialId, userId) {
    const pool = await getDatabasePool();
    const result = await pool.request().input('materialId', sql.Int, materialId).input('userId', sql.Int, userId).query(`
      SELECT u.Role AS role,
        (SELECT COUNT(*) FROM dbo.Votes vote WHERE vote.MaterialID=m.MaterialID AND vote.VoteValue=1) AS likes,
        (SELECT COUNT(*) FROM dbo.Votes vote WHERE vote.MaterialID=m.MaterialID AND vote.VoteValue=-1) AS dislikes,
        (SELECT vote.VoteValue FROM dbo.Votes vote WHERE vote.MaterialID=m.MaterialID AND vote.UserID=@userId) AS userVote
      FROM dbo.Materials m JOIN dbo.Users u ON u.UserID=@userId
      WHERE m.MaterialID=@materialId AND m.Status=N'Approved'
    `);
    if (!result.recordset.length) return null;
    const { role, ...state } = result.recordset[0];
    return role === 'Student' ? state : { error: 'NOT_STUDENT' };
  },
  async setVote(materialId, userId, voteValue) {
    const pool = await getDatabasePool();
    const transaction = new sql.Transaction(pool);
    let started = false;
    try {
      await transaction.begin(sql.ISOLATION_LEVEL.SERIALIZABLE);
      started = true;
      const user = await new sql.Request(transaction).input('userId', sql.Int, userId)
        .query('SELECT Role AS role FROM dbo.Users WITH (UPDLOCK,HOLDLOCK) WHERE UserID=@userId');
      if (user.recordset[0]?.role !== 'Student') {
        await transaction.rollback(); started = false;
        return { error: 'NOT_STUDENT' };
      }
      const material = await new sql.Request(transaction).input('materialId', sql.Int, materialId)
        .query("SELECT MaterialID FROM dbo.Materials WITH (UPDLOCK,HOLDLOCK) WHERE MaterialID=@materialId AND Status=N'Approved'");
      if (!material.recordset.length) {
        await transaction.rollback(); started = false;
        return null;
      }
      const existing = await new sql.Request(transaction).input('userId', sql.Int, userId).input('materialId', sql.Int, materialId)
        .query('SELECT VoteID FROM dbo.Votes WITH (UPDLOCK,HOLDLOCK) WHERE UserID=@userId AND MaterialID=@materialId');
      const request = new sql.Request(transaction).input('userId', sql.Int, userId)
        .input('materialId', sql.Int, materialId).input('voteValue', sql.Int, voteValue);
      if (existing.recordset.length) {
        await request.query('UPDATE dbo.Votes SET VoteValue=@voteValue WHERE UserID=@userId AND MaterialID=@materialId');
      } else {
        await request.query('INSERT dbo.Votes (UserID,MaterialID,VoteValue) VALUES (@userId,@materialId,@voteValue)');
      }
      const state = await new sql.Request(transaction).input('userId', sql.Int, userId).input('materialId', sql.Int, materialId).query(`
        SELECT COALESCE(SUM(CASE WHEN VoteValue=1 THEN 1 ELSE 0 END),0) AS likes,
          COALESCE(SUM(CASE WHEN VoteValue=-1 THEN 1 ELSE 0 END),0) AS dislikes,
          MAX(CASE WHEN UserID=@userId THEN VoteValue END) AS userVote
        FROM dbo.Votes WHERE MaterialID=@materialId
      `);
      await transaction.commit(); started = false;
      return state.recordset[0];
    } catch (error) {
      if (started) { try { await transaction.rollback(); } catch { /* Preserve the original failure. */ } }
      throw error;
    }
  },
  async removeVote(materialId, userId) {
    const pool = await getDatabasePool();
    const transaction = new sql.Transaction(pool);
    let started = false;
    try {
      await transaction.begin(sql.ISOLATION_LEVEL.SERIALIZABLE);
      started = true;
      const user = await new sql.Request(transaction).input('userId', sql.Int, userId)
        .query('SELECT Role AS role FROM dbo.Users WITH (UPDLOCK,HOLDLOCK) WHERE UserID=@userId');
      if (user.recordset[0]?.role !== 'Student') {
        await transaction.rollback(); started = false;
        return { error: 'NOT_STUDENT' };
      }
      const material = await new sql.Request(transaction).input('materialId', sql.Int, materialId)
        .query('SELECT MaterialID FROM dbo.Materials WITH (UPDLOCK,HOLDLOCK) WHERE MaterialID=@materialId');
      if (!material.recordset.length) {
        await transaction.rollback(); started = false;
        return null;
      }
      await new sql.Request(transaction).input('userId', sql.Int, userId).input('materialId', sql.Int, materialId)
        .query('DELETE dbo.Votes WHERE UserID=@userId AND MaterialID=@materialId');
      const state = await new sql.Request(transaction).input('userId', sql.Int, userId).input('materialId', sql.Int, materialId).query(`
        SELECT COALESCE(SUM(CASE WHEN VoteValue=1 THEN 1 ELSE 0 END),0) AS likes,
          COALESCE(SUM(CASE WHEN VoteValue=-1 THEN 1 ELSE 0 END),0) AS dislikes,
          MAX(CASE WHEN UserID=@userId THEN VoteValue END) AS userVote
        FROM dbo.Votes WHERE MaterialID=@materialId
      `);
      await transaction.commit(); started = false;
      return state.recordset[0];
    } catch (error) {
      if (started) { try { await transaction.rollback(); } catch { /* Preserve the original failure. */ } }
      throw error;
    }
  },
  async getFile(materialId) {
    const pool = await getDatabasePool();
    const result = await pool.request().input('materialId', sql.Int, materialId).query(`
      SELECT m.Status AS status,upload.FilePath AS filePath,upload.FileName AS fileName,
        upload.FileType AS fileType,upload.FileSize AS fileSize
      FROM dbo.Materials m JOIN dbo.Uploads upload ON upload.MaterialID=m.MaterialID
      WHERE m.MaterialID=@materialId
    `);
    return result.recordset[0] || null;
  },
};

export function createMaterialsRouter(repository = sqlRepository, authenticate = requireAuth, storageDir = env.materialStorageDir) {
  const router = Router();
  const temporaryDir = path.join(storageDir, '.incoming');
  const receivePdf = multer({
    storage: multer.diskStorage({
      destination(_request, _file, callback) { mkdir(temporaryDir, { recursive: true }).then(() => callback(null, temporaryDir), callback); },
      filename(_request, _file, callback) { callback(null, `${randomUUID()}.upload`); },
    }),
    limits: { fileSize: MAX_FILE_BYTES, files: 1, fields: 8, fieldSize: 16 * 1024 },
    fileFilter(_request, file, callback) {
      if (file.mimetype !== 'application/pdf' || path.extname(file.originalname).toLowerCase() !== '.pdf') {
        return callback(Object.assign(new Error('INVALID_FILE_TYPE'), { code: 'INVALID_FILE_TYPE' }));
      }
      return callback(null, true);
    },
  }).single('file');

  router.post('/materials', authenticate, async (request, response, next) => {
    const userId = Number(request.auth?.sub);
    if (!Number.isSafeInteger(userId) || userId < 1) return response.status(401).json({ error: 'Invalid authentication token' });
    try {
      const profile = await repository.getUploadProfile(userId);
      if (!profile) return response.status(404).json({ error: 'User profile not found' });
      if (profile.role !== 'Student') return response.status(403).json({ error: 'Only students can upload materials' });
      request.uploadProfile = profile;
      return receivePdf(request, response, async (uploadError) => {
        if (uploadError) {
          if (uploadError.code === 'LIMIT_FILE_SIZE') return response.status(413).json({ error: 'PDF must not exceed 20 MB' });
          if (uploadError.code === 'INVALID_FILE_TYPE') return response.status(400).json({ error: 'Only PDF files are accepted' });
          if (uploadError instanceof multer.MulterError) return response.status(400).json({ error: 'Invalid upload request' });
          return next(uploadError);
        }
        if (!request.file) return response.status(400).json({ error: 'A PDF file is required' });
        const { value, fields } = validateMetadata(request.body || {});
        if (Object.keys(fields).length) {
          await rm(request.file.path, { force: true });
          return response.status(400).json({ error: 'Validation failed', fields });
        }
        let storedPath;
        try {
          const signatureFile = await open(request.file.path, 'r');
          const signature = Buffer.alloc(5);
          await signatureFile.read(signature, 0, signature.length, 0);
          await signatureFile.close();
          if (signature.toString('ascii') !== '%PDF-') {
            await rm(request.file.path, { force: true });
            return response.status(400).json({ error: 'The uploaded file is not a valid PDF' });
          }
          if (!await repository.subjectBelongsToFaculty(value.subjectId, request.uploadProfile.facultyId)) {
            await rm(request.file.path, { force: true });
            return response.status(400).json({ error: 'Subject does not belong to your faculty', fields: { subjectId: 'Choose a subject in your faculty.' } });
          }
          await mkdir(storageDir, { recursive: true });
          const fileKey = `${randomUUID()}.pdf`;
          storedPath = path.join(storageDir, fileKey);
          await rename(request.file.path, storedPath);
          const fileName = path.basename(String(request.file.originalname).replace(/\\/g, '/'))
            .replace(/[\u0000-\u001f\u007f/]/g, '').slice(0, 255) || 'study-material.pdf';
          const result = await repository.createMaterial({
            userId, universityId: request.uploadProfile.universityId, facultyId: request.uploadProfile.facultyId,
            subjectId: value.subjectId, title: value.title, description: value.description,
            studyYear: value.studyYear, language: value.language, category: value.category,
          }, { fileName, filePath: fileKey, fileSize: request.file.size });
          return response.status(201).json({ data: result });
        } catch (error) {
          if (storedPath) await rm(storedPath, { force: true }).catch(() => {});
          else if (request.file?.path) await rm(request.file.path, { force: true }).catch(() => {});
          if (error?.number === 547) return response.status(400).json({ error: 'The selected academic information is invalid' });
          return response.status(500).json({ error: 'Could not save the material' });
        }
      });
    } catch {
      return response.status(500).json({ error: 'Could not verify upload permissions' });
    }
  });

  router.get('/materials', authenticate, async (request, response) => {
    const userId = Number(request.auth?.sub);
    if (!Number.isSafeInteger(userId) || userId < 1) return response.status(401).json({ error: 'Invalid authentication token' });
    try { return response.json({ data: await repository.listApproved(userId) }); }
    catch { return response.status(500).json({ error: 'Could not retrieve materials' }); }
  });

  router.get('/materials/:materialId/vote', authenticate, async (request, response) => {
    const materialId = parseId(request.params.materialId);
    const userId = Number(request.auth?.sub);
    if (!materialId) return response.status(400).json({ error: 'materialId must be a positive integer' });
    if (!Number.isSafeInteger(userId) || userId < 1) return response.status(401).json({ error: 'Invalid authentication token' });
    try {
      const state = await repository.getVoteState(materialId, userId);
      if (!state) return response.status(404).json({ error: 'Material not found' });
      if (state.error === 'NOT_STUDENT') return response.status(403).json({ error: 'Only students can vote on materials' });
      return response.json({ data: state });
    } catch { return response.status(500).json({ error: 'Could not retrieve material votes' }); }
  });

  router.put('/materials/:materialId/vote', authenticate, async (request, response) => {
    const materialId = parseId(request.params.materialId);
    const userId = Number(request.auth?.sub);
    const voteValue = request.body?.voteValue;
    if (!materialId) return response.status(400).json({ error: 'materialId must be a positive integer' });
    if (!Number.isSafeInteger(userId) || userId < 1) return response.status(401).json({ error: 'Invalid authentication token' });
    if (![-1, 1].includes(voteValue)) return response.status(400).json({ error: 'voteValue must be 1 (like) or -1 (dislike)' });
    try {
      const state = await repository.setVote(materialId, userId, voteValue);
      if (!state) return response.status(404).json({ error: 'Material not found or not approved' });
      if (state.error === 'NOT_STUDENT') return response.status(403).json({ error: 'Only students can vote on materials' });
      return response.json({ data: state });
    } catch { return response.status(500).json({ error: 'Could not save material vote' }); }
  });

  router.delete('/materials/:materialId/vote', authenticate, async (request, response) => {
    const materialId = parseId(request.params.materialId);
    const userId = Number(request.auth?.sub);
    if (!materialId) return response.status(400).json({ error: 'materialId must be a positive integer' });
    if (!Number.isSafeInteger(userId) || userId < 1) return response.status(401).json({ error: 'Invalid authentication token' });
    try {
      const state = await repository.removeVote(materialId, userId);
      if (!state) return response.status(404).json({ error: 'Material not found' });
      if (state.error === 'NOT_STUDENT') return response.status(403).json({ error: 'Only students can vote on materials' });
      return response.json({ data: state });
    } catch { return response.status(500).json({ error: 'Could not remove material vote' }); }
  });

  router.get('/materials/:materialId/file', authenticate, async (request, response) => {
    const materialId = parseId(request.params.materialId);
    if (!materialId) return response.status(400).json({ error: 'materialId must be a positive integer' });
    try {
      const material = await repository.getFile(materialId);
      if (!material) return response.status(404).json({ error: 'Material not found' });
      if (!['application/pdf', 'pdf'].includes(String(material.fileType || '').toLowerCase())) return response.status(404).json({ error: 'Material file not found' });
      if (material.status !== 'Approved') {
        const role = await repository.getRole(Number(request.auth?.sub));
        if (role !== 'Admin') return response.status(404).json({ error: 'Material not found' });
      }
      if (!fileKeyPattern.test(material.filePath || '')) return response.status(404).json({ error: 'Material file not found' });
      const filePath = path.resolve(storageDir, material.filePath);
      if (path.dirname(filePath) !== path.resolve(storageDir)) return response.status(404).json({ error: 'Material file not found' });
      const fileInfo = await stat(filePath);
      if (!fileInfo.isFile()) return response.status(404).json({ error: 'Material file not found' });
      const safeName = String(material.fileName || 'study-material.pdf').replace(/[\r\n"\\/]/g, '_');
      response.set({
        'Content-Type': 'application/pdf', 'Content-Length': String(fileInfo.size),
        'Content-Disposition': `inline; filename="${safeName}"; filename*=UTF-8''${encodeURIComponent(safeName)}`,
        'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff',
      });
      return await pipeline(createReadStream(filePath), response);
    } catch (error) {
      if (response.headersSent) return response.destroy(error);
      return response.status(500).json({ error: 'Could not retrieve material file' });
    }
  });

  return router;
}

export default createMaterialsRouter();
