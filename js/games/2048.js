import { create2048State, move2048 } from "./2048-engine.js";
import { get2048BestScore, save2048BestScore } from "../services/storage.js";

const labels = {
  2: "tile-two",
  4: "tile-four",
  8: "tile-eight",
  16: "tile-sixteen",
  32: "tile-thirty-two",
  64: "tile-sixty-four",
  128: "tile-one-twenty-eight",
  256: "tile-two-fifty-six",
  512: "tile-five-twelve",
  1024: "tile-one-thousand",
  2048: "tile-two-thousand",
};
const keys = {
  ArrowLeft: "left",
  a: "left",
  A: "left",
  ArrowRight: "right",
  d: "right",
  D: "right",
  ArrowUp: "up",
  w: "up",
  W: "up",
  ArrowDown: "down",
  s: "down",
  S: "down",
};

export function init2048(container, options = {}) {
  container.innerHTML = `<div class="logic-game game-2048" data-2048 data-game="2048">
    <div class="logic-topline"><p class="logic-kicker">Puzzle / Slide and combine</p><div class="arcade-actions"><button class="button button-quiet" data-pause type="button">Pause</button><button class="button button-secondary" data-new-game type="button"><span data-lucide="rotate-ccw" aria-hidden="true"></span> New game</button></div></div>
    <div class="logic-scoreline"><div class="logic-score"><span>Score</span><strong data-score>0</strong></div><div class="logic-score"><span>Best</span><strong data-best>0</strong></div><p data-status role="status" aria-live="polite">Swipe or use arrow keys / WASD</p></div>
    <div class="tiles-board" role="grid" aria-label="2048 board" tabindex="0" data-board></div>
    <p class="logic-help">Swipe or press arrow keys / WASD to join matching tiles. Every move adds a tile.</p>
    <div class="logic-result" data-result hidden><div class="logic-result-card"><p class="eyebrow" data-result-kicker></p><h2 data-result-title></h2><p data-result-copy></p><button class="button button-primary" type="button" data-result-action>Keep going</button></div></div>
  </div>`;
  const boardNode = container.querySelector("[data-board]");
  const scoreNode = container.querySelector("[data-score]");
  const bestNode = container.querySelector("[data-best]");
  const statusNode = container.querySelector("[data-status]");
  const resultNode = container.querySelector("[data-result]");
  const resultTitle = container.querySelector("[data-result-title]");
  const resultCopy = container.querySelector("[data-result-copy]");
  const resultKicker = container.querySelector("[data-result-kicker]");
  const resultAction = container.querySelector("[data-result-action]");
  let state = create2048State(get2048BestScore(), options.random);
  let pointer = null;
  let destroyed = false;

  function render() {
    boardNode.innerHTML = state.board
      .flatMap((row, y) =>
        row.map((value, x) => {
          const valueText = value ? String(value) : "empty";
          const tileClass = value ? labels[value] || "tile-large" : "tile-empty";
          return `<div class="tile-cell ${tileClass}" role="gridcell" aria-label="Row ${y + 1}, column ${x + 1}: ${valueText}">${value || ""}</div>`;
        }),
      )
      .join("");
    scoreNode.textContent = String(state.score);
    bestNode.textContent = String(state.best);
    statusNode.textContent =
      state.status === "over"
        ? "No moves left"
        : state.status === "paused"
          ? "Paused"
        : state.status === "won"
          ? "2048 reached"
          : "Swipe or arrow keys / WASD";
    resultNode.hidden = state.status !== "won" && state.status !== "over" && state.status !== "paused";
    if (!resultNode.hidden) {
      resultKicker.textContent = state.status === "won" ? "2048 reached" : state.status === "paused" ? "Take a breath" : "Round complete";
      resultTitle.textContent = state.status === "won" ? "You made it." : state.status === "paused" ? "Paused." : "No moves left.";
      resultCopy.textContent = state.status === "paused" ? `Current score · ${state.score}` : `Final score · ${state.score}`;
      resultAction.textContent = state.status === "won" ? "Keep going" : state.status === "paused" ? "Resume" : "New game";
      resultAction.dataset.action = state.status === "won" ? "continue" : state.status === "paused" ? "resume" : "new";
    }
    container.querySelector("[data-pause]").textContent = state.status === "paused" ? "Resume" : "Pause";
    container.querySelector("[data-pause]").disabled = state.status === "won" || state.status === "over";
  }

  function newGame() {
    state = create2048State(get2048BestScore(), options.random);
    render();
    boardNode.focus({ preventScroll: true });
  }

  function move(direction) {
    if (destroyed) return;
    if (state.status === "paused") return;
    if (state.won && !state.keepPlaying) return;
    if (state.won && state.keepPlaying) state.status = "playing";
    const result = move2048(state, direction, options.random);
    if (!result.moved) return;
    state.best = save2048BestScore(state.best);
    render();
  }

  function onKeyDown(event) {
    if (event.target.closest?.("input, textarea, select, button, a")) return;
    if (event.code === "Space" && !event.repeat) {
      event.preventDefault();
      if (state.status === "playing") state.status = "paused";
      else if (state.status === "paused") state.status = "playing";
      render();
      return;
    }
    const direction = keys[event.key];
    if (!direction) return;
    event.preventDefault();
    move(direction);
  }

  function onPointerDown(event) {
    pointer = { x: event.clientX, y: event.clientY };
  }
  function onPointerCancel() {
    pointer = null;
  }
  function onPointerUp(event) {
    if (!pointer) return;
    const dx = event.clientX - pointer.x;
    const dy = event.clientY - pointer.y;
    pointer = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 22) return;
    move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up");
  }
  function onVisibility() {
    if (document.hidden && state.status === "playing") {
      state.status = "paused";
      render();
    }
  }
  function onClick(event) {
    if (event.target.closest("[data-new-game]")) newGame();
    if (event.target.closest("[data-pause]")) {
      if (state.status === "won" || state.status === "over") return;
      state.status = state.status === "paused" ? "playing" : "paused";
      render();
    }
    if (event.target.closest("[data-result-action]")) {
      if (resultAction.dataset.action === "continue") {
        state.keepPlaying = true;
        state.status = "playing";
        resultNode.hidden = true;
        statusNode.textContent = "Keep going";
      } else if (resultAction.dataset.action === "resume") {
        state.status = "playing";
        render();
      } else newGame();
    }
  }

  container.addEventListener("click", onClick);
  document.addEventListener("keydown", onKeyDown);
  boardNode.addEventListener("pointerdown", onPointerDown);
  boardNode.addEventListener("pointerup", onPointerUp);
  boardNode.addEventListener("pointercancel", onPointerCancel);
  document.addEventListener("visibilitychange", onVisibility);
  render();
  window.lucide?.createIcons({ attrs: { "stroke-width": 1.8 } });

  return {
    start() {
      boardNode.focus({ preventScroll: true });
    },
    restart: newGame,
    getResult() {
      return {
        score: state.score,
        best: state.best,
        status: state.status,
        board: state.board.map((row) => row.slice()),
      };
    },
    destroy() {
      destroyed = true;
      container.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKeyDown);
      boardNode.removeEventListener("pointerdown", onPointerDown);
      boardNode.removeEventListener("pointerup", onPointerUp);
      boardNode.removeEventListener("pointercancel", onPointerCancel);
      document.removeEventListener("visibilitychange", onVisibility);
    },
  };
}
