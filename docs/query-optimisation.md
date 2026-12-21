# Query optimisation: the concepts

Read this alongside `db/queries/explain-lab.sql`. The lab is where you practise; this explains what's happening underneath.

## Why queries get slow

A table is stored as 8 KB **pages** on disk. With no index, the only way to find "payments errors from today" is to read every page and check every row: a **sequential scan**. On 1,000 rows nobody notices. On 1,000,000 rows it's tens of milliseconds per request; on 100 million it's seconds, and every request competes for the same disk and CPU.

Optimisation is mostly about making Postgres read fewer pages: through indexes, through queries that can use them, and by not asking for data you don't need.

## How Postgres runs a query

1. **Parse** the SQL.
2. **Plan:** the planner considers different ways to run it (which index, which join method, in what order) and estimates the **cost** of each using **statistics** about your data (how many rows, how many distinct values, the most common values). It picks the cheapest.
3. **Execute** the chosen plan.

`EXPLAIN` shows step 2. `EXPLAIN ANALYZE` also does step 3 and reports what really happened. If the estimates are badly off, the planner can pick a bad plan; `ANALYZE logs;` refreshes the statistics (autovacuum normally does this for you, but run it after a bulk load like the generator's).

## Reading EXPLAIN output

```
Limit  (cost=0.42..5.18 rows=51 width=120) (actual time=0.038..0.064 rows=51 loops=1)
  ->  Index Scan Backward using idx_logs_created on logs l  (... actual ... rows=51 ...)
Execution Time: 0.110 ms
```

- **Read it inside out.** The most indented line runs first and feeds rows to the line above it.
- **cost=startup..total** is the planner's estimate in arbitrary units. Use it to compare plans for the same query, not as a time.
- **rows** (estimated) vs **actual rows**: a big mismatch means stale statistics or a hard-to-estimate condition.
- **width** is the average row size in bytes (watch it drop when you remove `SELECT *`).
- **loops**: how many times this step ran. Multiply its time by loops.
- **BUFFERS** (with `EXPLAIN (ANALYZE, BUFFERS)`): `shared hit` pages came from memory, `read` pages came from disk.

### The plan nodes you'll meet

| Node | Meaning | Good or bad? |
|---|---|---|
| Seq Scan | Reads the whole table | Fine for small tables or when you need most rows. A red flag when a big table returns few rows |
| Parallel Seq Scan | Same, split across worker processes | Still reading everything, just faster |
| Index Scan | Walks the index, then fetches each matching row from the table | Great when few rows match |
| Index Scan Backward | Same, walking the index in reverse (for `DESC`) | Same |
| Index Only Scan | Answers from the index alone, never touching the table | Best case |
| Bitmap Index Scan + Bitmap Heap Scan | Collects matching row locations first, then reads those pages in order | The middle ground for "quite a lot" of matching rows |
| Sort (top-N heapsort / quicksort / external merge) | Sorting rows. "external merge" means it spilled to disk | A sort an index could have avoided is waste |
| Nested Loop | For each row on one side, look up matches on the other | Great when the outer side is small |
| Hash Join | Build a hash table of one side, probe it with the other | Good for big unsorted joins (your countBy idea, in SQL) |
| Gather / Gather Merge | Combines parallel workers' results | — |

**Rows Removed by Filter** tells you how many rows were read and then thrown away. High numbers mean the scan is doing work the result doesn't need.

## Indexes

A **B-tree index** keeps a column's values **sorted**, in a shallow tree (usually 3-4 levels even for millions of rows), with each entry pointing to its row. Finding a value is a walk from the root to a leaf: the same halving idea as your binary search, adapted to disk pages. Because the leaves are sorted and linked, a **range** (`created_at >= X AND created_at < Y`) is "find X, then read forward until Y", and `ORDER BY created_at ... LIMIT 51` is "read the first 51 entries" with no sort at all.

What indexes cost:
- **Writes:** every INSERT updates every index on the table. A log table is write-heavy, so each index has to earn its place.
- **Space and memory:** indexes compete with table data for the cache.
- **Not always used:** if a condition matches a large share of the table, reading it through an index (random jumps) is slower than one sequential pass, and the planner rightly ignores the index. That's why indexing `level` alone is pointless: 4 values, 80% of rows are `info`.

Postgres automatically indexes **PRIMARY KEY** and **UNIQUE** columns. It does **not** index **foreign keys**, which is a common surprise.

## Composite indexes and the left-most prefix rule

An index on `(service_id, created_at, id)` is sorted by `service_id` first, then by `created_at` within each service, then by `id`. Think of a phone book sorted by (last name, first name).

| Query | Uses the index? | Why |
|---|---|---|
| `WHERE service_id = 5` | Yes | Left-most column |
| `WHERE service_id = 5 ORDER BY created_at DESC LIMIT 51` | Yes, and no sort | Within service 5, rows are already in time order |
| `WHERE service_id = 5 AND created_at >= X` | Yes | Equality on the first column, range on the second |
| `WHERE created_at >= X` | Not efficiently | Skips the first column, like finding every "Marc" in a phone book |

Rule of thumb for column order: **equality filters first, then the range or sort column**.

The planner is cost-based, so it may use a different index than you expect. In testing, `service = 'payments'` used the plain `created_at` index, because payments logs are common enough that walking newest-first and skipping other services finds 51 quickly. For a rare service, or service plus `level = 'error'`, the composite or partial index wins. Seeing the planner choose, and understanding why, is the skill.

**Partial indexes** only include rows matching a condition: `ON logs (service_id, created_at) WHERE level = 'error'` is about 2% of the table's size and perfect for error queries.

**Covering indexes** contain every column a query needs (add extras with `INCLUDE (...)`), enabling an Index Only Scan.

## SARGable queries

A condition is **SARGable** (Search ARGument ABLE) when the database can use an index to evaluate it. The rule: **leave the indexed column alone on one side of the comparison.**

| Not SARGable | SARGable | Why the first fails |
|---|---|---|
| `DATE(created_at) = '2026-12-18'` | `created_at >= '2026-12-18' AND created_at < '2026-12-19'` | The index stores `created_at`, not `DATE(created_at)` |
| `latency_ms + 100 > 500` | `latency_ms > 400` | The index can't do the arithmetic for you |
| `LOWER(email) = 'a@b.com'` | add an expression index on `LOWER(email)` | Same: a function on the column |
| `message LIKE '%timeout%'` | a trigram (pg_trgm) GIN index, or full-text search | A B-tree can only search from the start of the text |
| `COALESCE(service_id, 0) = 5` | `service_id = 5` | A function again |

The lab shows the classic trap: with an index on `created_at`, `DATE(created_at) = ...` still scans and filters, while the equivalent range uses the index directly.

## N+1 queries

Fetching a list with one query, then running one more query per item. Each query is cheap; the problem is the count. Every query is a **network round trip** plus parsing and planning, so 1 + 500 queries can take longer than one query that does more work. ORMs hide it behind innocent-looking code such as `service.logs`.

Fixes: a `JOIN` with `GROUP BY`; a batch query (`WHERE service_id = ANY($1)`); or the ORM's eager loading (Prisma `include`, SQLAlchemy `selectinload`). Detect it by logging queries or counting them in tests.

## SELECT *

Returning every column wastes I/O, network and memory, prevents Index Only Scans, and silently changes your API's output when someone adds a column. Large values (like `payload`) are stored separately ("TOAST"), so fetching them costs extra reads. List the columns each query needs.

## Pagination: OFFSET vs keyset

`LIMIT 50 OFFSET 20000` still produces the first 20,050 rows and throws away 20,000. The cost grows with the page number, and if rows are inserted between requests, pages shift: you see duplicates or miss rows.

**Keyset** (also called cursor or seek pagination) remembers where the last page ended and asks for rows after it:

```sql
WHERE (created_at, id) < ($last_created_at, $last_id)
ORDER BY created_at DESC, id DESC
LIMIT 51
```

With a matching index, Postgres jumps straight to that position, so every page costs the same. The `id` breaks ties when two logs share a timestamp, making the order unique. The trade-off: no jumping to "page 37".

## What else exists (good to name in interviews)

- **Connection pooling** (you use it in both services; PgBouncer for many app instances).
- **Caching** results in memory or Redis (your timeline store is a form of this).
- **Materialised views:** precomputed query results, refreshed on a schedule (e.g. hourly error rates).
- **Partitioning:** splitting a huge table by time (one partition per day or month), so old data is dropped instantly and queries only touch relevant partitions. Very common for logs.
- **BRIN indexes:** tiny indexes for columns that follow the physical order of the table (like `created_at` in an append-only log table).
- **Read replicas** for spreading read load.
- **VACUUM:** Postgres keeps old row versions after updates and deletes (MVCC); vacuum cleans them up so tables and indexes don't bloat.
