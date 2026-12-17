// scenes.js — three hand-drawn-by-code pictures and their hidden differences.
// Each painter draws the same scene twice: once plain, once with a set of
// difference ids switched on. Panel space is always 600 x 470.

import {
  seeded, rr, fillRR, circle, ring, ellipse, poly, line, curve, text,
  vGrad, glow, starField, pine, cat, lantern, bulbString, steam, bird,
} from './paint.js';

export const PANEL_W = 600;
export const PANEL_H = 470;

/* ---------------- Scene 1: mountain observatory at dusk ---------------- */

function paintObservatory(c, v) {
  // Dusk sky
  c.fillStyle = vGrad(c, 0, 470, [[0, '#232a52'], [0.45, '#5b4470'], [0.72, '#c96f5a'], [1, '#f2b879']]);
  c.fillRect(0, 0, 600, 470);
  starField(c, 7101, 90, 600, 210, 0.85);

  // Comet (difference: present / gone)
  if (!v.has('comet')) {
    glow(c, 132, 74, 34, 'rgba(190,230,255,0.65)');
    for (let i = 0; i < 4; i++) {
      line(c, 132, 74, 72 - i * 4, 44 + i * 9, `rgba(190,230,255,${0.75 - i * 0.16})`, 4 - i * 0.7);
    }
    circle(c, 132, 74, 7, '#eaf7ff');
  }

  // Moon (difference: crescent / full)
  glow(c, 505, 72, 66, 'rgba(255,236,180,0.5)');
  circle(c, 505, 72, 34, '#f7e7b4');
  circle(c, 492, 60, 6, '#e8d193');
  circle(c, 518, 84, 8, '#e8d193');
  circle(c, 512, 54, 4, '#e8d193');
  if (!v.has('moon')) circle(c, 488, 62, 30, '#3a3560');

  // Far mountains with snow caps
  poly(c, [[0, 330], [90, 215], [170, 300], [255, 195], [345, 305], [430, 225], [520, 315], [600, 250], [600, 470], [0, 470]], '#4a4470');
  for (const [x, y, s] of [[90, 215, 30], [255, 195, 36], [430, 225, 28]]) {
    poly(c, [[x - s, y + s * 0.95], [x - s * 0.35, y + s * 0.55], [x, y + s * 0.8], [x + s * 0.4, y + s * 0.5], [x + s, y + s * 0.95], [x, y]], '#e9eefb');
  }
  poly(c, [[0, 385], [130, 305], [300, 375], [470, 310], [600, 375], [600, 470], [0, 470]], '#37335c');

  // Snowy ground
  c.beginPath();
  c.moveTo(0, 398);
  c.quadraticCurveTo(160, 372, 330, 394);
  c.quadraticCurveTo(480, 412, 600, 392);
  c.lineTo(600, 470);
  c.lineTo(0, 470);
  c.closePath();
  c.fillStyle = '#dfe8f7';
  c.fill();
  const rnd = seeded(4242);
  for (let i = 0; i < 70; i++) circle(c, rnd() * 600, 400 + rnd() * 62, 1.4 + rnd() * 1.6, 'rgba(255,255,255,0.9)');

  // Pines (difference: big left pine loses its snow caps)
  pine(c, 52, 408, 118, '#22382f', !v.has('pine-snow'));
  pine(c, 112, 416, 82, '#2a4638', true);
  pine(c, 568, 414, 104, '#22382f', true);
  pine(c, 528, 420, 66, '#2a4638', true);

  // Observatory tower
  fillRR(c, 172, 238, 146, 168, 10, '#8d7d72');
  c.save();
  rr(c, 172, 238, 146, 168, 10);
  c.clip();
  const stones = seeded(99);
  for (let i = 0; i < 46; i++) {
    fillRR(c, 176 + stones() * 132, 244 + stones() * 154, 16 + stones() * 20, 9, 4, stones() > 0.5 ? '#7d6c60' : '#9a887a');
  }
  c.restore();
  fillRR(c, 164, 228, 162, 16, 7, '#5f4a3d');

  // Dome with slit
  c.beginPath();
  c.arc(245, 232, 84, Math.PI, 0);
  c.closePath();
  c.fillStyle = '#3f6d7a';
  c.fill();
  c.beginPath();
  c.arc(245, 232, 84, Math.PI, 0);
  c.strokeStyle = '#2c4f59';
  c.lineWidth = 4;
  c.stroke();
  for (const dx of [-56, -28, 28, 56]) curve(c, 245 + dx, 232, 245 + dx * 0.8, 180, 245 + dx * 0.25, 152, 'rgba(20,50,60,0.5)', 3);
  poly(c, [[252, 232], [286, 232], [272, 150], [246, 150]], '#1d2438');

  // Telescope (difference: brass / teal tube)
  c.save();
  c.translate(292, 196);
  c.rotate(-0.62);
  fillRR(c, -14, -17, 118, 34, 14, v.has('telescope') ? '#2e8f86' : '#c98f3d');
  fillRR(c, 78, -20, 26, 40, 8, v.has('telescope') ? '#1f6a63' : '#a8742c');
  fillRR(c, -30, -10, 20, 20, 6, '#4a3b2c');
  circle(c, 104, 0, 11, '#bfe6f2');
  c.restore();
  line(c, 292, 212, 272, 252, '#4a3b2c', 7);
  line(c, 292, 212, 314, 252, '#4a3b2c', 7);

  // Flag on the dome (difference: teal star flag / red striped flag)
  line(c, 245, 150, 245, 104, '#e8e2d2', 4);
  if (v.has('flag')) {
    poly(c, [[245, 104], [291, 112], [245, 124]], '#c94f4f');
    poly(c, [[245, 111], [272, 115], [245, 118]], '#f6ead2');
  } else {
    poly(c, [[245, 104], [291, 112], [245, 124]], '#2e8f86');
    circle(c, 258, 113, 4.5, '#ffe9a8');
  }

  // Round tower window (difference: lit / dark) and door
  glow(c, 222, 300, 34, v.has('window') ? 'rgba(0,0,0,0)' : 'rgba(255,205,110,0.55)');
  circle(c, 222, 300, 17, v.has('window') ? '#2c3148' : '#ffd98a');
  ring(c, 222, 300, 17, '#5f4a3d', 5);
  line(c, 205, 300, 239, 300, '#5f4a3d', 3);
  line(c, 222, 283, 222, 317, '#5f4a3d', 3);
  fillRR(c, 262, 344, 40, 62, 16, '#5b3a26');
  circle(c, 294, 376, 4, '#e8b34b');

  // Keeper's cottage
  fillRR(c, 404, 322, 142, 86, 6, '#a9714f');
  for (let i = 0; i < 5; i++) line(c, 404, 338 + i * 16, 546, 338 + i * 16, 'rgba(90,50,30,0.35)', 2);
  poly(c, [[392, 326], [475, 272], [558, 326]], '#6e3f35');
  poly(c, [[392, 326], [475, 272], [558, 326], [540, 326], [475, 284], [410, 326]], '#f2f5fc');
  fillRR(c, 512, 282, 20, 34, 3, '#7d6c60');
  steam(c, 522, 276, 0.8, 2, 'rgba(255,255,255,0.65)');
  for (const wx of [420, 492]) {
    glow(c, wx + 17, 356, 32, 'rgba(255,205,110,0.5)');
    fillRR(c, wx, 338, 34, 36, 4, '#ffd98a');
    line(c, wx + 17, 338, wx + 17, 374, '#6e3f35', 3);
    line(c, wx, 356, wx + 34, 356, '#6e3f35', 3);
    fillRR(c, wx - 3, 374, 40, 7, 3, '#f2f5fc');
  }
  fillRR(c, 458, 352, 34, 56, 12, '#4f6d5a');
  circle(c, 486, 382, 3.5, '#e8b34b');
  // Wreath on the cottage door
  ring(c, 475, 368, 9, '#2a5d3a', 5);
  circle(c, 475, 359, 3, '#c94f4f');

  // String of bulbs tower -> cottage (difference: one bulb missing)
  bulbString(c, 322, 262, 408, 300, 34, 6, ['#ffd166', '#ff8fa3', '#8fd6c9', '#ffe9a8'], v.has('bulb') ? 3 : -1);

  // Cat on the cottage roof (difference: red scarf / no scarf)
  cat(c, 452, 302, 0.92, '#333947', v.has('cat-scarf') ? null : '#c94f4f');

  // Wooden sign (difference: OBS 7 / OBS 9)
  line(c, 104, 402, 104, 446, '#5b3a26', 7);
  fillRR(c, 62, 372, 86, 36, 7, '#7a5230');
  fillRR(c, 66, 376, 78, 28, 5, '#96683c');
  text(c, v.has('sign') ? 'OBS 9' : 'OBS 7', 105, 391, 21, '#ffe9c4');

  // Path of footprints and a sled
  for (let i = 0; i < 6; i++) ellipse(c, 300 + i * 22, 428 + (i % 2) * 8, 7, 4, 'rgba(160,180,215,0.8)', 0.4);
  curve(c, 150, 444, 185, 452, 218, 444, '#a34a3a', 5);
  fillRR(c, 158, 430, 52, 9, 4, '#c96f5a');
  line(c, 166, 439, 166, 447, '#7a3b2c', 4);
  line(c, 202, 439, 202, 447, '#7a3b2c', 4);
}

/* ---------------- Scene 2: night market lane ---------------- */

function stall(c, x, awning, sign, signColor) {
  // Wooden stall: posts, counter, striped awning, hanging sign.
  fillRR(c, x, 252, 10, 160, 3, '#6e4a2f');
  fillRR(c, x + 196, 252, 10, 160, 3, '#6e4a2f');
  fillRR(c, x - 8, 356, 222, 58, 6, '#8a5a36');
  fillRR(c, x - 8, 356, 222, 14, 6, '#a9714f');
  for (let i = 0; i < 6; i++) {
    poly(c, [[x - 16 + i * 40, 252], [x + 24 + i * 40, 252], [x + 12 + i * 40, 206], [x - 4 + i * 40, 206]],
      i % 2 ? '#f6ead2' : awning);
    circle(c, x + 4 + i * 40, 254, 10, i % 2 ? '#f6ead2' : awning);
  }
  fillRR(c, x + 38, 262, 130, 34, 7, signColor);
  text(c, sign, x + 103, 280, 21, '#fff3d6', 'center', 800, 'Verdana, sans-serif');
}

function bowl(c, x, y, soup) {
  poly(c, [[x - 24, y], [x + 24, y], [x + 15, y + 17], [x - 15, y + 17]], '#eef2f7');
  ellipse(c, x, y, 24, 6, soup);
  circle(c, x - 8, y - 1, 4, '#7fb069');
  circle(c, x + 7, y + 1, 4, '#e8b34b');
  line(c, x + 10, y - 4, x + 30, y - 24, '#8a5a36', 3.5);
  line(c, x + 16, y - 3, x + 36, y - 20, '#8a5a36', 3.5);
}

function paintMarket(c, v) {
  c.fillStyle = vGrad(c, 0, 470, [[0, '#191d38'], [0.55, '#33264d'], [1, '#57355a']]);
  c.fillRect(0, 0, 600, 470);
  starField(c, 2026, 60, 600, 150, 0.7);
  circle(c, 548, 52, 22, '#f7e7b4');
  circle(c, 538, 46, 19, '#232040');

  // Rooftops behind the lane
  poly(c, [[0, 210], [0, 120], [70, 84], [150, 120], [150, 210]], '#2b2748');
  poly(c, [[450, 210], [450, 116], [525, 80], [600, 116], [600, 210]], '#2b2748');
  for (const [x, y] of [[36, 150], [92, 138], [486, 146], [542, 132]]) {
    glow(c, x + 11, y + 14, 26, 'rgba(255,205,110,0.45)');
    fillRR(c, x, y, 22, 28, 3, '#ffd98a');
  }

  // Lane floor with warm pool of light
  poly(c, [[0, 470], [120, 330], [480, 330], [600, 470]], '#4a3550');
  ellipse(c, 300, 428, 230, 42, 'rgba(255,190,100,0.20)');
  for (let i = 0; i < 5; i++) line(c, 90 + i * 105, 470, 190 + i * 55, 336, 'rgba(30,22,44,0.5)', 3);

  // Overhead bulb strings (difference: one bulb missing on the top string)
  bulbString(c, 8, 66, 300, 40, 52, 9, ['#ffd166', '#ff8fa3', '#8fd6c9'], v.has('bulb') ? 5 : -1);
  bulbString(c, 300, 40, 592, 70, 52, 9, ['#8fd6c9', '#ffd166', '#ffb4a2']);
  bulbString(c, 30, 150, 570, 142, 44, 11, ['#ffe9a8', '#ff8fa3', '#ffd166']);

  // Big lanterns (difference: left lantern red / teal)
  line(c, 92, 96, 92, 118, '#20242e', 3);
  lantern(c, 92, 152, 32, v.has('lantern') ? '#2e8f86' : '#d64545');
  line(c, 508, 92, 508, 114, '#20242e', 3);
  lantern(c, 508, 148, 32, '#e8862e');
  lantern(c, 300, 118, 24, '#d64545');

  // Arch banner (difference: stars / dots pattern)
  fillRR(c, 196, 158, 208, 40, 9, '#7a2e3f');
  fillRR(c, 202, 164, 196, 28, 6, '#93394e');
  text(c, 'NIGHT MARKET', 300, 179, 20, '#ffe9c4', 'center', 800, 'Verdana, sans-serif');
  for (const bx of [216, 384]) {
    if (v.has('banner') && bx === 216) {
      circle(c, bx, 178, 5, '#ffd166');
      circle(c, bx, 166, 3, '#ffd166');
      circle(c, bx, 190, 3, '#ffd166');
    } else {
      text(c, '★', bx, 179, 17, '#ffd166');
    }
  }

  // Left stall: noodle bowls (difference: sign number, steam count)
  stall(c, 26, '#c94f4f', v.has('sign') ? 'NOODLES 9' : 'NOODLES 8', '#5b3a5e');
  bowl(c, 86, 340, '#e8a34b');
  bowl(c, 158, 340, '#c96f5a');
  steam(c, 86, 330, 0.9, v.has('steam') ? 1 : 3);
  steam(c, 158, 330, 0.9, 2);
  // Vendor with hat (difference: hat colour)
  circle(c, 122, 316, 15, '#f2c09a');
  ellipse(c, 122, 304, 22, 7, v.has('hat') ? '#2e8f86' : '#e8b34b');
  fillRR(c, 108, 290, 28, 15, 6, v.has('hat') ? '#2e8f86' : '#e8b34b');
  circle(c, 116, 316, 2.2, '#20242e');
  circle(c, 128, 316, 2.2, '#20242e');
  curve(c, 116, 323, 122, 328, 128, 323, '#a34a3a', 2.5);

  // Right stall: fruit and jars (difference: awning colour)
  stall(c, 368, v.has('awning') ? '#7a5ea8' : '#2e8f86', 'FRUIT & TEA', '#274156');
  for (let i = 0; i < 4; i++) {
    const jx = 404 + i * 42;
    fillRR(c, jx, 316, 30, 38, 7, ['#e8b34b', '#c94f4f', '#7fb069', '#e8862e'][i]);
    fillRR(c, jx + 4, 308, 22, 10, 4, '#5b3a26');
    circle(c, jx + 15, 334, 8, 'rgba(255,255,255,0.35)');
  }

  // Crates in front (difference: red apples / oranges)
  for (const cx of [66, 430]) {
    fillRR(c, cx, 414, 92, 44, 5, '#8a5a36');
    for (let i = 0; i < 4; i++) line(c, cx, 425 + i * 11, cx + 92, 425 + i * 11, 'rgba(80,48,26,0.55)', 2.5);
    for (let i = 0; i < 5; i++) {
      const fx = cx + 14 + i * 17;
      circle(c, fx, 412, 10, cx === 66 && v.has('fruit') ? '#e8862e' : (cx === 66 ? '#d64545' : '#e8b34b'));
      ellipse(c, fx + 4, 402, 5, 3, '#7fb069', -0.6);
    }
  }

  // Stools, a paper star, and the market cat (difference: cat gone)
  for (const sx of [238, 330]) {
    fillRR(c, sx, 420, 40, 10, 4, '#c94f4f');
    line(c, sx + 7, 430, sx + 4, 454, '#6e4a2f', 5);
    line(c, sx + 33, 430, sx + 36, 454, '#6e4a2f', 5);
  }
  glow(c, 300, 392, 30, 'rgba(255,220,150,0.6)');
  text(c, '★', 300, 392, 34, '#ffd166');
  if (!v.has('cat')) cat(c, 292, 456, 0.85, '#e8e2d2', '#2e8f86');

  // Hanging price tags
  for (const [tx, label] of [[52, '5'], [196, '8'], [392, '6'], [536, '7']]) {
    line(c, tx, 296, tx, 312, '#20242e', 2);
    fillRR(c, tx - 13, 312, 26, 30, 4, '#f6ead2');
    text(c, label, tx, 328, 17, '#7a2e3f', 'center', 800, 'Verdana, sans-serif');
  }
}

/* ---------------- Scene 3: vintage train station ---------------- */

function paintStation(c, v) {
  c.fillStyle = vGrad(c, 0, 470, [[0, '#a8d4e6'], [0.55, '#d9ecf2'], [1, '#f6e3c2']]);
  c.fillRect(0, 0, 600, 470);
  glow(c, 66, 62, 60, 'rgba(255,230,160,0.75)');
  circle(c, 66, 62, 27, '#ffe9a8');
  for (const [x, y, s] of [[180, 66, 1], [420, 48, 0.8], [530, 92, 0.65]]) {
    ellipse(c, x, y, 42 * s, 15 * s, 'rgba(255,255,255,0.92)');
    ellipse(c, x + 26 * s, y + 4 * s, 32 * s, 12 * s, 'rgba(255,255,255,0.92)');
  }
  // Birds (difference: three / two)
  bird(c, 300, 74, 1, '#3d4a5c');
  bird(c, 348, 58, 0.8, '#3d4a5c');
  if (!v.has('birds')) bird(c, 262, 52, 0.7, '#3d4a5c');

  // Distant hills and trees
  poly(c, [[0, 250], [140, 175], [300, 245], [460, 180], [600, 240], [600, 470], [0, 470]], '#9db98a');
  pine(c, 560, 262, 76, '#4a6d4f', false);
  pine(c, 30, 268, 64, '#557a58', false);

  // Station building with clock (difference: clock hands)
  fillRR(c, 24, 168, 178, 196, 6, '#c98d64');
  for (let i = 0; i < 6; i++) line(c, 24, 196 + i * 28, 202, 196 + i * 28, 'rgba(120,70,40,0.3)', 2);
  poly(c, [[12, 172], [113, 108], [214, 172]], '#7a4a3a');
  poly(c, [[12, 172], [113, 108], [214, 172], [196, 172], [113, 122], [30, 172]], '#96604a');
  circle(c, 113, 190, 30, '#fdf6e3');
  ring(c, 113, 190, 30, '#5b3a26', 5);
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    circle(c, 113 + Math.sin(a) * 24, 190 - Math.cos(a) * 24, 2, '#5b3a26');
  }
  const hourA = (v.has('clock') ? 4.15 : 10.15) * Math.PI / 6;
  const minA = (v.has('clock') ? 0.5 : 0.1) * Math.PI;
  line(c, 113, 190, 113 + Math.sin(hourA) * 15, 190 - Math.cos(hourA) * 15, '#333947', 5);
  line(c, 113, 190, 113 + Math.sin(minA) * 22, 190 - Math.cos(minA) * 22, '#333947', 3.5);
  circle(c, 113, 190, 3.5, '#c94f4f');
  fillRR(c, 44, 248, 44, 58, 5, '#bfe0ea');
  fillRR(c, 138, 248, 44, 58, 5, '#bfe0ea');
  line(c, 66, 248, 66, 306, '#7a4a3a', 3);
  line(c, 160, 248, 160, 306, '#7a4a3a', 3);
  fillRR(c, 92, 300, 42, 64, 14, '#4f6d5a');
  circle(c, 126, 334, 3.5, '#e8b34b');

  // Hanging platform sign (difference: PLATFORM 3 / 5)
  line(c, 226, 150, 226, 176, '#333947', 4);
  line(c, 330, 150, 330, 176, '#333947', 4);
  fillRR(c, 208, 176, 140, 40, 8, '#274156');
  text(c, v.has('sign') ? 'PLATFORM 5' : 'PLATFORM 3', 278, 197, 19, '#fdf6e3', 'center', 800, 'Verdana, sans-serif');
  fillRR(c, 196, 142, 164, 10, 5, '#5b3a26');

  // The train: two carriages and a locomotive nose
  fillRR(c, 222, 252, 356, 104, 16, '#3f6d7a');
  fillRR(c, 222, 252, 356, 26, 13, '#2c4f59');
  fillRR(c, 222, 330, 356, 12, 5, '#e8b34b');
  // Steam (difference: three puffs / one)
  const puffs = v.has('steam') ? [[548, 222, 20]] : [[548, 222, 20], [522, 196, 26], [488, 168, 32]];
  for (const [x, y, r] of puffs) {
    circle(c, x, y, r, 'rgba(255,255,255,0.92)');
    circle(c, x + r * 0.7, y + 6, r * 0.7, 'rgba(255,255,255,0.85)');
  }
  fillRR(c, 532, 228, 26, 30, 5, '#333947');
  // Windows; one holds a passenger (difference: passenger gone)
  for (let i = 0; i < 5; i++) {
    const wx = 244 + i * 66;
    fillRR(c, wx, 288, 46, 40, 8, '#cfeaf2');
    if (i === 2 && !v.has('passenger')) {
      circle(c, wx + 23, 306, 11, '#f2c09a');
      ellipse(c, wx + 23, 296, 15, 6, '#c94f4f');
      fillRR(c, wx + 12, 316, 22, 12, 5, '#7a5ea8');
    } else if (i === 4) {
      circle(c, wx + 23, 308, 10, '#8a5a3a');
      fillRR(c, wx + 12, 318, 22, 10, 5, '#2e8f86');
    }
    line(c, wx, 308, wx + 46, 308, 'rgba(44,79,89,0.5)', 3);
  }
  text(c, 'STARLIGHT LINE', 400, 266, 17, '#fdf6e3', 'center', 800, 'Verdana, sans-serif');
  for (const wx of [268, 348, 452, 532]) {
    circle(c, wx, 368, 21, '#333947');
    circle(c, wx, 368, 9, '#8d99a8');
    for (let i = 0; i < 3; i++) {
      const a = i * Math.PI / 3;
      line(c, wx - Math.cos(a) * 17, 368 - Math.sin(a) * 17, wx + Math.cos(a) * 17, 368 + Math.sin(a) * 17, '#5c6a7a', 4);
    }
  }

  // Platform, tracks, bench
  fillRR(c, 0, 388, 600, 82, 0, '#b8a894');
  for (let i = 0; i < 8; i++) line(c, i * 80, 388, i * 80 - 26, 470, 'rgba(110,92,72,0.5)', 3);
  fillRR(c, 0, 380, 600, 10, 0, '#8d7d68');
  line(c, 210, 392, 600, 392, '#6d7285', 4);
  for (const bx of [70, 250]) {
    fillRR(c, bx, 414, 96, 10, 4, '#8a5a36');
    fillRR(c, bx, 392, 96, 9, 4, '#a9714f');
    line(c, bx + 10, 424, bx + 8, 448, '#5b3a26', 6);
    line(c, bx + 86, 424, bx + 88, 448, '#5b3a26', 6);
  }

  // Poster on the wall (difference: sun poster / moon poster)
  fillRR(c, 150, 318, 44, 58, 3, '#fdf6e3');
  if (v.has('poster')) {
    fillRR(c, 154, 322, 36, 34, 3, '#2b3358');
    circle(c, 172, 339, 10, '#f7e7b4');
    circle(c, 166, 335, 9, '#2b3358');
  } else {
    fillRR(c, 154, 322, 36, 34, 3, '#a8d4e6');
    circle(c, 172, 339, 11, '#e8b34b');
  }
  text(c, 'VISIT', 172, 366, 11, '#7a4a3a', 'center', 800, 'Verdana, sans-serif');

  // Lamp post (difference: lit / unlit)
  line(c, 486, 448, 486, 330, '#333947', 7);
  curve(c, 486, 330, 486, 312, 508, 312, '#333947', 6);
  if (!v.has('lamp')) glow(c, 512, 326, 38, 'rgba(255,215,130,0.8)');
  circle(c, 512, 326, 13, v.has('lamp') ? '#aeb8c4' : '#ffe9a8');
  ring(c, 512, 326, 13, '#333947', 3.5);

  // Suitcases (difference: big case teal / red) and the station cat
  fillRR(c, 392, 408, 62, 44, 8, v.has('suitcase') ? '#c94f4f' : '#2e8f86');
  fillRR(c, 392, 426, 62, 8, 3, 'rgba(0,0,0,0.25)');
  curve(c, 408, 408, 423, 392, 438, 408, '#5b3a26', 5);
  fillRR(c, 462, 422, 46, 32, 7, '#e8b34b');
  fillRR(c, 462, 435, 46, 6, 3, 'rgba(0,0,0,0.22)');
  if (!v.has('cat')) cat(c, 118, 414, 0.8, '#e8862e', null);

  // Flower pots along the platform edge
  for (const fx of [196, 560]) {
    poly(c, [[fx - 16, 452], [fx + 16, 452], [fx + 11, 428], [fx - 11, 428]], '#b45a41');
    for (const [dx, dy, col] of [[-10, 420, '#e86a8a'], [0, 412, '#ffd166'], [10, 420, '#c94f4f']]) {
      circle(c, fx + dx, dy, 7, col);
      circle(c, fx + dx, dy, 2.6, '#fff3d6');
    }
  }
}

/* ---------------- Scene registry ---------------- */

export const SCENES = [
  {
    id: 'observatory',
    title: 'The Observatory at Dusk',
    subtitle: 'A keeper, a cat, and a telescope pointed at first stars.',
    paint: paintObservatory,
    diffs: [
      { id: 'moon', x: 505, y: 72, r: 40, label: 'The moon is full, not crescent' },
      { id: 'comet', x: 132, y: 74, r: 38, label: 'The comet has vanished' },
      { id: 'flag', x: 268, y: 114, r: 30, label: 'The dome flag changed colour' },
      { id: 'telescope', x: 340, y: 168, r: 42, label: 'The telescope tube changed colour' },
      { id: 'window', x: 222, y: 300, r: 30, label: 'The round window went dark' },
      { id: 'bulb', x: 380, y: 318, r: 30, label: 'A string bulb is missing' },
      { id: 'cat-scarf', x: 452, y: 282, r: 34, label: 'The cat lost its red scarf' },
      { id: 'sign', x: 105, y: 390, r: 36, label: 'The sign reads OBS 9, not OBS 7' },
      { id: 'pine-snow', x: 52, y: 336, r: 42, label: 'The tall pine lost its snow' },
    ],
  },
  {
    id: 'market',
    title: 'The Night Market Lane',
    subtitle: 'Lanterns, noodle steam, and one very patient cat.',
    paint: paintMarket,
    diffs: [
      { id: 'lantern', x: 92, y: 152, r: 42, label: 'The big lantern turned teal' },
      { id: 'bulb', x: 196, y: 78, r: 30, label: 'A top-string bulb is missing' },
      { id: 'banner', x: 216, y: 178, r: 30, label: 'Banner stars became dots' },
      { id: 'sign', x: 129, y: 280, r: 30, label: 'The noodle sign number changed' },
      { id: 'steam', x: 86, y: 316, r: 30, label: 'Only one wisp of steam rises' },
      { id: 'hat', x: 122, y: 300, r: 26, label: 'The vendor changed hats' },
      { id: 'awning', x: 471, y: 230, r: 44, label: 'The fruit awning turned purple' },
      { id: 'fruit', x: 112, y: 412, r: 40, label: 'Apples became oranges' },
      { id: 'cat', x: 292, y: 428, r: 36, label: 'The market cat wandered off' },
    ],
  },
  {
    id: 'station',
    title: 'The Morning Platform',
    subtitle: 'The Starlight Line is almost ready to leave.',
    paint: paintStation,
    diffs: [
      { id: 'birds', x: 262, y: 52, r: 30, label: 'One bird flew away' },
      { id: 'clock', x: 113, y: 190, r: 38, label: 'The station clock shows a new time' },
      { id: 'sign', x: 278, y: 197, r: 34, label: 'Platform 3 became Platform 5' },
      { id: 'steam', x: 505, y: 185, r: 44, label: 'Two steam puffs are gone' },
      { id: 'passenger', x: 399, y: 308, r: 34, label: 'A passenger left her seat' },
      { id: 'poster', x: 172, y: 347, r: 36, label: 'The poster sun became a moon' },
      { id: 'lamp', x: 512, y: 326, r: 32, label: 'The platform lamp went out' },
      { id: 'suitcase', x: 423, y: 430, r: 40, label: 'The big suitcase turned red' },
      { id: 'cat', x: 118, y: 388, r: 34, label: 'The station cat is missing' },
    ],
  },
];
