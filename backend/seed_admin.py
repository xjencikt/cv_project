"""Run once to create the admin account: python seed_admin.py"""
import asyncio
import base64
import hashlib

import bcrypt as _bcrypt
from sqlalchemy import select
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker

from app.config import settings
from app.models.user import User

ADMIN_EMAIL = "abcd@gmail.com"
ADMIN_PASSWORD = "123456789"
ADMIN_CREDITS = 50


def _hash_password(password: str) -> str:
    digest = hashlib.sha256(password.encode("utf-8")).digest()
    prehash = base64.b64encode(digest)
    return _bcrypt.hashpw(prehash, _bcrypt.gensalt()).decode("utf-8")


async def main():
    engine = create_async_engine(settings.DATABASE_URL, echo=False)
    async_session = sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)

    async with async_session() as db:
        result = await db.execute(select(User).where(User.email == ADMIN_EMAIL))
        existing = result.scalar_one_or_none()

        if existing:
            # Update existing account
            existing.hashed_password = _hash_password(ADMIN_PASSWORD)
            existing.credits = ADMIN_CREDITS
            existing.plan = "pro"
            db.add(existing)
            await db.commit()
            print(f"Updated existing user {ADMIN_EMAIL}: credits={ADMIN_CREDITS}, plan=pro")
        else:
            user = User(
                email=ADMIN_EMAIL,
                hashed_password=_hash_password(ADMIN_PASSWORD),
                credits=ADMIN_CREDITS,
                plan="pro",
            )
            db.add(user)
            await db.commit()
            print(f"Created admin user {ADMIN_EMAIL}: credits={ADMIN_CREDITS}, plan=pro")

    await engine.dispose()


if __name__ == "__main__":
    asyncio.run(main())
