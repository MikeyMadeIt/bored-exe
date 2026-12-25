let region;

export function notify(message, type = "success") {
  if (!region) {
    region = document.createElement("div");
    region.className = "toast-region";
    region.setAttribute("aria-live", "polite");
    region.setAttribute("aria-atomic", "false");
    document.body.append(region);
  }

  const toast = document.createElement("div");
  toast.className = "toast";
  toast.setAttribute("role", "status");
  const icon = document.createElement("span");
  icon.dataset.lucide = type === "error" ? "circle-alert" : "circle-check";
  icon.setAttribute("aria-hidden", "true");
  const text = document.createElement("span");
  text.textContent = message;
  toast.append(icon, text);
  region.append(toast);
  window.lucide?.createIcons({ attrs: { "stroke-width": 1.9 } });
  requestAnimationFrame(() => toast.classList.add("is-visible"));
  window.setTimeout(() => {
    toast.classList.remove("is-visible");
    toast.addEventListener("transitionend", () => toast.remove(), {
      once: true,
    });
    window.setTimeout(() => toast.remove(), 200);
  }, 2600);
}
