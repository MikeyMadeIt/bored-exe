export function confirmAction({
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  danger = false,
}) {
  return new Promise((resolve) => {
    const backdrop = document.createElement("div");
    backdrop.className = "dialog-backdrop";
    backdrop.innerHTML = `<section class="dialog-panel" role="dialog" aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-message" tabindex="-1">
      <h2 id="confirm-title"></h2><p id="confirm-message"></p>
      <div class="dialog-actions"><button class="button button-secondary" type="button" data-cancel></button><button class="button ${danger ? "button-danger" : "button-primary"}" type="button" data-confirm></button></div>
    </section>`;
    backdrop.querySelector("#confirm-title").textContent = title;
    backdrop.querySelector("#confirm-message").textContent = message;
    backdrop.querySelector("[data-cancel]").textContent = cancelLabel;
    backdrop.querySelector("[data-confirm]").textContent = confirmLabel;
    document.body.append(backdrop);
    document.body.classList.add("overlay-open");
    const panel = backdrop.querySelector(".dialog-panel");
    const cancelButton = backdrop.querySelector("[data-cancel]");
    const confirmButton = backdrop.querySelector("[data-confirm]");
    const previousFocus = document.activeElement;
    const motionReduced =
      document.documentElement.classList.contains("reduce-motion") ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let complete = false;

    const finish = (confirmed) => {
      if (complete) return;
      complete = true;
      backdrop.classList.add("is-closing");
      window.setTimeout(() => {
        backdrop.remove();
        document.body.classList.remove("overlay-open");
        previousFocus?.focus?.();
        resolve(confirmed);
      }, motionReduced ? 0 : 120);
    };
    cancelButton.addEventListener("click", () => finish(false));
    confirmButton.addEventListener("click", () => finish(true));
    backdrop.addEventListener("click", (event) => {
      if (event.target === backdrop) finish(false);
    });
    backdrop.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        finish(false);
      }
      if (event.key === "Tab") {
        event.preventDefault();
        (document.activeElement === cancelButton
          ? confirmButton
          : cancelButton
        ).focus();
      }
    });
    (danger ? cancelButton : confirmButton).focus();
  });
}
