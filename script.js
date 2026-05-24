/* ── refs ── */
const canvas   = document.getElementById('c');
const ctx      = canvas.getContext('2d');
const overlay  = document.getElementById('overlay');
const scoreEl  = document.getElementById('score');
const bestEl   = document.getElementById('best');

/* ── grid ── */
const CELL = 30;
let COLS, ROWS;

function resize() {
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
  COLS = Math.floor(canvas.width  / CELL);
  ROWS = Math.floor(canvas.height / CELL);
}
resize();
window.addEventListener('resize', resize);

/* ── state ── */
let snake, prev, dx, dy, ndx, ndy;
let food, particles;
let score, best = 0;
let hue, tickMs;
let running  = false;
let raf      = null;
let lastTime = 0;
let elapsed  = 0;
let foodPulse = 0;

/* ── start ── */
function startGame() {
  overlay.style.display = 'none';
  const mx = Math.floor(COLS / 2), my = Math.floor(ROWS / 2);
  snake = [{x:mx,y:my},{x:mx-1,y:my},{x:mx-2,y:my},{x:mx-3,y:my}];
  prev  = snake.map(s => ({...s}));
  dx = 1; dy = 0; ndx = 1; ndy = 0;
  score = 0; hue = 150; tickMs = 115;
  particles = [];
  scoreEl.textContent = 0;
  placeFood();
  running  = true;
  elapsed  = 0;
  lastTime = performance.now();
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(loop);
}

/* ── food ── */
function placeFood() {
  do {
    food = { x: Math.floor(Math.random() * COLS), y: Math.floor(Math.random() * ROWS) };
  } while (snake.some(s => s.x === food.x && s.y === food.y));
}

/* ── tick (logic) ── */
function tick() {
  dx = ndx; dy = ndy;
  prev = snake.map(s => ({...s}));
  const head = { x: snake[0].x + dx, y: snake[0].y + dy };

  /* wall or self collision */
  if (head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS
      || snake.some(s => s.x === head.x && s.y === head.y)) {
    running = false;
    gameOver();
    return;
  }

  snake.unshift(head);

  if (head.x === food.x && head.y === food.y) {
    score++;
    scoreEl.textContent = score;
    if (score > best) { best = score; bestEl.textContent = best; }
    burst(food.x, food.y);
    hue = (hue + 18) % 360;
    tickMs = Math.max(48, 115 - score * 4); /* faster every apple */
    placeFood();
  } else {
    snake.pop();
  }
}

/* ── particles ── */
function burst(gx, gy) {
  const cx = gx * CELL + CELL / 2, cy = gy * CELL + CELL / 2;
  for (let i = 0; i < 18; i++) {
    const a = Math.random() * Math.PI * 2, sp = 1.5 + Math.random() * 4;
    particles.push({ x:cx, y:cy, vx:Math.cos(a)*sp, vy:Math.sin(a)*sp,
                     life:1, r:2+Math.random()*4, h:(hue+Math.random()*40)%360 });
  }
}
function stepParticles() {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx; p.y += p.vy;
    p.vx *= 0.9; p.vy *= 0.9;
    p.life -= 0.025;
    if (p.life <= 0) particles.splice(i, 1);
  }
}
function drawParticles() {
  particles.forEach(p => {
    ctx.globalAlpha = p.life;
    ctx.fillStyle = `hsl(${p.h},100%,65%)`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r * p.life, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;
}

/* ── draw ── */
function lerp(a, b, t) { return a + (b - a) * t; }

function draw(t) {
  /* background */
  ctx.fillStyle = '#080810';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  /* grid */
  ctx.strokeStyle = 'rgba(255,255,255,0.03)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= COLS; x++) {
    ctx.beginPath(); ctx.moveTo(x*CELL, 0); ctx.lineTo(x*CELL, canvas.height); ctx.stroke();
  }
  for (let y = 0; y <= ROWS; y++) {
    ctx.beginPath(); ctx.moveTo(0, y*CELL); ctx.lineTo(canvas.width, y*CELL); ctx.stroke();
  }

  /* food glow */
  foodPulse += 0.06;
  const fp  = 0.55 + 0.45 * Math.sin(foodPulse);
  const fh  = (hue + 180) % 360;
  const fcx = food.x * CELL + CELL / 2;
  const fcy = food.y * CELL + CELL / 2;
  const fg  = ctx.createRadialGradient(fcx, fcy, 0, fcx, fcy, CELL * 1.2);
  fg.addColorStop(0, `hsla(${fh},100%,65%,0.45)`);
  fg.addColorStop(1, 'transparent');
  ctx.fillStyle = fg;
  ctx.beginPath(); ctx.arc(fcx, fcy, CELL * 1.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = `hsl(${fh},100%,68%)`;
  ctx.beginPath(); ctx.arc(fcx, fcy, CELL * 0.35 * fp, 0, Math.PI * 2); ctx.fill();

  /* snake */
  for (let i = snake.length - 1; i >= 0; i--) {
    const cur = snake[i], p = prev[i] || cur;
    const sx = lerp(p.x, cur.x, t) * CELL + 1;
    const sy = lerp(p.y, cur.y, t) * CELL + 1;
    const sz = CELL - 2;

    /* per-segment hue shift */
    const sh = (hue - i * 3 + 360) % 360;
    const sl = i === 0 ? 62 : Math.max(28, 56 - (i / snake.length) * 28);

    /* head glow */
    if (i === 0) {
      const g = ctx.createRadialGradient(sx+sz/2, sy+sz/2, 0, sx+sz/2, sy+sz/2, CELL*1.1);
      g.addColorStop(0, `hsla(${sh},100%,62%,0.35)`);
      g.addColorStop(1, 'transparent');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(sx+sz/2, sy+sz/2, CELL*1.1, 0, Math.PI*2); ctx.fill();
    }

    ctx.fillStyle = `hsl(${sh},100%,${sl}%)`;
    ctx.beginPath();
    ctx.roundRect(sx, sy, sz, sz, i === 0 ? 9 : 5);
    ctx.fill();

    /* eyes */
    if (i === 0) {
      ctx.fillStyle = 'rgba(0,0,0,0.75)';
      let e1x, e1y, e2x, e2y;
      const off = sz * 0.26, mid = sz * 0.5, side = sz * 0.68;
      if      (dx === 1)  { e1x=sx+side; e1y=sy+off;  e2x=sx+side; e2y=sy+side; }
      else if (dx === -1) { e1x=sx+off;  e1y=sy+off;  e2x=sx+off;  e2y=sy+side; }
      else if (dy === -1) { e1x=sx+off;  e1y=sy+off;  e2x=sx+side; e2y=sy+off;  }
      else                { e1x=sx+off;  e1y=sy+side; e2x=sx+side; e2y=sy+side; }
      ctx.beginPath(); ctx.arc(e1x, e1y, 3, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(e2x, e2y, 3, 0, Math.PI*2); ctx.fill();
    }
  }

  stepParticles();
  drawParticles();
}

/* ── main loop ── */
function loop(now) {
  if (!running) return;
  const dt = now - lastTime;
  lastTime = now;
  elapsed += dt;

  while (elapsed >= tickMs) {
    tick();
    if (!running) return;
    elapsed -= tickMs;
  }

  draw(elapsed / tickMs);
  raf = requestAnimationFrame(loop);
}

/* ── game over ── */
function gameOver() {
  overlay.innerHTML = `
    <div id="obox">
      <div id="otitle">GAME OVER</div>
      <div id="osub">SCORE &nbsp;<span style="color:#fff;font-size:20px;font-weight:800">${score}</span>
        &nbsp;&nbsp;BEST &nbsp;<span style="color:#fff;font-size:20px;font-weight:800">${best}</span></div>
      <button id="startBtn">▶ PLAY AGAIN</button>
    </div>`;
  overlay.style.display = 'flex';
  document.getElementById('startBtn').onclick = startGame;
}

/* ── controls ── */
function setDir(x, y) {
  if (x === 1 && dx === -1 || x === -1 && dx === 1) return;
  if (y === 1 && dy === -1 || y === -1 && dy === 1) return;
  ndx = x; ndy = y;
}

document.addEventListener('keydown', e => {
  switch (e.key) {
    case 'ArrowUp':    case 'w': case 'W': e.preventDefault(); setDir(0,-1); break;
    case 'ArrowDown':  case 's': case 'S': e.preventDefault(); setDir(0, 1); break;
    case 'ArrowLeft':  case 'a': case 'A': e.preventDefault(); setDir(-1,0); break;
    case 'ArrowRight': case 'd': case 'D': e.preventDefault(); setDir(1, 0); break;
    case ' ': case 'Enter': if (!running) startGame(); break;
  }
});

document.getElementById('startBtn').onclick = startGame;