/**
 * UI & Live DSA Visualizer Controller
 * Renders the Canvas game board and updates all 5 DSA inspection panels on every move.
 */
(function (global) {
  const SnakeDSA = (global.SnakeDSA = global.SnakeDSA || {});

  document.addEventListener("DOMContentLoaded", () => {
    const engine = new SnakeDSA.SnakeGameEngine(16, 16);

    // DOM references
    const canvas = document.getElementById("gameCanvas");
    const ctx = canvas.getContext("2d");

    const scoreValue = document.getElementById("scoreValue");
    const highScoreValue = document.getElementById("highScoreValue");
    const lengthValue = document.getElementById("lengthValue");
    const levelValue = document.getElementById("levelValue");
    const gameStatusLine = document.getElementById("gameStatusLine");

    const playerNameInput = document.getElementById("playerNameInput");
    const difficultySelect = document.getElementById("difficultySelect");
    const startPauseBtn = document.getElementById("startPauseBtn");
    const restartBtn = document.getElementById("restartBtn");

    const boardOverlay = document.getElementById("boardOverlay");
    const overlayTag = document.getElementById("overlayTag");
    const overlayTitle = document.getElementById("overlayTitle");
    const overlayMessage = document.getElementById("overlayMessage");
    const overlaySummary = document.getElementById("overlaySummary");
    const finalScoreText = document.getElementById("finalScoreText");
    const finalLengthText = document.getElementById("finalLengthText");
    const collisionReasonText = document.getElementById("collisionReasonText");
    const overlayPrimaryBtn = document.getElementById("overlayPrimaryBtn");
    const saveScoreBtn = document.getElementById("saveScoreBtn");

    // DSA Inspector elements
    const headCoordText = document.getElementById("headCoordText");
    const foodCoordText = document.getElementById("foodCoordText");
    const occupiedCountText = document.getElementById("occupiedCountText");
    const matrixPreview = document.getElementById("matrixPreview");

    const llLengthText = document.getElementById("llLengthText");
    const llActionText = document.getElementById("llActionText");
    const linkedListView = document.getElementById("linkedListView");

    const queueSizeText = document.getElementById("queueSizeText");
    const lastMoveText = document.getElementById("lastMoveText");
    const blockedTurnText = document.getElementById("blockedTurnText");
    const queueView = document.getElementById("queueView");

    const searchAlgoSelect = document.getElementById("searchAlgoSelect");
    const searchSummaryText = document.getElementById("searchSummaryText");

    const sortAlgoSelect = document.getElementById("sortAlgoSelect");
    const sortStatsText = document.getElementById("sortStatsText");
    const leaderboardBody = document.getElementById("leaderboardBody");
    const clearLeaderboardBtn = document.getElementById("clearLeaderboardBtn");

    // Tabs & Modal
    const tabBtns = document.querySelectorAll(".tab-btn");
    const dsaCards = document.querySelectorAll(".dsa-block");
    const openGuideBtn = document.getElementById("openGuideBtn");
    const closeGuideBtn = document.getElementById("closeGuideBtn");
    const guideBackdrop = document.getElementById("guideBackdrop");
    const guideModal = document.getElementById("guideModal");

    let loopTimerId = null;

    // Build 16x16 matrix DOM cells once for fast updates
    const matrixCellElements = [];
    for (let r = 0; r < engine.rows; r++) {
      matrixCellElements[r] = [];
      for (let c = 0; c < engine.cols; c++) {
        const cellEl = document.createElement("div");
        cellEl.className = "matrix-cell";
        cellEl.textContent = "0";
        cellEl.title = `Row ${r}, Col ${c}`;
        matrixPreview.appendChild(cellEl);
        matrixCellElements[r][c] = cellEl;
      }
    }

    function stopLoop() {
      if (loopTimerId !== null) {
        clearTimeout(loopTimerId);
        loopTimerId = null;
      }
    }

    function scheduleTick() {
      stopLoop();
      if (engine.status !== "playing") return;

      loopTimerId = setTimeout(() => {
        engine.step();
        renderAll();
        if (engine.status === "playing") {
          scheduleTick();
        }
      }, engine.getTickIntervalMs());
    }

    function startGame() {
      if (engine.status === "gameover" || engine.status === "won") {
        engine.resetGame();
      }
      engine.status = "playing";
      renderAll();
      scheduleTick();
    }

    function togglePause() {
      if (engine.status === "playing") {
        engine.status = "paused";
        stopLoop();
        renderAll();
      } else if (engine.status === "paused" || engine.status === "ready") {
        startGame();
      } else if (engine.status === "gameover" || engine.status === "won") {
        engine.resetGame();
        startGame();
      }
    }

    function restartGame() {
      stopLoop();
      engine.resetGame();
      renderAll();
    }

    function handleDirectionInput(dirName) {
      if (engine.status === "ready") {
        // Start immediately on first valid key/button press
        engine.enqueueDirection(dirName);
        startGame();
        return;
      }

      if (engine.status === "playing") {
        engine.enqueueDirection(dirName);
        renderQueueInspector();
      }
    }

    // Canvas Rendering
    function drawCanvas() {
      const size = canvas.width;
      const cellSize = size / engine.cols;

      ctx.fillStyle = "#111613";
      ctx.fillRect(0, 0, size, size);

      // Subtle grid lines
      ctx.strokeStyle = "#1c241f";
      ctx.lineWidth = 1;
      for (let i = 1; i < engine.cols; i++) {
        const pos = i * cellSize;
        ctx.beginPath();
        ctx.moveTo(pos, 0);
        ctx.lineTo(pos, size);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(0, pos);
        ctx.lineTo(size, pos);
        ctx.stroke();
      }

      // Highlight Binary Search probes faintly if available
      if (
        engine.lastSearchResult &&
        engine.lastSearchResult.algorithm === "binary" &&
        Array.isArray(engine.lastSearchResult.probeHistory)
      ) {
        ctx.fillStyle = "rgba(56, 189, 248, 0.12)";
        engine.lastSearchResult.probeHistory.forEach((p) => {
          ctx.fillRect(p.col * cellSize + 2, p.row * cellSize + 2, cellSize - 4, cellSize - 4);
        });
      }

      // Draw Food
      if (engine.food) {
        const fx = engine.food.col * cellSize + cellSize / 2;
        const fy = engine.food.row * cellSize + cellSize / 2;
        const radius = cellSize * 0.36;

        ctx.fillStyle = "#ef4444";
        ctx.beginPath();
        ctx.arc(fx, fy, radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#fca5a5";
        ctx.beginPath();
        ctx.arc(fx - radius * 0.28, fy - radius * 0.28, radius * 0.26, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw Snake from Linked List traversal (tail to head so head draws on top)
      const segments = engine.snake.toArray();
      for (let i = segments.length - 1; i >= 0; i--) {
        const seg = segments[i];
        const x = seg.col * cellSize + 2;
        const y = seg.row * cellSize + 2;
        const w = cellSize - 4;
        const h = cellSize - 4;

        if (i === 0) {
          ctx.fillStyle = "#22c55e";
        } else {
          const fade = Math.max(0.5, 1 - (i / Math.max(segments.length, 4)) * 0.45);
          ctx.fillStyle = `rgba(22, 163, 74, ${fade.toFixed(2)})`;
        }

        ctx.beginPath();
        if (typeof ctx.roundRect === "function") {
          ctx.roundRect(x, y, w, h, 6);
        } else {
          ctx.rect(x, y, w, h);
        }
        ctx.fill();

        // Draw eyes on Head
        if (i === 0) {
          ctx.fillStyle = "#042419";
          const eyeR = 2.6;
          ctx.beginPath();
          ctx.arc(x + w * 0.32, y + h * 0.35, eyeR, 0, Math.PI * 2);
          ctx.arc(x + w * 0.68, y + h * 0.35, eyeR, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    function renderHudAndOverlay() {
      scoreValue.textContent = engine.score;
      highScoreValue.textContent = engine.getHighScore();
      lengthValue.textContent = engine.snake.length;
      levelValue.textContent = engine.getSpeedMultiplier();

      if (engine.status === "ready") {
        startPauseBtn.textContent = "Start Game";
        gameStatusLine.textContent = "Status: Ready — press Start or an arrow/WASD key";
        boardOverlay.classList.remove("hidden");
        overlayTag.textContent = "READY TO PLAY";
        overlayTitle.textContent = "Snake DSA Arena";
        overlayMessage.innerHTML =
          "Press <strong>Start Game</strong> or any arrow / WASD key to begin. Watch the DSA panel update on every move!";
        overlaySummary.classList.add("hidden");
        overlayPrimaryBtn.textContent = "Start Game";
        saveScoreBtn.classList.add("hidden");
      } else if (engine.status === "playing") {
        startPauseBtn.textContent = "Pause";
        gameStatusLine.textContent = `Status: Playing (${engine.getTickIntervalMs()} ms/step)`;
        boardOverlay.classList.add("hidden");
      } else if (engine.status === "paused") {
        startPauseBtn.textContent = "Resume";
        gameStatusLine.textContent = "Status: Paused";
        boardOverlay.classList.remove("hidden");
        overlayTag.textContent = "PAUSED";
        overlayTitle.textContent = "Game Paused";
        overlayMessage.textContent = "Press Space or Resume to continue playing.";
        overlaySummary.classList.add("hidden");
        overlayPrimaryBtn.textContent = "Resume Game";
        saveScoreBtn.classList.add("hidden");
      } else if (engine.status === "gameover" || engine.status === "won") {
        startPauseBtn.textContent = "Play Again";
        gameStatusLine.textContent =
          engine.status === "won"
            ? "Status: Victory — board completed!"
            : `Status: Game Over — ${engine.collisionReason}`;
        boardOverlay.classList.remove("hidden");
        overlayTag.textContent = engine.status === "won" ? "VICTORY" : "GAME OVER";
        overlayTitle.textContent = engine.status === "won" ? "You Won!" : "Collision Detected!";
        overlayMessage.textContent =
          "Save your score to test the Sorting Leaderboard, or play again.";
        overlaySummary.classList.remove("hidden");
        finalScoreText.textContent = engine.score;
        finalLengthText.textContent = engine.snake.length;
        collisionReasonText.textContent = engine.collisionReason;
        overlayPrimaryBtn.textContent = "Play Again";

        saveScoreBtn.classList.remove("hidden");
        saveScoreBtn.disabled = engine.scoreSavedForRun;
        saveScoreBtn.textContent = engine.scoreSavedForRun
          ? "Score Saved to Leaderboard"
          : "Save Score to Leaderboard";
      }
    }

    function renderArrayInspector() {
      const CELL = SnakeDSA.CELL;
      let occupied = 0;

      for (let r = 0; r < engine.rows; r++) {
        for (let c = 0; c < engine.cols; c++) {
          const val = engine.board.grid[r][c];
          const el = matrixCellElements[r][c];
          el.textContent = val;
          el.className = "matrix-cell";

          if (val === CELL.SNAKE_BODY) {
            el.classList.add("body");
            occupied += 1;
          } else if (val === CELL.SNAKE_HEAD) {
            el.classList.add("head");
            occupied += 1;
          } else if (val === CELL.FOOD) {
            el.classList.add("food");
          }
        }
      }

      const head = engine.snake.head;
      headCoordText.textContent = head ? `(${head.row}, ${head.col})` : "—";
      foodCoordText.textContent = engine.food
        ? `(${engine.food.row}, ${engine.food.col})`
        : "—";
      occupiedCountText.textContent = `${occupied} / ${engine.rows * engine.cols}`;
    }

    function renderLinkedListInspector() {
      llLengthText.textContent = engine.snake.length;
      llActionText.textContent = engine.lastLinkedListAction;

      const nodes = engine.snake.toArray();
      linkedListView.innerHTML = "";

      nodes.forEach((node, index) => {
        const badge = document.createElement("span");
        badge.className = "ll-node";
        if (index === 0) badge.classList.add("is-head");
        if (index === nodes.length - 1) badge.classList.add("is-tail");

        const prefix = index === 0 ? "HEAD " : index === nodes.length - 1 ? "TAIL " : "";
        badge.textContent = `${prefix}(${node.row},${node.col})`;
        linkedListView.appendChild(badge);

        const arrow = document.createElement("span");
        arrow.className = "ll-arrow";
        arrow.textContent = index < nodes.length - 1 ? "⇄" : "→";
        linkedListView.appendChild(arrow);
      });

      const nullTag = document.createElement("span");
      nullTag.className = "ll-null";
      nullTag.textContent = "NULL";
      linkedListView.appendChild(nullTag);
    }

    function renderQueueInspector() {
      const queued = engine.moveQueue.toArray();
      queueSizeText.textContent = `${queued.length} / ${engine.moveQueue.maxSize}`;
      lastMoveText.textContent = engine.currentDirection;
      blockedTurnText.textContent = engine.blockedReversals;

      queueView.innerHTML = "";
      const frontLabel = document.createElement("span");
      frontLabel.className = "queue-label";
      frontLabel.textContent = "Front →";
      queueView.appendChild(frontLabel);

      if (queued.length === 0) {
        const emptyMsg = document.createElement("span");
        emptyMsg.className = "queue-empty";
        emptyMsg.textContent = "Queue empty (using current direction)";
        queueView.appendChild(emptyMsg);
      } else {
        queued.forEach((dir) => {
          const slot = document.createElement("span");
          slot.className = "queue-slot";
          slot.textContent = dir;
          queueView.appendChild(slot);
        });
      }
    }

    function renderSearchInspector() {
      if (!engine.lastSearchResult) {
        searchSummaryText.textContent = "Waiting for food placement...";
        return;
      }
      searchSummaryText.textContent = engine.lastSearchResult.detail;
    }

    function renderLeaderboard() {
      const { sorted, stats } = engine.getSortedLeaderboard();
      const algoNames = {
        merge: "Merge Sort",
        quick: "Quick Sort",
        bubble: "Bubble Sort",
      };

      sortStatsText.textContent = `${algoNames[stats.algorithm]} • ${stats.comparisons} comparisons, ${stats.operations} ops`;

      leaderboardBody.innerHTML = "";
      sorted.slice(0, 8).forEach((entry, idx) => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td>${idx + 1}</td>
          <td>${escapeHtml(entry.player)}</td>
          <td><strong>${entry.score}</strong></td>
          <td>${entry.length || "—"}</td>
          <td>${escapeHtml(entry.difficulty || "Normal")}</td>
        `;
        leaderboardBody.appendChild(tr);
      });
    }

    function escapeHtml(str) {
      return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    }

    function renderAll() {
      drawCanvas();
      renderHudAndOverlay();
      renderArrayInspector();
      renderLinkedListInspector();
      renderQueueInspector();
      renderSearchInspector();
      renderLeaderboard();
    }

    // Event Listeners
    startPauseBtn.addEventListener("click", togglePause);
    overlayPrimaryBtn.addEventListener("click", togglePause);
    restartBtn.addEventListener("click", restartGame);

    saveScoreBtn.addEventListener("click", () => {
      if (engine.addScoreToLeaderboard(playerNameInput.value)) {
        renderAll();
      }
    });

    difficultySelect.addEventListener("change", (e) => {
      engine.difficulty = e.target.value;
      if (engine.status === "playing") {
        scheduleTick();
      }
      renderHudAndOverlay();
    });

    searchAlgoSelect.addEventListener("change", (e) => {
      engine.searchAlgorithm = e.target.value;
      renderSearchInspector();
    });

    sortAlgoSelect.addEventListener("change", (e) => {
      engine.sortAlgorithm = e.target.value;
      renderLeaderboard();
    });

    clearLeaderboardBtn.addEventListener("click", () => {
      engine.resetLeaderboard();
      renderAll();
    });

    // Keyboard controls
    document.addEventListener("keydown", (e) => {
      if (document.activeElement === playerNameInput) return;

      const keyMap = {
        ArrowUp: "UP",
        KeyW: "UP",
        ArrowDown: "DOWN",
        KeyS: "DOWN",
        ArrowLeft: "LEFT",
        KeyA: "LEFT",
        ArrowRight: "RIGHT",
        KeyD: "RIGHT",
      };

      if (keyMap[e.code]) {
        e.preventDefault();
        handleDirectionInput(keyMap[e.code]);
      } else if (e.code === "Space") {
        e.preventDefault();
        togglePause();
      } else if (e.code === "KeyR") {
        e.preventDefault();
        restartGame();
      }
    });

    // On-screen D-pad controls
    document.querySelectorAll(".dpad-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        handleDirectionInput(btn.dataset.dir);
      });
    });

    // DSA Inspector Tabs
    tabBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const tab = btn.dataset.tab;
        tabBtns.forEach((b) => {
          b.classList.toggle("active", b === btn);
          b.setAttribute("aria-selected", b === btn ? "true" : "false");
        });

        dsaCards.forEach((card) => {
          if (tab === "all") {
            card.classList.remove("hidden");
          } else {
            card.classList.toggle("hidden", card.dataset.section !== tab);
          }
        });
      });
    });

    // Viva / Presentation Guide Modal
    function openGuide() {
      guideModal.classList.remove("hidden");
    }
    function closeGuide() {
      guideModal.classList.add("hidden");
    }
    openGuideBtn.addEventListener("click", openGuide);
    closeGuideBtn.addEventListener("click", closeGuide);
    guideBackdrop.addEventListener("click", closeGuide);

    // Initial render
    renderAll();
  });
})(window);
