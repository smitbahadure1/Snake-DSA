/**
 * Sorting Algorithms Module
 * Sorts leaderboard score entries in descending order (highest score first).
 * Supports Merge Sort, Quick Sort, and Bubble Sort with live telemetry.
 */
(function (global) {
  const SnakeDSA = (global.SnakeDSA = global.SnakeDSA || {});

  function compareEntriesDesc(a, b) {
    if (b.score !== a.score) return b.score - a.score;
    return (b.length || 0) - (a.length || 0);
  }

  function mergeSortDesc(entries) {
    const stats = { comparisons: 0, operations: 0, algorithm: "merge" };

    function merge(left, right) {
      const merged = [];
      let i = 0;
      let j = 0;

      while (i < left.length && j < right.length) {
        stats.comparisons += 1;
        stats.operations += 1;
        if (compareEntriesDesc(left[i], right[j]) <= 0) {
          merged.push(left[i]);
          i += 1;
        } else {
          merged.push(right[j]);
          j += 1;
        }
      }

      while (i < left.length) {
        merged.push(left[i]);
        i += 1;
        stats.operations += 1;
      }

      while (j < right.length) {
        merged.push(right[j]);
        j += 1;
        stats.operations += 1;
      }

      return merged;
    }

    function divide(arr) {
      if (arr.length <= 1) return arr.slice();
      const mid = Math.floor(arr.length / 2);
      const left = divide(arr.slice(0, mid));
      const right = divide(arr.slice(mid));
      return merge(left, right);
    }

    return { sorted: divide(entries), stats };
  }

  function quickSortDesc(entries) {
    const arr = entries.slice();
    const stats = { comparisons: 0, operations: 0, algorithm: "quick" };

    function partition(low, high) {
      const pivot = arr[high];
      let i = low - 1;
      for (let j = low; j < high; j++) {
        stats.comparisons += 1;
        if (compareEntriesDesc(arr[j], pivot) <= 0) {
          i += 1;
          const tmp = arr[i];
          arr[i] = arr[j];
          arr[j] = tmp;
          stats.operations += 1;
        }
      }
      const tmp = arr[i + 1];
      arr[i + 1] = arr[high];
      arr[high] = tmp;
      stats.operations += 1;
      return i + 1;
    }

    function sort(low, high) {
      if (low < high) {
        const pivotIdx = partition(low, high);
        sort(low, pivotIdx - 1);
        sort(pivotIdx + 1, high);
      }
    }

    sort(0, arr.length - 1);
    return { sorted: arr, stats };
  }

  function bubbleSortDesc(entries) {
    const arr = entries.slice();
    const stats = { comparisons: 0, operations: 0, algorithm: "bubble" };

    for (let i = 0; i < arr.length - 1; i++) {
      let swapped = false;
      for (let j = 0; j < arr.length - 1 - i; j++) {
        stats.comparisons += 1;
        if (compareEntriesDesc(arr[j], arr[j + 1]) > 0) {
          const tmp = arr[j];
          arr[j] = arr[j + 1];
          arr[j + 1] = tmp;
          stats.operations += 1;
          swapped = true;
        }
      }
      if (!swapped) break;
    }

    return { sorted: arr, stats };
  }

  function sortLeaderboard(entries, algorithm = "merge") {
    switch (algorithm) {
      case "quick":
        return quickSortDesc(entries);
      case "bubble":
        return bubbleSortDesc(entries);
      case "merge":
      default:
        return mergeSortDesc(entries);
    }
  }

  SnakeDSA.Sort = {
    mergeSortDesc,
    quickSortDesc,
    bubbleSortDesc,
    sortLeaderboard,
  };
})(window);

