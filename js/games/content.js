const shuffle = (items, random = Math.random) => {
  const result = items.slice();
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1));
    [result[index], result[swap]] = [result[swap], result[index]];
  }
  return result;
};

export const WORD_BANK = [
  "ABOUT", "AFTER", "ALARM", "ALBUM", "ALERT", "ALIEN", "ALIVE", "ALLEY", "ALOFT", "ALONE",
  "APPLE", "APPLY", "BEACH", "BEGAN", "BELOW", "BERRY", "BIRTH", "BLACK", "BLADE", "BLINK",
  "BLOOM", "BOARD", "BRAIN", "BRAVE", "BREAD", "BRICK", "BRING", "BROAD", "BROWN", "BRUSH",
  "CABIN", "CANDY", "CARRY", "CHALK", "CHARM", "CHASE", "CHEER", "CHESS", "CHIME", "CLOUD",
  "COAST", "COLOR", "CORAL", "CRANE", "CRISP", "CROSS", "CROWD", "DANCE", "DEPTH", "DREAM",
  "DRIFT", "EAGER", "EARTH", "EMBER", "ENJOY", "ENTRY", "FAIRY", "FAITH", "FIELD", "FLAME",
  "FLORA", "FLOUR", "FRESH", "FRONT", "FRUIT", "GIANT", "GLASS", "GLOBE", "GRACE", "GRAIN",
  "GRAPE", "GRASS", "GREEN", "GROVE", "HAPPY", "HEART", "HONEY", "HORSE", "HOTEL", "HOUSE",
  "IMAGE", "JUICE", "KNIFE", "LAUGH", "LEMON", "LIGHT", "MAGIC", "MAPLE", "MARCH", "METAL",
  "MIGHT", "MOUSE", "MUSIC", "NIGHT", "NORTH", "OCEAN", "OLIVE", "PAINT", "PAPER", "PARTY",
  "PEACE", "PEACH", "PEARL", "PIANO", "PILOT", "PIZZA", "PLANT", "PLATE", "POINT", "POWER",
  "PRIDE", "PRIZE", "QUIET", "RADIO", "RIVER", "ROBOT", "ROUND", "ROYAL", "SALAD", "SCALE",
  "SCENE", "SCORE", "SHARE", "SHEEP", "SHELF", "SHINE", "SHIRT", "SHORE", "SOUND", "SOUTH",
  "SPACE", "SPARK", "SPEAK", "SPEED", "SPICE", "SPORT", "SPRING", "STACK", "STAGE", "START",
  "STEAM", "STONE", "STORM", "STORY", "SUGAR", "SWEET", "TABLE", "TEACH", "THANK", "THEME",
  "THINK", "TIGER", "TOAST", "TODAY", "TRACE", "TRAIN", "TRAIL", "TRUST", "UNDER", "UNITY",
  "VALUE", "VIDEO", "VIVID", "WATER", "WHEAT", "WHOLE", "WORLD", "WRITE", "YOUNG", "ZEBRA",
].filter((word) => word.length === 5);

const DIRECTIONS = [[0, 1], [1, 0], [1, 1], [1, -1], [0, -1], [-1, 0], [-1, -1], [-1, 1]];
const GRID_SIZE = 9;

export function createWordHuntRound({ random = Math.random, recent = [] } = {}) {
  const fresh = WORD_BANK.filter((word) => !recent.includes(word));
  const words = shuffle(fresh.length >= 5 ? fresh : WORD_BANK, random).slice(0, 5);
  const cells = Array(GRID_SIZE * GRID_SIZE).fill("");
  const placements = [];
  const options = [];
  for (const word of words) {
    const paths = [];
    for (let row = 0; row < GRID_SIZE; row += 1) for (let column = 0; column < GRID_SIZE; column += 1) {
      for (const [dy, dx] of DIRECTIONS) {
        const endRow = row + dy * (word.length - 1);
        const endColumn = column + dx * (word.length - 1);
        if (endRow < 0 || endRow >= GRID_SIZE || endColumn < 0 || endColumn >= GRID_SIZE) continue;
        const path = Array.from({ length: word.length }, (_, index) => (row + dy * index) * GRID_SIZE + column + dx * index);
        if (path.every((cell, index) => !cells[cell] || cells[cell] === word[index])) paths.push(path);
      }
    }
    options.push(shuffle(paths, random));
  }
  // Place the tightest candidate sets first, reducing failed overlaps on dense rounds.
  const order = words.map((word, index) => ({ word, index })).sort((a, b) => options[a.index].length - options[b.index].length);
  function place(at) {
    if (at === order.length) return true;
    const { word, index } = order[at];
    for (const path of options[index]) {
      if (!path.every((cell, offset) => !cells[cell] || cells[cell] === word[offset])) continue;
      const previous = path.map((cell) => cells[cell]);
      path.forEach((cell, offset) => { cells[cell] = word[offset]; });
      placements[index] = path;
      if (place(at + 1)) return true;
      path.forEach((cell, offset) => { cells[cell] = previous[offset]; });
    }
    return false;
  }
  if (!place(0)) throw new Error("Could not place the selected Word Hunt words");
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  for (let index = 0; index < cells.length; index += 1) if (!cells[index]) cells[index] = alphabet[Math.floor(random() * alphabet.length)];
  return { words, placements, cells, size: GRID_SIZE };
}

const BASE_SOLUTION = "534678912672195348198342567859761423426853791713924856961537284287419635345286179".split("").map(Number);
const DIFFICULTY_BLANKS = { easy: 36, medium: 46, hard: 52 };

function shuffledRange(length, random) { return shuffle(Array.from({ length }, (_, index) => index), random); }
function randomizedSolution(random) {
  const bands = shuffledRange(3, random);
  const rows = bands.flatMap((band) => shuffle([0, 1, 2], random).map((row) => band * 3 + row));
  const stacks = shuffledRange(3, random);
  const columns = stacks.flatMap((stack) => shuffle([0, 1, 2], random).map((column) => stack * 3 + column));
  const digits = [0, ...shuffledRange(9, random).map((number) => number + 1)];
  return rows.flatMap((row) => columns.map((column) => digits[BASE_SOLUTION[row * 9 + column]]));
}

function countSolutions(values, limit = 2) {
  let total = 0;
  const rows = Array(9).fill(0); const columns = Array(9).fill(0); const boxes = Array(9).fill(0);
  for (let index = 0; index < 81; index += 1) if (values[index]) {
    const bit = 1 << values[index]; const row = Math.floor(index / 9); const column = index % 9; const box = Math.floor(row / 3) * 3 + Math.floor(column / 3);
    if ((rows[row] | columns[column] | boxes[box]) & bit) return 0;
    rows[row] |= bit; columns[column] |= bit; boxes[box] |= bit;
  }
  function solve() {
    if (total >= limit) return;
    let chosen = -1; let candidates = 0; let fewest = 10;
    for (let index = 0; index < 81; index += 1) if (!values[index]) {
      const row = Math.floor(index / 9); const column = index % 9; const box = Math.floor(row / 3) * 3 + Math.floor(column / 3);
      const available = 0x3fe & ~(rows[row] | columns[column] | boxes[box]);
      const count = available.toString(2).replaceAll("0", "").length;
      if (!count) return;
      if (count < fewest) { chosen = index; candidates = available; fewest = count; if (count === 1) break; }
    }
    if (chosen < 0) { total += 1; return; }
    const row = Math.floor(chosen / 9); const column = chosen % 9; const box = Math.floor(row / 3) * 3 + Math.floor(column / 3);
    for (let value = 1; value <= 9; value += 1) {
      const bit = 1 << value; if (!(candidates & bit)) continue;
      values[chosen] = value; rows[row] |= bit; columns[column] |= bit; boxes[box] |= bit;
      solve();
      values[chosen] = 0; rows[row] ^= bit; columns[column] ^= bit; boxes[box] ^= bit;
      if (total >= limit) return;
    }
  }
  solve();
  return total;
}

export function countSudokuSolutions(puzzle) {
  return countSolutions(puzzle.slice(), 2);
}

export function generateSudokuPuzzle({ difficulty = "medium", random = Math.random } = {}) {
  const solution = randomizedSolution(random);
  const puzzle = solution.slice();
  const target = DIFFICULTY_BLANKS[difficulty] ?? DIFFICULTY_BLANKS.medium;
  for (const index of shuffledRange(81, random)) {
    if (puzzle.filter((value) => !value).length >= target) break;
    const value = puzzle[index]; puzzle[index] = 0;
    if (countSolutions(puzzle.slice(), 2) !== 1) puzzle[index] = value;
  }
  return { puzzle, solution, difficulty, blanks: puzzle.filter((value) => !value).length };
}

export function generateMatchupDeck({ icons, random = Math.random, previous = "" }) {
  const pool = shuffle(icons, random);
  const deck = shuffle(pool.slice(0, 8).flatMap((icon) => [icon, icon]), random);
  if (deck.join("|") === previous) [deck[0], deck[2]] = [deck[2], deck[0]], [deck[1], deck[3]] = [deck[3], deck[1]];
  return deck;
}
