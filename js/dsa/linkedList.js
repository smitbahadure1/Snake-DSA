/**
 * Doubly Linked List Module
 * Represents the snake's body dynamically:
 * - insertHead(row, col) in O(1) when the snake moves forward
 * - removeTail() in O(1) when the snake moves without eating
 * - Skipping removeTail() grows the snake dynamically in O(1)
 */
(function (global) {
  const SnakeDSA = (global.SnakeDSA = global.SnakeDSA || {});

  class ListNode {
    /**
     * @param {number} row
     * @param {number} col
     */
    constructor(row, col) {
      this.row = row;
      this.col = col;
      this.next = null;
      this.prev = null;
    }
  }

  class SnakeLinkedList {
    constructor() {
      this.head = null;
      this.tail = null;
      this.length = 0;
    }

    clear() {
      this.head = null;
      this.tail = null;
      this.length = 0;
    }

    /**
     * Insert a new head segment in O(1) time.
     */
    insertHead(row, col) {
      const node = new ListNode(row, col);
      if (!this.head) {
        this.head = node;
        this.tail = node;
      } else {
        node.next = this.head;
        this.head.prev = node;
        this.head = node;
      }
      this.length += 1;
      return node;
    }

    /**
     * Remove and return the tail segment in O(1) time.
     */
    removeTail() {
      if (!this.tail) return null;
      const removed = this.tail;
      if (this.head === this.tail) {
        this.head = null;
        this.tail = null;
      } else {
        this.tail = removed.prev;
        this.tail.next = null;
        removed.prev = null;
      }
      this.length -= 1;
      return removed;
    }

    /**
     * Traverse the linked list from head to tail in O(n) for visualization.
     */
    toArray() {
      const segments = [];
      let current = this.head;
      while (current) {
        segments.push({ row: current.row, col: current.col });
        current = current.next;
      }
      return segments;
    }
  }

  SnakeDSA.ListNode = ListNode;
  SnakeDSA.SnakeLinkedList = SnakeLinkedList;
})(window);

