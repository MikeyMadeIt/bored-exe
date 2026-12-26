import { initNavigation } from "./core/navigation.js";
import { initTheme } from "./core/theme.js";
import { initSearch } from "./components/search.js";
import { notify } from "./components/notifications.js";
import { getGame } from "./games/registry.js";
import { getSettings, isFavorite, toggleFavorite } from "./services/storage.js";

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
    syncFavoriteButtons(button.dataset.favorite, saved, game?.name || "game");
    button.classList.remove("is-animating");
    void button.offsetWidth;
    button.classList.add("is-animating");
    window.lucide?.createIcons({ attrs: { "stroke-width": 1.8 } });
    document.dispatchEvent(new CustomEvent("favorites:change"));
    notify(saved ? "Saved to your favorites" : "Removed from your favorites");
  });

  window.addEventListener("storage", (event) => {
    if (event.key !== "bored-exe" && event.key !== null) return;
    document.querySelectorAll("[data-favorite]").forEach((button) => {
      const game = getGame(button.dataset.favorite);
      syncFavoriteButtons(
        button.dataset.favorite,
        isFavorite(button.dataset.favorite),
        game?.name || "game",
      );
    });
    window.lucide?.createIcons({ attrs: { "stroke-width": 1.8 } });
    document.dispatchEvent(new CustomEvent("favorites:change"));
  });
}

function syncFavoriteButtons(id, saved, name) {
  document.querySelectorAll("[data-favorite]").forEach((button) => {
    if (button.dataset.favorite !== id) return;
    button.setAttribute("aria-pressed", String(saved));
    button.setAttribute(
      "aria-label",
      `${saved ? "Remove" : "Add"} ${name} ${saved ? "from" : "to"} favorites`,
    );
    if (button.id === "detail-favorite") {
      button.innerHTML = `<span data-lucide="heart" aria-hidden="true"></span><span>${saved ? "Saved" : "Save game"}</span>`;
    }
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
