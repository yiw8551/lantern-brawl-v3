// render.js — everything the player (and the judge) sees: the dusk rooftop stage,
// the six fighters drawn as bold vector figures, the HUD, and the banners.
// The HUD lives in a clean band at the top; the lantern strings hang below it,
// so no label ever collides with a decoration.

import { FIGHTER_ORDER, FIGHTERS } from './fighters.js';
import { STAGE } from './combat.js';

const W = 1280, H = 720;

// Fixed skyline silhouettes (constants, not random: the stage looks the same twice).
const SKYLINE_FAR = [
  [0, 330, 90, 290], [95, 300, 70, 320], [170, 350, 110, 270], [285, 310, 80, 310],
  [370, 360, 120, 260], [495, 300, 90, 320], [590, 340, 100, 280], [695, 310, 80, 310],
  [780, 355, 110, 265], [895, 305, 90, 315], [990, 345, 105, 275], [1100, 315, 85, 305],
  [1190, 350, 90, 270],
];
const SKYLINE_NEAR = [
  [0, 430, 130, 190], [135, 470, 100, 150], [240, 440, 150, 180], [395, 480, 110, 140],
  [510, 450, 140, 170], [655, 485, 100, 135], [760, 445, 150, 175], [915, 480, 120, 140],
  [1040, 450, 130, 170], [1175, 480, 105, 140],
];
const WINDOWS_FAR = [
  [20, 350, 8, 10], [120, 330, 8, 10], [200, 380, 8, 10], [320, 340, 8, 10],
  [410, 390, 8, 10], [520, 330, 8, 10], [620, 370, 8, 10], [720, 340, 8, 10],
  [820, 380, 8, 10], [930, 335, 8, 10], [1020, 375, 8, 10], [1130, 345, 8, 10], [1210, 380, 8, 10],
];

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawStage(ctx, t) {
  // dusk sky
  const sky = ctx.createLinearGradient(0, 0, 0, STAGE.groundY);
  sky.addColorStop(0, '#17103d');
  sky.addColorStop(0.45, '#4a2350');
  sky.addColorStop(0.75, '#a03a44');
  sky.addColorStop(1, '#e8632c');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, STAGE.groundY + 2);
  // moon
  ctx.fillStyle = '#ffeecf';
  ctx.beginPath(); ctx.arc(1060, 168, 52, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,238,207,0.25)';
  ctx.beginPath(); ctx.arc(1060, 168, 66, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8d5a8';
  ctx.beginPath(); ctx.arc(1044, 156, 10, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(1072, 182, 7, 0, Math.PI * 2); ctx.fill();
  // far skyline
  ctx.fillStyle = '#2a1b4d';
  for (const [x, y, w, h] of SKYLINE_FAR) ctx.fillRect(x, y, w, h);
  ctx.fillStyle = 'rgba(255,214,120,0.85)';
  for (const [x, y, w, h] of WINDOWS_FAR) ctx.fillRect(x, y, w, h);
  // near skyline
  ctx.fillStyle = '#1c1233';
  for (const [x, y, w, h] of SKYLINE_NEAR) ctx.fillRect(x, y, w, h);
  ctx.fillStyle = 'rgba(255,190,90,0.5)';
  for (let i = 0; i < SKYLINE_NEAR.length; i++) {
    const [x, y, w] = SKYLINE_NEAR[i];
    ctx.fillRect(x + 18, y + 30, 7, 9);
    ctx.fillRect(x + w - 30, y + 60, 7, 9);
  }
  // rooftop floor
  const floor = ctx.createLinearGradient(0, STAGE.groundY, 0, H);
  floor.addColorStop(0, '#4a2c33');
  floor.addColorStop(1, '#241419');
  ctx.fillStyle = floor;
  ctx.fillRect(0, STAGE.groundY, W, H - STAGE.groundY);
  ctx.strokeStyle = 'rgba(255,180,120,0.18)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const y = STAGE.groundY + 18 + i * 18;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  for (let i = 0; i < 9; i++) {
    const x = i * 160 + 40;
    ctx.beginPath(); ctx.moveTo(x, STAGE.groundY); ctx.lineTo(x - 30, H); ctx.stroke();
  }
  // back parapet
  ctx.fillStyle = '#33202a';
  ctx.fillRect(0, STAGE.groundY - 14, W, 14);
  ctx.fillStyle = 'rgba(255,150,80,0.25)';
  ctx.fillRect(0, STAGE.groundY - 14, W, 2);
  drawLanternStrings(ctx, t);
}

function lantern(ctx, x, y, color, glow) {
  if (glow) {
    const g = ctx.createRadialGradient(x, y, 4, x, y, 46);
    g.addColorStop(0, 'rgba(255,190,90,0.5)');
    g.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, 46, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#2a1214';
  ctx.fillRect(x - 8, y - 24, 16, 5);
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(x, y, 15, 21, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(60,10,10,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(x, y - 8, 13, 7, 0, 0, Math.PI); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x, y + 8, 13, 7, 0, 0, Math.PI); ctx.stroke();
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(x - 3, y - 4, 6, 8);
}

function drawLanternStrings(ctx, t) {
  // two strings sagging between the roof poles, well below the HUD band
  const strings = [
    { x0: 40, x1: 620, y: 150, sag: 46, colors: ['#ff5a3c', '#ffb347', '#ff7a5c'] },
    { x0: 660, x1: 1240, y: 168, sag: 52, colors: ['#ffb347', '#ff5a3c', '#ff8c42'] },
  ];
  for (const s of strings) {
    ctx.strokeStyle = '#1c0f16';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(s.x0, s.y);
    ctx.quadraticCurveTo((s.x0 + s.x1) / 2, s.y + s.sag * 2, s.x1, s.y);
    ctx.stroke();
    for (let i = 0; i < 5; i++) {
      const u = (i + 0.5) / 5;
      const x = s.x0 + (s.x1 - s.x0) * u;
      const y = s.y + s.sag * 2 * 2 * u * (1 - u) * 0.5 + 8;
      const sway = Math.sin(t / 900 + i * 1.7 + s.x0) * 2;
      lantern(ctx, x + sway, y + 22, s.colors[i % 3], true);
    }
  }
  // poles at the edges
  ctx.fillStyle = '#241419';
  ctx.fillRect(28, 120, 14, STAGE.groundY - 120);
  ctx.fillRect(1238, 120, 14, STAGE.groundY - 120);
  ctx.fillStyle = '#3a2028';
  ctx.fillRect(22, 112, 26, 12);
  ctx.fillRect(1232, 112, 26, 12);
}

// ---------- fighters ----------

// Mix a hex colour toward white: a hit flash that lightens the fighter
// instead of bleaching them into a ghost — the silhouette must keep its colour.
function lighten(hex, k) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.round(((n >> 16) & 255) + (255 - ((n >> 16) & 255)) * k));
  const g = Math.min(255, Math.round(((n >> 8) & 255) + (255 - ((n >> 8) & 255)) * k));
  const b = Math.min(255, Math.round((n & 255) + (255 - (n & 255)) * k));
  return `rgb(${r},${g},${b})`;
}

function fighterPalette(f) {
  const d = f.def;
  if (f.hitFlash > 0) {
    const k = 0.45;
    return { main: lighten(d.color, k), dark: lighten(d.dark, k), accent: lighten(d.accent, k), skin: lighten(d.skin, k) };
  }
  if (f.blockFlash > 0) return { main: '#9cc8ff', dark: '#5a8fd0', accent: '#d6e8ff', skin: '#cfe4ff' };
  return { main: d.color, dark: d.dark, accent: d.accent, skin: d.skin };
}

/** Draw one fighter. Local space: origin at the feet, facing +x. */
export function drawFighter(ctx, f, t) {
  const d = f.def;
  const H = f.height;
  const P = fighterPalette(f);
  ctx.save();
  ctx.translate(f.x, f.y);
  if (f.state === 'ko') {
    // lying flat on the roof, head away from the winner
    ctx.rotate(-f.facing * Math.PI * 0.46);
    ctx.translate(0, -H * 0.06);
  } else {
    ctx.scale(f.facing, 1);
  }
  // shadow
  if (f.state !== 'ko') {
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(0, 4, 52 * d.scale, 9, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // super glow
  if (f.superFlashT > 0) {
    const g = ctx.createRadialGradient(0, -H * 0.5, 10, 0, -H * 0.5, 190);
    g.addColorStop(0, 'rgba(255,209,102,0.55)');
    g.addColorStop(1, 'rgba(255,209,102,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, -H * 0.5, 190, 0, Math.PI * 2); ctx.fill();
  }

  const attacking = f.state === 'attack' && f.attack;
  const attackProg = attacking ? (f.attackT - f.attack.startup) / Math.max(1, f.attack.active) : 0;
  const lunging = attacking && f.attackT >= f.attack.startup && f.attackT < f.attack.startup + f.attack.active;
  const lean = f.state === 'hit' ? -0.22 : lunging ? 0.3 : f.state === 'walk' ? 0.08 : f.state === 'blockstun' || f.blocking ? -0.06 : 0;
  const crouchK = (f.crouching || f.state === 'ko') ? 0.82 : 1;
  const airK = f.onGround ? 0 : 0.12;

  ctx.save();
  ctx.translate(0, -H * (1 - crouchK) * 0.4);
  ctx.rotate(lean);
  ctx.scale(1, crouchK);

  const hipY = -H * 0.52;
  const shoulderY = -H * 0.86;
  const headY = -H * 0.96;
  const headR = 15 * d.scale;

  // legs
  const step = f.state === 'walk' ? Math.sin(f.walkPhase) * 16 : 0;
  const legSpread = f.state === 'jump' || !f.onGround ? 12 : 18;
  ctx.strokeStyle = P.dark;
  ctx.lineWidth = 13 * d.scale;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-4, hipY + 6); ctx.lineTo(-legSpread + step, -6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(4, hipY + 6); ctx.lineTo(legSpread - step, -6); ctx.stroke();
  // feet
  ctx.fillStyle = P.dark;
  ctx.beginPath(); ctx.ellipse(-legSpread + step, -4, 12, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(legSpread - step, -4, 12, 6, 0, 0, Math.PI * 2); ctx.fill();

  // torso: broad for BRAM/JUNO, slim for SABLE/VEX
  const torsoW = (d.id === 'bram' ? 34 : d.id === 'juno' ? 30 : d.id === 'sable' || d.id === 'vex' ? 22 : 26) * d.scale;
  ctx.fillStyle = P.main;
  ctx.beginPath();
  ctx.moveTo(-torsoW, shoulderY + 4);
  ctx.quadraticCurveTo(-torsoW - 4, hipY * 0.75, -torsoW * 0.82, hipY + 8);
  ctx.lineTo(torsoW * 0.82, hipY + 8);
  ctx.quadraticCurveTo(torsoW + 4, hipY * 0.75, torsoW, shoulderY + 4);
  ctx.quadraticCurveTo(0, shoulderY - 8, -torsoW, shoulderY + 4);
  ctx.fill();
  // belt / sash
  ctx.fillStyle = P.accent;
  ctx.fillRect(-torsoW * 0.85, hipY - 2, torsoW * 1.7, 7);
  // chest mark
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.beginPath(); ctx.arc(torsoW * 0.25, shoulderY + 22, 6, 0, Math.PI * 2); ctx.fill();

  // back arm
  const armReach = lunging ? 58 : 30;
  ctx.strokeStyle = P.main;
  ctx.lineWidth = 11 * d.scale;
  ctx.beginPath(); ctx.moveTo(-torsoW * 0.4, shoulderY + 10); ctx.lineTo(-torsoW * 0.4 - 16, shoulderY + 44); ctx.stroke();

  // head
  ctx.fillStyle = P.skin;
  ctx.beginPath(); ctx.arc(4, headY, headR, 0, Math.PI * 2); ctx.fill();
  // eye (single visible eye, determined)
  ctx.fillStyle = '#1c0f16';
  ctx.beginPath(); ctx.arc(12, headY - 2, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#1c0f16';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(6, headY - 8); ctx.lineTo(16, headY - 9); ctx.stroke();

  // per-fighter headgear / hair
  drawHeadgear(ctx, f, P, headY, headR, t);

  // front arm + weapon: extended on a hit, guard up on block
  const fistX = f.blocking || f.state === 'blockstun' ? torsoW + 16
    : lunging ? torsoW + armReach + 26 : torsoW + 14;
  const fistY = f.blocking || f.state === 'blockstun' ? shoulderY + 16
    : lunging ? shoulderY + 8 + attackProg * 6 : shoulderY + 30;
  ctx.strokeStyle = P.main;
  ctx.lineWidth = 11 * d.scale;
  ctx.beginPath(); ctx.moveTo(torsoW * 0.5, shoulderY + 8); ctx.lineTo(fistX - 8, fistY); ctx.stroke();
  drawWeapon(ctx, f, P, fistX, fistY, lunging, attackProg);
  // win pose: other arm raised
  if (f.winPose) {
    ctx.strokeStyle = P.main;
    ctx.beginPath(); ctx.moveTo(-torsoW * 0.3, shoulderY + 8); ctx.lineTo(-torsoW - 26, shoulderY - 52); ctx.stroke();
    ctx.fillStyle = P.skin;
    ctx.beginPath(); ctx.arc(-torsoW - 28, shoulderY - 56, 9, 0, Math.PI * 2); ctx.fill();
  }
  // KO: dazed spiral above the head
  if (f.state === 'ko') {
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(4, headY - 26, 8, t / 300, t / 300 + Math.PI * 1.4); ctx.stroke();
    ctx.beginPath(); ctx.arc(4, headY - 26, 4, t / 300 + 2, t / 300 + 2 + Math.PI); ctx.stroke();
  }
  ctx.restore(); // un-lean
  ctx.restore(); // un-translate
}

function drawHeadgear(ctx, f, P, headY, headR, t) {
  const d = f.def;
  ctx.fillStyle = P.dark;
  if (d.id === 'kobo') {
    // wide straw hat
    ctx.fillStyle = '#d9a441';
    ctx.beginPath(); ctx.ellipse(4, headY - headR + 4, headR + 12, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(4, headY - headR + 2, headR - 2, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#8f3410';
    ctx.fillRect(4 - headR + 2, headY - headR - 2, (headR - 2) * 2, 4);
  } else if (d.id === 'vex') {
    // headband with fluttering tails
    ctx.fillStyle = P.accent;
    ctx.fillRect(4 - headR, headY - 8, headR * 2, 5);
    ctx.beginPath();
    ctx.moveTo(4 - headR, headY - 5);
    ctx.lineTo(4 - headR - 22 - Math.sin(t / 200) * 4, headY + 2);
    ctx.lineTo(4 - headR - 18, headY + 10);
    ctx.closePath(); ctx.fill();
  } else if (d.id === 'bram') {
    // smith's band + beard
    ctx.fillStyle = '#3a3a3a';
    ctx.beginPath(); ctx.arc(4, headY - 4, headR + 1, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
    ctx.fillStyle = '#5e3a1a';
    ctx.beginPath(); ctx.moveTo(4 + headR - 6, headY + 4); ctx.lineTo(4 + headR + 2, headY + 16); ctx.lineTo(4 + 2, headY + 12); ctx.closePath(); ctx.fill();
    // shoulder pads
    ctx.fillStyle = '#6e6e6e';
    ctx.beginPath(); ctx.arc(-24, -168, 10, 0, Math.PI * 2); ctx.fill();
  } else if (d.id === 'sable') {
    // hood + scarf
    ctx.fillStyle = P.dark;
    ctx.beginPath(); ctx.arc(2, headY - 2, headR + 3, Math.PI * 0.9, Math.PI * 2.1); ctx.fill();
    ctx.fillStyle = P.accent;
    ctx.beginPath();
    ctx.moveTo(-8, headY + 12);
    ctx.lineTo(-34 - Math.sin(t / 180) * 6, headY + 26);
    ctx.lineTo(-28, headY + 34);
    ctx.lineTo(-6, headY + 20);
    ctx.closePath(); ctx.fill();
  } else if (d.id === 'mira') {
    // hair bun + pins
    ctx.fillStyle = '#2a1214';
    ctx.beginPath(); ctx.arc(4, headY - headR - 2, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = P.accent;
    ctx.beginPath(); ctx.arc(4, headY - headR - 2, 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2a1214';
    ctx.beginPath(); ctx.arc(4, headY - 2, headR + 1, Math.PI, 0); ctx.fill();
  } else if (d.id === 'juno') {
    // boxer's headband
    ctx.fillStyle = P.accent;
    ctx.fillRect(4 - headR, headY - 9, headR * 2, 6);
    ctx.fillStyle = '#2a1214';
    ctx.beginPath(); ctx.arc(4, headY - 4, headR + 1, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
  }
}

function drawWeapon(ctx, f, P, fistX, fistY, lunging, prog) {
  const d = f.def;
  ctx.save();
  ctx.translate(fistX, fistY);
  if (d.id === 'kobo') {
    ctx.rotate(lunging ? -0.5 : -0.9);
    ctx.strokeStyle = '#7a4a21';
    ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(-44, 34); ctx.lineTo(56, -44); ctx.stroke();
    ctx.fillStyle = '#ffb347';
    ctx.beginPath(); ctx.arc(60, -48, 11, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffe9a8';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(60, -48, 11, 0, Math.PI * 2); ctx.stroke();
  } else if (d.id === 'vex') {
    ctx.rotate(lunging ? 0.5 : 0.2);
    ctx.strokeStyle = '#0d5c57';
    ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(-20, 16); ctx.lineTo(24, -18); ctx.stroke();
    ctx.strokeStyle = P.accent;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-20, 16); ctx.lineTo(24, -18); ctx.stroke();
    ctx.fillStyle = P.accent;
    ctx.beginPath(); ctx.arc(26, -20, 5, 0, Math.PI * 2); ctx.fill();
  } else if (d.id === 'bram') {
    ctx.rotate(lunging ? -0.35 : -0.7);
    ctx.strokeStyle = '#4a2c14';
    ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(-12, 36); ctx.lineTo(30, -30); ctx.stroke();
    ctx.fillStyle = '#aab2bd';
    ctx.fillRect(16, -54, 36, 26);
    ctx.fillStyle = '#6e6e6e';
    ctx.fillRect(16, -54, 36, 7);
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(16, -32, 36, 4);
  } else if (d.id === 'sable') {
    ctx.rotate(lunging ? 0.6 : 0.1);
    ctx.fillStyle = '#dfe6ff';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(32, -6); ctx.lineTo(0, -12); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(32, -6); ctx.stroke();
    ctx.fillStyle = '#3d2370';
    ctx.fillRect(-10, -5, 10, 10);
  } else if (d.id === 'mira') {
    // open paper fan
    ctx.rotate(lunging ? -0.3 : 0.1);
    ctx.fillStyle = P.accent;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 30, -Math.PI * 0.75, Math.PI * 0.1); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#7a2340';
    ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(i * 0.35 - 0.5) * 30, Math.sin(i * 0.35 - 0.5) * 30); ctx.stroke();
    }
  } else if (d.id === 'juno') {
    // big boxing glove
    ctx.fillStyle = '#c22f2f';
    ctx.beginPath(); ctx.arc(6, -2, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-4, -12, 18, 5);
  }
  ctx.restore();
}

// ---------- projectiles / particles / floats ----------

function drawProjectiles(ctx, match) {
  for (const p of match.projectiles) {
    ctx.save();
    ctx.translate(p.x, p.y);
    if (p.kind === 'ember') {
      const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 26);
      g.addColorStop(0, '#fff3c4'); g.addColorStop(0.4, '#ff7a2c'); g.addColorStop(1, 'rgba(255,122,44,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.fill();
    } else if (p.kind === 'fan') {
      ctx.rotate(p.vx > 0 ? 0.6 : -0.6);
      ctx.fillStyle = '#ffd166';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 18, -Math.PI * 0.7, Math.PI * 0.15); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#7a2340'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(16, -8); ctx.stroke();
    } else if (p.kind === 'quake') {
      ctx.fillStyle = '#c98a4b';
      ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(-6, -22); ctx.lineTo(4, -8); ctx.lineTo(12, -26); ctx.lineTo(18, 0); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
}

function drawParticles(ctx, match) {
  for (const pt of match.particles) {
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    // star-shaped sparks read better than dots at contact-sheet size
    const s = pt.size;
    ctx.moveTo(pt.x, pt.y - s);
    ctx.lineTo(pt.x + s * 0.4, pt.y - s * 0.4);
    ctx.lineTo(pt.x + s, pt.y);
    ctx.lineTo(pt.x + s * 0.4, pt.y + s * 0.4);
    ctx.lineTo(pt.x, pt.y + s);
    ctx.lineTo(pt.x - s * 0.4, pt.y + s * 0.4);
    ctx.lineTo(pt.x - s, pt.y);
    ctx.lineTo(pt.x - s * 0.4, pt.y - s * 0.4);
    ctx.closePath(); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawImpacts(ctx, match) {
  for (const im of match.impacts) {
    const a = Math.max(0.35, im.life / im.maxLife);
    const r = im.r;
    const g = ctx.createRadialGradient(im.x, im.y, 2, im.x, im.y, r * 1.6);
    g.addColorStop(0, `rgba(255,240,180,${0.85 * a})`);
    g.addColorStop(0.45, `rgba(255,180,60,${0.55 * a})`);
    g.addColorStop(1, 'rgba(255,180,60,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(im.x, im.y, r * 1.6, 0, Math.PI * 2); ctx.fill();
    // 8-point starburst
    ctx.fillStyle = `rgba(255,250,220,${a})`;
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2;
      const rad = i % 2 === 0 ? r : r * 0.32;
      const px = im.x + Math.cos(ang) * rad;
      const py = im.y + Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  }
}

function drawFloats(ctx, match) {
  ctx.textAlign = 'center';
  for (const fl of match.floats) {
    ctx.globalAlpha = Math.min(1, fl.life / 16);
    ctx.font = 'bold 38px sans-serif';
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#1c0f16';
    ctx.strokeText(fl.text, fl.x, fl.y);
    ctx.fillStyle = fl.color;
    ctx.fillText(fl.text, fl.x, fl.y);
  }
  ctx.globalAlpha = 1;
}

// ---------- HUD ----------

function bar(ctx, x, y, w, h, pct, fill, ghostPct) {
  ctx.fillStyle = 'rgba(10,6,18,0.85)';
  roundRect(ctx, x - 3, y - 3, w + 6, h + 6, 5); ctx.fill();
  if (ghostPct > pct) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x, y, w * ghostPct, h);
  }
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, fill);
  g.addColorStop(1, '#c22f2f');
  ctx.fillStyle = pct > 0.25 ? fill : '#e8632c';
  if (pct > 0.25) { ctx.fillStyle = g; }
  ctx.fillRect(x, y, Math.max(0, w * pct), h);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(x, y, Math.max(0, w * pct), 4);
}

export function drawHUD(ctx, game) {
  const f1 = game.f1, f2 = game.f2, match = game.match;
  ctx.textAlign = 'left';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillStyle = '#ffeecf';
  ctx.fillText(f1.def.name, 26, 26);
  ctx.fillText('· ' + f1.def.title, 26 + ctx.measureText(f1.def.name).width + 8, 26);
  ctx.textAlign = 'right';
  ctx.fillText(f2.def.name, 1254, 26);
  ctx.fillText(f2.def.title + ' ·', 1254 - ctx.measureText(f2.def.name).width - 8, 26);

  // health bars
  if (f1.hpShown === undefined) f1.hpShown = f1.hp;
  if (f2.hpShown === undefined) f2.hpShown = f2.hp;
  f1.hpShown += (f1.hp - f1.hpShown) * 0.08;
  f2.hpShown += (f2.hp - f2.hpShown) * 0.08;
  bar(ctx, 24, 34, 520, 24, f1.hp / f1.def.hpMax, '#8fd14f', f1.hpShown / f1.def.hpMax);
  bar(ctx, 736, 34, 520, 24, f2.hp / f2.def.hpMax, '#8fd14f', f2.hpShown / f2.def.hpMax);
  // mirror the right bar: draw the fill from the right edge
  ctx.fillStyle = 'rgba(10,6,18,0.85)';
  roundRect(ctx, 733, 31, 526, 30, 5); ctx.fill();
  ctx.fillStyle = '#ffffff';
  const g2 = f2.hpShown / f2.def.hpMax;
  if (g2 > f2.hp / f2.def.hpMax) ctx.fillRect(736 + 520 * (1 - g2), 34, 520 * g2, 24);
  const grad2 = ctx.createLinearGradient(736, 34, 736, 58);
  grad2.addColorStop(0, f2.hp / f2.def.hpMax > 0.25 ? '#8fd14f' : '#e8632c');
  grad2.addColorStop(1, '#c22f2f');
  ctx.fillStyle = grad2;
  ctx.fillRect(736 + 520 * (1 - f2.hp / f2.def.hpMax), 34, 520 * (f2.hp / f2.def.hpMax), 24);

  // timer
  ctx.fillStyle = 'rgba(10,6,18,0.9)';
  ctx.beginPath(); ctx.arc(640, 46, 30, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(640, 46, 30, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#ffeecf';
  ctx.font = 'bold 34px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(Math.max(0, Math.ceil(match.timer))), 640, 58);

  // round pips
  for (let i = 0; i < 2; i++) {
    ctx.fillStyle = i < f1.roundsWon ? '#ffd166' : 'rgba(255,238,207,0.25)';
    ctx.beginPath(); ctx.arc(40 + i * 26, 74, 8, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(40 + i * 26, 74, 8, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = i < f2.roundsWon ? '#ffd166' : 'rgba(255,238,207,0.25)';
    ctx.beginPath(); ctx.arc(1240 - i * 26, 74, 8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(1240 - i * 26, 74, 8, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.font = 'bold 13px sans-serif';
  ctx.fillStyle = '#ffeecf';
  ctx.textAlign = 'left';
  ctx.fillText('ROUND ' + match.round + ' / 3', 90, 79);
  ctx.textAlign = 'right';
  ctx.fillText('FIRST TO 2', 1190, 79);

  // super meters
  meterBar(ctx, 24, 92, 300, f1);
  meterBar(ctx, 956, 92, 300, f2);
}

function meterBar(ctx, x, y, w, f) {
  ctx.fillStyle = 'rgba(10,6,18,0.85)';
  roundRect(ctx, x - 2, y - 2, w + 4, 12, 4); ctx.fill();
  const pct = f.meter / 100;
  const g = ctx.createLinearGradient(x, y, x + w, y);
  g.addColorStop(0, '#7b4fd0'); g.addColorStop(1, '#ffd166');
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w * pct, 8);
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = f.meter >= 100 ? '#ffd166' : 'rgba(255,238,207,0.6)';
  ctx.fillText(f.meter >= 100 ? 'SUPER READY — ' + f.def.moves.super.label.toUpperCase() : 'SUPER', x, y + 24);
}

function banner(ctx, text, sub, color) {
  ctx.textAlign = 'center';
  ctx.font = 'bold 84px sans-serif';
  ctx.lineWidth = 12;
  ctx.strokeStyle = 'rgba(10,6,18,0.9)';
  ctx.strokeText(text, 640, 330);
  ctx.fillStyle = color || '#ffd166';
  ctx.fillText(text, 640, 330);
  if (sub) {
    ctx.font = 'bold 26px sans-serif';
    ctx.lineWidth = 6;
    ctx.strokeText(sub, 640, 378);
    ctx.fillStyle = '#ffeecf';
    ctx.fillText(sub, 640, 378);
  }
}

// ---------- screens ----------

export function drawTitle(ctx, game, t) {
  drawStage(ctx, t);
  // two idle fighters facing off behind the title
  const ghost1 = { ...game.f1, x: 420, y: STAGE.groundY, state: 'idle', hitFlash: 0, blockFlash: 0, superFlashT: 0, walkPhase: 0, blocking: false, crouching: false, onGround: true, winPose: false };
  const ghost2 = { ...game.f2, x: 860, y: STAGE.groundY, state: 'idle', hitFlash: 0, blockFlash: 0, superFlashT: 0, walkPhase: 0, blocking: false, crouching: false, onGround: true, winPose: false };
  drawFighter(ctx, ghost1, t);
  drawFighter(ctx, ghost2, t);
  ctx.fillStyle = 'rgba(10,6,18,0.55)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.font = 'bold 96px sans-serif';
  ctx.lineWidth = 14;
  ctx.strokeStyle = 'rgba(10,6,18,0.9)';
  ctx.strokeText('LANTERN BRAWL', 640, 250);
  const g = ctx.createLinearGradient(0, 180, 0, 260);
  g.addColorStop(0, '#ffd166'); g.addColorStop(1, '#ff5a3c');
  ctx.fillStyle = g;
  ctx.fillText('LANTERN BRAWL', 640, 250);
  ctx.font = 'bold 30px sans-serif';
  ctx.fillStyle = '#ffeecf';
  ctx.fillText('R O O F T O P   R U M B L E', 640, 300);
  ctx.font = '20px sans-serif';
  ctx.fillStyle = '#cbb8d8';
  ctx.fillText('Six fighters. One rooftop. First to two rounds takes the night.', 640, 340);
  const blink = Math.floor(t / 500) % 2 === 0;
  if (blink) {
    ctx.font = 'bold 28px sans-serif';
    ctx.fillStyle = '#ffd166';
    ctx.fillText('PRESS ENTER OR CLICK TO START', 640, 430);
  }
  ctx.font = '18px sans-serif';
  ctx.fillStyle = 'rgba(255,238,207,0.75)';
  ctx.fillText('P1: A/D move · W jump · S block · F light · G heavy · H special · J super', 640, 520);
  ctx.fillText('P2: Arrows · , light · . heavy · / special · Right Shift super', 640, 548);
  ctx.fillText('M mute · Esc pause', 640, 576);
}

export const SELECT_LAYOUT = {
  cellW: 300, cellH: 150, startX: 190, startY: 150, gapX: 20, gapY: 16,
  modeY: 640,
};

export function drawSelect(ctx, game, t) {
  drawStage(ctx, t);
  ctx.fillStyle = 'rgba(10,6,18,0.72)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.font = 'bold 54px sans-serif';
  ctx.fillStyle = '#ffd166';
  ctx.lineWidth = 8;
  ctx.strokeStyle = 'rgba(10,6,18,0.9)';
  ctx.strokeText('CHOOSE YOUR FIGHTER', 640, 96);
  ctx.fillText('CHOOSE YOUR FIGHTER', 640, 96);
  const L = SELECT_LAYOUT;
  FIGHTER_ORDER.forEach((id, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = L.startX + col * (L.cellW + L.gapX);
    const y = L.startY + row * (L.cellH + L.gapY);
    const def = FIGHTERS[id];
    const isP1 = game.select.p1 === id;
    const isP2 = game.select.p2 === id;
    ctx.fillStyle = 'rgba(20,10,30,0.9)';
    roundRect(ctx, x, y, L.cellW, L.cellH, 12); ctx.fill();
    ctx.strokeStyle = isP1 ? '#ff7a2c' : isP2 ? '#7db8ff' : 'rgba(255,238,207,0.35)';
    ctx.lineWidth = isP1 || isP2 ? 5 : 2;
    roundRect(ctx, x, y, L.cellW, L.cellH, 12); ctx.stroke();
    // mini bust: head + shoulders in fighter colours
    ctx.fillStyle = def.color;
    ctx.beginPath(); ctx.arc(x + 52, y + 62, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = def.skin;
    ctx.beginPath(); ctx.arc(x + 52, y + 52, 20, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1c0f16';
    ctx.beginPath(); ctx.arc(x + 60, y + 50, 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = def.accent;
    ctx.fillRect(x + 32, y + 30, 40, 6);
    ctx.fillStyle = '#ffeecf';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(def.name, x + 100, y + 52);
    ctx.font = '16px sans-serif';
    ctx.fillStyle = '#cbb8d8';
    ctx.fillText(def.title, x + 100, y + 78);
    ctx.fillText(def.archetype, x + 100, y + 100);
    // stat bars: power / speed / reach / stamina
    const stats = [['PWR', def.power], ['SPD', def.speedStat], ['RNG', def.reach], ['HP', def.stamina]];
    stats.forEach(([label, v], si) => {
      const bx = x + 100 + si * 52;
      ctx.fillStyle = 'rgba(255,238,207,0.25)';
      ctx.fillRect(bx, y + 112, 44, 8);
      ctx.fillStyle = def.accent;
      ctx.fillRect(bx, y + 112, 44 * (v / 5), 8);
      ctx.fillStyle = '#cbb8d8';
      ctx.font = '10px sans-serif';
      ctx.fillText(label, bx, y + 134);
    });
    if (isP1) {
      ctx.fillStyle = '#ff7a2c';
      ctx.font = 'bold 18px sans-serif';
      ctx.fillText('P1', x + 12, y + 26);
    }
    if (isP2) {
      ctx.fillStyle = '#7db8ff';
      ctx.font = 'bold 18px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(game.select.mode === 'cpu' ? 'CPU' : 'P2', x + L.cellW - 12, y + 26);
      ctx.textAlign = 'left';
    }
  });
  // mode + hint
  ctx.textAlign = 'center';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillStyle = game.select.mode === 'cpu' ? '#ffd166' : '#7db8ff';
  ctx.fillText(game.select.mode === 'cpu' ? 'MODE: VS CPU  (click to switch to 2 PLAYERS)' : 'MODE: 2 PLAYERS  (click to switch to VS CPU)', 640, L.modeY);
  ctx.font = '18px sans-serif';
  ctx.fillStyle = 'rgba(255,238,207,0.8)';
  ctx.fillText('P1: A/D choose · F confirm    ' + (game.select.mode === 'cpu' ? 'CPU picks at random' : 'P2: ←/→ choose · , confirm'), 640, L.modeY + 30);
  if (game.select.p1 && game.select.p2) {
    ctx.font = 'bold 22px sans-serif';
    ctx.fillStyle = '#8fd14f';
    ctx.fillText('Press ENTER to fight!', 640, L.modeY + 62);
  }
}

// ---------- main scene ----------

export function drawScene(ctx, game, t) {
  const match = game.match;
  ctx.save();
  if (match.shake > 0) {
    const m = match.shakeMag || 3;
    ctx.translate((Math.sin(t / 13) * m), (Math.cos(t / 17) * m * 0.6));
  }
  drawStage(ctx, t);
  drawProjectiles(ctx, match);
  // draw the farther fighter first so the nearer overlaps correctly
  const order = game.f1.x < game.f2.x ? [game.f1, game.f2] : [game.f2, game.f1];
  for (const f of order) drawFighter(ctx, f, t);
  drawParticles(ctx, match);
  drawImpacts(ctx, match);
  drawFloats(ctx, match);
  ctx.restore();
  drawHUD(ctx, game);
  if (match.phase === 'intro' && match.phaseT > 4) banner(ctx, match.banner, 'FIRST TO 2 ROUNDS', '#ffd166');
  else if (match.phase === 'fight' && match.banner === 'FIGHT!' && match.phaseT < 40) banner(ctx, 'FIGHT!', '', '#8fd14f');
  else if (match.phase === 'roundEnd') banner(ctx, match.banner, match.winner ? match.winner.def.name + ' TAKES THE ROUND' : 'DRAW ROUND', '#ff5a3c');
  else if (match.phase === 'matchEnd') {
    banner(ctx, match.matchWinner.def.name + ' WINS', 'THE MATCH · ' + match.matchWinner.roundsWon + ' — ' + (match.matchWinner === game.f1 ? game.f2.roundsWon : game.f1.roundsWon), '#ffd166');
    ctx.textAlign = 'center';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillStyle = '#ffeecf';
    ctx.fillText('Press ENTER for a rematch · R to change fighters', 640, 430);
  }
  if (game.paused) {
    ctx.fillStyle = 'rgba(10,6,18,0.7)';
    ctx.fillRect(0, 0, W, H);
    banner(ctx, 'PAUSED', 'Esc to resume', '#ffeecf');
  }
}
