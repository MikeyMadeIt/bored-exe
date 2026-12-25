export const GRID_SIZE = 20;

export const DIRECTIONS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

export function isOpposite(first, second) {
  return first.x === -second.x && first.y === -second.y;
}

export function spawnFood(snake, random = Math.random) {
  const occupied = new Set(snake.map(({ x, y }) => `${x},${y}`));
  const open = [];
  for (let y = 0; y < GRID_SIZE; y += 1) {
    for (let x = 0; x < GRID_SIZE; x += 1) {
      if (!occupied.has(`${x},${y}`)) open.push({ x, y });
    }
  }
  return open.length ? open[Math.floor(random() * open.length)] : null;
}

export function createSnakeState(bestScore = 0, random = Math.random) {
  const snake = [
    { x: 9, y: 10 },
    { x: 8, y: 10 },
    { x: 7, y: 10 },
  ];
  return {
    snake,
    direction: DIRECTIONS.right,
    queuedDirection: null,
    food: spawnFood(snake, random),
    score: 0,
    bestScore,
    status: "ready",
    endReason: null,
    won: false,
  };
}

export function queueDirection(state, direction) {
  if (state.status !== "running" || state.queuedDirection) return false;
  const next = DIRECTIONS[direction];
  if (!next || isOpposite(next, state.direction)) return false;
  state.queuedDirection = next;
  return true;
}

export function advanceSnake(state, random = Math.random) {
  if (state.status !== "running") return { moved: false };

  if (state.queuedDirection) {
    state.direction = state.queuedDirection;
    state.queuedDirection = null;
  }

  const head = state.snake[0];
  const nextHead = {
    x: head.x + state.direction.x,
    y: head.y + state.direction.y,
  };
  if (
    nextHead.x < 0 ||
    nextHead.y < 0 ||
    nextHead.x >= GRID_SIZE ||
    nextHead.y >= GRID_SIZE
  ) {
    state.status = "gameover";
    state.endReason = "wall";
    return { moved: false, collided: true };
  }

  const ate = nextHead.x === state.food?.x && nextHead.y === state.food?.y;
  const body = ate ? state.snake : state.snake.slice(0, -1);
  if (body.some((segment) => segment.x === nextHead.x && segment.y === nextHead.y)) {
    state.status = "gameover";
    state.endReason = "self";
    return { moved: false, collided: true };
  }

  state.snake = [
    nextHead,
    ...state.snake.slice(0, ate ? state.snake.length : -1),
  ];
  if (ate) {
    state.score += 10;
    state.bestScore = Math.max(state.score, state.bestScore);
    state.food = spawnFood(state.snake, random);
    if (!state.food) {
      state.status = "gameover";
      state.endReason = "cleared";
      state.won = true;
    }
  }
  return { moved: true, ate, won: state.won };
}
