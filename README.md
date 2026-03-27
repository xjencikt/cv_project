# TackBoard — AI-Powered Resume Optimizer

## Overview

TackBoard is a SaaS application that uses Claude (Anthropic) to optimize resumes for specific
job descriptions. Upload or paste your resume, provide a job posting, and the AI rewrites your
bullet points to match ATS keywords, calculates a compatibility score, and generates a tailored
cover letter — all in under 30 seconds.

---

## Tech Stack

| Layer       | Technology                                      |
|-------------|--------------------------------------------------|
| Frontend    | React 18, Vite, Tailwind CSS, TanStack Query     |
| Backend     | FastAPI (Python 3.11+), SQLAlchemy (async)       |
| Database    | PostgreSQL 15 (via asyncpg)                     |
| Cache       | Redis                                            |
| AI          | Anthropic Claude API                             |
| Auth        | JWT (python-jose) + bcrypt (passlib)             |
| Payments    | Stripe (Checkout Sessions)                       |
| File storage| Supabase Storage (optional)                      |
| File parsing| pdfplumber (PDF), python-docx (DOCX)             |
| Export      | ReportLab (PDF), python-docx (DOCX)             |
| Deployment  | Railway (backend) + Vercel (frontend)            |

---

## Project Structure

```
cv_project/
├── .env.example              # Environment variable template
├── README.md
├── backend/
│   ├── requirements.txt
│   ├── alembic.ini
│   └── app/
│       ├── main.py           # FastAPI app entry point
│       ├── config.py         # Settings (pydantic-settings)
│       ├── db/               # Database engine & session
│       ├── models/           # SQLAlchemy ORM models
│       ├── api/              # Route handlers
│       │   ├── auth.py       # /api/auth/*
│       │   ├── resume.py     # /api/resume/*
│       │   ├── optimize.py   # /api/optimize/*
│       │   └── payments.py   # /api/payments/*
│       └── services/         # Business logic
│           ├── ai.py         # Claude integration
│           ├── parser.py     # PDF/DOCX parsing
│           └── export.py     # DOCX/PDF export
└── frontend/
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── index.html
    └── src/
        ├── main.jsx          # React entry point
        ├── App.jsx           # Router setup
        ├── index.css         # Tailwind directives + globals
        ├── api/
        │   └── client.js     # Axios instance with interceptors
        ├── hooks/
        │   ├── useAuth.js    # Auth queries & mutations
        │   └── useOptimize.js# Optimization queries & mutations
        ├── pages/
        │   ├── Home.jsx      # Landing page
        │   ├── Login.jsx     # Login / Register
        │   └── AppPage.jsx   # Main optimizer page
        └── components/
            ├── UploadForm.jsx    # Resume input (file + text)
            ├── ResultsView.jsx   # Diff, cover letter, keywords
            ├── CoverLetter.jsx   # Cover letter display
            ├── Dashboard.jsx     # Optimization history
            └── PricingModal.jsx  # Upgrade modal
```

---

## Prerequisites

- Python 3.11+
- Node.js 18+
- PostgreSQL 15+
- Redis 7+

---

## Setup Instructions

### Backend Setup

```bash
cd backend

# 1. Create and activate a virtual environment
python -m venv venv
source venv/bin/activate       # macOS / Linux
# venv\Scripts\activate        # Windows

# 2. Install dependencies
pip install -r requirements.txt

# 3. Configure environment variables
cp ../.env.example ../.env
# Edit .env and fill in all required values

# 4. Run database migrations
alembic upgrade head

# 5. Start the development server
uvicorn app.main:app --reload --port 8000
```

### Frontend Setup

```bash
cd frontend

# 1. Install dependencies
npm install

# 2. Configure environment variables
# Create frontend/.env.local with:
# VITE_API_URL=/api

# 3. Start the development server
npm run dev
# App will be available at http://localhost:5173
```

The Vite dev server proxies `/api` requests to `http://localhost:8000`, so both
services communicate seamlessly during local development.

---

## Environment Variables

| Variable                  | Required | Description                                              |
|---------------------------|----------|----------------------------------------------------------|
| `ANTHROPIC_API_KEY`       | Yes      | Anthropic API key for Claude                             |
| `DATABASE_URL`            | Yes      | PostgreSQL connection string (asyncpg dialect)           |
| `REDIS_URL`               | Yes      | Redis connection URL                                     |
| `SECRET_KEY`              | Yes      | JWT signing secret — use a long random string            |
| `STRIPE_SECRET_KEY`       | Yes      | Stripe secret key (test or live)                         |
| `STRIPE_WEBHOOK_SECRET`   | Yes      | Stripe webhook signing secret                            |
| `STRIPE_PRICE_ID_PAYG`    | Yes      | Stripe price ID for the pay-as-you-go product            |
| `STRIPE_PRICE_ID_PRO`     | Yes      | Stripe price ID for the Pro subscription                 |
| `FRONTEND_URL`            | Yes      | Frontend origin URL (used for CORS and Stripe redirects) |
| `SUPABASE_URL`            | No       | Supabase project URL (file storage)                      |
| `SUPABASE_KEY`            | No       | Supabase anon key                                        |

---

## API Endpoints

### Auth

| Method | Path                  | Description                        |
|--------|-----------------------|------------------------------------|
| POST   | `/api/auth/register`  | Create account, returns JWT        |
| POST   | `/api/auth/login`     | Login (OAuth2 form), returns JWT   |
| GET    | `/api/auth/me`        | Get current user info & credits    |

### Resume

| Method | Path                  | Description                           |
|--------|-----------------------|---------------------------------------|
| POST   | `/api/resume/upload`  | Upload PDF or DOCX (multipart)        |
| POST   | `/api/resume/text`    | Submit resume as plain text           |

### Optimize

| Method | Path                     | Description                          |
|--------|--------------------------|--------------------------------------|
| POST   | `/api/optimize`          | Run optimization (deducts 1 credit)  |
| GET    | `/api/optimize/{id}`     | Fetch a single optimization result   |
| GET    | `/api/optimize/history`  | List current user's optimization history |

### Payments

| Method | Path                      | Description                                  |
|--------|---------------------------|----------------------------------------------|
| POST   | `/api/payments/checkout`  | Create Stripe Checkout Session, returns URL  |
| POST   | `/api/payments/webhook`   | Stripe webhook endpoint                      |

---

## Deployment

### Backend — Railway

1. Create a new Railway project and add a PostgreSQL plugin and Redis plugin.
2. Connect your GitHub repository.
3. Set all environment variables in the Railway dashboard.
4. Railway will detect the `requirements.txt` and run:
   ```
   uvicorn app.main:app --host 0.0.0.0 --port $PORT
   ```
5. Run migrations once via the Railway shell:
   ```
   alembic upgrade head
   ```

### Frontend — Vercel

1. Import the repository into Vercel and set the root directory to `frontend`.
2. Set the build command to `npm run build` and output directory to `dist`.
3. Add an environment variable:
   - `VITE_API_URL` = `https://your-railway-backend.up.railway.app/api`
4. Deploy. Vercel will serve the static build.

---

## Credits System

ResumeAI uses a simple credit-based system:

| Plan            | Credits  | Cost                           |
|-----------------|----------|--------------------------------|
| Free            | 3        | $0 — no card required          |
| Pay-as-you-go   | 10       | $4 one-time purchase           |
| Pro (monthly)   | Unlimited| $14/month subscription         |

- Each optimization run costs **1 credit**.
- Free credits are granted automatically on registration.
- Pay-as-you-go credits are added to the user's balance via a Stripe Checkout Session.
- Pro subscribers have unlimited access for the duration of their active subscription.
- Credit balance is visible in the app header and dashboard at all times.
