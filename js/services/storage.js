const KEY = "bored-exe";
const defaults = {
  favorites: [],
  recentlyPlayed: [],
  settings: { compactCards: false, reduceMotion: false },
};
let memoryData = null;

function read() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "{}");
    const data = saved && typeof saved === "object" ? saved : {};
    return {
      ...defaults,
      ...data,
      favorites: Array.isArray(data.favorites) ? data.favorites : [],
      recentlyPlayed: Array.isArray(data.recentlyPlayed) ? data.recentlyPlayed : [],
      settings: { ...defaults.settings, ...(data.settings || {}) },
    };
  } catch {
    return memoryData || {
      ...defaults,
      favorites: [],
      recentlyPlayed: [],
      settings: { ...defaults.settings },
    };
  }
}

function write(data) {
  memoryData = data;
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    // Keep this page usable when browser storage is unavailable or full.
  }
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
  data.snakeBestScore = Math.max(0, Number(data.snakeBestScore) || 0, Number(score) || 0);
  write(data);
  return data.snakeBestScore;
}

export const get2048BestScore = () => Math.max(0, Number(read().best2048) || 0);

export function save2048BestScore(score) {
  const data = read();
  data.best2048 = Math.max(0, Number(data.best2048) || 0, Number(score) || 0);
  write(data);
  return data.best2048;
}

export const getReflexRecords = () => {
  const data = read();
  return {
    best: Math.max(0, Number(data.reflexBest) || 0),
    total: Math.max(0, Number(data.reflexTotal) || 0),
    count: Math.max(0, Number(data.reflexCount) || 0),
  };
};

export function saveReflexResult(milliseconds) {
  const data = read();
  const result = Math.max(1, Math.round(Number(milliseconds) || 0));
  data.reflexBest = data.reflexBest ? Math.min(data.reflexBest, result) : result;
  data.reflexTotal = (Number(data.reflexTotal) || 0) + result;
  data.reflexCount = (Number(data.reflexCount) || 0) + 1;
  write(data);
  return getReflexRecords();
}

export function getGameBestScore(id) {
  const value = read().gameRecords?.[id];
  return Math.max(0, Number(value) || 0);
}

export function saveGameBestScore(id, score) {
  if (typeof id !== "string" || !id) return 0;
  const data = read();
  data.gameRecords = { ...(data.gameRecords || {}) };
  data.gameRecords[id] = Math.max(0, Number(data.gameRecords[id]) || 0, Number(score) || 0);
  write(data);
  return data.gameRecords[id];
}

export const getFavorites = () => {
  const favorites = read().favorites;
  return Array.isArray(favorites)
    ? [...new Set(favorites.filter((id) => typeof id === "string"))]
    : [];
};

export const getRecentlyPlayed = () => {
  const ids = read().recentlyPlayed;
  return Array.isArray(ids)
    ? [...new Set(ids.filter((id) => typeof id === "string"))].slice(0, 6)
    : [];
};

export function recordRecentlyPlayed(id) {
  if (typeof id !== "string" || !id) return getRecentlyPlayed();
  const data = read();
  const recent = Array.isArray(data.recentlyPlayed)
    ? data.recentlyPlayed.filter((item) => typeof item === "string" && item !== id)
    : [];
  data.recentlyPlayed = [id, ...recent].slice(0, 6);
  write(data);
  return data.recentlyPlayed;
}

export function toggleFavorite(id) {
  const data = read();
  const favorites = Array.isArray(data.favorites)
    ? [...new Set(data.favorites.filter((item) => typeof item === "string"))]
    : [];
  data.favorites = favorites.includes(id)
    ? favorites.filter((item) => item !== id)
    : [...favorites, id];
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

export function clearData() {
  memoryData = {
    ...defaults,
    favorites: [],
    recentlyPlayed: [],
    settings: { ...defaults.settings },
  };
  try {
    localStorage.removeItem(KEY);
  } catch {
    // The in-memory defaults still take effect for this page.
  }
}
