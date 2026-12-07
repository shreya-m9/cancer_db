from pydantic import BaseModel


class Range(BaseModel):
    min: float | None
    max: float | None


class IntRange(BaseModel):
    min: int | None
    max: int | None


class Lookups(BaseModel):
    """Options for the dashboard's filter controls. Patient-side lists only
    include values that appear in at least one case."""

    countries: list[str]
    regions: list[str]
    occupations: list[str]
    industries: list[str]
    cancers: list[str]
    sexes: list[str]
    stages: list[int]
    hazard_types: list[str]
    genes: list[str]
    mutation_types: list[str]
    relationships: list[str]
    years: IntRange
    aqi: Range
