# StudyHub

StudyHub is a bilingual (Azerbaijani and English) university study material and exam preparation platform.

## Project layout

```text
StudyHub/
├── client/                 # React browser application
│   ├── public/             # Static files served as-is
│   └── src/                # React application source
│       ├── assets/          # Images, icons, and other imported assets
│       ├── components/      # Reusable interface pieces
│       ├── contexts/        # Shared React state providers
│       ├── features/        # UI and logic grouped by product area
│       ├── hooks/           # Reusable React hooks
│       ├── pages/           # Route-level screens
│       ├── services/        # Client API and Supabase access
│       ├── styles/          # Global styles and design tokens
│       └── utils/           # Small frontend helper functions
├── server/                 # Express API application
│   └── src/
│       ├── config/          # Environment and service configuration
│       ├── controllers/     # HTTP request and response handlers
│       ├── middleware/      # Shared request processing (auth, errors, etc.)
│       ├── routes/          # API endpoint definitions
│       ├── services/        # Reusable application and data-access logic
│       └── utils/           # Small backend helper functions
└── docs/                   # Team decisions and project documentation
```

## Folder and file guide

### Root

- `README.md` — project overview, architecture map, and onboarding notes.
- `.gitignore` — excludes dependencies, local secrets, generated output, and editor files from Git.

### Client (`client/`)

- `client/public/` — files such as the site icon that are copied or served without being imported by React.
- `client/src/` — all source code for the browser application.
- `client/src/assets/` — images, icons, and other assets imported by the app.
- `client/src/components/` — interface parts that can be reused across pages.
- `client/src/contexts/` — React context providers for state shared across distant parts of the app.
- `client/src/features/` — feature-specific code, grouped by areas such as materials, quizzes, and profiles as they are added.
- `client/src/hooks/` — reusable functions built around React hooks.
- `client/src/pages/` — screens connected to application routes.
- `client/src/services/` — browser-side calls to the Express API or Supabase.
- `client/src/styles/` — global CSS, shared tokens, and related styling.
- `client/src/utils/` — small frontend helpers that do not belong to one feature.

### Server (`server/`)

- `server/src/` — Express application source code.
- `server/src/config/` — reads and checks configuration such as environment variables and service settings.
- `server/src/controllers/` — handles HTTP input and output, delegating work to services.
- `server/src/middleware/` — reusable Express request steps, such as authentication and error handling.
- `server/src/routes/` — connects API paths and HTTP methods to controllers.
- `server/src/services/` — application rules and operations shared by controllers.
- `server/src/utils/` — small backend helpers that are not tied to a single route or service.

### Database and documentation

- `server/src/config/database.js` — SQL Server connection configuration and the reusable connection pool. Credentials are read from environment variables.
- `docs/` — supporting team documentation, such as setup instructions, architecture notes, and contribution guidance.
- The existing `supabase/` directory contains empty placeholders and is not used by the backend.

## Notes for the team

Some frontend areas still contain demo screens and browser-only interactions. Authentication, academic lookups, profile endpoints, health checks, and the quiz API use the Express backend; SQL Server schema changes remain separate reviewable migrations and are never run automatically by the backend.

## Configure the SQL Server connection

The backend uses the `mssql` package with SQL Server Authentication. In SSMS, use or configure a SQL Server login with access to the already-created `StudyHub` database. The Node backend does not currently use Windows Integrated Authentication.

1. Copy `server/.env.example` to `server/.env`.
2. Set the values in `server/.env` for your SQL Server. Do not commit this file; `.env` files are ignored by Git.

| Variable | Value to enter |
| --- | --- |
| `DB_SERVER` | SQL Server host, such as `localhost` or its network host name. |
| `DB_PORT` | TCP port, usually `1433`. For a named instance using dynamic ports, leave this blank and set `DB_INSTANCE_NAME`. |
| `DB_INSTANCE_NAME` | Optional instance name, such as `SQLEXPRESS`; otherwise leave blank. A fixed TCP port is generally easier to configure. |
| `DB_NAME` | `StudyHub` |
| `DB_USER` | The SQL Server Authentication login name you configured in SSMS. |
| `DB_PASSWORD` | That login's password. |
| `DB_ENCRYPT` | Usually `true`. |
| `DB_TRUST_SERVER_CERTIFICATE` | `true` can help with a self-signed certificate on a local development server. Use `false` when the server certificate is trusted, especially in production. |

The example file contains placeholders, not working credentials. Replace `DB_USER` and `DB_PASSWORD` with your own SQL Server login details. If SSMS currently connects using Windows Authentication, create/use a SQL Server Authentication login or ask your database administrator to configure one; this backend configuration does not support Windows Authentication.

## Academic lookup API (Phase 1)

The backend exposes read-only lookup endpoints backed by the existing SQL Server tables:

| Method and path | Success response |
| --- | --- |
| `GET /api/universities` | `{ "data": [{ "universityId": 1, "name": "Example University" }] }` |
| `GET /api/universities/1/faculties` | `{ "data": [{ "facultyId": 2, "universityId": 1, "name": "Computing" }] }` |
| `GET /api/faculties/2/subjects` | `{ "data": [{ "subjectId": 3, "facultyId": 2, "name": "Databases" }] }` |

The list endpoints return an empty `data` array when a valid parent has no children. IDs must be positive integers (otherwise HTTP 400); a well-formed ID for a missing university or faculty returns HTTP 404. Database failures return HTTP 500 with `{ "error": "Database request failed" }`.

The frontend service functions are in `client/src/services/academic.js`. Set `VITE_API_BASE_URL=http://localhost:3000` in `client/.env` (see `.env.example`) and restart Vite after changing environment variables. The API returns database identity values as `universityId`, `facultyId`, and `subjectId`; hierarchy filters ensure children belong to the requested parent.

Example requests: `GET http://localhost:3000/api/universities`, `GET http://localhost:3000/api/universities/1/faculties`, and `GET http://localhost:3000/api/faculties/2/subjects`.

Start the API from the `server/` folder:

```powershell
npm install
npm run dev
```

`GET http://localhost:3000/api/health` checks that Express is running. `GET http://localhost:3000/api/health/db` attempts a SQL Server connection and runs `SELECT 1`; it needs no tables. It returns HTTP 200 when connected or HTTP 503 when the database is unavailable, without returning connection credentials or driver details. For production, start the API with `npm start`.

Run the backend tests from `server/` with `npm test`.

## SQL Server quiz module

Authenticated quiz endpoints use the existing `Quizzes`, `Questions`, and `QuizAttempts` tables. `GET /api/quizzes` lists all quizzes, `GET /api/quizzes/:quizId/questions` returns prompts and choices without correct answers, and `POST /api/quizzes/:quizId/attempts` accepts `{ "answers": [{ "questionId": 1, "answer": "A" }] }`. The authenticated user ID comes from the verified JWT. The server grades submissions and stores the correct-answer count, total question count, and database-generated submission time in `QuizAttempts`.

Review `migrations/003_seed_quizzes.sql` and `migrations/004_seed_new_quizzes.sql` before running them. They are data-only, idempotent seeds for the existing tables; neither creates nor alters schema, and the application does not run them automatically. Set `@CreatedByUserID` to an existing user before execution. The new seed checks each subject before creating it, associates missing subjects with the matching uniquely named faculty, and stops and rolls back on missing or ambiguous prerequisites or conflicting quiz content. Run it after the academic seed has been applied and reviewed.

## Run the frontend

1. Install Node.js (which includes npm) if it is not already installed.
2. Open a terminal in `client/`.
3. Install the frontend packages with `npm install`.
4. Start the development server with `npm run dev` and open the local address printed in the terminal.

Use `npm run build` to create a production build in `client/dist/`, or `npm run preview` to preview that build locally.

### Frontend files

- `client/package.json` — frontend dependencies and development/build scripts.
- `client/index.html` — browser HTML shell, page title, metadata, and font links.
- `client/vite.config.js` — Vite configuration with the React plugin.
- `client/src/main.jsx` — React entry point; mounts the app and loads global CSS.
- `client/src/App.jsx` — landing page content, bilingual text, language toggle, and mobile navigation state.
- `client/src/styles/global.css` — shared colors, typography defaults, and base browser styles.
- `client/src/styles/App.css` — landing page layout, components, and responsive breakpoints.
