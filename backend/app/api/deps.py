from typing import Optional

from fastapi import Cookie, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.db.database import get_db
from app.models.user import User

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login", auto_error=False)


async def get_current_user(
    bearer_token: Optional[str] = Depends(oauth2_scheme),
    cookie_token: Optional[str] = Cookie(default=None, alias="access_token"),
    db: AsyncSession = Depends(get_db),
) -> User:
    token = bearer_token or cookie_token
    """Decode JWT and return the authenticated user.

    Raises HTTP 401 if the token is missing, invalid, or the user is not found.
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )

    if token is None:
        raise credentials_exception

    try:
        payload = jwt.decode(
            token,
            settings.SECRET_KEY,
            algorithms=[settings.ALGORITHM],
        )
        sub: Optional[str] = payload.get("sub")
        if sub is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception

    # `sub` may be either an email or a UUID string — try email first
    result = await db.execute(select(User).where(User.email == sub))
    user = result.scalar_one_or_none()

    if user is None:
        # Try treating sub as a UUID
        try:
            import uuid as _uuid
            uid = _uuid.UUID(sub)
            result = await db.execute(select(User).where(User.id == uid))
            user = result.scalar_one_or_none()
        except ValueError:
            pass

    if user is None:
        raise credentials_exception

    return user


async def get_optional_user(
    bearer_token: Optional[str] = Depends(oauth2_scheme),
    cookie_token: Optional[str] = Cookie(default=None, alias="access_token"),
    db: AsyncSession = Depends(get_db),
) -> Optional[User]:
    """Like get_current_user but returns None instead of raising 401."""
    token = bearer_token or cookie_token
    if token is None:
        return None
    try:
        return await get_current_user(bearer_token=token, cookie_token=None, db=db)
    except HTTPException:
        return None
