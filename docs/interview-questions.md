# Interview questions

Every interview question from the TODO comments, in one place, so they survive when you trim the comments (C1). The ID after each heading tells you where it came from. Try answering out loud before reading the answer.

## Algorithms and data structures

**What's the time and space complexity of merge sort?** (A1)
O(n log n) time in the best, average and worst case: the array is halved log n times, and each level of merging does O(n) work. O(n) extra space for the merged arrays, plus O(log n) for the recursion.

**Merge sort vs quicksort?** (A1)
Quicksort is usually faster in practice (in place, cache friendly) but O(n²) in the worst case and not stable. Merge sort is always O(n log n) and stable, but needs O(n) extra memory.

**What does "stable" mean, and when does it matter?** (A1)
Equal items keep their original relative order. It matters when you sort by one key and then another: sort logs by service, then stable-sort by time, and logs from the same instant stay grouped by service.

**What sort does JavaScript's Array.prototype.sort use?** (A1)
V8 uses TimSort (merge sort plus insertion sort): stable, O(n log n), fast on partly sorted data. Gotcha: without a compare function it sorts as strings, so `[10, 9, 1].sort()` gives `[1, 10, 9]`.

**Why store a heap in an array?** (A2)
A heap is always a complete binary tree, so index formulas find parents (`(i - 1) >> 1`) and children (`2i + 1`, `2i + 2`) with no pointers: less memory, cache friendly.

**How long does building a heap take?** (A2)
Pushing n items one by one is O(n log n). Heapify (sift down from the last parent back to the root) is O(n), because most nodes are near the bottom and barely move.

**Heap vs sorted array vs BST for a priority queue?** (A2)
Sorted array: O(1) min, O(n) insert. Heap: O(log n) insert and remove-min, O(1) peek, simple and compact. Balanced BST: O(log n) too and keeps everything ordered, with more overhead.

**How do you make a max-heap?** (A2)
The same min-heap with the comparison reversed: `(a, b) => b - a`.

**Merging k sorted lists: complexity?** (A3)
O(n log k) time with a heap holding at most k entries; O(k) extra space besides the output.

**Why not concatenate and sort?** (A3)
That's O(n log n) and ignores that each list is already sorted. It also can't stop early after `limit` items or work on streams.

**Other ways to merge k sorted lists?** (A3)
Merge in pairs like a tournament: also O(n log k), no heap. Merging one at a time into a growing result is O(n·k), the naive version. (LeetCode 23 is the linked-list version.)

**Binary search: complexity and requirements?** (A4)
O(log n) time, O(1) space iteratively. The data must be sorted by the key you search on, with random access (arrays, not linked lists).

**Why lowerBound instead of "index or -1"?** (A4)
Real questions are "where does X start?" or "where would X go?". lowerBound answers both, handles duplicates (first match), and exact search builds on it. upperBound − lowerBound counts matches.

**Why `lo + (hi - lo) / 2`?** (A4)
In Java or C, `lo + hi` can overflow a 32-bit int on huge arrays.

**Classic binary search bugs?** (A4)
Infinite loops when a bound doesn't move (`lo = mid` instead of `mid + 1`), off-by-one from mixing inclusive and exclusive bounds, forgetting the not-found or past-the-end case. Pick one convention and stick to it.

**Where else does binary search show up?** (A4)
"Binary search on the answer" (smallest capacity or speed that works: LeetCode 875, 1011), first bad version (git bisect), rotated sorted arrays. Database B-tree indexes are the same idea on disk.

**What's the sliding window technique?** (A5)
Keep a window over an array or string; move the right edge to add items and the left edge to drop them, so each item enters and leaves once: O(n) instead of checking every subarray in O(n²). Classics: max sum of k consecutive items, longest substring without repeating characters (LeetCode 3), minimum window substring (LeetCode 76).

**Longest substring without repeating characters, in one sentence?** (A5)
Move right along the string, remember each character's last index in a Map, and on a repeat inside the window jump left to just after its previous index; the answer is the largest `right - left + 1`.

**Memory cost of a sliding window log for rate limiting?** (A5)
One timestamp per allowed request per client: O(max) per client. A sliding window counter or token bucket is O(1).

**Two Sum?** (A6a)
One pass with a Map from value to index: for each number, check whether `target - number` is already in the Map. O(n) instead of O(n²).

**Map vs plain object as a hash map in JS?** (A6a)
Map takes any key type, keeps insertion order, has `.size`, and has no inherited keys. With `{}` keys become strings and names like `constructor` or `__proto__` can collide with the prototype. Map is faster for frequent adds and deletes.

**How does a hash map get O(1) lookups, and when is it slower?** (A6a)
A hash function turns the key into a bucket index. Collisions are handled by chaining or probing. Average O(1); worst case O(n) when many keys collide; resizing is occasionally O(n) but O(1) amortised.

**Why a min-heap to find the largest items?** (A6b)
The heap's job is throwing out the weakest candidate quickly, and the weakest of the top K is the smallest, so it belongs on top.

**Top K complexity vs sorting?** (A6b)
O(n log k) time and O(k) memory vs O(n log n) and O(n). Quickselect is O(n) on average but unordered, needs all data in memory, and is O(n²) worst case.

**Top K frequent elements (LeetCode 347)?** (A6b)
Count with a hash map, then top K over the (value, count) pairs by count. O(n log k).

## Node, Express and HTTP APIs

**What is Express middleware, and why does order matter?** (M1)
A `(req, res, next)` function that runs in registration order and can change req/res, end the response, or call `next()`. Request IDs go first so everything after can use them; the error handler goes last so it catches everything before it.

**What's a correlation ID?** (M1)
An ID attached to a request and passed to every service it touches, so their logs can be joined. Distributed tracing (OpenTelemetry, X-Ray) builds on it: a trace ID for the whole request plus span IDs per step.

**Fixed window vs sliding window vs token bucket?** (M2)
Fixed window: cheap, but allows double bursts at the boundary. Sliding log: exact, memory grows with the limit. Sliding counter: blends two fixed windows, O(1), approximate. Token bucket: steady refill up to a cap, allows short bursts (AWS API Gateway, Stripe).

**Does an in-memory rate limiter work with 3 API instances?** (M2)
No: each has its own counts, so clients get 3× the limit, and limits reset on restart. Use shared state such as Redis.

**Why is `req.ip` a problem behind a proxy?** (M2)
Every request appears to come from the proxy. `app.set('trust proxy', 1)` reads X-Forwarded-For instead; only trust proxies you control, since clients can fake the header.

**400 vs 422?** (M3)
400: malformed request. 422: well-formed but fails validation. FastAPI uses 422; many Express APIs use 400 for both. Be consistent and document it.

**Hand-written validation vs a library?** (M3)
zod, joi or Pydantic declare the schema once, give consistent errors, and can generate types. Writing it by hand once shows what they do for you.

**How does Express handle errors in async handlers?** (M4)
Express 5 passes rejected promises to `next(err)` automatically. Express 4 didn't: you needed try/catch or an asyncHandler wrapper, or the request hung.

**When is an error 4xx, and when 5xx?** (M4)
4xx: the client should change the request (400, 401, 403, 404, 409, 429). 5xx: the server failed and the same request might work later (500, 502, 503, 504). Alarms usually watch the 5xx rate.

**Is base64 encryption? Can clients tamper with a cursor?** (U1)
No, it's encoding. Tampering is harmless here (they only see public rows). If it mattered, sign the cursor with an HMAC or encrypt it.

**Why clamp a client's limit?** (U2)
Without a maximum, `?limit=10000000` makes the database and server do enormous work: an easy denial of service.

**Query vs path parameters vs body?** (L1)
Path identifies a resource (`/logs/42`), query filters or paginates a collection (`?level=error`), body carries data being created or changed. GET requests shouldn't have a body.

**Why 404 rather than 200 with null?** (L2)
Status codes let clients, proxies and monitoring understand the result without reading the body.

**200 vs 201 vs 202 for a POST?** (L3)
201: created. 202: accepted and queued for later (real log pipelines often queue to Kafka, SQS or Kinesis and return 202). 200: a POST that creates nothing, like a search.

**What if a client retries a POST after a timeout?** (L3)
It may insert twice, because POST isn't idempotent. Fix with an Idempotency-Key header, or a unique constraint plus `INSERT ... ON CONFLICT DO NOTHING`.

**When would you cache in memory instead of querying the database?** (T1)
When data is read far more than it changes, fits in memory, and slight staleness is fine. Trade-offs: lost on restart, per-instance copies that can disagree, needs a size limit. Redis fixes the last two.

**Why does a call to another service need a timeout?** (X1)
A hung downstream makes every request wait; connections and memory pile up until this service falls over too (cascading failure). Timeouts, retries with backoff and circuit breakers contain it.

**502 vs 503 vs 504?** (X1)
502: bad response or refused connection from upstream. 503: this service is overloaded or down. 504: the upstream didn't answer in time.

**PUT vs PATCH vs POST, and idempotency?** (Postman)
POST creates (not idempotent). PUT replaces entirely (idempotent). PATCH changes part (depends on the change). GET, PUT and DELETE are idempotent; GET is also safe.

**What's in an HTTP request and response?** (Postman)
Request: method, URL, headers, optional body. Response: status, headers, body. `curl -v` shows everything.

**How do you test an API by hand, and how do you automate it?** (Postman)
By hand: curl or Postman, checking normal and error cases. Automated: Jest + Supertest or pytest + TestClient in CI, plus a Postman collection run with Newman as a smoke test against a deployed environment.

## Databases and query optimisation

**What's the N+1 problem, and how do you spot it?** (Q4)
One query for a list, then one per item. Spot it by logging or counting queries. Fix with a JOIN, a batch `WHERE id = ANY($1)` query, or ORM eager loading (Prisma `include`, SQLAlchemy `selectinload`).

**LEFT JOIN vs INNER JOIN?** (Q4)
INNER keeps only rows matching on both sides. LEFT keeps every left row, with NULLs where there's no match. Gotcha: a WHERE condition on the right table turns a LEFT JOIN into an INNER JOIN; put it in the ON clause.

**Why is OFFSET pagination slow, and what else is wrong with it?** (Q6)
The database still produces and discards every row before the offset, so deep pages are slow, and inserted rows shift pages (duplicates, missing rows). Keyset pagination seeks straight to the position via the index.

**What does keyset pagination give up?** (Q6)
Jumping to an arbitrary page. It also needs a unique sort order (hence the id tie-breaker) and a matching index.

**Why not index every column?** (Q2)
Each index slows every write and uses disk and RAM, and the planner can only use a few per query. Index for the queries you actually run, and measure.

**What's a covering index / index-only scan?** (Q2)
If the index holds every column the query needs, Postgres answers from the index alone. `INCLUDE (...)` adds extra columns for this.

**B-tree vs hash vs GIN?** (Q2)
B-tree: =, ranges, ORDER BY, prefix LIKE. Hash: = only. GIN: many values per row (jsonb, arrays, full-text, trigram search for `LIKE '%term%'`).

**What's the left-most prefix rule?** (Q2)
An index on (a, b) is sorted by a, then b within a. It helps `WHERE a = ?` and `WHERE a = ? AND b ...`, not `WHERE b = ?` alone. Put equality columns first, then the range or sort column.

**What does SARGable mean?** (Q3)
A condition the database can evaluate with an index: leave the indexed column alone on one side. `DATE(created_at) = X` isn't SARGable; the equivalent range is.

**Does Postgres index foreign keys?** (schema)
No, only PRIMARY KEY and UNIQUE get automatic indexes. An unindexed FK slows joins and deletes on the parent table.

**How do you find out why a query is slow?** (lab)
`EXPLAIN (ANALYZE, BUFFERS)`: look for sequential scans on big tables returning few rows, large "Rows Removed by Filter", sorts an index could avoid, and estimated vs actual row counts far apart (run ANALYZE).

## Python and FastAPI

**What is dependency injection, and why does FastAPI use it?** (P1)
Dependencies (a connection, the current user, settings) are passed in rather than created inside the function. Easier to test (pass a fake), reuse, and change in one place.

**Why use a connection pool?** (P1)
Opening a Postgres connection costs a TCP handshake, TLS and auth, and each is a server process using memory. A pool reuses a few and caps how many the app can open.

**What happens when a request has the wrong types?** (P2)
FastAPI validates params and body against the type hints before your function runs and returns 422 listing each failure.

**Pydantic vs dataclasses?** (P2)
Dataclasses store data without runtime checks. Pydantic validates and converts input and serialises to JSON. Use it at the edges of your app.

**Why p95 latency instead of the average?** (P3)
Averages hide the slow tail that users actually notice. p95 says 1 in 20 requests is slower than this. Alarms and SLOs use p95/p99.

**How would you compute p95 over billions of requests?** (P3)
Approximate sketches (t-digest, HDRHistogram, DDSketch) or pre-bucketed histograms. You can't average percentiles across servers; merge histograms or sketches instead.

**async def vs def in FastAPI?** (P3)
async def runs on the event loop: use it when everything inside is awaited. def runs in a thread pool: use it for blocking libraries (sync psycopg, requests). A blocking call inside async def stalls every request on that worker.

**What's the weakness of mean and standard deviation for spike detection?** (P4)
Spikes inflate both and can hide themselves (masking). Use median and MAD, or compare each bucket only to a rolling window of earlier buckets.

**Population vs sample standard deviation?** (P4)
pstdev divides by n (describing exactly this data); stdev divides by n − 1 (estimating a larger population from a sample).

**Why keep the maths out of the endpoint?** (P5)
A pure function is trivial to test, reusable (a scheduled job, an alarm), and keeps the endpoint a thin wiring layer.

**What makes a good unit test?** (P6)
One behaviour, fast and deterministic, a descriptive name, normal case plus edges (empty, one item, boundaries, invalid input). Arrange-Act-Assert.

**Unit vs integration vs end-to-end tests?** (P6)
Unit: one function in isolation. Integration: several parts together (endpoint plus a real Postgres). E2E: the whole system through its real interface. Many unit, fewer integration, few E2E: the testing pyramid.

**Why patch where a function is used, not where it's defined?** (P6)
`from x import f` copies a reference into the importing module; patching `x.f` later doesn't change that copy.

**What are contextvars?** (P7)
Per-request (per task or thread context) storage, so concurrent requests don't see each other's values, unlike a global. Python's version of Node's AsyncLocalStorage.

**Why structured logging?** (P8)
Machines can filter, count and alert on fields without regexes; context like the request ID attaches automatically; the same fields work across services and languages.

**What log levels would you use, and for what?** (P8)
debug: development detail. info: normal events. warn: something odd that recovered. error: a failure needing attention (what alerts key off).

## Frontend JavaScript

**Debounce vs throttle?** (F1)
Debounce waits until calls stop for N ms, then runs once (search, autosave). Throttle runs at most once every N ms while calls continue (scroll, mouse move).

**Why does debounce need a closure?** (F1)
The timer ID must persist between calls but stay private to that debounced function, without a global.

**Debounce vs AbortController for search?** (F1)
Debounce reduces how many requests start; abort stops a slow old response overwriting a newer one. Use both.

**Does fetch reject on 404 or 500?** (F2)
No, only on network failures or aborts. Check `response.ok` yourself. (Axios does reject on non-2xx.)

**What does async/await change compared with `.then()`?** (F2)
Nothing underneath; it's promises. It pauses the async function (not the page), reads top to bottom, and uses try/catch for rejections.

**How do you handle a race condition between two fetches?** (F3)
Abort the old one with AbortController, or number requests and ignore stale responses. React Query and SWR do this for you.

**pushState vs replaceState?** (F4)
Both change the URL without reloading. pushState adds a history entry; replaceState overwrites the current one (better for filters that change on every keystroke).

**Where can frontend state live?** (F4)
Component memory (lost on refresh), the URL (shareable), localStorage (this browser, survives restarts), the server (shared, durable). Choose by who needs it and for how long.

**What is XSS, and how do you prevent it?** (F5)
An attacker's text is treated as HTML/JS in someone else's browser. Treat data as text (textContent, or frameworks that escape by default), sanitise with DOMPurify if you must render HTML, and add a Content-Security-Policy.

**Why build rows in a DocumentFragment?** (F5)
Each live DOM change can trigger layout and repaint; a fragment collects nodes off-screen and inserts them in one operation.

**What is event delegation?** (F6)
One listener on a parent handles events from all its children through bubbling and `event.target`. Fewer listeners, and it works for elements added later.

**event.target vs event.currentTarget?** (F6)
target: the element actually clicked. currentTarget: the element the listener is attached to.

**Event bubbling and capturing?** (F6)
Events travel down from the document to the target (capture), then back up (bubble). Listeners run on bubble by default; `{ capture: true }` for capture; `stopPropagation()` stops it.

**Infinite scroll vs "Load more" vs numbered pages?** (F7)
Numbered pages allow jumping and sharing but need OFFSET. Cursor-based "Load more" or infinite scroll suits fast-changing feeds. Infinite scroll needs IntersectionObserver and accessibility care; a button is simpler.

## Security, infrastructure and operations

**Encryption vs authentication in TLS?** (C7)
Encryption stops eavesdropping; certificate verification stops impersonation. Encrypting without verifying still allows a man-in-the-middle.

**How do you manage secrets in a deployed app?** (C8)
Never in Git or images. A secrets manager, IAM roles instead of long-lived keys, least privilege, rotation, and audit logs.

**Reverse proxy vs forward proxy vs load balancer?** (N1)
Forward proxy acts for clients; reverse proxy acts for servers; a load balancer is a reverse proxy spreading traffic across copies of a service.

**Blue/green vs rolling vs canary?** (N1)
Blue/green: run both, switch all traffic at once (instant rollback). Rolling: replace instances one at a time. Canary: a small share of traffic first, watch alarms, then increase.

**What is graceful shutdown?** (C5)
On SIGTERM, stop accepting new connections, let in-flight requests finish, close resources (DB pool), then exit, before the orchestrator's kill timeout (10 s for `docker stop`). In Docker, start Node directly (`CMD ["node", ...]`), because npm doesn't forward signals.

**What is Terraform state, and why does it matter?** (TF1)
A record mapping code to real resource IDs. Lose it and Terraform forgets what it manages; share it badly and two applies collide. Use remote state with locking.

**Declarative vs imperative infrastructure?** (TF1)
Declarative: describe the end state, the tool works out the steps, and applying twice changes nothing. Imperative: you write the steps.

**What is configuration drift?** (TF1)
Reality no longer matches the code because of manual changes. `terraform plan` reveals it; the fix is making every change in code.

**Monitoring vs observability?** (TF3)
Monitoring watches known signals and alerts. Observability lets you answer new questions from logs, metrics and traces, tied together by IDs.

**What would you alert on for a web API?** (TF3)
The golden signals: latency (p95/p99), traffic, errors (5xx rate), saturation (CPU, memory, DB connections), plus an external "is it up" check. Alert on symptoms users feel.
