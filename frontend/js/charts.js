import { el } from './render.js';
import { formatMs, formatPercent } from './format.js';

const SVG = 'http://www.w3.org/2000/svg';

function svgEl(tag, attrs = {}) {
  const node = document.createElementNS(SVG, tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  return node;
}

// Bars for total requests per hour, with the error share drawn in red on top.
export function drawErrorRate(container, buckets) {
  if (!buckets.length) {
    container.replaceChildren(el('p', 'muted', 'No data for this period'));
    return;
  }
  const width = 340;
  const height = 140;
  const bottom = 18;
  const maxTotal = Math.max(...buckets.map((b) => b.total), 1);
  const barWidth = width / buckets.length;

  const svg = svgEl('svg', { viewBox: `0 0 ${width} ${height}`, role: 'img' });
  svg.append(svgEl('title'));
  svg.firstChild.textContent = 'Requests and errors per hour';

  buckets.forEach((b, i) => {
    const x = i * barWidth + 1;
    const w = Math.max(barWidth - 2, 1);
    const totalH = (b.total / maxTotal) * (height - bottom - 4);
    const errorH = (b.errors / maxTotal) * (height - bottom - 4);
    const bar = svgEl('rect', { class: 'bar-total', x, y: height - bottom - totalH, width: w, height: totalH, rx: 1 });
    const errorBar = svgEl('rect', { class: 'bar-error', x, y: height - bottom - errorH, width: w, height: errorH, rx: 1 });
    const tip = svgEl('title');
    tip.textContent = `${new Date(b.bucket).toLocaleString()}: ${b.errors} errors of ${b.total} (${formatPercent(b.error_rate)})`;
    bar.append(tip);
    svg.append(bar, errorBar);
  });

  const first = svgEl('text', { class: 'axis', x: 0, y: height - 4 });
  first.textContent = new Date(buckets[0].bucket).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const last = svgEl('text', { class: 'axis', x: width, y: height - 4, 'text-anchor': 'end' });
  last.textContent = new Date(buckets.at(-1).bucket).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  svg.append(first, last);

  container.replaceChildren(svg);
}

export function renderLatencyTable(container, routes) {
  if (!routes.length) {
    container.replaceChildren(el('p', 'muted', 'No data for this period'));
    return;
  }
  const list = el('ul', 'mini-list');
  for (const route of routes) {
    const li = el('li');
    li.append(
      el('span', 'mono', `${route.service} ${route.route}`),
      el('span', 'mono', `p95 ${formatMs(route.p95_ms)}`),
    );
    li.title = `p50 ${formatMs(route.p50_ms)}, p99 ${formatMs(route.p99_ms)}, ${route.requests} requests`;
    list.append(li);
  }
  container.replaceChildren(list);
}
