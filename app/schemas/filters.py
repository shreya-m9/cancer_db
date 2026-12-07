from pydantic import BaseModel, Field


class CaseFilters(BaseModel):
    """Every optional filter the dashboard can send.

    List filters accept repeated query params: ?country=China&country=India.
    Values within one filter are OR'd; different filters are AND'd.
    """

    country: list[str] | None = None
    region: list[str] | None = None
    occupation: list[str] | None = None
    industry: list[str] | None = None
    hazard_type: list[str] | None = None
    cancer: list[str] | None = None
    gene: list[str] | None = None
    sex: list[str] | None = None
    stage: list[int] | None = None
    min_aqi: float | None = None
    max_aqi: float | None = None
    year_from: int | None = None
    year_to: int | None = None


class Pagination(BaseModel):
    limit: int = Field(50, ge=1, le=500)
    offset: int = Field(0, ge=0)
