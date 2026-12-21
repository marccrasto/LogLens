// Quick self-checks for the algorithm TODOs (A1-A6), so you can see whether an
// algorithm works before writing the Jest tests in tests/algorithms.test.js.
//
// Usage:
//   node scripts/check-algorithms.js            run every check
//   node scripts/check-algorithms.js topK       run one check
const assert = require('node:assert/strict');
const path = require('node:path');

const load = (file) => require(path.join(__dirname, '..', 'src', 'algorithms', file));
const num = (a, b) => a - b;

const checks = {
  mergeSort() {
    const { mergeSort } = load('mergeSort');
    assert.deepEqual(mergeSort([], num), []);
    assert.deepEqual(mergeSort([7], num), [7]);
    assert.deepEqual(mergeSort([5, 2, 9, 1, 5, 6], num), [1, 2, 5, 5, 6, 9]);

    const input = [3, 1, 2];
    mergeSort(input, num);
    assert.deepEqual(input, [3, 1, 2], 'should not change the input array');

    const stable = mergeSort(
      [{ t: 1, id: 'a' }, { t: 0, id: 'b' }, { t: 1, id: 'c' }, { t: 0, id: 'd' }],
      (x, y) => x.t - y.t,
    );
    assert.deepEqual(stable.map((x) => x.id), ['b', 'd', 'a', 'c'], 'equal items should keep their order (stable)');

    const big = Array.from({ length: 10_000 }, () => Math.floor(Math.random() * 1000));
    assert.deepEqual(mergeSort(big, num), [...big].sort(num), 'should sort 10,000 random numbers');
  },

  minHeap() {
    const { MinHeap } = load('MinHeap');
    const heap = new MinHeap(num);
    assert.equal(heap.pop(), undefined, 'pop() on an empty heap returns undefined');
    for (const x of [5, 3, 8, 1, 9, 2, 2]) heap.push(x);
    assert.equal(heap.size, 7);
    assert.equal(heap.peek(), 1);
    const out = [];
    while (heap.size) out.push(heap.pop());
    assert.deepEqual(out, [1, 2, 2, 3, 5, 8, 9], 'popping everything should come out sorted');

    const maxHeap = new MinHeap((a, b) => b - a);
    for (const x of [4, 10, 7]) maxHeap.push(x);
    assert.equal(maxHeap.pop(), 10, 'a reversed compare should make a max-heap');
  },

  mergeKSorted() {
    const { mergeKSorted } = load('mergeKSorted');
    const lists = [[1, 4, 7], [2, 5, 8], [], [0, 3, 6, 9]];
    assert.deepEqual(mergeKSorted(lists, num), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    assert.deepEqual(mergeKSorted(lists, num, 3), [0, 1, 2], 'should stop at the limit');
    assert.deepEqual(mergeKSorted([], num), []);
    assert.deepEqual(mergeKSorted([[], []], num), []);
    assert.deepEqual(lists[0], [1, 4, 7], 'should not change the input lists');

    const a = [{ t: 1, id: 'a1' }, { t: 2, id: 'a2' }];
    const b = [{ t: 1, id: 'b1' }];
    const merged = mergeKSorted([a, b], (x, y) => x.t - y.t);
    assert.deepEqual(merged.map((x) => x.id), ['a1', 'b1', 'a2'], 'ties should come out in list order');
  },

  binarySearch() {
    const { lowerBound, binarySearch } = load('binarySearch');
    assert.equal(lowerBound([1, 3, 3, 5], 3), 1, 'first index of a duplicate');
    assert.equal(lowerBound([1, 3, 3, 5], 4), 3, 'where a missing value would go');
    assert.equal(lowerBound([1, 3, 3, 5], 0), 0);
    assert.equal(lowerBound([1, 3, 3, 5], 9), 4, 'past the end');
    assert.equal(lowerBound([], 1), 0);

    const logs = [{ ts: 100 }, { ts: 200 }, { ts: 300 }];
    assert.equal(lowerBound(logs, 150, (log) => log.ts), 1, 'should use the key function');

    assert.equal(binarySearch([1, 3, 5, 7], 5), 2);
    assert.equal(binarySearch([1, 3, 5, 7], 4), -1);
    assert.equal(binarySearch([1, 3, 5, 7], 8), -1);
    assert.equal(binarySearch([], 1), -1);

    const big = Array.from({ length: 100_001 }, (_, i) => i * 2);
    assert.equal(lowerBound(big, 123_457), 61_729);
  },

  slidingWindow() {
    const { SlidingWindowLog } = load('slidingWindow');
    const w = new SlidingWindowLog(1000);
    assert.equal(w.count(0), 0);
    assert.equal(w.retryAfterMs(0), 0, 'an empty window has nothing to wait for');
    w.hit(0);
    w.hit(500);
    w.hit(900);
    assert.equal(w.count(900), 3);
    assert.equal(w.retryAfterMs(900), 100);
    assert.equal(w.count(1000), 2, 'the hit at 0 leaves the window at 1000');
    assert.equal(w.count(1500), 1);
    assert.equal(w.count(1900), 0);

    const busy = new SlidingWindowLog(10);
    for (let t = 0; t < 50_000; t++) busy.hit(t);
    assert.equal(busy.count(50_000), 9);
    assert.ok(busy.times.length < 25_000, 'old times should be cleaned up eventually');
  },

  countBy() {
    const { countBy } = load('countBy');
    const counts = countBy(['a', 'b', 'a', 'c', 'a'], (x) => x);
    assert.ok(counts instanceof Map, 'should return a Map');
    assert.deepEqual([...counts], [['a', 3], ['b', 1], ['c', 1]]);
    const levels = countBy([{ level: 'error' }, { level: 'info' }, { level: 'error' }], (l) => l.level);
    assert.equal(levels.get('error'), 2);
    assert.equal(countBy([], (x) => x).size, 0);
  },

  topK() {
    const { topK } = load('topK');
    assert.deepEqual(topK([5, 1, 9, 3, 7], 2, num), [9, 7]);
    assert.deepEqual(topK([5, 1, 9], 10, num), [9, 5, 1], 'fewer than k items returns them all');
    assert.deepEqual(topK([5, 1, 9], 0, num), []);
    assert.deepEqual(topK([], 3, num), []);
    const slow = topK(
      [{ ms: 20 }, { ms: 900 }, { ms: 15 }, { ms: 450 }],
      2,
      (a, b) => a.ms - b.ms,
    );
    assert.deepEqual(slow.map((x) => x.ms), [900, 450]);
  },
};

const only = process.argv[2];
const names = only ? [only] : Object.keys(checks);
let failed = 0;

for (const name of names) {
  if (!checks[name]) {
    console.log(`Unknown check "${name}". Options: ${Object.keys(checks).join(', ')}`);
    process.exit(1);
  }
  try {
    checks[name]();
    console.log(`PASS  ${name}`);
  } catch (err) {
    failed += 1;
    const todo = err.message.startsWith('TODO');
    console.log(`${todo ? 'TODO' : 'FAIL'}  ${name}: ${err.message}`);
  }
}

process.exit(failed ? 1 : 0);
