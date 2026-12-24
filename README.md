# Silk & Sand — The Crescent Roads

An original open-world caravan-courier game for make.fun's
**"Make the best open world game"** bounty ($175, 50 places,
opens 2026-12-24 00:00 UTC, closes 2026-12-27 00:00 UTC).
Plays offline in a desktop browser from static files — no network requests,
no build step. Just open `game/index.html`.

## The game
You are a courier on the Crescent Roads. Cross a 4200×3000 living desert
**on foot or by camel** (E to mount — camels are twice as fast), following
the dashed caravan route or cutting across the dunes.

- **Nine landmarks**: Jade Gate Caravanserai, Saffron Market, Crescent Moon
  Lake, Wolf-Smoke Beacon, Ruins of Loulan Gate, Pagoda of Nine Winds,
  White Salt Flats, Apricot Oasis, Red Canyon Pass — each with its own
  architecture, name banner and lore.
- **Five-quest chain**: deliver a sealed letter → fill water skins at the
  lake → light the beacon → find the lost bell of Loulan → hang it in the
  Pagoda of Nine Winds. Quest tracker, distance readout, compass arrow,
  pulsing destination beacon, coins/water/bell inventory, win screen.
- **A living world**: 14 named NPCs with their own dialogue (E), wandering goats, birds,
  drifting sand, palm groves, a river, snow-capped northern mountains,
  day cycle from morning to dusk (lanterns and windows glow, stars and a
  crescent moon rise), WebAudio dune-bell chimes (Space).
- **Exploration layer**: 12 lost silk bundles hidden off the route
  (+15 coins each, HUD counter), landmark-discovery toasts (x / 9),
  milestone stones, quest-progress pips in the tracker.
- **Maps**: always-on minimap with route/landmarks/quest ring, plus a full
  parchment map (M) with compass rose.
- **Controls**: WASD/arrows walk · Shift run · E mount camel / talk ·
  M map · Space ring bell · click to set a waypoint.

## Source outline (one file, one job)
- `game/index.html` — entry page and control hint bar.
- `game/src/world.js` — geography data: landmarks, caravan route, quest
  chain with dialogue, deterministic decoration scatter, NPCs, goats.
- `game/src/render.js` — all painting: dune terrain, salt flats, oasis,
  river, crescent lake, mountains, canyon, dashed road, nine landmark
  buildings (tiled roofs, glowing lattice windows, lanterns, banners),
  palms/apricot trees/flowers/rocks, animated people and the pack camel
  (bridle, tassels, bell, two humps). The lake is a true crescent.
- `game/src/main.js` — game loop, keyboard/mouse input, quest state,
  camera, HUD, minimap, full map, start/win screens, sound.
  `?shot=1..4` presets the screenshot beats.
- `main.ts` — Node 22 hand-in program: copies `game/` + `screenshots/`
  to the output dir and writes `dossier.json`.
- `screenshots/` — 4 real renders of the game's own code (caravanserai +
  market, camel ride to the beacon, full map, dusk at the pagoda),
  start screen kept as preview-start.png at repo root.

## Hand-in checklist (not done yet — needs the entrant)
1. After the bounty opens (2026-12-24 08:00 CST): create a **public**
   GitHub repo under the entrant's own account (must be created after
   opening), push this directory. MIT license included.
2. Copy `vendor/makefun-game.ts` from the official make.fun kit
   **unchanged** and wire `main.ts` to write the dossier with it.
3. Bundle the AI coding-agent session transcripts with the kit CLI.
4. Submit via the kit CLI / make.fun before 2026-12-27 08:00 CST
   (max 10 submissions/day, 20 total; last one counts).

MIT licensed; see `LICENSE`.

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/fengkun0409-star/silk-and-sand-crescent-roads/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/fengkun0409-star/silk-and-sand-crescent-roads/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

Built for the [make.fun open world game bounty](https://make.fun/bounty/best-open-world-game-20261224-0000).
