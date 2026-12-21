const { pool } = require('./pool');

// Escapes LIKE wildcards so a search for "50%" matches the text "50%",
// instead of "50 followed by anything".
function escapeLike(text) {
  return text.replace(/[\\%_]/g, (char) => `\\${char}`);
}

// Version 1: it works, but it's slow on 1M+ rows, on purpose. You'll measure it
// in db/queries/explain-lab.sql (Q1), then write searchLogsFast below.
//
// Arguments: { service, level, q, day, cursor, limit }
//   cursor is whatever the previous page returned as `next` (decoded by the
//   route). The route never looks inside it, so you can change what it holds
//   (offset now, keyset later) without touching the route.
// Returns: { items, next } where next is null on the last page.
async function searchLogsSlow({ service, level, q, day, cursor, limit }) {
  const params = [];
  const where = [];
  const param = (value) => {
    params.push(value);
    return `$${params.length}`;
  };

  if (service) where.push(`s.name = ${param(service)}`);
  if (level) where.push(`l.level = ${param(level)}`);
  if (q) where.push(`l.message ILIKE ${param(`%${escapeLike(q)}%`)}`);
  if (day) where.push(`DATE(l.created_at) = ${param(day)}`); // Q3: not SARGable

  const offset = cursor?.offset ?? 0;
  const sql = `
    SELECT l.*, s.name AS service                -- Q5: SELECT * pulls the big payload column too
    FROM logs l
    JOIN services s ON s.id = l.service_id
    ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
    ORDER BY l.created_at DESC, l.id DESC
    LIMIT ${param(limit + 1)} OFFSET ${param(offset)}   -- Q6: OFFSET gets slower every page
  `;

  // Asking for one extra row tells us whether there's another page.
  const { rows } = await pool.query(sql, params);
  const hasMore = rows.length > limit;
  return {
    items: rows.slice(0, limit),
    next: hasMore ? { offset: offset + limit } : null,
  };
}

// TODO Q3 + Q5 + Q6: the fast version of searchLogs
//
// Do this AFTER Q1 and Q2 in db/queries/explain-lab.sql, so you have "before"
// numbers to compare against. Copy searchLogsSlow, then make three changes.
// Each one is explained in depth in the lab file and docs/query-optimisation.md.
//
// Q3 SARGable day filter
//   DATE(l.created_at) = $1 wraps the column in a function, so Postgres can't
//   use an index on created_at: it has to compute DATE() for every row first.
//   Rewrite it as a RANGE on the bare column:
//     l.created_at >= $1::date AND l.created_at < $1::date + 1
//   (date + integer adds days in Postgres.) Same rows, but now the index works.
//
// Q5 No SELECT *
//   List only the columns the table view needs:
//     l.id, s.name AS service, l.created_at, l.level, l.method, l.route,
//     l.path, l.status, l.latency_ms, l.request_id, l.message
//   payload (stack traces, often 1-2 KB) is only needed in the detail view,
//   which getLogById already handles.
//
// Q6 Keyset pagination instead of OFFSET
//   OFFSET 50000 makes Postgres read 50,000 rows and throw them away. Instead,
//   remember where the last page ended and ask for rows "after" it:
//     cursor = { created_at: lastRow.created_at.toISOString(), id: lastRow.id }
//     WHERE (l.created_at, l.id) < ($x, $y)     -- add when a cursor is given
//   With ORDER BY l.created_at DESC, l.id DESC, that's "older than the last row
//   I saw". The id breaks ties when two rows share a timestamp.
//   Remove OFFSET, keep LIMIT limit + 1, and build `next` from the last item
//   you return (not the extra row).
//
// CHECK
//   1. Switch the export at the bottom of this file to searchLogsFast.
//   2. curl "localhost:3000/api/logs?service=payments&limit=5" and follow
//      next_cursor a few pages. No duplicates, no gaps.
//   3. Re-run the lab queries with EXPLAIN ANALYZE and compare the timings.
//
// INTERVIEW Q: Why is OFFSET pagination slow, and what are its other problems?
// A: The database still produces and skips every row before the offset, so
//    page 1000 costs as much as reading 1000 pages. And if new rows are added
//    between page requests, everything shifts: you see duplicates or miss rows.
//    Keyset pagination seeks straight to "after the last row" using the index,
//    so every page costs the same, and new rows don't shift anything.
// INTERVIEW Q: What does keyset pagination give up?
// A: You can't jump to "page 37", only next (and previous, with the comparison
//    flipped). The sort order must be unique, hence the id tie-breaker, and you
//    need an index matching the sort order.

async function searchLogsFast({ service, level, q, day, cursor, limit }) {
  // Your code goes here
  throw new Error('TODO Q3/Q5/Q6: searchLogsFast() not implemented');
}

async function getLogById(id) {
  const { rows } = await pool.query(
    `SELECT l.id, s.name AS service, l.created_at, l.level, l.method, l.route, l.path,
            l.status, l.latency_ms, l.request_id, l.message, l.payload
     FROM logs l
     JOIN services s ON s.id = l.service_id
     WHERE l.id = $1`,
    [id],
  );
  return rows[0] ?? null;
}

// Inserts a whole batch in ONE query. unnest() turns arrays into rows, so 500
// logs are one round trip instead of 500. Logs for unknown services are skipped
// by the JOIN. Returns the inserted rows with their new ids.
async function insertLogs(logs) {
  const columns = {
    service: [], created_at: [], level: [], method: [], route: [], path: [],
    status: [], latency_ms: [], request_id: [], message: [], payload: [],
  };
  for (const log of logs) {
    for (const name of Object.keys(columns)) {
      const value = log[name] ?? null;
      columns[name].push(name === 'payload' && value !== null ? JSON.stringify(value) : value);
    }
  }

  const sql = `
    WITH input AS (
      SELECT *
      FROM unnest($1::text[], $2::timestamptz[], $3::text[], $4::text[], $5::text[], $6::text[],
                  $7::int[], $8::int[], $9::uuid[], $10::text[], $11::jsonb[])
        AS x(service, created_at, level, method, route, path, status, latency_ms, request_id, message, payload)
    ),
    inserted AS (
      INSERT INTO logs (service_id, created_at, level, method, route, path, status, latency_ms, request_id, message, payload)
      SELECT s.id, i.created_at, i.level, i.method, i.route, i.path, i.status, i.latency_ms, i.request_id, i.message, i.payload
      FROM input i
      JOIN services s ON s.name = i.service
      RETURNING id, service_id, created_at, level, method, route, path, status, latency_ms, request_id, message
    )
    SELECT ins.id, s.name AS service, ins.created_at, ins.level, ins.method, ins.route, ins.path,
           ins.status, ins.latency_ms, ins.request_id, ins.message
    FROM inserted ins
    JOIN services s ON s.id = ins.service_id
  `;
  const { rows } = await pool.query(sql, Object.values(columns));
  return rows;
}

// Used once at startup to fill the in-memory timeline.
async function recentLogs(limit) {
  const { rows } = await pool.query(
    `SELECT l.id, s.name AS service, l.created_at, l.level, l.method, l.route, l.path,
            l.status, l.latency_ms, l.request_id, l.message
     FROM logs l
     JOIN services s ON s.id = l.service_id
     ORDER BY l.created_at DESC
     LIMIT $1`,
    [limit],
  );
  return rows;
}

module.exports = {
  searchLogs: searchLogsSlow, // TODO Q6: switch to searchLogsFast when it works
  searchLogsSlow,
  searchLogsFast,
  getLogById,
  insertLogs,
  recentLogs,
};
