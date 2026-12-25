import { getSettings, saveSettings, clearData } from "../utils/storage.js";
import { refreshIcons } from "../app.js";
const current = getSettings();
for (const [id, key] of [
  ["compact-cards", "compactCards"],
  ["reduce-motion", "reduceMotion"],
]) {
  const input = document.querySelector(`#${id}`);
  input.checked = Boolean(current[key]);
  input.addEventListener("change", () => {
    saveSettings({ [key]: input.checked });
    document.documentElement.dataset.compactCards = getSettings().compactCards
      ? "true"
      : "false";
    document.documentElement.classList.toggle(
      "reduce-motion",
      getSettings().reduceMotion,
    );
    document.querySelector("#settings-status").textContent =
      "Preference saved on this device.";
  });
}
document.querySelector("#clear-data").addEventListener("click", () => {
  clearData();
  document.querySelector("#settings-status").textContent =
    "Local favorites and preferences have been cleared.";
  document.querySelector("#compact-cards").checked = false;
  document.querySelector("#reduce-motion").checked = false;
  document.documentElement.dataset.compactCards = "false";
  document.documentElement.classList.remove("reduce-motion");
  refreshIcons();
});
