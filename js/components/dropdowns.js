export function createDropdown(root, { label, options, value, onChange }) {
  const id = `menu-${Math.random().toString(36).slice(2, 9)}`;
  let selected = value;
  root.classList.add("dropdown");
  root.innerHTML = `<button class="dropdown-trigger" type="button" aria-haspopup="menu" aria-expanded="false" aria-controls="${id}"><span class="dropdown-label"></span><span class="dropdown-value"></span><span data-lucide="chevron-down" aria-hidden="true"></span></button><div class="dropdown-menu" id="${id}" role="menu" hidden></div>`;
  const trigger = root.querySelector(".dropdown-trigger");
  const menu = root.querySelector(".dropdown-menu");
  const valueNode = root.querySelector(".dropdown-value");

  function placeMenu() {
    if (menu.hidden || !menu.classList.contains("is-viewport-menu")) return;
    const triggerRect = trigger.getBoundingClientRect();
    const edge = 12;
    const width = Math.min(Math.max(triggerRect.width, 190), window.innerWidth - edge * 2);
    menu.style.width = `${width}px`;
    menu.style.maxHeight = `${Math.max(96, window.innerHeight - edge * 2)}px`;
    const height = menu.getBoundingClientRect().height;
    const below = window.innerHeight - triggerRect.bottom - edge;
    const above = triggerRect.top - edge;
    const top = below >= Math.min(height, 160) || below >= above
      ? Math.min(triggerRect.bottom + 4, window.innerHeight - height - edge)
      : Math.max(edge, triggerRect.top - height - 4);
    const left = Math.max(edge, Math.min(triggerRect.left, window.innerWidth - width - edge));
    menu.style.left = `${left}px`;
    menu.style.top = `${top}px`;
  }

  function close(returnFocus = false) {
    menu.hidden = true;
    menu.classList.remove("is-viewport-menu");
    menu.style.removeProperty("width");
    menu.style.removeProperty("max-height");
    menu.style.removeProperty("left");
    menu.style.removeProperty("top");
    trigger.setAttribute("aria-expanded", "false");
    if (returnFocus) trigger.focus({ preventScroll: true });
  }

  function render() {
    root.querySelector(".dropdown-label").textContent = label;
    valueNode.textContent =
      options.find((option) => option.value === selected)?.label || "";
    menu.innerHTML = options
      .map(
        (option) =>
          `<button class="dropdown-option" type="button" role="menuitemradio" aria-checked="${option.value === selected}" data-value="${option.value}">${option.label}<span data-lucide="check" aria-hidden="true"></span></button>`,
      )
      .join("");
    window.lucide?.createIcons({ attrs: { "stroke-width": 1.8 } });
  }

  trigger.addEventListener("click", () => {
    const opening = menu.hidden;
    menu.hidden = !opening;
    trigger.setAttribute("aria-expanded", String(opening));
    if (opening) {
      menu.classList.add("is-viewport-menu");
      placeMenu();
      menu.querySelector(`[data-value="${CSS.escape(selected)}"]`)?.focus({ preventScroll: true });
    } else close();
  });
  menu.addEventListener("click", (event) => {
    const option = event.target.closest("[data-value]");
    if (!option) return;
    selected = option.dataset.value;
    render();
    close(true);
    onChange(selected);
  });
  menu.addEventListener("keydown", (event) => {
    const choices = [...menu.querySelectorAll("[data-value]")];
    const currentIndex = choices.indexOf(document.activeElement);
    if (event.key === "Escape") {
      event.preventDefault();
      close(true);
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const offset = event.key === "ArrowDown" ? 1 : -1;
      choices[
        (currentIndex + offset + choices.length) % choices.length
      ].focus();
    } else if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      (event.key === "Home" ? choices[0] : choices.at(-1)).focus();
    } else if (event.key === "Tab") {
      event.preventDefault();
      close(true);
    }
  });
  document.addEventListener("click", (event) => {
    if (!root.contains(event.target)) close();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !menu.hidden) close(true);
  });
  window.addEventListener("resize", placeMenu, { passive: true });
  window.addEventListener("scroll", placeMenu, { passive: true, capture: true });
  render();
  return {
    get value() {
      return selected;
    },
    setValue(nextValue) {
      selected = nextValue;
      render();
      close();
    },
  };
}
