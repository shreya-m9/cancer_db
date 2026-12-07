"""Business rules for cases. Thin for now: it checks inputs and shapes the repository's rows."""
from fastapi import HTTPException
from sqlalchemy import Connection

from app.repositories import case_repo
from app.schemas.case import CaseList
from app.schemas.filters import CaseFilters, Pagination


def validate_case_filters(f: CaseFilters) -> None:
    """Reject filter combinations that can never match. Shared by every endpoint using CaseFilters."""
    if f.min_aqi is not None and f.max_aqi is not None and f.min_aqi > f.max_aqi:
        raise HTTPException(status_code=422, detail="min_aqi cannot be greater than max_aqi")
    if f.year_from is not None and f.year_to is not None and f.year_from > f.year_to:
        raise HTTPException(status_code=422, detail="year_from cannot be after year_to")


def list_cases(conn: Connection, filters: CaseFilters, page: Pagination) -> CaseList:
    validate_case_filters(filters)
    total, rows = case_repo.find_cases(conn, filters, page)
    return CaseList(total=total, limit=page.limit, offset=page.offset, items=rows)
