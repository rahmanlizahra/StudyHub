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
├── supabase/               # Database setup kept in version control
│   ├── migrations/          # Ordered SQL schema changes
│   └── seed/                # Optional local/demo database data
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

- `supabase/migrations/` — numbered SQL files that describe database changes over time.
- `supabase/seed/` — optional SQL or data files for setting up local/demo records.
- `docs/` — supporting team documentation, such as setup instructions, architecture notes, and contribution guidance.

## Notes for the team

The frontend currently contains the initial React landing page. Authentication, API calls, and database connections are not implemented.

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
