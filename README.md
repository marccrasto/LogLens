# LogLens

A small log explorer: several services send in log events, and LogLens stores them, searches them, shows them as one live timeline, and reports error rates, slow endpoints and error spikes. A miniature version of Datadog, Grafana Loki, the ELK stack or CloudWatch Logs Insights.

This is a learning project. The new skills are scaffolded as guided TODOs; the tools I already know are left as blank files for me to write. Start with **[docs/roadmap.md](docs/roadmap.md)**.

## Architecture

```
 browser ──► Nginx ──► Node / Express API ─────────────► PostgreSQL
 (frontend)            │  ingest, search, live timeline     ▲  1M+ logs, indexes
                       │  in-memory store (algorithms)       │
                       └──► FastAPI analytics ───────────────┘
                            error rate, p95 latency, spike detection

 tools/generator ──► seeds history (COPY) or sends live batches to the Node API
```

| Part | Tech | What it does |
|---|---|---|
| `api-node/` | Node 22, Express 5, pg | Ingests batches, searches with filters and pagination, serves the live timeline from memory, proxies analytics, serves the frontend |
| `api-python/` | FastAPI, psycopg 3, Pydantic, structlog, pytest | Analytics over the whole table: error rate per bucket, p50/p95/p99 per route, z-score spike detection |
| `db/` | PostgreSQL | Schema, indexes, and the EXPLAIN ANALYZE lab |
| `frontend/` | Plain HTML/CSS/JS modules | Search, filters, "Load more", live timeline, charts |
| `tools/generator/` | Python | Realistic data: daily traffic cycles, latency tails, incident spikes, stack traces |
| `nginx/`, `deploy/`, `infra/terraform/` | Nginx, Bash, Terraform | Zero-downtime deploys, secrets, monitoring, infrastructure as code |

## What's in it for learning

- **Algorithms with real jobs:** merge sort (out-of-order batches), a min-heap, merging K sorted lists (one timeline from many services), binary search (jump to a time), a sliding window (rate limiting), hash-map counting and top K (the live summary).
- **APIs in two languages:** Express routers, middleware and utils; FastAPI dependencies, Pydantic models and pytest.
- **Query optimisation on 1M+ rows:** EXPLAIN ANALYZE, composite and partial indexes, SARGable queries, N+1, `SELECT *`, keyset pagination.
- **Frontend logic interviewers ask about:** debounce, fetch error handling, AbortController, XSS-safe rendering, event delegation, URL state.
- **Postman and curl**, structured logging across both services with a shared request ID, and the Job Tracker improvements (C1-C12).

## Repository map

```
api-node/            Node API (src/algorithms, middleware, routes, utils, db, store)
  scripts/check-algorithms.js   quick checks for the algorithm TODOs
api-python/          FastAPI service (app/, tests/)
db/migrations/       001 schema, 002 your indexes
db/queries/          explain-lab.sql
frontend/            index.html, styles.css, js/
tools/generator/     data generator
postman/             starter collection and environment
nginx/ deploy/       reverse proxy and deploy script
infra/terraform/     Terraform
.github/workflows/   CI/CD
docs/                roadmap, query optimisation, Postman and curl, interview questions
```

## TODO legend

| Prefix | Area |
|---|---|
| A | Algorithms (`api-node/src/algorithms`) |
| M, U, L, T, X | Node middleware, utils, log routes, timeline, analytics proxy |
| Q | Query optimisation |
| P | FastAPI (P6 = tests) |
| F | Frontend logic |
| N, TF | Nginx, Terraform |
| C1-C12 | Job Tracker carry-overs |
| "TODO (yours, ...)" | Tools I already know: Devbox, Task, act, workflows, Docker, ESLint, Jest, Pino |

Each guided TODO explains **what** it is, **why** it's needed here, **when** (and when not) to use it, the **steps**, a **check**, and **interview questions with answers** (also collected in `docs/interview-questions.md`).
