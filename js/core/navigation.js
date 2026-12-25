const currentPage = location.pathname.split("/").pop() || "index.html";
const categories = [
  ["Arcade", "gamepad-2"],
  ["Puzzle", "blocks"],
  ["Brain & Reflex", "brain"],
];

const item = (label, href, icon, active = currentPage === href) =>
  `<a class="nav-link" href="${href}" ${active ? 'aria-current="page"' : ""}><span data-lucide="${icon}" aria-hidden="true"></span>${label}</a>`;

function navGroups(extraClass = "") {
  return `<nav class="sidebar-content ${extraClass}" aria-label="Main navigation">
    <div class="nav-group"><p class="nav-label">Menu</p>
      ${item("Home", "index.html", "house")}
      ${item("Explore games", "explore.html", "compass")}
      ${item("Favorites", "favorites.html", "heart")}
      ${item("Recently played", "index.html#recently-played", "history", location.hash === "#recently-played")}
    </div>
    <div class="nav-group"><p class="nav-label">Categories</p>
      ${categories.map(([name, icon]) => item(name, `explore.html?category=${encodeURIComponent(name)}`, icon, currentPage === "explore.html" && new URLSearchParams(location.search).get("category") === name)).join("")}
    </div>
    <div class="nav-group"><p class="nav-label">More</p>
      ${item("Settings", "settings.html", "settings-2")}
      ${item("About", "about.html", "circle-help")}
    </div>
  </nav>`;
}

export function initNavigation() {
  const root = document.querySelector("[data-site-header]");
  if (!root) return;
  root.innerHTML = `<a class="skip-link" href="#main">Skip to content</a><aside class="site-sidebar" aria-label="Bored.exe sidebar">
    <a class="brand" href="index.html"><img class="brand-mark" src="assets/branding/bored-mark.svg" alt=""> <span>Bored.exe</span></a>
    <button class="nav-link sidebar-search" type="button" data-search-open><span data-lucide="search" aria-hidden="true"></span><span>Search games</span><kbd>⌘ K</kbd></button>
    ${navGroups()}
    <div class="sidebar-foot-actions"><button class="icon-button theme-toggle" type="button" data-theme-toggle aria-label="Switch theme"><span data-lucide="sun" aria-hidden="true"></span></button><span>Color theme</span></div><div class="sidebar-foot"><strong>Too bored? Run a game.</strong>Small breaks. Big replay energy.</div>
  </aside>
  <header class="mobile-header"><a class="brand" href="index.html"><img class="brand-mark" src="assets/branding/bored-mark.svg" alt=""><span>Bored.exe</span></a>
    <div class="mobile-header-actions"><button class="icon-button" type="button" data-theme-toggle aria-label="Switch theme"><span data-lucide="sun" aria-hidden="true"></span></button><button class="icon-button" type="button" data-search-open aria-label="Search games"><span data-lucide="search" aria-hidden="true"></span></button><button class="icon-button" type="button" data-drawer-open aria-label="Open navigation" aria-expanded="false" aria-controls="mobile-drawer"><span data-lucide="menu" aria-hidden="true"></span></button></div>
  </header>
  <div class="drawer-backdrop" data-drawer-backdrop hidden></div>
  <aside class="mobile-drawer" id="mobile-drawer" aria-label="Mobile navigation" aria-hidden="true" inert>
    <div class="drawer-head"><a class="brand" href="index.html"><img class="brand-mark" src="assets/branding/bored-mark.svg" alt=""><span>Bored.exe</span></a><button class="icon-button" type="button" data-drawer-close aria-label="Close navigation"><span data-lucide="x" aria-hidden="true"></span></button></div>
    ${navGroups("drawer-nav")}
    <div class="sidebar-foot-actions"><button class="icon-button theme-toggle" type="button" data-theme-toggle aria-label="Switch theme"><span data-lucide="sun" aria-hidden="true"></span></button><span>Color theme</span></div><div class="sidebar-foot"><strong>Take the scenic route.</strong>There’s no rush to be productive.</div>
  </aside>`;
  const footer = document.querySelector("[data-site-footer]");
  if (footer) {
    footer.innerHTML = `<footer class="site-footer"><div class="footer-row"><a class="brand" href="index.html"><img class="brand-mark" src="assets/branding/bored-mark.svg" alt=""><span>Bored.exe</span></a><span>Made for the “just five minutes” that become forty.</span><nav class="footer-links" aria-label="Footer navigation"><a href="about.html">About</a><a href="settings.html">Settings</a><a href="explore.html">All games</a></nav></div></footer>`;
  }
  window.lucide?.createIcons({ attrs: { "stroke-width": 1.8 } });

  const drawer = root.querySelector(".mobile-drawer");
  const backdrop = root.querySelector("[data-drawer-backdrop]");
  const openButton = root.querySelector("[data-drawer-open]");
  const closeButton = root.querySelector("[data-drawer-close]");
  let closeTimer;
  const motionReduced = () =>
    document.documentElement.classList.contains("reduce-motion") ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const close = () => {
    if (drawer.getAttribute("aria-hidden") === "true") return;
    drawer.classList.remove("is-open");
    backdrop.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    drawer.inert = true;
    openButton.setAttribute("aria-expanded", "false");
    document.body.classList.remove("drawer-open");
    closeTimer = window.setTimeout(() => {
      backdrop.hidden = true;
      drawer.hidden = true;
      openButton.focus();
    }, motionReduced() ? 0 : 220);
  };
  const open = () => {
    window.clearTimeout(closeTimer);
    backdrop.hidden = false;
    drawer.hidden = false;
    drawer.inert = false;
    drawer.setAttribute("aria-hidden", "false");
    openButton.setAttribute("aria-expanded", "true");
    document.body.classList.add("drawer-open");
    requestAnimationFrame(() => {
      backdrop.classList.add("is-open");
      drawer.classList.add("is-open");
      closeButton.focus();
    });
  };

  openButton.addEventListener("click", open);
  closeButton.addEventListener("click", close);
  backdrop.addEventListener("click", close);
  drawer.addEventListener("click", (event) => {
    if (event.target.closest("a")) close();
  });
  drawer.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      close();
    }
    if (event.key === "Tab") {
      const focusables = [...drawer.querySelectorAll("a, button")];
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
}
