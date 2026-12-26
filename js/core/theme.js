import { getTheme, saveTheme } from "../services/storage.js";

const systemPreference = window.matchMedia("(prefers-color-scheme: light)");
const resolvedSystemTheme = () => (systemPreference.matches ? "light" : "dark");
const reducedMotion = () =>
  document.documentElement.classList.contains("reduce-motion") ||
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function updateButtons(theme) {
  document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    button.setAttribute("aria-label", `Switch to ${nextTheme} theme`);
    button.setAttribute("title", `Switch to ${nextTheme} theme`);
    button.innerHTML = `<span data-lucide="${theme === "dark" ? "sun" : "moon"}" aria-hidden="true"></span>`;
  });
  window.lucide?.createIcons({ attrs: { "stroke-width": 1.8 } });
}

function applyTheme(theme, persist = true) {
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute(
    "content",
    theme === "light" ? "#ffffff" : "#000000",
  );
  if (persist) saveTheme(theme);
  updateButtons(theme);
  document.dispatchEvent(new CustomEvent("theme:change", { detail: { theme } }));
}

export function resetTheme() {
  applyTheme(resolvedSystemTheme(), false);
}

export function initTheme() {
  applyTheme(getTheme() || resolvedSystemTheme(), false);
  document.addEventListener("click", (event) => {
    const button = event.target.closest("[data-theme-toggle]");
    if (!button) return;
    const current = document.documentElement.dataset.theme || "dark";
    const next = current === "dark" ? "light" : "dark";
    const rect = button.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const radius = Math.ceil(
      Math.max(
        Math.hypot(x, y),
        Math.hypot(innerWidth - x, y),
        Math.hypot(x, innerHeight - y),
        Math.hypot(innerWidth - x, innerHeight - y),
      ),
    );
    const root = document.documentElement;
    root.style.setProperty("--theme-reveal-x", `${x}px`);
    root.style.setProperty("--theme-reveal-y", `${y}px`);
    root.style.setProperty("--theme-reveal-radius", `${radius}px`);
    const transition = document.startViewTransition;
    if (transition && !reducedMotion()) {
      transition.call(document, () => applyTheme(next));
    } else {
      applyTheme(next);
    }
  });
  systemPreference.addEventListener?.("change", () => {
    if (!getTheme()) resetTheme();
  });
}
