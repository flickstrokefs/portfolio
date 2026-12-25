# Repository Guide for Coding Agents

This file is the repository-wide orientation guide. Keep it concise and update it when the architecture or commands change. Follow any deeper `AGENTS.md` files for the directory being edited; in particular, `frontend/AGENTS.md` contains generated Next.js-specific instructions.

## Project overview

S/LAB is a personal portfolio presented as an interactive laboratory notebook. The repository has two independently run applications:

- `frontend/`: Next.js App Router, React, TypeScript and CSS. It is the user-facing portfolio.
- `backend/`: FastAPI JSON API. Portfolio content is read from `backend/data/content.json`; contact submissions use PostgreSQL when configured and have a local JSON fallback.

The root Markdown files (`Architecture.md`, `Design.md`, `Rules.md`, `api-end.md`, `PRD.md`) provide product/design context. Some details may be stale; use the source code and this guide for current behavior, and correct docs when a requested change makes them inaccurate.

## Frontend map

- `frontend/app/page.tsx` and `frontend/app/{about,projects,field-notes,contact}/page.tsx`: route entries; each selects a page view from `LabNotebook`.
- `frontend/app/layout.tsx`: document metadata, Google fonts, global CSS and Vercel analytics.
- `frontend/app/globals.css`: primary design tokens, layout, responsive styles and motion behavior. Tailwind is installed, but most current styling lives here.
- `frontend/components/lab-notebook.tsx`: shared client-side site navigation, route-specific section composition, portfolio data loading and contact form state.
- `frontend/components/`: focused visual/interactive sections (archive, academic panel, bulletin board, toolbox, lanyard, etc.). Keep the Three.js lanyard bounded within its intended hero area.
- `frontend/data/content.ts`: typed static portfolio content and fallback values. Do not invent personal facts, links, projects, credentials or achievements.
- `frontend/lib/api.ts`: typed API fetchers and response normalization. API calls currently throw on HTTP/network errors; `LabNotebook` keeps its initialized static content when a request fails and applies successful responses independently.
- `frontend/app/api/contact/route.ts`: Next.js server route that validates required fields and forwards contact messages to FastAPI.
- `frontend/public/`: static images, 3D model and project assets.

Frontend environment variables are documented in `frontend/.env.example`:

- `NEXT_PUBLIC_API_URL`: FastAPI base URL used by browser-side content requests (defaults to the hosted API).
- `BACKEND_API_URL`: server-side FastAPI URL for the contact proxy (defaults locally to `http://127.0.0.1:8000`).

Commands (run from `frontend/`):

```bash
npm install
npm run dev
npm run build
npm run start
```

`frontend/package.json` defines no lint or test script. `next.config.mjs` currently sets `typescript.ignoreBuildErrors: true`, so a successful Next build does not establish that TypeScript is clean. The repository also has both npm and pnpm lockfiles; avoid changing lockfiles or package manager conventions without a reason.

## Backend map

- `backend/main.py`: FastAPI app, CORS, startup lifespan and router registration; startup calls `init_db()`.
- `backend/routers/profile.py`: `/api/v1/profile` and `/api/v1/academic`.
- `backend/routers/projects.py`: `/api/v1/projects` and `/api/v1/projects/{project_id}`.
- `backend/routers/skills.py`: skills, achievements, credentials and roadmap endpoints.
- `backend/routers/contact.py`: validates and processes `/api/v1/contact`, stores the submission, then schedules email notification.
- `backend/models.py`: Pydantic request and response schemas.
- `backend/data/content.json`: live API source for portfolio profile, academic, project and other content. Keep its shape aligned with `models.py` and the frontend types/normalizers.
- `backend/database.py`: optional PostgreSQL connection and contact-submission persistence. `DATABASE_URL` is read from environment or `backend/.env`.
- `backend/email_service.py`: optional Resend/SMTP notification, configured through the variables in `backend/.env.example`.
- `backend/schema.sql`: database schema reference.

Portfolio GET endpoints read JSON; PostgreSQL is used for contact submissions rather than as the portfolio content source. If DB persistence fails or is unavailable, contact handling attempts `backend/data/contact_messages.json`. Email is sent in a FastAPI background task when configured.

Commands (run from `backend/`):

```bash
python -m venv .venv
# Windows PowerShell: .\.venv\Scripts\Activate.ps1
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

FastAPI docs are at `/docs` and `/redoc`; health routes are `/` and `/health`.

## API and data flow

- Browser content requests go directly to `${NEXT_PUBLIC_API_URL}/api/v1/...`.
- Contact form submits to the same-origin Next.js `POST /api/contact` route, which forwards to FastAPI `POST /api/v1/contact`.
- The frontend starts with static values from `frontend/data/content.ts` and updates sections when individual API requests succeed. Do not assume API fetchers themselves silently fall back on network errors.
- Keep backend response fields, Pydantic schemas and frontend TypeScript types/normalization consistent when changing content contracts.

## Change guidance

- Preserve the existing paper/blueprint lab-notebook visual identity. Prefer existing CSS variables and components; avoid broad redesigns or unrelated cleanup.
- Keep editable content in the existing data sources rather than scattering it through JSX.
- Preserve keyboard access, visible focus, responsive behavior and reduced-motion support for interactions.
- Keep secrets server-side; never add credentials to `NEXT_PUBLIC_*` variables or commit `.env` files.
- Before editing frontend code, read `frontend/AGENTS.md`. It requires consulting the installed Next.js documentation under `frontend/node_modules/next/dist/docs/` for the relevant API/convention because this project uses a version with breaking changes. Preserve that generated instruction block.
- Do not claim validation that was not run. No test suite is defined in the frontend package; backend includes `test_signal.py`, but inspect it before treating it as a general test suite.
