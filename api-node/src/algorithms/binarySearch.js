// TODO A4: Binary search (lower bound)
//
// WHAT: Search a SORTED array by checking the middle item and throwing away the
//   half that can't contain the answer. Each step halves what's left, so
//   100,000 items take about 17 checks instead of up to 100,000.
// WHY HERE: "Show the timeline starting at 14:05." Each service's recent logs
//   are sorted by time, so you can jump straight to 14:05 instead of scanning.
// WHEN: The data is sorted and you search it many times. Also any "find the
//   first X where a condition becomes true" problem (see the last question).
// NOT WHEN: The data is unsorted (sorting first costs O(n log n)), it's tiny,
//   or it lives in a database (the database's B-tree index does this for you,
//   which is basically binary search on disk).
//
// CONTRACT
//   lowerBound(sorted, target, key = (x) => x) -> index
//     The FIRST index whose key(item) >= target. If every key is smaller,
//     return sorted.length (meaning "past the end").
//     Example: lowerBound([1, 3, 3, 5], 3) === 1, lowerBound([1, 3, 3, 5], 4) === 3
//   binarySearch(sorted, target, key = (x) => x) -> index of an item whose key
//     equals target, or -1. Build it on top of lowerBound (2-3 lines).
//
// STEPS: lowerBound
//   1. Track a range [lo, hi) that must contain the answer. Start with
//      lo = 0 and hi = sorted.length (hi is EXCLUSIVE, and "past the end" is a
//      valid answer).
//   2. While lo < hi:
//      - mid is halfway between lo and hi (round down).
//      - If key(sorted[mid]) < target, the answer is to the RIGHT of mid, so
//        move lo to just after mid.
//      - Otherwise mid MIGHT be the answer, so move hi to mid (keep mid in range).
//   3. When lo === hi, the range is one position: that's the answer.
//   Write down why the loop always ends (the range shrinks every time).
//
// CHECK: node scripts/check-algorithms.js binarySearch
//
// INTERVIEW Q: What's the complexity? What does it require?
// A: O(log n) time, O(1) space (iterative). The data must be sorted by the same
//    key you search on, and you need random access (arrays, not linked lists).
//
// INTERVIEW Q: Why lowerBound instead of "return the index or -1"?
// A: Real questions are usually "where does X start?" or "where would X go?".
//    lowerBound answers both, handles duplicates (it gives the FIRST match), and
//    exact-match search is easy to build on it. upperBound (first key > target)
//    is the same with <= instead of <; upperBound - lowerBound counts the matches.
//
// INTERVIEW Q: Why write mid = lo + Math.floor((hi - lo) / 2) and not (lo + hi) / 2?
// A: In Java or C, lo + hi can overflow a 32-bit int on huge arrays. JS numbers
//    don't overflow there, but interviewers like to see that you know.
//
// INTERVIEW Q: What are the classic bugs?
// A: Infinite loops when lo or hi doesn't move (e.g. lo = mid instead of
//    mid + 1), off-by-one from mixing inclusive and exclusive bounds, and
//    forgetting the "not found" or "past the end" case. Pick one convention
//    ([lo, hi) here) and stick to it.
//
// INTERVIEW Q: Where else does binary search show up?
// A: "Binary search on the answer": find the smallest capacity, speed or time
//    that works (LeetCode 875 Koko Eating Bananas, 1011 Ship Packages), the
//    first bad version (git bisect works this way), and search in a rotated
//    sorted array.

function lowerBound(sorted, target, key = (x) => x) {
  // Your code goes here
  throw new Error('TODO A4: lowerBound() not implemented');
}

function binarySearch(sorted, target, key = (x) => x) {
  // Your code goes here
  throw new Error('TODO A4: binarySearch() not implemented');
}

module.exports = { lowerBound, binarySearch };
