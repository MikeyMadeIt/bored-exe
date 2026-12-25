import { games } from "../games/registry.js";
import { renderGameCards } from "../components/game-card.js";
import { getFavorites } from "../services/storage.js";

const empty = document.querySelector("#favorites-empty");
const content = document.querySelector("#favorites-content");
const grid = document.querySelector("#favorite-games");

function renderFavorites() {
  const saved = games.filter((game) => getFavorites().includes(game.id));
  empty.hidden = saved.length > 0;
  content.hidden = saved.length === 0;
  renderGameCards(grid, saved);
}

document.addEventListener("favorites:change", renderFavorites);
renderFavorites();
