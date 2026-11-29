// fighters.js — the six fighters of Lantern Brawl v3: stats, moves, colours, silhouettes.
// Every number here is a design decision: speed trades against power and reach, so each
// match-up plays differently. No code is shared with any earlier build; this file is new.

export const FIGHTER_ORDER = ['kobo', 'vex', 'bram', 'sable', 'mira', 'juno'];

export const FIGHTERS = {
  kobo: {
    name: 'KOBO', title: 'Lantern Keeper', archetype: 'Balanced',
    color: '#e8632c', dark: '#8f3410', accent: '#ffb347', skin: '#f2c89b',
    scale: 1.0, speed: 3.3, hpMax: 100, jumpV: 11.5,
    power: 3, speedStat: 3, reach: 3, stamina: 3,
    weapon: 'staff', trait: 'Steady all-rounder with a ranged ember.',
    moves: {
      light:  { label: 'Palm Strike',  startup: 5,  active: 3, recovery: 8,  range: 62,  damage: 5,  push: 3.0, hitstun: 12, blockstun: 7,  meter: 6,  lunge: 2 },
      heavy:  { label: 'Staff Sweep',  startup: 10, active: 4, recovery: 15, range: 92,  damage: 9,  push: 5.0, hitstun: 18, blockstun: 10, meter: 9,  lunge: 4 },
      special:{ label: 'Ember Orb',    startup: 14, active: 1, recovery: 18, range: 0,   damage: 8,  push: 4.0, hitstun: 16, blockstun: 9,  meter: 0,  projectile: 'ember', projSpeed: 7.5 },
      super:  { label: 'Lantern Inferno', startup: 8, active: 6, recovery: 22, range: 120, damage: 22, push: 9.0, hitstun: 26, blockstun: 14, meter: -100, lunge: 10, superFlash: true },
    },
  },
  vex: {
    name: 'VEX', title: 'Twin-Stick Rascal', archetype: 'Rushdown',
    color: '#1fa8a0', dark: '#0d5c57', accent: '#7df0e2', skin: '#e8b98d',
    scale: 0.96, speed: 4.7, hpMax: 90, jumpV: 12.0,
    power: 2, speedStat: 5, reach: 2, stamina: 2,
    weapon: 'batons', trait: 'Fastest feet; closes the gap in a blink.',
    moves: {
      light:  { label: 'Twin Jab',     startup: 4,  active: 3, recovery: 6,  range: 56,  damage: 4,  push: 2.5, hitstun: 11, blockstun: 6,  meter: 6,  lunge: 3 },
      heavy:  { label: 'Spinning Rods',startup: 9,  active: 5, recovery: 13, range: 78,  damage: 7,  push: 4.5, hitstun: 16, blockstun: 9,  meter: 9,  lunge: 5 },
      special:{ label: 'Twin Lunge',   startup: 7,  active: 6, recovery: 16, range: 70,  damage: 10, push: 7.0, hitstun: 20, blockstun: 11, meter: 0,  dash: 13, dashFrames: 8 },
      super:  { label: 'Storm of Sticks', startup: 6, active: 14, recovery: 20, range: 86, damage: 24, push: 8.0, hitstun: 24, blockstun: 12, meter: -100, lunge: 8, multiHit: 3, superFlash: true },
    },
  },
  bram: {
    name: 'BRAM', title: 'Forge Smith', archetype: 'Heavy',
    color: '#a83232', dark: '#5e1a1a', accent: '#ff9d5c', skin: '#d9a06f',
    scale: 1.18, speed: 2.4, hpMax: 120, jumpV: 10.0,
    power: 5, speedStat: 1, reach: 4, stamina: 5,
    weapon: 'hammer', trait: 'Slow, huge, and every hit shakes the roof.',
    moves: {
      light:  { label: 'Hammer Jab',   startup: 8,  active: 3, recovery: 12, range: 70,  damage: 7,  push: 4.0, hitstun: 14, blockstun: 8,  meter: 6,  lunge: 1 },
      heavy:  { label: 'Anvil Slam',   startup: 15, active: 4, recovery: 22, range: 96,  damage: 13, push: 7.0, hitstun: 22, blockstun: 12, meter: 10, lunge: 2 },
      special:{ label: 'Ground Swell', startup: 16, active: 1, recovery: 20, range: 0,   damage: 11, push: 6.0, hitstun: 20, blockstun: 11, meter: 0,  projectile: 'quake', projSpeed: 5.0, ground: true },
      super:  { label: 'Forge Quake',  startup: 12, active: 6, recovery: 26, range: 130, damage: 26, push: 11.0, hitstun: 28, blockstun: 14, meter: -100, lunge: 3, shake: 14, superFlash: true },
    },
  },
  sable: {
    name: 'SABLE', title: 'Shadow Dancer', archetype: 'Assassin',
    color: '#7b4fd0', dark: '#3d2370', accent: '#c9a7ff', skin: '#eec39a',
    scale: 0.95, speed: 4.3, hpMax: 85, jumpV: 12.5,
    power: 3, speedStat: 4, reach: 2, stamina: 2,
    weapon: 'daggers', trait: 'Double jump, teleport slash, paper-thin guard.',
    moves: {
      light:  { label: 'Dagger Flick', startup: 4,  active: 3, recovery: 7,  range: 54,  damage: 4,  push: 2.5, hitstun: 11, blockstun: 6,  meter: 6,  lunge: 3 },
      heavy:  { label: 'Crescent Cut', startup: 10, active: 4, recovery: 14, range: 74,  damage: 8,  push: 4.5, hitstun: 17, blockstun: 10, meter: 9,  lunge: 5 },
      special:{ label: 'Shadow Step',  startup: 6,  active: 4, recovery: 14, range: 64,  damage: 9,  push: 5.0, hitstun: 18, blockstun: 10, meter: 0,  teleport: true },
      super:  { label: 'Moonlit Cross', startup: 7, active: 12, recovery: 20, range: 90, damage: 23, push: 8.0, hitstun: 25, blockstun: 12, meter: -100, lunge: 9, multiHit: 3, teleport: true, superFlash: true },
    },
  },
  mira: {
    name: 'MIRA', title: 'Paper-Fan Musician', archetype: 'Zoner',
    color: '#d94f7e', dark: '#7a2340', accent: '#ffd166', skin: '#f4cfa4',
    scale: 1.0, speed: 3.0, hpMax: 95, jumpV: 11.0,
    power: 3, speedStat: 3, reach: 5, stamina: 3,
    weapon: 'fan', trait: 'Keeps you at fan’s length; never lets you in.',
    moves: {
      light:  { label: 'Fan Tap',      startup: 6,  active: 3, recovery: 9,  range: 66,  damage: 5,  push: 3.0, hitstun: 12, blockstun: 7,  meter: 6,  lunge: 2 },
      heavy:  { label: 'Wide Fan Arc', startup: 11, active: 4, recovery: 16, range: 98,  damage: 8,  push: 5.0, hitstun: 17, blockstun: 10, meter: 9,  lunge: 3 },
      special:{ label: 'Fan Barrage',  startup: 13, active: 1, recovery: 20, range: 0,   damage: 5,  push: 3.0, hitstun: 14, blockstun: 8,  meter: 0,  projectile: 'fan', projSpeed: 6.0, projCount: 3, projSpread: 3 },
      super:  { label: 'Petal Storm',  startup: 9,  active: 1, recovery: 24, range: 0,   damage: 6,  push: 4.0, hitstun: 15, blockstun: 9,  meter: -100, projectile: 'fan', projSpeed: 7.0, projCount: 5, projSpread: 5, superFlash: true },
    },
  },
  juno: {
    name: 'JUNO', title: 'Street Boxer', archetype: 'Brawler',
    color: '#3f9e4d', dark: '#1e5226', accent: '#ffe066', skin: '#c98d5f',
    scale: 1.06, speed: 3.5, hpMax: 110, jumpV: 11.5,
    power: 4, speedStat: 3, reach: 2, stamina: 4,
    weapon: 'gloves', trait: 'Walks through hits; answers with the uppercut.',
    moves: {
      light:  { label: 'Quick Jab',    startup: 5,  active: 3, recovery: 7,  range: 58,  damage: 5,  push: 3.0, hitstun: 12, blockstun: 7,  meter: 6,  lunge: 2 },
      heavy:  { label: 'Body Blow',    startup: 10, active: 4, recovery: 14, range: 72,  damage: 9,  push: 5.0, hitstun: 18, blockstun: 10, meter: 9,  lunge: 4 },
      special:{ label: 'Rising Dragon',startup: 9,  active: 6, recovery: 18, range: 64,  damage: 12, push: 6.0, hitstun: 20, blockstun: 11, meter: 0,  launcher: true, riseV: 9 },
      super:  { label: 'Skyfall Fist', startup: 10, active: 8, recovery: 22, range: 100, damage: 24, push: 10.0, hitstun: 26, blockstun: 13, meter: -100, lunge: 12, launcher: true, riseV: 7, shake: 12, superFlash: true },
    },
  },
};

/** A fresh fighter in a match. `side` is 0 (left, P1) or 1 (right, P2). */
export function createFighter(id, side, x, groundY) {
  const def = FIGHTERS[id];
  return {
    id, def,
    side,
    x, y: groundY, groundY,
    vx: 0, vy: 0,
    facing: side === 0 ? 1 : -1,
    width: 62 * def.scale, height: 218 * def.scale,
    hp: def.hpMax, meter: 0, roundsWon: 0,
    state: 'idle', stateT: 0,
    attack: null, attackT: 0, attackHasHit: false, attackHitsDone: 0,
    blocking: false, crouching: false,
    onGround: true, jumpsUsed: 0,
    hitFlash: 0, blockFlash: 0,
    walkPhase: 0, koPose: 0, winPose: false,
    dashT: 0, dashVX: 0,
    superFlashT: 0,
    ai: null,
  };
}

/** Body box used for hit tests: {x0,x1,y0,y1} in stage space. */
export function bodyBox(f) {
  const crouch = f.crouching || f.state === 'ko' ? 0.62 : 1;
  const h = f.height * crouch;
  return { x0: f.x - f.width / 2, x1: f.x + f.width / 2, y0: f.y - h, y1: f.y };
}

/** Attack box while a move is in its active frames, else null. */
export function attackBox(f) {
  if (!f.attack || f.state !== 'attack') return null;
  const m = f.attack;
  const t = f.attackT;
  if (t < m.startup || t >= m.startup + m.active) return null;
  const reach = m.range * (f.def.scale > 1 ? 1.1 : 1);
  const x0 = f.facing === 1 ? f.x + f.width / 2 - 6 : f.x - f.width / 2 - reach + 6;
  const y0 = f.y - f.height * 0.78;
  return { x0, x1: x0 + reach, y0, y1: y0 + 34 };
}
