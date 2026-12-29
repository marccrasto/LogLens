function countBy(items, keyFn) {
  const result = new Map();

  items.forEach((item) => {
    const key = keyFn(item);
    if (result.has(key)) {
      const currValue = result.get(key);
      result.set(key, currValue+1);
    }
    else {
      result.set(key, 1);
    }
  });

  return result;
}

module.exports = { countBy };
