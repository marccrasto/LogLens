// TODO (yours, Jest): unit tests for the algorithms in src/algorithms/
//
// scripts/check-algorithms.js already has quick checks you can copy ideas from.
// Aim for one describe() per algorithm, and cover the edge cases interviewers
// probe for:
//   mergeSort     empty, one item, duplicates, already sorted, reversed,
//                 doesn't change the input, stable on ties
//   MinHeap       pop on empty, pops come out sorted, works as a max-heap
//   mergeKSorted  empty lists mixed in, all empty, limit, ties in list order
//   lowerBound    before the first, after the last, duplicates, empty array, key function
//   binarySearch  found, not found, empty
//   SlidingWindow the exact window boundary (now - t === windowMs), retryAfterMs
//   countBy       returns a Map, empty input
//   topK          k = 0, k > n, objects with a compare function
// Bonus: a property-style test. Compare mergeSort with [...arr].sort() on
// 100 random arrays.
