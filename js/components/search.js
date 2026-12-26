import { games } from "../games/registry.js";

const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });

export function initSearch() {
  const backdrop = document.createElement("div");
  backdrop.className = "dialog-backdrop search-backdrop";
  backdrop.hidden = true;
  backdrop.innerHTML = `<section class="dialog-panel search-dialog" role="dialog" aria-modal="true" aria-labelledby="site-search-title" aria-describedby="site-search-help" tabindex="-1">
    <div class="search-dialog-head"><div><div class="eyebrow">Find something good</div><h2 id="site-search-title">Search the game shelf</h2></div><button class="icon-button" type="button" data-search-close aria-label="Close search"><span data-lucide="x" aria-hidden="true"></span></button></div>
    <p id="site-search-help" class="search-help">Type a title, category, or just a mood. <kbd>Esc</kbd> to close.</p>
    <label class="search-field"><span data-lucide="search" aria-hidden="true"></span><input data-search-input type="search" autocomplete="off" placeholder="Try puzzle, Snake, quick…" aria-label="Search all games"><button class="icon-button clear-search" type="button" data-search-clear aria-label="Clear search"><span data-lucide="x" aria-hidden="true"></span></button></label>
    <div class="search-results" data-search-results></div>
  </section>`;
  document.body.append(backdrop);
  window.lucide?.createIcons({ attrs: { "stroke-width": 1.8 } });

  const input = backdrop.querySelector("[data-search-input]");
  const results = backdrop.querySelector("[data-search-results]");
  const closeButton = backdrop.querySelector("[data-search-close]");
  const clearButton = backdrop.querySelector("[data-search-clear]");
  let returnFocus;
  let closeTimer;

  const render = () => {
    const query = input.value.trim().toLowerCase();
    const matches = games
      .filter((game) =>
        `${game.name} ${game.category} ${game.description}`
          .toLowerCase()
          .includes(query),
      )
      .slice(0, 6);
    results.innerHTML = matches.length
      ? matches
          .map(
            (
              game,
            ) => `<a class="search-result" href="game.html?id=${encodeURIComponent(game.id)}">
              <span class="search-result-art"><img src="assets/games/${escapeHtml(game.art)}.svg" alt="" loading="lazy"><span data-lucide="gamepad-2" aria-hidden="true"></span></span><span><strong>${escapeHtml(game.name)}</strong><small>${escapeHtml(game.category)} · ${escapeHtml(game.difficulty)} · ${game.playable ? "play now" : "coming soon"}</small></span>
            </a>`,
          )
          .join("")
      : `<p class="search-empty">No games match that search. Try a category or another title.</p>`;
    results.querySelectorAll(".search-result-art img").forEach((image) => {
      image.addEventListener("error", () => {
        image.hidden = true;
        image.closest(".search-result-art")?.classList.add("is-missing");
      }, { once: true });
    });
    window.lucide?.createIcons({ attrs: { "stroke-width": 1.8 } });
  };

  const close = () => {
    if (backdrop.hidden) return;
    backdrop.classList.add("is-closing");
    window.clearTimeout(closeTimer);
    const motionReduced =
      document.documentElement.classList.contains("reduce-motion") ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    closeTimer = window.setTimeout(() => {
      backdrop.hidden = true;
      backdrop.classList.remove("is-closing");
      document.body.classList.remove("overlay-open");
      returnFocus?.focus?.();
    }, motionReduced ? 0 : 120);
  };
  const open = () => {
    window.clearTimeout(closeTimer);
    backdrop.classList.remove("is-closing");
    returnFocus = document.activeElement;
    input.value = "";
    render();
    backdrop.hidden = false;
    document.body.classList.add("overlay-open");
    requestAnimationFrame(() => input.focus());
  };

  input.addEventListener("input", render);
  clearButton.addEventListener("click", () => {
    input.value = "";
    render();
    input.focus();
  });
  closeButton.addEventListener("click", close);
  backdrop.addEventListener("click", (event) => {
    if (event.target === backdrop) close();
  });
  backdrop.addEventListener("click", (event) => {
    if (event.target.closest(".search-result")) close();
  });
  backdrop.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      close();
    } else if (event.key === "Tab") {
      const focusables = [...backdrop.querySelectorAll("button, input, a")];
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
  document.addEventListener("click", (event) => {
    if (event.target.closest("[data-search-open]")) open();
  });
  document.addEventListener("keydown", (event) => {
    if (
      backdrop.hidden &&
      (event.key === "/" ||
        ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k"))
    ) {
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          /INPUT|TEXTAREA|SELECT/.test(target.tagName))
      )
        return;
      event.preventDefault();
      open();
    }
  });
}
