import io
import logging
from datetime import datetime
from typing import Optional

import httpx
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from pydantic import BaseModel
from sqlalchemy import select, desc
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user
from app.config import settings
from app.db.database import get_db
from app.models.user import User
from app.models.job_search import JobSearchHistory

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/jobs", tags=["jobs"])

ADZUNA_URL = "https://api.adzuna.com/v1/api/jobs/{country}/search/1"

SUPPORTED_COUNTRIES = {
    "gb", "us", "au", "ca", "de", "fr", "nl",
    "nz", "za", "in", "sg", "at", "be", "ch",
}


# ── Schemas ───────────────────────────────────────────────────────────────────

class TownEntry(BaseModel):
    city: str
    country: str  # Adzuna country code, e.g. "gb", "us", "de"


class JobMatchRequest(BaseModel):
    cv_text: str
    towns: list[TownEntry]


# ── File text extraction ──────────────────────────────────────────────────────

def _extract_text_from_pdf(data: bytes) -> str:
    import pdfplumber
    text_parts = []
    with pdfplumber.open(io.BytesIO(data)) as pdf:
        for page in pdf.pages:
            t = page.extract_text()
            if t:
                text_parts.append(t)
    return "\n".join(text_parts)


def _extract_text_from_docx(data: bytes) -> str:
    import docx
    doc = docx.Document(io.BytesIO(data))
    return "\n".join(p.text for p in doc.paragraphs if p.text.strip())


async def _extract_text_from_upload(file: UploadFile) -> str:
    data = await file.read()
    filename = (file.filename or "").lower()
    if filename.endswith(".pdf"):
        text = _extract_text_from_pdf(data)
    elif filename.endswith(".docx"):
        text = _extract_text_from_docx(data)
    else:
        raise HTTPException(
            status_code=400,
            detail="Unsupported file type. Upload a .pdf or .docx file.",
        )
    if not text.strip():
        raise HTTPException(status_code=400, detail="Could not extract text from the file.")
    return text


class JobResult(BaseModel):
    title: str
    company: str
    location: str
    description: str
    url: str
    salary: Optional[str]
    match_score: int


class JobMatchResponse(BaseModel):
    jobs: list[JobResult]
    extracted_title: str
    extracted_skills: list[str]


class JobSearchHistoryItem(BaseModel):
    id: str
    searched_titles: list[str]
    skills: list[str]
    towns: list[dict]
    jobs_count: int
    created_at: datetime


class JobSearchHistoryDetail(BaseModel):
    id: str
    towns: list[dict]
    jobs_count: int
    created_at: datetime
    jobs: list[JobResult]


# ── Helpers ───────────────────────────────────────────────────────────────────

import re as _re

# Common tech terms used to extract what a job is looking for
TECH_VOCAB: list[str] = [
    # Languages
    "python", "java", "javascript", "typescript", "sql", "php", "ruby", "golang",
    "rust", "scala", "kotlin", "swift", "bash", "r",
    # Frontend
    "react", "vue", "angular", "nextjs", "html", "css", "tailwind", "webpack",
    # Backend / frameworks
    "django", "flask", "fastapi", "spring", "rails", "express", "nodejs", "node",
    "laravel", "symfony",
    # Data / ML / AI
    "machine learning", "deep learning", "llm", "nlp", "computer vision",
    "data science", "data analysis", "artificial intelligence",
    "pytorch", "tensorflow", "keras", "scikit-learn", "pandas", "numpy",
    "hugging face", "langchain", "openai", "transformers",
    # Databases
    "postgresql", "mysql", "mongodb", "redis", "elasticsearch", "sqlite",
    "cassandra", "dynamodb",
    # DevOps / infra
    "docker", "kubernetes", "aws", "azure", "gcp", "terraform", "ansible",
    "linux", "ci/cd", "jenkins", "github actions",
    # Tools
    "git", "github", "gitlab", "jira", "confluence", "agile", "scrum",
    "selenium", "pytest", "junit", "testing",
    # APIs
    "rest", "graphql", "grpc", "microservices", "api",
    # Other common
    "unity", "opengl", "opencv", "spark", "airflow", "kafka",
]

# Sort longest first so multi-word terms match before their subwords
TECH_VOCAB.sort(key=len, reverse=True)


def _term_in_text(term: str, text: str) -> bool:
    """Word-boundary aware check — prevents 'go' matching inside 'django'."""
    return bool(_re.search(r"(?<!\w)" + _re.escape(term) + r"(?!\w)", text))


def _extract_job_requirements(job_text: str) -> list[str]:
    """Return tech terms from TECH_VOCAB that appear in the job description."""
    lower = job_text.lower()
    found: list[str] = []
    seen_chars: set[int] = set()
    for term in TECH_VOCAB:
        m = _re.search(r"(?<!\w)" + _re.escape(term) + r"(?!\w)", lower)
        if m and m.start() not in seen_chars:
            found.append(term)
            seen_chars.update(range(m.start(), m.end()))
    return found


def _user_has(cv_skills: list[str], requirement: str) -> bool:
    """Check if any CV skill covers a job requirement."""
    req_lower = requirement.lower()
    for skill in cv_skills:
        skill_lower = _re.sub(r"\s*\(.*?\)", "", skill).strip().lower()
        if req_lower in skill_lower or skill_lower in req_lower:
            return True
        # Word-level fallback for multi-word terms
        req_words = [w for w in req_lower.split() if len(w) > 2]
        skill_words = [w for w in skill_lower.split() if len(w) > 2]
        if req_words and skill_words and any(w in skill_words for w in req_words):
            return True
    return False


def _normalise(text: str) -> str:
    """Lowercase, strip parens, normalise US/UK spelling variants."""
    t = _re.sub(r"\s*\(.*?\)", "", text).strip().lower()
    # Common UK/US spelling differences relevant to job ads
    t = t.replace("modelling", "modeling").replace("analyse", "analyze")
    t = t.replace("organisation", "organization").replace("optimisation", "optimization")
    return t


def _skill_in_job(skill: str, job_text_normalised: str) -> bool:
    """Check if a CV skill appears in the job text using multiple strategies."""
    norm_skill = _normalise(skill)
    if not norm_skill:
        return False

    # 1. Exact phrase
    if norm_skill in job_text_normalised:
        return True

    # 2. All significant words present (for multi-word skills like "credit risk")
    words = [w for w in norm_skill.split() if len(w) > 3]
    if len(words) >= 2 and all(
        bool(_re.search(r"(?<!\w)" + _re.escape(w) + r"(?!\w)", job_text_normalised))
        for w in words
    ):
        return True

    # 3. Single meaningful word — word-boundary match
    if len(words) == 1:
        return bool(_re.search(r"(?<!\w)" + _re.escape(words[0]) + r"(?!\w)", job_text_normalised))

    return False


def _score_match(
    cv_skills: list[str],
    job_title: str,
    job_description: str,
    search_titles: list[str] | None = None,
) -> int:
    """
    Base 30% for any job returned by the title search (Adzuna returned it
    because it matched the role — it is by definition relevant).
    Up to 70% more for CV skills that appear in the job text.
    """
    # Base: job was fetched for a search title derived from this CV
    base = 0
    if search_titles:
        job_title_lower = job_title.lower()
        for t in search_titles:
            words = [w for w in t.lower().split() if len(w) > 3]
            if words and any(w in job_title_lower for w in words):
                base = 30
                break
        if base == 0:
            # Still returned by Adzuna for this search — give a small base
            base = 15

    if not cv_skills:
        return base

    job_text = _normalise(job_title + " " + job_description)
    matched = sum(1 for s in cv_skills if _skill_in_job(s, job_text))

    denominator = min(len(cv_skills), 3)
    skill_score = round(matched / denominator * 70)
    return min(100, base + skill_score)


async def _extract_cv_info(cv_text: str) -> dict:
    """Use Claude to pull search titles and key skills from CV text."""
    import anthropic as _anthropic
    import json as _json
    import re as _re

    client = _anthropic.Anthropic(api_key=settings.ANTHROPIC_API_KEY)
    prompt = f"""Analyse this CV and extract job search information.

Return ONLY a JSON object:
{{
  "search_titles": [
    "2 or 3 job titles to search for on job boards — cover different roles this person qualifies for.",
    "Use short, common job board search terms (e.g. 'Credit Risk Analyst', 'Investment Banking Analyst').",
    "Do NOT use full sentences. Max 4 words each."
  ],
  "skills": [
    "List 6-10 key skills, tools, or domain knowledge this person has.",
    "Use short, common terms that appear in job ads (e.g. 'Excel', 'Bloomberg', 'Financial Modelling', 'Python').",
    "Include both hard skills and domain expertise."
  ]
}}

CV:
{cv_text[:4000]}"""

    msg = client.messages.create(
        model="claude-sonnet-4-0",
        max_tokens=512,
        messages=[{"role": "user", "content": prompt}],
    )
    raw = msg.content[0].text.strip()
    raw = _re.sub(r"^```(?:json)?\s*", "", raw)
    raw = _re.sub(r"\s*```$", "", raw).strip()
    data = _json.loads(raw)
    # Normalise: support both old "job_title" and new "search_titles"
    if "job_title" in data and "search_titles" not in data:
        data["search_titles"] = [data["job_title"]]
    return data


async def _search_adzuna(job_title: str, city: str, country: str, results: int = 10) -> list[dict]:
    """Call Adzuna API and return raw job results for a single city + country."""
    if not settings.ADZUNA_APP_ID or not settings.ADZUNA_APP_KEY:
        raise HTTPException(
            status_code=503,
            detail="Job search is not configured yet. Add ADZUNA_APP_ID and ADZUNA_APP_KEY to your .env file.",
        )

    if country not in SUPPORTED_COUNTRIES:
        logger.warning("Unsupported Adzuna country code: %s", country)
        return []

    url = ADZUNA_URL.format(country=country)
    params = {
        "app_id": settings.ADZUNA_APP_ID,
        "app_key": settings.ADZUNA_APP_KEY,
        "results_per_page": results,
        "what": job_title,
        "where": city,
        "content-type": "application/json",
    }

    async with httpx.AsyncClient(timeout=15) as client:
        resp = await client.get(url, params=params)

    if resp.status_code != 200:
        logger.warning("Adzuna returned %s for city=%s country=%s", resp.status_code, city, country)
        return []

    return resp.json().get("results", [])


def _format_salary(job: dict) -> Optional[str]:
    lo = job.get("salary_min")
    hi = job.get("salary_max")
    if lo and hi:
        return f"£{int(lo):,} – £{int(hi):,}"
    if lo:
        return f"£{int(lo):,}+"
    return None


# ── Route ─────────────────────────────────────────────────────────────────────

@router.get("/history", response_model=list[JobSearchHistoryItem])
async def job_search_history(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Return the authenticated user's job search history."""
    result = await db.execute(
        select(JobSearchHistory)
        .where(JobSearchHistory.user_id == current_user.id)
        .order_by(desc(JobSearchHistory.created_at))
        .limit(50)
    )
    rows = result.scalars().all()
    return [
        JobSearchHistoryItem(
            id=str(r.id),
            searched_titles=r.searched_titles,
            skills=r.skills,
            towns=r.towns,
            jobs_count=r.jobs_count,
            created_at=r.created_at,
        )
        for r in rows
    ]


@router.get("/history/{search_id}", response_model=JobSearchHistoryDetail)
async def job_search_detail(
    search_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Return a single job search history item with full job results."""
    import uuid as _uuid
    try:
        uid = _uuid.UUID(search_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid search ID.")

    result = await db.execute(
        select(JobSearchHistory).where(
            JobSearchHistory.id == uid,
            JobSearchHistory.user_id == current_user.id,
        )
    )
    row = result.scalar_one_or_none()
    if not row:
        raise HTTPException(status_code=404, detail="Search not found.")

    return JobSearchHistoryDetail(
        id=str(row.id),
        towns=row.towns,
        jobs_count=row.jobs_count,
        created_at=row.created_at,
        jobs=[JobResult(**j) for j in (row.jobs or [])],
    )


@router.post("/match", response_model=JobMatchResponse)
async def match_jobs(
    file: UploadFile = File(...),
    towns: str = Form(...),  # JSON string: [{"city": "London", "country": "gb"}]
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Find jobs matching the CV (PDF/DOCX) across one or more towns. Free — no credits used."""
    import json as _json

    # Parse towns
    try:
        towns_data = _json.loads(towns)
        town_list = [TownEntry(**t) for t in towns_data]
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid towns format.")

    if not town_list:
        raise HTTPException(status_code=400, detail="At least one town is required.")
    if len(town_list) > 5:
        raise HTTPException(status_code=400, detail="Maximum 5 towns per search.")

    # Extract CV text from uploaded file
    cv_text = await _extract_text_from_upload(file)

    # Reuse existing body structure for the rest of the handler
    class _Body:
        pass
    body = _Body()
    body.cv_text = cv_text
    body.towns = town_list

    # Step 1 — extract search titles + skills from CV
    try:
        cv_info = await _extract_cv_info(body.cv_text)
        search_titles: list[str] = cv_info.get("search_titles", [])
        skills: list[str] = cv_info.get("skills", [])
    except Exception as exc:
        logger.exception("CV info extraction failed: %s", exc)
        raise HTTPException(status_code=502, detail="Failed to analyse CV. Please try again.")

    if not search_titles:
        raise HTTPException(status_code=422, detail="Could not determine job titles from your CV.")

    primary_title = search_titles[0]

    # Step 2 — search Adzuna per title × per town
    raw_jobs: list[dict] = []
    for title in search_titles[:3]:       # max 3 titles
        for entry in body.towns:
            city = entry.city.strip()
            country = entry.country.strip().lower()
            if not city or not country:
                continue
            try:
                results = await _search_adzuna(title, city, country, results=8)
                raw_jobs.extend(results)
            except HTTPException:
                raise
            except Exception as exc:
                logger.warning("Adzuna search failed for title=%s city=%s: %s", title, city, exc)

    if not raw_jobs:
        return JobMatchResponse(jobs=[], extracted_title=", ".join(search_titles), extracted_skills=skills)

    # Step 3 — deduplicate by redirect_url, score each job
    seen: set[str] = set()
    scored: list[tuple[int, JobResult]] = []

    for job in raw_jobs:
        url = job.get("redirect_url", "")
        if not url or url in seen:
            continue
        seen.add(url)

        title = job.get("title", "")
        description = job.get("description", "")
        score = _score_match(skills, title, description, search_titles=search_titles)

        scored.append((score, JobResult(
            title=title,
            company=job.get("company", {}).get("display_name", "Unknown"),
            location=job.get("location", {}).get("display_name", ""),
            description=description[:300] + ("…" if len(description) > 300 else ""),
            url=url,
            salary=_format_salary(job),
            match_score=score,
        )))

    # Step 4 — sort by score descending, return top 20
    scored.sort(key=lambda x: x[0], reverse=True)
    jobs = [j for _, j in scored[:20]]

    # Save search to history — towns + job results snapshot, no CV-derived data (GDPR)
    try:
        record = JobSearchHistory(
            user_id=current_user.id,
            searched_titles=[],
            skills=[],
            towns=[{"city": t.city, "country": t.country} for t in body.towns],
            jobs_count=len(jobs),
            jobs=[j.model_dump() for j in jobs],
        )
        db.add(record)
        await db.commit()
    except Exception as exc:
        logger.warning("Failed to save job search history: %s", exc)

    return JobMatchResponse(
        jobs=jobs,
        extracted_title=", ".join(search_titles),
        extracted_skills=skills,
    )
