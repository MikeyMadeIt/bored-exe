import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { games, categories } from "../js/games/registry.js";
import { filterAndSortGames } from "../js/games/catalog.js";
import { create2048State, move2048 } from "../js/games/2048-engine.js";
import {
  bestTicTacToeMove,
  connectWinner,
  createMinefield,
  dropConnectDisc,
  emptyConnectBoard,
  findLineWinner,
  revealMineCell,
  TIC_TAC_TOE_LINES,
} from "../js/games/engines.js";
import { createPongState, stepPongState } from "../js/games/arcade.js";
import { countSudokuSolutions, createWordHuntRound, generateMatchupDeck, generateSudokuPuzzle, WORD_BANK } from "../js/games/content.js";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

test("the catalog contains 16 unique playable games and artwork references", () => {
  assert.equal(games.length, 16);
  assert.equal(new Set(games.map((game) => game.id)).size, 16);
  assert.ok(games.every((game) => game.playable && game.art && game.instructions));
  assert.ok(categories.includes("Strategy"));
  for (const game of games) assert.ok(existsSync(resolve(root, `assets/games/${game.art}.svg`)), `${game.id} artwork is present`);
});

test("every catalog game has an exported player initializer", async () => {
  const modules = await Promise.all([
    import("../js/games/snake.js"), import("../js/games/2048.js"), import("../js/games/reflex.js"),
    import("../js/games/arcade.js"), import("../js/games/puzzles.js"), import("../js/games/memory.js"), import("../js/games/strategy.js"),
  ]);
  const names = ["initSnake", "init2048", "initReflex", "initBrickBreaker", "initSkybound", "initStarfall", "initPong", "initWhackAMole", "initMinesweeper", "initSudoku", "initWordHunt", "initSequence", "initMatchup", "initTypeRush", "initTicTacToe", "initConnectFour"];
  const exports = Object.assign({}, ...modules);
  for (const name of names) assert.equal(typeof exports[name], "function", `${name} is exported`);
});

test("search and category/difficulty filters combine and sort", () => {
  const found = filterAndSortGames(games, { query: "computer", category: "Strategy", difficulty: "Easy", sort: "name" });
  assert.deepEqual(found.map((game) => game.id), ["tic-tac-toe"]);
  assert.equal(filterAndSortGames(games, { category: "Arcade", difficulty: "Medium" }).length, 2);
});

test("hard Tic-Tac-Toe AI takes a win and blocks an immediate loss", () => {
  assert.equal(bestTicTacToeMove(["O", "O", null, "X", "X", null, null, null, null]), 2);
  assert.equal(bestTicTacToeMove(["X", "X", null, "O", null, null, null, null, null]), 2);
  assert.equal(findLineWinner(["O", "O", "O", null, null, null, null, null, null], TIC_TAC_TOE_LINES).player, "O");
});

test("Connect Four observes gravity, rejects full columns, and finds four", () => {
  let board = emptyConnectBoard();
  for (const player of ["X", "O", "X", "O", "X", "O"]) {
    const result = dropConnectDisc(board, 0, player);
    assert.ok(result);
    board = result.board;
    if (player === "X" && result.winner) assert.equal(result.winner.length, 4);
  }
  assert.equal(dropConnectDisc(board, 0, "O"), null);
  board = emptyConnectBoard();
  let result;
  for (const column of [0, 1, 2, 3]) result = dropConnectDisc(board, column, "X"), board = result.board;
  assert.equal(result.winner.length, 4);
  for (const line of [
    [[5, 1], [4, 1], [3, 1], [2, 1]],
    [[5, 0], [4, 1], [3, 2], [2, 3]],
    [[2, 0], [3, 1], [4, 2], [5, 3]],
  ]) {
    const cells = emptyConnectBoard();
    for (const [row, column] of line) cells[row][column] = "O";
    assert.equal(connectWinner(cells, line[0][0], line[0][1], "O").length, 4);
  }
});

test("Minesweeper keeps the first reveal safe and floods empty neighbors", () => {
  const field = createMinefield({ rows: 5, columns: 5, mines: 4, safeIndex: 0, random: () => 0.25 });
  assert.notEqual(field.values[0], -1);
  const result = revealMineCell(field, 0);
  assert.equal(result.hitMine, false);
  assert.ok(field.revealed[0]);
  assert.equal(revealMineCell(field, 0).changed, false);
});

test("2048 merges once per move and detects a no-op", () => {
  const state = create2048State(0, () => 0);
  state.board = [[2, 2, 2, 2], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]];
  const result = move2048(state, "left", () => 0.99);
  assert.equal(result.moved, true);
  assert.deepEqual(state.board[0], [4, 4, 0, 0]);
  assert.equal(state.score, 8);
  const stuck = { ...state, board: [[2, 4, 8, 16], [4, 8, 16, 32], [8, 16, 32, 64], [16, 32, 64, 128]], status: "playing" };
  assert.equal(move2048(stuck, "left", () => 0.99).moved, false);
});

test("Pong paddle contact reverses ball direction instead of missing the paddle", () => {
  const state = createPongState();
  state.player = 100; state.x = 39; state.y = 134; state.vx = -240; state.vy = 0;
  let ended = false;
  stepPongState(state, 0.04, new Set(), { setScore() {}, end() { ended = true; } });
  assert.ok(state.vx > 0);
  assert.equal(ended, false);
});

test("Word Hunt creates a valid five-letter grid and avoids recently used words", () => {
  const first = createWordHuntRound({ recent: WORD_BANK.slice(0, 12) });
  assert.equal(first.words.length, 5);
  assert.ok(first.words.every((word) => word.length === 5 && !WORD_BANK.slice(0, 12).includes(word)));
  for (const [wordIndex, path] of first.placements.entries()) {
    assert.equal(path.map((cell) => first.cells[cell]).join(""), first.words[wordIndex]);
  }
  assert.equal(first.cells.length, 81);
});

test("generated Sudoku rounds have valid solutions and difficulty-sized clue sets", () => {
  const random = () => Math.random();
  for (const difficulty of ["easy", "medium", "hard"]) {
    const { puzzle, solution, blanks } = generateSudokuPuzzle({ difficulty, random });
    assert.equal(solution.length, 81);
    for (let row = 0; row < 9; row += 1) assert.deepEqual(new Set(solution.slice(row * 9, row * 9 + 9)), new Set([1, 2, 3, 4, 5, 6, 7, 8, 9]));
    for (let column = 0; column < 9; column += 1) assert.deepEqual(new Set(solution.filter((_, index) => index % 9 === column)), new Set([1, 2, 3, 4, 5, 6, 7, 8, 9]));
    assert.ok(puzzle.every((number, index) => !number || number === solution[index]));
    assert.ok(blanks >= ({ easy: 34, medium: 44, hard: 50 })[difficulty]);
    assert.equal(countSudokuSolutions(puzzle), 1);
  }
});

test("Matchup decks contain eight pairs and avoid the previous arrangement", () => {
  const icons = Array.from({ length: 16 }, (_, index) => `icon-${index}`);
  const first = generateMatchupDeck({ icons });
  const second = generateMatchupDeck({ icons, previous: first.join("|") });
  assert.equal(first.length, 16);
  assert.equal(new Set(first).size, 8);
  assert.ok([...new Set(first)].every((icon) => first.filter((value) => value === icon).length === 2));
  assert.notEqual(second.join("|"), first.join("|"));
});
