import { getGame } from "../games/registry.js";
import { isFavorite } from "../services/storage.js";

const game = getGame(new URLSearchParams(location.search).get("id"));
const root = document.querySelector("#game-details");
if (!game) {
  root.innerHTML = `<section class="empty-state page-intro"><div class="empty-state-icon"><span data-lucide="circle-help" aria-hidden="true"></span></div><h1 class="page-title">That game isn’t on the shelf.</h1><p>Try one of the games in the collection instead.</p><a class="button button-primary" href="explore.html">Browse games</a></section>`;
} else {
  root.innerHTML = `<header class="detail-header"><div class="detail-header-copy"><div class="eyebrow">${game.category} · Preview</div><h1 class="page-title">${game.name}</h1><p class="detail-description">${game.description}</p><div class="detail-meta"><span class="tag tag-accent">${game.difficulty}</span><span class="tag">${game.time}</span><span class="placeholder-label"><span data-lucide="wrench" aria-hidden="true"></span> In the workshop</span></div></div>
    <button class="button button-secondary" type="button" id="detail-favorite" data-favorite="${game.id}" aria-pressed="${isFavorite(game.id)}"><span data-lucide="heart" aria-hidden="true"></span><span>${isFavorite(game.id) ? "Saved" : "Save game"}</span></button></header>
    <div class="game-layout"><section class="game-frame" aria-label="Game preview"><div class="game-frame-inner"><div class="empty-state-icon"><span data-lucide="gamepad-2" aria-hidden="true"></span></div><span class="eyebrow">Still in the workshop</span><h2>${game.name} is on its way.</h2><p>This game page is ready, but the playable version has not been built yet. The controls below describe the planned game.</p><a class="button button-secondary" href="explore.html"><span data-lucide="arrow-left" aria-hidden="true"></span> Back to the collection</a></div></section>
    <aside class="detail-panel"><div class="detail-block"><h2>About this game</h2><p>${game.description}</p></div><div class="detail-block"><h2>How to play</h2><p>${game.instructions}</p></div><div class="detail-block"><h2>Controls</h2><p>${game.controls}</p></div><div class="detail-block"><h2>Quick details</h2><ul><li>Category: ${game.category}</li><li>Difficulty: ${game.difficulty}</li><li>Typical round: ${game.time}</li></ul></div></aside></div>`;
}
window.lucide?.createIcons({ attrs: { "stroke-width": 1.8 } });
