// TODO A6a: Counting with a hash map
//
// WHAT: Go through the items once and count how many have each key, using a
//   Map from key to count. O(n) time.
// WHY HERE: The timeline summary (src/store/recentLogs.js) shows "how many
//   info / warn / error logs in the last 5 minutes" and "errors per service".
// WHEN: Counting, grouping, de-duplicating, "have I seen this before?", and
//   turning O(n^2) "compare every pair" loops into O(n).
// NOT WHEN: The data is in a database. GROUP BY does this better there (that's
//   what the FastAPI analytics endpoints do on the full table).
//
// CONTRACT
//   countBy(items, keyFn) -> a Map from key to count
//   Example: countBy(['a', 'b', 'a'], (x) => x) gives Map { 'a' => 2, 'b' => 1 }
//
// STEPS
//   1. Create a new Map.
//   2. For each item: key = keyFn(item); set the count to (current count or 0) + 1.
//   3. Return the Map.
//
// CHECK: node scripts/check-algorithms.js countBy
//
// INTERVIEW Q: Two Sum (LeetCode 1): find two numbers that add up to a target.
// A: Walk the array once with a Map from value to index. For each number, check
//    whether target - number is already in the Map; if so, you have the pair.
//    Otherwise store the number. O(n) time, instead of O(n^2) checking every pair.
//
// INTERVIEW Q: Map vs a plain object {} as a hash map in JavaScript?
// A: Map takes keys of any type (objects, numbers stay numbers), keeps insertion
//    order, has .size, and has no inherited keys. With {}, keys become strings,
//    and keys like "constructor" or "__proto__" can collide with the prototype.
//    Map is also faster when you add and delete keys often.
//
// INTERVIEW Q: How does a hash map get O(1) lookups? When is it slower?
// A: A hash function turns the key into a bucket index, so you jump straight to
//    it. Collisions (two keys in one bucket) are handled by chaining or probing.
//    Average O(1); worst case O(n) if many keys collide, and resizing
//    occasionally costs O(n) (still O(1) on average).

function countBy(items, keyFn) {
  // Your code goes here
  throw new Error('TODO A6a: countBy() not implemented');
}

module.exports = { countBy };
