import logging

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user
from app.db.database import get_db
from app.models.user import User
from app.services import claude

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/cv", tags=["cv"])


# ── Schemas ──────────────────────────────────────────────────────────────────

class PersonalInfo(BaseModel):
    name: str = ""
    email: str = ""
    phone: str = ""
    location: str = ""
    linkedin: str = ""
    website: str = ""


class ExperienceEntry(BaseModel):
    id: str
    title: str = ""
    company: str = ""
    location: str = ""
    start_date: str = ""
    end_date: str = ""
    current: bool = False
    description: str = ""   # raw text; Claude converts to bullets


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
    polished_summary: str
    polished_experience: list[dict]   # [{id, bullets: [str]}]
    credits_remaining: int


# ── Routes ───────────────────────────────────────────────────────────────────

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
                "message": "No credits remaining. Please upgrade your plan.",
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

    # Deduct 1 credit (pro users exempt)
    if current_user.plan != "pro":
        current_user.credits -= 1
        db.add(current_user)
        await db.flush()

    return CVPolishResponse(
        polished_summary=result.get("polished_summary", body.summary),
        polished_experience=result.get("polished_experience", []),
        credits_remaining=current_user.credits,
    )
