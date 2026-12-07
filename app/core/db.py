from collections.abc import Iterator

from sqlalchemy import Connection, create_engine

from app.core.config import settings

# One engine for the whole app; it keeps a pool of open connections.
engine = create_engine(settings.database_url, pool_pre_ping=True)


def get_connection() -> Iterator[Connection]:
    """FastAPI dependency: lends a connection for one request, then returns it to the pool."""
    with engine.connect() as conn:
        yield conn
