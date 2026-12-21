"""Shared test setup. pytest loads conftest.py automatically before the tests.

pytest in one minute, compared with Jest:
  - A test is any function named test_* in a file named test_*.py.
  - Plain `assert x == y` replaces expect(x).toBe(y). On failure pytest shows
    both sides, so there's no matcher library to learn.
  - FIXTURES replace beforeEach/afterEach. A fixture is a function marked
    @pytest.fixture. A test asks for one by naming it as a parameter
    (def test_x(client): ...), and pytest calls the fixture and passes the
    result in. Code after `yield` in a fixture is the teardown (like afterEach).
  - Fixtures can use other fixtures: `client` below uses `fake_conn`.

Run:  pytest            (all tests)
      pytest -v         (each test's name)
      pytest -k spikes  (only tests whose name contains "spikes")
"""

import pytest
from fastapi.testclient import TestClient

from app.dependencies import get_conn
from app.main import app


class FakeResult:
    def __init__(self, rows):
        self._rows = rows

    def fetchall(self):
        return list(self._rows)

    def fetchone(self):
        return self._rows[0] if self._rows else None


class FakeConn:
    """Stands in for a psycopg connection, so tests don't need Postgres.

    Set .rows to what the query should return. Every query is recorded in
    .queries, so a test can check which SQL ran and with what parameters.
    Set .error to an exception and execute() raises it.
    """

    def __init__(self, rows=None):
        self.rows = rows or []
        self.queries = []
        self.error = None

    def execute(self, sql, params=None):
        self.queries.append((sql, params))
        if self.error:
            raise self.error
        return FakeResult(self.rows)


@pytest.fixture
def fake_conn():
    return FakeConn()


@pytest.fixture
def client(fake_conn):
    # dependency_overrides swaps get_conn for a function returning the fake.
    # Every endpoint that asks for Depends(get_conn) now gets fake_conn.
    app.dependency_overrides[get_conn] = lambda: fake_conn
    # TestClient(app) WITHOUT `with` skips the lifespan, so the real pool never opens.
    yield TestClient(app)
    app.dependency_overrides.clear()  # teardown: don't leak into other tests
