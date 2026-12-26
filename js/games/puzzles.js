import { createMinefield, revealMineCell } from "./engines.js";
import { getGameBestScore, saveGameBestScore } from "../services/storage.js";

const words = ["SNAKE", "PADDLE", "TILE", "STAR", "GAME"];
const wordLetters = [
  ["S", "N", "A", "K", "E"],
  ["P", "A", "D", "D", "L", "E"],
  ["T", "I", "L", "E"],
  ["S", "T", "A", "R"],
  ["G", "A", "M", "E"],
];
const wordPositions = [
  [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4]],
  [[1, 6], [2, 6], [3, 6], [4, 6], [5, 6], [6, 6]],
  [[2, 0], [2, 1], [2, 2], [2, 3]],
  [[4, 0], [4, 1], [4, 2], [4, 3]],
  [[6, 1], [6, 2], [6, 3], [6, 4]],
];

export function initMinesweeper(root, options = {}) {
  root.innerHTML = `<div class="logic-game puzzle-game"><div class="logic-topline"><p class="logic-kicker">A calm field of clues</p><button class="button button-secondary" data-reset type="button">New field</button></div><div class="arcade-scoreline"><span>Mines <b data-mines>10</b></span><span data-status role="status" aria-live="polite">First click is safe.</span></div><div class="mine-board" role="grid" aria-label="Minesweeper 9 by 9 board"></div><p class="logic-help">Tap to reveal · right-click or long press to flag. Reveal every safe tile.</p></div>`;
  const boardNode = root.querySelector(".mine-board"); const status = root.querySelector("[data-status]"); const minesNode = root.querySelector("[data-mines]");
  let field = null; let ended = false; let startedAt = 0; let timer = null; let holdTimer = null; let suppressedClick = -1; let destroyed = false;
  const random = options.random || Math.random;
  function newField() { field = createMinefield({ rows: 9, columns: 9, mines: 10, random }); ended = false; startedAt = 0; clearInterval(timer); timer = null; status.textContent = "First click is safe."; minesNode.textContent = "10"; draw(); }
  function draw() {
    if (!field) return;
    boardNode.innerHTML = field.values.map((value, index) => {
      const revealed = field.revealed[index]; const flagged = field.flagged[index];
      const content = flagged ? "⚑" : revealed && value === -1 ? "✹" : revealed && value ? value : "";
      return `<button type="button" role="gridcell" class="mine-cell${revealed ? " is-revealed" : ""}${value > 0 && revealed ? ` number-${value}` : ""}${value === -1 && revealed ? " is-mine" : ""}" data-cell="${index}" aria-label="${flagged ? "Flagged" : revealed ? value === -1 ? "Mine" : `Revealed ${value || "empty"}` : "Covered"} cell ${index + 1}"${revealed || ended ? " disabled" : ""}>${content}</button>`;
    }).join("");
  }
  function finish(win) { ended = true; clearInterval(timer); timer = null; if (win) { const seconds = Math.max(1, Math.round((Date.now() - startedAt) / 1000)); saveGameBestScore("minesweeper", Math.max(1, 1000 - seconds)); status.textContent = `Field cleared in ${seconds}s. Nice work.`; } else { field.values.forEach((value, index) => { if (value === -1) field.revealed[index] = true; }); status.textContent = "Mine found. Try a new field."; } draw(); }
  function onClick(event) {
    if (event.target.closest("[data-reset]")) return newField();
    const cell = event.target.closest("[data-cell]"); if (!cell || ended) return;
    const index = Number(cell.dataset.cell);
    if (!field.started) { field = createMinefield({ rows: 9, columns: 9, mines: 10, safeIndex: index, random }); startedAt = Date.now(); timer = window.setInterval(() => { if (!destroyed && !ended) status.textContent = `Playing · ${Math.round((Date.now() - startedAt) / 1000)}s`; }, 1000); }
    const result = revealMineCell(field, index); if (result.hitMine || result.won) finish(result.won); else draw();
  }
  function onContext(event) { const cell = event.target.closest("[data-cell]"); if (!cell || ended) return; event.preventDefault(); const index = Number(cell.dataset.cell); if (field.revealed[index]) return; field.flagged[index] = !field.flagged[index]; minesNode.textContent = String(field.mines - field.flagged.filter(Boolean).length); draw(); }
  function onPointerDown(event) { const cell = event.target.closest("[data-cell]"); if (!cell || event.pointerType === "mouse") return; const index = Number(cell.dataset.cell); holdTimer = window.setTimeout(() => { holdTimer = null; suppressedClick = index; onContext({ target: cell, preventDefault: () => {} }); }, 480); }
  function onPointerEnd() { clearTimeout(holdTimer); holdTimer = null; }
  function onGridClick(event) { const cell = event.target.closest("[data-cell]"); if (cell && Number(cell.dataset.cell) === suppressedClick) { suppressedClick = -1; event.preventDefault(); return; } onClick(event); }
  root.addEventListener("click", onGridClick); root.addEventListener("contextmenu", onContext); root.addEventListener("pointerdown", onPointerDown); root.addEventListener("pointerup", onPointerEnd); root.addEventListener("pointercancel", onPointerEnd); newField();
  return { restart: newField, getResult: () => ({ field, ended }), destroy() { destroyed = true; clearInterval(timer); clearTimeout(holdTimer); root.removeEventListener("click", onGridClick); root.removeEventListener("contextmenu", onContext); root.removeEventListener("pointerdown", onPointerDown); root.removeEventListener("pointerup", onPointerEnd); root.removeEventListener("pointercancel", onPointerEnd); } };
}

const SUDOKU = [
  { puzzle: "530070000600195000098000060800060003400803001700020006060000280000419005000080079", solution: "534678912672195348198342567859761423426853791713924856961537284287419635345286179" },
  { puzzle: "000260701680070090190004500820100040004602900050003028009300074040050036703018000", solution: "435269781682571493197834562826195347374682915951743628519326874248957136763418259" },
];
export function initSudoku(root, options = {}) {
  root.innerHTML = `<div class="logic-game puzzle-game"><div class="logic-topline"><p class="logic-kicker">A fresh 9 × 9 puzzle</p><div class="arcade-actions"><button class="button button-secondary" data-check type="button">Check</button><button class="button button-quiet" data-reset type="button">New puzzle</button></div></div><div class="arcade-scoreline"><span>Solved <b data-best>${getGameBestScore("sudoku")}</b></span><span data-status role="status" aria-live="polite">Select a square, then choose a number.</span></div><div class="sudoku-board" role="grid" aria-label="Sudoku puzzle"></div><div class="sudoku-numbers" role="group" aria-label="Enter a number"></div><p class="logic-help">Use the number buttons or keyboard 1–9. Select an editable square to clear it with Backspace.</p></div>`;
  const boardNode = root.querySelector(".sudoku-board"); const numbersNode = root.querySelector(".sudoku-numbers"); const status = root.querySelector("[data-status]");
  let puzzleIndex = Math.floor((options.random || Math.random)() * SUDOKU.length); let puzzle = ""; let solution = ""; let values = []; let selected = -1; let fixed = []; let completed = false;
  function render() {
    boardNode.innerHTML = values.map((value, index) => `<button type="button" role="gridcell" class="sudoku-cell${fixed[index] ? " is-fixed" : ""}${selected === index ? " is-selected" : ""}" data-cell="${index}" aria-label="Row ${Math.floor(index / 9) + 1}, column ${index % 9 + 1}, ${value || "empty"}"${fixed[index] ? " disabled" : ""}>${value || ""}</button>`).join("");
    numbersNode.innerHTML = Array.from({ length: 9 }, (_, number) => `<button type="button" class="button button-secondary" data-number="${number + 1}">${number + 1}</button>`).join("");
  }
  function newPuzzle() { puzzleIndex = (puzzleIndex + 1) % SUDOKU.length; puzzle = SUDOKU[puzzleIndex].puzzle; solution = SUDOKU[puzzleIndex].solution; values = [...puzzle].map(Number); fixed = [...puzzle].map((n) => n !== "0"); selected = -1; completed = false; status.textContent = "Select a square, then choose a number."; render(); }
  function markSolved() { completed = true; status.textContent = "Solved. Every row, column, and box checks out."; const best = saveGameBestScore("sudoku", getGameBestScore("sudoku") + 1); root.querySelector("[data-best]").textContent = best; }
  function place(number) { if (selected < 0 || fixed[selected] || completed) return; values[selected] = number; render(); if (values.every((value, index) => value === Number(solution[index]))) markSolved(); }
  function check() { if (completed) return; const errors = values.reduce((sum, value, index) => sum + Number(value && value !== Number(solution[index])), 0); if (!errors && values.every(Boolean)) return markSolved(); status.textContent = errors ? `${errors} square${errors === 1 ? "" : "s"} need another look.` : "So far, so good. Keep going."; }
  function click(event) { if (event.target.closest("[data-reset]")) return newPuzzle(); if (event.target.closest("[data-check]")) return check(); const cell = event.target.closest("[data-cell]"); if (cell) { selected = Number(cell.dataset.cell); status.textContent = "Choose a number."; render(); return; } const number = event.target.closest("[data-number]"); if (number) place(Number(number.dataset.number)); }
  function key(event) { if (event.target.closest?.("input, select, textarea")) return; if (/^[1-9]$/.test(event.key)) place(Number(event.key)); else if ((event.key === "Backspace" || event.key === "Delete") && selected >= 0 && !fixed[selected]) { values[selected] = 0; render(); } }
  root.addEventListener("click", click); document.addEventListener("keydown", key); newPuzzle();
  return { restart: newPuzzle, getResult: () => ({ values: values.slice(), selected }), destroy() { root.removeEventListener("click", click); document.removeEventListener("keydown", key); } };
}

export function initWordHunt(root, options = {}) {
  root.innerHTML = `<div class="logic-game puzzle-game word-game"><div class="logic-topline"><p class="logic-kicker">Five hidden words</p><button class="button button-secondary" data-reset type="button">New grid</button></div><div class="arcade-scoreline"><span>Found <b data-found>0 / 5</b></span><span>Time <b data-time>90</b></span></div><p class="game-status" data-status role="status" aria-live="polite">Drag across a word in any direction.</p><div class="word-layout"><div class="word-board" role="grid" aria-label="Word hunt letter grid"></div><div class="word-list"></div></div><p class="logic-help">Press a first letter and drag to the last. Words run horizontally, vertically, or diagonally.</p></div>`;
  const board = root.querySelector(".word-board"); const list = root.querySelector(".word-list"); const status = root.querySelector("[data-status]"); const foundNode = root.querySelector("[data-found]"); const timeNode = root.querySelector("[data-time]");
  let found = new Set(); let started = false; let ended = false; let seconds = 90; let timer = null; let first = null; let marked = new Set(); let cells = Array(49).fill("E");
  const random = options.random || Math.random;
  function makeGrid() { cells = Array.from({ length: 49 }, () => "ABCDEFGHIJKLMNOPQRSTUVWXYZ"[Math.floor(random() * 26)]); wordPositions.forEach((positions, wi) => positions.forEach(([row, col], i) => { cells[row * 7 + col] = wordLetters[wi][i]; })); }
  function draw() { const foundCells = new Set([...found].flatMap((wordIndex) => wordPositions[wordIndex].map(([row, column]) => row * 7 + column))); board.innerHTML = cells.map((letter, i) => `<button type="button" class="word-cell${marked.has(i) || foundCells.has(i) ? " is-found" : ""}" data-cell="${i}" aria-label="${letter}, row ${Math.floor(i / 7) + 1}, column ${i % 7 + 1}">${letter}</button>`).join(""); list.innerHTML = words.map((word, i) => `<span class="word-item${found.has(i) ? " is-found" : ""}">${found.has(i) ? "✓ " : ""}${word}</span>`).join(""); foundNode.textContent = `${found.size} / 5`; }
  function finish() { ended = true; clearInterval(timer); timer = null; status.textContent = found.size === 5 ? `All words found with ${seconds}s to spare.` : "Time’s up. Start a fresh grid and try again."; }
  function reset() { clearInterval(timer); timer = null; found = new Set(); marked = new Set(); first = null; started = false; ended = false; seconds = 90; timeNode.textContent = seconds; status.textContent = "Drag across a word in any direction."; makeGrid(); draw(); }
  function startClock() { if (started || ended) return; started = true; timer = window.setInterval(() => { seconds -= 1; timeNode.textContent = seconds; if (seconds <= 0) finish(); }, 1000); }
  function highlight() { board.querySelectorAll("[data-cell]").forEach((cell) => cell.classList.toggle("is-found", marked.has(Number(cell.dataset.cell)))); }
  function onDown(event) { const cell = event.target.closest("[data-cell]"); if (!cell || ended) return; startClock(); first = Number(cell.dataset.cell); marked = new Set([first]); highlight(); }
  function onMove(event) { if (ended || first === null || !(event.buttons & 1)) return; const target = document.elementFromPoint(event.clientX, event.clientY)?.closest?.("[data-cell]"); if (!target) return; const index = Number(target.dataset.cell); const dy = Math.floor(index / 7) - Math.floor(first / 7); const dx = index % 7 - first % 7; const steps = Math.max(Math.abs(dx), Math.abs(dy)); if (!steps || (dx !== 0 && dy !== 0 && Math.abs(dx) !== Math.abs(dy))) return; const sx = Math.sign(dx); const sy = Math.sign(dy); marked = new Set(Array.from({ length: steps + 1 }, (_, k) => (Math.floor(first / 7) + sy * k) * 7 + (first % 7) + sx * k)); highlight(); }
  function onUp() { if (ended || first === null) return; const selected = [...marked]; const forward = selected.map((index) => cells[index]).join(""); const reverse = [...forward].reverse().join(""); const match = words.findIndex((word, index) => !found.has(index) && (word === forward || word === reverse)); if (match >= 0) { found.add(match); status.textContent = `${words[match]} found.`; if (found.size === 5) { saveGameBestScore("word-hunt", Math.max(seconds, getGameBestScore("word-hunt"))); finish(); } } else status.textContent = "Keep searching."; first = null; marked.clear(); draw(); }
  function onResetClick(event) { if (event.target.closest("[data-reset]")) reset(); }
  root.addEventListener("pointerdown", onDown); root.addEventListener("pointermove", onMove); root.addEventListener("pointerup", onUp); root.addEventListener("click", onResetClick); reset();
  return { restart: reset, getResult: () => ({ found: [...found], seconds }), destroy() { clearInterval(timer); root.removeEventListener("pointerdown", onDown); root.removeEventListener("pointermove", onMove); root.removeEventListener("pointerup", onUp); root.removeEventListener("click", onResetClick); } };
}
