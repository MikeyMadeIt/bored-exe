# 2048 and Reflex

## 2048

`js/games/2048-engine.js` keeps a 4×4 board, compacts each row or column, merges each pair at most once per move, adds the merge value to the score, and spawns a 2 or 4 in a free cell. It detects the 2048 tile and the no-moves state. After reaching 2048, the player can keep going or start a new board.

Arrow keys and WASD work from the board; swipe and on-screen direction buttons work on touch screens. New Game resets the board without reloading. The best score is stored as `best2048` in the shared localStorage record.

## Reflex

`js/games/reflex.js` runs five reaction rounds. Each round waits a random 1.4–3.8 seconds before the signal. A tap before the signal is an early start and does not count. A valid click or tap records the elapsed milliseconds. The page shows the saved fastest time, average across valid attempts, current round, and the five-round result.

Leaving the tab during a pending signal cancels that round so time away does not affect the result. The fastest time and cumulative total/count for the average are stored as `reflexBest`, `reflexTotal`, and `reflexCount` in the shared localStorage record. Start over clears the current five-round set; clearing site data clears saved records.
