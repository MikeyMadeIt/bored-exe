# Snake

Snake is the first playable Bored.exe game. It uses a 20 by 20 grid and a fixed 122ms step. Each fruit is worth 10 points. Food is chosen only from unoccupied cells; clearing the full board is a win. A wall or body collision ends the round.

## Controls

- Arrow keys or WASD steer. The snake cannot reverse into itself, and only one turn can be queued for each grid step.
- Space pauses or resumes while the board has keyboard focus.
- Use the four on-screen direction buttons on touch screens. A swipe on the board also steers.
- Pause stops the timer. Switching away from the tab pauses the game; resume it when you return.
- Restart resets the current round without reloading the page.

## Implementation

`js/games/snake-engine.js` owns state, valid direction queuing, movement, food placement, growth, scoring, and collision checks. `js/games/snake.js` renders the board, handles input and pause lifecycle, and saves the best score through `js/services/storage.js`. `js/pages/game.js` mounts it only for the Snake registry entry and destroys its interval and listeners on page hide.

The board is a 20 by 20 canvas with a fixed logical resolution and a device-pixel-ratio backing store. CSS keeps it square and scales it inside the available width. Colors come from the active theme’s Snake tokens. The SVG cover at `assets/games/snake.svg` is independent from the live board; `snake-emblem.svg` is used in the start and result overlay.

The best score uses the existing `bored-exe` localStorage record as `snakeBestScore`. Clear local data resets it.
