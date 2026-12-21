from typing import Annotated

import psycopg
from fastapi import APIRouter, Depends
from fastapi.responses import JSONResponse

from app.dependencies import get_conn

router = APIRouter(tags=["health"])


@router.get("/health")
def health(conn: Annotated[psycopg.Connection, Depends(get_conn)]):
    try:
        conn.execute("SELECT 1")
    except psycopg.Error:
        return JSONResponse(status_code=503, content={"status": "unavailable", "reason": "database"})
    return {"status": "ok"}
