import { getGame } from "../games/registry.js";
import { isFavorite } from "../services/storage.js";

const game = getGame(new URLSearchParams(location.search).get("id"));
const root = document.querySelector("#game-details");
if (game) document.title = `${game.name} · bored.exe`;
else document.title = "Game not found · bored.exe";

function favoriteButton() {
  const saved = isFavorite(game.id);
  return `<button class="button button-secondary detail-favorite" id="detail-favorite" type="button" data-favorite="${game.id}" aria-pressed="${saved}"><span data-lucide="heart" aria-hidden="true"></span><span>${saved ? "Saved" : "Save game"}</span></button>`;
}

function snakePage() {
  return `<header class="detail-header game-page-heading">
    <div class="detail-header-copy">
      <a class="game-back-link" href="explore.html"><span data-lucide="arrow-left" aria-hidden="true"></span> Explore</a>
      <div class="eyebrow">Arcade · Playable</div>
      <h1 class="page-title">Snake</h1>
      <p class="detail-description">Collect the fruit. Mind the tail.</p>
    </div>
    ${favoriteButton()}
  </header>
  <div class="snake-layout">
    <section class="snake-game" data-snake-game aria-label="Snake game">
      <div class="snake-scorebar">
        <div class="snake-score"><span>Score</span><strong data-snake-score>00</strong></div>
        <span class="snake-state" data-snake-status role="status" aria-live="polite">Ready</span>
        <div class="snake-score snake-best"><span>Best</span><strong data-snake-best>00</strong></div>
      </div>
      <div class="snake-board-wrap">
        <canvas class="snake-board" role="img" aria-label="Snake game board. Use arrow keys or WASD to steer." aria-keyshortcuts="ArrowUp ArrowDown ArrowLeft ArrowRight W A S D Space" tabindex="0"></canvas>
        <div class="snake-overlay" data-snake-overlay>
          <div class="snake-overlay-card">
            <img class="snake-emblem" src="assets/games/snake-emblem.svg" alt="" width="56" height="56">
            <p class="eyebrow">Snake / Arcade 01</p>
            <h2 data-snake-overlay-title></h2>
            <p data-snake-overlay-copy></p>
            <p class="snake-final-score" data-snake-final-score hidden></p>
            <button class="button button-primary" data-snake-overlay-action type="button">Start game</button>
          </div>
        </div>
      </div>
      <div class="snake-controlbar">
        <div class="snake-dpad" role="group" aria-label="Snake directional controls">
          <button class="icon-button" type="button" data-snake-direction="up" aria-label="Steer up"><span data-lucide="arrow-up" aria-hidden="true"></span></button>
          <button class="icon-button" type="button" data-snake-direction="left" aria-label="Steer left"><span data-lucide="arrow-left" aria-hidden="true"></span></button>
          <span class="snake-dpad-center" aria-hidden="true"></span>
          <button class="icon-button" type="button" data-snake-direction="right" aria-label="Steer right"><span data-lucide="arrow-right" aria-hidden="true"></span></button>
          <button class="icon-button" type="button" data-snake-direction="down" aria-label="Steer down"><span data-lucide="arrow-down" aria-hidden="true"></span></button>
        </div>
        <div class="snake-actions">
          <button class="button button-secondary" data-snake-pause type="button">Start</button>
          <button class="button button-quiet" data-snake-restart type="button"><span data-lucide="rotate-ccw" aria-hidden="true"></span> Restart</button>
        </div>
      </div>
      <p class="snake-key-hint"><span data-lucide="keyboard" aria-hidden="true"></span> Arrows or WASD to steer <span aria-hidden="true">·</span> Space to pause</p>
    </section>
    <aside class="snake-guide">
      <div>
        <p class="eyebrow">Quick rules</p>
        <h2>Stay hungry. Stay in bounds.</h2>
        <p>Each fruit adds 10 points and one segment. The round ends if your head hits a wall or your own trail.</p>
      </div>
      <div class="snake-guide-note"><span data-lucide="trophy" aria-hidden="true"></span><p>Your best score is saved in this browser.</p></div>
      <a class="text-link" href="explore.html">Back to all games <span data-lucide="arrow-right" aria-hidden="true"></span></a>
    </aside>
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
  return `<header class="detail-header game-page-heading">
    <div class="detail-header-copy">
      <a class="game-back-link" href="explore.html"><span data-lucide="arrow-left" aria-hidden="true"></span> Explore</a>
      <div class="eyebrow">${game.category} · Playable</div>
      <h1 class="page-title">${game.name}</h1>
      <p class="detail-description">${game.description}</p>
    </div>
    ${favoriteButton()}
  </header>
  <div class="new-game-layout"><section class="new-game-main" data-game-mount aria-label="${game.name} game"></section><aside class="new-game-notes"><p class="eyebrow">How to play</p><h2>${game.name}</h2><p>${game.instructions}</p><div class="new-game-controls"><span>Controls</span><p>${game.controls}</p></div><a class="text-link" href="explore.html">Back to all games <span data-lucide="arrow-right" aria-hidden="true"></span></a></aside></div>`;
}

if (!game) {
  root.innerHTML = `<section class="empty-state page-intro"><div class="empty-state-icon"><span data-lucide="circle-help" aria-hidden="true"></span></div><h1 class="page-title">That game isn’t on the shelf.</h1><p>Try one of the games in the collection instead.</p><a class="button button-primary" href="explore.html">Browse games</a></section>`;
} else {
  root.innerHTML =
    game.id === "snake" ? snakePage() : game.playable ? playablePage() : placeholderPage();
}

window.lucide?.createIcons({ attrs: { "stroke-width": 1.8 } });

const gameModules = {
  snake: () => import("../games/snake.js"),
  2048: () => import("../games/2048.js"),
  reflex: () => import("../games/reflex.js"),
};

if (game?.playable && gameModules[game.id]) {
  const module = await gameModules[game.id]();
  const init = module.initSnake || module.init2048 || module.initReflex;
  const mount = root.querySelector(game.id === "snake" ? "[data-snake-game]" : "[data-game-mount]");
  let instance = init(mount);
  if (game.id !== "snake") instance.start?.();
  window.addEventListener("pagehide", () => instance.destroy());
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) {
      instance = init(mount);
      if (game.id !== "snake") instance.start?.();
    }
  });
}
