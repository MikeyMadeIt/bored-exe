import { getGameBestScore, saveGameBestScore } from "../services/storage.js";

const WIDTH = 720;
const HEIGHT = 440;
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

function createCanvasGame(root, id, title, instructions, makeState, step, draw, input = {}) {
  root.innerHTML = `<div class="logic-game arcade-game" data-game="${id}"><div class="logic-topline"><p class="logic-kicker">${title}</p><div class="arcade-actions"><button class="button button-secondary" data-start type="button">Start</button><button class="button button-quiet" data-reset type="button">Restart</button></div></div>
    <div class="arcade-scoreline"><span>Score <b data-score>0</b></span><span>Best <b data-best>0</b></span><span data-status role="status" aria-live="polite">Ready</span></div>
    <div class="arcade-board"><canvas width="720" height="440" tabindex="0" aria-label="${title} game board"></canvas><div class="arcade-overlay"><div><strong data-overlay-title>${title}</strong><p data-overlay-copy>${instructions}</p><button class="button button-primary" data-overlay-action type="button">Start game</button></div></div></div>
    <p class="logic-help">${instructions}</p></div>`;
  const canvas = root.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  const overlay = root.querySelector(".arcade-overlay");
  const overlayTitle = root.querySelector("[data-overlay-title]");
  const overlayCopy = root.querySelector("[data-overlay-copy]");
  const overlayAction = root.querySelector("[data-overlay-action]");
  const scoreNode = root.querySelector("[data-score]");
  const bestNode = root.querySelector("[data-best]");
  const statusNode = root.querySelector("[data-status]");
  const startButton = root.querySelector("[data-start]");
  const resetButton = root.querySelector("[data-reset]");
  const keys = new Set();
  let state = makeState();
  let frame = 0;
  let lastTime = 0;
  let destroyed = false;
  let best = getGameBestScore(id);
  function setScore(score) {
    state.score = score;
    scoreNode.textContent = String(score);
    if (score > best) best = saveGameBestScore(id, score);
    bestNode.textContent = String(best);
  }
  function render() {
    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    draw(ctx, state, keys);
    setScore(state.score || 0);
    const active = state.status === "running";
    overlay.hidden = active;
    statusNode.textContent = active ? "Playing" : state.status === "paused" ? "Paused" : state.status === "over" ? "Round complete" : "Ready";
    startButton.textContent = active ? "Pause" : state.status === "paused" ? "Resume" : state.status === "over" ? "Play again" : "Start";
    overlayTitle.textContent = state.status === "paused" ? "Paused" : state.status === "over" ? (state.resultTitle || "Round complete") : title;
    overlayCopy.textContent = state.status === "over" ? (state.resultCopy || `Final score · ${state.score || 0}`) : instructions;
    overlayAction.textContent = state.status === "paused" ? "Resume" : state.status === "over" ? "Play again" : "Start game";
  }
  function stopLoop() { if (frame) cancelAnimationFrame(frame); frame = 0; }
  function loop(time) {
    if (destroyed || state.status !== "running") return;
    const dt = Math.min((time - lastTime) / 1000 || 0, 0.04);
    lastTime = time;
    step(state, dt, keys, { setScore, end: (titleText, copy) => { state.status = "over"; state.resultTitle = titleText; state.resultCopy = copy; stopLoop(); render(); }, width: WIDTH, height: HEIGHT });
    render();
    if (state.status === "running") frame = requestAnimationFrame(loop);
  }
  function start() {
    if (destroyed) return;
    if (state.status === "over") state = makeState();
    state.status = "running";
    lastTime = performance.now();
    render();
    canvas.focus({ preventScroll: true });
    stopLoop(); frame = requestAnimationFrame(loop);
  }
  function pause() {
    if (state.status === "running") { state.status = "paused"; stopLoop(); render(); }
    else if (state.status === "paused") start();
  }
  function reset() { stopLoop(); keys.clear(); state = makeState(); render(); }
  function onKeyDown(event) {
    if (event.target.closest?.("button, input, select, textarea, a")) return;
    if (event.code === "Space" && !event.repeat) { event.preventDefault(); if (state.status === "running") pause(); else start(); return; }
    if (input.keys?.includes(event.key)) { event.preventDefault(); keys.add(event.key.toLowerCase()); }
  }
  function onKeyUp(event) { keys.delete(event.key.toLowerCase()); }
  function onPointerMove(event) {
    if (input.pointer) {
      const rect = canvas.getBoundingClientRect();
      state.pointerY = (event.clientY - rect.top) * HEIGHT / rect.height;
      state.pointerX = (event.clientX - rect.left) * WIDTH / rect.width;
      if (input.pointerDownStarts && state.status === "ready") start();
    }
  }
  function onClick(event) {
    if (event.target.closest("[data-reset]")) return reset();
    if (event.target.closest("[data-start], [data-overlay-action]")) return state.status === "running" ? pause() : start();
    input.click?.(event, state, { start, setScore, render });
  }
  function onVisibility() { if (document.hidden && state.status === "running") pause(); }
  function onResize() { const dpr = Math.min(window.devicePixelRatio || 1, 2); canvas.width = WIDTH * dpr; canvas.height = HEIGHT * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); render(); }
  root.addEventListener("click", onClick);
  document.addEventListener("keydown", onKeyDown);
  document.addEventListener("keyup", onKeyUp);
  document.addEventListener("visibilitychange", onVisibility);
  if (input.pointer) canvas.addEventListener("pointermove", onPointerMove);
  window.addEventListener("resize", onResize);
  document.addEventListener("theme:change", render);
  onResize();
  return { start, pause, restart: reset, getResult: () => ({ ...state }), destroy() { destroyed = true; stopLoop(); root.removeEventListener("click", onClick); document.removeEventListener("keydown", onKeyDown); document.removeEventListener("keyup", onKeyUp); document.removeEventListener("visibilitychange", onVisibility); canvas.removeEventListener("pointermove", onPointerMove); window.removeEventListener("resize", onResize); document.removeEventListener("theme:change", render); } };
}

export function createPongState(random = Math.random) { const vertical = (random() - .5) * 320; return { status: "ready", score: 0, player: 186, cpu: 186, x: 360, y: 220, vx: (random() < .5 ? -1 : 1) * 290, vy: Math.abs(vertical) < 80 ? (vertical < 0 ? -80 : 80) : vertical, left: 0, right: 0, speed: 1 }; }
function drawPong(ctx, s) {
  ctx.fillStyle = "#101612"; ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.strokeStyle = "#3a493b"; ctx.setLineDash([8, 12]); ctx.beginPath(); ctx.moveTo(360, 0); ctx.lineTo(360, HEIGHT); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = "#c8ed73"; ctx.font = "600 54px system-ui"; ctx.textAlign = "center"; ctx.fillText(String(s.left), 300, 68); ctx.fillText(String(s.right), 420, 68);
  ctx.fillStyle = "#eaf1df"; ctx.fillRect(20, s.player, 13, 68); ctx.fillStyle = "#9ac4e4"; ctx.fillRect(WIDTH - 33, s.cpu, 13, 68);
  ctx.fillStyle = "#ffa16e"; ctx.beginPath(); ctx.arc(s.x, s.y, 9, 0, Math.PI * 2); ctx.fill();
}
export function stepPongState(s, dt, keys, api) {
  const speed = 420;
  if (keys.has("arrowup") || keys.has("w")) s.player -= speed * dt;
  if (keys.has("arrowdown") || keys.has("s")) s.player += speed * dt;
  if (Number.isFinite(s.pointerY)) s.player += (s.pointerY - 34 - s.player) * Math.min(1, dt * 12);
  s.player = clamp(s.player, 0, HEIGHT - 68);
  const aim = s.y - 34;
  s.cpu += clamp(aim - s.cpu, -270 * dt * s.speed, 270 * dt * s.speed);
  s.cpu = clamp(s.cpu, 0, HEIGHT - 68);
  s.x += s.vx * dt; s.y += s.vy * dt;
  if (s.y < 9 || s.y > HEIGHT - 9) s.vy *= -1;
  if (s.vx < 0 && s.x - 9 <= 33 && s.x > 20 && s.y >= s.player - 9 && s.y <= s.player + 77) { s.vx = Math.abs(s.vx) * 1.045; s.vy += (s.y - (s.player + 34)) * 3; }
  if (s.vx > 0 && s.x + 9 >= WIDTH - 33 && s.x < WIDTH - 20 && s.y >= s.cpu - 9 && s.y <= s.cpu + 77) { s.vx = -Math.abs(s.vx) * 1.045; s.vy += (s.y - (s.cpu + 34)) * 3; }
  s.vy = clamp(s.vy, -480, 480);
  if (s.x < -15 || s.x > WIDTH + 15) {
    if (s.x < 0) s.right += 1; else s.left += 1;
    if (s.left >= 7 || s.right >= 7) { api.end(s.left >= 7 ? "You win the rally." : "Computer wins.", `Final score · ${s.left} – ${s.right}`); return; }
    s.speed = 1 + (s.left + s.right) * 0.07; s.x = WIDTH / 2; s.y = HEIGHT / 2; s.vx = (s.left > s.right ? -1 : 1) * 290 * s.speed; s.vy = (Math.random() - .5) * 360;
    api.setScore(s.left);
  }
}
export function initPong(root, options = {}) { return createCanvasGame(root, "pong", "Pong", "First to seven. Move with W / S or ↑ / ↓, or guide the paddle on touch.", () => createPongState(options.random || Math.random), stepPongState, drawPong, { keys: ["ArrowUp", "ArrowDown", "w", "s"], pointer: true }); }

function makeBricks(level = 1) {
  const layouts = [
    ["111111111", "111111111", "111111111", "111111111", "111111111"],
    ["101010101", "010101010", "101010101", "010101010", "101010101"],
    ["000010000", "000111000", "001111100", "011111110", "111111111"],
    ["111111111", "100000001", "110000011", "111000111", "111111111"],
  ];
  const layout = layouts[Math.floor(Math.random() * layouts.length)];
  const palette = ["#c8ed73", "#8fc8ee", "#ffa16e", "#d7b78d", "#93c79b"];
  return Array.from({ length: 5 }, (_, row) => Array.from({ length: 9 }, (_, column) => ({ x: 45 + column * 70, y: 44 + row * 28, live: layout[row][column] === "1", color: palette[(row + level + Math.floor(Math.random() * 3)) % palette.length] })));
}
function brickState() {
  const bricks = makeBricks();
  return { status: "ready", score: 0, level: 1, lives: 3, paddle: 310, x: 360, y: 350, vx: 180, vy: -220, bricks };
}
function drawBricks(ctx, s) {
  ctx.fillStyle = "#111512"; ctx.fillRect(0, 0, WIDTH, HEIGHT);
  s.bricks.flat().filter((b) => b.live).forEach((b) => { ctx.fillStyle = b.color; ctx.fillRect(b.x, b.y, 60, 18); });
  ctx.fillStyle = "#e7eddc"; ctx.fillRect(s.paddle, 395, 100, 12);
  ctx.fillStyle = "#ffa16e"; ctx.beginPath(); ctx.arc(s.x, s.y, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#aab3a8"; ctx.font = "14px system-ui"; ctx.textAlign = "left"; ctx.fillText(`Lives ${s.lives}   Level ${s.level}`, 16, 426);
}
function stepBricks(s, dt, keys, api) {
  if (keys.has("arrowleft") || keys.has("a")) s.paddle -= 460 * dt;
  if (keys.has("arrowright") || keys.has("d")) s.paddle += 460 * dt;
  if (Number.isFinite(s.pointerX)) s.paddle = s.pointerX - 50;
  s.paddle = clamp(s.paddle, 0, WIDTH - 100);
  s.x += s.vx * dt; s.y += s.vy * dt;
  if (s.x < 8 || s.x > WIDTH - 8) s.vx *= -1;
  if (s.y < 8) s.vy = Math.abs(s.vy);
  if (s.vy > 0 && s.y + 8 >= 395 && s.y <= 410 && s.x >= s.paddle - 8 && s.x <= s.paddle + 108) { s.vy = -Math.abs(s.vy) * 1.01; s.vx += ((s.x - s.paddle) / 100 - .5) * 190; }
  for (const brick of s.bricks.flat()) if (brick.live && s.x >= brick.x - 8 && s.x <= brick.x + 68 && s.y >= brick.y - 8 && s.y <= brick.y + 26) {
    brick.live = false; s.vy *= -1; s.score += 10; api.setScore(s.score); break;
  }
  if (s.y > HEIGHT + 8) {
    s.lives -= 1;
    if (!s.lives) return api.end("Out of lives.", `Score · ${s.score}`);
    s.x = 360; s.y = 350; s.vx = 180; s.vy = -220;
  }
  if (s.bricks.every((row) => row.every((brick) => !brick.live))) {
    s.level += 1;
    s.bricks = makeBricks(s.level);
    s.vx *= 1.12; s.vy *= 1.12;
  }
}
export function initBrickBreaker(root) { return createCanvasGame(root, "brick-breaker", "Brick Breaker", "Clear every brick. Move with ← / →, A / D, or drag the paddle.", brickState, stepBricks, drawBricks, { keys: ["ArrowLeft", "ArrowRight", "a", "d"], pointer: true }); }

function skyState(random = Math.random) {
  const platforms = [{ x: 260, y: 385, w: 120 }, { x: 100 + random() * 120, y: 300, w: 100 }, { x: 330 + random() * 100, y: 220, w: 100 }, { x: 180 + random() * 120, y: 140, w: 100 }, { x: 55 + random() * 115, y: 60, w: 100 }];
  return { status: "ready", score: 0, x: 345, y: 350, vy: -270, camera: 0, platforms, nextY: -20 };
}
function drawSky(ctx, s) {
  ctx.fillStyle = "#16252b"; ctx.fillRect(0, 0, WIDTH, HEIGHT);
  for (let i = 0; i < 45; i++) { ctx.fillStyle = i % 2 ? "#d2e9c855" : "#a7c8e044"; ctx.fillRect((i * 137) % WIDTH, (i * 79) % HEIGHT, 2, 2); }
  s.platforms.forEach((p) => { const y = p.y - s.camera; if (y > -30 && y < HEIGHT + 20) { ctx.fillStyle = "#8fc8a0"; ctx.fillRect(p.x, y, p.w, 12); ctx.fillStyle = "#3c6452"; ctx.fillRect(p.x + 8, y + 12, p.w - 16, 5); } });
  ctx.fillStyle = "#ffc879"; ctx.beginPath(); ctx.arc(s.x + 15, s.y - s.camera + 12, 14, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(s.x + 5, s.y - s.camera + 20, 20, 22);
  ctx.fillStyle = "#d6edc7"; ctx.font = "600 17px system-ui"; ctx.textAlign = "left"; ctx.fillText(`HEIGHT  ${s.score}`, 18, 28);
}
function stepSky(s, dt, keys, api) {
  if (keys.has("arrowleft") || keys.has("a")) s.x -= 300 * dt;
  if (keys.has("arrowright") || keys.has("d")) s.x += 300 * dt;
  if (Number.isFinite(s.pointerX)) s.x += clamp(s.pointerX - s.x - 15, -400 * dt, 400 * dt);
  s.x = (s.x + WIDTH) % WIDTH;
  s.vy += 670 * dt; s.y += s.vy * dt;
  if (s.y - s.camera < 160) { s.camera = s.y - 160; s.score = Math.max(s.score, Math.floor(-s.camera)); api.setScore(s.score); }
  for (const p of s.platforms) if (s.vy > 0 && s.x + 30 > p.x && s.x < p.x + p.w && s.y + 42 >= p.y && s.y + 42 <= p.y + 18) { s.y = p.y - 42; s.vy = -Math.min(450, 300 + s.score * .06); }
  while (s.nextY > s.camera - 700) { s.nextY -= 75 + Math.random() * 35; s.platforms.push({ x: Math.random() * (WIDTH - 110), y: s.nextY, w: 75 + Math.random() * 45 }); }
  s.platforms = s.platforms.filter((p) => p.y - s.camera < HEIGHT + 100);
  if (s.y - s.camera > HEIGHT + 40) api.end("The platforms got away.", `Height reached · ${s.score}`);
}
export function initSkybound(root, options = {}) { return createCanvasGame(root, "skybound", "Skybound", "Keep bouncing upward. Steer with ← / →, A / D, or touch the screen.", () => skyState(options.random || Math.random), stepSky, drawSky, { keys: ["ArrowLeft", "ArrowRight", "a", "d"], pointer: true }); }

function starState() { return { status: "ready", score: 0, lives: 3, x: 330, objects: [], spawn: 0, elapsed: 0 }; }
function drawStars(ctx, s) {
  ctx.fillStyle = "#101923"; ctx.fillRect(0, 0, WIDTH, HEIGHT);
  for (let i = 0; i < 55; i++) { ctx.fillStyle = "#dce9f477"; ctx.fillRect((i * 127) % WIDTH, (i * 61) % HEIGHT, 2, 2); }
  ctx.fillStyle = "#a9d7e7"; ctx.fillRect(s.x, 390, 90, 22); ctx.fillStyle = "#d5f0f2"; ctx.fillRect(s.x + 13, 382, 64, 9);
  s.objects.forEach((o) => { ctx.fillStyle = o.type === "bomb" ? "#ed7b70" : o.type === "gold" ? "#f5d379" : "#c8ed73"; ctx.beginPath(); if (o.type === "bomb") ctx.arc(o.x, o.y, 12, 0, Math.PI * 2); else { for (let k = 0; k < 10; k++) { const angle = -Math.PI / 2 + k * Math.PI / 5; const r = k % 2 ? 6 : 14; const x = o.x + Math.cos(angle) * r; const y = o.y + Math.sin(angle) * r; k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.closePath(); } ctx.fill(); });
  ctx.fillStyle = "#edf0e6"; ctx.font = "600 16px system-ui"; ctx.textAlign = "left"; ctx.fillText(`LIVES  ${s.lives}`, 18, 28); ctx.fillText(`TIME  ${Math.max(0, Math.ceil(45 - s.elapsed))}`, 615, 28);
}
function stepStars(s, dt, keys, api) {
  if (keys.has("arrowleft") || keys.has("a")) s.x -= 360 * dt;
  if (keys.has("arrowright") || keys.has("d")) s.x += 360 * dt;
  if (Number.isFinite(s.pointerX)) s.x = s.pointerX - 45;
  s.x = clamp(s.x, 0, WIDTH - 90);
  s.elapsed += dt; s.spawn -= dt;
  if (s.spawn <= 0) { s.objects.push({ x: 20 + Math.random() * (WIDTH - 40), y: -10, vy: 115 + Math.min(190, s.elapsed * 3), type: Math.random() < .17 ? "bomb" : Math.random() < .22 ? "gold" : "star" }); s.spawn = Math.max(.24, .8 - s.elapsed * .01); }
  s.objects = s.objects.filter((o) => {
    o.y += o.vy * dt;
    if (o.y > 375 && o.y < 415 && o.x > s.x - 6 && o.x < s.x + 96) {
      if (o.type === "bomb") s.lives -= 1; else { s.score += o.type === "gold" ? 5 : 1; api.setScore(s.score); }
      return false;
    }
    if (o.y > HEIGHT) { if (o.type !== "bomb") s.lives -= 1; return false; }
    return true;
  });
  if (s.lives <= 0 || s.elapsed >= 45) api.end(s.lives > 0 ? "Nice haul." : "Watch for the bombs.", `Score · ${s.score}`);
}
export function initStarfall(root) { return createCanvasGame(root, "starfall", "Starfall", "Catch stars, grab gold for five points, and dodge coral bombs. Move with ← / → or touch.", starState, stepStars, drawStars, { keys: ["ArrowLeft", "ArrowRight", "a", "d"], pointer: true }); }

export function initWhackAMole(root, options = {}) {
  root.innerHTML = `<div class="logic-game mole-game"><div class="logic-topline"><p class="logic-kicker">Thirty-second garden dash</p><div class="arcade-actions"><button class="button button-secondary" data-start type="button">Start</button><button class="button button-quiet" data-reset type="button">Restart</button></div></div>
    <div class="arcade-scoreline"><span>Score <b data-score>0</b></span><span>Best <b data-best>0</b></span><span>Time <b data-time>30</b></span></div><p class="game-status" data-status role="status" aria-live="polite">Tap start when you’re ready.</p><div class="mole-board" role="group" aria-label="Nine mole holes"></div><p class="logic-help">Moles +1 · gold moles +3 · crab −2. Space pauses the round.</p></div>`;
  const board = root.querySelector(".mole-board");
  board.innerHTML = Array.from({ length: 9 }, (_, i) => `<button class="mole-hole" type="button" data-hole="${i}" aria-label="Empty hole"><span></span></button>`).join("");
  const scoreNode = root.querySelector("[data-score]"); const timeNode = root.querySelector("[data-time]"); const status = root.querySelector("[data-status]");
  let score = 0; let time = 30; let active = false; let paused = false; let current = -1; let lastHole = -1; let kind = "mole"; let tick = 0; let spawnTimer = 0; let destroyed = false; const random = options.random || Math.random;
  let best = getGameBestScore("whack-a-mole"); root.querySelector("[data-best]").textContent = best;
  function clearTimers() { clearInterval(tick); clearTimeout(spawnTimer); tick = 0; spawnTimer = 0; }
  function show() { board.querySelectorAll(".mole-hole").forEach((hole, i) => { hole.classList.toggle("has-mole", i === current); hole.classList.toggle("is-gold", i === current && kind === "gold"); hole.classList.toggle("is-crab", i === current && kind === "crab"); hole.setAttribute("aria-label", i === current ? `${kind} in hole ${i + 1}` : `Empty hole ${i + 1}`); }); }
  function finish() { active = false; paused = false; clearTimers(); current = -1; show(); best = saveGameBestScore("whack-a-mole", Math.max(score, best)); root.querySelector("[data-best]").textContent = best; status.textContent = `Time. Final score · ${score}`; }
  function spawn() { if (!active || paused || destroyed) return; const choices = Array.from({ length: 9 }, (_, index) => index).filter((index) => index !== lastHole); current = choices[Math.floor(random() * choices.length)]; lastHole = current; kind = random() < .14 ? "crab" : random() < .2 ? "gold" : "mole"; show(); spawnTimer = window.setTimeout(() => { current = -1; show(); spawnTimer = window.setTimeout(spawn, Math.max(180, 680 - score * 8)); }, Math.max(450, 940 - score * 9)); }
  function start() { if (active) { paused = !paused; status.textContent = paused ? "Paused. Take your time." : "Go go go!"; if (paused) { clearTimers(); } else { tick = window.setInterval(second, 1000); spawn(); } return; } score = 0; time = 30; active = true; paused = false; scoreNode.textContent = "0"; timeNode.textContent = "30"; status.textContent = "Go go go!"; tick = window.setInterval(second, 1000); spawn(); }
  function second() { if (!active || paused) return; time -= 1; timeNode.textContent = time; if (time <= 0) finish(); }
  function reset() { clearTimers(); active = false; paused = false; score = 0; time = 30; current = -1; scoreNode.textContent = "0"; timeNode.textContent = "30"; status.textContent = "Tap start when you’re ready."; show(); }
  function click(event) { if (event.target.closest("[data-reset]")) return reset(); if (event.target.closest("[data-start]")) return start(); const hole = event.target.closest("[data-hole]"); if (!hole || !active || paused || Number(hole.dataset.hole) !== current) return; score = Math.max(0, score + (kind === "crab" ? -2 : kind === "gold" ? 3 : 1)); scoreNode.textContent = score; current = -1; show(); clearTimeout(spawnTimer); spawnTimer = window.setTimeout(spawn, Math.max(150, 360 - score * 4)); }
  function key(event) { if (event.code === "Space" && !event.repeat && !event.target.closest?.("button, input, select, a")) { event.preventDefault(); start(); } }
  function onVisibility() { if (document.hidden && active && !paused) start(); }
  root.addEventListener("click", click); document.addEventListener("keydown", key); document.addEventListener("visibilitychange", onVisibility); reset();
  return { start, pause() { if (active && !paused) start(); }, restart: reset, getResult: () => ({ score, time, active, paused }), destroy() { destroyed = true; clearTimers(); root.removeEventListener("click", click); document.removeEventListener("keydown", key); document.removeEventListener("visibilitychange", onVisibility); } };
}
