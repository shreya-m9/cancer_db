from typing import Annotated

from fastapi import APIRouter, Depends, Query
from sqlalchemy import Connection

from app.core.db import get_connection
from app.schemas.filters import CaseFilters
from app.schemas.stats import StatsParams, StatsResult
from app.services import stats_service

router = APIRouter(prefix="/api/stats", tags=["stats"])


@router.get("", response_model=StatsResult)
def get_stats(
    filters: Annotated[CaseFilters, Query()],
    params: Annotated[StatsParams, Query()],
    conn: Annotated[Connection, Depends(get_connection)],
) -> StatsResult:
    """Counts and averages of the filtered cases, per group. Feeds the dashboard's charts."""
    return stats_service.get_stats(conn, filters, params)
