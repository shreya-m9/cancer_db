from sqlalchemy import Connection

from app.repositories import gene_repo
from app.schemas.filters import CaseFilters, Pagination
from app.schemas.gene import GeneFilters, GeneLinkList
from app.services.case_service import validate_case_filters


def list_gene_links(
    conn: Connection, case_f: CaseFilters, gene_f: GeneFilters, page: Pagination
) -> GeneLinkList:
    validate_case_filters(case_f)
    total, rows = gene_repo.find_gene_links(conn, case_f, gene_f, page)
    return GeneLinkList(total=total, limit=page.limit, offset=page.offset, items=rows)
