"""HTTP layer only: read the request, call the service, return its result."""
from typing import Annotated

from fastapi import APIRouter, Depends, Query
from sqlalchemy import Connection

from app.core.db import get_connection
from app.schemas.case import CaseList
from app.schemas.filters import CaseFilters, Pagination
from app.services import case_service

router = APIRouter(prefix="/api/cases", tags=["cases"])


@router.get("", response_model=CaseList)
def get_cases(
    filters: Annotated[CaseFilters, Query()],
    page: Annotated[Pagination, Query()],
    conn: Annotated[Connection, Depends(get_connection)],
) -> CaseList:
    """List cancer cases, narrowed by any combination of filters."""
    return case_service.list_cases(conn, filters, page)
