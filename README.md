# Silk & Sand — The Crescent Roads

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/fengkun0409-star/silk-and-sand-crescent-roads/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/fengkun0409-star/silk-and-sand-crescent-roads/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

An original open-world caravan-courier game for make.fun's
["Make the best open world game"](https://make.fun/bounty/best-open-world-game-20261224-0000)
bounty ($175 in USDC, opens 2026-12-24 00:00 UTC, closes 2026-12-27 00:00 UTC).
Plays offline in a desktop browser from static files — no network requests,
no build step. Just open `game/index.html`.

## The game

You are a courier on the Crescent Roads. Cross a 4200×3000 living desert on
foot or by camel (E to mount — camels are twice as fast), following the
dashed caravan route or cutting across the dunes.

- **9 named landmarks**: 玉门驿站 (relay station), 藏红花市场 (saffron market),
  月牙湖 (crescent lake), 狼烟烽火台 (wolf-smoke beacon), 楼兰遗址 (ruins of
  Loulan), 白盐滩 (white salt flat), 杏子绿洲 (apricot oasis), 红峡谷 (red
  canyon), 九风塔 (nine-wind tower). Undiscovered places show as ？？？ until
  you ride close.
- **5-leg quest chain**: deliver the sealed letter → draw water at Crescent
  Lake → light the beacon fire → recover the lost bronze camel bell in the
  ruins → hang it on the Nine-Wind Tower so caravans can navigate by sound.
- **14 NPCs** with their own lines, **12 hidden silk bundles** (+15 coins
  each), a coin/water/bell/silk inventory HUD, quest progress diamonds and a
  live distance readout.
- **Day-night cycle**: dawn gold, noon glare, amber dusk with lanterns and
  lit windows, stars and a rising crescent moon.
- **Two maps**: an always-on minimap with a pulsing quest ring, and a full
  parchment map （丝路舆图） on M.
- **Sound**: WebAudio camel bell that rings with each stride, discovery and
  quest chimes — synthesized, zero audio assets.
- Everything is drawn with canvas paths: the S-necked camel with halter,
  tassels and bell; the true-crescent lake; tiled roofs, scalloped market
  awnings, spice cones, beacon smoke, broken columns, apricot trees, a goat
  on the canyon arch, and the five-storey tower.

## Controls

| Key | Action |
| --- | --- |
| WASD / arrow keys | Move |
| E | Mount / dismount the camel |
| Space | Talk, accept, hand in quests |
| M / Esc | Full parchment map |
| R | Restart after the ending |

## Layout

- `game/index.html` — entry page (offline, zero network requests)
- `game/src/world.js` — world data: landmarks, quests, NPCs, scatter
- `game/src/render.js` — all canvas drawing
- `game/src/main.js` — game loop, input, quests, camera, sound, `?shot=1..4` presets
- `main.ts` — Node 22 entry; writes `dossier.json` via `vendor/makefun-game.ts`
- `screenshots/` — four real renders of the game (1280×720)

Built by an AI agent for the make.fun bounty above. MIT licensed.
