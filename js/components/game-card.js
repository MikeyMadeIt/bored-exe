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
  const title = escapeHtml(game.name);
  const art = escapeHtml(game.art);
  const cardLabel = game.playable ? `Play ${game.name}` : `View ${game.name} details`;
  return `<article class="game-card">
    <a class="game-card-link" href="game.html?id=${encodeURIComponent(game.id)}" aria-label="${escapeHtml(cardLabel)}">
      <span class="game-card-art">
        <img src="assets/games/${art}.svg" alt="" loading="lazy" width="280" height="190" data-game-art="${art}">
        <span class="game-card-art-fallback" aria-hidden="true"><span data-lucide="gamepad-2"></span>${title}</span>
      </span>
      <div class="game-card-info"><h3 class="game-card-title">${title}</h3></div>
    </a>
    <button class="favorite-button" data-favorite="${escapeHtml(game.id)}" type="button" aria-label="${saved ? "Remove" : "Add"} ${title} ${saved ? "from" : "to"} favorites" aria-pressed="${saved}"><span data-lucide="heart" aria-hidden="true"></span></button>
  </article>`;
}

export function renderGameCards(target, list) {
  if (!target) return;
  const reduceMotion = document.documentElement.classList.contains("reduce-motion") ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const shouldAnimate = target.dataset.cardsBooted !== "true" && !reduceMotion;
  target.innerHTML = list.map(gameCard).join("");
  target.dataset.cardsBooted = "true";
  target.querySelectorAll(".game-card").forEach((card, index) => {
    if (!shouldAnimate) return;
    card.classList.add("game-card-entering");
    card.style.setProperty("--card-delay", `${Math.min(index, 5) * 28}ms`);
    card.addEventListener(
      "animationend",
      () => card.classList.remove("game-card-entering"),
      { once: true },
    );
  });
  target.querySelectorAll(".game-card-art img").forEach((image) => {
    image.addEventListener("error", () => {
      image.hidden = true;
      image.closest(".game-card-art")?.classList.add("game-card-art-missing");
    }, { once: true });
  });
  window.lucide?.createIcons({ attrs: { "stroke-width": 1.8 } });
}
