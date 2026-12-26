import { categories, games } from "../games/registry.js";
import { renderGameCards } from "../components/game-card.js";
import { createDropdown } from "../components/dropdowns.js";

const grid = document.querySelector("#catalog-grid");
const search = document.querySelector("#catalog-search");
const filterBackdrop = document.querySelector("[data-filter-backdrop]");
const filterSheet = document.querySelector("[data-filter-sheet]");
const filterOpen = document.querySelector("[data-filter-open]");
const params = new URLSearchParams(location.search);

let category = categories.includes(params.get("category"))
  ? params.get("category")
  : "All games";
let difficultyValue = "Any difficulty";
let sortValue = "featured";
let draftCategory = category;
let draftDifficulty = difficultyValue;
let draftSort = sortValue;
let returnFocus = null;
let closeTimer = null;

const categoryMenu = createDropdown(document.querySelector("#filter-category"), {
  label: "Category",
  value: category,
  options: categories.map((value) => ({ label: value, value })),
  onChange(value) {
    draftCategory = value;
  },
});
const difficultyMenu = createDropdown(document.querySelector("#filter-difficulty"), {
  label: "Difficulty",
  value: difficultyValue,
  options: ["Any difficulty", "Easy", "Medium"].map((value) => ({
    label: value,
    value,
  })),
  onChange(value) {
    draftDifficulty = value;
  },
});
const sortMenu = createDropdown(document.querySelector("#filter-sort"), {
  label: "Sort by",
  value: sortValue,
  options: [
    { label: "Featured", value: "featured" },
    { label: "A to Z", value: "name" },
    { label: "Quickest round", value: "quick" },
    { label: "Recently added", value: "recent" },
  ],
  onChange(value) {
    draftSort = value;
  },
});

function update() {
  const query = search.value.trim().toLowerCase();
  const matches = games
    .filter((game) =>
      (category === "All games" || game.category === category) &&
      (difficultyValue === "Any difficulty" || game.difficulty === difficultyValue) &&
      (!query || `${game.name} ${game.category} ${game.description}`.toLowerCase().includes(query)),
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
  const indicator = document.querySelector("[data-filter-indicator]");
  indicator.hidden = activeCount === 0;
  filterOpen.setAttribute(
    "aria-label",
    activeCount ? `Open game filters, ${activeCount} active` : "Open game filters",
  );
}

function setDraftToApplied() {
  draftCategory = category;
  draftDifficulty = difficultyValue;
  draftSort = sortValue;
  categoryMenu.setValue(draftCategory);
  difficultyMenu.setValue(draftDifficulty);
  sortMenu.setValue(draftSort);
}

function closeFilters() {
  if (filterBackdrop.hidden || filterSheet.classList.contains("is-closing")) return;
  filterSheet.classList.add("is-closing");
  filterBackdrop.classList.add("is-closing");
  document.body.classList.remove("overlay-open");
  filterOpen.setAttribute("aria-expanded", "false");
  closeTimer = window.setTimeout(() => {
    filterBackdrop.hidden = true;
    filterSheet.hidden = true;
    filterSheet.classList.remove("is-closing");
    filterBackdrop.classList.remove("is-closing");
    closeTimer = null;
    returnFocus?.focus?.();
  }, document.documentElement.classList.contains("reduce-motion") ? 0 : 140);
}

function openFilters() {
  window.clearTimeout(closeTimer);
  closeTimer = null;
  filterSheet.classList.remove("is-closing");
  filterBackdrop.classList.remove("is-closing");
  returnFocus = document.activeElement;
  setDraftToApplied();
  filterBackdrop.hidden = false;
  filterSheet.hidden = false;
  document.body.classList.add("overlay-open");
  filterOpen.setAttribute("aria-expanded", "true");
  document.querySelector("#filter-category .dropdown-trigger").focus();
}

filterOpen.addEventListener("click", openFilters);
filterBackdrop.addEventListener("click", (event) => {
  if (
    event.target === filterBackdrop ||
    event.target.closest("[data-filter-close], [data-filter-cancel]")
  ) {
    closeFilters();
    return;
  }
  if (event.target.closest("[data-filter-clear]")) {
    draftCategory = "All games";
    draftDifficulty = "Any difficulty";
    draftSort = "featured";
    categoryMenu.setValue(draftCategory);
    difficultyMenu.setValue(draftDifficulty);
    sortMenu.setValue(draftSort);
    return;
  }
  if (!event.target.closest("[data-filter-apply]")) return;
  category = draftCategory;
  difficultyValue = draftDifficulty;
  sortValue = draftSort;
  update();
  closeFilters();
});

document.addEventListener("keydown", (event) => {
  if (filterBackdrop.hidden) return;
  if (event.key === "Escape") {
    event.preventDefault();
    closeFilters();
  } else if (event.key === "Tab" && !event.target.closest(".dropdown-menu")) {
    const focusables = [
      ...filterSheet.querySelectorAll(
        "[data-filter-close], .dropdown-trigger, [data-filter-clear], [data-filter-cancel], [data-filter-apply]",
      ),
    ];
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

search.value = params.get("q") || "";
search.addEventListener("input", update);
document.querySelector("#clear-search").addEventListener("click", () => {
  search.value = "";
  update();
  search.focus();
});
document.querySelector("#no-results-clear").addEventListener("click", () => {
  category = "All games";
  difficultyValue = "Any difficulty";
  sortValue = "featured";
  search.value = "";
  setDraftToApplied();
  update();
});

update();
