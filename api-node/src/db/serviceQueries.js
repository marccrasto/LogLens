const { pool } = require('./pool');

// Version 1: the N+1 problem, on purpose.
// 1 query for the services + 1 query PER service for its error count.
// 8 services = 9 round trips. 500 services = 501.
async function listServicesSlow({ hours = 24 } = {}) {
  const { rows: services } = await pool.query('SELECT * FROM services ORDER BY name');
  for (const service of services) {
    const { rows } = await pool.query(
      `SELECT count(*)::int AS errors
       FROM logs
       WHERE service_id = $1 AND level = 'error' AND created_at >= now() - $2 * interval '1 hour'`,
      [service.id, hours],
    );
    service.errors = rows[0].errors;
  }
  return services;
}

// TODO Q4: fix the N+1 query
//
// WHAT: "N+1" means 1 query to get a list, then N more queries, one per item.
//   Each query is a network round trip (around 1 ms locally, more on AWS), plus
//   parsing and planning on the database. It hides easily inside loops, and
//   ORMs cause it all the time with lazy loading: services.forEach(s => s.logs).
// WHY FIX IT: The time grows with the number of items, and it multiplies
//   database load. One query that does the work with a JOIN and GROUP BY is
//   almost always faster.
// STEPS
//   1. Write ONE query that returns id, name, team and errors for every service:
//      - FROM services s LEFT JOIN logs l ON ...
//      - Put the level and time conditions in the JOIN's ON clause, NOT in WHERE.
//        (A WHERE condition on l.* removes services with no matching logs,
//        quietly turning the LEFT JOIN into an INNER JOIN. That's a classic bug.)
//      - count(l.id)::int AS errors, not count(*): count(*) counts the one
//        row a LEFT JOIN produces for a service with no matches, giving 1, not 0.
//      - GROUP BY s.id, ORDER BY s.name.
//   2. List columns instead of SELECT * (Q5).
//   3. Switch the export below and compare: run Q4 in the lab file.
// BONUS: a partial index only covers rows matching a condition:
//   CREATE INDEX ... ON logs (service_id, created_at) WHERE level = 'error';
//   It's small (about 2% of the rows) and exactly matches this query. See Q2.
//
// INTERVIEW Q: What is the N+1 query problem, and how do you spot it?
// A: Loading a list with one query, then running another query per item. Spot
//    it by logging queries (or counting them in tests) and seeing many nearly
//    identical queries per request. Fix it with a JOIN, a WHERE id = ANY($1)
//    / IN (...) batch query, or the ORM's eager loading
//    (Prisma include, SQLAlchemy selectinload / joinedload).
// INTERVIEW Q: LEFT JOIN vs INNER JOIN?
// A: INNER JOIN keeps only rows with a match on both sides. LEFT JOIN keeps
//    every row from the left table, filling the right side's columns with NULL
//    when there's no match: "every service, even ones with zero errors".

async function listServicesFast({ hours = 24 } = {}) {
  // Your code goes here
  throw new Error('TODO Q4: listServicesFast() not implemented');
}

module.exports = {
  listServices: listServicesSlow, // TODO Q4: switch to listServicesFast when it works
  listServicesSlow,
  listServicesFast,
};
