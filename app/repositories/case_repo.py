"""Queries for the /api/cases endpoint: the list of individual cases."""
from sqlalchemy import Connection, func, select

from app.core.tables import cancer, country, occupation, patient, patient_case
from app.repositories.case_filters import apply_case_filters, case_tables
from app.schemas.filters import CaseFilters, Pagination


def find_cases(conn: Connection, f: CaseFilters, page: Pagination) -> tuple[int, list[dict]]:
    """Return (total matching cases, the requested page of cases)."""
    query = select(
        patient_case.c.case_id,
        patient_case.c.diagnosis_age,
        patient_case.c.diagnosis_cancer_stage.label("diagnosis_stage"),
        patient_case.c.diagnosis_year,
        patient.c.sex,
        country.c.country_name.label("country"),
        country.c.country_region.label("region"),
        country.c.aqi,
        occupation.c.occupation_name.label("occupation"),
        occupation.c.occupation_industry.label("industry"),
        cancer.c.cancer_name.label("cancer"),
    ).select_from(case_tables())
    query = apply_case_filters(query, f)

    total = conn.execute(select(func.count()).select_from(query.subquery())).scalar_one()

    page_query = query.order_by(patient_case.c.case_id).limit(page.limit).offset(page.offset)
    rows = conn.execute(page_query).mappings().all()
    return total, [dict(r) for r in rows]
