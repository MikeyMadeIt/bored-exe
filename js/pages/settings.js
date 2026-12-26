import { confirmAction } from "../components/dialogs.js";
import { notify } from "../components/notifications.js";
import { clearData, getSettings, saveSettings } from "../services/storage.js";
import { resetTheme } from "../core/theme.js";

const settings = getSettings();
const controls = [
  ["compact-cards", "compactCards"],
  ["reduce-motion", "reduceMotion"],
];

for (const [id, key] of controls) {
  const input = document.querySelector(`#${id}`);
  input.checked = Boolean(settings[key]);
  input.addEventListener("change", () => {
    saveSettings({ [key]: input.checked });
    document.documentElement.dataset.compactCards = String(
      getSettings().compactCards,
    );
    document.documentElement.classList.toggle(
      "reduce-motion",
      getSettings().reduceMotion,
    );
    notify("Preference saved on this device");
  });
}

document.querySelector("#clear-data").addEventListener("click", async () => {
  const confirmed = await confirmAction({
    title: "Clear local data?",
    message:
      "This removes your favorites, recent games, game records, and display preferences from this browser. This action can’t be undone.",
    confirmLabel: "Clear data",
    danger: true,
  });
  if (!confirmed) return;
  clearData();
  resetTheme();
  for (const [id] of controls) document.querySelector(`#${id}`).checked = false;
  document.documentElement.dataset.compactCards = "false";
  document.documentElement.classList.remove("reduce-motion");
  notify("Local favorites, recent games, records, and preferences cleared");
});
