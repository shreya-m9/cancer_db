from typing import Literal

from pydantic import BaseModel, Field

# Allowed group_by values. Each maps to a column in repositories/stats_repo.py;
# anything else is rejected with a 422 before it gets near the SQL.
GroupBy = Literal[
    "region", "country", "occupation", "industry", "cancer",
    "sex", "year", "stage", "aqi_level",
]
# "group" sorts by the group values themselves (e.g. year order, for line charts).
SortBy = Literal["cases", "patients", "share", "avg_age", "avg_stage", "rate", "group"]


class StatsParams(BaseModel):
    group_by: list[GroupBy] = Field(min_length=1, max_length=3)
    # Compute "what fraction of each group's cases are these cancers?".
    # Deliberately separate from the `cancer` filter: filtering to Lung would
    # also shrink the denominator, making every rate 100%.
    rate_cancer: list[str] | None = None
    sort: SortBy = "cases"
    order: Literal["desc", "asc"] = "desc"
    limit: int = Field(50, ge=1, le=500)


class StatsRow(BaseModel):
    group: dict[str, str | int]   # e.g. {"country": "China", "occupation": "Coal Miner"}
    cases: int
    patients: int                 # distinct patients (one patient can have several cases)
    share: float                  # this group's cases / all filtered cases
    avg_age: float
    avg_stage: float
    rate_cases: int | None = None # cases of rate_cancer in this group
    rate: float | None = None     # rate_cases / cases


class StatsResult(BaseModel):
    group_by: list[GroupBy]
    rate_cancer: list[str] | None
    total_cases: int              # all cases matching the filters
    items: list[StatsRow]
