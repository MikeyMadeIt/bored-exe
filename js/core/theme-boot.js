(() => {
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
    theme === "light" ? "#f3f1e9" : "#171918",
  );
})();
