export function filterAndSortGames(
  games,
  { query = "", category = "All games", difficulty = "Any difficulty", sort = "featured" } = {},
) {
  const needle = query.trim().toLowerCase();
  return games
    .filter((game) =>
      (category === "All games" || game.category === category) &&
      (difficulty === "Any difficulty" || game.difficulty === difficulty) &&
      (!needle || `${game.name} ${game.category} ${game.description}`.toLowerCase().includes(needle)),
    )
    .sort((first, second) => {
      if (sort === "name") return first.name.localeCompare(second.name);
      if (sort === "quick") return Number.parseInt(first.time, 10) - Number.parseInt(second.time, 10);
      if (sort === "recent") return games.indexOf(second) - games.indexOf(first);
      return Number(Boolean(second.popular || second.featured)) - Number(Boolean(first.popular || first.featured));
    });
}
