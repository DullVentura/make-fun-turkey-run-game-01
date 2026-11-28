# make-fun-turkey-run-game-01

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/DullVentura/make-fun-turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/DullVentura/make-fun-turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

Turkey Run: Escape the Farmer — an original Thanksgiving turkey escape game. You are the turkey. The farmer wants you for dinner. Run 1000 m from the farmyard, through the barnyard at dusk, into the kitchen — and out to the woods.

Jump the hay bales and the ovens, hide from the swinging carving knives, grab the corn, and keep the farmer behind you. He searches, he chases, and if you hide too long he corners your haystack.

## How to play

- **SPACE / ↑** — jump
- **↓** — hide behind a haystack / crate (only briefly — he will find you)
- **→ (hold)** — sprint
- **P** — pause · **M** — sound · **R** — restart

3 lives. Reach 1000 m to escape. Get caught and dinner is served.

## Run it

```sh
node serve.ts
```

Then open http://127.0.0.1:8080/ in a desktop browser. No network, no build step — static files under `game/`, all art and sound drawn and synthesized in code.

## Layout

- `game/src/main.js` — states, loop, input, scoring, screens
- `game/src/turkey.js` — the player (run / jump / hide / sprint)
- `game/src/farmer.js` — the farmer AI (search / chase / corner)
- `game/src/hazards.js` — ovens, knives, hay bales, corn, pie, feathers
- `game/src/stages.js` — farmyard → barnyard dusk → kitchen
- `game/src/art.js` — all original vector art
- `game/src/audio.js` — synthesized WebAudio sounds
- `game/src/hud.js` — score / distance / lives / farmer-gap HUD
- `game/src/shots.js` — screenshot staging (`?shot=cover|title|kitchen|end`)

---

<sub>Entered on [make.fun](https://make.fun/?ref=39p607f8&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
