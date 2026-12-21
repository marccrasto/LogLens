# Roadmap

Work through the stages in order. Each TODO has an ID; search the repo for it (`grep -rn "TODO L1"`) to find it. Tick them off here as you go.

**Legend**
- **Guided TODO** (A, M, U, L, T, X, Q, P, F, N, TF): a new concept. The comment explains what, why, when, the steps, how to check it, and interview questions.
- **Yours** (Devbox, Task, act, workflows, Docker, ESLint, Jest, Pino): you already know these. The file says only what goes there.
- **C1-C12**: Job Tracker carry-overs, placed in the files they affect.

**When a TODO works:** move its explanation into your own notes, and replace the long comment with a short one (C1). The interview questions are also collected in `docs/interview-questions.md`, so nothing is lost.

---

## Stage 1: Setup

- [ ] **devbox.json** (yours). JSON can't hold comments, so its TODO lives here. Add Node 22, Python 3.12, the Postgres client (`psql`), go-task, act and jq.
      **C11:** pin EVERY version (`nodejs@22.x.y`, not `nodejs@latest`). Add terraform and awscli2 in stage 9/10, pinned too.
- [ ] **Taskfile.yml** (yours): the suggested tasks are listed in the file.
- [ ] **docker-compose.yml** (yours): just the `db` service for now. **C4:** bind to `127.0.0.1`.
- [ ] `cp .env.example .env`
- [ ] Run `db/migrations/001_schema.sql` (only 001 for now; 002 is Q2).
- [ ] Seed the data: `pip install -r tools/generator/requirements.txt`, then
      `python tools/generator/generate.py seed --rows 1000000 --days 14 --truncate`
      (about 15-30 s). It prints the incident windows, which you'll find again with spike detection.
      Re-seed whenever you want fresh "last 24 hours" data: the timestamps are relative to when you run it.

## Stage 2: Algorithms (before the API, because the API's timeline uses them)

Check each with `node scripts/check-algorithms.js <name>` (from `api-node/`).

- [ ] **A1** merge sort (`src/algorithms/mergeSort.js`)
- [ ] **A2** min-heap (`MinHeap.js`)
- [ ] **A3** merge K sorted lists (`mergeKSorted.js`, uses A2)
- [ ] **A4** binary search / lowerBound (`binarySearch.js`)
- [ ] **A5** sliding window log (`slidingWindow.js`)
- [ ] **A6a** countBy, hash map counting (`countBy.js`)
- [ ] **A6b** top K with a heap (`topK.js`, uses A2)
- [ ] Read `src/store/recentLogs.js` to see where each one is used.

## Stage 3: Node API

`npm install`, then `npm run dev` (port 3000). Test each with curl as you go (`docs/postman-curl.md`, exercises 1-7).

- [ ] **M1** request IDs, with validation (**C10**) (`src/middleware/requestId.js`)
- [ ] **U1** cursors (`src/utils/cursor.js`)
- [ ] **U2** query-string parsing (`src/utils/parse.js`)
- [ ] **L1** GET /api/logs (`src/routes/logs.routes.js`)
- [ ] **L2** GET /api/logs/:id
- [ ] **M4** error handler (`src/middleware/errorHandler.js`)
- [ ] **M3** batch validation (`src/middleware/validate.js`)
- [ ] **M2** rate limiter (`src/middleware/rateLimiter.js`, uses A5)
- [ ] **L3** POST /api/logs (uses A1 and A3 through the store)
- [ ] **T1** GET /api/timeline (`src/routes/timeline.routes.js`, uses A4 and A3)
- [ ] Try live traffic: `python tools/generator/generate.py live` and watch `/api/timeline/summary`.
- [ ] Start the Postman collection (Node folder).

## Stage 4: Query optimisation

Read `docs/query-optimisation.md` first. Work in `db/queries/explain-lab.sql` and fill in its RESULTS table.

- [ ] **Q1** baseline EXPLAIN ANALYZE, before any indexes
- [ ] **Q2** indexes (`db/migrations/002_indexes.sql`)
- [ ] **Q3** SARGable day filter
- [ ] **Q5** list columns instead of `SELECT *`
- [ ] **Q6** keyset pagination
  (Q3, Q5 and Q6 all go in `searchLogsFast`, in `src/db/logQueries.js`. Switch the export when it works.)
- [ ] **Q4** fix the N+1 query (`src/db/serviceQueries.js`)

## Stage 5: FastAPI

```bash
cd api-python
python -m venv .venv && source .venv/bin/activate
pip install -r requirements-dev.txt
uvicorn app.main:app --reload --port 8000
```
Open http://localhost:8000/docs: FastAPI's automatic, interactive API docs. Read `app/routers/analytics.py`'s worked example first.

- [ ] **P1** the database dependency (`app/dependencies.py`)
- [ ] **P2** response models (`app/schemas.py`)
- [ ] **P3** slowest routes: SQL (`app/queries.py`) and endpoint (`app/routers/analytics.py`)
- [ ] **P4** spike detection (`app/services/spikes.py`)
- [ ] **P5** spikes endpoint
- [ ] **X1** Node forwards the request ID and adds a timeout (`api-node/src/routes/analytics.routes.js`)
- [ ] **P6** tests: read `tests/conftest.py`, `test_health.py` and `test_error_rate.py`, then write `test_spikes.py` and `test_analytics.py`. Add Ruff (`pyproject.toml`).
- [ ] Postman: FastAPI folder.

## Stage 6: Frontend logic

Open http://localhost:3000 (Node serves the frontend). Keep DevTools open: Network and Console tabs.

- [ ] **F2** `request()` with error handling (`frontend/js/api.js`); nothing loads until this works
- [ ] **F5** safe row rendering (`frontend/js/render.js`)
- [ ] **F7** load a page / "Load more" (`frontend/js/main.js`)
- [ ] **F1** debounce (`frontend/js/debounce.js`)
- [ ] **F3** cancel stale requests (`frontend/js/api.js`)
- [ ] **F4** filters in the URL (`frontend/js/state.js`)
- [ ] **F6** event delegation for the detail view (`frontend/js/main.js`)

## Stage 7: Logging

Goal: both services write JSON with the same field names (`time`, `level`, `msg`, `service`, `requestId`, `route`, `status`, `durationMs`).

- [ ] Pino in Node (yours: `src/logger.js`, `src/app.js`). **C10:** log the route pattern as well as the path.
- [ ] **P7** request ID middleware in FastAPI (`app/middleware.py`)
- [ ] **P8** structlog (`app/logging_config.py`)
- [ ] Trace one request through both: `curl localhost:3000/api/analytics/error-rate -H 'X-Request-Id: trace-me-3'`

## Stage 8: Docker, tests and CI

- [ ] ESLint (yours: `api-node/eslint.config.js`)
- [ ] Jest (yours: `api-node/tests/`)
- [ ] Dockerfiles for both services, and the rest of `docker-compose.yml` (yours). **C4** again.
- [ ] Workflows (yours): `node-ci.yml`, `python-ci.yml`, `docker-publish.yml`. **C2** permissions, **C3** main only.
- [ ] Run them locally with act (yours).

## Stage 9: AWS

- [ ] RDS + **C7** certificate verification (`api-node/src/db/pool.js`, `api-python/app/db.py`)
- [ ] EC2, Docker, **N1** Nginx (`nginx/nginx.conf`)
- [ ] **C5 / C6** zero-downtime deploy with a health-check retry loop (`deploy/deploy.sh`), and `deploy.yml`
- [ ] **C8** secrets in Parameter Store or Secrets Manager (concepts in `infra/terraform/secrets.tf`; do it by hand first if you like)
- [ ] **C9** log retention, "app is down" alarm, latency alarm (`infra/terraform/monitoring.tf`)
- [ ] A Postman environment for AWS; run the whole collection against it.

## Stage 10: Terraform (C12)

- [ ] **TF1** provider, network, security groups, RDS, EC2 (`infra/terraform/main.tf`)
- [ ] **TF2** secrets (`secrets.tf`)
- [ ] **TF3** monitoring (`monitoring.tf`)
- [ ] `terraform destroy` the console-built version once the Terraform one works.

## Stretch goals (optional)

- **BFS/DFS trace tree:** add `parent_request_id` to logs, and show one request as a tree of calls across services. BFS gives the calls level by level; DFS gives the call path.
- **Fast text search:** `pg_trgm` and a GIN index so `ILIKE '%term%'` uses an index (before/after in the lab).
- **Partitioning** the logs table by day.
- **OpenTelemetry** tracing instead of hand-rolled request IDs.

---

## Carry-over checklist (from the Job Tracker review)

| # | Improvement | Where |
|---|---|---|
| C1 | Short comments; remove TODO comments once done | Everywhere: trim each guided comment when its TODO works |
| C2 | Minimal `permissions:` in every workflow | `.github/workflows/*.yml` |
| C3 | Build and push images only from `main` | `docker-publish.yml`, `deploy.yml` |
| C4 | Bind local-only ports to `127.0.0.1`; accurate Compose comments | `docker-compose.yml` |
| C5 | `docker stop` before `docker rm`; start new before removing old | `deploy/deploy.sh`, `nginx/nginx.conf`, `api-node/src/server.js` (graceful shutdown, done) |
| C6 | Health-check retry loop instead of `sleep 5` | `deploy/deploy.sh` |
| C7 | Verify the RDS certificate | `api-node/src/db/pool.js`, `api-python/app/db.py` |
| C8 | Secrets in Secrets Manager / Parameter Store | `infra/terraform/secrets.tf`, `deploy/deploy.sh` |
| C9 | Log retention, "app is down" alarm, latency alarm | `infra/terraform/monitoring.tf` |
| C10 | Log the route pattern; validate incoming request IDs | `api-node/src/app.js`, `requestId.js`, `api-python/app/middleware.py` |
| C11 | Pin every Devbox tool version | `devbox.json` (see stage 1) |
| C12 | Terraform instead of the console | `infra/terraform/` |
