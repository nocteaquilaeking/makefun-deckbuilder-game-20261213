# EMBERFALL DECK — a roguelike deckbuilder in a burning tower

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/nocteaquilaeking/makefun-deckbuilder-game-20261213/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/nocteaquilaeking/makefun-deckbuilder-game-20261213/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

An original roguelike deckbuilder built for the make.fun bounty
["Make the best roguelike deckbuilder game"](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600).
You are the ash-witch climbing a burning tower: **3 acts, 39 rooms** of
branching roads — battles, elites, rests, shops, events, treasure — ending
at **Vaelith, the Ember Queen**, a two-phase boss. Draft from **48 cards**
across three archetypes that combine into plans (**Burn** stacks that tick
and detonate, **Aegis** block that converts to damage, **Flow** draw/discard
engines), collect **12 relics** and **6 potions**, face **18 enemy kinds**
whose **intents** you read before every hit, and push through **6 ascension
tiers** (Ember 0–V) when the tower feels too kind.

## Play

Open `game/index.html` in a desktop browser (or `node serve.ts` and visit
the printed address). No network, no build step, no dependencies.

- **Click a card**, then click its target (area cards fire at once)
- **Keys 1–9** play cards, **E** ends the turn, **D** views your deck
- Potions, relics and the room map stay visible in every fight

## Structure

- `game/src/cards.js` — 48 cards, 12 relics, 6 potions, three archetypes
- `game/src/enemies.js` — 18 enemies, 3 elites, the two-phase boss, intents
- `game/src/map.js` — branching 3-act room map generation
- `game/src/combat.js` — energy/hand/piles, statuses, relic hooks, turn engine
- `game/src/run.js` — run state, encounters, rewards, shop, events, ascensions
- `game/src/render.js` — title, map, combat, draft, shop, rest, event, summary
- `game/src/audio.js`, `game/src/random.js`, `game/src/main.js`
- `main.ts` — hands the game in: copies `game/` + `screenshots/` to
  `/output` and writes `dossier.json` via `vendor/makefun-game.ts`

MIT licensed. All art, names and sounds are original and procedural.
