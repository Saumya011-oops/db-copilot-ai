from collections.abc import Generator
import logging

from sqlalchemy import create_engine
from sqlalchemy.exc import OperationalError
from sqlalchemy.orm import Session, sessionmaker

from app.core.config import settings
from app.db.base import Base

database_url = settings.database_url
database_url = database_url.strip().strip("\"'")
if database_url.startswith("postgresql://"):
    database_url = database_url.replace("postgresql://", "postgresql+psycopg://", 1)

logger = logging.getLogger(__name__)
fallback_database_url = "sqlite:///./dbcopilot.db"


def _create_session_factory(url: str):
    connect_args = {"check_same_thread": False} if url.startswith("sqlite") else {}
    app_engine = create_engine(url, future=True, connect_args=connect_args)
    app_session = sessionmaker(
        bind=app_engine,
        autoflush=False,
        autocommit=False,
        future=True,
    )
    return app_engine, app_session


engine, SessionLocal = _create_session_factory(database_url)


def init_db(return_engine: bool = False):
    from app.models import db_connection, query_history, user

    global engine, SessionLocal

    del db_connection, query_history, user
    try:
        Base.metadata.create_all(bind=engine)
    except OperationalError:
        if database_url.startswith("sqlite"):
            raise
        logger.warning(
            "Primary app database is unavailable. Falling back to local SQLite for app metadata."
        )
        engine, SessionLocal = _create_session_factory(fallback_database_url)
        Base.metadata.create_all(bind=engine)
    if return_engine:
        return engine


def get_db() -> Generator[Session, None, None]:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
