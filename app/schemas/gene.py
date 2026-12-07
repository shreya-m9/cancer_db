from pydantic import BaseModel


class GeneFilters(BaseModel):
    """Filters on the gene-cancer links themselves (not on patients)."""

    relationship: list[str] | None = None    # e.g. Pathogenic, Likely pathogenic
    mutation_type: list[str] | None = None   # e.g. Deletion, single nucleotide variant


class GeneLinkOut(BaseModel):
    """One gene linked to one cancer by one type of mutation."""

    cancer: str
    gene: str
    chromosome: int
    mutation_type: str
    relationship: str


class GeneLinkList(BaseModel):
    total: int
    limit: int
    offset: int
    items: list[GeneLinkOut]
