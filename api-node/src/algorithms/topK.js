const { MinHeap } = require('./MinHeap');

function topK(items, k, compare) {
  const heap = new MinHeap(compare);
  const result = [];
  if (k === 0) {
    return result;
  } 
  for (const item of items) {
    if (heap.size < k) {
      heap.push(item);
    }
    else {
      if (compare(item, heap.peek()) > 0) {
        heap.pop();
        heap.push(item);
      }
    }
  }

  while (heap.size > 0) {
    //unshift has the same cost as shift. It adds to the front of the array, so every other item has to move up one place. That's O(k) per call and O(k²) overall. With k = 5 it doesn't matter, but for larger k, it's better to push to the end and reverse once. The heap pops smallest first, so reversing gives largest first. That's O(k) in total.
    // result.unshift(heap.pop());
    result.push(heap.pop());
  }
    // return result;
  return result.reverse();
}

module.exports = { topK };
