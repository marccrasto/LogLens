from collections.abc import Iterator

from psycopg import Connection

from app.db import pool  # noqa: F401  (you'll use it in P1)

# TODO P1: the database dependency
#
# WHAT: FastAPI's Depends() runs a function before your endpoint and passes its
#   result in as an argument. If the function uses `yield`, FastAPI gives your
#   endpoint the yielded value, and runs the code after `yield` once the
#   response is done, even if the endpoint raised an error. That's ideal for
#   "borrow a connection, then give it back".
# WHY: Endpoints never open connections themselves. Every endpoint borrows from
#   the pool the same way, and tests replace this one function with a fake:
#     app.dependency_overrides[get_conn] = lambda: fake_conn
#   (tests/conftest.py already does this).
# STEPS (two lines)
#   1. with pool.connection() as conn:
#   2.     yield conn
#   pool.connection() borrows a connection. When the `with` block ends it
#   commits (or rolls back if there was an error) and returns the connection to
#   the pool. You don't write any of that.
# CHECK: uvicorn app.main:app --reload --port 8000
#        curl localhost:8000/health      -> {"status":"ok"}
#
# INTERVIEW Q: What is dependency injection, and why does FastAPI use it?
# A: Instead of a function creating what it needs (a database connection, the
#    current user, settings), those are passed in from outside. Code is easier
#    to test (pass a fake), to reuse (one auth dependency on many routes), and
#    to change (swap the implementation in one place).
#
# INTERVIEW Q: Why use a connection pool?
# A: Opening a Postgres connection needs a TCP handshake, TLS and
#    authentication (often 20-100 ms), and each one is a process on the
#    database server using memory. A pool keeps a few open and lends them out;
#    max_size also stops the app opening more connections than the database
#    can handle.


def get_conn() -> Iterator[Connection]:
    # Your code goes here
    raise NotImplementedError("TODO P1: get_conn() not implemented")
