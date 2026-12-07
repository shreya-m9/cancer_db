"""Shared by every endpoint that works with cases (lists, stats, charts...).

Two things live here:
  case_tables()       the joined tables every case query starts FROM
  apply_case_filters  turns a CaseFilters object into WHERE conditions

Each endpoint's repository picks its own columns (and GROUP BY, ORDER BY...),
then calls these two so filtering behaves the same everywhere.
"""
from sqlalchemy import ColumnElement, FromClause, Select, exists

from app.core.tables import (
    affected_gene, cancer, contains, country, gene, hazards, occupation, patient, patient_case,
)
from app.schemas.filters import CaseFilters


def case_tables() -> FromClause:
    """patient_case joined to its patient, country, occupation and cancer.

    Each case has exactly one of each, so this yields one row per case.
    """
    return (
        patient_case
        .join(patient, patient.c.patient_id == patient_case.c.patient_id)
        .join(country, country.c.country_id == patient.c.country_id)
        .join(occupation, occupation.c.occupation_id == patient.c.occupation_id)
        .join(cancer, cancer.c.cancer_id == patient_case.c.cancer_id)
    )


# Genes and hazards are many-to-many with cases, so joining them would repeat
# a case once per matching gene/hazard. Instead these ask "does a match exist?"

def _cancer_has_gene(names: list[str]) -> ColumnElement[bool]:
    return (
        exists()
        .select_from(affected_gene.join(gene, gene.c.gene_id == affected_gene.c.gene_id))
        .where(affected_gene.c.cancer_id == patient_case.c.cancer_id)
        .where(gene.c.gene_name.in_(names))
    )


def _occupation_has_hazard_type(types: list[str]) -> ColumnElement[bool]:
    return (
        exists()
        .select_from(contains.join(hazards, hazards.c.hazard_id == contains.c.hazard_id))
        .where(contains.c.occupation_id == patient.c.occupation_id)
        .where(hazards.c.hazard_type.in_(types))
    )


# Filter name (as in CaseFilters) -> how to turn its value into a condition.
_FILTERS = {
    # list filters: column IN (values)
    "country":     lambda v: country.c.country_name.in_(v),
    "region":      lambda v: country.c.country_region.in_(v),
    "occupation":  lambda v: occupation.c.occupation_name.in_(v),
    "industry":    lambda v: occupation.c.occupation_industry.in_(v),
    "cancer":      lambda v: cancer.c.cancer_name.in_(v),
    "sex":         lambda v: patient.c.sex.in_(v),
    "stage":       lambda v: patient_case.c.diagnosis_cancer_stage.in_(v),
    # range filters
    "min_aqi":     lambda v: country.c.aqi >= v,
    "max_aqi":     lambda v: country.c.aqi <= v,
    "year_from":   lambda v: patient_case.c.diagnosis_year >= v,
    "year_to":     lambda v: patient_case.c.diagnosis_year <= v,
    # many-to-many filters
    "gene":        _cancer_has_gene,
    "hazard_type": _occupation_has_hazard_type,
}

# Fail at startup, not silently at request time, if CaseFilters gains a field
# that has no entry above (or an entry is left over after removing one).
assert _FILTERS.keys() == CaseFilters.model_fields.keys(), (
    f"_FILTERS and CaseFilters are out of sync: {_FILTERS.keys() ^ CaseFilters.model_fields.keys()}"
)


def apply_case_filters(query: Select, f: CaseFilters) -> Select:
    """Add a WHERE condition for each filter the user actually sent.

    Repeated .where() calls are ANDed. Values become bound parameters,
    so user input never ends up in the SQL text.
    """
    for name, value in f.model_dump(exclude_none=True).items():
        if value == []:
            continue
        query = query.where(_FILTERS[name](value))
    return query
