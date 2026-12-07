// The painted scene: a Yogyakarta night-market lantern stall at dusk, drawn
// entirely in code on a canvas — layered gradients, seeded brush strokes,
// glowing lanterns, and two characters who read by silhouette.
//
// The static picture is pre-rendered to an offscreen canvas whenever the
// lantern's state changes; each animation frame only repaints the living
// bits (flame flicker, fireflies, twinkling stars, swaying string lights).
import { mulberry32, range, pick } from './rng.js';

export const W = 1280;
export const H = 800;

// Where things sit, in canvas coordinates (the hotspot buttons in
// index.html are positioned over these same points).
export const SPOTS = {
  lantern: { x: 640, y: 330 },
  mbah: { x: 880, y: 440 },
  matches: { x: 380, y: 545 },
  oil: { x: 920, y: 540 },
};

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}

function strokeBrush(ctx, rng, x, y, len, hue, alpha) {
  ctx.save();
  ctx.strokeStyle = hue;
  ctx.globalAlpha = alpha;
  ctx.lineWidth = range(rng, 1.5, 4);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + len * 0.5, y + range(rng, -6, 6), x + len, y + range(rng, -4, 4));
  ctx.stroke();
  ctx.restore();
}

// A wash of short painterly strokes over a region, to break up flat fills.
function painterlyWash(ctx, rng, x0, y0, x1, y1, colors, count, alpha) {
  for (let i = 0; i < count; i++) {
    const x = range(rng, x0, x1);
    const y = range(rng, y0, y1);
    strokeBrush(ctx, rng, x, y, range(rng, 8, 30), pick(rng, colors), alpha * range(rng, 0.4, 1));
  }
}

function drawSky(ctx, rng) {
  const g = ctx.createLinearGradient(0, 0, 0, 480);
  g.addColorStop(0, '#171233');
  g.addColorStop(0.45, '#3d2358');
  g.addColorStop(0.75, '#8a4636');
  g.addColorStop(1, '#d97b43');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, 480);
  painterlyWash(ctx, rng, 0, 0, W, 460,
    ['#5a3a7a', '#7a4a5a', '#c97a4a', '#2a1e52', '#e09a55'], 260, 0.10);

  // Stars.
  for (let i = 0; i < 110; i++) {
    const x = range(rng, 0, W);
    const y = range(rng, 0, 300);
    const r = range(rng, 0.6, 2.1);
    ctx.globalAlpha = range(rng, 0.35, 0.95);
    ctx.fillStyle = '#ffeec2';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Low moon with a soft halo.
  const halo = ctx.createRadialGradient(1085, 105, 8, 1085, 105, 120);
  halo.addColorStop(0, 'rgba(255, 240, 200, 0.55)');
  halo.addColorStop(1, 'rgba(255, 240, 200, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(950, 0, 270, 240);
  ctx.fillStyle = '#ffedbe';
  ellipse(ctx, 1085, 105, 34, 34);
  ctx.fill();
  ctx.fillStyle = 'rgba(214, 182, 130, 0.5)';
  ellipse(ctx, 1074, 96, 7, 6); ctx.fill();
  ellipse(ctx, 1096, 116, 5, 5); ctx.fill();
  ellipse(ctx, 1088, 90, 3.5, 3.5); ctx.fill();
}

function jogloRoof(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x - w / 2 - 26, y);
  ctx.quadraticCurveTo(x - w / 2, y - h * 0.55, x - w * 0.28, y - h * 0.62);
  ctx.lineTo(x + w * 0.28, y - h * 0.62);
  ctx.quadraticCurveTo(x + w / 2, y - h * 0.55, x + w / 2 + 26, y);
  ctx.quadraticCurveTo(x + w / 2 - 8, y + 14, x + w / 2 - 30, y + 6);
  ctx.lineTo(x - w / 2 + 30, y + 6);
  ctx.quadraticCurveTo(x - w / 2 + 8, y + 14, x - w / 2 - 26, y);
  ctx.closePath();
  ctx.fill();
  // Ridge finial.
  ctx.beginPath();
  ctx.moveTo(x - 5, y - h * 0.62);
  ctx.lineTo(x, y - h * 0.62 - 26);
  ctx.lineTo(x + 5, y - h * 0.62);
  ctx.closePath();
  ctx.fill();
}

function drawDistantTown(ctx, rng) {
  ctx.fillStyle = '#241a3e';
  ctx.fillRect(0, 430, W, 70);
  painterlyWash(ctx, rng, 0, 430, W, 500, ['#31254e', '#1c1436'], 90, 0.25);
  jogloRoof(ctx, 150, 448, 210, 66, '#1d1436');
  jogloRoof(ctx, 420, 458, 150, 48, '#221839');
  jogloRoof(ctx, 1140, 452, 190, 58, '#1d1436');
  // Warm windows.
  for (const [wx, wy] of [[120, 470], [180, 472], [1120, 470], [1170, 472], [410, 476]]) {
    ctx.fillStyle = 'rgba(255, 196, 100, 0.85)';
    ctx.fillRect(wx, wy, 9, 12);
  }
}

function drawStringLights(ctx, rng, yBase, sag, count) {
  ctx.strokeStyle = 'rgba(40, 24, 54, 0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, yBase);
  ctx.quadraticCurveTo(W / 2, yBase + sag, W, yBase - 18);
  ctx.stroke();
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const x = t * W;
    const y = yBase + sag * 2 * t * (1 - t) * 2 - 18 * t * t + 6;
    const glow = ctx.createRadialGradient(x, y + 8, 1, x, y + 8, 16);
    glow.addColorStop(0, 'rgba(255, 205, 110, 0.9)');
    glow.addColorStop(1, 'rgba(255, 205, 110, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 16, y - 8, 32, 32);
    ctx.fillStyle = '#ffd98a';
    ellipse(ctx, x, y + 8, 4.5, 5.5);
    ctx.fill();
  }
}

function drawSideStall(ctx, rng, side) {
  const x0 = side === 'left' ? 0 : W - 200;
  const x1 = side === 'left' ? 200 : W;
  // Awning with stripes.
  const stripes = side === 'left'
    ? ['#a63a3a', '#f2dfc0', '#a63a3a', '#f2dfc0', '#a63a3a']
    : ['#2e6f6a', '#f2dfc0', '#2e6f6a', '#f2dfc0', '#2e6f6a'];
  const sw = (x1 - x0) / stripes.length;
  for (let i = 0; i < stripes.length; i++) {
    ctx.fillStyle = stripes[i];
    ctx.beginPath();
    ctx.moveTo(x0 + i * sw, 252);
    ctx.lineTo(x0 + (i + 1) * sw, 252);
    ctx.lineTo(x0 + (i + 1) * sw + 8, 318);
    ctx.lineTo(x0 + i * sw + 8, 318);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(x0, 300, x1 - x0, 18);
  // Stall body in shadow.
  ctx.fillStyle = '#2c1e3e';
  ctx.fillRect(x0, 318, x1 - x0, 330);
  painterlyWash(ctx, rng, x0, 330, x1, 640, ['#3a2a52', '#241a38'], 60, 0.3);
  // Goods: oranges on the right stall, batik rolls on the left.
  if (side === 'right') {
    for (let i = 0; i < 14; i++) {
      ctx.fillStyle = pick(rng, ['#e8862e', '#f0a03c', '#d96f1e']);
      ellipse(ctx, range(rng, x0 + 20, x1 - 20), range(rng, 560, 620), 11, 9);
      ctx.fill();
    }
    ctx.fillStyle = '#4a2c14';
    ctx.fillRect(x0 + 10, 622, x1 - x0 - 20, 14);
  } else {
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = pick(rng, ['#7a4a8f', '#b4593f', '#2e6f6a', '#c99a3a']);
      rr(ctx, x0 + 18 + i * 34, 560, 26, 70, 12);
      ctx.fill();
    }
    ctx.fillStyle = '#4a2c14';
    ctx.fillRect(x0 + 10, 632, x1 - x0 - 20, 12);
  }
}

function drawBackdrop(ctx, rng) {
  // A batik curtain behind the stall, filling the dark band between the
  // distant roofs and the counter so the scene has depth, not a void.
  const g = ctx.createLinearGradient(0, 250, 0, 565);
  g.addColorStop(0, '#33244e');
  g.addColorStop(1, '#241a3e');
  ctx.fillStyle = g;
  ctx.fillRect(332, 250, 616, 315);
  ctx.save();
  ctx.beginPath();
  ctx.rect(332, 250, 616, 315);
  ctx.clip();
  ctx.strokeStyle = 'rgba(232, 180, 90, 0.28)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    for (let j = 0; j < 4; j++) {
      const cx = 372 + i * 68;
      const cy = 292 + j * 72;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 16);
      ctx.lineTo(cx + 16, cy);
      ctx.lineTo(cx, cy + 16);
      ctx.lineTo(cx - 16, cy);
      ctx.closePath();
      ctx.stroke();
    }
  }
  painterlyWash(ctx, rng, 332, 250, 948, 565, ['#3d2c5e', '#1c1436', '#4a3560'], 70, 0.22);
  ctx.restore();
  // A wooden shelf with small jars, left of the lantern.
  ctx.fillStyle = '#4a2c14';
  ctx.fillRect(352, 330, 150, 10);
  for (let i = 0; i < 3; i++) {
    const jx = 368 + i * 48;
    ctx.fillStyle = ['#b4593f', '#2e6f6a', '#c99a3a'][i];
    rr(ctx, jx, 296, 26, 34, 8);
    ctx.fill();
    ctx.fillStyle = '#3a2410';
    ctx.fillRect(jx + 8, 288, 10, 8);
  }
  // Dried flowers hanging on the right.
  ctx.strokeStyle = '#6d4218';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(918, 252);
  ctx.lineTo(918, 300);
  ctx.stroke();
  ctx.fillStyle = '#c99a3a';
  for (let i = 0; i < 5; i++) {
    ellipse(ctx, 918 + (i % 2 === 0 ? -8 : 8), 302 + i * 7, 5, 6);
    ctx.fill();
  }
}

function drawCanopy(ctx, rng) {
  // Main stall canopy: deep red with gold trim and scalloped edge.
  const g = ctx.createLinearGradient(0, 150, 0, 260);
  g.addColorStop(0, '#8e2f2f');
  g.addColorStop(1, '#6d1f26');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(300, 168);
  ctx.lineTo(980, 168);
  ctx.lineTo(1000, 236);
  for (let x = 1000; x > 300; x -= 50) {
    ctx.quadraticCurveTo(x - 25, 262, x - 50, 236);
  }
  ctx.closePath();
  ctx.fill();
  painterlyWash(ctx, rng, 300, 168, 1000, 250, ['#a63a3a', '#5a1820', '#c96a4a'], 80, 0.25);
  ctx.strokeStyle = '#e8b45a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(300, 236);
  for (let x = 300; x < 1000; x += 50) {
    ctx.quadraticCurveTo(x + 25, 262, x + 50, 236);
  }
  ctx.stroke();
  // Wooden posts.
  ctx.fillStyle = '#4a2c14';
  ctx.fillRect(316, 240, 14, 330);
  ctx.fillRect(950, 240, 14, 330);
  ctx.fillStyle = '#5f3a1c';
  ctx.fillRect(318, 240, 5, 330);
  ctx.fillRect(952, 240, 5, 330);
}

function drawCounter(ctx, rng) {
  // Wooden counter with a batik cloth front.
  const g = ctx.createLinearGradient(0, 560, 0, 670);
  g.addColorStop(0, '#7a4a26');
  g.addColorStop(1, '#5a3418');
  ctx.fillStyle = g;
  ctx.fillRect(300, 560, 680, 22);
  ctx.fillStyle = '#8a5a30';
  ctx.fillRect(300, 560, 680, 5);
  painterlyWash(ctx, rng, 300, 560, 980, 582, ['#8a5a30', '#4a2c14'], 40, 0.3);
  // Batik cloth: teal with a parang-like diagonal motif.
  ctx.fillStyle = '#1f5f5a';
  ctx.fillRect(312, 582, 656, 88);
  ctx.save();
  ctx.beginPath();
  ctx.rect(312, 582, 656, 88);
  ctx.clip();
  ctx.strokeStyle = 'rgba(232, 180, 90, 0.55)';
  ctx.lineWidth = 3;
  for (let i = -6; i < 22; i++) {
    ctx.beginPath();
    ctx.moveTo(312 + i * 40, 670);
    ctx.quadraticCurveTo(312 + i * 40 + 20, 620, 312 + i * 40 + 40, 670);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255, 220, 150, 0.5)';
  for (let i = 0; i < 26; i++) {
    ellipse(ctx, 330 + (i % 13) * 50, 600 + Math.floor(i / 13) * 44, 4, 4);
    ctx.fill();
  }
  ctx.restore();
  painterlyWash(ctx, rng, 312, 582, 968, 670, ['#2e7f7a', '#14453f'], 50, 0.3);
}

// A paper lantern: ribbed round body, caps, tassel. `lit` warms it up.
function drawLantern(ctx, x, y, r, lit, flicker) {
  if (lit) {
    const glow = ctx.createRadialGradient(x, y, r * 0.4, x, y, r * 3.4);
    glow.addColorStop(0, `rgba(255, 190, 90, ${0.55 + flicker * 0.1})`);
    glow.addColorStop(1, 'rgba(255, 190, 90, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - r * 3.4, y - r * 3.4, r * 6.8, r * 6.8);
  }
  // Hanging cord.
  ctx.strokeStyle = 'rgba(30, 18, 40, 0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y - r - 52);
  ctx.lineTo(x, y - r - 6);
  ctx.stroke();
  // Body.
  const body = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.15, x, y, r);
  if (lit) {
    body.addColorStop(0, '#ffe9a8');
    body.addColorStop(0.6, '#f7b95c');
    body.addColorStop(1, '#d97b2e');
  } else {
    body.addColorStop(0, '#cbb8c2');
    body.addColorStop(0.6, '#9a8a9e');
    body.addColorStop(1, '#6d5f78');
  }
  ctx.fillStyle = body;
  ellipse(ctx, x, y, r, r * 0.92);
  ctx.fill();
  // Ribs.
  ctx.strokeStyle = lit ? 'rgba(150, 70, 20, 0.5)' : 'rgba(60, 48, 70, 0.55)';
  ctx.lineWidth = 2;
  for (const k of [-0.62, -0.32, 0, 0.32, 0.62]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(k) * r, r * 0.92, 0, -Math.PI / 2 + 0.12, Math.PI / 2 - 0.12);
    ctx.stroke();
  }
  // Flame glow inside when lit.
  if (lit) {
    ctx.fillStyle = `rgba(255, 236, 170, ${0.75 + flicker * 0.2})`;
    ellipse(ctx, x, y + 4, r * 0.22, r * 0.34);
    ctx.fill();
  }
  // Caps and tassel.
  ctx.fillStyle = lit ? '#8a4a1a' : '#4a3a52';
  ctx.fillRect(x - r * 0.3, y - r * 0.98, r * 0.6, 8);
  ctx.fillRect(x - r * 0.3, y + r * 0.9, r * 0.6, 8);
  ctx.strokeStyle = '#e8b45a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y + r * 0.95);
  ctx.quadraticCurveTo(x + 4, y + r + 26, x - 2, y + r + 40);
  ctx.stroke();
  ctx.fillStyle = '#e8b45a';
  ellipse(ctx, x - 2, y + r + 44, 5, 8);
  ctx.fill();
}

function drawMbahSari(ctx, x, baseY) {
  // Grandmother behind the counter: purple kebaya, gold shawl, grey bun.
  const s = 1.0;
  ctx.save();
  ctx.translate(x, baseY);
  ctx.scale(s, s);
  // Dress (kebaya) — visible above the counter.
  const dress = ctx.createLinearGradient(0, -190, 0, 0);
  dress.addColorStop(0, '#7a4a8f');
  dress.addColorStop(1, '#5a2f6d');
  ctx.fillStyle = dress;
  ctx.beginPath();
  ctx.moveTo(-58, 0);
  ctx.quadraticCurveTo(-52, -120, -30, -168);
  ctx.lineTo(30, -168);
  ctx.quadraticCurveTo(52, -120, 58, 0);
  ctx.closePath();
  ctx.fill();
  // Gold sash draped from her shoulder across the kebaya.
  ctx.strokeStyle = '#e8b45a';
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-28, -166);
  ctx.quadraticCurveTo(6, -128, 34, -84);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(232, 180, 90, 0.5)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-24, -160);
  ctx.quadraticCurveTo(8, -124, 30, -88);
  ctx.stroke();
  // Arms resting on the counter.
  ctx.strokeStyle = '#7a4a8f';
  ctx.lineWidth = 16;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-34, -140);
  ctx.quadraticCurveTo(-56, -80, -40, -10);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(34, -140);
  ctx.quadraticCurveTo(56, -80, 40, -10);
  ctx.stroke();
  // Hands on the counter top.
  ctx.fillStyle = '#e8b98a';
  ellipse(ctx, -40, -6, 9, 7); ctx.fill();
  ellipse(ctx, 40, -6, 9, 7); ctx.fill();
  // Head and grey bun.
  ctx.fillStyle = '#e8b98a';
  ellipse(ctx, 0, -206, 30, 34); ctx.fill();
  ctx.fillStyle = '#b8aec0';
  ctx.beginPath();
  ctx.arc(0, -226, 27, Math.PI, 0);
  ctx.fill();
  ellipse(ctx, 0, -236, 12, 10); ctx.fill();
  // Face: kind eyes, smile, a few wrinkles.
  ctx.fillStyle = '#2a1a2e';
  ellipse(ctx, -11, -208, 2.6, 3.4); ctx.fill();
  ellipse(ctx, 11, -208, 2.6, 3.4); ctx.fill();
  ctx.strokeStyle = '#8a5a3a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -196, 9, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(120, 80, 60, 0.5)';
  ctx.beginPath();
  ctx.moveTo(-20, -216); ctx.lineTo(-14, -214);
  ctx.moveTo(20, -216); ctx.lineTo(14, -214);
  ctx.stroke();
  // Gold earrings.
  ctx.fillStyle = '#e8b45a';
  ellipse(ctx, -29, -200, 3, 4); ctx.fill();
  ellipse(ctx, 29, -200, 3, 4); ctx.fill();
  ctx.restore();
}

function drawRara(ctx, x, baseY) {
  // The player: young lantern keeper in a teal batik dress, hair in a bun
  // with a frangipani flower, holding a small basket.
  ctx.save();
  ctx.translate(x, baseY);
  // Dress.
  const dress = ctx.createLinearGradient(0, -250, 0, 0);
  dress.addColorStop(0, '#2e7f7a');
  dress.addColorStop(1, '#1d4f4a');
  ctx.fillStyle = dress;
  ctx.beginPath();
  ctx.moveTo(-52, 0);
  ctx.quadraticCurveTo(-46, -150, -26, -212);
  ctx.lineTo(26, -212);
  ctx.quadraticCurveTo(46, -150, 52, 0);
  ctx.closePath();
  ctx.fill();
  // Batik dots on the dress.
  ctx.fillStyle = 'rgba(232, 180, 90, 0.6)';
  for (const [dx, dy] of [[-20, -180], [0, -150], [20, -180], [-14, -110], [14, -110], [0, -70], [-24, -40], [24, -40]]) {
    ellipse(ctx, dx, dy, 4, 4);
    ctx.fill();
  }
  // Arms: one holds a basket at her side.
  ctx.strokeStyle = '#2e7f7a';
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-24, -190);
  ctx.quadraticCurveTo(-48, -140, -38, -96);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(24, -190);
  ctx.quadraticCurveTo(44, -150, 34, -108);
  ctx.stroke();
  // Basket.
  ctx.fillStyle = '#8a5a30';
  ctx.beginPath();
  ctx.moveTo(18, -108);
  ctx.lineTo(62, -108);
  ctx.lineTo(56, -76);
  ctx.lineTo(24, -76);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#6d4218';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(22, -98); ctx.lineTo(58, -98);
  ctx.moveTo(24, -88); ctx.lineTo(56, -88);
  ctx.stroke();
  // Head, hair bun, frangipani.
  ctx.fillStyle = '#f0c49a';
  ellipse(ctx, 0, -252, 27, 30); ctx.fill();
  ctx.fillStyle = '#241a2e';
  ctx.beginPath();
  ctx.arc(0, -268, 26, Math.PI, 0);
  ctx.fill();
  ellipse(ctx, 0, -282, 13, 11); ctx.fill();
  ctx.fillStyle = '#f2f2f2';
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    ellipse(ctx, 20 + Math.cos(a) * 7, -282 + Math.sin(a) * 7, 4.5, 4.5);
    ctx.fill();
  }
  ctx.fillStyle = '#f0a83e';
  ellipse(ctx, 20, -282, 3, 3); ctx.fill();
  // Face.
  ctx.fillStyle = '#241a2e';
  ellipse(ctx, -10, -254, 2.4, 3.2); ctx.fill();
  ellipse(ctx, 10, -254, 2.4, 3.2); ctx.fill();
  ctx.strokeStyle = '#8a5a3a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -244, 8, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.restore();
}

function drawCounterItems(ctx, state) {
  // Matchbox on the counter (until taken).
  if (!state.hasMatches) {
    ctx.save();
    ctx.translate(SPOTS.matches.x, SPOTS.matches.y);
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ellipse(ctx, 0, 12, 26, 6); ctx.fill();
    ctx.fillStyle = '#a63a3a';
    rr(ctx, -24, -12, 48, 22, 3); ctx.fill();
    ctx.fillStyle = '#f2dfc0';
    ctx.fillRect(-24, -12, 48, 7);
    ctx.fillStyle = '#2a1a2e';
    ctx.font = 'bold 9px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('KOREK', 0, 4);
    // Two matches sticking out.
    ctx.strokeStyle = '#e8c98a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-8, -12); ctx.lineTo(-14, -26);
    ctx.moveTo(6, -12); ctx.lineTo(12, -26);
    ctx.stroke();
    ctx.fillStyle = '#c0392b';
    ellipse(ctx, -14, -27, 3, 3); ctx.fill();
    ellipse(ctx, 12, -27, 3, 3); ctx.fill();
    ctx.restore();
  }
  // Bottle of coconut oil (until taken).
  if (!state.hasOil) {
    ctx.save();
    ctx.translate(SPOTS.oil.x, SPOTS.oil.y);
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ellipse(ctx, 0, 12, 22, 6); ctx.fill();
    ctx.fillStyle = 'rgba(240, 220, 170, 0.92)';
    rr(ctx, -13, -26, 26, 38, 10); ctx.fill();
    ctx.fillStyle = '#8a5a30';
    ctx.fillRect(-6, -34, 12, 9);
    ctx.fillStyle = '#2e6f6a';
    ctx.fillRect(-13, -12, 26, 12);
    ctx.fillStyle = '#f2dfc0';
    ctx.font = 'bold 7px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('MINYAK', 0, -3);
    ctx.restore();
  }
}

function drawGround(ctx, rng) {
  const g = ctx.createLinearGradient(0, 640, 0, H);
  g.addColorStop(0, '#3a2a4a');
  g.addColorStop(1, '#1c1428');
  ctx.fillStyle = g;
  ctx.fillRect(0, 640, W, 160);
  // Cobbles.
  ctx.strokeStyle = 'rgba(0,0,0,0.28)';
  ctx.lineWidth = 2;
  for (let y = 660; y < H; y += 26) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
    for (let x = (y % 52 === 0 ? 0 : 30); x < W; x += 60) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 26);
      ctx.stroke();
    }
  }
  painterlyWash(ctx, rng, 0, 650, W, H, ['#4a3560', '#2a1e40', '#5a4050'], 70, 0.2);
}

function drawForeground(ctx, rng, lit) {
  // Baskets of marigolds bottom-left, frangipani bottom-right.
  ctx.fillStyle = '#6d4218';
  rr(ctx, 28, 716, 120, 56, 12); ctx.fill();
  for (let i = 0; i < 16; i++) {
    ctx.fillStyle = pick(rng, ['#f0a83e', '#e8862e', '#ffd98a']);
    ellipse(ctx, range(rng, 44, 134), range(rng, 700, 722), 9, 8);
    ctx.fill();
  }
  ctx.fillStyle = '#2e6f6a';
  rr(ctx, 1130, 724, 110, 50, 12); ctx.fill();
  for (let i = 0; i < 10; i++) {
    ctx.fillStyle = '#f2f2f2';
    ellipse(ctx, range(rng, 1142, 1228), range(rng, 706, 726), 7, 6);
    ctx.fill();
    ctx.fillStyle = '#f0a83e';
    ellipse(ctx, range(rng, 1142, 1228), range(rng, 706, 726), 2.5, 2.5);
    ctx.fill();
  }
  if (lit) {
    // Warm light pool under the lit lantern.
    const pool = ctx.createRadialGradient(640, 700, 10, 640, 700, 260);
    pool.addColorStop(0, 'rgba(255, 190, 90, 0.20)');
    pool.addColorStop(1, 'rgba(255, 190, 90, 0)');
    ctx.fillStyle = pool;
    ctx.fillRect(380, 560, 520, 240);
  }
}

function grainAndVignette(ctx, rng) {
  for (let i = 0; i < 700; i++) {
    ctx.globalAlpha = range(rng, 0.02, 0.07);
    ctx.fillStyle = pick(rng, ['#ffffff', '#000000', '#ffd98a']);
    ctx.fillRect(range(rng, 0, W), range(rng, 0, H), range(rng, 1, 2.4), range(rng, 1, 2.4));
  }
  ctx.globalAlpha = 1;
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.85);
  v.addColorStop(0, 'rgba(10, 6, 24, 0)');
  v.addColorStop(1, 'rgba(10, 6, 24, 0.42)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, W, H);
}

// Pre-render the static picture for a given lantern state.
function paintStatic(state) {
  const rng = mulberry32(20261207);
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');
  drawSky(ctx, rng);
  drawDistantTown(ctx, rng);
  drawStringLights(ctx, rng, 96, 42, 17);
  drawStringLights(ctx, rng, 150, 34, 15);
  drawSideStall(ctx, rng, 'left');
  drawSideStall(ctx, rng, 'right');
  drawGround(ctx, rng);
  drawBackdrop(ctx, rng);
  drawMbahSari(ctx, SPOTS.mbah.x, 566);
  drawRara(ctx, 252, 706);
  drawCanopy(ctx, rng);
  drawCounter(ctx, rng);
  // Small decorative lanterns on the canopy.
  drawLantern(ctx, 392, 296, 26, true, 0);
  drawLantern(ctx, 520, 306, 22, true, 0);
  drawLantern(ctx, 768, 306, 22, true, 0);
  drawLantern(ctx, 888, 296, 26, true, 0);
  // The Last Lantern, centre stage.
  drawLantern(ctx, SPOTS.lantern.x, SPOTS.lantern.y, 58, state.lanternLit, 0);
  drawCounterItems(ctx, state);
  drawForeground(ctx, rng, state.lanternLit);
  grainAndVignette(ctx, rng);
  return c;
}

// The scene controller: renders the cached picture, then the living overlay.
export function createScene(canvas) {
  const ctx = canvas.getContext('2d');
  let cache = null;
  let cacheKey = '';
  let fireflies = [];
  const frng = mulberry32(77);
  for (let i = 0; i < 26; i++) {
    fireflies.push({
      x: range(frng, 300, 980), y: range(frng, 380, 660),
      r: range(frng, 1.5, 3.2), p: range(frng, 0, Math.PI * 2),
      s: range(frng, 0.4, 1.1),
    });
  }

  function render(state, time) {
    const key = `${state.lanternLit}|${state.hasMatches}|${state.hasOil}`;
    if (!cache || cacheKey !== key) {
      cache = paintStatic(state);
      cacheKey = key;
    }
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(cache, 0, 0);
    const t = time / 1000;
    // Flame flicker on the Last Lantern when lit.
    if (state.lanternLit) {
      const flicker = Math.sin(t * 9) * 0.5 + Math.sin(t * 23) * 0.5;
      const glow = ctx.createRadialGradient(640, 330, 10, 640, 330, 210);
      glow.addColorStop(0, `rgba(255, 195, 95, ${0.28 + flicker * 0.05})`);
      glow.addColorStop(1, 'rgba(255, 195, 95, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(430, 120, 420, 420);
      // Fireflies rising around the lantern.
      for (const f of fireflies) {
        const fy = f.y - ((t * 14 * f.s + f.p * 40) % 260);
        const alpha = 0.35 + 0.45 * Math.abs(Math.sin(t * 1.6 + f.p));
        ctx.globalAlpha = alpha;
        ctx.fillStyle = '#ffe9a8';
        ctx.beginPath();
        ctx.arc(f.x + Math.sin(t * 0.9 + f.p) * 18, fy, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    // Twinkling stars (a few bright ones pulsing).
    for (let i = 0; i < 8; i++) {
      const sx = 120 + i * 150;
      const sy = 60 + (i % 3) * 70;
      ctx.globalAlpha = 0.4 + 0.5 * Math.abs(Math.sin(t * 1.3 + i));
      ctx.fillStyle = '#fff3cf';
      ctx.beginPath();
      ctx.arc(sx, sy, 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  return { render };
}
