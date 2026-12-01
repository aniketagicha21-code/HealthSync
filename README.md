# HealthSync

Full-stack lab report analyzer: PDF text extraction (pdfplumber), structured analysis (GPT-4o), PostgreSQL history, React dashboard. Deployed as one Vercel project (React + FastAPI as a Python Function) with Neon Postgres.

## Local development

### Prerequisites

- Node.js 20+
- Python **3.12.x** (recommended; 3.14+ may lack prebuilt wheels for some dependencies)
- Docker (for PostgreSQL) or a local Postgres instance

### 1. Start PostgreSQL

From the repo root:

```bash
docker compose up -d
```

### 2. Backend (FastAPI)

```bash
cd backend
python3.12 -m venv .venv   # or: python3 -m venv .venv on 3.12 default systems
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

Edit `backend/.env` with your real `OPENAI_API_KEY` and matching `DATABASE_URL`.

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

API docs: http://localhost:8000/docs

### 3. Frontend (Vite + React)

```bash
cd frontend
npm install
```

The frontend calls relative `/api` paths; in dev, Vite proxies them to the backend on port 8000. No frontend env vars are needed.

```bash
npm run dev
```

App: http://localhost:5173

## Environment variables

| Variable | Where | Example |
|----------|--------|---------|
| `DATABASE_URL` | Backend | Local: `postgresql://postgres:postgres@127.0.0.1:5433/healthsync`. Production: Neon's **pooled** URL, set by the Vercel Neon integration. |
| `OPENAI_API_KEY` | Backend | `sk-proj-...` |
| `MAX_UPLOAD_MB` | Backend (optional) | Default `4`. Must stay under Vercel's 4.5 MB request-body limit. |
| `CORS_ORIGINS` | Backend (optional) | Only needed if the UI is served from a different origin than the API (not the case on Vercel). |

## Production deployment — Vercel + Neon

The whole app is **one Vercel project** (`health-sync`) on one domain:

- **Frontend:** `frontend/` is built with Vite and served as static files.
- **Backend:** `api/index.py` exposes the FastAPI app as a **Vercel Python Function**. `vercel.json` rewrites `/api/*` to it, so the browser calls the API on the same origin: no CORS and no separate API URL.
- **Database:** **Neon** serverless Postgres via the Vercel Neon integration, which sets `DATABASE_URL` (pooled, used by the app) and `DATABASE_URL_UNPOOLED` (direct, for `pg_dump`/`pg_restore` and migrations). On Vercel the app uses SQLAlchemy's `NullPool` and lets Neon's PgBouncer pool connections, since function instances are short-lived.

Setup:

1. Import the repo into Vercel with **Root Directory** = repository root (build settings come from `vercel.json`).
2. Connect **Neon** (Storage → Neon) for Production and Preview.
3. Set `OPENAI_API_KEY` for Production and Preview.
4. Deploy, then check `https://<your-domain>/api/health`.

**Uploads:** Vercel limits function request bodies to 4.5 MB, so PDFs are capped at **4 MB**. The frontend checks the size before uploading and the API rejects larger files with a clear message. Typical lab reports are a few KB to a few hundred KB.

The `render.yaml`, `backend/Procfile` and `backend/uvicorn_log_render.json` files from the earlier Render deployment are kept for reference but are no longer used.

## License

Private / portfolio use — Aniket Agicha.
