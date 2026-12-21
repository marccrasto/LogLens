-- Query optimisation lab (TODOs Q1-Q6)
--
-- How to use this file
--   1. Seed at least 1M rows first (tools/generator, see the README).
--   2. Open psql:  psql "$DATABASE_URL"   and turn on timing:  \timing on
--   3. Run each query in a block, read the plan, and write your numbers in the
--      RESULTS table at the bottom. The numbers are the point.
--   docs/query-optimisation.md explains how to read EXPLAIN output.
--
-- EXPLAIN shows the PLAN: how Postgres intends to run the query.
-- EXPLAIN ANALYZE actually RUNS it and adds the real times and row counts.
-- BUFFERS adds how many 8 KB pages were read from memory (shared hit) or disk (read).
-- Careful: EXPLAIN ANALYZE on an INSERT/UPDATE/DELETE really changes data.
-- Wrap it in BEGIN; ... ROLLBACK; if you ever do that.

-- Pick real values from your data for the queries below:
SELECT name FROM services;
SELECT min(created_at), max(created_at), count(*) FROM logs;

-------------------------------------------------------------------------------
-- TODO Q1: baseline. Run these BEFORE adding any indexes.
-------------------------------------------------------------------------------
-- WHAT: Measure first. Optimising without numbers is guessing, and you need
--   "before" numbers to prove the "after" ones are better.
-- READ THE PLAN for each one, and look for:
--   - "Seq Scan on logs": reading every row in the table. On 1M rows for a
--     51-row result, that's the red flag.
--   - "Rows Removed by Filter": rows read and then thrown away. Big = wasted work.
--   - "Sort Method: top-N heapsort" or "external merge": sorting rows that an
--     index could have given back already in order (top-N heapsort is the
--     same heap trick as your topK).
--   - estimated rows vs actual rows: if they're far apart, run ANALYZE logs;
--   - Execution Time at the bottom.

-- Q1a: newest 50 logs, no filter
EXPLAIN (ANALYZE, BUFFERS)
SELECT l.*, s.name AS service
FROM logs l JOIN services s ON s.id = l.service_id
ORDER BY l.created_at DESC, l.id DESC
LIMIT 51;

-- Q1b: newest 50 logs for one service
EXPLAIN (ANALYZE, BUFFERS)
SELECT l.*, s.name AS service
FROM logs l JOIN services s ON s.id = l.service_id
WHERE s.name = 'payments'
ORDER BY l.created_at DESC, l.id DESC
LIMIT 51;

-- Q1c: one day's logs, written the slow (non-SARGable) way. Change the date to one in your data.
EXPLAIN (ANALYZE, BUFFERS)
SELECT l.*, s.name AS service
FROM logs l JOIN services s ON s.id = l.service_id
WHERE DATE(l.created_at) = '2026-12-18'
ORDER BY l.created_at DESC, l.id DESC
LIMIT 51;

-- Q1d: deep page with OFFSET (page 400 of 50)
EXPLAIN (ANALYZE, BUFFERS)
SELECT l.*, s.name AS service
FROM logs l JOIN services s ON s.id = l.service_id
ORDER BY l.created_at DESC, l.id DESC
LIMIT 51 OFFSET 20000;

-------------------------------------------------------------------------------
-- TODO Q2: add your indexes in db/migrations/002_indexes.sql, run that file,
-- run ANALYZE logs; then rerun Q1a-Q1d. Which got faster? Which didn't, and why?
-- (Q1c shouldn't improve much. That's Q3's job.)
-------------------------------------------------------------------------------

-------------------------------------------------------------------------------
-- TODO Q3: SARGable queries
-------------------------------------------------------------------------------
-- WHAT: SARGable = "Search ARGument ABLE": written so the database can use an
--   index to find the rows. The rule: leave the indexed column ALONE on one
--   side of the comparison. Don't wrap it in a function or do maths on it.
-- WHY: The index stores created_at values in order. It doesn't store
--   DATE(created_at), so Postgres can't search the index for that; it must
--   compute DATE() for every row (Seq Scan). A range on the bare column can
--   jump into the sorted index and stop at the end of the range.
-- COMMON NON-SARGABLE PATTERNS, and fixes
--   DATE(created_at) = '2026-12-18'   ->  created_at >= '2026-12-18' AND created_at < '2026-12-19'
--   EXTRACT(YEAR FROM created_at) = 2026  ->  a range on created_at again
--   LOWER(email) = 'a@b.com'          ->  an EXPRESSION index ON users (LOWER(email)), or citext
--   latency_ms + 100 > 500            ->  latency_ms > 400
--   message LIKE '%timeout%'          ->  can't use a B-tree (leading wildcard). Needs a
--                                         trigram GIN index (pg_trgm) or full-text search
--   message LIKE 'timeout%'           ->  OK with a B-tree using text_pattern_ops
-- STEPS: write the SARGable version of Q1c below, run both, and compare plans.
--   Then use the same idea in searchLogsFast (api-node/src/db/logQueries.js).

-- Your SARGable Q1c goes here (EXPLAIN (ANALYZE, BUFFERS) ...)

-- BONUS: expression indexes. If you really need to filter on a function, you can
-- index the function's result. Why can't you do that with DATE(created_at)?
-- Try it: CREATE INDEX ON logs (DATE(created_at));
-- (Hint: for timestamptz, DATE() depends on the session's time zone, so it's not
-- "immutable" and Postgres refuses. One more reason to prefer the range.)

-------------------------------------------------------------------------------
-- TODO Q4: N+1 queries
-------------------------------------------------------------------------------
-- The N+1 version (listServicesSlow in api-node/src/db/serviceQueries.js) runs
-- this once, then the second query once PER service:
SELECT * FROM services ORDER BY name;
EXPLAIN (ANALYZE, BUFFERS)
SELECT count(*)::int AS errors
FROM logs
WHERE service_id = 5 AND level = 'error' AND created_at >= now() - 24 * interval '1 hour';
-- Each one looks cheap. Multiply by the number of services, then add a network
-- round trip for each (small locally, 1-2 ms or more to RDS).
--
-- STEPS: write the ONE-query version (LEFT JOIN + count(l.id) + GROUP BY) here,
-- EXPLAIN ANALYZE it, then put it in listServicesFast.
-- Watch it in the app: time curl -s localhost:3000/api/services > /dev/null
-- before and after switching the export.

-- Your single query goes here

-------------------------------------------------------------------------------
-- TODO Q5: SELECT * vs only the columns you need
-------------------------------------------------------------------------------
-- WHAT: SELECT * returns every column, including payload (1-2 KB stack traces
--   on error rows). The list view never shows payload.
-- WHY IT MATTERS: more bytes read, sent over the network and parsed in Node;
--   large values are stored out of line ("TOAST") and cost an extra lookup;
--   it blocks index-only scans; and new columns silently appear in your API.
-- STEPS: run Q1b again, with the column list below instead of l.*. Compare the
--   "width=" in the plan (average bytes per row) and the response size:
--   curl -s "localhost:3000/api/logs?level=error&limit=100" | wc -c   (before vs after)
EXPLAIN (ANALYZE, BUFFERS)
SELECT l.id, s.name AS service, l.created_at, l.level, l.method, l.route, l.path,
       l.status, l.latency_ms, l.request_id, l.message
FROM logs l JOIN services s ON s.id = l.service_id
WHERE s.name = 'payments' AND l.level = 'error'
ORDER BY l.created_at DESC, l.id DESC
LIMIT 101;

-------------------------------------------------------------------------------
-- TODO Q6: keyset pagination vs OFFSET
-------------------------------------------------------------------------------
-- Run Q1d (OFFSET 20000) and this keyset version. To get real values for the
-- WHERE, run Q1d without EXPLAIN and use the created_at and id of its first row.
-- Both return the same page. Look at how many rows each one reads.
EXPLAIN (ANALYZE, BUFFERS)
SELECT l.id, s.name AS service, l.created_at, l.level, l.message
FROM logs l JOIN services s ON s.id = l.service_id
WHERE (l.created_at, l.id) < ('2026-12-18 10:00:00+00', 500000)   -- replace with real values
ORDER BY l.created_at DESC, l.id DESC
LIMIT 51;
-- Try OFFSET 200000 vs a keyset cursor deep in the table. OFFSET time grows
-- with the page number; keyset stays flat.

-------------------------------------------------------------------------------
-- RESULTS (fill these in: Execution Time in ms, and the main scan type)
-------------------------------------------------------------------------------
-- Query                  | Before            | After             | What changed
-- Q1a newest             |                   |                   |
-- Q1b one service        |                   |                   |
-- Q1c one day            |                   |                   |
-- Q1d OFFSET 20000       |                   |                   |
-- Q4 services list (app) |                   |                   |
-- Q5 response bytes      |                   |                   |
-- These numbers are great interview material: "I took search from X ms to Y ms
-- on 1M rows by ...".
