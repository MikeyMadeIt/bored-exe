import { getGame } from "../data/games.js";
import { isFavorite, toggleFavorite } from "../utils/storage.js";
import { refreshIcons } from "../app.js";
const game =
  getGame(new URLSearchParams(location.search).get("id")) || getGame("snake");
const root = document.querySelector("#game-details");
root.innerHTML = `<div class="detail-header"><div><div class="eyebrow">${game.category} · Game preview</div><h1 class="page-title">${game.name}</h1><p style="color:var(--muted);margin:0">${game.description}</p><div class="detail-meta"><span class="tag">${game.difficulty}</span><span class="tag">${game.time}</span><span class="placeholder-label"><span data-lucide="construction">&#8203;</span> Coming soon</span></div></div><button class="btn-primary" type="button" id="detail-favorite"><span data-lucide="heart">&#8203;</span><span>${isFavorite(game.id) ? "Saved" : "Save game"}</span></button></div><div class="game-layout"><section class="game-frame" aria-label="Game placeholder"><div class="game-frame-inner"><div class="empty-state-icon"><span data-lucide="gamepad-2">&#8203;</span></div><span class="eyebrow">Still in the workshop</span><h2>${game.name} is on its way.</h2><p>This is a preview of the game page. The playable version and game controls are not available yet.</p><a class="btn-secondary" href="explore.html"><span data-lucide="arrow-left">&#8203;</span> Back to the game shelf</a></div></section><aside class="detail-panel"><div class="detail-block"><h2>About this game</h2><p>${game.description}</p></div><div class="detail-block"><h2>How to play</h2><p>${game.instructions}</p></div><div class="detail-block"><h2>Controls</h2><p>${game.controls}</p></div><div class="detail-block"><h2>Quick details</h2><ul><li>Category: ${game.category}</li><li>Difficulty: ${game.difficulty}</li><li>Typical round: ${game.time}</li></ul></div></aside></div>`;
document.querySelector("#detail-favorite").addEventListener("click", (e) => {
  const saved = toggleFavorite(game.id);
  e.currentTarget.innerHTML = `<span data-lucide="heart">&#8203;</span><span>${saved ? "Saved" : "Save game"}</span>`;
  refreshIcons();
});
refreshIcons();
