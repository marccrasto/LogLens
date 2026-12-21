// TODO A2: Min-heap (priority queue)
//
// WHAT: A binary tree where every parent is <= its children, so the smallest
//   item is always at the top. It's stored in a plain array, not with nodes:
//     parent of i      -> Math.floor((i - 1) / 2)
//     children of i    -> 2 * i + 1 and 2 * i + 2
//   push and pop are O(log n), peek is O(1).
// WHY HERE: Two other algorithms use it:
//   - mergeKSorted (A3): "which service has the next-oldest log?"
//   - topK (A6): "keep only the K slowest requests seen so far"
// WHEN: You repeatedly need the smallest (or largest) item while items keep
//   being added: schedulers, Dijkstra's shortest path, top-K, merging streams.
// NOT WHEN: You need to search for an arbitrary item (O(n) in a heap), or you
//   need everything in sorted order once (just sort it).
//
// CONTRACT
//   new MinHeap(compare)  compare works like Array.prototype.sort
//   heap.size             number of items (already written)
//   heap.peek()           smallest item, or undefined (already written)
//   heap.push(item)       add an item
//   heap.pop()            remove and return the smallest item, or undefined
//
// STEPS: push(item)
//   1. Add the item to the end of the array.
//   2. "Sift up": while the item is smaller than its parent, swap them and move
//      up to the parent's index. Stop at the root (index 0).
//
// STEPS: pop()
//   1. If empty, return undefined.
//   2. Save the root (index 0); it's the answer.
//   3. Remove the LAST item. If anything is left, put that last item at the
//      root and "sift down": swap it with its SMALLER child while that child
//      is smaller than it. Stop when it has no smaller child.
//   4. Return the saved root.
//   Why move the last item to the root? Removing the last item from an array is
//   O(1) and keeps the tree complete (no gaps), which is what makes the index
//   maths above work.
//
// CHECK: node scripts/check-algorithms.js minHeap
//
// INTERVIEW Q: Why store a heap in an array instead of tree nodes?
// A: A heap is always a complete binary tree (filled left to right), so the
//    index formulas find parents and children with no pointers. That saves
//    memory and is cache friendly.
//
// INTERVIEW Q: How long does it take to build a heap from n items?
// A: Pushing them one by one is O(n log n). "Heapify" (sift down from the last
//    parent back to the root) is O(n), because most nodes are near the bottom
//    and only move a little.
//
// INTERVIEW Q: Heap vs sorted array vs binary search tree for a priority queue?
// A: Sorted array: O(1) to get the min, but O(n) to insert. Heap: O(log n)
//    insert and remove-min, O(1) peek, simple and compact. A balanced BST also
//    gives O(log n) and keeps everything ordered, but has more overhead.
//
// INTERVIEW Q: How do you make a max-heap?
// A: Use the same class with the comparison reversed: new MinHeap((a, b) => b - a).

class MinHeap {
  constructor(compare) {
    this.compare = compare;
    this.items = [];
  }

  get size() {
    return this.items.length;
  }

  peek() {
    return this.items[0];
  }

  push(item) {
    // Your code goes here
    throw new Error('TODO A2: MinHeap.push() not implemented');
  }

  pop() {
    // Your code goes here
    throw new Error('TODO A2: MinHeap.pop() not implemented');
  }

  // Optional helpers: write siftUp(index) and siftDown(index) here if it makes
  // push() and pop() easier to read.
}

module.exports = { MinHeap };
