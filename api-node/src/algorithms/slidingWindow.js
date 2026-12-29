class SlidingWindowLog {
  constructor(windowMs) {
    this.windowMs = windowMs;
    this.times = [];
    this.head = 0;
  }

  hit(now) {
    this.times.push(now);
  }

  #evict(now) {
    while (this.head < this.times.length && now - this.times[this.head] >= this.windowMs) {
      this.head += 1; 
    }

    if (this.head > 1000 && this.head > this.times.length / 2) {
      this.times = this.times.slice(this.head);
      this.head = 0;
    }
  }

  count(now) {
    this.#evict(now);
    return this.times.length - this.head;
  }

  retryAfterMs(now) {
    this.#evict(now);
    if (this.count(now) === 0) {
      return 0;
    }
    return (this.times[this.head] + this.windowMs) - now;
  }
}

module.exports = { SlidingWindowLog };
