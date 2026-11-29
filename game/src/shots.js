// shots.js — deterministic screenshot setups (?shot=cover|clash|super|ko).
// Each one builds a frozen mid-fight frame: fighters close and large, a hit
// landing with sparks and a damage number, health already dented, the timer
// mid-round, round pips visible. Nothing here advances: the frame is composed
// once and rendered as-is, so the same URL always gives the same picture.

import { createFighter } from './fighters.js';
import { STAGE, newMatch, spawnBurst, spawnFloat, spawnImpact } from './combat.js';

function base(game, p1id, p2id, opts) {
  const match = newMatch(p1id, p2id);
  game.match = match;
  game.f1 = createFighter(p1id, 0, 0, STAGE.groundY);
  game.f2 = createFighter(p2id, 1, 0, STAGE.groundY);
  match.phase = 'fight';
  match.phaseT = 100;
  match.banner = '';
  match.timer = opts.timer;
  match.round = opts.round || 1;
  game.f1.roundsWon = opts.p1Rounds || 0;
  game.f2.roundsWon = opts.p2Rounds || 0;
  game.f1.x = opts.x1; game.f2.x = opts.x2;
  game.f1.y = game.f2.y = STAGE.groundY;
  game.f1.facing = 1; game.f2.facing = -1;
  game.f1.hp = opts.hp1; game.f2.hp = opts.hp2;
  game.f1.hpShown = opts.hp1; game.f2.hpShown = opts.hp2;
  game.f1.meter = opts.meter1 || 0; game.f2.meter = opts.meter2 || 0;
  return match;
}

function contactSparks(match, x, y, big) {
  spawnBurst(match, x, y, '#ffe066', big ? 22 : 14, 300);
  spawnBurst(match, x, y, '#ffffff', 6, 200);
  spawnImpact(match, x, y, big);
  if (big) spawnBurst(match, x, y, '#ff7a2c', 10, 240);
}

export function setupShot(game, name) {
  game.shotMode = true;
  if (name === 'cover') {
    // KOBO lands a staff sweep on BRAM: big sparks, damage number, BRAM's
    // health bar visibly dented, timer mid-round, P1 already up one round.
    const match = base(game, 'kobo', 'bram', {
      timer: 37, round: 2, p1Rounds: 1, p2Rounds: 0,
      x1: 545, x2: 700, hp1: 100, hp2: 74, meter1: 62, meter2: 38,
    });
    const f1 = game.f1, f2 = game.f2;
    f1.state = 'attack'; f1.attack = f1.def.moves.heavy; f1.attackT = f1.attack.startup;
    f2.state = 'hit'; f2.stateT = 4; f2.hitFlash = 10;
    contactSparks(match, 668, f2.y - f2.height * 0.62, true);
    spawnFloat(match, f2.x, f2.y - f2.height - 14, '9', '#ffe066');
  } else if (name === 'clash') {
    // VEX lunges into SABLE: twin batons connect, SABLE reeling.
    const match = base(game, 'vex', 'sable', {
      timer: 44, round: 1, p1Rounds: 0, p2Rounds: 0,
      x1: 540, x2: 672, hp1: 90, hp2: 60, meter1: 44, meter2: 71,
    });
    const f1 = game.f1, f2 = game.f2;
    f1.state = 'attack'; f1.attack = f1.def.moves.special; f1.attackT = f1.attack.startup + 2;
    f2.state = 'hit'; f2.stateT = 3; f2.hitFlash = 10;
    contactSparks(match, 640, f2.y - f2.height * 0.6, false);
    spawnFloat(match, f2.x, f2.y - f2.height - 14, '10', '#ffe066');
  } else if (name === 'super') {
    // MIRA's Petal Storm: five fans in flight, JUNO caught mid-hit, super glow.
    const match = base(game, 'mira', 'juno', {
      timer: 28, round: 2, p1Rounds: 1, p2Rounds: 1,
      x1: 480, x2: 760, hp1: 95, hp2: 59, meter1: 0, meter2: 82,
    });
    const f1 = game.f1, f2 = game.f2;
    f1.state = 'attack'; f1.attack = f1.def.moves.super; f1.attackT = f1.attack.startup;
    f1.superFlashT = 14;
    f2.state = 'hit'; f2.stateT = 5; f2.hitFlash = 10;
    for (let i = 0; i < 5; i++) {
      match.projectiles.push({
        x: 560 + i * 46, y: f1.y - f1.height * 0.6 + (i - 2) * 14,
        vx: 7, life: 200, kind: 'fan', color: '#ffd166', owner: f1, move: f1.def.moves.super,
      });
    }
    contactSparks(match, 730, f2.y - f2.height * 0.62, true);
    spawnFloat(match, f2.x, f2.y - f2.height - 14, '6', '#ffe066');
  } else if (name === 'ko') {
    // JUNO takes the match: BRAM flat on the roof, K.O. banner, pips 2–0.
    const match = base(game, 'juno', 'bram', {
      timer: 12, round: 3, p1Rounds: 2, p2Rounds: 0,
      x1: 600, x2: 830, hp1: 61, hp2: 0, meter1: 34, meter2: 0,
    });
    const f1 = game.f1, f2 = game.f2;
    match.phase = 'roundEnd';
    match.phaseT = 30;
    match.banner = 'K.O.!';
    match.winner = f1;
    match.koShown = true;
    f1.state = 'win'; f1.winPose = true;
    f2.state = 'ko'; f2.koPose = 1;
    spawnBurst(match, f2.x, f2.y - 90, '#ffd166', 20, 320);
  } else {
    // unknown shot name: plain mid-fight frame rather than a blank page
    base(game, 'kobo', 'vex', {
      timer: 50, round: 1, x1: 500, x2: 780, hp1: 88, hp2: 90, meter1: 20, meter2: 15,
    });
  }
  game.screen = 'fight';
}
