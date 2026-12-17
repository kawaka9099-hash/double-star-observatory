// paint.js — tiny deterministic canvas painting helpers shared by every scene.
// No images, no fonts, no network: every picture in the game is drawn with these.

export function seeded(seed) {
  // mulberry32: same seed, same stars / snow / sparkles on every load.
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function rr(c, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + rad, y);
  c.arcTo(x + w, y, x + w, y + h, rad);
  c.arcTo(x + w, y + h, x, y + h, rad);
  c.arcTo(x, y + h, x, y, rad);
  c.arcTo(x, y, x + w, y, rad);
  c.closePath();
}

export function fillRR(c, x, y, w, h, r, color) {
  rr(c, x, y, w, h, r);
  c.fillStyle = color;
  c.fill();
}

export function circle(c, x, y, r, color) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fillStyle = color;
  c.fill();
}

export function ring(c, x, y, r, color, width = 3) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke();
}

export function ellipse(c, x, y, rx, ry, color, rot = 0) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  c.fillStyle = color;
  c.fill();
}

export function poly(c, points, color) {
  c.beginPath();
  c.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) c.lineTo(points[i][0], points[i][1]);
  c.closePath();
  c.fillStyle = color;
  c.fill();
}

export function line(c, x1, y1, x2, y2, color, width = 3, cap = 'round') {
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  c.strokeStyle = color;
  c.lineWidth = width;
  c.lineCap = cap;
  c.stroke();
}

export function curve(c, x1, y1, cx, cy, x2, y2, color, width = 3) {
  c.beginPath();
  c.moveTo(x1, y1);
  c.quadraticCurveTo(cx, cy, x2, y2);
  c.strokeStyle = color;
  c.lineWidth = width;
  c.lineCap = 'round';
  c.stroke();
}

export function text(c, str, x, y, size, color, align = 'center', weight = 700, font = 'Georgia, serif') {
  c.fillStyle = color;
  c.font = `${weight} ${size}px ${font}`;
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.fillText(str, x, y);
}

export function vGrad(c, y0, y1, stops) {
  const g = c.createLinearGradient(0, y0, 0, y1);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

export function glow(c, x, y, r, color) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(255,220,150,0)');
  c.fillStyle = g;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
}

export function starField(c, seed, count, w, hMax, alpha = 0.9) {
  const rnd = seeded(seed);
  for (let i = 0; i < count; i++) {
    const x = rnd() * w;
    const y = rnd() * hMax;
    const r = 0.8 + rnd() * 1.7;
    c.globalAlpha = alpha * (0.35 + rnd() * 0.65);
    circle(c, x, y, r, '#fff6d8');
    if (r > 2.1) {
      line(c, x - 5, y, x + 5, y, '#fff6d8', 1);
      line(c, x, y - 5, x, y + 5, '#fff6d8', 1);
    }
  }
  c.globalAlpha = 1;
}

export function pine(c, x, y, s, dark, snow) {
  // y is the ground line; s is overall height.
  fillRR(c, x - 3 * s / 60, y - 14 * s / 60, 6 * s / 60, 14 * s / 60, 2, '#5b3a26');
  for (let i = 0; i < 3; i++) {
    const w = (44 - i * 10) * s / 60;
    const top = y - s + i * 16 * s / 60;
    const bot = top + 30 * s / 60;
    poly(c, [[x - w / 2, bot], [x + w / 2, bot], [x, top]], dark);
    if (snow) poly(c, [[x - w / 4, top + 13 * s / 60], [x + w / 4, top + 13 * s / 60], [x, top]], '#eef4ff');
  }
}

export function cat(c, x, y, s, body, scarf) {
  // A sitting cat, y = ground. s ~ 1 is about 44px tall.
  ellipse(c, x, y - 13 * s, 15 * s, 14 * s, body);
  circle(c, x + 2 * s, y - 32 * s, 11 * s, body);
  poly(c, [[x - 8 * s, y - 38 * s], [x - 4 * s, y - 50 * s], [x + 1 * s, y - 40 * s]], body);
  poly(c, [[x + 5 * s, y - 40 * s], [x + 11 * s, y - 50 * s], [x + 13 * s, y - 37 * s]], body);
  curve(c, x - 13 * s, y - 4 * s, x - 30 * s, y - 2 * s, x - 28 * s, y - 20 * s, body, 6 * s);
  circle(c, x - 2 * s, y - 33 * s, 1.8 * s, '#20242e');
  circle(c, x + 7 * s, y - 33 * s, 1.8 * s, '#20242e');
  if (scarf) {
    fillRR(c, x - 8 * s, y - 24 * s, 20 * s, 6 * s, 3 * s, scarf);
    fillRR(c, x + 6 * s, y - 20 * s, 6 * s, 14 * s, 3 * s, scarf);
  }
}

export function lantern(c, x, y, r, color, lit = true) {
  if (lit) glow(c, x, y, r * 3.1, 'rgba(255,196,92,0.55)');
  ellipse(c, x, y, r * 0.82, r, color);
  c.strokeStyle = 'rgba(90,40,20,0.45)';
  c.lineWidth = 1.4;
  for (const f of [-0.45, 0, 0.45]) {
    c.beginPath();
    c.ellipse(x, y, Math.max(2, r * 0.82 * (1 - Math.abs(f))), r, 0, 0, Math.PI * 2);
    c.stroke();
  }
  fillRR(c, x - r * 0.34, y - r - 4, r * 0.68, 6, 2, '#7a3b22');
  fillRR(c, x - r * 0.34, y + r - 2, r * 0.68, 6, 2, '#7a3b22');
  line(c, x, y + r + 4, x, y + r + 15, '#e8b34b', 2.5);
}

export function bulbString(c, x0, y0, x1, y1, sag, count, colors, missing = -1, dim = -1) {
  curve(c, x0, y0, (x0 + x1) / 2, Math.max(y0, y1) + sag, x1, y1, 'rgba(30,26,40,0.85)', 2);
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0.5 : i / (count - 1);
    const x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * ((x0 + x1) / 2) + t * t * x1;
    const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (Math.max(y0, y1) + sag) + t * t * y1;
    if (i === missing) continue;
    line(c, x, y, x, y + 7, 'rgba(30,26,40,0.85)', 2);
    if (i !== dim) glow(c, x, y + 13, 17, 'rgba(255,205,110,0.5)');
    circle(c, x, y + 13, 6, i === dim ? '#6d7285' : colors[i % colors.length]);
    circle(c, x - 2, y + 11, 2, 'rgba(255,255,255,0.85)');
  }
}

export function steam(c, x, y, s, count, color = 'rgba(255,255,255,0.75)') {
  for (let i = 0; i < count; i++) {
    const ox = (i - (count - 1) / 2) * 13 * s;
    curve(c, x + ox, y, x + ox - 8 * s, y - 16 * s, x + ox + 3 * s, y - 32 * s, color, 4 * s);
  }
}

export function bird(c, x, y, s, color) {
  curve(c, x - 11 * s, y, x - 4 * s, y - 7 * s, x, y, color, 2.6 * s);
  curve(c, x, y, x + 4 * s, y - 7 * s, x + 11 * s, y, color, 2.6 * s);
}
