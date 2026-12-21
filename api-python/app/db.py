from psycopg.rows import dict_row
from psycopg_pool import ConnectionPool

from app.config import settings

# TODO C7 (carry-over), Python side: verify the RDS certificate
#
# psycopg uses libpq (Postgres's C client), which controls TLS with connection
# parameters. The two that matter:
#   sslmode=verify-full   encrypt, check the certificate is signed by a CA you
#                         trust, AND check it matches the hostname
#   sslrootcert=<path>    the CA bundle to trust (AWS's global-bundle.pem)
# Gotcha: sslmode=require ENCRYPTS but does NOT verify the certificate. It's the
# Python equivalent of Node's rejectUnauthorized: false.
# STEPS: when settings.db_ssl is true, add sslmode and sslrootcert
#   (settings.db_ca_path) to `connection_kwargs` below. Locally, leave them out.

connection_kwargs = {"row_factory": dict_row}  # rows come back as dicts

# open=False: the pool connects at startup (the lifespan in main.py), not on
# import. Tests import the app without needing a database.
pool = ConnectionPool(
    settings.database_url,
    min_size=1,
    max_size=5,
    kwargs=connection_kwargs,
    open=False,
)
