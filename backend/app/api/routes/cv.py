import logging
import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user
from app.db.database import get_db
from app.models.user import User
from app.models.cv_polish import CVPolish
from app.services import claude

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/cv", tags=["cv"])


# ── Schemas ───────────────────────────────────────────────────────────────────

class PersonalInfo(BaseModel):
    name: str = ""
    email: str = ""
    phone: str = ""
    location: str = ""
    linkedin: str = ""
    github: str = ""
    website: str = ""


class ExperienceEntry(BaseModel):
    id: str
    title: str = ""
    company: str = ""
    location: str = ""
    start_date: str = ""
    end_date: str = ""
    current: bool = False
    description: str = ""


class EducationEntry(BaseModel):
    id: str
    degree: str = ""
    school: str = ""
    location: str = ""
    start_date: str = ""
    end_date: str = ""
    gpa: str = ""


class CVPolishRequest(BaseModel):
    personal: PersonalInfo
    summary: str = ""
    experience: list[ExperienceEntry] = []
    education: list[EducationEntry] = []
    skills: list[str] = []


class CVPolishResponse(BaseModel):
    id: str
    polished_summary: str
    polished_experience: list[dict]
    credits_remaining: int


class CVPolishHistoryItem(BaseModel):
    id: str
    name: str
    created_at: str
    polished_summary: str

    model_config = {"from_attributes": True}


# ── Routes ────────────────────────────────────────────────────────────────────

@router.post("/polish", response_model=CVPolishResponse)
async def polish_cv(
    body: CVPolishRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Use Claude to polish CV summary and experience bullets. Costs 1 credit."""
    if current_user.plan != "pro" and current_user.credits <= 0:
        raise HTTPException(
            status_code=status.HTTP_402_PAYMENT_REQUIRED,
            detail={
                "error": "insufficient_credits",
                "message": "No CV credits remaining. Please upgrade your plan.",
            },
        )

    try:
        result = await claude.build_cv(body.model_dump())
    except Exception as exc:
        logger.exception("Claude CV build failed: %s", exc)
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="AI service error. Please try again.",
        )

    if current_user.plan != "pro":
        current_user.credits -= 1
        db.add(current_user)

    # Save to history
    polish = CVPolish(
        user_id=current_user.id,
        cv_input=body.model_dump(),
        result={
            "polished_summary": result.get("polished_summary", body.summary),
            "polished_experience": result.get("polished_experience", []),
        },
    )
    db.add(polish)
    await db.flush()
    await db.refresh(polish)

    return CVPolishResponse(
        id=str(polish.id),
        polished_summary=result.get("polished_summary", body.summary),
        polished_experience=result.get("polished_experience", []),
        credits_remaining=current_user.credits,
    )


@router.get("/history", response_model=list[CVPolishHistoryItem])
async def cv_polish_history(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Return the current user's CV polish history, newest first."""
    rows = await db.execute(
        select(CVPolish)
        .where(CVPolish.user_id == current_user.id)
        .order_by(CVPolish.created_at.desc())
        .limit(50)
    )
    polishes = rows.scalars().all()
    return [
        CVPolishHistoryItem(
            id=str(p.id),
            name=p.cv_input.get("personal", {}).get("name", "Untitled CV"),
            created_at=p.created_at.isoformat(),
            polished_summary=p.result.get("polished_summary", ""),
        )
        for p in polishes
    ]


@router.get("/history/{polish_id}")
async def get_cv_polish(
    polish_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Return a single CV polish result."""
    row = await db.execute(
        select(CVPolish).where(
            CVPolish.id == uuid.UUID(polish_id),
            CVPolish.user_id == current_user.id,
        )
    )
    polish = row.scalar_one_or_none()
    if not polish:
        raise HTTPException(status_code=404, detail="Not found.")
    return {
        "id": str(polish.id),
        "name": polish.cv_input.get("personal", {}).get("name", "Untitled CV"),
        "created_at": polish.created_at.isoformat(),
        "cv_input": polish.cv_input,
        "result": polish.result,
    }
