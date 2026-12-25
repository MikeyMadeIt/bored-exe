import { categories, games } from "../games/registry.js";
import { renderGameCards } from "../components/game-card.js";
import { createDropdown } from "../components/dropdowns.js";

const grid = document.querySelector("#catalog-grid");
const search = document.querySelector("#catalog-search");
const chips = document.querySelector("#category-filters");
let category = "All games";
let difficultyValue = "Any difficulty";
let sortValue = "featured";

const difficultyMenu = createDropdown(document.querySelector("#difficulty-filter"), {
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
});
const sortMenu = createDropdown(document.querySelector("#sort-games"), {
  label: "Sort",
  value: sortValue,
  options: [
    { label: "Featured", value: "featured" },
    { label: "A to Z", value: "name" },
    { label: "Quickest round", value: "quick" },
    { label: "Recently added", value: "recent" },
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
        (difficultyValue === "Any difficulty" || game.difficulty === difficultyValue) &&
        (!query ||
          `${game.name} ${game.category} ${game.description}`.toLowerCase().includes(query)),
    )
    .sort((first, second) => {
      if (sortValue === "name") return first.name.localeCompare(second.name);
      if (sortValue === "quick") return Number.parseInt(first.time) - Number.parseInt(second.time);
      if (sortValue === "recent") return games.indexOf(second) - games.indexOf(first);
      return (
        Number(Boolean(second.popular || second.featured)) -
        Number(Boolean(first.popular || first.featured))
      );
    });
  renderGameCards(grid, matches);
  document.querySelector("#result-count").textContent =
    `${matches.length} ${matches.length === 1 ? "game" : "games"} in the collection`;
  document.querySelector("#no-results").hidden = matches.length !== 0;
  const activeCount =
    Number(category !== "All games") +
    Number(difficultyValue !== "Any difficulty") +
    Number(sortValue !== "featured");
  const filterButton = document.querySelector("[data-filter-open]");
  const indicator = document.querySelector("[data-filter-indicator]");
  indicator.hidden = activeCount === 0;
  filterButton.setAttribute(
    "aria-label",
    activeCount ? `Open game filters, ${activeCount} active` : "Open game filters",
  );
  document.querySelector("[data-mobile-category]").value = category;
  document.querySelector("[data-mobile-difficulty]").value = difficultyValue;
  document.querySelector("[data-mobile-sort]").value = sortValue;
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
    chip.setAttribute("aria-pressed", String(chip.dataset.filter === "All games"));
  });
  update();
});

const filterBackdrop = document.querySelector("[data-filter-backdrop]");
const filterSheet = document.querySelector("[data-filter-sheet]");
const filterOpen = document.querySelector("[data-filter-open]");
let returnFocus = null;
function closeFilters() {
  if (filterBackdrop.hidden) return;
  filterBackdrop.hidden = true;
  filterSheet.hidden = true;
  document.body.classList.remove("overlay-open");
  filterOpen.setAttribute("aria-expanded", "false");
  returnFocus?.focus?.();
}
function openFilters() {
  returnFocus = document.activeElement;
  filterBackdrop.hidden = false;
  filterSheet.hidden = false;
  document.body.classList.add("overlay-open");
  filterOpen.setAttribute("aria-expanded", "true");
  document.querySelector("[data-filter-close]").focus();
}
filterOpen.addEventListener("click", openFilters);
filterBackdrop.addEventListener("click", (event) => {
  if (event.target === filterBackdrop || event.target.closest("[data-filter-close]"))
    closeFilters();
  if (event.target.closest("[data-filter-apply]")) {
    category = document.querySelector("[data-mobile-category]").value;
    difficultyValue = document.querySelector("[data-mobile-difficulty]").value;
    sortValue = document.querySelector("[data-mobile-sort]").value;
    difficultyMenu.setValue(difficultyValue);
    sortMenu.setValue(sortValue);
    chips
      .querySelectorAll("[data-filter]")
      .forEach((chip) =>
        chip.setAttribute("aria-pressed", String(chip.dataset.filter === category)),
      );
    update();
    closeFilters();
  }
  if (event.target.closest("[data-filter-clear]")) {
    category = "All games";
    difficultyValue = "Any difficulty";
    sortValue = "featured";
    search.value = "";
    difficultyMenu.setValue(difficultyValue);
    sortMenu.setValue(sortValue);
    chips
      .querySelectorAll("[data-filter]")
      .forEach((chip) =>
        chip.setAttribute("aria-pressed", String(chip.dataset.filter === category)),
      );
    update();
  }
});
document.addEventListener("keydown", (event) => {
  if (filterBackdrop.hidden) return;
  if (event.key === "Escape") {
    event.preventDefault();
    closeFilters();
  }
  if (event.key === "Tab") {
    const focusables = [...filterSheet.querySelectorAll("button, select")];
    const first = focusables[0];
    const last = focusables.at(-1);
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
});

const params = new URLSearchParams(location.search);
search.value = params.get("q") || "";
const initialCategory = params.get("category");
if (categories.includes(initialCategory)) {
  category = initialCategory;
  chips
    .querySelector(`[data-filter="${CSS.escape(category)}"]`)
    ?.setAttribute("aria-pressed", "true");
  chips.querySelector('[data-filter="All games"]')?.setAttribute("aria-pressed", "false");
}
update();
