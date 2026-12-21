"""Worked examples for an endpoint with query parameters and fake database rows."""

from datetime import UTC, datetime


def test_error_rate_computes_the_rate(client, fake_conn):
    fake_conn.rows = [
        {"bucket": datetime(2026, 12, 20, 14, tzinfo=UTC), "total": 200, "errors": 10},
        {"bucket": datetime(2026, 12, 20, 15, tzinfo=UTC), "total": 0, "errors": 0},
    ]

    response = client.get("/analytics/error-rate", params={"service": "payments", "hours": 2})

    assert response.status_code == 200
    body = response.json()
    assert body["service"] == "payments"
    assert [b["error_rate"] for b in body["buckets"]] == [0.05, 0.0]


def test_error_rate_passes_parameters_to_the_query(client, fake_conn):
    client.get("/analytics/error-rate", params={"service": "auth", "hours": 6, "bucket": "minute"})

    sql, params = fake_conn.queries[0]
    assert params == {"hours": 6, "service": "auth", "bucket": "minute"}
    assert "s.name = %(service)s" in sql


def test_error_rate_rejects_bad_parameters(client):
    # FastAPI validates these before the endpoint runs.
    assert client.get("/analytics/error-rate", params={"hours": 0}).status_code == 422
    assert client.get("/analytics/error-rate", params={"bucket": "week"}).status_code == 422
