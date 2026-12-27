function merge(left, right, compare) {
  let leftIndex = 0;
  let rightIndex = 0;
  const result = [];

  while (leftIndex < left.length && rightIndex < right.length) {
    const order = compare(left[leftIndex], right[rightIndex]);
    if (order < 0) {
      result.push(left[leftIndex]);
      leftIndex += 1;
    }
    else if (order > 0) {
      result.push(right[rightIndex]);
      rightIndex += 1;
    }
    else {
      result.push(left[leftIndex]);
      leftIndex += 1;
    }
  }

  
  while (rightIndex < right.length) {
    result.push(right[rightIndex]);
    rightIndex += 1;
  }
  while (leftIndex < left.length) {
    result.push(left[leftIndex]);
    leftIndex += 1;
  }
  return result;
}

function mergeSort(items, compare) {
  if(items.length <= 1) {
    return items.slice();
  }

  const mid = Math.floor(items.length/2);
  const left = items.slice(0, mid);
  const right = items.slice(mid);

  const sortedLeft = mergeSort(left, compare);
  const sortedRight = mergeSort(right, compare);
  return merge(sortedLeft, sortedRight, compare);
}

module.exports = { mergeSort, merge };
