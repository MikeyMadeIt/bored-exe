import { games } from "../data/games.js";
import { getFavorites } from "../utils/storage.js";
import { renderCards } from "../app.js";
const saved = games.filter((game) => getFavorites().includes(game.id));
const grid = document.querySelector("#favorite-games");
if (saved.length) {
  renderCards(grid, saved);
  document.querySelector("#favorites-empty").hidden = true;
  document.querySelector("#favorites-content").hidden = false;
} else {
  document.querySelector("#favorites-empty").hidden = false;
  document.querySelector("#favorites-content").hidden = true;
}
