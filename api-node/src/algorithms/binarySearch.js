function lowerBound(sorted, target, key = (x) => x) {
  let low = 0;
  let high = sorted.length;
  while (low < high) {
    const mid = Math.floor((low+high)/2);
    if (key(sorted[mid]) < target) {
      low = mid+1;
    }
    else {
      high = mid;
    }
  }
  return low;
}

function binarySearch(sorted, target, key = (x) => x) {
  const index = lowerBound(sorted, target, key);
  if (index < sorted.length && key(sorted[index]) === target)  {
    return index;
  }
  return -1;
}

module.exports = { lowerBound, binarySearch };
