import { isFavorite } from "../services/storage.js";

const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });

export function gameCard(game) {
  const saved = isFavorite(game.id);
  const ready = Boolean(game.playable);
  const art = escapeHtml(game.art);
  const title = escapeHtml(game.name);
  return `<article class="game-card">
    <a class="game-card-art" href="game.html?id=${encodeURIComponent(game.id)}" aria-label="${ready ? "Play" : "View"} ${escapeHtml(game.name)}">
      <img src="assets/games/${art}.svg" alt="Original ${title} game artwork" loading="lazy" width="280" height="190" data-game-art="${art}">
      <span class="game-card-art-fallback" aria-hidden="true">${title}</span>
    </a>
    <div class="game-card-body">
      <div class="game-card-heading"><div><h3 class="game-card-title">${escapeHtml(game.name)}</h3><span class="game-card-category">${escapeHtml(game.category)}</span></div>
      <button class="favorite-button" data-favorite="${escapeHtml(game.id)}" type="button" aria-label="${saved ? "Remove" : "Add"} ${escapeHtml(game.name)} ${saved ? "from" : "to"} favorites" aria-pressed="${saved}"><span data-lucide="heart" aria-hidden="true"></span></button></div>
      <a class="game-card-play" href="game.html?id=${encodeURIComponent(game.id)}">${ready ? "Play game" : "Game details"}<span data-lucide="arrow-up-right" aria-hidden="true"></span></a>
    </div>
  </article>`;
}

export function renderGameCards(target, list) {
  if (!target) return;
  target.innerHTML = list.map(gameCard).join("");
  target.querySelectorAll(".game-card-art img").forEach((image) => {
    image.addEventListener("error", () => {
      image.hidden = true;
      image.closest(".game-card-art")?.classList.add("game-card-art-missing");
    }, { once: true });
  });
  window.lucide?.createIcons({ attrs: { "stroke-width": 1.8 } });
}
