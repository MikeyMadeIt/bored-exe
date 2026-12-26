(() => {
  const gameId = new URLSearchParams(location.search).get("id");
  if (["snake", "2048", "reflex"].includes(gameId)) {
    document.documentElement.dataset.playModeBoot = "true";
  }
  let savedData = {};
  try {
    savedData = JSON.parse(localStorage.getItem("bored-exe") || "{}");
  } catch {
    savedData = {};
  }
  const root = document.documentElement;
  root.classList.toggle("reduce-motion", Boolean(savedData.settings?.reduceMotion));
  root.dataset.compactCards = String(Boolean(savedData.settings?.compactCards));
  const savedTheme = savedData.theme;
  const systemTheme = matchMedia("(prefers-color-scheme: light)").matches
    ? "light"
    : "dark";
  const theme = savedTheme === "light" || savedTheme === "dark" ? savedTheme : systemTheme;
  root.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute(
    "content",
    theme === "light" ? "#ffffff" : "#000000",
  );
})();
