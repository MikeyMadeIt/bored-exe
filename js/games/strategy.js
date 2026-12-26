import {
  bestTicTacToeMove,
  dropConnectDisc,
  emptyConnectBoard,
  findLineWinner,
  TIC_TAC_TOE_LINES,
} from "./engines.js";
import { getGameBestScore, saveGameBestScore } from "../services/storage.js";

function makeControls({ modes = true, difficulty = true, pause = false } = {}) {
  return `<div class="mini-game-toolbar">
    ${modes ? '<label>Mode <select data-mode><option value="cpu">vs computer</option><option value="local">2 players</option></select></label>' : ""}
    ${difficulty ? '<label>Level <select data-level><option value="easy">Easy</option><option value="hard">Hard</option></select></label>' : ""}
    ${pause ? '<button class="button button-secondary" type="button" data-pause>Pause</button>' : ""}
    <button class="button button-secondary" type="button" data-reset>New round</button>
  </div>`;
}

export function initTicTacToe(root, options = {}) {
  root.innerHTML = `<div class="logic-game strategy-game"><div class="logic-topline"><p class="logic-kicker">Three in a row</p>${makeControls()}</div>
    <div class="match-stats"><span>Wins <b data-wins>0</b></span><span>Best <b data-record>${getGameBestScore("tic-tac-toe")}</b></span><span>Draws <b data-draws>0</b></span><span>Losses <b data-losses>0</b></span></div>
    <p class="game-status" data-status role="status" aria-live="polite">Choose a square to begin.</p>
    <div class="ttt-board" role="grid" aria-label="Tic-Tac-Toe board"></div>
    <p class="logic-help">Choose local play for a second person, or try the computer on hard for optimal play.</p></div>`;
  const boardNode = root.querySelector(".ttt-board");
  const status = root.querySelector("[data-status]");
  const mode = root.querySelector("[data-mode]");
  const level = root.querySelector("[data-level]");
  const stats = { wins: 0, draws: 0, losses: 0 };
  let board = Array(9).fill(null);
  let current = "X";
  let locked = false;
  let destroyed = false;
  let timers = new Set();
  const random = options.random || Math.random;

  function later(callback, delay) {
    const id = window.setTimeout(() => { timers.delete(id); if (!destroyed) callback(); }, delay);
    timers.add(id);
  }
  function render(winner = null) {
    boardNode.innerHTML = board.map((mark, index) => `<button class="ttt-cell${winner?.line.includes(index) ? " is-winning" : ""}" type="button" role="gridcell" data-cell="${index}" aria-label="Square ${index + 1}${mark ? `, ${mark}` : ", empty"}"${mark || locked ? " disabled" : ""}>${mark || ""}</button>`).join("");
    window.lucide?.createIcons({ attrs: { "stroke-width": 1.8 } });
  }
  function finish(winner, draw) {
    locked = true;
    if (draw) { stats.draws += 1; status.textContent = "A draw. Nicely blocked."; }
    else {
      if (winner.player === "X") stats.wins += 1;
      else stats.losses += 1;
      status.textContent = winner.player === "X" ? "Three in a row. You got it." : "Computer takes the round.";
      render(winner);
      const score = winner.player === "X" ? stats.wins : stats.losses;
      saveGameBestScore("tic-tac-toe", Math.max(score, getGameBestScore("tic-tac-toe")));
      root.querySelector("[data-record]").textContent = getGameBestScore("tic-tac-toe");
    }
    root.querySelector("[data-wins]").textContent = stats.wins;
    root.querySelector("[data-draws]").textContent = stats.draws;
    root.querySelector("[data-losses]").textContent = stats.losses;
    render(draw ? null : winner);
  }
  function play(index, player) {
    if (destroyed || locked || board[index]) return;
    board[index] = player;
    const winner = findLineWinner(board, TIC_TAC_TOE_LINES);
    if (winner) return finish(winner, false);
    if (board.every(Boolean)) return finish(null, true);
    current = player === "X" ? "O" : "X";
    render();
    if (mode.value === "local") status.textContent = `${current}'s turn`;
    else if (current === "O") {
      locked = true;
      status.textContent = "Computer is thinking…";
      later(() => {
        let index;
        if (level.value === "hard") index = bestTicTacToeMove(board.slice());
        else {
          const choices = board.flatMap((mark, cell) => mark ? [] : [cell]);
          index = choices[Math.floor(random() * choices.length)];
        }
        locked = false;
        if (index !== undefined) play(index, "O");
      }, 180);
    }
  }
  function reset() {
    for (const timer of timers) window.clearTimeout(timer);
    timers.clear();
    board = Array(9).fill(null); current = "X"; locked = false;
    status.textContent = "Your turn (X).";
    render();
  }
  function click(event) {
    if (event.target.closest("[data-reset]")) return reset();
    const cell = event.target.closest("[data-cell]");
    if (!cell) return;
    play(Number(cell.dataset.cell), current);
  }
  function changeMode() { reset(); status.textContent = mode.value === "local" ? "X starts." : "Your turn (X)."; }
  function onKey(event) {
    if (event.target.closest?.("select, input, textarea")) return;
    if (/^[1-9]$/.test(event.key)) { event.preventDefault(); play(Number(event.key) - 1, current); }
  }
  root.addEventListener("click", click);
  document.addEventListener("keydown", onKey);
  mode.addEventListener("change", changeMode);
  level.addEventListener("change", reset);
  reset();
  return { restart: reset, getResult: () => ({ board: board.slice(), stats: { ...stats } }), destroy() { destroyed = true; timers.forEach(window.clearTimeout); timers.clear(); root.removeEventListener("click", click); document.removeEventListener("keydown", onKey); mode.removeEventListener("change", changeMode); level.removeEventListener("change", reset); } };
}

function connectCpuMove(board, difficulty) {
  const legal = board[0].flatMap((cell, column) => cell ? [] : [column]);
  if (!legal.length) return -1;
  const winningColumn = (player) => legal.find((column) => dropConnectDisc(board, column, player)?.winner);
  const win = winningColumn("O");
  if (win !== undefined) return win;
  const block = winningColumn("X");
  if (block !== undefined) return block;
  if (difficulty === "easy") return legal[Math.floor(Math.random() * legal.length)];
  const center = legal.includes(3) ? 3 : legal.sort((a, b) => Math.abs(a - 3) - Math.abs(b - 3))[0];
  return center;
}

export function initConnectFour(root) {
  root.innerHTML = `<div class="logic-game strategy-game"><div class="logic-topline"><p class="logic-kicker">Four in a row</p>${makeControls()}</div>
    <div class="match-stats"><span>Wins <b data-wins>0</b></span><span>Best <b data-record>${getGameBestScore("connect-four")}</b></span><span>Draws <b data-draws>0</b></span><span>Losses <b data-losses>0</b></span></div>
    <p class="game-status" data-status role="status" aria-live="polite">Choose a column to drop a disc.</p>
    <div class="connect-board" role="grid" aria-label="Connect Four board"></div>
    <p class="logic-help">Red goes first. Click a column or press 1–7. Block a line before the board fills.</p></div>`;
  const boardNode = root.querySelector(".connect-board");
  const status = root.querySelector("[data-status]");
  const mode = root.querySelector("[data-mode]");
  const level = root.querySelector("[data-level]");
  const stats = { wins: 0, draws: 0, losses: 0 };
  let board = emptyConnectBoard();
  let current = "X";
  let locked = false;
  let destroyed = false;
  let timer = null;
  function render(winning = []) {
    const winners = new Set(winning.map(({ row, column }) => row * 7 + column));
    boardNode.innerHTML = `<div class="connect-columns">${Array.from({ length: 7 }, (_, column) => `<button type="button" class="connect-drop" data-column="${column}" aria-label="Drop disc in column ${column + 1}"${locked || board[0][column] ? " disabled" : ""}>↓</button>`).join("")}</div>` + board.flatMap((row, y) => row.map((cell, x) => `<span class="connect-cell ${cell ? `disc-${cell.toLowerCase()}` : ""}${winners.has(y * 7 + x) ? " is-winning" : ""}" role="gridcell" aria-label="Row ${y + 1}, column ${x + 1}${cell ? `, ${cell}` : ", empty"}"></span>`)).join("");
  }
  function reset() {
    if (timer) window.clearTimeout(timer);
    timer = null; board = emptyConnectBoard(); current = "X"; locked = false;
    status.textContent = "Red starts. Choose a column."; render();
  }
  function finish(winner, draw, winning = []) {
    locked = true;
    if (draw) { stats.draws += 1; status.textContent = "The board is full. It’s a draw."; }
    else {
      if (winner === "X") stats.wins += 1; else stats.losses += 1;
      status.textContent = winner === "X" ? "Four connected. You win!" : "Computer connected four.";
      saveGameBestScore("connect-four", Math.max(stats.wins, getGameBestScore("connect-four")));
      root.querySelector("[data-record]").textContent = getGameBestScore("connect-four");
    }
    root.querySelector("[data-wins]").textContent = stats.wins;
    root.querySelector("[data-draws]").textContent = stats.draws;
    root.querySelector("[data-losses]").textContent = stats.losses;
    render(winning);
  }
  function play(column, player) {
    if (locked || destroyed) return;
    const result = dropConnectDisc(board, column, player);
    if (!result) return;
    board = result.board;
    render(result.winner || []);
    if (result.winner) return finish(player, false, result.winner);
    if (result.draw) return finish(null, true);
    current = player === "X" ? "O" : "X";
    if (mode.value === "local") status.textContent = `${current === "X" ? "Red" : "Yellow"} to play.`;
    else if (current === "O") {
      locked = true; status.textContent = "Computer is thinking…"; render();
      timer = window.setTimeout(() => {
        timer = null;
        if (destroyed) return;
        locked = false;
        const choice = connectCpuMove(board, level.value);
        if (choice >= 0) play(choice, "O");
      }, 230);
    }
  }
  function click(event) {
    if (event.target.closest("[data-reset]")) return reset();
    const target = event.target.closest("[data-column]");
    if (target) play(Number(target.dataset.column), current);
  }
  function onKey(event) { if (event.target.closest?.("select, input, textarea")) return; if (/^[1-7]$/.test(event.key)) { event.preventDefault(); play(Number(event.key) - 1, current); } }
  root.addEventListener("click", click);
  document.addEventListener("keydown", onKey);
  mode.addEventListener("change", reset);
  level.addEventListener("change", reset);
  reset();
  return { restart: reset, getResult: () => ({ board: board.map((row) => row.slice()), stats: { ...stats } }), destroy() { destroyed = true; if (timer) window.clearTimeout(timer); root.removeEventListener("click", click); document.removeEventListener("keydown", onKey); mode.removeEventListener("change", reset); level.removeEventListener("change", reset); } };
}
