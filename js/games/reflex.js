import { getReflexRecords, saveReflexResult } from "../services/storage.js";

export function initReflex(container, options = {}) {
  container.innerHTML = `<div class="logic-game reflex-game" data-reflex>
    <div class="logic-topline"><p class="logic-kicker">Brain &amp; Reflex / Five rounds</p><button class="button button-secondary" data-reflex-reset type="button"><span data-lucide="rotate-ccw" aria-hidden="true"></span> Start over</button></div>
    <div class="reflex-stats"><div class="reflex-stat"><span>Best</span><strong data-reflex-best>—</strong></div><div class="reflex-stat"><span>Average</span><strong data-reflex-average>—</strong></div><div class="reflex-stat"><span>Round</span><strong data-reflex-round>0 / 5</strong></div></div>
    <button class="reflex-pad phase-ready" type="button" data-reflex-trigger aria-describedby="reflex-instructions"><span class="reflex-indicator" aria-hidden="true"></span><strong data-reflex-prompt>Ready when you are.</strong><span data-reflex-action>Start test</span></button>
    <p class="logic-help" id="reflex-instructions">Wait for the board to turn warm, then tap or click as fast as you can. An early tap resets the round.</p>
    <p class="reflex-feedback" data-reflex-feedback role="status" aria-live="polite"></p>
  </div>`;
  const trigger = container.querySelector("[data-reflex-trigger]");
  const prompt = container.querySelector("[data-reflex-prompt]");
  const action = container.querySelector("[data-reflex-action]");
  const feedback = container.querySelector("[data-reflex-feedback]");
  const bestNode = container.querySelector("[data-reflex-best]");
  const averageNode = container.querySelector("[data-reflex-average]");
  const roundNode = container.querySelector("[data-reflex-round]");
  const schedule = options.setTimeout || window.setTimeout.bind(window);
  const unschedule = options.clearTimeout || window.clearTimeout.bind(window);
  const now = options.now || (() => performance.now());
  const random = options.random || Math.random;
  let records = getReflexRecords();
  let results = [];
  let phase = "ready";
  let timer = null;
  let triggerAt = 0;
  let destroyed = false;

  function renderStats() {
    bestNode.textContent = records.best ? `${records.best} ms` : "—";
    averageNode.textContent = records.count
      ? `${Math.round(records.total / records.count)} ms`
      : "—";
    roundNode.textContent = `${results.length} / 5`;
  }

  function setPhase(next, message = "") {
    phase = next;
    trigger.className = `reflex-pad phase-${next}`;
    feedback.textContent = message;
    if (next === "ready") {
      prompt.textContent = "Ready when you are.";
      action.textContent = "Start test";
    } else if (next === "waiting") {
      prompt.textContent = "Wait for the signal…";
      action.textContent = "Tap early and the round resets";
    } else if (next === "go") {
      prompt.textContent = "NOW";
      action.textContent = "Tap";
    } else if (next === "early") {
      prompt.textContent = "Too soon.";
      action.textContent = "Try this round again";
    } else if (next === "between") {
      prompt.textContent = "Nice and quick.";
      action.textContent = "Next round";
    } else if (next === "complete") {
      prompt.textContent = "Five down.";
      const average = Math.round(results.reduce((sum, value) => sum + value, 0) / results.length);
      action.textContent = `Your average · ${average} ms`;
    }
    renderStats();
  }

  function clearSignal() {
    if (timer !== null) unschedule(timer);
    timer = null;
  }

  function beginRound() {
    clearSignal();
    setPhase("waiting", "Keep your finger ready, not down.");
    timer = schedule(
      () => {
        if (destroyed || phase !== "waiting" || document.hidden) return;
        triggerAt = now();
        setPhase("go", "");
      },
      1400 + Math.floor(random() * 2401),
    );
  }

  function activate() {
    if (phase === "ready" || phase === "early") {
      if (phase === "early") setPhase("ready");
      beginRound();
    } else if (phase === "waiting") {
      clearSignal();
      setPhase("early", "False start. Give the signal a chance this time.");
    } else if (phase === "go") {
      const result = Math.max(1, Math.round(now() - triggerAt));
      results.push(result);
      records = saveReflexResult(result);
      if (results.length >= 5)
        setPhase(
          "complete",
          `Final average · ${Math.round(results.reduce((sum, value) => sum + value, 0) / results.length)} ms`,
        );
      else setPhase("between", `${result} ms · round ${results.length} of 5`);
    } else if (phase === "between") beginRound();
    else if (phase === "complete") restart();
  }

  function restart() {
    clearSignal();
    results = [];
    setPhase("ready", "New set, clean slate.");
  }

  function onVisibility() {
    if (document.hidden && (phase === "waiting" || phase === "go")) {
      clearSignal();
      setPhase("ready", "The round was reset while you were away.");
    }
  }
  function onClick(event) {
    if (event.target.closest("[data-reflex-reset]")) restart();
    if (event.target.closest("[data-reflex-trigger]")) activate();
  }

  container.addEventListener("click", onClick);
  document.addEventListener("visibilitychange", onVisibility);
  renderStats();
  setPhase("ready");
  window.lucide?.createIcons({ attrs: { "stroke-width": 1.8 } });

  return {
    start() {
      trigger.focus({ preventScroll: true });
    },
    restart,
    getResult() {
      return {
        phase,
        rounds: results.slice(),
        average: results.length
          ? Math.round(results.reduce((sum, value) => sum + value, 0) / results.length)
          : null,
        records: { ...records },
      };
    },
    destroy() {
      destroyed = true;
      clearSignal();
      container.removeEventListener("click", onClick);
      document.removeEventListener("visibilitychange", onVisibility);
    },
  };
}
