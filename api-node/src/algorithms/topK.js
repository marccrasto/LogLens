const { MinHeap } = require('./MinHeap');

// TODO A6b: Top K with a min-heap (uses your MinHeap from A2)
//
// WHAT: Find the K largest items without sorting everything. Keep a min-heap
//   of size K holding "the K largest so far". The smallest of those is at the
//   top, so it's easy to see whether a new item deserves a place.
// WHY HERE: The timeline summary shows the 5 slowest requests in the last
//   5 minutes, out of thousands.
// WHEN: K is much smaller than n, or the items arrive as a stream and you can't
//   keep them all (top 10 search queries today, most active users).
// NOT WHEN: K is close to n (just sort), or it's in a database
//   (ORDER BY ... LIMIT k, which Postgres does with this same heap trick).
//
// CONTRACT
//   topK(items, k, compare) -> the k LARGEST items by `compare`, largest first.
//   If there are fewer than k items, return them all (largest first).
//   k = 0 returns [].
//
// STEPS
//   1. Create a MinHeap with the same compare function.
//   2. For each item:
//      - If the heap holds fewer than k items, push it.
//      - Otherwise, if the item is larger than heap.peek() (the smallest of
//        the current top K), pop the smallest and push the item.
//   3. Pop everything out. That comes out smallest first, so reverse it.
//
// CHECK: node scripts/check-algorithms.js topK
//
// INTERVIEW Q: Why a MIN-heap to find the LARGEST items?
// A: The heap's job is to throw out the weakest candidate quickly. The weakest
//    of the top K is the smallest, so it should be on top. A max-heap of all n
//    items also works but uses O(n) memory.
//
// INTERVIEW Q: Complexity vs sorting?
// A: O(n log k) time and O(k) memory, vs O(n log n) time and O(n) memory to
//    sort and take the first k. With n = 1,000,000 and k = 5, log k is about 2.3
//    while log n is about 20. Quickselect is O(n) on average but is unordered,
//    needs all the data in memory, and is O(n^2) in the worst case.
//
// INTERVIEW Q (LeetCode 347): Top K frequent elements.
// A: Count with a hash map (A6a's countBy), then run topK over the
//    [value, count] entries, comparing by count. O(n log k).

function topK(items, k, compare) {
  // Your code goes here
  throw new Error('TODO A6b: topK() not implemented');
}

module.exports = { topK };
