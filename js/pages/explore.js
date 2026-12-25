import { categories, games } from "../games/registry.js";
import { renderGameCards } from "../components/game-card.js";
import { createDropdown } from "../components/dropdowns.js";

const grid = document.querySelector("#catalog-grid");
const search = document.querySelector("#catalog-search");
const chips = document.querySelector("#category-filters");
let category = "All games";
let difficultyValue = "Any difficulty";
let sortValue = "featured";

const difficultyMenu = createDropdown(
  document.querySelector("#difficulty-filter"),
  {
    label: "Difficulty",
    value: difficultyValue,
    options: [
      { label: "Any difficulty", value: "Any difficulty" },
      { label: "Easy", value: "Easy" },
      { label: "Medium", value: "Medium" },
    ],
    onChange(value) {
      difficultyValue = value;
      update();
    },
  },
);
const sortMenu = createDropdown(document.querySelector("#sort-games"), {
  label: "Sort",
  value: sortValue,
  options: [
    { label: "Featured", value: "featured" },
    { label: "A to Z", value: "name" },
    { label: "Quickest round", value: "quick" },
  ],
  onChange(value) {
    sortValue = value;
    update();
  },
});

chips.innerHTML = categories
  .map(
    (name, index) =>
      `<button class="filter-chip" type="button" data-filter="${name}" aria-pressed="${index === 0}">${name}</button>`,
  )
  .join("");

function update() {
  const query = search.value.trim().toLowerCase();
  const matches = games
    .filter(
      (game) =>
        (category === "All games" || game.category === category) &&
        (difficultyValue === "Any difficulty" ||
          game.difficulty === difficultyValue) &&
        (!query ||
          `${game.name} ${game.category} ${game.description}`
            .toLowerCase()
            .includes(query)),
    )
    .sort((first, second) => {
      if (sortValue === "name") return first.name.localeCompare(second.name);
      if (sortValue === "quick")
        return Number.parseInt(first.time) - Number.parseInt(second.time);
      return (
        Number(Boolean(second.popular || second.featured)) -
        Number(Boolean(first.popular || first.featured))
      );
    });
  renderGameCards(grid, matches);
  document.querySelector("#result-count").textContent =
    `${matches.length} ${matches.length === 1 ? "game" : "games"} in the collection`;
  document.querySelector("#no-results").hidden = matches.length !== 0;
}

chips.addEventListener("click", (event) => {
  const button = event.target.closest("[data-filter]");
  if (!button) return;
  category = button.dataset.filter;
  chips.querySelectorAll("[data-filter]").forEach((chip) => {
    chip.setAttribute("aria-pressed", String(chip === button));
  });
  update();
});
search.addEventListener("input", update);
document.querySelector("#clear-search").addEventListener("click", () => {
  search.value = "";
  search.focus();
  update();
});
document.querySelector("#no-results-clear").addEventListener("click", () => {
  category = "All games";
  search.value = "";
  difficultyValue = "Any difficulty";
  sortValue = "featured";
  difficultyMenu.setValue(difficultyValue);
  sortMenu.setValue(sortValue);
  chips.querySelectorAll("[data-filter]").forEach((chip) => {
    chip.setAttribute(
      "aria-pressed",
      String(chip.dataset.filter === "All games"),
    );
  });
  update();
});

const params = new URLSearchParams(location.search);
search.value = params.get("q") || "";
const initialCategory = params.get("category");
if (categories.includes(initialCategory)) {
  category = initialCategory;
  chips
    .querySelector(`[data-filter="${CSS.escape(category)}"]`)
    ?.setAttribute("aria-pressed", "true");
  chips
    .querySelector('[data-filter="All games"]')
    ?.setAttribute("aria-pressed", "false");
}
update();
