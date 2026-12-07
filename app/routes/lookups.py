from typing import Annotated

from fastapi import APIRouter, Depends
from sqlalchemy import Connection

from app.core.db import get_connection
from app.schemas.lookup import Lookups
from app.services import lookup_service

router = APIRouter(prefix="/api/lookups", tags=["lookups"])


@router.get("", response_model=Lookups)
def get_lookups(conn: Annotated[Connection, Depends(get_connection)]) -> Lookups:
    """Every option the dashboard's filter controls need, in one call."""
    return lookup_service.get_lookups(conn)
