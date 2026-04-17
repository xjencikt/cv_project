import base64
import hashlib
import json
import secrets
from datetime import datetime, timedelta, timezone
from typing import Optional
from urllib.parse import urlencode

import bcrypt as _bcrypt
import httpx
from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Response, status
from fastapi.responses import RedirectResponse
from jose import jwt
from pydantic import BaseModel, EmailStr
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user
from app.config import settings
from app.db.database import get_db
from app.models.user import User
from app.services.email_service import send_verification_email, send_reset_email

GOOGLE_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth"
GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token"
GOOGLE_USERINFO_URL = "https://www.googleapis.com/oauth2/v2/userinfo"

router = APIRouter(prefix="/api/auth", tags=["auth"])

# ---------------------------------------------------------------------------
# Pydantic schemas
# ---------------------------------------------------------------------------

class RegisterRequest(BaseModel):
    email: EmailStr
    password: str


class LoginRequest(BaseModel):
    email: str
    password: str
    remember_me: bool = False


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: "UserResponse"


class UserResponse(BaseModel):
    id: str
    email: str
    credits: int
    plan: str
    email_verified: bool
    subscription_ends_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


TokenResponse.model_rebuild()


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def _prehash(password: str) -> bytes:
    """SHA-256 prehash so bcrypt's 72-byte limit is never hit."""
    digest = hashlib.sha256(password.encode("utf-8")).digest()
    return base64.b64encode(digest)  # 44 bytes, always under the 72-byte limit


def _hash_password(password: str) -> str:
    return _bcrypt.hashpw(_prehash(password), _bcrypt.gensalt()).decode("utf-8")


def _verify_password(plain: str, hashed: str) -> bool:
    return _bcrypt.checkpw(_prehash(plain), hashed.encode("utf-8"))


def _create_access_token(subject: str, remember_me: bool = False) -> str:
    minutes = (60 * 24 * 30) if remember_me else settings.ACCESS_TOKEN_EXPIRE_MINUTES
    expire = datetime.now(timezone.utc) + timedelta(minutes=minutes)
    payload = {"sub": subject, "exp": expire}
    return jwt.encode(payload, settings.SECRET_KEY, algorithm=settings.ALGORITHM)


def _set_auth_cookie(response: Response, token: str, remember_me: bool = False) -> None:
    max_age = (60 * 60 * 24 * 30) if remember_me else None  # 30 days in seconds, or session
    response.set_cookie(
        key="access_token",
        value=token,
        httponly=True,
        samesite="lax",
        secure=False,  # set True in production (HTTPS)
        max_age=max_age,
        path="/",
    )


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------

import re as _re


def _validate_password(password: str) -> str | None:
    """Return an error message if password fails requirements, else None."""
    if len(password) < 8:
        return "Password must be at least 8 characters."
    if not _re.search(r"[A-Z]", password):
        return "Password must contain at least one uppercase letter."
    if not _re.search(r"[^A-Za-z0-9]", password):
        return "Password must contain at least one special character."
    return None


@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
async def register(body: RegisterRequest, response: Response, background_tasks: BackgroundTasks, db: AsyncSession = Depends(get_db)):
    """Register a new user with email and password."""
    pw_error = _validate_password(body.password)
    if pw_error:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=pw_error)

    # Check for existing user
    result = await db.execute(select(User).where(User.email == body.email))
    existing = result.scalar_one_or_none()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A user with this email already exists.",
        )

    verification_token = secrets.token_urlsafe(32)
    user = User(
        email=body.email,
        hashed_password=_hash_password(body.password),
        credits=3,
        plan="free",
        email_verified=False,
        verification_token=verification_token,
        verification_token_expires_at=datetime.now(timezone.utc) + timedelta(hours=24),
    )
    db.add(user)
    await db.flush()
    await db.refresh(user)

    token = _create_access_token(subject=str(user.id), remember_me=True)
    _set_auth_cookie(response, token, remember_me=True)

    background_tasks.add_task(send_verification_email, user.email, verification_token)

    return TokenResponse(
        access_token=token,
        user=UserResponse(
            id=str(user.id),
            email=user.email,
            credits=user.credits,
            plan=user.plan,
            email_verified=user.email_verified,
            subscription_ends_at=user.subscription_ends_at,
        ),
    )


@router.post("/login", response_model=TokenResponse)
async def login(
    body: LoginRequest,
    response: Response,
    db: AsyncSession = Depends(get_db),
):
    """Authenticate with email and password."""
    result = await db.execute(select(User).where(User.email == body.email))
    user = result.scalar_one_or_none()

    if user is None or not user.hashed_password:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if not _verify_password(body.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    token = _create_access_token(subject=str(user.id), remember_me=body.remember_me)
    _set_auth_cookie(response, token, remember_me=body.remember_me)
    return TokenResponse(
        access_token=token,
        user=UserResponse(
            id=str(user.id),
            email=user.email,
            credits=user.credits,
            plan=user.plan,
            email_verified=user.email_verified,
            subscription_ends_at=user.subscription_ends_at,
        ),
    )


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
async def logout(response: Response):
    """Clear the auth cookie."""
    response.delete_cookie(key="access_token", path="/", samesite="lax")


class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str


@router.put("/password", status_code=status.HTTP_204_NO_CONTENT)
async def change_password(
    body: ChangePasswordRequest,
    response: Response,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Change password for email/password accounts."""
    if not current_user.hashed_password:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Password change is not available for Google-linked accounts.",
        )
    if not _verify_password(body.current_password, current_user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Current password is incorrect.",
        )
    pw_error = _validate_password(body.new_password)
    if pw_error:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=pw_error)
    current_user.hashed_password = _hash_password(body.new_password)
    db.add(current_user)


@router.delete("/me", status_code=status.HTTP_204_NO_CONTENT)
async def delete_account(
    response: Response,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Permanently delete the authenticated user's account."""
    await db.delete(current_user)
    response.delete_cookie(key="access_token", path="/", samesite="lax")



@router.get("/me", response_model=UserResponse)
async def get_me(current_user: User = Depends(get_current_user)):
    """Return the currently authenticated user's profile."""
    return UserResponse(
        id=str(current_user.id),
        email=current_user.email,
        credits=current_user.credits,
        plan=current_user.plan,
        email_verified=current_user.email_verified,
        subscription_ends_at=current_user.subscription_ends_at,
    )


@router.get("/verify-email", status_code=status.HTTP_200_OK)
async def verify_email(
    token: str,
    db: AsyncSession = Depends(get_db),
):
    """Verify email address via token from the confirmation email."""
    now = datetime.now(timezone.utc)
    result = await db.execute(select(User).where(User.verification_token == token))
    user = result.scalar_one_or_none()

    if user is None or user.verification_token_expires_at is None:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid verification link.")

    if now > user.verification_token_expires_at:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Verification link has expired. Please request a new one.")

    user.email_verified = True
    user.verification_token = None
    user.verification_token_expires_at = None
    db.add(user)
    return {"message": "Email verified successfully."}


@router.post("/resend-verification", status_code=status.HTTP_204_NO_CONTENT)
async def resend_verification(
    background_tasks: BackgroundTasks,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Resend the verification email. Rate-limited to once per 60 seconds."""
    if current_user.email_verified:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Email is already verified.")

    now = datetime.now(timezone.utc)
    if (
        current_user.verification_token_expires_at is not None
        and current_user.verification_token_expires_at > now + timedelta(hours=23, minutes=59)
    ):
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Please wait at least 60 seconds before requesting another email.",
        )

    token = secrets.token_urlsafe(32)
    current_user.verification_token = token
    current_user.verification_token_expires_at = now + timedelta(hours=24)
    db.add(current_user)
    await db.flush()

    background_tasks.add_task(send_verification_email, current_user.email, token)


class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class ResetPasswordRequest(BaseModel):
    token: str
    new_password: str


@router.post("/forgot-password", status_code=status.HTTP_204_NO_CONTENT)
async def forgot_password(
    body: ForgotPasswordRequest,
    background_tasks: BackgroundTasks,
    db: AsyncSession = Depends(get_db),
):
    """Send a password-reset email. Always returns 204 to prevent user enumeration."""
    result = await db.execute(select(User).where(User.email == body.email))
    user = result.scalar_one_or_none()

    # Only send if user exists and has a password (not Google-only accounts)
    if user and user.hashed_password:
        token = secrets.token_urlsafe(32)
        user.reset_token = token
        user.reset_token_expires_at = datetime.now(timezone.utc) + timedelta(hours=1)
        db.add(user)
        await db.flush()
        background_tasks.add_task(send_reset_email, user.email, token)


@router.post("/reset-password", status_code=status.HTTP_204_NO_CONTENT)
async def reset_password(
    body: ResetPasswordRequest,
    response: Response,
    db: AsyncSession = Depends(get_db),
):
    """Validate the reset token and set a new password."""
    result = await db.execute(select(User).where(User.reset_token == body.token))
    user = result.scalar_one_or_none()

    if user is None or user.reset_token_expires_at is None:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid or expired reset link.")

    if datetime.now(timezone.utc) > user.reset_token_expires_at:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="This reset link has expired. Please request a new one.")

    pw_error = _validate_password(body.new_password)
    if pw_error:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=pw_error)

    user.hashed_password = _hash_password(body.new_password)
    user.reset_token = None
    user.reset_token_expires_at = None
    db.add(user)


@router.get("/google")
async def google_login(mode: str = "register"):
    """Redirect the browser to Google's OAuth consent screen."""
    if not settings.GOOGLE_CLIENT_ID:
        raise HTTPException(status_code=501, detail="Google OAuth is not configured.")
    state = base64.urlsafe_b64encode(json.dumps({"mode": mode}).encode()).decode()
    params = {
        "client_id": settings.GOOGLE_CLIENT_ID,
        "redirect_uri": settings.GOOGLE_REDIRECT_URI,
        "response_type": "code",
        "scope": "openid email profile",
        "access_type": "offline",
        "prompt": "select_account",
        "state": state,
    }
    return RedirectResponse(f"{GOOGLE_AUTH_URL}?{urlencode(params)}")


@router.get("/google/callback")
async def google_callback(
    background_tasks: BackgroundTasks,
    code: Optional[str] = None,
    error: Optional[str] = None,
    state: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
):
    """Exchange the Google auth code for a user session and redirect to the frontend."""
    frontend_cb = f"{settings.FRONTEND_URL}/auth/callback"

    if error or not code:
        return RedirectResponse(f"{frontend_cb}?error=cancelled")

    mode = "register"
    if state:
        try:
            mode = json.loads(base64.urlsafe_b64decode(state)).get("mode", "register")
        except Exception:
            pass
    async with httpx.AsyncClient() as client:
        token_resp = await client.post(GOOGLE_TOKEN_URL, data={
            "code": code,
            "client_id": settings.GOOGLE_CLIENT_ID,
            "client_secret": settings.GOOGLE_CLIENT_SECRET,
            "redirect_uri": settings.GOOGLE_REDIRECT_URI,
            "grant_type": "authorization_code",
        })
        if token_resp.status_code != 200:
            raise HTTPException(status_code=400, detail="Failed to exchange Google auth code.")
        token_data = token_resp.json()

        userinfo_resp = await client.get(GOOGLE_USERINFO_URL, headers={
            "Authorization": f"Bearer {token_data['access_token']}"
        })
        if userinfo_resp.status_code != 200:
            raise HTTPException(status_code=400, detail="Failed to fetch Google user info.")
        userinfo = userinfo_resp.json()

    email = userinfo.get("email")
    if not email:
        raise HTTPException(status_code=400, detail="Google account has no email address.")

    result = await db.execute(select(User).where(User.email == email))
    user = result.scalar_one_or_none()

    if mode == "login" and not user:
        return RedirectResponse(f"{frontend_cb}?error=not_registered")

    existing_password_user = user is not None and bool(user.hashed_password)

    if not user:
        verification_token = secrets.token_urlsafe(32)
        user = User(
            email=email,
            hashed_password=None,
            credits=3,
            plan="free",
            email_verified=False,
            verification_token=verification_token,
            verification_token_expires_at=datetime.now(timezone.utc) + timedelta(hours=24),
        )
        db.add(user)
        await db.flush()
        await db.refresh(user)
        background_tasks.add_task(send_verification_email, user.email, verification_token)

    token = _create_access_token(subject=str(user.id), remember_me=True)
    redirect_url = f"{frontend_cb}?token={token}"
    if existing_password_user:
        redirect_url += "&existing=true"
    redirect = RedirectResponse(redirect_url)
    _set_auth_cookie(redirect, token, remember_me=True)
    return redirect
