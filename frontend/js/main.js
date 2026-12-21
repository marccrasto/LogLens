import { createLatestRequest, request } from './api.js';
import { debounce } from './debounce.js';
import { readFiltersFromUrl, writeFiltersToUrl } from './state.js';
import { renderDetail, renderLogRows, renderSummary, renderTimeline, setStatus } from './render.js';
import { drawErrorRate, renderLatencyTable } from './charts.js';

const els = {
  status: document.querySelector('#status'),
  form: document.querySelector('#filters'),
  search: document.querySelector('#search'),
  service: document.querySelector('#service'),
  level: document.querySelector('#level'),
  day: document.querySelector('#day'),
  rows: document.querySelector('#log-rows'),
  count: document.querySelector('#result-count'),
  loadMore: document.querySelector('#load-more'),
  summary: document.querySelector('#summary'),
  timeline: document.querySelector('#timeline'),
  errorChart: document.querySelector('#error-chart'),
  errorsScope: document.querySelector('#errors-scope'),
  latency: document.querySelector('#latency-table'),
  detail: document.querySelector('#detail'),
  detailBody: document.querySelector('#detail-body'),
  detailClose: document.querySelector('#detail-close'),
};

const state = {
  filters: readFiltersFromUrl(),
  cursor: null,
  seenIds: new Set(),
  shown: 0,
};

const searchLatest = createLatestRequest();

function showError(err) {
  const ref = err.requestId ? ` (request ${err.requestId})` : '';
  setStatus(els.status, `${err.message}${ref}`, { error: true });
}

// A new search starts again from the first page.
async function search() {
  state.cursor = null;
  state.seenIds.clear();
  state.shown = 0;
  writeFiltersToUrl(state.filters);
  await loadPage({ append: false });
}

// TODO F7: load a page of results, and "Load more"
//
// WHAT: Fetch one page of /api/logs for the current filters. On "Load more",
//   send the cursor from the previous page and add the rows to the end.
// STEPS
//   1. setStatus(els.status, 'Loading…')
//   2. try {
//        const data = await searchLatest('/api/logs', { params: {
//          ...state.filters, limit: 50, cursor: append ? state.cursor : undefined } })
//      } catch (err) {
//        if (err.name === 'AbortError') return;   // a newer search replaced this one (F3)
//        showError(err); return;
//      }
//   3. De-duplicate: keep only items whose id isn't in state.seenIds, and add the
//      new ids to the Set. (Offset pagination can repeat rows when new logs
//      arrive between pages; keyset (Q6) fixes the cause, and this guards the UI.)
//   4. renderLogRows(els.rows, freshItems, { append })   (F5)
//   5. state.cursor = data.next_cursor; els.loadMore.hidden = !state.cursor
//   6. state.shown += freshItems.length; els.count.textContent = `${state.shown} shown`
//      and setStatus(els.status, '') to clear "Loading…".
// CHECK: click "Load more" several times: rows keep appending, no duplicates,
//   and the button disappears on the last page.
//
// INTERVIEW Q: Infinite scroll vs a "Load more" button vs numbered pages?
// A: Numbered pages let users jump and share a page, but need OFFSET (slow when
//    deep, rows shift as data changes). Cursor-based "Load more" or infinite
//    scroll suits fast-changing feeds like logs. Infinite scroll needs an
//    IntersectionObserver and care for accessibility and the footer; a button
//    is simpler and keeps the user in control.
async function loadPage({ append }) {
  // Your code goes here
}

async function loadServices() {
  try {
    const { items } = await request('/api/services');
    for (const service of items) {
      const option = document.createElement('option');
      option.value = service.name;
      option.textContent = `${service.name} (${service.errors} errors, 24 h)`;
      els.service.append(option);
    }
    els.service.value = state.filters.service;
  } catch (err) {
    showError(err);
  }
}

async function refreshLive() {
  try {
    const from = new Date(Date.now() - 15 * 60_000).toISOString();
    const [timeline, summary] = await Promise.all([
      request('/api/timeline', { params: { from, limit: 60 } }),
      request('/api/timeline/summary', { params: { minutes: 5 } }),
    ]);
    renderTimeline(els.timeline, timeline.items);
    renderSummary(els.summary, summary);
  } catch (err) {
    showError(err);
  }
}

async function refreshAnalytics() {
  const service = state.filters.service || undefined;
  els.errorsScope.textContent = service ?? 'all services';
  // allSettled: if one analytics call fails (e.g. a TODO still returns 501), the other still renders.
  const [errorRate, latency] = await Promise.allSettled([
    request('/api/analytics/error-rate', { params: { service, hours: 24, bucket: 'hour' } }),
    request('/api/analytics/latency', { params: { hours: 24, limit: 6 } }),
  ]);
  if (errorRate.status === 'fulfilled') drawErrorRate(els.errorChart, errorRate.value.buckets);
  else els.errorChart.textContent = errorRate.reason.message;
  if (latency.status === 'fulfilled') renderLatencyTable(els.latency, latency.value.routes);
  else els.latency.textContent = latency.reason.message;
}

async function openDetail(id) {
  try {
    const log = await request(`/api/logs/${encodeURIComponent(id)}`);
    renderDetail(els.detailBody, log);
    els.detail.showModal();
  } catch (err) {
    showError(err);
  }
}

function setFilter(key, value) {
  state.filters = { ...state.filters, [key]: value };
  search();
  if (key === 'service') refreshAnalytics();
}

// --- wiring ---

els.search.value = state.filters.q;
els.level.value = state.filters.level;
els.day.value = state.filters.day;

els.search.addEventListener('input', debounce(() => setFilter('q', els.search.value.trim()), 300));
els.service.addEventListener('change', () => setFilter('service', els.service.value));
els.level.addEventListener('change', () => setFilter('level', els.level.value));
els.day.addEventListener('change', () => setFilter('day', els.day.value));
els.form.addEventListener('submit', (event) => event.preventDefault());
els.form.addEventListener('reset', () => {
  state.filters = { q: '', service: '', level: '', day: '' };
  search();
  refreshAnalytics();
});
els.loadMore.addEventListener('click', () => loadPage({ append: true }));
els.detailClose.addEventListener('click', () => els.detail.close());

// TODO F6: open the detail view with ONE click listener (event delegation)
//
// WHAT: Instead of adding a click listener to every row (50 more each time you
//   click "Load more"), add ONE listener to the <tbody>. Clicks on a row
//   "bubble up" to it, and event.target tells you what was actually clicked.
// STEPS
//   1. els.rows.addEventListener('click', (event) => { ... })
//   2. const row = event.target.closest('tr[data-id]')
//      closest() walks up from the clicked element (maybe the level badge
//      inside a cell) to the row. If it's null (e.g. the "no logs" row), return.
//   3. openDetail(row.dataset.id)
//   Bonus (accessibility): give each row tabIndex = 0 in F5 and handle the
//   'keydown' Enter key here too, so keyboard users can open the detail.
// CHECK: click any row, including on the level badge: the detail dialog opens
//   with the payload (stack traces on error rows).
//
// INTERVIEW Q: What is event delegation, and why use it?
// A: One listener on a parent handles events for all its children, using event
//    bubbling and event.target. Fewer listeners means less memory, and it
//    automatically works for rows added later. No re-attaching after each render.
// INTERVIEW Q: event.target vs event.currentTarget?
// A: target is the element actually clicked (possibly a deeply nested child).
//    currentTarget is the element the listener is attached to (the tbody here).
// INTERVIEW Q: Explain event bubbling and capturing.
// A: An event travels down from the document to the target (capture phase), then
//    back up from the target through its ancestors (bubble phase). Listeners run
//    in the bubble phase by default; pass { capture: true } for the capture
//    phase. event.stopPropagation() stops it travelling further.

// Your code goes here

search();
loadServices();
refreshLive();
refreshAnalytics();
setInterval(refreshLive, 5_000);
