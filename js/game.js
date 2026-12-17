/**
 * Game Engine Module
 * Ties together all 5 DSA structures:
 * 1. ArrayBoard (2D Array)
 * 2. SnakeLinkedList (Doubly Linked List)
 * 3. DirectionQueue (FIFO Queue)
 * 4. Search (Linear / Binary empty-cell food search)
 * 5. Sort (Merge / Quick / Bubble leaderboard sorting)
 */
(function (global) {
  const SnakeDSA = (global.SnakeDSA = global.SnakeDSA || {});

  const DIRECTIONS = Object.freeze({
    UP: { name: "UP", dr: -1, dc: 0, opposite: "DOWN" },
    DOWN: { name: "DOWN", dr: 1, dc: 0, opposite: "UP" },
    LEFT: { name: "LEFT", dr: 0, dc: -1, opposite: "RIGHT" },
    RIGHT: { name: "RIGHT", dr: 0, dc: 1, opposite: "LEFT" },
  });

  const DIFFICULTY_CONFIG = Object.freeze({
    easy: { label: "Easy", baseMs: 210, minMs: 105, stepMs: 6 },
    normal: { label: "Normal", baseMs: 155, minMs: 80, stepMs: 7 },
    hard: { label: "Hard", baseMs: 110, minMs: 60, stepMs: 6 },
  });

  const STORAGE_KEY = "snake_dsa_leaderboard_v1";

  const DEFAULT_LEADERBOARD = [
    { player: "Aarav", score: 120, length: 15, difficulty: "Normal" },
    { player: "Maya", score: 90, length: 12, difficulty: "Hard" },
    { player: "Rohan", score: 60, length: 9, difficulty: "Normal" },
    { player: "Diya", score: 40, length: 7, difficulty: "Easy" },
  ];

  class SnakeGameEngine {
    constructor(rows = 16, cols = 16) {
      this.rows = rows;
      this.cols = cols;
      this.board = new SnakeDSA.ArrayBoard(rows, cols);
      this.snake = new SnakeDSA.SnakeLinkedList();
      this.moveQueue = new SnakeDSA.DirectionQueue(4);

      this.difficulty = "normal";
      this.searchAlgorithm = "linear";
      this.sortAlgorithm = "merge";

      this.status = "ready"; // 'ready' | 'playing' | 'paused' | 'gameover' | 'won'
      this.score = 0;
      this.food = null;
      this.currentDirection = "RIGHT";
      this.blockedReversals = 0;
      this.lastLinkedListAction = "Initialized 3 nodes";
      this.lastSearchResult = null;
      this.collisionReason = "";
      this.scoreSavedForRun = false;

      this.rawLeaderboard = this.loadLeaderboard();
      this.resetGame();
    }

    loadLeaderboard() {
      try {
        const raw = global.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length > 0) {
            return parsed;
          }
        }
      } catch (_) {
        // Fallback silently if storage is restricted
      }
      return DEFAULT_LEADERBOARD.map((entry) => Object.assign({}, entry));
    }

    saveLeaderboard() {
      try {
        global.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.rawLeaderboard));
      } catch (_) {
        // Ignore storage errors
      }
    }

    resetLeaderboard() {
      this.rawLeaderboard = DEFAULT_LEADERBOARD.map((entry) => Object.assign({}, entry));
      this.saveLeaderboard();
    }

    getSortedLeaderboard() {
      return SnakeDSA.Sort.sortLeaderboard(this.rawLeaderboard, this.sortAlgorithm);
    }

    getHighScore() {
      const { sorted } = this.getSortedLeaderboard();
      return sorted.length > 0 ? Math.max(sorted[0].score, this.score) : this.score;
    }

    resetGame() {
      this.board.reset();
      this.snake.clear();
      this.moveQueue.clear();

      const midRow = Math.floor(this.rows / 2);
      const startCol = Math.floor(this.cols / 2);

      // Build initial 3-node snake facing RIGHT: tail -> body -> head
      const initialCoords = [
        { row: midRow, col: startCol - 2 },
        { row: midRow, col: startCol - 1 },
        { row: midRow, col: startCol },
      ];

      initialCoords.forEach((pos) => {
        this.snake.insertHead(pos.row, pos.col);
      });

      this.currentDirection = "RIGHT";
      this.score = 0;
      this.status = "ready";
      this.blockedReversals = 0;
      this.collisionReason = "";
      this.scoreSavedForRun = false;
      this.lastLinkedListAction = "Initialized 3 nodes (Head -> Body -> Tail)";

      this.syncBoardFromSnake();
      this.spawnFood();
    }

    syncBoardFromSnake() {
      const CELL = SnakeDSA.CELL;
      this.board.reset();

      let current = this.snake.head;
      while (current) {
        const isHead = current === this.snake.head;
        this.board.set(
          current.row,
          current.col,
          isHead ? CELL.SNAKE_HEAD : CELL.SNAKE_BODY
        );
        current = current.next;
      }

      if (this.food) {
        this.board.set(this.food.row, this.food.col, CELL.FOOD);
      }
    }

    spawnFood() {
      const result = SnakeDSA.Search.findEmptyCellForFood(
        this.board,
        this.searchAlgorithm
      );
      this.lastSearchResult = result;
      if (result.cell) {
        this.food = result.cell;
        this.board.set(this.food.row, this.food.col, SnakeDSA.CELL.FOOD);
        return true;
      }
      this.food = null;
      return false;
    }

    enqueueDirection(dirName) {
      const dir = DIRECTIONS[dirName];
      if (!dir) return false;

      // Compare against the last planned direction in queue (or current direction)
      const plannedDirection = this.moveQueue.peekLast() || this.currentDirection;

      if (plannedDirection === dirName) {
        return false;
      }

      if (DIRECTIONS[plannedDirection].opposite === dirName) {
        this.blockedReversals += 1;
        return false;
      }

      return this.moveQueue.enqueue(dirName);
    }

    getTickIntervalMs() {
      const cfg = DIFFICULTY_CONFIG[this.difficulty] || DIFFICULTY_CONFIG.normal;
      const eatenCount = Math.floor(this.score / 10);
      return Math.max(cfg.minMs, cfg.baseMs - eatenCount * cfg.stepMs);
    }

    getSpeedMultiplier() {
      const cfg = DIFFICULTY_CONFIG[this.difficulty] || DIFFICULTY_CONFIG.normal;
      const ratio = cfg.baseMs / this.getTickIntervalMs();
      return ratio.toFixed(1) + "x";
    }

    step() {
      if (this.status !== "playing") return;

      // Pop next buffered move from FIFO Queue
      const nextQueued = this.moveQueue.dequeue();
      if (nextQueued) {
        this.currentDirection = nextQueued;
      }

      const delta = DIRECTIONS[this.currentDirection];
      const nextRow = this.snake.head.row + delta.dr;
      const nextCol = this.snake.head.col + delta.dc;

      // 1. Check wall collision using 2D Array bounds
      if (!this.board.inBounds(nextRow, nextCol)) {
        this.status = "gameover";
        this.collisionReason = `Wall collision at (${nextRow}, ${nextCol})`;
        return;
      }

      const willEat =
        this.food && nextRow === this.food.row && nextCol === this.food.col;

      // 2. Check self collision using 2D Array lookup
      // Note: Moving into the tail cell is safe when NOT eating, because the tail leaves it this tick.
      const tail = this.snake.tail;
      const movingIntoTail =
        !willEat && tail && tail.row === nextRow && tail.col === nextCol;

      if (!movingIntoTail && this.board.isOccupiedBySnake(nextRow, nextCol)) {
        this.status = "gameover";
        this.collisionReason = `Self-collision at (${nextRow}, ${nextCol})`;
        return;
      }

      // 3. Move Snake via Linked List operations
      this.snake.insertHead(nextRow, nextCol);

      if (willEat) {
        this.score += 10;
        this.lastLinkedListAction = `insertHead(${nextRow}, ${nextCol}) — kept tail (+1 grow)`;
        this.food = null;
        this.syncBoardFromSnake();

        const spawned = this.spawnFood();
        if (!spawned) {
          this.status = "won";
          this.collisionReason = "Board cleared! Maximum snake length reached!";
        }
      } else {
        const removed = this.snake.removeTail();
        this.lastLinkedListAction = `insertHead(${nextRow}, ${nextCol}) + removeTail(${removed.row}, ${removed.col})`;
        this.syncBoardFromSnake();
      }
    }

    addScoreToLeaderboard(playerName) {
      if (this.scoreSavedForRun) return false;
      const cleanName = (playerName || "Player").trim().slice(0, 16) || "Player";
      const diffLabel =
        (DIFFICULTY_CONFIG[this.difficulty] && DIFFICULTY_CONFIG[this.difficulty].label) ||
        "Normal";

      this.rawLeaderboard.push({
        player: cleanName,
        score: this.score,
        length: this.snake.length,
        difficulty: diffLabel,
      });
      this.saveLeaderboard();
      this.scoreSavedForRun = true;
      return true;
    }
  }

  SnakeDSA.DIRECTIONS = DIRECTIONS;
  SnakeDSA.DIFFICULTY_CONFIG = DIFFICULTY_CONFIG;
  SnakeDSA.SnakeGameEngine = SnakeGameEngine;
})(window);
