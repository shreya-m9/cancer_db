from fastapi import HTTPException
from sqlalchemy import Connection

from app.repositories import stats_repo
from app.schemas.filters import CaseFilters
from app.schemas.stats import StatsParams, StatsResult
from app.services.case_service import validate_case_filters


def get_stats(conn: Connection, filters: CaseFilters, params: StatsParams) -> StatsResult:
    validate_case_filters(filters)
    if len(set(params.group_by)) != len(params.group_by):
        raise HTTPException(status_code=422, detail="group_by values must not repeat")
    if params.sort == "rate" and not params.rate_cancer:
        raise HTTPException(status_code=422, detail="sort=rate needs rate_cancer")

    total, rows = stats_repo.case_stats(conn, filters, params)
    return StatsResult(group_by=params.group_by, rate_cancer=params.rate_cancer,
                       total_cases=total, items=rows)
