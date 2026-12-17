/**
 * Searching Algorithms Module
 * Demonstrates searching over the 2D array board to locate empty cells for food placement.
 * Supports:
 * 1. Linear Scan Search: Traverses all rows/cols to collect every empty cell.
 * 2. Binary Search on Flattened Empty-Index Array: Picks a target cell index and
 *    uses Binary Search over sorted empty cell indices to locate it.
 */
(function (global) {
  const SnakeDSA = (global.SnakeDSA = global.SnakeDSA || {});

  function linearSearchEmptyCells(arrayBoard) {
    const emptyCells = [];
    let cellsVisited = 0;
    const EMPTY = SnakeDSA.CELL.EMPTY;

    for (let r = 0; r < arrayBoard.rows; r++) {
      for (let c = 0; c < arrayBoard.cols; c++) {
        cellsVisited += 1;
        if (arrayBoard.grid[r][c] === EMPTY) {
          emptyCells.push({ row: r, col: c });
        }
      }
    }

    return { emptyCells, cellsVisited };
  }

  function binarySearchIndex(sortedIndices, target) {
    let low = 0;
    let high = sortedIndices.length - 1;
    let comparisons = 0;
    const probeHistory = [];

    while (low <= high) {
      const mid = Math.floor((low + high) / 2);
      comparisons += 1;
      probeHistory.push(sortedIndices[mid]);

      if (sortedIndices[mid] === target) {
        return { foundIndex: mid, comparisons, probeHistory };
      } else if (sortedIndices[mid] < target) {
        low = mid + 1;
      } else {
        high = mid - 1;
      }
    }

    return { foundIndex: -1, comparisons, probeHistory };
  }

  function findEmptyCellForFood(arrayBoard, algorithm = "linear") {
    const { emptyCells, cellsVisited } = linearSearchEmptyCells(arrayBoard);
    if (emptyCells.length === 0) {
      return {
        cell: null,
        algorithm,
        emptyCount: 0,
        steps: cellsVisited,
        detail: "Board full — no empty cells available.",
      };
    }

    if (algorithm === "binary") {
      const cols = arrayBoard.cols;
      const sortedFlatIndices = emptyCells.map((cell) => cell.row * cols + cell.col);
      const chosenSlot = Math.floor(Math.random() * sortedFlatIndices.length);
      const targetFlatIndex = sortedFlatIndices[chosenSlot];

      const result = binarySearchIndex(sortedFlatIndices, targetFlatIndex);
      const matchedFlat = sortedFlatIndices[result.foundIndex];
      const cell = {
        row: Math.floor(matchedFlat / cols),
        col: matchedFlat % cols,
      };

      return {
        cell,
        algorithm: "binary",
        emptyCount: emptyCells.length,
        steps: result.comparisons,
        probeHistory: result.probeHistory.map((flat) => ({
          row: Math.floor(flat / cols),
          col: flat % cols,
        })),
        detail: `Binary Search located target index #${targetFlatIndex} in ${result.comparisons} comparison(s) among ${emptyCells.length} empty cells.`,
      };
    }

    const randomIdx = Math.floor(Math.random() * emptyCells.length);
    const cell = emptyCells[randomIdx];
    return {
      cell,
      algorithm: "linear",
      emptyCount: emptyCells.length,
      steps: cellsVisited,
      probeHistory: [],
      detail: `Linear Scan checked ${cellsVisited} cells, found ${emptyCells.length} empty slots, selected (${cell.row}, ${cell.col}).`,
    };
  }

  SnakeDSA.Search = {
    linearSearchEmptyCells,
    binarySearchIndex,
    findEmptyCellForFood,
  };
})(window);

