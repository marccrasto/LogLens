// TODO A5: Sliding window log
//
// WHAT: Count how many events happened in the last `windowMs` milliseconds.
//   Keep the event times in order. As time moves forward, drop the ones that
//   have fallen out of the window from the front. The window "slides" along.
// WHY HERE: The rate limiter (src/middleware/rateLimiter.js, TODO M2) uses one
//   of these per client: "has this client made 20 requests in the last minute?"
// WHEN: Rolling counts over time (rate limits, "errors in the last 5 minutes"),
//   and as a general technique for arrays and strings (see the questions).
// NOT WHEN: You need one count per calendar minute (use simple buckets), or the
//   number of events per window is huge (store counts, not every timestamp).
//
// CONTRACT
//   const w = new SlidingWindowLog(windowMs)
//   w.hit(now)           record an event at time `now` (ms)
//   w.count(now)         events still inside the window at time `now`
//   w.retryAfterMs(now)  ms until the OLDEST event leaves the window (0 if empty)
//   An event at time t is inside the window while now - t < windowMs.
//   Example with windowMs = 1000 and hits at 0, 500, 900:
//     count(900) === 3, count(1000) === 2, retryAfterMs(900) === 100
//   You can assume `now` never goes backwards.
//
// STEPS
//   1. Store the times in an array, oldest first, plus a `head` index pointing at
//      the oldest time that's still inside the window. Everything before
//      `head` is expired.
//      Why not shift() the expired items off the front? shift() moves every
//      other item down one place, which is O(n). Moving `head` is O(1).
//   2. Write a helper evict(now): move `head` forward while the time at `head`
//      is outside the window.
//   3. Now and then, throw away the dead part of the array so it doesn't grow
//      forever: e.g. when head > 1000 and more than half the array is dead,
//      keep only the slice from head and reset head to 0.
//   4. hit(now): push the time. count(now): evict, then length - head.
//      retryAfterMs(now): evict, then use the oldest time still inside.
//
// CHECK: node scripts/check-algorithms.js slidingWindow
//
// INTERVIEW Q: What's the "sliding window" technique in general?
// A: Keep a window [left, right] over an array or string. Move right forward to
//    take in items and move left forward to drop them, so each item enters and
//    leaves once: O(n) instead of checking every subarray in O(n^2).
//    Classics: max sum of k consecutive items, longest substring without
//    repeating characters (LeetCode 3), minimum window substring (LeetCode 76).
//
// INTERVIEW Q: Longest substring without repeating characters, in one sentence?
// A: Move right along the string, remember each character's last index in a
//    Map, and when you see a repeat inside the window jump left to just after
//    its previous index; the answer is the largest right - left + 1 you see.
//
// INTERVIEW Q: What's the memory cost of a sliding window LOG for rate limiting?
// A: One timestamp per allowed request per client: O(max) per client. That's
//    fine for small limits; for big ones a "sliding window counter" (two fixed
//    buckets with a weighted average) or a token bucket is O(1). See M2.

class SlidingWindowLog {
  constructor(windowMs) {
    this.windowMs = windowMs;
    this.times = [];
    this.head = 0;
  }

  hit(now) {
    // Your code goes here
    throw new Error('TODO A5: SlidingWindowLog.hit() not implemented');
  }

  count(now) {
    // Your code goes here
    throw new Error('TODO A5: SlidingWindowLog.count() not implemented');
  }

  retryAfterMs(now) {
    // Your code goes here
    throw new Error('TODO A5: SlidingWindowLog.retryAfterMs() not implemented');
  }
}

module.exports = { SlidingWindowLog };
