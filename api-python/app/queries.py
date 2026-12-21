from psycopg import Connection

# SQL lives here, separate from the routers, so endpoints stay short and the
# queries can be tested on their own.


def error_rate_buckets(conn: Connection, *, service: str | None, hours: int, bucket: str) -> list[dict]:
    """Total requests and errors per time bucket (minute, hour or day).

    Example for TODO P3. Note the %(name)s placeholders: psycopg sends the
    values separately from the SQL, so user input can never change the query
    itself (no SQL injection). Never build SQL with f-strings and user input.
    """
    where = ["l.created_at >= now() - %(hours)s * interval '1 hour'"]
    if service:
        where.append("s.name = %(service)s")

    sql = f"""
        SELECT date_trunc(%(bucket)s, l.created_at) AS bucket,
               count(*) AS total,
               count(*) FILTER (WHERE l.level = 'error') AS errors
        FROM logs l
        JOIN services s ON s.id = l.service_id
        WHERE {" AND ".join(where)}
        GROUP BY 1
        ORDER BY 1
    """
    # The f-string above only joins fixed strings written in this file, never user input.
    rows = conn.execute(sql, {"hours": hours, "service": service, "bucket": bucket}).fetchall()
    return [{**row, "error_rate": row["errors"] / row["total"] if row["total"] else 0.0} for row in rows]


# TODO P3 (part 1): the slowest routes, by percentile latency
#
# WHAT: A percentile is the value below which a given share of requests fall.
#   p50 (the median): half of requests are faster than this.
#   p95: 95% are faster, so 1 in 20 requests is SLOWER than this.
#   p99: 1 in 100 is slower.
# WHY NOT THE AVERAGE: averages hide the slow tail. If 95 requests take 20 ms
#   and 5 take 4 s, the average (about 220 ms) describes nobody's experience.
#   Users notice the slow ones, and one page often makes many requests, so
#   most users eventually hit your p95 or p99. Latency alarms and SLOs use p95/p99.
# STEPS: write the SQL and run it like error_rate_buckets above.
#   SELECT s.name AS service, l.route, count(*) AS requests,
#          percentile_cont(0.50) WITHIN GROUP (ORDER BY l.latency_ms) AS p50_ms,
#          ... the same for 0.95 and 0.99 ...
#   FROM logs JOIN services, for the last %(hours)s hours, skipping rows where
#   route or latency_ms IS NULL.
#   GROUP BY s.name, l.route   ORDER BY p95_ms DESC   LIMIT %(limit)s
#   percentile_cont is an "ordered-set aggregate": it sorts each group's values
#   and interpolates between the two nearest when needed.
# CHECK: run the SQL in psql first, then the endpoint (P3 part 2).
#
# INTERVIEW Q: How would you compute p95 latency over billions of requests?
# A: Exact percentiles need every value sorted, which doesn't scale. Monitoring
#    systems use approximate sketches (t-digest, HDRHistogram, DDSketch) or
#    pre-bucketed histograms (Prometheus). Note: you can't average percentiles
#    across servers; you merge the histograms or sketches instead.


def slowest_routes(conn: Connection, *, hours: int, limit: int) -> list[dict]:
    # Your code goes here
    raise NotImplementedError("TODO P3: slowest_routes() not implemented")
