const { MinHeap } = require('./MinHeap');

// TODO A3: Merge K sorted lists (uses your MinHeap from A2)
//
// WHAT: Combine K lists, each already sorted, into one sorted list.
// WHY HERE: The timeline keeps one sorted list per service. To show one
//   combined timeline, you merge them. It's also how ingest adds a freshly
//   sorted batch to a service's existing list (K = 2).
// HOW: Every list's first item is a candidate for "next overall". Put those
//   candidates in a min-heap. Pop the smallest, add it to the output, and push
//   the NEXT item from the same list. Repeat until the heap is empty.
// WHEN: Combining sorted streams: log files from several servers, results from
//   database shards, the merge phase of an external sort, LSM-tree compaction.
// NOT WHEN: The lists aren't sorted, or K is 2 (the merge() from A1 is simpler,
//   though this still works).
//
// CONTRACT
//   mergeKSorted(lists, compare, limit = Infinity) -> a NEW sorted array
//   - lists is an array of arrays, each sorted by `compare`. Some may be empty.
//   - Stop once the output has `limit` items. The timeline only needs the first
//     100 or so, so there's no point merging everything.
//   - Don't change the input lists.
//
// STEPS
//   1. Create a MinHeap. The heap can't just hold items: when you pop one you
//      need to know which list it came from and where to continue. Store
//      entries like { item, listIndex, itemIndex }, and give the heap a
//      compare function that compares entry.item with your `compare`.
//      Tip: break ties by listIndex so equal items come out in list order.
//   2. Push the first item of every non-empty list.
//   3. While the heap isn't empty and the output is shorter than `limit`:
//      a. Pop the smallest entry and push its item to the output.
//      b. If that entry's list has another item (itemIndex + 1), push it.
//   4. Return the output.
//   Stuck? Do it for 2 lists first with merge() from A1, then generalise.
//
// CHECK: node scripts/check-algorithms.js mergeKSorted
//
// INTERVIEW Q: What's the complexity, with n total items and k lists?
// A: O(n log k) time. The heap never holds more than k entries, so each of the
//    n pushes and pops costs O(log k). O(k) extra space besides the output.
//
// INTERVIEW Q: Why not concatenate everything and sort?
// A: That's O(n log n) and ignores the fact that each list is already sorted.
//    With 8 services and 40,000 logs, log k = 3 vs log n = 15. It also can't
//    stop early after `limit` items, and can't work on streams.
//
// INTERVIEW Q: Other ways to merge k sorted lists?
// A: Merge them in pairs, like a tournament (1+2, 3+4, then the results): also
//    O(n log k), no heap needed. Merging them one at a time into a growing
//    result is O(n * k), which is the slow, naive version.
//
// INTERVIEW Q (LeetCode 23): "Merge k sorted linked lists".
// A: Same idea with linked-list nodes in the heap instead of indexes.

function mergeKSorted(lists, compare, limit = Infinity) {
  // Your code goes here
  throw new Error('TODO A3: mergeKSorted() not implemented');
}

module.exports = { mergeKSorted };
