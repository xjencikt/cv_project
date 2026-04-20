from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import DeclarativeBase
from typing import AsyncGenerator

from app.config import settings


# Convert postgres:// to postgresql+asyncpg:// if needed
def _get_async_url(url: str) -> str:
    if url.startswith("postgresql://"):
        return url.replace("postgresql://", "postgresql+asyncpg://", 1)
    if url.startswith("postgres://"):
        return url.replace("postgres://", "postgresql+asyncpg://", 1)
    return url


def _strip_sslmode(url: str) -> tuple[str, bool]:
    """Remove sslmode=require from URL (asyncpg uses connect_args instead)."""
    ssl_required = "sslmode=require" in url
    url = url.replace("?sslmode=require", "").replace("&sslmode=require", "")
    return url, ssl_required


_raw_url = _get_async_url(settings.DATABASE_URL)
ASYNC_DATABASE_URL, _ssl_required = _strip_sslmode(_raw_url)

engine = create_async_engine(
    ASYNC_DATABASE_URL,
    echo=False,
    pool_pre_ping=True,
    pool_size=10,
    max_overflow=20,
    connect_args={"ssl": "require"} if _ssl_required else {},
)

AsyncSessionLocal = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autocommit=False,
    autoflush=False,
)


class Base(DeclarativeBase):
    pass


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    async with AsyncSessionLocal() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()
