from typing import Annotated

from fastapi import APIRouter, Depends, Query
from sqlalchemy import Connection

from app.core.db import get_connection
from app.schemas.filters import CaseFilters, Pagination
from app.schemas.gene import GeneFilters, GeneLinkList
from app.services import gene_service

router = APIRouter(prefix="/api/genes", tags=["genes"])


@router.get("", response_model=GeneLinkList)
def get_genes(
    case_filters: Annotated[CaseFilters, Query()],
    gene_filters: Annotated[GeneFilters, Query()],
    page: Annotated[Pagination, Query()],
    conn: Annotated[Connection, Depends(get_connection)],
) -> GeneLinkList:
    """Genes linked to cancers. Patient filters (region, occupation, ...) narrow it
    to the cancers that matching patients have."""
    return gene_service.list_gene_links(conn, case_filters, gene_filters, page)
