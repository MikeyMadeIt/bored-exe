const KEY = "bored-exe";
const defaults = {
  favorites: [],
  settings: { compactCards: false, reduceMotion: false },
};

function read() {
  try {
    return { ...defaults, ...JSON.parse(localStorage.getItem(KEY) || "{}") };
  } catch {
    return structuredClone(defaults);
  }
}

function write(data) {
  localStorage.setItem(KEY, JSON.stringify(data));
  return data;
}

export const getData = () => read();
export const getTheme = () => {
  const theme = read().theme;
  return theme === "light" || theme === "dark" ? theme : null;
};

export function saveTheme(theme) {
  const data = read();
  data.theme = theme === "light" ? "light" : "dark";
  write(data);
  return data.theme;
}

export const getSnakeBestScore = () => Math.max(0, Number(read().snakeBestScore) || 0);

export function saveSnakeBestScore(score) {
  const data = read();
  data.snakeBestScore = Math.max(
    0,
    Number(data.snakeBestScore) || 0,
    Number(score) || 0,
  );
  write(data);
  return data.snakeBestScore;
}

export const getFavorites = () => read().favorites;

export function toggleFavorite(id) {
  const data = read();
  data.favorites = data.favorites.includes(id)
    ? data.favorites.filter((item) => item !== id)
    : [...data.favorites, id];
  write(data);
  return data.favorites.includes(id);
}

export const isFavorite = (id) => getFavorites().includes(id);
export const getSettings = () => read().settings || defaults.settings;

export function saveSettings(settings) {
  const data = read();
  data.settings = { ...defaults.settings, ...data.settings, ...settings };
  write(data);
  return data.settings;
}

export const clearData = () => localStorage.removeItem(KEY);
