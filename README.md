[![Lantern Brawl v3 — best two-player fighting game](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/yiw8551/lantern-brawl-v3/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/yiw8551/lantern-brawl-v3/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)

# Lantern Brawl v3 — Rooftop Rumble

A complete two-player fighting game for the [make.fun best two-player fighting game bounty](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200). Six original fighters duel on a lantern-lit rooftop at dusk: first to two rounds takes the night.

## The fighters

| Fighter | Archetype | Signature super |
| --- | --- | --- |
| KOBO, Lantern Keeper | Balanced | Lantern Inferno |
| VEX, Twin-Stick Rascal | Rushdown | Storm of Sticks |
| BRAM, Forge Smith | Heavy | Forge Quake |
| SABLE, Shadow Dancer | Assassin | Moonlit Cross |
| MIRA, Paper-Fan Musician | Zoner | Petal Storm |
| JUNO, Street Boxer | Brawler | Skyfall Fist |

Every fighter has distinct reach, speed and health, a ranged or gap-closing special, and a meter-powered super. Matches are best of three rounds, 60 seconds a round, with blocking, hitstop, sparks, damage numbers and screen shake.

## Play

Serve `game/` with any static server and open `game/index.html` in desktop Chrome — no build step, no network request, all art and sound generated in code.

- **P1:** A/D move · W jump · S block · F light · G heavy · H special · J super
- **P2:** Arrow keys · `,` light · `.` heavy · `/` special · Right Shift super
- **Modes:** VS CPU or 2 players, character select with dual cursors, mirror matches with alternate palettes
- **M** mute · **Esc** pause · **Enter** rematch

## Files

- `game/index.html` — the page; `game/src/` — one job per file: `main.js` (loop and screens), `fighters.js` (roster and moves), `combat.js` (hits, rounds, timer), `input.js` (keyboard), `ai.js` (CPU opponent), `render.js` (stage, fighters, HUD), `audio.js` (synthesized sound), `shots.js` (deterministic screenshot scenes)
- `screenshots/` — four real renders of the game: the cover is a close-range hit, then a clash, a super, and a K.O.
- `main.ts` — the entry program (Node 22, standard library only): copies `game/` and `screenshots/` to the output and writes `dossier.json`
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

Built from scratch for this bounty by an AI coding agent; all names, characters, art and sounds are original.
