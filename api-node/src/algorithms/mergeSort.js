// TODO A1: Merge sort
//
// WHAT: A divide-and-conquer sort. Split the array in half, sort each half
//   (recursively), then merge the two sorted halves into one sorted array.
// WHY HERE: Services send logs in batches, and a batch often arrives out of
//   order (retries, buffering, clocks that differ slightly). Before a batch
//   joins the in-memory timeline (src/store/recentLogs.js), it must be sorted
//   by time.
// WHY MERGE SORT: It's O(n log n) in every case, and it's STABLE: two logs with
//   the same timestamp keep their original order. Logs share a millisecond often.
// WHEN: You need a guaranteed O(n log n) sort, a stable sort, or you're sorting
//   linked lists or data too big for memory (external merge sort).
// NOT WHEN: In production JS, Array.prototype.sort is stable (since ES2019) and
//   faster. For tiny arrays, insertion sort wins. It also needs O(n) extra memory.
//
// CONTRACT
//   mergeSort(items, compare) -> a NEW sorted array (never change `items`)
//   merge(left, right, compare) -> a NEW array with both sorted inputs combined
//   compare(a, b) works like Array.prototype.sort: negative means a comes first.
//
// STEPS: merge(left, right, compare)
//   1. Keep one index into each array, starting at 0, and an empty output array.
//   2. While BOTH arrays still have items, compare the current item of each
//      side and push the one that comes first. On a tie (compare returns 0),
//      take from LEFT. That one rule is what makes the sort stable.
//   3. One side is now empty. Push everything that's left on the other side.
//
// STEPS: mergeSort(items, compare)
//   1. Base case: 0 or 1 items is already sorted. Return a copy.
//   2. Find the middle index and split into a left half and a right half.
//   3. Sort each half by calling mergeSort on it.
//   4. Return the merge of the two sorted halves.
//
// CHECK: node scripts/check-algorithms.js mergeSort
//
// INTERVIEW Q: What's the time and space complexity of merge sort?
// A: O(n log n) time in the best, average and worst case: the array is halved
//    log n times, and each level of merging does O(n) work. O(n) extra space
//    for the merged arrays (plus O(log n) for the recursion).
//
// INTERVIEW Q: Merge sort vs quicksort?
// A: Quicksort is usually faster in practice (sorts in place, cache friendly),
//    but it's O(n^2) in the worst case (bad pivots) and isn't stable. Merge sort
//    is always O(n log n) and stable, but needs O(n) extra memory.
//
// INTERVIEW Q: What does "stable" mean, and when does it matter?
// A: Items that compare as equal keep their original relative order. It matters
//    when you sort by one key and then another: sort logs by service, then
//    stable-sort by time, and logs from the same instant stay grouped by service.
//
// INTERVIEW Q: What sort does JavaScript's Array.prototype.sort use?
// A: V8 uses TimSort (a merge sort / insertion sort hybrid): stable, O(n log n),
//    and very fast on data that's already partly sorted. Gotcha: with no compare
//    function it sorts as STRINGS, so [10, 9, 1].sort() gives [1, 10, 9].

function merge(left, right, compare) {
  // Your code goes here
  throw new Error('TODO A1: merge() not implemented');
}

function mergeSort(items, compare) {
  // Your code goes here
  throw new Error('TODO A1: mergeSort() not implemented');
}

module.exports = { mergeSort, merge };
