from sqlalchemy import Connection

from app.repositories import lookup_repo
from app.schemas.lookup import Lookups


def get_lookups(conn: Connection) -> Lookups:
    return Lookups(**lookup_repo.get_lookups(conn))
