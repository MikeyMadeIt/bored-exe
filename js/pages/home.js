import { games } from "../games/registry.js";
import { renderGameCards } from "../components/game-card.js";
import { getFavorites, getRecentlyPlayed } from "../services/storage.js";

const featured = games.find((game) => game.featured);
const heroNote = document.querySelector(".hero-note");
if (heroNote) {
  const playableCount = games.filter((game) => game.playable).length;
  heroNote.setAttribute("aria-label", `${games.length} games in the collection, ${playableCount} ready to play`);
  const count = heroNote.querySelector("strong");
  if (count) count.textContent = `${String(games.length).padStart(2, "0")} / ${String(playableCount).padStart(2, "0")}`;
}
const featureRoot = document.querySelector("#featured-game");
if (featured && featureRoot) {
  featureRoot.innerHTML = `<article class="featured-panel">
    <div class="featured-art-wrap"><img class="featured-art" src="assets/games/${featured.art}.svg" alt="" width="560" height="380" loading="eager">
      <span class="featured-art-fallback" aria-hidden="true">${featured.name}</span></div>
    <div class="featured-content"><div class="featured-topline"><span class="tag tag-accent">Featured</span><span class="tag">${featured.category}</span></div>
      <div class="eyebrow">A good place to start</div><h2>${featured.name}</h2><p>${featured.description}</p>
      <a class="button button-primary" href="game.html?id=${encodeURIComponent(featured.id)}"><span data-lucide="play" aria-hidden="true"></span> ${featured.playable ? "Play now" : "Game details"}</a>
    </div>
  </article>`;
  const art = featureRoot.querySelector(".featured-art");
  art.addEventListener("error", () => {
    art.hidden = true;
    featureRoot.querySelector(".featured-panel")?.classList.add("featured-art-missing");
  }, { once: true });
}
renderGameCards(
  document.querySelector("#popular-games"),
  games.filter((game) => game.popular && !game.featured),
);

const recentSection = document.querySelector("#recent-section");
const favoritesSection = document.querySelector("#home-favorites-section");
function renderPersonalSections() {
  const recent = getRecentlyPlayed()
    .map((id) => games.find((game) => game.id === id))
    .filter(Boolean);
  const favoriteIds = new Set(getFavorites());
  const favorites = games.filter((game) => favoriteIds.has(game.id));
  if (recentSection) {
    recentSection.hidden = recent.length === 0;
    renderGameCards(document.querySelector("#recent-games"), recent.slice(0, 4));
  }
  if (favoritesSection) {
    favoritesSection.hidden = favorites.length === 0;
    renderGameCards(document.querySelector("#home-favorite-games"), favorites.slice(0, 4));
  }
}
document.addEventListener("favorites:change", renderPersonalSections);
renderPersonalSections();
window.lucide?.createIcons({ attrs: { "stroke-width": 1.8 } });
