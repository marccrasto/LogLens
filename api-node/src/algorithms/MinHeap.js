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
    this.items.push(item);
    let itemIndex = this.size - 1;
    let parentIndex = Math.floor((itemIndex-1)/2);
    if (parentIndex < 0) {
      return;
    }
    let order = this.compare(this.items[itemIndex], this.items[parentIndex]);
    while (order < 0 && itemIndex !== 0) {
      const temp = this.items[parentIndex];
      this.items[parentIndex] = this.items[itemIndex];
      this.items[itemIndex] = temp;
      itemIndex = parentIndex;
      if (itemIndex === 0) {
        break;
      }
      else {
        parentIndex = Math.floor((itemIndex-1)/2);
      }
      order = this.compare(this.items[itemIndex], this.items[parentIndex]);
    }
  }

  pop() {
    if (this.size === 0) {
      return undefined;
    }
    const result = this.peek();
    const last = this.items.pop();
    if (this.size === 0) {
      return result;
    }
    this.items[0] = last;

    let i = 0;
    while (true) {
      const left = 2 * i + 1;
      const right = 2 * i + 2;
      let smallest = i;

      if (left < this.items.length && this.compare(this.items[left], this.items[smallest]) < 0) {
        smallest = left;
      }
      if (right < this.items.length && this.compare(this.items[right], this.items[smallest]) < 0) {
        smallest = right;
      }

      if (smallest === i) {
        break;
      }

      const temp = this.items[smallest];
      this.items[smallest] = this.items[i];
      this.items[i] = temp;
      i = smallest;
    }
    return result;
  }
}

module.exports = { MinHeap };
