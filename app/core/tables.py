"""SQLAlchemy Core descriptions of the tables the API queries.

These mirror cancer_db_gen.sql; they don't create anything. They let us write
queries in Python (country.c.country_name) instead of raw SQL strings.
"""
from sqlalchemy import BigInteger, Column, Integer, MetaData, Numeric, String, Table

metadata = MetaData()

country = Table(
    "country", metadata,
    Column("country_id", Integer, primary_key=True),
    Column("country_name", String(45)),
    Column("country_population", BigInteger),
    Column("country_region", String(45)),
    Column("aqi", Numeric(5, 1)),
)

occupation = Table(
    "occupation", metadata,
    Column("occupation_id", Integer, primary_key=True),
    Column("occupation_name", String(45)),
    Column("occupation_industry", String(45)),
)

patient = Table(
    "patient", metadata,
    Column("patient_id", Integer, primary_key=True),
    Column("sex", String(45)),
    Column("country_id", Integer),
    Column("occupation_id", Integer),
)

cancer = Table(
    "cancer", metadata,
    Column("cancer_id", Integer, primary_key=True),
    Column("cancer_name", String(45)),
    Column("mortality_rate_pct", Numeric(5, 1)),
)

patient_case = Table(
    "patient_case", metadata,
    Column("case_id", Integer, primary_key=True),
    Column("diagnosis_age", Integer),
    Column("diagnosis_cancer_stage", Integer),
    Column("diagnosis_year", Integer),
    Column("patient_id", Integer),
    Column("cancer_id", Integer),
)

gene = Table(
    "gene", metadata,
    Column("gene_id", Integer, primary_key=True),
    Column("gene_name", String(45)),
    Column("chromosome", Integer),
)

affected_gene = Table(
    "affected_gene", metadata,
    Column("mutation_type", String(45), primary_key=True),
    Column("relationship", String(45)),
    Column("cancer_id", Integer, primary_key=True),
    Column("gene_id", Integer, primary_key=True),
)

hazards = Table(
    "hazards", metadata,
    Column("hazard_id", Integer, primary_key=True),
    Column("hazard_name", String(45)),
    Column("hazard_type", String(45)),
)

contains = Table(
    "contains", metadata,
    Column("occupation_id", Integer, primary_key=True),
    Column("hazard_id", Integer, primary_key=True),
)
