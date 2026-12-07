"""Queries for the /api/genes endpoint: genes linked to cancers.

Rows here are gene-cancer links (affected_gene), not cases, so this does not
use case_tables(). Case filters are used only to pick WHICH cancers to show.
"""
from sqlalchemy import Connection, func, select

from app.core.tables import affected_gene, cancer, gene, patient_case
from app.repositories.case_filters import apply_case_filters, case_tables
from app.schemas.filters import CaseFilters, Pagination
from app.schemas.gene import GeneFilters


def _has_any(model) -> bool:
    return any(v not in (None, []) for v in model.model_dump().values())


def find_gene_links(
    conn: Connection, case_f: CaseFilters, gene_f: GeneFilters, page: Pagination
) -> tuple[int, list[dict]]:
    query = select(
        cancer.c.cancer_name.label("cancer"),
        gene.c.gene_name.label("gene"),
        gene.c.chromosome,
        affected_gene.c.mutation_type,
        affected_gene.c.relationship,
    ).select_from(
        affected_gene
        .join(gene, gene.c.gene_id == affected_gene.c.gene_id)
        .join(cancer, cancer.c.cancer_id == affected_gene.c.cancer_id)
    )

    # Here ?gene=MYC means "show MYC's rows", so it filters the gene rows directly
    # and is removed from the case filters below.
    if case_f.gene:
        query = query.where(gene.c.gene_name.in_(case_f.gene))
    case_f = case_f.model_copy(update={"gene": None})

    # ?cancer=Lung: filter the cancer directly, so cancers with no cases still show.
    if case_f.cancer:
        query = query.where(cancer.c.cancer_name.in_(case_f.cancer))
    case_f = case_f.model_copy(update={"cancer": None})

    # Any remaining patient-side filters (region, occupation, ...): keep only
    # cancers that matching cases actually have.
    if _has_any(case_f):
        matching_cancers = apply_case_filters(
            select(patient_case.c.cancer_id).select_from(case_tables()), case_f
        )
        query = query.where(affected_gene.c.cancer_id.in_(matching_cancers))

    if gene_f.relationship:
        query = query.where(affected_gene.c.relationship.in_(gene_f.relationship))
    if gene_f.mutation_type:
        query = query.where(affected_gene.c.mutation_type.in_(gene_f.mutation_type))

    total = conn.execute(select(func.count()).select_from(query.subquery())).scalar_one()

    page_query = (
        query.order_by(cancer.c.cancer_name, gene.c.gene_name, affected_gene.c.mutation_type)
        .limit(page.limit).offset(page.offset)
    )
    rows = conn.execute(page_query).mappings().all()
    return total, [dict(r) for r in rows]
