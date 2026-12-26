import { getGame } from "../games/registry.js";
import { isFavorite, recordRecentlyPlayed } from "../services/storage.js";

const game = getGame(new URLSearchParams(location.search).get("id"));
const root = document.querySelector("#game-details");
if (game) document.title = `${game.name} · bored.exe`;
else document.title = "Game not found · bored.exe";

function favoriteButton(compact = false) {
  const saved = isFavorite(game.id);
  return `<button class="${compact ? "icon-button" : "button button-secondary"} detail-favorite" id="detail-favorite" type="button" data-favorite="${game.id}"${compact ? ' data-favorite-compact="true"' : ""} aria-label="${saved ? "Remove" : "Add"} ${game.name} ${saved ? "from" : "to"} favorites" aria-pressed="${saved}"><span data-lucide="heart" aria-hidden="true"></span>${compact ? "" : `<span>${saved ? "Saved" : "Save game"}</span>`}</button>`;
}

function snakePage() {
  return `<div class="game-page game-page-snake">
    <header class="game-header play-mode-bar">
      <a class="play-mode-exit" href="explore.html" aria-label="Exit Snake and return to Explore"><span data-lucide="arrow-left" aria-hidden="true"></span><span>Explore</span></a>
      <div class="play-mode-heading"><span class="eyebrow">Arcade</span><h1>Snake</h1></div>
      <div class="play-mode-actions">${favoriteButton(true)}<button class="icon-button play-fullscreen" data-fullscreen-toggle type="button" aria-label="Enter fullscreen"><span data-lucide="maximize" aria-hidden="true"></span></button></div>
    </header>
    <section class="snake-game game-player" data-snake-game aria-label="Snake game">
      <section class="snake-zone-top game-stats" aria-label="Scores and controls">
        <div class="snake-scorebar">
          <div class="snake-score"><span>Score</span><strong data-snake-score>00</strong></div>
          <span class="snake-state" data-snake-status role="status" aria-live="polite">Ready</span>
          <div class="snake-score snake-best"><span>Best</span><strong data-snake-best>00</strong></div>
        </div>
        <div class="snake-controlbar">
          <div class="snake-actions">
            <button class="button button-secondary" data-snake-pause type="button">Start</button>
            <button class="button button-quiet" data-snake-restart type="button"><span data-lucide="rotate-ccw" aria-hidden="true"></span> Restart</button>
          </div>
        </div>
      </div>
      <section class="snake-zone-stage game-stage" aria-label="Game board">
        <div class="snake-board-wrap">
          <canvas class="snake-board" role="img" aria-label="Snake game board. Use arrow keys or WASD to steer." aria-keyshortcuts="ArrowUp ArrowDown ArrowLeft ArrowRight W A S D Space" tabindex="0"></canvas>
          <div class="snake-overlay game-overlay" data-snake-overlay>
            <div class="snake-overlay-card">
              <h2 data-snake-overlay-title></h2>
              <p data-snake-overlay-copy></p>
              <p class="snake-final-score" data-snake-final-score hidden></p>
              <button class="button button-primary" data-snake-overlay-action type="button">Start game</button>
            </div>
          </div>
        </div>
      </section>
      <footer class="snake-zone-bottom game-information"><p class="snake-key-hint">Swipe to steer · Arrow keys or WASD · Space to pause</p></footer>
    </section>
  </div>`;
}

function placeholderPage() {
  return `<header class="detail-header">
    <div class="detail-header-copy">
      <a class="game-back-link" href="explore.html"><span data-lucide="arrow-left" aria-hidden="true"></span> Explore</a>
      <div class="eyebrow">${game.category} · Coming soon</div>
      <h1 class="page-title">${game.name}</h1>
      <p class="detail-description">${game.description}</p>
      <div class="detail-meta"><span class="tag tag-accent">${game.difficulty}</span><span class="tag">${game.time}</span></div>
    </div>
    ${favoriteButton()}
  </header>
  <div class="game-layout">
    <section class="game-frame" aria-label="Game preview"><div class="game-frame-inner"><div class="empty-state-icon"><span data-lucide="gamepad-2" aria-hidden="true"></span></div><span class="eyebrow">Still in the workshop</span><h2>${game.name} is not playable yet.</h2><p>This game is on the shelf while we finish building it.</p><a class="button button-secondary" href="explore.html"><span data-lucide="arrow-left" aria-hidden="true"></span> Back to the collection</a></div></section>
    <aside class="detail-panel"><div class="detail-block"><h2>How to play</h2><p>${game.instructions}</p></div><div class="detail-block"><h2>Planned controls</h2><p>${game.controls}</p></div></aside>
  </div>`;
}

function playablePage() {
  return `<div class="game-page">
    <header class="game-header play-mode-bar">
      <a class="play-mode-exit" href="explore.html" aria-label="Exit ${game.name} and return to Explore"><span data-lucide="arrow-left" aria-hidden="true"></span><span>Explore</span></a>
      <div class="play-mode-heading"><span class="eyebrow">${game.category}</span><h1>${game.name}</h1></div>
      <div class="play-mode-actions">${favoriteButton(true)}<button class="icon-button play-fullscreen" data-fullscreen-toggle type="button" aria-label="Enter fullscreen"><span data-lucide="maximize" aria-hidden="true"></span></button></div>
    </header>
    <section class="game-player" data-game-mount aria-label="${game.name} game"></section>
  </div>`;
}

function observeGameStage(stage) {
  if (!stage) return null;
  const update = () => {
    const rect = stage.getBoundingClientRect();
    if (rect.width > 0) stage.style.setProperty("--stage-width", `${rect.width}px`);
    if (rect.height > 0) stage.style.setProperty("--stage-height", `${rect.height}px`);
  };
  update();
  if (!window.ResizeObserver) {
    window.addEventListener("resize", update);
    return { disconnect: () => window.removeEventListener("resize", update) };
  }
  const observer = new window.ResizeObserver(update);
  observer.observe(stage);
  return observer;
}

function arrangeGameZones(mount) {
  const gameRoot = mount.firstElementChild?.matches(".logic-game")
    ? mount.firstElementChild
    : mount.querySelector(".logic-game");
  if (!gameRoot || gameRoot.firstElementChild?.classList.contains("game-zone-top")) return;
  const top = document.createElement("section");
  const stage = document.createElement("section");
  const bottom = document.createElement("footer");
  top.className = "game-zone-top game-stats";
  top.setAttribute("aria-label", "Scores and controls");
  stage.className = "game-zone-stage game-stage";
  stage.setAttribute("aria-label", "Game board");
  bottom.className = "game-zone-bottom game-information";
  const nodes = [...gameRoot.children];
  const stats = nodes.filter((node) => node.matches(".logic-scoreline, .arcade-scoreline, .match-stats, .reflex-stats"));
  const controls = nodes.filter((node) => node.matches(".logic-topline"));
  const statuses = nodes.filter((node) => node.matches(".game-status, .reflex-feedback"));
  const help = nodes.filter((node) => node.matches(".logic-help"));
  for (const node of stats) top.appendChild(node);
  for (const node of controls) top.appendChild(node);
  for (const node of statuses) top.appendChild(node);
  const board = document.createElement("div");
  board.className = "game-board";
  for (const node of nodes) {
    if (![...stats, ...controls, ...statuses, ...help].includes(node)) board.appendChild(node);
  }
  stage.appendChild(board);
  const overlays = [...stage.querySelectorAll(".snake-overlay, .arcade-overlay, .logic-result")];
  for (const overlay of overlays) {
    overlay.classList.add("game-overlay");
    stage.appendChild(overlay);
  }
  for (const node of help) bottom.appendChild(node);
  gameRoot.appendChild(top);
  gameRoot.appendChild(stage);
  gameRoot.appendChild(bottom);
  return observeGameStage(stage);
}

if (!game) {
  root.innerHTML = `<section class="empty-state page-intro"><div class="empty-state-icon"><span data-lucide="circle-help" aria-hidden="true"></span></div><h1 class="page-title">That game isn’t on the shelf.</h1><p>Try one of the games in the collection instead.</p><a class="button button-primary" href="explore.html">Browse games</a></section>`;
} else {
  if (game.playable) document.body.classList.add("is-play-mode");
  root.innerHTML =
    game.id === "snake" ? snakePage() : game.playable ? playablePage() : placeholderPage();
}

const fullscreenButton = root.querySelector("[data-fullscreen-toggle]");
if (fullscreenButton) {
  if (!document.documentElement.requestFullscreen) fullscreenButton.hidden = true;
  fullscreenButton.addEventListener("click", async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await root.querySelector(".game-page")?.requestFullscreen();
    } catch {
      fullscreenButton.hidden = true;
    }
  });
  document.addEventListener("fullscreenchange", () => {
    const active = document.fullscreenElement === root.querySelector(".game-page");
    fullscreenButton.setAttribute("aria-label", active ? "Exit fullscreen" : "Enter fullscreen");
    fullscreenButton.innerHTML = `<span data-lucide="${active ? "minimize" : "maximize"}" aria-hidden="true"></span>`;
    window.lucide?.createIcons({ attrs: { "stroke-width": 1.8 } });
  });
}

window.lucide?.createIcons({ attrs: { "stroke-width": 1.8 } });

const gameModules = {
  snake: () => import("../games/snake.js"),
  2048: () => import("../games/2048.js"),
  reflex: () => import("../games/reflex.js"),
  "brick-breaker": () => import("../games/arcade.js"),
  skybound: () => import("../games/arcade.js"),
  starfall: () => import("../games/arcade.js"),
  pong: () => import("../games/arcade.js"),
  "whack-a-mole": () => import("../games/arcade.js"),
  minesweeper: () => import("../games/puzzles.js"),
  sudoku: () => import("../games/puzzles.js"),
  "word-hunt": () => import("../games/puzzles.js"),
  sequence: () => import("../games/memory.js"),
  matchup: () => import("../games/memory.js"),
  typerush: () => import("../games/memory.js"),
  "tic-tac-toe": () => import("../games/strategy.js"),
  "connect-four": () => import("../games/strategy.js"),
};

if (game?.playable && gameModules[game.id]) {
  const module = await gameModules[game.id]();
  const initializer = {
    snake: "initSnake", 2048: "init2048", reflex: "initReflex",
    "brick-breaker": "initBrickBreaker", skybound: "initSkybound", starfall: "initStarfall",
    pong: "initPong", "whack-a-mole": "initWhackAMole",
    minesweeper: "initMinesweeper", sudoku: "initSudoku", "word-hunt": "initWordHunt",
    sequence: "initSequence", matchup: "initMatchup", typerush: "initTypeRush",
    "tic-tac-toe": "initTicTacToe", "connect-four": "initConnectFour",
  }[game.id];
  const init = module[initializer];
  const mount = root.querySelector(game.id === "snake" ? "[data-snake-game]" : "[data-game-mount]");
  if (game.id === "snake") {
    const stage = mount.querySelector(".snake-zone-stage");
    stage.appendChild(mount.querySelector(".snake-overlay"));
  }
  let instance = init(mount);
  let stageObserver = game.id === "snake"
    ? observeGameStage(mount.querySelector(".snake-zone-stage"))
    : arrangeGameZones(mount);
  let statsObserver;
  let statValues = new WeakMap();
  const observeStats = () => {
    statsObserver?.disconnect();
    statValues = new WeakMap();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const statSelector = "[data-score], [data-best], [data-time], [data-round], [data-moves], [data-found], [data-attempts], [data-pairs], [data-level], [data-lives], [data-wpm], [data-accuracy], [data-errors], [data-mines], [data-snake-score], [data-snake-best]";
    mount.querySelectorAll(statSelector).forEach((node) => statValues.set(node, node.textContent));
    statsObserver = new MutationObserver((changes) => {
      for (const change of changes) {
        const node = change.target.nodeType === Node.TEXT_NODE ? change.target.parentElement : change.target;
        if (!node?.matches?.(statSelector) || !node.isConnected || statValues.get(node) === node.textContent) continue;
        statValues.set(node, node.textContent);
        node.classList.remove("stat-changed");
        requestAnimationFrame(() => node.isConnected && node.classList.add("stat-changed"));
      }
    });
    statsObserver.observe(mount, { subtree: true, childList: true, characterData: true });
  };
  observeStats();
  recordRecentlyPlayed(game.id);
  if (game.id === "2048") instance.start?.();
  window.addEventListener("pagehide", () => { statsObserver?.disconnect(); stageObserver?.disconnect(); instance.destroy(); });
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) {
      stageObserver?.disconnect();
      instance = init(mount);
      stageObserver = game.id === "snake"
        ? observeGameStage(mount.querySelector(".snake-zone-stage"))
        : arrangeGameZones(mount);
      observeStats();
      if (game.id !== "snake") instance.start?.();
    }
  });
}
