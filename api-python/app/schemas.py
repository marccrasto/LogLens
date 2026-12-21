from datetime import datetime

from pydantic import BaseModel


# Read these two first: they're the example for TODO P2.
class ErrorRateBucket(BaseModel):
    bucket: datetime
    total: int
    errors: int
    error_rate: float  # 0.0 to 1.0


class ErrorRateResponse(BaseModel):
    service: str | None
    hours: int
    buckets: list[ErrorRateBucket]


# TODO P2: response models for the latency and spikes endpoints
#
# WHAT: A Pydantic model describes the shape of some data with type hints.
#   Used as an endpoint's response_model, FastAPI:
#   - converts your return value (e.g. datetime -> ISO string, Decimal -> float)
#   - drops any fields that aren't in the model (so you can't leak a column by accident)
#   - documents the response in the automatic docs at /docs
# STEPS: write these four classes, following the examples above.
#   1. RouteLatency: service (str), route (str), requests (int),
#                    p50_ms (float), p95_ms (float), p99_ms (float)
#   2. LatencyResponse: hours (int), routes (list[RouteLatency])
#   3. Spike: bucket (datetime), errors (int), expected (float), z_score (float)
#   4. SpikesResponse: service (str | None), hours (int), threshold (float),
#                      spikes (list[Spike])
# CHECK: start the app and open http://localhost:8000/docs. Your models are
#   listed under "Schemas" once P3 and P5 use them.
#
# INTERVIEW Q: What happens when a request sends the wrong types?
# A: FastAPI validates path params, query params and the body against the type
#    hints before your function runs, and returns 422 with a list of exactly
#    which fields failed and why. Your code only ever sees valid data.
#
# INTERVIEW Q: Pydantic models vs dataclasses?
# A: Dataclasses just store data and don't check types at runtime. Pydantic
#    validates and converts input ("5" -> 5, rejects "abc" for an int) and
#    serialises to JSON. Use Pydantic at the edges of your app (requests,
#    responses, config) where data comes from outside.

# Your models go here
