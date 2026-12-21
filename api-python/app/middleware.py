import re
import time  # noqa: F401  (you'll use these in P7)
import uuid  # noqa: F401

import structlog  # noqa: F401
from fastapi import Request

# TODO P7 (carry-over C10, Python side): request IDs and request logging
#
# WHAT: The same job as Node's M1 plus pino-http, written by hand. FastAPI
#   (really Starlette, which FastAPI is built on) runs "http" middleware around
#   every request: code before `await call_next(request)` runs on the way in,
#   code after it runs on the way out.
# WHY: Node sends X-Request-Id when it calls FastAPI (X1), so reusing it here
#   lets you follow one request through both services' logs.
# STEPS
#   1. Read request.headers.get("x-request-id"). If it fully matches
#      REQUEST_ID_PATTERN (REQUEST_ID_PATTERN.fullmatch(value)), use it;
#      otherwise str(uuid.uuid4()).
#   2. structlog.contextvars.clear_contextvars(), then
#      structlog.contextvars.bind_contextvars(requestId=..., method=request.method,
#      path=request.url.path). Every log line during this request now includes
#      them automatically (P8 sets up the processor that adds them).
#   3. start = time.perf_counter(); response = await call_next(request)
#   4. AFTER call_next, the matched route is known: route = request.scope.get("route"),
#      and route.path is the pattern, e.g. "/analytics/error-rate" (C10).
#   5. Log one line: structlog.get_logger().info("request completed",
#      route=..., status=response.status_code, durationMs=round(..., 1))
#   6. response.headers["X-Request-Id"] = request_id; return response
# CHECK
#   curl -i localhost:8000/health -H 'X-Request-Id: from-curl-1'
#   -> the response header matches, and so does the log line (after P8)
#
# INTERVIEW Q: What are contextvars, and why not a global variable?
# A: A global is shared by every request being handled at the same time, so
#    request A's ID would leak into request B's logs. contextvars give each
#    request (each asyncio task or thread context) its own copy. It's Python's
#    version of Node's AsyncLocalStorage. Clearing at the start stops values
#    leaking from the previous request handled on the same worker.

REQUEST_ID_PATTERN = re.compile(r"[A-Za-z0-9-]{1,64}")


async def request_id_middleware(request: Request, call_next):
    # Your code goes here
    return await call_next(request)  # placeholder: replace with your version
