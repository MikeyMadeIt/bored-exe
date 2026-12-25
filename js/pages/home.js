import { games } from "../data/games.js";
import { renderCards } from "../app.js";
renderCards(
  document.querySelector("#featured-game"),
  games.filter((g) => g.featured),
);
renderCards(
  document.querySelector("#popular-games"),
  games.filter((g) => g.popular),
);
renderCards(
  document.querySelector("#arcade-games"),
  games.filter((g) => g.category === "Arcade").slice(0, 3),
);
const input = document.querySelector("#home-search");
input?.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && input.value.trim())
    location.href = `explore.html?q=${encodeURIComponent(input.value.trim())}`;
});
document.querySelector("#home-search-go")?.addEventListener("click", () => {
  if (input?.value.trim())
    location.href = `explore.html?q=${encodeURIComponent(input.value.trim())}`;
});
