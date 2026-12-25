import { initNavigation } from "./core/navigation.js";
import { initTheme } from "./core/theme.js";
import { initSearch } from "./components/search.js";
import { notify } from "./components/notifications.js";
import { getGame } from "./games/registry.js";
import { getSettings, toggleFavorite } from "./services/storage.js";

function applySettings() {
  const settings = getSettings();
  document.documentElement.dataset.compactCards = String(settings.compactCards);
  document.documentElement.classList.toggle(
    "reduce-motion",
    settings.reduceMotion,
  );
}

function initFavoriteActions() {
  document.addEventListener("click", (event) => {
    const button = event.target.closest("[data-favorite]");
    if (!button) return;
    const game = getGame(button.dataset.favorite);
    const saved = toggleFavorite(button.dataset.favorite);
    button.setAttribute("aria-pressed", String(saved));
    button.setAttribute(
      "aria-label",
      `${saved ? "Remove" : "Add"} ${game?.name || "game"} ${saved ? "from" : "to"} favorites`,
    );
    button.innerHTML =
      button.id === "detail-favorite"
        ? `<span data-lucide="heart" aria-hidden="true"></span><span>${saved ? "Saved" : "Save game"}</span>`
        : '<span data-lucide="heart" aria-hidden="true"></span>';
    window.lucide?.createIcons({ attrs: { "stroke-width": 1.8 } });
    document.dispatchEvent(new CustomEvent("favorites:change"));
    notify(saved ? "Saved to your favorites" : "Removed from your favorites");
  });
}

initNavigation();
initTheme();
initSearch();
initFavoriteActions();
applySettings();

const page = document.body.dataset.page;
const pageModules = {
  home: "./pages/home.js",
  explore: "./pages/explore.js",
  game: "./pages/game.js",
  favorites: "./pages/favorites.js",
  settings: "./pages/settings.js",
};
if (pageModules[page]) await import(pageModules[page]);
