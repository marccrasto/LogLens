const { mergeSort } = require('../algorithms/mergeSort');
const { mergeKSorted } = require('../algorithms/mergeKSorted');
const { lowerBound } = require('../algorithms/binarySearch');
const { countBy } = require('../algorithms/countBy');
const { topK } = require('../algorithms/topK');

// Keeps the most recent logs for each service in memory, sorted oldest first.
// This is where your algorithms do their real jobs:
//   add()      -> mergeSort (A1) the incoming batch, mergeKSorted (A3) it in
//   timeline() -> lowerBound (A4) to the start time, mergeKSorted (A3) services
//   summary()  -> lowerBound (A4), countBy (A6a), topK (A6b)
//
// Why memory and not the database? The live timeline refreshes every few
// seconds for every viewer. Serving it from memory is microseconds and puts no
// load on Postgres. The trade-offs: it's lost on restart (warmed up again from
// the database in server.js), each API instance has its own copy, and it's
// capped per service so memory can't grow forever.

// Oldest first. Ties on time fall back to the database id, so the order never changes.
function byTime(a, b) {
  return a.ts - b.ts || a.seq - b.seq;
}

// Removes the internal sort fields before logs leave the API.
function toPublic({ ts, seq, ...log }) {
  return log;
}

class RecentLogStore {
  constructor({ capacityPerService = 5000 } = {}) {
    this.capacity = capacityPerService;
    this.byService = new Map(); // service name -> logs sorted oldest first
  }

  static toEntry(row) {
    return { ...row, ts: new Date(row.created_at).getTime(), seq: Number(row.id) };
  }

  // Rows can arrive in any order and from any mix of services.
  add(rows) {
    const batches = new Map();
    for (const row of rows) {
      const entry = RecentLogStore.toEntry(row);
      if (!batches.has(entry.service)) batches.set(entry.service, []);
      batches.get(entry.service).push(entry);
    }

    for (const [service, batch] of batches) {
      const sortedBatch = mergeSort(batch, byTime);
      const existing = this.byService.get(service) ?? [];
      const merged = mergeKSorted([existing, sortedBatch], byTime);
      this.byService.set(service, merged.length > this.capacity ? merged.slice(-this.capacity) : merged);
    }
  }

  size() {
    let total = 0;
    for (const list of this.byService.values()) total += list.length;
    return total;
  }

  // Logs at or after `from` (ms), across the chosen services, oldest first.
  timeline({ from, limit = 100, services } = {}) {
    const names = services?.length ? services : [...this.byService.keys()];
    const slices = [];
    for (const name of names) {
      const list = this.byService.get(name);
      if (!list) continue;
      const start = lowerBound(list, from, (log) => log.ts);
      // Each service can contribute at most `limit` logs, so only copy that many.
      if (start < list.length) slices.push(list.slice(start, start + limit));
    }
    return mergeKSorted(slices, byTime, limit).map(toPublic);
  }

  // Counts and slowest requests over the last `windowMs`.
  summary({ windowMs = 5 * 60_000, now = Date.now(), k = 5 } = {}) {
    const recent = [];
    for (const list of this.byService.values()) {
      const start = lowerBound(list, now - windowMs, (log) => log.ts);
      for (let i = start; i < list.length; i++) recent.push(list[i]);
    }

    const levels = countBy(recent, (log) => log.level);
    const errors = countBy(
      recent.filter((log) => log.level === 'error'),
      (log) => log.service,
    );
    const slowest = topK(recent, k, (a, b) => (a.latency_ms ?? 0) - (b.latency_ms ?? 0));

    return {
      window_ms: windowMs,
      total: recent.length,
      levels: Object.fromEntries(levels),
      errors_by_service: Object.fromEntries(errors),
      slowest: slowest.map(toPublic),
    };
  }
}

module.exports = { RecentLogStore, byTime };
