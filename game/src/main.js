// main.js — Lantern Brawl v3: bootstrap, screen flow, fixed-step loop, menus.
// Screens: title -> select -> fight -> (rematch | select). CPU or 2-player.
// ?shot=cover|clash|super|ko renders one frozen frame for screenshots.
// ?selftest=1 runs a headless AI-vs-AI match and reports it in the title.

import { FIGHTER_ORDER, FIGHTERS, createFighter } from './fighters.js';
import { STAGE, newMatch, startRound, stepFight, mulberry32 } from './combat.js';
import { Keyboard, mergeInput } from './input.js';
import { newAI, aiInput } from './ai.js';
import { ensureAudio, setMuted, sfx } from './audio.js';
import { drawScene, drawTitle, drawSelect, SELECT_LAYOUT } from './render.js';
import { setupShot } from './shots.js';

const STEP = 1000 / 60;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const game = {
  screen: 'title',
  f1: createFighter('kobo', 0, 430, STAGE.groundY),
  f2: createFighter('bram', 1, 850, STAGE.groundY),
  match: newMatch('kobo', 'bram'),
  select: { mode: 'cpu', cursor1: 0, cursor2: 1, p1: null, p2: null },
  paused: false,
  muted: false,
  rng: mulberry32(20261130),
  shotMode: false,
  ai2: newAI('medium'),
};

const kb = new Keyboard();
kb.attach();

function fitCanvas() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  canvas.style.width = Math.floor(1280 * scale) + 'px';
  canvas.style.height = Math.floor(720 * scale) + 'px';
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

function startMatch() {
  const s = game.select;
  game.f1 = createFighter(s.p1, 0, 430, STAGE.groundY);
  game.f2 = createFighter(s.p2, 1, 850, STAGE.groundY);
  game.match = newMatch(s.p1, s.p2);
  game.match.rng = game.rng;
  game.ai2 = newAI('medium');
  startRound(game, game.match, game.f1, game.f2);
  game.screen = 'fight';
  game.paused = false;
  sfx.round();
}

function backToSelect() {
  game.select.p1 = null;
  game.select.p2 = null;
  game.select.cursor1 = 0;
  game.select.cursor2 = 1;
  game.screen = 'select';
}

function canvasPos(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) * 1280 / r.width, y: (e.clientY - r.top) * 720 / r.height };
}

canvas.addEventListener('click', (e) => {
  ensureAudio();
  const p = canvasPos(e);
  if (game.screen === 'title') { sfx.select(); game.screen = 'select'; return; }
  if (game.screen === 'select') {
    const L = SELECT_LAYOUT;
    // mode toggle line
    if (p.y > L.modeY - 16 && p.y < L.modeY + 14) {
      game.select.mode = game.select.mode === 'cpu' ? '2p' : 'cpu';
      if (game.select.mode === 'cpu') game.select.p2 = null;
      sfx.move();
      return;
    }
    FIGHTER_ORDER.forEach((id, i) => {
      const col = i % 3, row = Math.floor(i / 3);
      const x = L.startX + col * (L.cellW + L.gapX);
      const y = L.startY + row * (L.cellH + L.gapY);
      if (p.x >= x && p.x <= x + L.cellW && p.y >= y && p.y <= y + L.cellH) {
        if (!game.select.p1) { game.select.p1 = id; game.select.cursor1 = i; sfx.select(); }
        else if (!game.select.p2 && id !== game.select.p1) {
          game.select.p2 = id; game.select.cursor2 = i; sfx.select();
        } else if (!game.select.p2 && game.select.mode === 'cpu') {
          game.select.p2 = id; game.select.cursor2 = i; sfx.select();
        }
      }
    });
    return;
  }
  if (game.screen === 'fight' && game.match.phase === 'matchEnd') {
    // click anywhere to rematch
    startMatch();
  }
});

window.addEventListener('keydown', (e) => {
  ensureAudio();
  if (e.code === 'KeyM') { game.muted = !game.muted; setMuted(game.muted); }
});

// ---- per-frame input handling for the menus ----
function menuKeys() {
  const press1 = kb.readP1Press();
  const press2 = kb.readP2Press();
  if (game.screen === 'title') {
    if (kb.confirmPressed()) { sfx.select(); game.screen = 'select'; }
    return;
  }
  if (game.screen === 'select') {
    const s = game.select;
    // P1 cursor (edge-triggered: kb.pressed clears each frame)
    if (kb.pressed.has('KeyA')) { s.cursor1 = (s.cursor1 + 5) % 6; sfx.move(); }
    if (kb.pressed.has('KeyD')) { s.cursor1 = (s.cursor1 + 1) % 6; sfx.move(); }
    if (press1.light && !s.p1) { s.p1 = FIGHTER_ORDER[s.cursor1]; sfx.select(); }
    if (s.mode === '2p') {
      if (kb.pressed.has('ArrowLeft')) { s.cursor2 = (s.cursor2 + 5) % 6; sfx.move(); }
      if (kb.pressed.has('ArrowRight')) { s.cursor2 = (s.cursor2 + 1) % 6; sfx.move(); }
      if (press2.light && s.p1 && !s.p2 && FIGHTER_ORDER[s.cursor2] !== s.p1) {
        s.p2 = FIGHTER_ORDER[s.cursor2]; sfx.select();
      }
    }
    if (s.p1 && !s.p2 && s.mode === 'cpu') {
      // CPU picks a different fighter at random
      const pool = FIGHTER_ORDER.filter((id) => id !== s.p1);
      s.p2 = pool[Math.floor(game.rng() * pool.length)];
      s.cursor2 = FIGHTER_ORDER.indexOf(s.p2);
    }
    if (kb.confirmPressed() && s.p1 && s.p2) startMatch();
    return;
  }
  if (game.screen === 'fight') {
    if (kb.escapePressed()) { game.paused = !game.paused; return; }
    if (game.match.phase === 'matchEnd') {
      if (kb.confirmPressed()) startMatch();
      else if (kb.pressed.has('KeyR')) backToSelect();
    }
  }
}

function drainEvents() {
  const evs = game.match.events || [];
  game.match.events = [];
  for (const ev of evs) {
    if (ev === 'hit') sfx.hit();
    else if (ev === 'heavy') sfx.heavyHit();
    else if (ev === 'block') sfx.block();
    else if (ev === 'super') sfx.super();
    else if (ev === 'ko') sfx.ko();
    else if (ev === 'round') sfx.round();
    else if (ev === 'win') sfx.win();
  }
}

// ---- fixed-step loop ----
let last = performance.now();
let acc = 0;
let frozenT = 1200;

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(100, now - last);
  last = now;
  const t = game.shotMode ? frozenT : now;
  menuKeys();
  if (game.screen === 'fight' && !game.paused && !game.shotMode) {
    acc += dt;
    let n = 0;
    while (acc >= STEP && n < 5) {
      const in1 = mergeInput(kb.readP1(), kb.readP1Press());
      let in2;
      if (game.select.mode === 'cpu') in2 = aiInput(game.ai2, game.f2, game.f1, game.match, game.rng);
      else in2 = mergeInput(kb.readP2(), kb.readP2Press());
      stepFight(game, game.match, game.f1, game.f2, in1, in2);
      drainEvents();
      acc -= STEP;
      n++;
    }
    if (n === 5) acc = 0;
  }
  kb.endFrame();
  if (game.screen === 'title') drawTitle(ctx, game, t);
  else if (game.screen === 'select') drawSelect(ctx, game, t);
  else drawScene(ctx, game, t);
}

// ---- screenshot + self-test hooks ----
const params = new URLSearchParams(location.search);
if (params.has('shot')) {
  setupShot(game, params.get('shot'));
  drawScene(ctx, game, frozenT);
  window.__shotReady = true;
} else if (params.has('selftest')) {
  runSelfTest();
} else {
  requestAnimationFrame(frame);
}

function runSelfTest() {
  const out = { screens: {}, sim: {} };
  try {
    drawTitle(ctx, game, 1000);
    out.screens.title = 'ok';
    game.screen = 'select';
    game.select.p1 = 'kobo'; game.select.p2 = 'vex';
    drawSelect(ctx, game, 1000);
    out.screens.select = 'ok';
    // AI vs AI full match, fixed seed
    const rng = mulberry32(777);
    const f1 = createFighter('juno', 0, 430, STAGE.groundY);
    const f2 = createFighter('mira', 1, 850, STAGE.groundY);
    const match = newMatch('juno', 'mira');
    match.rng = rng;
    const g = { f1, f2, match, rng };
    const ai1 = newAI('medium'), ai2 = newAI('medium');
    startRound(g, match, f1, f2);
    let steps = 0;
    let threw = null;
    const blank = { left: false, right: false, up: false, down: false, jump: false, block: false, light: false, heavy: false, special: false, super: false };
    while (match.phase !== 'matchEnd' && steps < 60 * 60 * 6) {
      try {
        const i1 = aiInput(ai1, f1, f2, match, rng);
        const i2 = aiInput(ai2, f2, f1, match, rng);
        stepFight(g, match, f1, f2, i1, i2);
        drawScene(ctx, g, steps * 16);
      } catch (err) { threw = String(err && err.message || err); break; }
      steps++;
    }
    out.sim = { steps, phase: match.phase, winner: match.matchWinner ? match.matchWinner.def.name : null, score: f1.roundsWon + '-' + f2.roundsWon, hp1: f1.hp, hp2: f2.hp, threw };
    // determinism: same seed, same result
    const rng2 = mulberry32(777);
    const h1 = createFighter('juno', 0, 430, STAGE.groundY);
    const h2 = createFighter('mira', 1, 850, STAGE.groundY);
    const m2 = newMatch('juno', 'mira'); m2.rng = rng2;
    const g2 = { f1: h1, f2: h2, match: m2, rng: rng2 };
    const b1 = newAI('medium'), b2 = newAI('medium');
    startRound(g2, m2, h1, h2);
    let steps2 = 0;
    while (m2.phase !== 'matchEnd' && steps2 < 60 * 60 * 6) {
      stepFight(g2, m2, h1, h2, aiInput(b1, h1, h2, m2, rng2), aiInput(b2, h2, h1, m2, rng2));
      steps2++;
    }
    out.sim.replaySame = steps === steps2 && match.phase === 'matchEnd' && m2.phase === 'matchEnd' &&
      match.matchWinner.def.name === m2.matchWinner.def.name &&
      f1.roundsWon === h1.roundsWon && f2.roundsWon === h2.roundsWon;
    out.ok = !threw && match.phase === 'matchEnd' && out.sim.replaySame;
  } catch (err) {
    out.ok = false;
    out.error = String(err && err.message || err);
  }
  document.title = 'SELFTEST ' + JSON.stringify(out);
  const div = document.createElement('div');
  div.id = 'selftest';
  div.textContent = JSON.stringify(out);
  document.body.appendChild(div);
  window.__selftest = out;
}
