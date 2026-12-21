"""Worked examples: read these before writing your own tests (P6)."""

import psycopg


def test_health_ok(client):
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_health_reports_database_down(client, fake_conn):
    fake_conn.error = psycopg.OperationalError("connection refused")

    response = client.get("/health")

    assert response.status_code == 503
    assert response.json()["reason"] == "database"
