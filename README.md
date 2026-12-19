# SLINGLINE
[![make.fun · best-flight-game-20261219-1200](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![rank](https://make.fun/badge/best-flight-game-20261219-1200/yuumu2/best-flight-game-20261219-1200-r2/rank.svg)](https://make.fun/bounty/best-flight-game-20261219-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![reward](https://make.fun/badge/best-flight-game-20261219-1200/yuumu2/best-flight-game-20261219-1200-r2/reward.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)

Fly a live sling through North Atlantic gusts, work the load without landing, and get home to a crosswind bush strip. The game has twelve sorties, thirty-six stages, and four aircraft.

Run `node serve.ts` and open `http://localhost:8080`. Choose the yoke scheme and pitch direction in the hangar. Fly toward the heading diamond and watch the 12-second gust forecast. Stow the hook for recovery and hold the brake after touchdown.

| Action | Keys | Mouse |
| --- | --- | --- |
| Pitch and bank | Arrow keys | Move across the flight view |
| Throttle | W / S | W / S |
| Rudder and trim | A / D | A / D |
| Reel in / pay out | R / F | Scroll up / down |
| Latch / release | Space / hold 0.35 s | Space / hold 0.35 s |
| Emergency jettison | Double J | Double J |
| Cockpit or chase view | V | V |
| Rollout brake / go around | B / G | B / G |
| Radio choice | 1 / 2 | Click a card |
| Toggle audio | M | M |

Space releases immediately inside a valid drop envelope. The approach remains active until a full stop or an incident.

- `game/src/main.js` handles the fixed-step loop and screen transitions.
- `game/src/` contains data, DOM-free simulation, canvas renderers, input, and procedural audio.
- `shots.json` lists the four deterministic QA frames. Append a query to the local URL to open a frozen render.
- `main.ts` builds the dossier with Node 24. Set `MAKEFUN_OUTPUT_DIR` to override `/output`.
