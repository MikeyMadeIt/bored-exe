import { games } from "../games/registry.js";
import { renderGameCards } from "../components/game-card.js";

const featured = games.find((game) => game.featured);
const featureRoot = document.querySelector("#featured-game");
if (featured && featureRoot) {
  featureRoot.innerHTML = `<article class="featured-panel">
    <img class="featured-art" src="assets/games/${featured.art}.svg" alt="Original ${featured.name} game artwork" width="280" height="190">
    <span class="featured-art-fallback" aria-hidden="true">${featured.name}</span>
    <div class="featured-topline"><span class="tag">Featured</span><span class="tag">${featured.category}</span></div>
    <div class="featured-content"><div class="eyebrow">Your next tiny escape</div><h2>${featured.name}</h2><p>${featured.description}</p>
      <a class="button button-primary" href="game.html?id=${featured.id}"><span data-lucide="play" aria-hidden="true"></span> ${featured.playable ? "Play now" : "Game details"}</a>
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
  games.filter((game) => game.popular),
);
renderGameCards(
  document.querySelector("#arcade-games"),
  games.filter((game) => game.category === "Arcade").slice(0, 3),
);
window.lucide?.createIcons({ attrs: { "stroke-width": 1.8 } });

const searchInput = document.querySelector("#home-search");
const submitSearch = () => {
  const query = searchInput?.value.trim();
  if (query) location.href = `explore.html?q=${encodeURIComponent(query)}`;
};
searchInput?.addEventListener("keydown", (event) => {
  if (event.key === "Enter") submitSearch();
});
document
  .querySelector("#home-search-go")
  ?.addEventListener("click", submitSearch);
