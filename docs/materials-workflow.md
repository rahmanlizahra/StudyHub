# PDF materials workflow

The materials workflow uses the existing `dbo.Materials` and `dbo.Uploads` tables. PDFs are stored in a private server folder, defaulting to `server/private-storage/materials` (ignored by Git). Set `MATERIAL_STORAGE_DIR` in `server/.env` to choose another protected directory. Do not place it under `client/public` or serve it with static middleware.

## API

All routes require a valid StudyHub bearer token.

- `POST /api/materials` accepts `multipart/form-data`: `file` (PDF, maximum 20 MiB), `title`, `subjectId`, `studyYear` (1–6), `language` (`az` or `en`), `category` (`lecture-notes`, `exam-questions`, `presentations`, `summaries`, `practice-exercises`), and optional `description`. The server takes the author and university/faculty/major from the authenticated student's database profile and checks the subject belongs to that faculty. It creates the material as `Pending`.
- `GET /api/materials` returns approved PDF metadata only.
- `GET /api/materials/:materialId/file` streams a PDF inline. Students can read approved PDFs; pending/rejected PDFs are restricted to current database Admin accounts.
- Existing `GET /api/admin/materials`, `GET /api/admin/materials/:materialId`, and `PATCH /api/admin/materials/:materialId/status` provide the moderation queue, details, and approval/rejection. The admin detail view can preview the protected PDF.

The API never returns a physical storage path. File references are generated UUID names, and upload metadata and the pending material row are saved in one SQL transaction. If persistence fails, the staged file is removed. No migration is needed for the current schema.

## Local verification

Start the backend and frontend, sign in as a Student, submit a PDF, then sign in as an Admin and use the Materials section to preview and approve it. Refresh the Student Materials section and open the PDF. Reject a second upload and confirm it is absent and inaccessible to the student. Uploads are limited to PDF files of at most 20 MiB.
