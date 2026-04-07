import asyncio
import uuid
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user
from app.db.database import get_db
from app.models.optimization import Job, Optimization
from app.models.resume import Resume
from app.models.user import User
from app.services import claude

router = APIRouter(prefix="/api/optimize", tags=["optimize"])


# ---------------------------------------------------------------------------
# Pydantic schemas
# ---------------------------------------------------------------------------

class OptimizeRequest(BaseModel):
    resume_id: Optional[str] = None
    job_text: Optional[str] = None
    job_url: Optional[str] = None


class OptimizationSummary(BaseModel):
    id: str
    resume_id: Optional[str]
    job_id: Optional[str]
    ats_score_before: Optional[float]
    ats_score_after: Optional[float]
    created_at: str

    model_config = {"from_attributes": True}


class OptimizationDetail(OptimizationSummary):
    result_json: Optional[dict]


class PaginatedOptimizations(BaseModel):
    items: list[OptimizationSummary]
    total: int
    skip: int
    limit: int


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------

@router.post("", status_code=status.HTTP_201_CREATED)
async def optimize(
    body: OptimizeRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Run resume optimization against a job description.

    Requires 1 credit (pro plan users are exempt from credit checks).
    Returns the full optimization result including rewritten bullets and
    cover letter.
    """
    # --- Credit / plan check ---
    if not body.resume_id and not body.job_text:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Provide at least a resume or a job description.",
        )

    if current_user.plan != "pro" and current_user.credits <= 0:
        raise HTTPException(
            status_code=status.HTTP_402_PAYMENT_REQUIRED,
            detail={
                "error": "insufficient_credits",
                "message": "You have no credits remaining. Purchase more credits or upgrade to Pro.",
            },
        )

    # --- Deduct credit ---
    if current_user.plan != "pro":
        current_user.credits -= 1
        db.add(current_user)
        await db.flush()

    resume = None
    parsed_resume = {}
    job = None
    parsed_job = {}

    # --- Fetch resume if provided ---
    if body.resume_id:
        try:
            resume_uuid = uuid.UUID(body.resume_id)
        except ValueError:
            raise HTTPException(status_code=422, detail="Invalid resume_id format.")
        result = await db.execute(
            select(Resume).where(Resume.id == resume_uuid, Resume.user_id == current_user.id)
        )
        resume = result.scalar_one_or_none()
        if resume is None:
            raise HTTPException(status_code=404, detail="Resume not found.")
        parsed_resume = resume.parsed_json or {}

    # --- Analyze job if provided ---
    if body.job_text:
        parsed_job = await claude.analyze_job(body.job_text)
        job = Job(user_id=current_user.id, url=body.job_url, raw_text=body.job_text, parsed_json=parsed_job)
        db.add(job)
        await db.flush()
        await db.refresh(job)

    # --- Run AI based on what was provided ---
    if parsed_resume and parsed_job:
        # Both: full ATS optimization + cover letter
        optimize_result, cover_letter_result = await asyncio.gather(
            claude.optimize_resume(parsed_resume, parsed_job),
            claude.generate_cover_letter(parsed_resume, parsed_job),
        )
        cover_letter_text = cover_letter_result.get("cover_letter_text", "") if isinstance(cover_letter_result, dict) else ""
        full_result = {**optimize_result, "cover_letter": cover_letter_text, "job_analysis": parsed_job, "parsed_resume": parsed_resume}

    elif parsed_resume:
        # Resume only: general CV feedback + generic cover letter
        optimize_result, cover_letter_result = await asyncio.gather(
            claude.optimize_resume(parsed_resume, {}),
            claude.generate_generic_cover_letter(parsed_resume),
        )
        cover_letter_text = cover_letter_result.get("cover_letter_text", "") if isinstance(cover_letter_result, dict) else ""
        full_result = {**optimize_result, "cover_letter": cover_letter_text, "job_analysis": {}, "parsed_resume": parsed_resume}

    else:
        # Job only: analyze job and return keyword/skills advice
        full_result = {
            "job_analysis": parsed_job,
            "missing_keywords": parsed_job.get("required_skills", []),
            "matched_keywords": [],
            "rewritten_experience": [],
            "ats_score_before": None,
            "ats_score_after": None,
            "cover_letter": None,
        }

    # --- Persist Optimization ---
    optimization = Optimization(
        user_id=current_user.id,
        resume_id=resume.id if resume else None,
        job_id=job.id if job else None,
        result_json=full_result,
        ats_score_before=full_result.get("ats_score_before"),
        ats_score_after=full_result.get("ats_score_after"),
    )
    db.add(optimization)
    await db.flush()
    await db.refresh(optimization)

    return {
        "optimization_id": str(optimization.id),
        "resume_id": str(resume.id) if resume else None,
        "job_id": str(job.id) if job else None,
        "credits_remaining": current_user.credits,
        "parsed_resume": parsed_resume,
        **full_result,
    }


@router.get("/history", response_model=PaginatedOptimizations)
async def get_history(
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Return a paginated list of the user's optimization history."""
    # Count total
    from sqlalchemy import func

    count_result = await db.execute(
        select(func.count(Optimization.id)).where(
            Optimization.user_id == current_user.id
        )
    )
    total = count_result.scalar_one()

    # Fetch page
    rows_result = await db.execute(
        select(Optimization)
        .where(Optimization.user_id == current_user.id)
        .order_by(Optimization.created_at.desc())
        .offset(skip)
        .limit(limit)
    )
    optimizations = rows_result.scalars().all()

    items = [
        OptimizationSummary(
            id=str(o.id),
            resume_id=str(o.resume_id) if o.resume_id else None,
            job_id=str(o.job_id) if o.job_id else None,
            ats_score_before=o.ats_score_before,
            ats_score_after=o.ats_score_after,
            created_at=o.created_at.isoformat(),
        )
        for o in optimizations
    ]

    return PaginatedOptimizations(items=items, total=total, skip=skip, limit=limit)


@router.get("/{optimization_id}", response_model=OptimizationDetail)
async def get_optimization(
    optimization_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Fetch a single optimization result by ID."""
    try:
        opt_uuid = uuid.UUID(optimization_id)
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Invalid optimization_id format.",
        )

    result = await db.execute(
        select(Optimization).where(
            Optimization.id == opt_uuid,
            Optimization.user_id == current_user.id,
        )
    )
    optimization = result.scalar_one_or_none()
    if optimization is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Optimization not found.",
        )

    return OptimizationDetail(
        id=str(optimization.id),
        resume_id=str(optimization.resume_id) if optimization.resume_id else None,
        job_id=str(optimization.job_id) if optimization.job_id else None,
        ats_score_before=optimization.ats_score_before,
        ats_score_after=optimization.ats_score_after,
        created_at=optimization.created_at.isoformat(),
        result_json=optimization.result_json,
    )
