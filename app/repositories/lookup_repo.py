"""Distinct values for the dashboard's dropdowns and sliders."""
from sqlalchemy import Column, Connection, func, select

from app.core.tables import affected_gene, cancer, country, gene, hazards, occupation, patient, patient_case
from app.repositories.case_filters import case_tables


def _distinct(conn: Connection, col: Column, source=None) -> list:
    query = select(col).distinct().order_by(col)
    if source is not None:
        query = query.select_from(source)
    return list(conn.execute(query).scalars())


def _range(conn: Connection, col: Column) -> dict:
    lo, hi = conn.execute(select(func.min(col), func.max(col)).select_from(case_tables())).one()
    return {"min": lo, "max": hi}


def get_lookups(conn: Connection) -> dict:
    cases = case_tables()  # patient-side values: only those that appear in a case
    return {
        "countries":      _distinct(conn, country.c.country_name, cases),
        "regions":        _distinct(conn, country.c.country_region, cases),
        "occupations":    _distinct(conn, occupation.c.occupation_name, cases),
        "industries":     _distinct(conn, occupation.c.occupation_industry, cases),
        "cancers":        _distinct(conn, cancer.c.cancer_name),
        "sexes":          _distinct(conn, patient.c.sex, cases),
        "stages":         _distinct(conn, patient_case.c.diagnosis_cancer_stage),
        "hazard_types":   _distinct(conn, hazards.c.hazard_type),
        "genes":          _distinct(conn, gene.c.gene_name,
                                    affected_gene.join(gene, gene.c.gene_id == affected_gene.c.gene_id)),
        "mutation_types": _distinct(conn, affected_gene.c.mutation_type),
        "relationships":  _distinct(conn, affected_gene.c.relationship),
        "years":          _range(conn, patient_case.c.diagnosis_year),
        "aqi":            _range(conn, country.c.aqi),
    }
