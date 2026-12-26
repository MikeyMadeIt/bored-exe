import { getGameBestScore, saveGameBestScore } from "../services/storage.js";
import { generateMatchupDeck } from "./content.js";

const icons = ["🍋", "🌙", "🎲", "🪴", "🛸", "🍄", "💎", "🎈", "🧩", "🪁", "🌊", "🪐", "🦋", "🪺", "🪸", "🪷", "🧸", "🪄", "📎", "🧁", "🎧", "🪙", "🔭", "🍀", "🫧", "🛼", "🪇", "🧶", "🐚", "🍓", "🌵", "🪻"];

const prompts = {
  easy: [
    "Pack my box with five dozen liquor jugs.", "Small steps make a long road feel shorter.",
    "Bright stars appear when the sky turns quiet.", "A warm cup can slow a busy morning.",
    "Keep your eyes up and your hands steady.", "Fresh bread makes the whole room feel kind.",
    "The little boat drifted past the green hill.", "Good ideas often start with a simple question.",
  ],
  medium: [
    "Good games reward patience, clear timing, and one more try.", "A curious mind can find a new path through familiar places.",
    "The quietest details often make the brightest stories memorable.", "Each small improvement gives your next attempt a better starting point.",
    "Rain tapped the window while the old record spun softly.", "Take a breath, find the rhythm, and let your fingers follow.",
    "A quick sketch turned an ordinary afternoon into a tiny adventure.", "The garden looked different after every passing shower.",
  ],
  hard: [
    "Precision matters: punctuation, spacing, and steady rhythm all count.", "By midnight, the observatory had mapped another 47 distant stars.",
    "Can you keep a calm pace when the challenge gets more complicated?", "She wrote, revised, and finally sent the note at 8:30 p.m.",
    "Three careful choices can change the shape of an entire strategy.", "Fast hands help, but accuracy is what keeps a great run alive.",
    "The tiny machine clicked twice, paused, then printed: READY!", "A good test balances speed, focus, and a little bit of nerve.",
  ],
};

function shuffle(items, random = Math.random) {
  const deck = items.slice();
  for (let i = deck.length - 1; i > 0; i -= 1) { const j = Math.floor(random() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
  return deck;
}

export function initSequence(root, options = {}) {
  root.innerHTML = `<div class="logic-game memory-game"><div class="logic-topline"><p class="logic-kicker">Remember the growing pattern</p><button class="button button-secondary" data-start type="button">Start sequence</button></div><p class="game-status" data-status role="status" aria-live="polite">Watch the lights, then repeat them.</p><div class="sequence-board" role="group" aria-label="Four sequence pads">${Array.from({ length: 4 }, (_, i) => `<button type="button" class="sequence-pad" data-pad="${i}" aria-label="Pad ${i + 1}" disabled>${i + 1}</button>`).join("")}</div><div class="match-stats"><span>Round <b data-round>0</b></span><span>Best <b data-best>0</b></span></div><p class="logic-help">Watch the lights, then repeat the pattern in order. Each round adds one step.</p></div>`;
  const status = root.querySelector("[data-status]"); const pads = [...root.querySelectorAll("[data-pad]")]; const roundNode = root.querySelector("[data-round]");
  let sequence = []; let inputIndex = 0; let round = 0; let mode = "ready"; let timers = new Set(); let destroyed = false; let best = getGameBestScore("sequence"); root.querySelector("[data-best]").textContent = best;
  const random = options.random || Math.random;
  function wait(fn, delay) { const id = setTimeout(() => { timers.delete(id); if (!destroyed) fn(); }, delay); timers.add(id); }
  function flash(index) { pads[index].classList.add("is-lit"); wait(() => pads[index].classList.remove("is-lit"), 310); }
  function showSequence() { mode = "showing"; inputIndex = 0; pads.forEach((pad) => pad.disabled = true); const beat = Math.max(340, 700 - round * 14); status.textContent = `Round ${round}: watch closely.`; sequence.forEach((index, i) => wait(() => flash(index), 420 + i * beat)); wait(() => { if (mode !== "showing") return; mode = "input"; pads.forEach((pad) => pad.disabled = false); status.textContent = "Your turn."; }, 420 + sequence.length * beat); }
  function nextRound() { round += 1; roundNode.textContent = round; sequence.push(Math.floor(random() * 4)); showSequence(); }
  function start() { sequence = []; round = 0; roundNode.textContent = "0"; nextRound(); }
  function click(event) { if (event.target.closest("[data-start]")) { timers.forEach(clearTimeout); timers.clear(); start(); return; } const pad = event.target.closest("[data-pad]"); if (!pad || mode !== "input") return; const index = Number(pad.dataset.pad); flash(index); if (index !== sequence[inputIndex]) { mode = "over"; pads.forEach((item) => item.disabled = true); const score = round - 1; best = saveGameBestScore("sequence", Math.max(best, score)); root.querySelector("[data-best]").textContent = best; status.textContent = `Pattern broken on round ${round}. Your best is ${best}.`; return; } inputIndex += 1; if (inputIndex === sequence.length) { mode = "between"; pads.forEach((item) => item.disabled = true); status.textContent = "Good memory. Next round…"; wait(nextRound, 520); } }
  root.addEventListener("click", click);
  return { start, restart: start, getResult: () => ({ round, sequence: sequence.slice(), mode }), destroy() { destroyed = true; timers.forEach(clearTimeout); timers.clear(); root.removeEventListener("click", click); } };
}

export function initMatchup(root, options = {}) {
  root.innerHTML = `<div class="logic-game memory-game"><div class="logic-topline"><p class="logic-kicker">Find all eight pairs</p><button class="button button-secondary" data-reset type="button">Shuffle cards</button></div><div class="arcade-scoreline"><span>Moves <b data-moves>0</b></span><span>Pairs <b data-pairs>0 / 8</b></span><span>Best <b data-best>0</b></span><span data-status role="status" aria-live="polite">Turn over any two cards.</span></div><div class="match-board" role="grid" aria-label="Sixteen memory cards"></div><p class="logic-help">Match all pairs in as few moves as you can.</p></div>`;
  const board = root.querySelector(".match-board"); const status = root.querySelector("[data-status]"); const movesNode = root.querySelector("[data-moves]"); const pairsNode = root.querySelector("[data-pairs]"); const bestNode = root.querySelector("[data-best]");
  let deck = []; let open = []; let matched = new Set(); let moves = 0; let lock = false; let timer = null; let destroyed = false; const random = options.random || Math.random;
  let previousDeck = "";
  let best = getGameBestScore("matchup"); bestNode.textContent = best;
  function draw() { board.innerHTML = deck.map((symbol, index) => { const visible = open.includes(index) || matched.has(index); return `<button type="button" class="match-card${visible ? " is-open" : ""}${matched.has(index) ? " is-matched" : ""}" role="gridcell" data-card="${index}" aria-label="Card ${index + 1}${visible ? `, ${symbol}` : ", face down"}"${visible || lock ? " disabled" : ""}>${visible ? symbol : "?"}</button>`; }).join(""); movesNode.textContent = moves; pairsNode.textContent = `${matched.size / 2} / 8`; }
  function reset() { clearTimeout(timer); timer = null; deck = generateMatchupDeck({ icons, random, previous: previousDeck }); previousDeck = deck.join("|"); open = []; matched = new Set(); moves = 0; lock = false; status.textContent = "Turn over any two cards."; draw(); }
  function click(event) { if (event.target.closest("[data-reset]")) return reset(); const card = event.target.closest("[data-card]"); if (!card || lock) return; const index = Number(card.dataset.card); if (open.includes(index) || matched.has(index)) return; open.push(index); draw(); if (open.length < 2) return; moves += 1; const [a, b] = open; if (deck[a] === deck[b]) { matched.add(a); matched.add(b); open = []; status.textContent = "A match."; if (matched.size === deck.length) { const score = Math.max(1, 1000 - (moves - 8) * 35); best = saveGameBestScore("matchup", score); bestNode.textContent = best; status.textContent = `All pairs found in ${moves} moves · score ${score}.`; } draw(); } else { lock = true; draw(); status.textContent = "Not a pair. Try to remember them."; timer = setTimeout(() => { timer = null; open = []; lock = false; draw(); }, 720); } }
  root.addEventListener("click", click); reset();
  return { restart: reset, getResult: () => ({ moves, matched: matched.size / 2 }), destroy() { destroyed = true; clearTimeout(timer); root.removeEventListener("click", click); } };
}

export function initTypeRush(root) {
  root.innerHTML = `<div class="logic-game typerush-game"><div class="logic-topline"><div class="arcade-actions"><label class="game-select-label">Level <select data-difficulty aria-label="Typing difficulty"><option value="easy">Easy</option><option value="medium" selected>Medium</option><option value="hard">Hard</option></select></label><button class="button button-secondary" data-run type="button">Start sprint</button><button class="button button-quiet" data-reset type="button">Restart</button></div></div><div class="arcade-scoreline type-stats"><span>WPM <b data-wpm>0</b></span><span>Best <b data-best>0</b></span><span>Accuracy <b data-accuracy>100%</b></span><span>Errors <b data-errors>0</b></span><span>Time <b data-time>60</b></span></div><div class="type-play-area"><div class="type-progress" aria-hidden="true"><span data-progress></span></div><p class="type-target" data-target aria-label="Typing prompt"></p><label class="type-input-label" for="typerush-input">Type the sentence shown above</label><input class="type-input" id="typerush-input" data-input autocomplete="off" autocapitalize="off" spellcheck="false" disabled><p class="game-status" data-status role="status" aria-live="polite">Choose a level and start when ready.</p></div><p class="logic-help">Type the displayed sentence. Your pace and accuracy update as you go.</p></div>`;
  const input = root.querySelector("[data-input]"); const target = root.querySelector("[data-target]"); const status = root.querySelector("[data-status]");
  const wpmNode = root.querySelector("[data-wpm]"); const timeNode = root.querySelector("[data-time]"); const accuracyNode = root.querySelector("[data-accuracy]"); const errorsNode = root.querySelector("[data-errors]"); const progressNode = root.querySelector("[data-progress]");
  const difficulty = root.querySelector("[data-difficulty]"); const runButton = root.querySelector("[data-run]"); const random = Math.random;
  let score = 0; let time = 60; let active = false; let paused = false; let timer = null; let destroyed = false; let prompt = ""; let promptIndex = 0; let deck = []; let recent = []; let errors = 0; let totalCorrect = 0; let totalKeypresses = 0; let correctKeypresses = 0; let best = getGameBestScore("typerush"); root.querySelector("[data-best]").textContent = best;
  function nextPrompt() {
    const pool = prompts[difficulty.value];
    deck = deck.filter((item) => pool.includes(item));
    if (!deck.length) deck = shuffle(pool.filter((item) => !recent.includes(item)), random);
    if (!deck.length) deck = shuffle(pool, random);
    prompt = deck.pop(); recent.push(prompt); recent = recent.slice(-3); promptIndex += 1; input.value = ""; renderPrompt();
  }
  function renderPrompt() {
    const typed = input.value; target.replaceChildren(...Array.from(prompt, (character, index) => {
      const span = document.createElement("span"); span.textContent = character;
      if (index < typed.length) span.className = typed[index] === character ? "is-correct" : "is-incorrect";
      else if (index === typed.length) span.className = "is-current";
      return span;
    }));
    const correct = Array.from(typed).reduce((count, character, index) => count + Number(character === prompt[index]), 0);
    accuracyNode.textContent = `${totalKeypresses ? Math.round(correctKeypresses / totalKeypresses * 100) : 100}%`;
    errorsNode.textContent = String(errors);
    progressNode.style.width = `${Math.min(100, correct / prompt.length * 100)}%`;
  }
  function updateWpm() { const typed = input.value; const correct = Array.from(typed).reduce((count, character, index) => count + Number(character === prompt[index]), 0); const seconds = Math.max(1, 60 - time); const wpm = Math.round((totalCorrect + correct) / 5 / (seconds / 60)); wpmNode.textContent = String(wpm); score = Math.max(score, wpm); }
  function finish() { active = false; paused = false; clearInterval(timer); timer = null; input.disabled = true; updateWpm(); best = saveGameBestScore("typerush", Math.max(best, Number(wpmNode.textContent) || 0)); root.querySelector("[data-best]").textContent = best; runButton.textContent = "Round complete"; runButton.disabled = true; status.textContent = `Sprint complete · ${wpmNode.textContent} WPM · ${accuracyNode.textContent} accuracy · ${errors} errors.`; }
  function setPaused(next) { paused = next; active = !next; input.disabled = next; runButton.textContent = next ? "Resume sprint" : "Pause sprint"; status.textContent = next ? "Paused. Resume when ready." : "Sprint resumed."; if (next) { clearInterval(timer); timer = null; } else timer = window.setInterval(second, 1000); }
  function second() { if (!active || destroyed) return; time -= 1; timeNode.textContent = String(time); updateWpm(); if (time <= 0) finish(); }
  function start() { if (active) return; if (paused) { setPaused(false); input.focus({ preventScroll: true }); return; } clearInterval(timer); score = 0; errors = 0; totalCorrect = 0; totalKeypresses = 0; correctKeypresses = 0; time = 60; promptIndex = 0; deck = []; timeNode.textContent = "60"; wpmNode.textContent = "0"; input.disabled = false; runButton.disabled = false; runButton.textContent = "Pause sprint"; active = true; paused = false; nextPrompt(); renderPrompt(); status.textContent = "Sprint live. Keep a steady pace."; input.focus({ preventScroll: true }); timer = window.setInterval(second, 1000); }
  function reset() { clearInterval(timer); timer = null; active = false; paused = false; score = 0; errors = 0; totalCorrect = 0; totalKeypresses = 0; correctKeypresses = 0; time = 60; promptIndex = 0; deck = []; input.value = ""; input.disabled = true; runButton.disabled = false; runButton.textContent = "Start sprint"; timeNode.textContent = "60"; wpmNode.textContent = "0"; status.textContent = "Choose a level and start when ready."; const fresh = prompts[difficulty.value].filter((item) => !recent.includes(item)); const options = fresh.length ? fresh : prompts[difficulty.value]; prompt = options[Math.floor(random() * options.length)]; renderPrompt(); }
  function onInput() { if (!active) return; if (input.value.length >= prompt.length && input.value === prompt) { totalCorrect += prompt.length; nextPrompt(); status.textContent = "Clean line. Next challenge."; } else if (input.value.length > prompt.length) input.value = input.value.slice(0, prompt.length); renderPrompt(); updateWpm(); }
  function onKey(event) { if (!active || event.ctrlKey || event.metaKey || event.altKey) return; if (event.key.length === 1 && input.value.length < prompt.length) { totalKeypresses += 1; if (event.key === prompt[input.value.length]) correctKeypresses += 1; else errors += 1; } }
  function onPaste(event) { event.preventDefault(); }
  function click(event) { if (event.target.closest("[data-reset]")) return reset(); if (event.target.closest("[data-run]")) { if (active) setPaused(true); else start(); } }
  function onVisibility() { if (document.hidden && active) setPaused(true); }
  function onDifficulty() { reset(); }
  root.addEventListener("click", click); input.addEventListener("keydown", onKey); input.addEventListener("input", onInput); input.addEventListener("paste", onPaste); difficulty.addEventListener("change", onDifficulty); document.addEventListener("visibilitychange", onVisibility); reset();
  return { start, pause() { if (active) setPaused(true); }, restart: reset, getResult: () => ({ wpm: Number(wpmNode.textContent), accuracy: accuracyNode.textContent, errors, time, active, paused }), destroy() { destroyed = true; clearInterval(timer); root.removeEventListener("click", click); input.removeEventListener("keydown", onKey); input.removeEventListener("input", onInput); input.removeEventListener("paste", onPaste); difficulty.removeEventListener("change", onDifficulty); document.removeEventListener("visibilitychange", onVisibility); } };
}
