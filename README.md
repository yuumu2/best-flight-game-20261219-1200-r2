# SLINGLINE
[![make.fun bounty](https://make.fun/api/badges/best-flight-game-20261219-1200/bounty.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)
[![make.fun entry](https://make.fun/api/badges/best-flight-game-20261219-1200/entry.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)
[![make.fun](https://make.fun/api/badges/best-flight-game-20261219-1200/makefun.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)

Fly a live sling through North Atlantic gusts, work the load without landing, and get home to a crosswind bush strip. R1 has six sorties, eighteen stages, and two aircraft.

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
