import {
  createSnakeState,
  advanceSnake,
  queueDirection,
  GRID_SIZE,
} from "./snake-engine.js";
import {
  getSnakeBestScore,
  saveSnakeBestScore,
} from "../services/storage.js";

const CELL = 30;
const DIRECTIONS_BY_KEY = {
  ArrowUp: "up",
  w: "up",
  W: "up",
  ArrowDown: "down",
  s: "down",
  S: "down",
  ArrowLeft: "left",
  a: "left",
  A: "left",
  ArrowRight: "right",
  d: "right",
  D: "right",
};

function roundedCell(context, x, y, size, color) {
  context.fillStyle = color;
  if (typeof context.roundRect === "function") {
    context.beginPath();
    context.roundRect(x, y, size, size, Math.max(3, size * 0.22));
    context.fill();
  } else {
    context.fillRect(x, y, size, size);
  }
}

export function initSnake(container, options = {}) {
  const canvas = container.querySelector("canvas");
  const context = canvas.getContext("2d");
  const scoreNode = container.querySelector("[data-snake-score]");
  const bestNode = container.querySelector("[data-snake-best]");
  const statusNode = container.querySelector("[data-snake-status]");
  const overlay = container.querySelector("[data-snake-overlay]");
  const overlayTitle = container.querySelector("[data-snake-overlay-title]");
  const overlayCopy = container.querySelector("[data-snake-overlay-copy]");
  const overlayAction = container.querySelector("[data-snake-overlay-action]");
  const finalScore = container.querySelector("[data-snake-final-score]");
  const pauseButton = container.querySelector("[data-snake-pause]");
  const restartButton = container.querySelector("[data-snake-restart]");
  const random = options.random || Math.random;
  const schedule = options.setInterval || window.setInterval.bind(window);
  const unschedule = options.clearInterval || window.clearInterval.bind(window);
  const tickDuration = options.tickDuration || 122;
  let state = createSnakeState(getSnakeBestScore(), random);
  let timer = null;
  let swipeOrigin = null;
  let destroyed = false;

  function sizeCanvas() {
    if (!context) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = GRID_SIZE * CELL * ratio;
    canvas.height = GRID_SIZE * CELL * ratio;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  function color(name, fallback) {
    return getComputedStyle(document.documentElement)
      .getPropertyValue(name)
      .trim() || fallback;
  }

  function draw() {
    if (!context) return;
    const palette = {
      board: color("--snake-board", "#17201c"),
      grid: color("--snake-grid", "#26332d"),
      body: color("--snake-body", "#a9d26e"),
      head: color("--snake-head", "#d8ef91"),
      food: color("--snake-food", "#e9926c"),
      leaf: color("--snake-leaf", "#c9e77b"),
      eye: color("--snake-eye", "#182019"),
    };
    const boardSize = GRID_SIZE * CELL;
    context.clearRect(0, 0, boardSize, boardSize);
    context.fillStyle = palette.board;
    context.fillRect(0, 0, boardSize, boardSize);

    context.strokeStyle = palette.grid;
    context.lineWidth = 1;
    context.beginPath();
    for (let point = 1; point < GRID_SIZE; point += 1) {
      const position = point * CELL + 0.5;
      context.moveTo(position, 0);
      context.lineTo(position, boardSize);
      context.moveTo(0, position);
      context.lineTo(boardSize, position);
    }
    context.stroke();

    if (state.food) {
      const centerX = state.food.x * CELL + CELL / 2;
      const centerY = state.food.y * CELL + CELL / 2;
      context.fillStyle = palette.food;
      context.beginPath();
      context.arc(centerX, centerY, CELL * 0.29, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = palette.leaf;
      context.beginPath();
      context.ellipse(centerX + 4, centerY - 9, 4, 2, -0.6, 0, Math.PI * 2);
      context.fill();
    }

    state.snake.forEach((segment, index) => {
      const inset = index === 0 ? 2 : 3;
      roundedCell(
        context,
        segment.x * CELL + inset,
        segment.y * CELL + inset,
        CELL - inset * 2,
        index === 0
          ? palette.head
          : palette.body,
      );
    });

    const head = state.snake[0];
    const eyeOffsets =
      state.direction.x !== 0
        ? [
            { x: 0, y: -5 },
            { x: 0, y: 5 },
          ]
        : [
            { x: -5, y: 0 },
            { x: 5, y: 0 },
          ];
    context.fillStyle = palette.eye;
    for (const offset of eyeOffsets) {
      const eyeX = head.x * CELL + CELL / 2 + offset.x + state.direction.x * 6;
      const eyeY = head.y * CELL + CELL / 2 + offset.y + state.direction.y * 6;
      context.beginPath();
      context.arc(eyeX, eyeY, 1.8, 0, Math.PI * 2);
      context.fill();
    }
  }

  function updateOverlay() {
    overlay.hidden = state.status === "running";
    pauseButton.textContent =
      state.status === "running"
        ? "Pause"
        : state.status === "paused"
          ? "Resume"
          : state.status === "ready"
            ? "Start"
            : "Play again";
    pauseButton.setAttribute(
      "aria-label",
      `${pauseButton.textContent} Snake game`,
    );
    statusNode.textContent =
      state.status === "running"
        ? "Playing"
        : state.status === "paused"
          ? "Paused"
          : state.status === "gameover"
            ? state.won
              ? "Board cleared"
              : "Game over"
            : "Ready";

    if (state.status === "ready") {
      overlayTitle.textContent = "A little dot-chasing.";
      overlayCopy.textContent = "Collect the coral fruit. Give your tail some room.";
      overlayAction.textContent = "Start game";
      finalScore.hidden = true;
    } else if (state.status === "paused") {
      overlayTitle.textContent = "Paused for a moment.";
      overlayCopy.textContent = "The snake is staying right where you left it.";
      overlayAction.textContent = "Resume game";
      finalScore.hidden = true;
    } else if (state.status === "gameover") {
      overlayTitle.textContent = state.won ? "The whole board. Nice." : "Out of room.";
      overlayCopy.textContent = state.won
        ? "You filled every last square. That takes some doing."
        : state.endReason === "wall"
          ? "The wall got you. Fancy another go?"
          : "Your tail made a very convincing shortcut.";
      overlayAction.textContent = "Play again";
      finalScore.hidden = false;
      finalScore.textContent = `Final score · ${state.score}`;
    }
  }

  function render() {
    scoreNode.textContent = String(state.score).padStart(2, "0");
    bestNode.textContent = String(state.bestScore).padStart(2, "0");
    draw();
    updateOverlay();
  }

  function stopTimer() {
    if (timer !== null) unschedule(timer);
    timer = null;
  }

  function tick() {
    if (destroyed || state.status !== "running") return;
    const result = advanceSnake(state, random);
    if (state.score > getSnakeBestScore()) {
      state.bestScore = saveSnakeBestScore(state.score);
    }
    render();
    if (result.collided || result.won) {
      stopTimer();
      if (!document.hidden) overlayAction.focus({ preventScroll: true });
    }
  }

  function startTimer() {
    stopTimer();
    timer = schedule(tick, tickDuration);
  }

  function focusBoard() {
    canvas.focus({ preventScroll: true });
  }

  function start() {
    if (state.status !== "ready") return;
    state.status = "running";
    startTimer();
    render();
    focusBoard();
  }

  function pause(shouldFocus = true) {
    if (state.status !== "running") return;
    state.status = "paused";
    stopTimer();
    render();
    if (shouldFocus) overlayAction.focus({ preventScroll: true });
  }

  function resume() {
    if (state.status !== "paused") return;
    state.status = "running";
    startTimer();
    render();
    focusBoard();
  }

  function restart() {
    stopTimer();
    state = createSnakeState(getSnakeBestScore(), random);
    state.status = "running";
    startTimer();
    render();
    focusBoard();
  }

  function togglePause() {
    if (state.status === "running") pause();
    else if (state.status === "paused") resume();
    else if (state.status === "ready") start();
    else restart();
  }

  function onKeyDown(event) {
    if (event.target.closest?.("input, textarea, select, button, a")) return;
    if (event.code === "Space" && !event.repeat) {
      event.preventDefault();
      togglePause();
      return;
    }
    const direction = DIRECTIONS_BY_KEY[event.key];
    if (!direction || state.status !== "running") return;
    event.preventDefault();
    queueDirection(state, direction);
  }

  function onVisibilityChange() {
    if (document.hidden && state.status === "running") pause(false);
  }

  function onPointerDown(event) {
    if (state.status !== "running") return;
    swipeOrigin = { x: event.clientX, y: event.clientY };
    if (canvas.setPointerCapture && event.pointerId !== undefined) {
      canvas.setPointerCapture(event.pointerId);
    }
    event.preventDefault();
  }

  function onPointerUp(event) {
    if (!swipeOrigin || state.status !== "running") return;
    const deltaX = event.clientX - swipeOrigin.x;
    const deltaY = event.clientY - swipeOrigin.y;
    swipeOrigin = null;
    if (Math.max(Math.abs(deltaX), Math.abs(deltaY)) < 24) return;
    const direction =
      Math.abs(deltaX) > Math.abs(deltaY)
        ? deltaX > 0
          ? "right"
          : "left"
        : deltaY > 0
          ? "down"
          : "up";
    queueDirection(state, direction);
  }

  function onPointerCancel() {
    swipeOrigin = null;
  }

  function onResize() {
    sizeCanvas();
    draw();
  }

  function onThemeChange() {
    draw();
  }

  function onDirectionClick(event) {
    const button = event.target.closest("[data-snake-direction]");
    if (button) queueDirection(state, button.dataset.snakeDirection);
  }

  overlayAction.addEventListener("click", togglePause);
  pauseButton.addEventListener("click", togglePause);
  restartButton.addEventListener("click", restart);
  container.addEventListener("click", onDirectionClick);
  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointerup", onPointerUp);
  canvas.addEventListener("pointercancel", onPointerCancel);
  document.addEventListener("keydown", onKeyDown);
  document.addEventListener("visibilitychange", onVisibilityChange);
  document.addEventListener("theme:change", onThemeChange);

  sizeCanvas();
  render();
  window.addEventListener("resize", onResize);

  return {
    start,
    pause,
    resume,
    restart,
    getResult() {
      return {
        score: state.score,
        bestScore: state.bestScore,
        status: state.status,
        endReason: state.endReason,
        length: state.snake.length,
        head: { ...state.snake[0] },
        food: state.food ? { ...state.food } : null,
      };
    },
    destroy() {
      destroyed = true;
      stopTimer();
      overlayAction.removeEventListener("click", togglePause);
      pauseButton.removeEventListener("click", togglePause);
      restartButton.removeEventListener("click", restart);
      container.removeEventListener("click", onDirectionClick);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointercancel", onPointerCancel);
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      document.removeEventListener("theme:change", onThemeChange);
      window.removeEventListener("resize", onResize);
    },
  };
}
