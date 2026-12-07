from fastapi import FastAPI

from app.routes import cases, genes, lookups, stats

app = FastAPI(title="Cancer DB API")
app.include_router(cases.router)
app.include_router(genes.router)
app.include_router(stats.router)
app.include_router(lookups.router)
