const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const bestEl = document.getElementById('best');
const playBtn = document.getElementById('play');
const overlay = document.getElementById('overlay');

// DPR scaling for crisp rendering
const dpr = Math.max(1, Math.floor(window.devicePixelRatio || 1));
function resizeCanvas() {
  const { width, height } = canvas.getBoundingClientRect();
  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// Game state
let gameState = 'idle'; // idle | playing | dead
let player, pipes, score, best, time, gravity, jumpImpulse, pipeGap, pipeSpeed;

function resetGame() {
  const baseWidth = 720, baseHeight = 480;
  const scaleX = canvas.width / dpr / baseWidth;
  const scaleY = canvas.height / dpr / baseHeight;
  const scale = Math.min(scaleX, scaleY);

  player = {
    x: 140 * scale,
    y: (baseHeight / 2) * scale,
    size: 22 * scale,
    vy: 0,
  };
  gravity = 0.55 * scale;
  jumpImpulse = -9.5 * scale;
  pipeGap = 160 * scale;
  pipeSpeed = 3.2 * scale;

  pipes = [];
  score = 0;
  time = 0;

  overlay.hidden = gameState !== 'idle';
  updateScore();
}

function updateScore() {
  scoreEl.textContent = `점수 ${score}`;
  const saved = Number(localStorage.getItem('flappy_best') || '0');
  best = Math.max(saved, score);
  bestEl.textContent = `최고 ${best}`;
}

function saveBest() {
  const saved = Number(localStorage.getItem('flappy_best') || '0');
  if (best > saved) {
    localStorage.setItem('flappy_best', String(best));
  }
}

function spawnPipe() {
  const h = canvas.height / dpr;
  const margin = 48;
  const gapY = Math.random() * (h - pipeGap - margin * 2) + margin;
  const w = 56;
  const x = (canvas.width / dpr) + 40;
  pipes.push({ x, w, top: gapY - pipeGap / 2, bottom: gapY + pipeGap / 2, passed: false });
}

function jump() {
  if (gameState === 'idle') {
    gameState = 'playing';
    overlay.hidden = true;
  }
  if (gameState !== 'playing') return;
  player.vy = jumpImpulse;
}

function die() {
  if (gameState !== 'dead') {
    gameState = 'dead';
    overlay.hidden = false;
    saveBest();
  }
}

function update(dt) {
  if (gameState !== 'playing') return;

  time += dt;

  // spawn pipes
  if (pipes.length === 0 || (pipes[pipes.length - 1].x < (canvas.width / dpr) - 220)) {
    spawnPipe();
  }

  // physics
  player.vy += gravity;
  player.y += player.vy;

  const w = canvas.width / dpr, h = canvas.height / dpr;

  // move pipes and handle scoring
  for (const p of pipes) {
    p.x -= pipeSpeed;
    if (!p.passed && p.x + p.w < player.x) {
      p.passed = true;
      score += 1;
      best = Math.max(best, score);
      updateScore();
    }
  }
  // remove off-screen pipes
  while (pipes.length && pipes[0].x + pipes[0].w < -10) pipes.shift();

  // collisions with floor/ceiling
  if (player.y < 0 || player.y + player.size > h) {
    die();
  }

  // collisions with pipes
  for (const p of pipes) {
    const inX = player.x + player.size > p.x && player.x < p.x + p.w;
    const hitTop = player.y < p.top;
    const hitBottom = player.y + player.size > p.bottom;
    if (inX && (hitTop || hitBottom)) {
      die();
    }
  }
}

function draw() {
  const w = canvas.width / dpr, h = canvas.height / dpr;
  ctx.clearRect(0, 0, w, h);

  // background stars
  ctx.save();
  for (let i = 0; i < 40; i++) {
    const x = (i * 73 + time * 0.03) % (w + 60) - 30;
    const y = (i * 41) % h;
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.restore();

  // pipes
  for (const p of pipes) {
    ctx.fillStyle = '#15b8a6';
    ctx.fillRect(p.x, 0, p.w, p.top);
    ctx.fillRect(p.x, p.bottom, p.w, h - p.bottom);
    // accents
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(p.x, p.top - 6, p.w, 6);
    ctx.fillRect(p.x, p.bottom, p.w, 6);
  }

  // player
  ctx.fillStyle = '#f472b6';
  ctx.fillRect(player.x, player.y, player.size, player.size);

  if (gameState !== 'playing') {
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(0, 0, w, h);
  }
}

let last = 0;
function loop(ts) {
  const dt = Math.min(32, ts - last) / 16.6667; // normalize to ~60fps units
  last = ts;
  update(dt);
  draw();
  requestAnimationFrame(loop);
}

// input
window.addEventListener('keydown', (e) => {
  if (e.code === 'Space') { e.preventDefault(); jump(); }
  if (e.code === 'KeyR') { e.preventDefault(); gameState = 'idle'; resetGame(); }
});
canvas.addEventListener('pointerdown', () => jump());
playBtn.addEventListener('click', () => { if (gameState !== 'playing') { gameState = 'idle'; resetGame(); jump(); } });

// init
(function init() {
  try { best = Number(localStorage.getItem('flappy_best') || '0'); } catch { best = 0; }
  resetGame();
  requestAnimationFrame(loop);
})();
