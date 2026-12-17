/**
 * 2D Array Board Module
 * Demonstrates how a 2D Array (matrix) represents the game grid,
 * enabling O(1) cell state lookups for collision detection and rendering.
 */
(function (global) {
  const SnakeDSA = (global.SnakeDSA = global.SnakeDSA || {});

  const CELL = Object.freeze({
    EMPTY: 0,
    SNAKE_BODY: 1,
    SNAKE_HEAD: 2,
    FOOD: 3,
  });

  class ArrayBoard {
    /**
     * @param {number} rows
     * @param {number} cols
     */
    constructor(rows = 16, cols = 16) {
      this.rows = rows;
      this.cols = cols;
      this.grid = this.createEmptyGrid();
    }

    createEmptyGrid() {
      const matrix = new Array(this.rows);
      for (let r = 0; r < this.rows; r++) {
        matrix[r] = new Array(this.cols).fill(CELL.EMPTY);
      }
      return matrix;
    }

    reset() {
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          this.grid[r][c] = CELL.EMPTY;
        }
      }
    }

    inBounds(row, col) {
      return row >= 0 && row < this.rows && col >= 0 && col < this.cols;
    }

    get(row, col) {
      if (!this.inBounds(row, col)) return null;
      return this.grid[row][col];
    }

    set(row, col, value) {
      if (!this.inBounds(row, col)) return false;
      this.grid[row][col] = value;
      return true;
    }

    isOccupiedBySnake(row, col) {
      const val = this.get(row, col);
      return val === CELL.SNAKE_BODY || val === CELL.SNAKE_HEAD;
    }

    cloneGrid() {
      return this.grid.map((row) => row.slice());
    }
  }

  SnakeDSA.CELL = CELL;
  SnakeDSA.ArrayBoard = ArrayBoard;
})(window);

