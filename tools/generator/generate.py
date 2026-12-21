"""LogLens data generator (simulation only, not part of the learning TODOs).

Two modes:

  Seed the database with realistic history (fast, uses COPY):
    python generate.py seed --rows 1000000 --days 14 --truncate

  Send live traffic to the Node API, in shuffled batches (exercises ingest,
  validation, rate limiting and your merge sort):
    python generate.py live --rate 20 --api http://localhost:3000

The data has a daily traffic cycle, per-route latency profiles, a few
error-spike incidents per service, and stack-trace payloads on errors, so the
analytics and spike detection have something real to find.
"""

import argparse
import json
import math
import os
import random
import sys
import time
import urllib.error
import urllib.request
import uuid
from datetime import UTC, datetime, timedelta

# service -> list of (method, route pattern, typical latency in ms)
ROUTES = {
    "gateway": [("GET", "/", 8), ("GET", "/healthz", 2), ("POST", "/graphql", 45)],
    "auth": [("POST", "/login", 120), ("POST", "/token/refresh", 25), ("POST", "/logout", 10)],
    "users": [("GET", "/users/:id", 18), ("PATCH", "/users/:id", 40), ("GET", "/users/:id/preferences", 15)],
    "orders": [("POST", "/orders", 95), ("GET", "/orders/:id", 22), ("GET", "/orders", 60)],
    "payments": [("POST", "/payments", 240), ("POST", "/payments/:id/refund", 180), ("GET", "/payments/:id", 30)],
    "inventory": [("GET", "/stock/:sku", 12), ("POST", "/stock/reserve", 55), ("POST", "/stock/release", 35)],
    "search": [("GET", "/search", 140), ("GET", "/suggest", 25)],
    "notifications": [("POST", "/email", 300), ("POST", "/push", 80), ("POST", "/sms", 220)],
}
# Share of traffic per service.
WEIGHTS = {
    "gateway": 25, "auth": 12, "users": 10, "orders": 12,
    "payments": 8, "inventory": 10, "search": 15, "notifications": 8,
}

INFO_MESSAGES = [
    "request completed", "cache hit", "cache miss, loaded from database",
    "user session validated", "response sent", "job queued",
]
WARN_MESSAGES = [
    ("slow downstream response", 200), ("validation failed for field 'email'", 400),
    ("retrying request to upstream (attempt 2)", 200), ("rate limit nearly reached", 200),
    ("resource not found", 404), ("token expired", 401),
]
ERROR_MESSAGES = {
    "default": ["unhandled exception", "upstream timeout after 5000ms", "connection reset by peer",
                "database connection pool exhausted"],
    "payments": ["card declined by processor", "payment processor timeout", "idempotency key conflict"],
    "auth": ["signing key not found", "LDAP connection refused"],
    "search": ["index shard unavailable", "query parse error"],
    "notifications": ["SMTP relay rejected message", "push provider returned 503"],
    "inventory": ["stock reservation deadlock detected"],
    "orders": ["order state transition invalid: PAID -> CREATED"],
}
DEBUG_MESSAGES = ["entering handler", "query plan cached", "feature flag evaluated"]

STACK = (
    "Error: {msg}\n"
    "    at {svc}Handler (/app/src/handlers/{svc}.js:{line}:13)\n"
    "    at processTicksAndRejections (node:internal/process/task_queues:95:5)\n"
    "    at async Router.handle (/app/node_modules/express/lib/router/index.js:284:7)\n"
    "    at async {svc}Service.run (/app/src/services/{svc}Service.js:{line2}:22)\n"
    "    at async withRetry (/app/src/lib/retry.js:31:18)"
)

COLUMNS = ("service_id", "created_at", "level", "method", "route", "path",
           "status", "latency_ms", "request_id", "message", "payload")


def fill_path(route: str) -> str:
    return route.replace(":id", str(random.randint(1000, 99999))).replace(":sku", f"SKU-{random.randint(100, 999)}")


def daily_weight(ts: datetime) -> float:
    """Busier during the day (peak around 15:00 UTC), quiet at night."""
    hour = ts.hour + ts.minute / 60
    return 0.35 + 0.65 * (0.5 + 0.5 * math.cos((hour - 15) / 24 * 2 * math.pi))


def make_incidents(start: datetime, end: datetime, per_service: int) -> dict:
    """A few windows per service where errors and latency jump."""
    incidents = {}
    span = (end - start).total_seconds()
    for service in ROUTES:
        windows = []
        for _ in range(per_service):
            begin = start + timedelta(seconds=random.uniform(0, span))
            windows.append((begin, begin + timedelta(minutes=random.randint(20, 90))))
        incidents[service] = windows
    return incidents


def in_incident(windows: list, ts: datetime) -> bool:
    return any(begin <= ts <= finish for begin, finish in windows)


def make_log(service: str, ts: datetime, incident: bool) -> dict:
    method, route, base = random.choice(ROUTES[service])
    error_rate = 0.25 if incident else 0.015
    roll = random.random()
    if roll < error_rate:
        level = "error"
    elif roll < error_rate + 0.06:
        level = "warn"
    elif roll < error_rate + 0.09:
        level = "debug"
    else:
        level = "info"

    latency = random.lognormvariate(math.log(base), 0.55)
    if incident:
        latency *= random.uniform(2, 6)
    if random.random() < 0.01:
        latency *= random.uniform(5, 20)  # the occasional very slow request (the p99 tail)

    payload = None
    if level == "error":
        message = random.choice(ERROR_MESSAGES.get(service, []) + ERROR_MESSAGES["default"])
        status = random.choice([500, 500, 502, 503, 504])
        latency *= random.uniform(1.5, 3)
        payload = {
            "stack": STACK.format(msg=message, svc=service, line=random.randint(20, 300),
                                  line2=random.randint(20, 200)),
            "context": {"attempt": random.randint(1, 3), "region": "ca-central-1",
                        "host": f"{service}-{random.randint(1, 6)}"},
        }
    elif level == "warn":
        message, status = random.choice(WARN_MESSAGES)
        payload = {"context": {"host": f"{service}-{random.randint(1, 6)}"}}
    elif level == "debug":
        message, status = random.choice(DEBUG_MESSAGES), 200
    else:
        message = random.choice(INFO_MESSAGES)
        status = 201 if method == "POST" else 200

    return {
        "service": service,
        "created_at": ts,
        "level": level,
        "method": method,
        "route": route,
        "path": fill_path(route),
        "status": status,
        "latency_ms": max(1, int(latency)),
        "request_id": str(uuid.uuid4()),
        "message": message,
        "payload": payload,
    }


def seed(args: argparse.Namespace) -> None:
    import psycopg  # only needed for seeding

    end = datetime.now(UTC)
    start = end - timedelta(days=args.days)
    span = (end - start).total_seconds()
    incidents = make_incidents(start, end, per_service=max(2, args.days // 2))
    services = list(WEIGHTS)
    weights = list(WEIGHTS.values())

    print(f"Generating {args.rows:,} timestamps over {args.days} days...")
    stamps = []
    while len(stamps) < args.rows:
        ts = start + timedelta(seconds=random.uniform(0, span))
        if random.random() < daily_weight(ts):
            stamps.append(ts)
    stamps.sort()  # insert roughly in time order, like a real log table

    with psycopg.connect(args.database_url) as conn:
        ids = dict(conn.execute("SELECT name, id FROM services").fetchall())
        if not ids:
            sys.exit("No services found. Run db/migrations/001_schema.sql first.")
        if args.truncate:
            conn.execute("TRUNCATE logs RESTART IDENTITY")
            print("Truncated logs.")

        began = time.perf_counter()
        with conn.cursor() as cur, cur.copy(f"COPY logs ({', '.join(COLUMNS)}) FROM STDIN") as copy:
            for i, ts in enumerate(stamps, 1):
                service = random.choices(services, weights)[0]
                log = make_log(service, ts, in_incident(incidents[service], ts))
                copy.write_row((
                    ids[service], log["created_at"], log["level"], log["method"], log["route"],
                    log["path"], log["status"], log["latency_ms"], log["request_id"], log["message"],
                    json.dumps(log["payload"]) if log["payload"] else None,
                ))
                if i % 100_000 == 0:
                    print(f"  {i:,} rows ({time.perf_counter() - began:.0f}s)")
        conn.execute("ANALYZE logs")

    print(f"Done: {args.rows:,} rows in {time.perf_counter() - began:.0f}s.")
    print("Incident windows (where spikes should show up):")
    for service, windows in incidents.items():
        times = ", ".join(begin.strftime("%b %d %H:%M") for begin, _ in sorted(windows))
        print(f"  {service:14} {times}")


def post_batch(api: str, batch: list) -> tuple[int, str]:
    body = json.dumps(batch, default=str).encode()
    req = urllib.request.Request(f"{api}/api/logs", data=body, method="POST",
                                 headers={"content-type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=10) as res:
            return res.status, res.read().decode()[:200]
    except urllib.error.HTTPError as err:
        return err.code, err.read().decode()[:200]
    except urllib.error.URLError as err:
        return 0, str(err.reason)


def live(args: argparse.Namespace) -> None:
    services = list(WEIGHTS)
    weights = list(WEIGHTS.values())
    incident_service, incident_until = None, None
    print(f"Sending about {args.rate} logs/s to {args.api} in batches. Ctrl+C to stop.", flush=True)
    while True:
        now = datetime.now(UTC)
        if incident_until and now > incident_until:
            incident_service, incident_until = None, None
        if not incident_service and random.random() < 0.02:
            incident_service = random.choice(services)
            incident_until = now + timedelta(seconds=random.randint(30, 120))
            print(f"  incident started on {incident_service}", flush=True)

        batch = []
        size = min(500, max(1, int(random.gauss(args.rate * args.every, args.rate))))  # the API accepts up to 500
        for _ in range(size):
            service = random.choices(services, weights)[0]
            # Up to a few seconds old: the batch arrives OUT OF ORDER, on purpose.
            ts = now - timedelta(milliseconds=random.uniform(0, args.every * 1000 + 3000))
            log = make_log(service, ts, service == incident_service)
            log["created_at"] = ts.isoformat()
            batch.append(log)
        random.shuffle(batch)

        status, text = post_batch(args.api, batch)
        print(f"  sent {len(batch):3} logs -> {status} {text if status != 201 else ''}", flush=True)
        time.sleep(args.every)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = parser.add_subparsers(dest="mode", required=True)

    p_seed = sub.add_parser("seed", help="bulk-load history into Postgres")
    p_seed.add_argument("--rows", type=int, default=1_000_000)
    p_seed.add_argument("--days", type=int, default=14)
    p_seed.add_argument("--truncate", action="store_true", help="delete existing logs first")
    p_seed.add_argument("--database-url", default=os.environ.get(
        "DATABASE_URL", "postgresql://loglens:loglens@127.0.0.1:5432/loglens"))
    p_seed.add_argument("--seed", type=int, help="random seed, for repeatable data")

    p_live = sub.add_parser("live", help="send live batches to the Node API")
    p_live.add_argument("--api", default="http://localhost:3000")
    p_live.add_argument("--rate", type=int, default=20, help="logs per second (roughly)")
    # Every 5 s = 12 batches a minute, under the rate limiter's 20 per minute (M2).
    p_live.add_argument("--every", type=float, default=5.0, help="seconds between batches")
    p_live.add_argument("--seed", type=int)

    args = parser.parse_args()
    if args.seed is not None:
        random.seed(args.seed)
    if args.mode == "seed":
        seed(args)
    else:
        try:
            live(args)
        except KeyboardInterrupt:
            print("\nStopped.")


if __name__ == "__main__":
    main()
