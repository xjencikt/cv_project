from typing import Optional

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user
from app.db.database import get_db
from app.models.resume import Resume
from app.models.user import User
from app.services import claude, pdf_parser

router = APIRouter(prefix="/api/resume", tags=["resume"])

MAX_FILE_SIZE = 5 * 1024 * 1024  # 5 MB


# ---------------------------------------------------------------------------
# Pydantic schemas
# ---------------------------------------------------------------------------

class ResumeTextRequest(BaseModel):
    raw_text: str


class ResumeResponse(BaseModel):
    resume_id: str
    parsed_data: dict
    raw_text: str

    model_config = {"from_attributes": True}


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

async def _save_and_parse(
    db: AsyncSession,
    user_id,
    raw_text: str,
    file_name: Optional[str] = None,
) -> ResumeResponse:
    """Persist the resume and call the Claude parsing service."""
    parsed_data = await claude.parse_resume(raw_text)

    resume = Resume(
        user_id=user_id,
        raw_text=raw_text,
        parsed_json=parsed_data,
        file_name=file_name,
    )
    db.add(resume)
    await db.flush()
    await db.refresh(resume)

    return ResumeResponse(
        resume_id=str(resume.id),
        parsed_data=parsed_data,
        raw_text=raw_text,
    )


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------

@router.post("/upload", response_model=ResumeResponse, status_code=status.HTTP_201_CREATED)
async def upload_resume(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Upload a PDF or DOCX resume file, parse it, and store the result."""
    # Validate content type
    allowed_types = {
        "application/pdf",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    }
    content_type = file.content_type or ""
    filename = file.filename or ""

    is_pdf = content_type == "application/pdf" or filename.lower().endswith(".pdf")
    is_docx = (
        content_type
        == "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        or filename.lower().endswith(".docx")
    )

    if not (is_pdf or is_docx):
        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail="Only PDF and DOCX files are supported.",
        )

    # Read file bytes
    file_bytes = await file.read()

    # Enforce size limit
    if len(file_bytes) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"File exceeds the maximum allowed size of 5 MB.",
        )

    # Extract text
    if is_pdf:
        raw_text = await pdf_parser.parse_pdf(file_bytes)
    else:
        raw_text = await pdf_parser.parse_docx(file_bytes)

    if not raw_text.strip():
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Could not extract any text from the uploaded file.",
        )

    return await _save_and_parse(
        db=db,
        user_id=current_user.id,
        raw_text=raw_text,
        file_name=filename,
    )


@router.post("/text", response_model=ResumeResponse, status_code=status.HTTP_201_CREATED)
async def submit_resume_text(
    body: ResumeTextRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Submit raw resume text, parse it, and store the result."""
    raw_text = body.raw_text.strip()
    if not raw_text:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="raw_text must not be empty.",
        )

    return await _save_and_parse(
        db=db,
        user_id=current_user.id,
        raw_text=raw_text,
    )
