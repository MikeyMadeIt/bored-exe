import { games, getGame } from "./data/games.js";
import { isFavorite, toggleFavorite, getSettings } from "./utils/storage.js";

const navItems = [
  ["Home", "index.html"],
  ["Explore", "explore.html"],
  ["Favorites", "favorites.html"],
  ["About", "about.html"],
];
const current = location.pathname.split("/").pop() || "index.html";
const link = (label, path) =>
  `<a href="${path}" ${current === path ? 'aria-current="page"' : ""}>${label}</a>`;
document.querySelector("[data-site-header]")?.replaceChildren();
const header = document.querySelector("[data-site-header]");
if (header)
  header.innerHTML = `<a class="skip-link" href="#main">Skip to content</a><header class="site-header"><div class="container-site nav-wrap"><a class="brand" href="index.html" aria-label="Bored.exe home"><span class="brand-mark"><span data-lucide="play" aria-hidden="true">&#8203;</span></span>Bored.exe</a><nav class="nav-links" aria-label="Main navigation">${navItems.map(([name, path]) => link(name, path)).join("")}</nav><div class="nav-actions"><a class="nav-action icon-link" href="explore.html"><span data-lucide="search" aria-hidden="true">&#8203;</span><span>Find a game</span></a><a class="nav-action icon-link" href="settings.html" aria-label="Settings"> <span data-lucide="settings-2" aria-hidden="true">&#8203;</span></a></div><button class="nav-toggle" type="button" aria-expanded="false" aria-controls="mobile-nav" aria-label="Open navigation"><span data-lucide="menu">&#8203;</span></button></div><nav class="nav-mobile" id="mobile-nav" aria-label="Mobile navigation">${navItems.map(([name, path]) => link(name, path)).join("")}<a href="settings.html">Settings</a></nav></header>`;
const footer = document.querySelector("[data-site-footer]");
if (footer)
  footer.innerHTML = `<footer class="site-footer"><div class="container-site footer-row"><a class="brand" href="index.html"><span class="brand-mark"><span data-lucide="play" aria-hidden="true">&#8203;</span></span>Bored.exe</a><span>Made for the “just five minutes” that become forty.</span><nav class="footer-links" aria-label="Footer navigation"><a href="about.html">About</a><a href="settings.html">Settings</a><a href="explore.html">All games</a></nav></div></footer>`;

const esc = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
export function card(game) {
  return `<article class="game-card" data-game-card data-category="${esc(game.category)}" data-name="${esc(game.name.toLowerCase())}"><a class="game-art" href="game.html?id=${encodeURIComponent(game.id)}" aria-label="View ${esc(game.name)} details"><img src="assets/images/games/${esc(game.art)}.svg" alt="Original ${esc(game.name)} game artwork" loading="lazy"><span class="placeholder-label" style="position:absolute;right:9px;top:9px;background:#151719db;padding:4px 7px;border-radius:7px"><span data-lucide="construction" aria-hidden="true">&#8203;</span> Coming soon</span></a><div class="game-info"><div class="game-topline"><h3 class="game-name">${esc(game.name)}</h3><button class="heart-btn ${isFavorite(game.id) ? "is-saved" : ""}" data-favorite="${esc(game.id)}" type="button" aria-label="${isFavorite(game.id) ? "Remove" : "Add"} ${esc(game.name)} ${isFavorite(game.id) ? "from" : "to"} favorites" aria-pressed="${isFavorite(game.id)}"><span data-lucide="heart" aria-hidden="true">&#8203;</span></button></div><p class="game-desc">${esc(game.description)}</p><div class="game-meta"><span class="tag">${esc(game.category)}</span><span>${esc(game.time)}</span></div></div></article>`;
}
export function renderCards(target, list) {
  if (target) {
    target.innerHTML = list.map(card).join("");
    refreshIcons();
  }
}
export function refreshIcons() {
  if (window.lucide)
    window.lucide.createIcons({ attrs: { "stroke-width": 1.8 } });
}
function toast(message) {
  let node = document.querySelector(".toast");
  if (!node) {
    node = document.createElement("div");
    node.className = "toast";
    node.setAttribute("role", "status");
    document.body.append(node);
  }
  node.textContent = message;
  node.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => node.classList.remove("show"), 1800);
}
document.addEventListener("click", (event) => {
  const toggle = event.target.closest(".nav-toggle");
  if (toggle) {
    const nav = document.querySelector("#mobile-nav");
    const open = toggle.getAttribute("aria-expanded") !== "true";
    toggle.setAttribute("aria-expanded", String(open));
    nav?.classList.toggle("open", open);
    toggle.setAttribute(
      "aria-label",
      open ? "Close navigation" : "Open navigation",
    );
    refreshIcons();
    return;
  }
  const favorite = event.target.closest("[data-favorite]");
  if (favorite) {
    const game = getGame(favorite.dataset.favorite);
    const saved = toggleFavorite(favorite.dataset.favorite);
    favorite.classList.toggle("is-saved", saved);
    favorite.setAttribute("aria-pressed", String(saved));
    favorite.setAttribute(
      "aria-label",
      `${saved ? "Remove" : "Add"} ${game?.name || "game"} ${saved ? "from" : "to"} favorites`,
    );
    favorite.innerHTML =
      '<span data-lucide="heart" aria-hidden="true">&#8203;</span>';
    refreshIcons();
    if (current === "favorites.html" && !saved) {
      favorite.closest(".game-card")?.remove();
      if (!document.querySelector(".game-card")) {
        document.querySelector("#favorites-content").hidden = true;
        document.querySelector("#favorites-empty").hidden = false;
      }
    }
    toast(saved ? "Saved to your favorites" : "Removed from favorites");
  }
});
const settings = getSettings();
document.documentElement.dataset.compactCards = settings.compactCards
  ? "true"
  : "false";
if (settings.reduceMotion)
  document.documentElement.classList.add("reduce-motion");
refreshIcons();
