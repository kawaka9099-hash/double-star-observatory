// main.js — Double Star Observatory: a spot-the-difference game.
// Two near-identical code-drawn pictures, nine differences in each of three
// scenes. Click either picture (or steer the crosshair and press Enter),
// spend hints wisely, and mind the clock: wrong clicks cost points and time.

import { SCENES, PANEL_W, PANEL_H } from './scenes.js';
import { rr, fillRR, circle, ring, line, text, vGrad, glow, starField } from './paint.js';
import { soundFound, soundWrong, soundHint, soundWin, soundClick, setMuted, isMuted } from './audio.js';

const W = 1280;
const H = 720;
const PANEL_Y = 106;
const PANEL_X = [28, 652];

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const game = {
  sceneIndex: 0,
  state: 'menu', // menu | playing | paused | win
  found: new Set(),
  score: 0,
  combo: 0,
  mistakes: 0,
  hintsLeft: 3,
  hintsUsed: 0,
  elapsed: 0,
  message: 'Find the nine differences between the two pictures.',
  messageUntil: 0,
  cursor: { panel: 0, x: 300, y: 235, visible: false, keyboard: false },
  marks: [], // transient wrong-click crosses {panel,x,y,until}
  floaters: [], // rising score text {x,y,str,color,until,born}
  hint: null, // {id, until}
  shakeUntil: 0,
  completed: new Set(),
  totalScore: 0,
  startedAt: 0,
};

let buttons = [];
let viewScale = 1;
let viewOX = 0;
let viewOY = 0;

function scene() { return SCENES[game.sceneIndex]; }
function remaining() { return scene().diffs.length - game.found.size; }
function fmtTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}
function say(message, seconds = 3.2) {
  game.message = message;
  game.messageUntil = performance.now() + seconds * 1000;
  statusEl.textContent = message;
}
function bestKey() { return `double-star-best-${scene().id}`; }
function loadBest() {
  try { return JSON.parse(localStorage.getItem(bestKey()) || 'null'); } catch { return null; }
}
function saveBest() {
  try {
    const prev = loadBest();
    if (!prev || game.score > prev.score) {
      localStorage.setItem(bestKey(), JSON.stringify({ score: game.score, time: Math.floor(game.elapsed) }));
    }
  } catch { /* private mode: best score is a nicety, never a blocker */ }
}

function startScene(index, keepTotal = true) {
  game.sceneIndex = index;
  game.state = 'playing';
  game.found = new Set();
  game.score = 0;
  game.combo = 0;
  game.mistakes = 0;
  game.hintsLeft = 3;
  game.hintsUsed = 0;
  game.elapsed = 0;
  game.marks = [];
  game.floaters = [];
  game.hint = null;
  if (!keepTotal) { game.totalScore = 0; game.completed = new Set(); }
  game.cursor = { panel: 0, x: 300, y: 235, visible: false, keyboard: false };
  say(`${scene().title} — ${scene().subtitle} Nine differences hide here.`, 4);
}

function starsForWin() {
  let stars = 3;
  if (game.mistakes >= 3 || game.hintsUsed >= 2 || game.elapsed > 240) stars = 2;
  if (game.mistakes >= 7 || game.hintsUsed >= 3 || game.elapsed > 420) stars = 1;
  return stars;
}

function winScene() {
  game.state = 'win';
  game.completed.add(scene().id);
  const timeBonus = Math.max(0, 300 - Math.floor(game.elapsed)) ;
  game.score += timeBonus;
  game.totalScore += game.score;
  saveBest();
  soundWin();
  say(`Scene complete in ${fmtTime(game.elapsed)} with ${game.mistakes} wrong clicks.`, 6);
}

function addFloater(panel, x, y, str, color) {
  game.floaters.push({
    x: PANEL_X[panel] + x, y: PANEL_Y + y, str, color,
    born: performance.now(), until: performance.now() + 1400,
  });
}

function markAt(panel, x, y) {
  if (game.state !== 'playing') return;
  const diffs = scene().diffs;
  // Nearest difference within its ring (plus a friendly margin).
  let best = null;
  let bestDist = Infinity;
  for (const d of diffs) {
    const dist = Math.hypot(d.x - x, d.y - y);
    if (dist < d.r + 12 && dist < bestDist) { best = d; bestDist = dist; }
  }
  if (best && game.found.has(best.id)) {
    say(`Already found: ${best.label}. ${remaining()} to go.`);
    soundClick();
    return;
  }
  if (best) {
    game.found.add(best.id);
    game.combo += 1;
    const gained = 100 + (game.combo - 1) * 25;
    game.score += gained;
    if (game.hint && game.hint.id === best.id) game.hint = null;
    addFloater(panel, best.x, best.y - best.r - 8, `+${gained}`, '#7be495');
    soundFound(game.combo);
    if (remaining() === 0) { winScene(); return; }
    say(`Found it! ${best.label}. ${remaining()} remaining.`);
    return;
  }
  // Wrong click: lose points, break the combo, and the clock jumps.
  game.mistakes += 1;
  game.combo = 0;
  game.score = Math.max(0, game.score - 25);
  game.elapsed += 5;
  game.shakeUntil = performance.now() + 260;
  game.marks.push({ panel, x, y, until: performance.now() + 900 });
  addFloater(panel, x, y - 24, '-25  +5s', '#ff9d9d');
  soundWrong();
  say(`Not a difference — the pictures match there. ${remaining()} still hiding.`);
}

function useHint() {
  if (game.state !== 'playing') return;
  if (game.hintsLeft <= 0) { say('No hints left in this scene. Trust your eyes.'); return; }
  const unfound = scene().diffs.filter((d) => !game.found.has(d.id));
  if (!unfound.length) return;
  const pick = unfound[(game.hintsUsed * 3 + game.found.size) % unfound.length];
  game.hintsLeft -= 1;
  game.hintsUsed += 1;
  game.combo = 0;
  game.score = Math.max(0, game.score - 50);
  game.hint = { id: pick.id, until: performance.now() + 2400 };
  soundHint();
  say(`Hint: look inside the pulsing ring. ${game.hintsLeft} hints left.`);
}

/* ---------------- Drawing ---------------- */

function drawBackground(now) {
  ctx.fillStyle = vGrad(ctx, 0, H, [[0, '#141830'], [0.6, '#1d2140'], [1, '#2a2140']]);
  ctx.fillRect(0, 0, W, H);
  starField(ctx, 5150, 110, W, 720, 0.5);
}

function drawPanel(panel, now) {
  const x0 = PANEL_X[panel];
  const altered = panel === 1;
  const variant = altered ? new Set(scene().diffs.map((d) => d.id)) : new Set();
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 8;
  fillRR(ctx, x0 - 5, PANEL_Y - 5, PANEL_W + 10, PANEL_H + 10, 18, '#0d1020');
  ctx.restore();
  ctx.save();
  rr(ctx, x0, PANEL_Y, PANEL_W, PANEL_H, 13);
  ctx.clip();
  ctx.translate(x0, PANEL_Y);
  scene().paint(ctx, variant);
  ctx.restore();
  rr(ctx, x0, PANEL_Y, PANEL_W, PANEL_H, 13);
  ctx.strokeStyle = 'rgba(255,233,196,0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Panel caption chip
  fillRR(ctx, x0 + 14, PANEL_Y + 12, panel === 0 ? 118 : 132, 30, 15, 'rgba(13,16,32,0.72)');
  text(ctx, panel === 0 ? 'ORIGINAL' : 'ALTERED TWIN', x0 + (panel === 0 ? 73 : 80), PANEL_Y + 28, 14, '#ffe9c4', 'center', 800, 'Verdana, sans-serif');
}

function drawMarkers(now) {
  const diffs = scene().diffs;
  let n = 0;
  for (const d of diffs) {
    if (!game.found.has(d.id)) continue;
    n += 1;
    for (const panel of [0, 1]) {
      const x = PANEL_X[panel] + d.x;
      const y = PANEL_Y + d.y;
      ring(ctx, x, y, d.r, 'rgba(13,16,32,0.65)', 8);
      ring(ctx, x, y, d.r, '#39d98a', 4.5);
      ring(ctx, x, y, d.r - 6, 'rgba(255,255,255,0.85)', 1.6);
      circle(ctx, x + d.r * 0.72, y - d.r * 0.72, 13, '#39d98a');
      ring(ctx, x + d.r * 0.72, y - d.r * 0.72, 13, '#ffffff', 2.5);
      text(ctx, String(n), x + d.r * 0.72, y - d.r * 0.72 + 1, 15, '#0d2b1a', 'center', 900, 'Verdana, sans-serif');
    }
  }
  // Hint pulse on both panels
  if (game.hint && now < game.hint.until) {
    const d = diffs.find((item) => item.id === game.hint.id);
    if (d) {
      const pulse = 1 + Math.sin(now / 160) * 0.14;
      for (const panel of [0, 1]) {
        const x = PANEL_X[panel] + d.x;
        const y = PANEL_Y + d.y;
        glow(ctx, x, y, d.r * 2.1, 'rgba(255,209,102,0.45)');
        ring(ctx, x, y, d.r * pulse, '#ffd166', 5);
        ring(ctx, x, y, d.r * pulse + 9, 'rgba(255,209,102,0.55)', 2.5);
      }
    }
  } else if (game.hint) game.hint = null;
  // Wrong-click crosses
  game.marks = game.marks.filter((m) => now < m.until);
  for (const m of game.marks) {
    const x = PANEL_X[m.panel] + m.x;
    const y = PANEL_Y + m.y;
    circle(ctx, x, y, 17, 'rgba(160,30,40,0.82)');
    line(ctx, x - 8, y - 8, x + 8, y + 8, '#ffffff', 4.5);
    line(ctx, x + 8, y - 8, x - 8, y + 8, '#ffffff', 4.5);
  }
  // Cursor + its mirror twin on the other panel: the heart of comparing.
  if (game.state === 'playing' && game.cursor.visible) {
    for (const panel of [0, 1]) {
      const x = PANEL_X[panel] + game.cursor.x;
      const y = PANEL_Y + game.cursor.y;
      const active = panel === game.cursor.panel;
      ring(ctx, x, y, active ? 21 : 17, active ? '#ffd166' : 'rgba(255,209,102,0.55)', active ? 3.5 : 2.5);
      line(ctx, x - 28, y, x - 12, y, active ? '#ffd166' : 'rgba(255,209,102,0.55)', 2.5);
      line(ctx, x + 12, y, x + 28, y, active ? '#ffd166' : 'rgba(255,209,102,0.55)', 2.5);
      line(ctx, x, y - 28, x, y - 12, active ? '#ffd166' : 'rgba(255,209,102,0.55)', 2.5);
      line(ctx, x, y + 12, x, y + 28, active ? '#ffd166' : 'rgba(255,209,102,0.55)', 2.5);
      circle(ctx, x, y, 2.6, active ? '#ffd166' : 'rgba(255,209,102,0.7)');
    }
  }
  // Floaters
  game.floaters = game.floaters.filter((f) => now < f.until);
  for (const f of game.floaters) {
    const t = (now - f.born) / 1400;
    ctx.globalAlpha = 1 - t * t;
    text(ctx, f.str, f.x, f.y - t * 42, 24, f.color, 'center', 900, 'Verdana, sans-serif');
    ctx.globalAlpha = 1;
  }
}

function pill(x, y, w, label, value, accent) {
  fillRR(ctx, x, y, w, 52, 14, 'rgba(255,255,255,0.07)');
  rr(ctx, x, y, w, 52, 14);
  ctx.strokeStyle = 'rgba(255,233,196,0.22)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  text(ctx, label, x + w / 2, y + 15, 12, '#b9c2e0', 'center', 800, 'Verdana, sans-serif');
  text(ctx, value, x + w / 2, y + 37, 23, accent, 'center', 900, 'Verdana, sans-serif');
}

function drawHeader() {
  text(ctx, '★', 52, 42, 34, '#ffd166');
  text(ctx, 'DOUBLE STAR', 78, 32, 27, '#fdf6e3', 'left', 900, 'Georgia, serif');
  text(ctx, 'OBSERVATORY · SPOT THE DIFFERENCE', 79, 60, 13.5, '#b9c2e0', 'left', 700, 'Verdana, sans-serif');
  text(ctx, `Scene ${game.sceneIndex + 1} of 3 — ${scene().title}`, 79, 84, 15, '#8fd6c9', 'left', 700, 'Verdana, sans-serif');

  pill(452, 20, 150, 'FOUND', `${game.found.size} / ${scene().diffs.length}`, '#7be495');
  pill(614, 20, 168, 'REMAINING', `${remaining()} to find`, remaining() ? '#ffd166' : '#7be495');
  pill(794, 20, 118, 'TIME', fmtTime(game.elapsed), '#fdf6e3');
  pill(924, 20, 150, 'SCORE', String(game.score), '#fdf6e3');
  pill(1086, 20, 166, 'COMBO / HINTS', `x${Math.max(1, game.combo)} · ${'◆'.repeat(game.hintsLeft)}${'◇'.repeat(3 - game.hintsLeft)}`, '#ff9d9d');
}

function button(x, y, w, h, label, action, opts = {}) {
  const { fill = 'rgba(255,255,255,0.09)', color = '#fdf6e3', size = 17 } = opts;
  fillRR(ctx, x, y, w, h, 13, fill);
  rr(ctx, x, y, w, h, 13);
  ctx.strokeStyle = opts.stroke || 'rgba(255,233,196,0.3)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, size, color, 'center', 800, 'Verdana, sans-serif');
  buttons.push({ x, y, w, h, action });
}

function drawFooter(now) {
  // Progress dots: one per difference
  const diffs = scene().diffs;
  diffs.forEach((d, i) => {
    const x = 52 + i * 34;
    const done = game.found.has(d.id);
    circle(ctx, x, 622, 12, done ? '#39d98a' : 'rgba(255,255,255,0.14)');
    ring(ctx, x, 622, 12, done ? '#bff5d8' : 'rgba(255,233,196,0.35)', 1.8);
    text(ctx, done ? '✓' : '?', x, 623, 14, done ? '#0d2b1a' : '#b9c2e0', 'center', 900, 'Verdana, sans-serif');
  });
  text(ctx, `${game.found.size} found · ${remaining()} remaining · ${game.mistakes} wrong clicks`, 52, 654, 15.5, '#b9c2e0', 'left', 700, 'Verdana, sans-serif');

  const msg = now < game.messageUntil || game.state !== 'playing'
    ? game.message
    : 'Click a difference in either picture — your ring mirrors on the twin.';
  fillRR(ctx, 372, 600, 520, 44, 13, 'rgba(255,255,255,0.07)');
  text(ctx, msg, 632, 623, msg.length > 58 ? 14.5 : 16.5, '#ffe9c4', 'center', 700, 'Verdana, sans-serif');
  text(ctx, 'Mouse click · Arrow keys + Enter · H hint · P pause · R restart · Tab switch picture', 632, 666, 13.5, '#8b94b8', 'center', 600, 'Verdana, sans-serif');

  button(916, 600, 104, 44, `Hint (${game.hintsLeft})`, useHint, { fill: game.hintsLeft ? '#7a5a1e' : 'rgba(255,255,255,0.06)' });
  button(1032, 600, 104, 44, game.state === 'paused' ? 'Resume' : 'Pause', togglePause);
  button(1148, 600, 104, 44, 'Restart', () => startScene(game.sceneIndex));
  // Scene tabs
  SCENES.forEach((s, i) => {
    const label = `${i + 1} ${s.id === 'observatory' ? 'Observatory' : s.id === 'market' ? 'Night Market' : 'Station'}${game.completed.has(s.id) ? ' ✓' : ''}`;
    button(28 + i * 150, 676, 140, 34, label, () => startScene(i), {
      size: 14,
      fill: i === game.sceneIndex ? '#2e6a63' : 'rgba(255,255,255,0.07)',
    });
  });
  button(1148, 676, 104, 34, isMuted() ? 'Sound off' : 'Sound on', () => { setMuted(!isMuted()); }, { size: 14 });
  text(ctx, `Total score ${game.totalScore}`, 632, 694, 14, '#8b94b8', 'center', 700, 'Verdana, sans-serif');
}

function togglePause() {
  if (game.state === 'playing') { game.state = 'paused'; say('Paused. The twins wait patiently.'); }
  else if (game.state === 'paused') { game.state = 'playing'; say('Back to it — the differences missed you.'); }
}

function overlayCard(w, h) {
  ctx.fillStyle = 'rgba(10,12,26,0.66)';
  ctx.fillRect(0, 0, W, H);
  const x = (W - w) / 2;
  const y = (H - h) / 2;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 34;
  ctx.shadowOffsetY = 12;
  fillRR(ctx, x, y, w, h, 24, '#1e2342');
  ctx.restore();
  rr(ctx, x, y, w, h, 24);
  ctx.strokeStyle = 'rgba(255,209,102,0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
  return { x, y };
}

function drawMenu() {
  const { x, y } = overlayCard(860, 540);
  text(ctx, '★  DOUBLE STAR OBSERVATORY  ★', W / 2, y + 56, 36, '#fdf6e3', 'center', 900, 'Georgia, serif');
  text(ctx, 'Spot the difference, three scenes, nine secrets each', W / 2, y + 94, 19, '#8fd6c9', 'center', 700, 'Verdana, sans-serif');
  const lines = [
    'Two pictures look identical. They are not.',
    'Click a difference in EITHER picture — rings mark it on both twins,',
    'and the counter shows how many remain. Wrong clicks cost 25 points',
    'and add 5 seconds. Three hints per scene, if your eyes give up.',
    'Keyboard: arrows move the ring, Tab switches picture, Enter marks.',
  ];
  lines.forEach((ln, i) => text(ctx, ln, W / 2, y + 136 + i * 27, 17.5, '#d7dcf2', 'center', 600, 'Verdana, sans-serif'));
  SCENES.forEach((s, i) => {
    const bx = x + 42 + i * 268;
    const by = y + 292;
    fillRR(ctx, bx, by, 248, 118, 16, i === 0 ? '#2e6a63' : 'rgba(255,255,255,0.08)');
    rr(ctx, bx, by, 248, 118, 16);
    ctx.strokeStyle = 'rgba(255,233,196,0.4)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    text(ctx, `SCENE ${i + 1}`, bx + 124, by + 26, 13, '#ffd166', 'center', 900, 'Verdana, sans-serif');
    text(ctx, s.title.replace('The ', ''), bx + 124, by + 54, 19, '#fdf6e3', 'center', 800, 'Georgia, serif');
    text(ctx, '9 differences', bx + 124, by + 82, 15, '#b9c2e0', 'center', 700, 'Verdana, sans-serif');
    text(ctx, game.completed.has(s.id) ? '✓ completed' : 'click to play', bx + 124, by + 102, 13.5, '#7be495', 'center', 700, 'Verdana, sans-serif');
    buttons.push({ x: bx, y: by, w: 248, h: 118, action: () => startScene(i) });
  });
  button(W / 2 - 150, y + 442, 300, 56, '▶  Start Scene 1', () => startScene(0), { fill: '#c98f3d', color: '#241708', size: 21 });
}

function drawPaused() {
  const { y } = overlayCard(520, 300);
  text(ctx, 'Paused', W / 2, y + 66, 40, '#fdf6e3', 'center', 900, 'Georgia, serif');
  text(ctx, `${game.found.size} found · ${remaining()} remaining · ${fmtTime(game.elapsed)}`, W / 2, y + 112, 18, '#b9c2e0', 'center', 700, 'Verdana, sans-serif');
  button(W / 2 - 130, y + 146, 260, 52, 'Resume', togglePause, { fill: '#2e6a63', size: 20 });
  button(W / 2 - 130, y + 212, 260, 46, 'Restart scene', () => startScene(game.sceneIndex), { size: 17 });
}

function drawWin() {
  const { x, y } = overlayCard(820, 576);
  const stars = starsForWin();
  text(ctx, 'Scene Complete!', W / 2, y + 50, 40, '#fdf6e3', 'center', 900, 'Georgia, serif');
  text(ctx, scene().title, W / 2, y + 88, 19, '#8fd6c9', 'center', 700, 'Verdana, sans-serif');
  for (let i = 0; i < 3; i++) {
    text(ctx, '★', W / 2 - 64 + i * 64, y + 132, 52, i < stars ? '#ffd166' : 'rgba(255,255,255,0.18)');
  }
  text(ctx, `Time ${fmtTime(game.elapsed)}   ·   Score ${game.score}   ·   Wrong clicks ${game.mistakes}   ·   Hints used ${game.hintsUsed}`,
    W / 2, y + 176, 18, '#ffe9c4', 'center', 800, 'Verdana, sans-serif');
  const best = loadBest();
  if (best) text(ctx, `Best score on this scene: ${best.score}`, W / 2, y + 204, 15, '#b9c2e0', 'center', 600, 'Verdana, sans-serif');
  text(ctx, 'The nine differences were:', x + 70, y + 238, 17, '#ffd166', 'left', 900, 'Verdana, sans-serif');
  scene().diffs.forEach((d, i) => {
    const col = i < 5 ? 0 : 1;
    const row = i % 5;
    text(ctx, `${i + 1}. ${d.label}`, x + 70 + col * 390, y + 270 + row * 30, 15.5, '#d7dcf2', 'left', 600, 'Verdana, sans-serif');
  });
  const next = (game.sceneIndex + 1) % SCENES.length;
  const allDone = game.completed.size === SCENES.length;
  if (allDone) text(ctx, `All three scenes complete — total score ${game.totalScore}. Sharp eyes!`, W / 2, y + 432, 18, '#7be495', 'center', 800, 'Verdana, sans-serif');
  button(W / 2 - 310, y + 462, 290, 56, allDone ? '▶ Play again' : `▶ Next: ${SCENES[next].title.replace('The ', '')}`,
    () => startScene(allDone ? 0 : next, !allDone), { fill: '#c98f3d', color: '#241708', size: 19 });
  button(W / 2 + 20, y + 462, 290, 56, '↺ Replay scene', () => startScene(game.sceneIndex), { size: 19 });
}

function draw(now) {
  buttons = [];
  drawBackground(now);
  ctx.save();
  if (now < game.shakeUntil) {
    const s = Math.sin(now / 18) * 4;
    ctx.translate(s, 0);
  }
  drawPanel(0, now);
  drawPanel(1, now);
  drawMarkers(now);
  ctx.restore();
  drawHeader();
  drawFooter(now);
  if (game.state === 'menu') drawMenu();
  else if (game.state === 'paused') drawPaused();
  else if (game.state === 'win') drawWin();
}

/* ---------------- Input ---------------- */

function toLogical(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left - viewOX) / viewScale,
    y: (event.clientY - rect.top - viewOY) / viewScale,
  };
}
function panelAt(x, y) {
  for (const panel of [0, 1]) {
    if (x >= PANEL_X[panel] && x <= PANEL_X[panel] + PANEL_W && y >= PANEL_Y && y <= PANEL_Y + PANEL_H) {
      return { panel, x: x - PANEL_X[panel], y: y - PANEL_Y };
    }
  }
  return null;
}

canvas.addEventListener('pointermove', (event) => {
  const p = toLogical(event);
  const hit = panelAt(p.x, p.y);
  if (hit && game.state === 'playing') {
    game.cursor = { ...hit, visible: true, keyboard: false };
    canvas.style.cursor = 'none';
  } else {
    game.cursor.visible = false;
    canvas.style.cursor = 'pointer';
  }
});
canvas.addEventListener('pointerdown', (event) => {
  const p = toLogical(event);
  for (let i = buttons.length - 1; i >= 0; i--) {
    const b = buttons[i];
    if (b.w > 0 && p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
      soundClick();
      b.action();
      return;
    }
  }
  const hit = panelAt(p.x, p.y);
  if (hit) {
    game.cursor = { ...hit, visible: true, keyboard: false };
    markAt(hit.panel, hit.x, hit.y);
  }
});

window.addEventListener('keydown', (event) => {
  const key = event.key;
  const step = event.shiftKey ? 42 : 14;
  const move = (dx, dy) => {
    game.cursor.x = Math.min(PANEL_W - 8, Math.max(8, game.cursor.x + dx));
    game.cursor.y = Math.min(PANEL_H - 8, Math.max(8, game.cursor.y + dy));
    game.cursor.visible = true;
    game.cursor.keyboard = true;
    event.preventDefault();
  };
  if (key === 'ArrowLeft' || key === 'a') move(-step, 0);
  else if (key === 'ArrowRight' || key === 'd') move(step, 0);
  else if (key === 'ArrowUp' || key === 'w') move(0, -step);
  else if (key === 'ArrowDown' || key === 's') move(0, step);
  else if (key === 'Tab') { game.cursor.panel = 1 - game.cursor.panel; game.cursor.visible = true; event.preventDefault(); }
  else if (key === 'Enter' || key === ' ') {
    event.preventDefault();
    if (game.state === 'menu') startScene(0);
    else if (game.state === 'win') startScene((game.sceneIndex + 1) % SCENES.length);
    else if (game.state === 'playing') markAt(game.cursor.panel, game.cursor.x, game.cursor.y);
  } else if (key === 'h' || key === 'H') useHint();
  else if (key === 'p' || key === 'P' || key === 'Escape') togglePause();
  else if (key === 'r' || key === 'R') startScene(game.sceneIndex);
  else if (key === 'm' || key === 'M') setMuted(!isMuted());
  else if (key === '1' || key === '2' || key === '3') startScene(Number(key) - 1);
});

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
  viewScale = Math.min(window.innerWidth / W, window.innerHeight / H);
  viewOX = (window.innerWidth - W * viewScale) / 2;
  viewOY = (window.innerHeight - H * viewScale) / 2;
  canvas.dataset.scale = String(viewScale * dpr);
}
window.addEventListener('resize', resize);
resize();

/* ---------------- Screenshot poses (deterministic, for shots.json) ---------------- */

function poseShot() {
  if (!shot) return;
  const pose = (sceneIndex, foundIds, elapsed, score, mistakes, hintsLeft, message, cursor) => {
    startScene(sceneIndex, false);
    game.found = new Set(foundIds);
    game.elapsed = elapsed;
    game.score = score;
    game.combo = 2;
    game.mistakes = mistakes;
    game.hintsLeft = hintsLeft;
    game.hintsUsed = 3 - hintsLeft;
    if (cursor) game.cursor = { ...cursor, visible: true, keyboard: true };
    say(message, 600);
  };
  if (shot === 'play') {
    pose(0, ['moon', 'telescope', 'cat-scarf'], 84, 375, 1, 2,
      'Found it! The cat lost its red scarf. 6 remaining.',
      { panel: 1, x: 222, y: 300 });
  } else if (shot === 'market') {
    pose(1, ['lantern', 'fruit', 'cat'], 112, 350, 2, 2,
      'Found it! The market cat wandered off. 6 remaining.',
      { panel: 0, x: 471, y: 230 });
  } else if (shot === 'station') {
    pose(2, ['clock', 'sign', 'lamp', 'suitcase'], 96, 500, 1, 3,
      'Found it! The platform lamp went out. 5 remaining.',
      { panel: 1, x: 399, y: 308 });
  } else if (shot === 'win') {
    startScene(0, false);
    game.found = new Set(scene().diffs.map((d) => d.id));
    game.elapsed = 148;
    game.score = 1025;
    game.mistakes = 2;
    game.hintsLeft = 2;
    game.hintsUsed = 1;
    game.state = 'win';
    game.completed = new Set(['observatory']);
    game.totalScore = 1177;
    say('Scene complete in 02:28 with 2 wrong clicks.', 600);
  } else if (shot === 'menu') {
    game.state = 'menu';
  }
}
poseShot();

/* ---------------- Main loop ---------------- */

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (game.state === 'playing' && !shot) game.elapsed += dt;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = '#10131f';
  ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);
  ctx.translate(viewOX, viewOY);
  ctx.scale(viewScale, viewScale);
  draw(now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Exposed for headless verification of the click logic.
window.__doubleStar = { game, markAt, startScene, useHint, SCENES };
