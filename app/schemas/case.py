from pydantic import BaseModel


class CaseOut(BaseModel):
    """One row of the cases table on the dashboard."""

    case_id: int
    diagnosis_age: int
    diagnosis_stage: int
    diagnosis_year: int
    sex: str
    country: str
    region: str
    aqi: float
    occupation: str
    industry: str
    cancer: str


class CaseList(BaseModel):
    total: int          # matches across all pages, for the dashboard's pager
    limit: int
    offset: int
    items: list[CaseOut]
