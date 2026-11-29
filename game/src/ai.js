// ai.js — a CPU opponent that reads the match: approaches, pokes, blocks,
// jumps in, and spends meter. Reaction time and aggression are seeded so a
// recorded match plays back the same way every time.

export function newAI(difficulty) {
  return {
    difficulty: difficulty || 'medium',
    thinkT: 0,
    plan: 'approach',
    planT: 0,
    reaction: difficulty === 'easy' ? 26 : difficulty === 'hard' ? 10 : 16,
    aggression: difficulty === 'easy' ? 0.35 : difficulty === 'hard' ? 0.75 : 0.55,
    jumpsUsed: 0,
  };
}

function dist(a, b) { return Math.abs(a.x - b.x); }

/** Decide this frame's input for `me` against `foe`. Uses game rng only. */
export function aiInput(ai, me, foe, match, rng) {
  const inp = { left: false, right: false, up: false, down: false, jump: false,
    block: false, light: false, heavy: false, special: false, super: false };
  if (me.state === 'hit' || me.state === 'blockstun' || me.state === 'ko' || me.state === 'win') return inp;
  if (match.phase !== 'fight') return inp;

  ai.thinkT++;
  ai.planT--;
  const d = dist(me, foe);
  const toward = me.x < foe.x ? 'right' : 'left';
  const away = me.x < foe.x ? 'left' : 'right';

  // pick a fresh plan when the old one expires or the situation flips
  if (ai.planT <= 0) {
    const roll = rng();
    const foeAttacking = foe.state === 'attack' && foe.attackT < (foe.attack ? foe.attack.startup : 99);
    if (foeAttacking && roll < 0.45) ai.plan = 'block';
    else if (d > 320 && roll < 0.5) ai.plan = 'approach';
    else if (d > 320 && roll < 0.7) ai.plan = 'special';
    else if (d < 110 && roll < ai.aggression) ai.plan = 'attack';
    else if (d < 110 && roll < 0.75) ai.plan = 'retreat';
    else if (roll < 0.2) ai.plan = 'jumpin';
    else ai.plan = 'approach';
    ai.planT = ai.reaction + Math.floor(rng() * 22);
  }

  switch (ai.plan) {
    case 'approach':
      inp[toward] = true;
      if (d < 120) ai.planT = 0;
      break;
    case 'retreat':
      inp[away] = true;
      break;
    case 'block':
      inp.block = true;
      inp.down = true;
      if (foe.state !== 'attack') ai.planT = 0;
      break;
    case 'special':
      if (me.meter >= 100 && rng() < 0.5) inp.super = true;
      else if (d < 260 || me.def.moves.special.projectile) inp.special = true;
      else inp[toward] = true;
      ai.planT = 0;
      break;
    case 'jumpin':
      inp.jump = true;
      inp[toward] = true;
      ai.plan = 'airattack';
      ai.planT = 40;
      break;
    case 'airattack':
      if (!me.onGround && d < 130 && rng() < 0.4) inp.heavy = true;
      if (me.onGround) { ai.plan = 'attack'; ai.planT = 20; }
      break;
    case 'attack': {
      if (d > 150) { inp[toward] = true; break; }
      const r = rng();
      if (me.meter >= 100 && r < 0.18) inp.super = true;
      else if (r < 0.42) inp.light = true;
      else if (r < 0.68) inp.heavy = true;
      else if (r < 0.86) inp.special = true;
      else inp.block = true;
      ai.planT = 0;
      break;
    }
    default:
      inp[toward] = true;
  }
  return inp;
}
