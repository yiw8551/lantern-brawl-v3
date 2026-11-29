// combat.js — the fight itself: fixed-step physics, hit detection, block, meter,
// hitstop, sparks, damage numbers, projectiles, rounds and the timer.
// Everything here runs on a 60 Hz fixed step so a match replays the same way twice.

import { attackBox, bodyBox } from './fighters.js';

export const STAGE = {
  width: 1280, height: 720,
  groundY: 622,
  leftWall: 70, rightWall: 1210,
  gravity: 0.75,
  roundTime: 60,
};

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function newMatch(p1id, p2id, rng) {
  return {
    p1id, p2id,
    round: 1,
    phase: 'intro', phaseT: 0,
    timer: STAGE.roundTime,
    winner: null, matchWinner: null,
    hitstop: 0, shake: 0, shakeMag: 0,
    slowmo: 0,
    projectiles: [],
    particles: [],
    floats: [],
    impacts: [],
    rng: rng || mulberry32(20261130),
    banner: '',
    koShown: false,
    timeUp: false,
    events: [],
  };
}

/** Start a round: fighters back to their marks, full health, intro banner. */
export function startRound(game, match, f1, f2) {
  f1.x = 430; f2.x = 850;
  f1.y = f2.y = STAGE.groundY;
  f1.vx = f2.vx = 0; f1.vy = f2.vy = 0;
  f1.hp = f1.def.hpMax; f2.hp = f2.def.hpMax;
  f1.meter = f2.meter = 0;
  for (const f of [f1, f2]) {
    f.state = 'intro'; f.stateT = 0; f.attack = null;
    f.blocking = false; f.crouching = false; f.onGround = true;
    f.hitFlash = 0; f.koPose = 0; f.winPose = false; f.dashT = 0;
  }
  match.projectiles.length = 0;
  match.particles.length = 0;
  match.floats.length = 0;
  match.impacts.length = 0;
  match.timer = STAGE.roundTime;
  match.phase = 'intro'; match.phaseT = 0;
  match.winner = null; match.koShown = false; match.timeUp = false;
  match.banner = 'ROUND ' + match.round;
  match.events.push('round');
}

function setState(f, state) {
  f.state = state; f.stateT = 0;
  if (state !== 'attack') { f.attack = null; f.attackHasHit = false; f.attackHitsDone = 0; }
}

export function tryAttack(f, moveName, match) {
  if (f.state === 'hit' || f.state === 'blockstun' || f.state === 'ko' || f.state === 'win') return false;
  if (f.state === 'attack') return false;
  const m = f.def.moves[moveName];
  if (!m) return false;
  if (moveName === 'super' && f.meter < 100) return false;
  if (moveName === 'super') f.meter = 0;
  if (m.teleport && match) {
    const foe = f.side === 0 ? match.foe2 : match.foe1;
    if (foe) {
      spawnBurst(match, f.x, f.y - 90, '#c9a7ff', 14, 260);
      // land just behind the foe, then turn to face them
      f.x = Math.max(70, Math.min(1210, foe.x - foe.facing * 74));
      f.facing = f.x < foe.x ? 1 : -1;
      spawnBurst(match, f.x, f.y - 90, '#c9a7ff', 14, 260);
    }
  }
  f.attack = m; f.attackT = 0; f.attackHasHit = false; f.attackHitsDone = 0;
  setState(f, 'attack');
  if (m.dash) { f.dashT = m.dashFrames || 8; f.dashVX = f.facing * (m.dash || 10); }
  if (m.riseV) { f.vy = -m.riseV; f.onGround = false; }
  if (m.superFlash) { f.superFlashT = 14; match.hitstop = Math.max(match.hitstop, 10); match.shake = 10; match.shakeMag = 5; match.events.push('super'); }
  return true;
}

export function spawnBurst(match, x, y, color, n, speed) {
  for (let i = 0; i < n; i++) {
    const a = match.rng() * Math.PI * 2;
    const v = (0.3 + match.rng() * 0.7) * speed / 60 * 4;
    match.particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.2,
      life: 14 + Math.floor(match.rng() * 10), maxLife: 24,
      color, size: 4 + match.rng() * 8, gravity: 0.12, kind: 'spark',
    });
  }
}

/** A big starburst + glow at a hit's contact point: the thing that must read at thumbnail size. */
export function spawnImpact(match, x, y, big) {
  match.impacts.push({ x, y, life: 12, maxLife: 12, r: big ? 52 : 40 });
}

export function spawnFloat(match, x, y, text, color) {
  match.floats.push({ x, y, text, color, life: 34, maxLife: 34 });
}

function applyHit(match, atk, def, move, isProjectile) {
  const blocked = def.blocking && def.state !== 'hit' && def.onGround &&
    ((def.facing === 1 && atk.x < def.x) || (def.facing === -1 && atk.x > def.x) || isProjectile);
  const dmg = blocked ? Math.max(1, Math.floor(move.damage * 0.15)) : move.damage;
  def.hp = Math.max(0, def.hp - dmg);
  atk.meter = Math.min(100, atk.meter + (blocked ? move.meter / 2 : move.meter));
  def.meter = Math.min(100, def.meter + (blocked ? 3 : 5));
  const hx = def.x + (atk.x < def.x ? -def.width / 2 : def.width / 2);
  const hy = def.y - def.height * 0.62;
  if (blocked) {
    def.blockFlash = 8;
    setState(def, 'blockstun');
    def.stateT = 0;
    spawnBurst(match, hx, hy, '#7db8ff', 8, 180);
    match.hitstop = Math.max(match.hitstop, 3);
    match.shake = Math.max(match.shake, 3); match.shakeMag = 2;
    match.events.push('block');
    spawnFloat(match, def.x, def.y - def.height - 12, 'BLOCK', '#9cc8ff');
  } else {
    def.hitFlash = 10;
    setState(def, 'hit');
    def.vx = (def.x < atk.x ? -1 : 1) * move.push;
    if (!def.onGround) def.vy = Math.min(def.vy, -2);
    spawnBurst(match, hx, hy, move.superFlash ? '#ffd166' : '#ffe066', move.superFlash ? 22 : 14, 300);
    spawnBurst(match, hx, hy, '#ffffff', 6, 200);
    spawnImpact(match, hx, hy, !!move.superFlash);
    match.hitstop = Math.max(match.hitstop, move.superFlash ? 12 : 6);
    match.shake = Math.max(match.shake, move.shake || 7); match.shakeMag = move.superFlash ? 6 : 3.5;
    match.events.push(move.damage >= 12 ? 'heavy' : 'hit');
    spawnFloat(match, def.x, def.y - def.height - 12, String(dmg), '#ffe066');
  }
  if (def.hp <= 0) endRound(match, atk, def);
}

export function endRound(match, winner, loser) {
  if (match.phase === 'roundEnd' || match.phase === 'matchEnd') return;
  match.phase = 'roundEnd'; match.phaseT = 0;
  match.winner = winner;
  match.slowmo = 26;
  winner.roundsWon += 1;
  setState(loser, 'ko'); loser.koPose = 0;
  setState(winner, 'win'); winner.winPose = true;
  match.banner = 'K.O.!';
  match.koShown = true;
  match.shake = 16; match.shakeMag = 7;
  match.events.push('ko');
  spawnBurst(match, loser.x, loser.y - 90, '#ffd166', 26, 340);
}

function endRoundTimeout(match, f1, f2) {
  if (match.phase !== 'fight') return;
  match.timeUp = true;
  const winner = f1.hp === f2.hp ? null : (f1.hp > f2.hp ? f1 : f2);
  match.phase = 'roundEnd'; match.phaseT = 0;
  match.banner = 'TIME UP';
  if (winner) {
    winner.roundsWon += 1;
    match.winner = winner;
    const loser = winner === f1 ? f2 : f1;
    setState(loser, 'ko');
    setState(winner, 'win'); winner.winPose = true;
  } else {
    match.winner = null;
    setState(f1, 'idle'); setState(f2, 'idle');
  }
}

function stepProjectiles(match, f1, f2) {
  for (const p of match.projectiles) {
    p.x += p.vx;
    p.life--;
    if (p.kind === 'quake') {
      if (match.rng() < 0.5) match.particles.push({
        x: p.x + (match.rng() - 0.5) * 30, y: STAGE.groundY - 4,
        vx: 0, vy: -1 - match.rng() * 2, life: 12, maxLife: 12,
        color: '#c98a4b', size: 3 + match.rng() * 3, gravity: 0.1, kind: 'spark',
      });
    } else {
      match.particles.push({
        x: p.x, y: p.y, vx: 0, vy: 0, life: 6, maxLife: 6,
        color: p.color, size: 3, gravity: 0, kind: 'spark',
      });
    }
    const foe = p.owner === f1 ? f2 : f1;
    const bb = bodyBox(foe);
    const hit = p.x > bb.x0 - 8 && p.x < bb.x1 + 8 && p.y > bb.y0 && p.y < bb.y1;
    if (hit && foe.state !== 'ko') {
      applyHit(match, p.owner, foe, p.move, true);
      p.life = 0;
      spawnBurst(match, p.x, p.y, p.color, 12, 240);
    }
    if (p.x < -40 || p.x > STAGE.width + 40) p.life = 0;
  }
  match.projectiles = match.projectiles.filter((p) => p.life > 0);
}

function stepParticles(match) {
  for (const pt of match.particles) {
    pt.x += pt.vx; pt.y += pt.vy; pt.vy += pt.gravity; pt.life--;
  }
  match.particles = match.particles.filter((pt) => pt.life > 0);
  for (const im of match.impacts) im.life--;
  match.impacts = match.impacts.filter((im) => im.life > 0);
  for (const fl of match.floats) { fl.y -= 1.4; fl.life--; }
  match.floats = match.floats.filter((fl) => fl.life > 0);
}

/** One fixed step of the fight. `in1`/`in2` are input bit objects from input.js / ai.js. */
export function stepFight(game, match, f1, f2, in1, in2) {
  match.foe1 = f2; match.foe2 = f1;
  if (match.hitstop > 0) { match.hitstop--; return; }
  if (match.slowmo > 0) {
    match.slowmo--;
    if (match.slowmo % 2 === 0) { /* slow motion: step every other frame */ }
    else return;
  }
  match.phaseT++;
  if (match.shake > 0) match.shake--;

  if (match.phase === 'intro') {
    if (match.phaseT === 1) match.banner = 'ROUND ' + match.round;
    if (match.phaseT > 70) { match.phase = 'fight'; match.phaseT = 0; match.banner = 'FIGHT!'; }
    return;
  }
  if (match.phase === 'roundEnd') {
    if (match.phaseT > 110) {
      if (f1.roundsWon >= 2 || f2.roundsWon >= 2) {
        match.phase = 'matchEnd'; match.phaseT = 0;
        match.matchWinner = f1.roundsWon >= 2 ? f1 : f2;
        match.banner = match.matchWinner.def.name + ' WINS THE MATCH';
      } else {
        match.round++;
        startRound(game, match, f1, f2);
      }
    }
    stepParticles(match);
    return;
  }
  if (match.phase === 'matchEnd') { stepParticles(match); return; }

  // --- fight phase ---
  match.timer -= 1 / 60;
  if (match.timer <= 0) { match.timer = 0; endRoundTimeout(match, f1, f2); return; }
  if (match.phaseT === 40) match.banner = '';

  stepProjectiles(match, f1, f2);
  stepParticles(match);
  for (const f of [f1, f2]) {
    if (f.hitFlash > 0) f.hitFlash--;
    if (f.blockFlash > 0) f.blockFlash--;
    if (f.superFlashT > 0) f.superFlashT--;
  }

  const pairs = [[f1, f2, in1], [f2, f1, in2]];
  for (const [f, foe, inp] of pairs) {
    f.stateT++;
    f.facing = f.x < foe.x ? 1 : -1;
    if (f.state === 'hit') {
      f.x += f.vx; f.vx *= 0.82;
      if (f.stateT > 16) setState(f, 'idle');
      continue;
    }
    if (f.state === 'blockstun') {
      if (f.stateT > 10) setState(f, 'idle');
      continue;
    }
    if (f.state === 'ko' || f.state === 'win') continue;

    f.blocking = !!inp.block && f.onGround && f.state !== 'attack';
    f.crouching = !!inp.down && f.onGround && f.state !== 'attack';

    if (f.state === 'attack') {
      f.attackT++;
      const m = f.attack;
      if (f.dashT > 0) { f.dashT--; f.x += f.dashVX; }
      else if (f.attackT < m.startup) f.x += f.facing * (m.lunge || 0) * 0.4;
      // projectile spawn at the active frame
      if (m.projectile && f.attackT === m.startup && !f.attackHasHit) {
        f.attackHasHit = true;
        const count = m.projCount || 1;
        for (let i = 0; i < count; i++) {
          const spread = (i - (count - 1) / 2) * (m.projSpread || 0);
          match.projectiles.push({
            x: f.x + f.facing * 40, y: m.ground ? STAGE.groundY - 14 : f.y - f.height * 0.6 + spread * 4,
            vx: f.facing * m.projSpeed, life: 200, kind: m.projectile,
            color: m.projectile === 'ember' ? '#ff7a2c' : m.projectile === 'fan' ? '#ffd166' : '#c98a4b',
            owner: f, move: m,
          });
        }
      }
      // melee hit test during active frames
      const ab = attackBox(f);
      if (ab && !m.projectile) {
        const bb = bodyBox(foe);
        const overlap = ab.x0 < bb.x1 && ab.x1 > bb.x0 && ab.y1 > bb.y0 && ab.y0 < bb.y1;
        const hitsLeft = (m.multiHit || 1) - f.attackHitsDone;
        if (overlap && foe.state !== 'ko' && hitsLeft > 0) {
          f.attackHitsDone++;
          applyHit(match, f, foe, m, false);
          if (match.phase !== 'fight') return;
        }
      }
      if (f.attackT >= m.startup + m.active + m.recovery) setState(f, 'idle');
      continue;
    }

    // grounded / airborne movement
    if (!f.onGround) {
      f.vy += STAGE.gravity;
      f.y += f.vy;
      f.x += f.vx;
      if (f.y >= STAGE.groundY) { f.y = STAGE.groundY; f.vy = 0; f.onGround = true; f.jumpsUsed = 0; setState(f, 'idle'); }
    } else if (inp.jump) {
      f.vy = -f.def.jumpV; f.onGround = false; f.jumpsUsed = 1;
      f.vx = (inp.left ? -1 : inp.right ? 1 : 0) * f.def.speed * 0.7;
      setState(f, 'jump');
    } else if (inp.left || inp.right) {
      const dir = inp.left ? -1 : 1;
      // holding back while close to the foe is a block, not a walk
      if (f.blocking && Math.abs(f.x - foe.x) < 190) { setState(f, 'idle'); }
      else {
        f.x += dir * f.def.speed;
        f.walkPhase += 0.22;
        if (f.state !== 'walk') setState(f, 'walk');
      }
    } else if (f.state !== 'idle') setState(f, 'idle');

    if (f.onGround && f.state !== 'attack') {
      if (inp.light) tryAttack(f, 'light', match);
      else if (inp.heavy) tryAttack(f, 'heavy', match);
      else if (inp.special) tryAttack(f, 'special', match);
      else if (inp.super) tryAttack(f, 'super', match);
    }
  }

  // keep fighters inside the stage and apart
  for (const f of [f1, f2]) f.x = Math.max(STAGE.leftWall, Math.min(STAGE.rightWall, f.x));
  const minGap = 52;
  if (Math.abs(f1.x - f2.x) < minGap) {
    const mid = (f1.x + f2.x) / 2;
    f1.x = Math.max(STAGE.leftWall, mid - minGap / 2);
    f2.x = Math.min(STAGE.rightWall, mid + minGap / 2);
  }
}
