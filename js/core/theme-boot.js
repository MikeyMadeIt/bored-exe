(() => {
  const gameId = new URLSearchParams(location.search).get("id");
  if (["snake", "2048", "reflex"].includes(gameId)) {
    document.documentElement.dataset.playModeBoot = "true";
  }
  let savedTheme;
  try {
    savedTheme = JSON.parse(localStorage.getItem("bored-exe") || "{}").theme;
  } catch {
    savedTheme = null;
  }
  const systemTheme = matchMedia("(prefers-color-scheme: light)").matches
    ? "light"
    : "dark";
  const theme = savedTheme === "light" || savedTheme === "dark" ? savedTheme : systemTheme;
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute(
    "content",
    theme === "light" ? "#ffffff" : "#000000",
  );
})();
