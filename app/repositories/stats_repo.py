"""Queries for /api/stats: aggregates of cases per group, for charts."""
from sqlalchemy import Connection, case, distinct, func, select

from app.core.tables import cancer, country, occupation, patient, patient_case
from app.repositories.case_filters import apply_case_filters, case_tables
from app.schemas.filters import CaseFilters
from app.schemas.stats import StatsParams

AQI_HIGH = 100  # same cut-off as the sample queries

# group_by name -> the column (or expression) to group on
_GROUPS = {
    "region":     country.c.country_region,
    "country":    country.c.country_name,
    "occupation": occupation.c.occupation_name,
    "industry":   occupation.c.occupation_industry,
    "cancer":     cancer.c.cancer_name,
    "sex":        patient.c.sex,
    "year":       patient_case.c.diagnosis_year,
    "stage":      patient_case.c.diagnosis_cancer_stage,
    "aqi_level":  case((country.c.aqi > AQI_HIGH, f"High (AQI > {AQI_HIGH})"),
                       else_=f"Low (AQI <= {AQI_HIGH})"),
}


def case_stats(conn: Connection, f: CaseFilters, p: StatsParams) -> tuple[int, list[dict]]:
    """Return (total filtered cases, one dict per group)."""
    group_cols = [_GROUPS[g].label(g) for g in p.group_by]

    cases = func.count()
    metrics = {
        "cases":     cases,
        "patients":  func.count(distinct(patient_case.c.patient_id)),
        # window function: this group's count / the sum of all groups' counts
        "share":     func.round(cases / func.sum(cases).over(), 3),
        "avg_age":   func.round(func.avg(patient_case.c.diagnosis_age), 1),
        "avg_stage": func.round(func.avg(patient_case.c.diagnosis_cancer_stage), 2),
    }
    if p.rate_cancer:
        rate_cases = func.sum(case((cancer.c.cancer_name.in_(p.rate_cancer), 1), else_=0))
        metrics["rate_cases"] = rate_cases
        metrics["rate"] = func.round(rate_cases / cases, 3)

    query = select(*group_cols, *(expr.label(name) for name, expr in metrics.items()))
    query = apply_case_filters(query.select_from(case_tables()), f)
    query = query.group_by(*group_cols)

    if p.sort == "group":
        sort_exprs = group_cols                     # e.g. years in order
    else:
        sort_exprs = [metrics.get(p.sort, cases)]   # sort=rate without rate_cancer falls back to cases
    sort_exprs = [e.desc() if p.order == "desc" else e.asc() for e in sort_exprs]
    query = query.order_by(*sort_exprs, *group_cols).limit(p.limit)

    total_query = apply_case_filters(select(func.count()).select_from(case_tables()), f)
    total = conn.execute(total_query).scalar_one()

    rows = []
    for r in conn.execute(query).mappings():
        row = dict(r)
        row["group"] = {g: row.pop(g) for g in p.group_by}
        rows.append(row)
    return total, rows
