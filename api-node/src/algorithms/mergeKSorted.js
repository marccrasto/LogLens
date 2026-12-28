const { MinHeap } = require('./MinHeap');

function mergeKSorted(lists, compare, limit = Infinity) {
  const heap = new MinHeap((a,b) => compare(a.item, b.item) || a.listIndex - b.listIndex);
  const result = [];
  for (let i = 0; i < lists.length; i++) {
    if (lists[i].length > 0) {
      heap.push({ item: lists[i][0], listIndex: i, itemIndex: 0 });
    }
  }
  while (heap.size !== 0 && result.length < limit) {
    const popped = heap.pop();
    const list = lists[popped.listIndex];
    const next = popped.itemIndex + 1;
    if (next < list.length) {
      heap.push({ item: list[next], listIndex: popped.listIndex, itemIndex: next });
    }
    result.push(popped.item);
  }
  return result;
}

module.exports = { mergeKSorted };
