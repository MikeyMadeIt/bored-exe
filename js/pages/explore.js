import { games, categories } from "../data/games.js";
import { renderCards } from "../app.js";
const grid = document.querySelector("#catalog-grid"),
  search = document.querySelector("#catalog-search"),
  chips = document.querySelector("#category-filters");
let category = "All games";
chips.innerHTML = categories
  .map(
    (name, i) =>
      `<button class="filter-chip ${i === 0 ? "active" : ""}" type="button" data-filter="${name}" aria-pressed="${i === 0}">${name}</button>`,
  )
  .join("");
function update() {
  const query = search.value.trim().toLowerCase();
  const results = games.filter(
    (g) =>
      (category === "All games" || g.category === category) &&
      (!query ||
        `${g.name} ${g.category} ${g.description}`
          .toLowerCase()
          .includes(query)),
  );
  renderCards(grid, results);
  document.querySelector("#result-count").textContent =
    `${results.length} ${results.length === 1 ? "game" : "games"} in the catalog`;
  document.querySelector("#no-results").hidden = results.length !== 0;
}
chips.addEventListener("click", (e) => {
  const button = e.target.closest("[data-filter]");
  if (!button) return;
  category = button.dataset.filter;
  chips.querySelectorAll("button").forEach((chip) => {
    const active = chip === button;
    chip.classList.toggle("active", active);
    chip.setAttribute("aria-pressed", String(active));
  });
  update();
});
search.addEventListener("input", update);
const params = new URLSearchParams(location.search);
const initial = params.get("q");
if (initial) search.value = initial;
const initialCategory = params.get("category");
if (categories.includes(initialCategory)) {
  category = initialCategory;
  chips.querySelectorAll("button").forEach((chip) => {
    const active = chip.dataset.filter === category;
    chip.classList.toggle("active", active);
    chip.setAttribute("aria-pressed", String(active));
  });
}
update();
