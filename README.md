## Task Management System (Track A - Full Stack)

This project implements the assessment requirements: a **Node.js + TypeScript + Prisma** backend and a **Next.js (App Router) + TypeScript** frontend for managing personal tasks.

### 1. Backend (Node.js + TypeScript + Prisma)

Location: `backend`

- **Tech**: Express, TypeScript, Prisma (SQLite), JWT, bcrypt, Zod for validation.
- **Auth Endpoints**:
  - `POST /auth/register`
  - `POST /auth/login`
  - `POST /auth/refresh`
  - `POST /auth/logout`
- **Task Endpoints** (all require Bearer access token):
  - `GET /tasks` – pagination (`page`, `pageSize`), filter by `status`, search by `search` (title)
  - `POST /tasks`
  - `GET /tasks/:id`
  - `PATCH /tasks/:id`
  - `DELETE /tasks/:id`
  - `POST /tasks/:id/toggle`

**Setup steps** (run in `backend` folder):

```bash
cd backend
npm install

# Copy env template and adjust secrets if needed
cp .env.example .env   # On Windows PowerShell: Copy-Item .env.example .env

# Prisma: generate client and create dev DB
npx prisma generate
npx prisma migrate dev --name init

# Run dev server
npm run dev
```

The backend will run on `http://localhost:4000` by default.

### 2. Frontend (Next.js App Router + TypeScript)

Location: `frontend`

- **Pages**:
  - `/login` – login form
  - `/register` – registration form
  - `/dashboard` – main task dashboard
  - `/` – redirects based on auth state (to `/dashboard` or `/login`)
- **Features**:
  - Stores **access token** and **refresh token** in `localStorage`.
  - Automatically calls `/auth/refresh` and retries when an access token expires (401).
  - Full task CRUD + toggle, with pagination, status filter, and title search.
  - Responsive, modern UI using `app/globals.css`.
  - Toast notifications for success/error and friendly handling of 401/expired sessions.

**Setup steps** (run in `frontend` folder):

```bash
cd frontend
npm install

# Point frontend to backend API if you change the default URL
setx NEXT_PUBLIC_API_BASE "http://localhost:4000"  # or use a .env.local file

npm run dev
```

Then open `http://localhost:3000` in your browser.

### 3. Usage Flow

1. Start **backend** (port 4000).
2. Start **frontend** (port 3000).
3. Go to `http://localhost:3000`:
   - Register a new user on `/register` (auto-login on success), or log in on `/login`.
   - On `/dashboard`, create tasks, edit them, delete, toggle status, filter by status, and search by title.

This satisfies the Track A requirements: secure backend API with JWT (access + refresh), hashed passwords, SQL DB via Prisma, robust validation/error handling, and a responsive Next.js frontend with full task management UI. 

