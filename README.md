# Snake Game Using DSA

An interactive web-based **Snake Game** built to demonstrate how core **Data Structures and Algorithms (DSA)** work together in a real-time application. Alongside the playable game, a live **DSA Inspector** visualizes every structure and algorithm updating on every move.

## Data Structures & Algorithms Used

| Concept | Role in the Game | Implementation |
| :--- | :--- | :--- |
| **2D Array (`16×16`)** | Represents the game grid (`0` Empty, `1` Body, `2` Head, `3` Food) for `O(1)` wall & collision detection | [js/dsa/arrayBoard.js](js/dsa/arrayBoard.js) |
| **Doubly Linked List** | Represents the snake's body (`HEAD` to `TAIL`) for `O(1)` movement (`insertHead` + `removeTail`) and dynamic growth | [js/dsa/linkedList.js](js/dsa/linkedList.js) |
| **Queue (FIFO)** | Buffers rapid player keystrokes in First-In, First-Out order and blocks illegal 180° self-reversals | [js/dsa/queue.js](js/dsa/queue.js) |
| **Searching Algorithms** | Finds valid empty cells on the 2D board before spawning food (**Linear Scan** & **Binary Search** toggle) | [js/dsa/search.js](js/dsa/search.js) |
| **Sorting Algorithms** | Ranks saved leaderboard scores in descending order (**Merge Sort**, **Quick Sort**, & **Bubble Sort** with live comparison counts) | [js/dsa/sort.js](js/dsa/sort.js) |

## Features
- **Live DSA Inspector:** Watch the 2D grid matrix, Linked List node chain, FIFO input queue, food search telemetry, and sorted leaderboard update in real time.
- **Playable Arcade Controls:** `Arrow Keys` / `W A S D` to steer, `Space` to pause/resume, `R` to reset, plus an on-screen D-pad.
- **Increasing Difficulty:** Selectable base pace (`Easy`, `Normal`, `Hard`) that progressively speeds up as your score increases.
- **Collision & Game Loop:** Wall collision, self-collision detection, score & snake length tracking, and `localStorage` leaderboard persistence.
- **Presentation Guide:** Built-in modal explaining each DSA concept in simple, non-technical language.

## Project Structure
```text
├── index.html
├── styles.css
├── README.md
└── js/
    ├── dsa/
    │   ├── arrayBoard.js
    │   ├── linkedList.js
    │   ├── queue.js
    │   ├── search.js
    │   └── sort.js
    ├── game.js
    └── ui.js
```

## How to Run
1. Download or clone this repository.
2. Open `index.html` in any modern web browser, or serve the folder locally:
   ```bash
   python -m http.server 8765
   ```
   Then visit `http://localhost:8765`.
