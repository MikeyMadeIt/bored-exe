export const SIZE = 4;

export function spawnTile(board, random = Math.random) {
  const empty = [];
  board.forEach((row, y) =>
    row.forEach((value, x) => {
      if (!value) empty.push({ x, y });
    }),
  );
  if (!empty.length) return null;
  const cell = empty[Math.floor(random() * empty.length)];
  board[cell.y][cell.x] = random() < 0.9 ? 2 : 4;
  return cell;
}

export function create2048State(best = 0, random = Math.random) {
  const board = Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
  spawnTile(board, random);
  spawnTile(board, random);
  return { board, score: 0, best, status: "ready", won: false, keepPlaying: false };
}

function collapse(line) {
  const values = line.filter(Boolean);
  const output = [];
  let gained = 0;
  for (let i = 0; i < values.length; i += 1) {
    if (values[i] === values[i + 1]) {
      const merged = values[i] * 2;
      output.push(merged);
      gained += merged;
      i += 1;
    } else output.push(values[i]);
  }
  while (output.length < SIZE) output.push(0);
  return { line: output, gained };
}

export function move2048(state, direction, random = Math.random) {
  if (
    !["left", "right", "up", "down"].includes(direction) ||
    state.status === "over" ||
    (state.won && !state.keepPlaying)
  )
    return { moved: false };
  const before = state.board.map((row) => row.slice());
  let gained = 0;
  for (let index = 0; index < SIZE; index += 1) {
    const line =
      direction === "left" || direction === "right"
        ? state.board[index].slice()
        : state.board.map((row) => row[index]);
    if (direction === "right" || direction === "down") line.reverse();
    const result = collapse(line);
    gained += result.gained;
    if (direction === "right" || direction === "down") result.line.reverse();
    if (direction === "left" || direction === "right") state.board[index] = result.line;
    else
      result.line.forEach((value, y) => {
        state.board[y][index] = value;
      });
  }
  const moved = before.some((row, y) => row.some((value, x) => value !== state.board[y][x]));
  if (!moved) return { moved: false };
  state.score += gained;
  state.best = Math.max(state.best, state.score);
  spawnTile(state.board, random);
  if (!state.won && state.board.some((row) => row.includes(2048))) {
    state.won = true;
    state.status = "won";
  } else if (!canMove(state.board)) state.status = "over";
  else state.status = "playing";
  return { moved: true, gained, won: state.status === "won", over: state.status === "over" };
}

export function canMove(board) {
  for (let y = 0; y < SIZE; y += 1) {
    for (let x = 0; x < SIZE; x += 1) {
      if (!board[y][x]) return true;
      if (x + 1 < SIZE && board[y][x] === board[y][x + 1]) return true;
      if (y + 1 < SIZE && board[y][x] === board[y + 1][x]) return true;
    }
  }
  return false;
}
