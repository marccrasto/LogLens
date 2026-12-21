from typing import Annotated, Literal

from fastapi import APIRouter, Depends, HTTPException, Query
from psycopg import Connection

from app import queries
from app.dependencies import get_conn
from app.schemas import ErrorRateResponse
from app.services.spikes import detect_spikes  # noqa: F401  (you'll use it in P5)

router = APIRouter(tags=["analytics"])

# A reusable type: "a Connection that FastAPI gets by calling get_conn".
Conn = Annotated[Connection, Depends(get_conn)]


# This endpoint is the worked example for P3 and P5. Each part:
#
#   @router.get(..., response_model=...)  the response is shaped and checked by
#       that Pydantic model, and documented at /docs.
#   def, not async def: psycopg is used synchronously here, and a blocking call
#       inside "async def" would freeze the whole event loop. FastAPI runs plain
#       "def" endpoints in a thread pool, so they can block safely.
#   conn: Conn                  injected by Depends(get_conn) (P1).
#   service: str | None = None  an optional query parameter: ?service=payments
#   Annotated[int, Query(ge=1, le=720)]  validated: ?hours=0 or ?hours=abc gets
#       a 422 automatically, before your code runs.
#   Literal["minute", "hour", "day"]  only those exact values are allowed.
@router.get("/error-rate", response_model=ErrorRateResponse)
def error_rate(
    conn: Conn,
    service: str | None = None,
    hours: Annotated[int, Query(ge=1, le=720)] = 24,
    bucket: Literal["minute", "hour", "day"] = "hour",
):
    """Errors and total requests per time bucket."""
    buckets = queries.error_rate_buckets(conn, service=service, hours=hours, bucket=bucket)
    return {"service": service, "hours": hours, "buckets": buckets}


# TODO P3 (part 2): GET /analytics/latency
#
# STEPS
#   1. Replace the placeholder below. Add response_model=LatencyResponse (P2),
#      import it, and take these parameters:
#        conn: Conn
#        hours: 1 to 168, default 24
#        limit: 1 to 50, default 10
#   2. routes = queries.slowest_routes(conn, hours=hours, limit=limit)   (P3 part 1)
#   3. return {"hours": hours, "routes": routes}
# CHECK
#   curl "localhost:8000/analytics/latency?hours=24&limit=5"
#   curl -i "localhost:8000/analytics/latency?limit=500"     -> 422; read the error body
#   Then through Node: curl "localhost:3000/api/analytics/latency"
#
# INTERVIEW Q: async def vs def in FastAPI?
# A: async def runs on the event loop: use it when everything inside is awaited
#    (async database driver, httpx.AsyncClient). Plain def runs in a thread
#    pool: use it for blocking libraries (sync psycopg, requests). A blocking
#    call inside async def stalls every request on that worker.
@router.get("/latency")
def latency():
    raise HTTPException(status_code=501, detail="TODO P3: GET /analytics/latency")


# TODO P5: GET /analytics/spikes
#
# STEPS
#   1. Replace the placeholder. Add response_model=SpikesResponse (P2) and take:
#        conn: Conn, service (optional), hours (1 to 168, default 48),
#        threshold: Annotated[float, Query(gt=0, le=10)] = 3.0
#   2. Reuse the hourly buckets:
#        queries.error_rate_buckets(conn, service=service, hours=hours, bucket="hour")
#   3. spikes = detect_spikes(buckets, threshold=threshold)   (P4)
#   4. Return a dict matching SpikesResponse.
# CHECK
#   curl "localhost:8000/analytics/spikes?service=payments&hours=72"
#   The generator puts error spikes into the data on purpose, so you should find some.
#
# INTERVIEW Q: Why keep the maths (detect_spikes) out of the endpoint?
# A: It's a pure function: data in, data out, no database or HTTP. You can test
#    it with a plain list in milliseconds, reuse it elsewhere (a scheduled job
#    or an alarm), and the endpoint stays a thin layer that wires things together.
@router.get("/spikes")
def spikes():
    raise HTTPException(status_code=501, detail="TODO P5: GET /analytics/spikes")
