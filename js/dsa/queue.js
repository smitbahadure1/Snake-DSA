/**
 * FIFO Queue Module
 * Buffers player directional inputs using First-In, First-Out (FIFO) ordering.
 * Prevents skipped turns or accidental 180-degree self-collisions on rapid key presses.
 */
(function (global) {
  const SnakeDSA = (global.SnakeDSA = global.SnakeDSA || {});

  class DirectionQueue {
    /**
     * @param {number} maxSize
     */
    constructor(maxSize = 4) {
      this.items = [];
      this.headIndex = 0;
      this.maxSize = maxSize;
    }

    size() {
      return this.items.length - this.headIndex;
    }

    isEmpty() {
      return this.size() === 0;
    }

    enqueue(direction) {
      if (this.size() >= this.maxSize) {
        return false;
      }
      this.items.push(direction);
      return true;
    }

    dequeue() {
      if (this.isEmpty()) return null;
      const front = this.items[this.headIndex];
      this.headIndex += 1;

      if (this.headIndex > 16 && this.headIndex * 2 >= this.items.length) {
        this.items = this.items.slice(this.headIndex);
        this.headIndex = 0;
      }
      return front;
    }

    peek() {
      if (this.isEmpty()) return null;
      return this.items[this.headIndex];
    }

    peekLast() {
      if (this.isEmpty()) return null;
      return this.items[this.items.length - 1];
    }

    clear() {
      this.items = [];
      this.headIndex = 0;
    }

    toArray() {
      return this.items.slice(this.headIndex);
    }
  }

  SnakeDSA.DirectionQueue = DirectionQueue;
})(window);

