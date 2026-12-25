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
export const getFavorites = () => read().favorites;
export function toggleFavorite(id) {
  const data = read();
  data.favorites = data.favorites.includes(id)
    ? data.favorites.filter((item) => item !== id)
    : [...data.favorites, id];
  write(data);
  return data.favorites.includes(id);
}
export function isFavorite(id) {
  return getFavorites().includes(id);
}
export function getSettings() {
  return read().settings || defaults.settings;
}
export function saveSettings(settings) {
  const data = read();
  data.settings = { ...defaults.settings, ...data.settings, ...settings };
  write(data);
  return data.settings;
}
export function clearData() {
  localStorage.removeItem(KEY);
}
