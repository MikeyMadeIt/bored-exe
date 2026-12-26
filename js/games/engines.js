export const TIC_TAC_TOE_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

export function findLineWinner(board, lines) {
  for (const line of lines) {
    const [first, second, third] = line.map((index) => board[index]);
    if (first && first === second && first === third) return { player: first, line };
  }
  return null;
}

export function ticTacToeMove(board, player, index) {
  if (!Number.isInteger(index) || index < 0 || index >= 9 || board[index]) return null;
  const next = board.slice();
  next[index] = player;
  const winner = findLineWinner(next, TIC_TAC_TOE_LINES);
  return { board: next, winner, draw: !winner && next.every(Boolean) };
}

function scoreTicTacToe(board, maximizing, depth) {
  const winner = findLineWinner(board, TIC_TAC_TOE_LINES);
  if (winner?.player === "O") return 10 - depth;
  if (winner?.player === "X") return depth - 10;
  if (board.every(Boolean)) return 0;
  const player = maximizing ? "O" : "X";
  let best = maximizing ? -Infinity : Infinity;
  for (let index = 0; index < board.length; index += 1) {
    if (board[index]) continue;
    board[index] = player;
    const score = scoreTicTacToe(board, !maximizing, depth + 1);
    board[index] = null;
    best = maximizing ? Math.max(best, score) : Math.min(best, score);
  }
  return best;
}

export function bestTicTacToeMove(board) {
  let bestScore = -Infinity;
  let bestMoves = [];
  for (let index = 0; index < board.length; index += 1) {
    if (board[index]) continue;
    board[index] = "O";
    const score = scoreTicTacToe(board, false, 1);
    board[index] = null;
    if (score > bestScore) {
      bestScore = score;
      bestMoves = [index];
    } else if (score === bestScore) bestMoves.push(index);
  }
  return bestMoves[Math.floor(Math.random() * bestMoves.length)] ?? -1;
}

export const CONNECT_ROWS = 6;
export const CONNECT_COLUMNS = 7;
export function emptyConnectBoard() {
  return Array.from({ length: CONNECT_ROWS }, () => Array(CONNECT_COLUMNS).fill(null));
}

export function dropConnectDisc(board, column, player) {
  if (!Number.isInteger(column) || column < 0 || column >= CONNECT_COLUMNS) return null;
  for (let row = CONNECT_ROWS - 1; row >= 0; row -= 1) {
    if (!board[row][column]) {
      const next = board.map((cells) => cells.slice());
      next[row][column] = player;
      return { board: next, row, column, winner: connectWinner(next, row, column, player), draw: next[0].every(Boolean) };
    }
  }
  return null;
}

export function connectWinner(board, row, column, player) {
  const directions = [[0, 1], [1, 0], [1, 1], [1, -1]];
  for (const [dy, dx] of directions) {
    const cells = [{ row, column }];
    for (const sign of [-1, 1]) {
      let y = row + dy * sign;
      let x = column + dx * sign;
      while (y >= 0 && y < CONNECT_ROWS && x >= 0 && x < CONNECT_COLUMNS && board[y][x] === player) {
        cells.push({ row: y, column: x });
        y += dy * sign;
        x += dx * sign;
      }
    }
    if (cells.length >= 4) return cells;
  }
  return null;
}

export function createMinefield({ rows = 9, columns = 9, mines = 10, safeIndex, random = Math.random } = {}) {
  const total = rows * columns;
  if (!Number.isInteger(total) || mines < 1 || mines >= total) throw new RangeError("Invalid minefield size");
  const candidates = Array.from({ length: total }, (_, index) => index).filter((index) => index !== safeIndex);
  for (let index = candidates.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1));
    [candidates[index], candidates[swap]] = [candidates[swap], candidates[index]];
  }
  const mineSet = new Set(candidates.slice(0, mines));
  const values = Array.from({ length: total }, (_, index) => {
    if (mineSet.has(index)) return -1;
    const row = Math.floor(index / columns);
    const column = index % columns;
    let count = 0;
    for (let dy = -1; dy <= 1; dy += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        if (!dy && !dx) continue;
        const y = row + dy;
        const x = column + dx;
        if (y >= 0 && y < rows && x >= 0 && x < columns && mineSet.has(y * columns + x)) count += 1;
      }
    }
    return count;
  });
  return { rows, columns, mines, values, revealed: Array(total).fill(false), flagged: Array(total).fill(false), started: false };
}

export function revealMineCell(field, index) {
  if (!Number.isInteger(index) || index < 0 || index >= field.values.length || field.flagged[index] || field.revealed[index]) return { changed: false, hitMine: false, won: false };
  field.started = true;
  const pending = [index];
  let hitMine = false;
  while (pending.length) {
    const current = pending.pop();
    if (field.revealed[current] || field.flagged[current]) continue;
    field.revealed[current] = true;
    if (field.values[current] === -1) {
      hitMine = true;
      continue;
    }
    if (field.values[current] !== 0) continue;
    const row = Math.floor(current / field.columns);
    const column = current % field.columns;
    for (let dy = -1; dy <= 1; dy += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        const y = row + dy;
        const x = column + dx;
        const neighbor = y * field.columns + x;
        if (y >= 0 && y < field.rows && x >= 0 && x < field.columns && !field.revealed[neighbor]) pending.push(neighbor);
      }
    }
  }
  const safeCount = field.values.length - field.mines;
  const revealedSafe = field.revealed.reduce((sum, revealed, cell) => sum + Number(revealed && field.values[cell] !== -1), 0);
  return { changed: true, hitMine, won: !hitMine && revealedSafe === safeCount };
}
