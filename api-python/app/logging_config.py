import logging  # noqa: F401  (you'll use these in P8)

import structlog  # noqa: F401

# TODO P8: structured JSON logging with structlog
#
# WHAT: structlog produces log lines as key/value data instead of sentences, and
#   renders them as JSON, the same idea as Pino. You pass "processors": a
#   pipeline of functions that each add or change fields, ending with a
#   renderer that turns the result into text.
# WHY: CloudWatch Logs Insights can filter and aggregate JSON fields
#   (filter level = "error" | stats count() by service). Free text can only be
#   searched. And Node and Python should log the SAME field names, so one query
#   covers both services.
#
# TARGET: the same shape as your Pino config:
#   {"time": "2026-12-20T15:00:00.123Z", "level": "info", "msg": "request completed",
#    "service": "api-python", "requestId": "...", "route": "...", "status": 200, "durationMs": 4.2}
#
# STEPS: inside configure_logging, call structlog.configure(...) with:
#   processors=[
#     structlog.contextvars.merge_contextvars,      # adds requestId etc. from P7
#     structlog.processors.add_log_level,            # "level": "info"
#     structlog.processors.TimeStamper(fmt="iso", key="time"),
#     a small function of your own that sets event_dict["service"] = "api-python"
#         (processors have the signature (logger, method_name, event_dict) -> event_dict)
#     structlog.processors.format_exc_info,          # exceptions become a "exception" string
#     structlog.processors.EventRenamer("msg"),      # structlog calls the message "event"
#     structlog.processors.JSONRenderer(),
#   ],
#   wrapper_class=structlog.make_filtering_bound_logger(logging.getLevelName(level.upper())),
#   (logging.getLevelName("INFO") returns 20; debug lines are then dropped cheaply)
#
# ALSO: uvicorn writes its own plain-text access log. Your middleware (P7) now
#   logs every request as JSON, so start uvicorn with --no-access-log to avoid
#   two lines per request.
# CHECK: uvicorn app.main:app --no-access-log, then curl localhost:8000/health
#   -> one JSON line per request in the terminal.
#
# INTERVIEW Q: Why structured logging instead of print or f-strings?
# A: Machines can filter, count and alert on fields (level, status, durationMs,
#    requestId) without fragile regexes. Context such as the request ID gets
#    attached automatically, and the same fields work across services and languages.
#
# INTERVIEW Q: What log levels would you use, and for what?
# A: debug: detail for development (off in production). info: normal events
#    (request completed, job finished). warn: something odd that recovered
#    (retry succeeded, slow query). error: something failed and needs attention.
#    Alerts usually key off error.


def configure_logging(level: str = "info") -> None:
    # Your code goes here
    pass
