# brine-and-bloom

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/cokhiardika-rgb/brine-and-bloom/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/cokhiardika-rgb/brine-and-bloom/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**Brine & Bloom** — an original roguelike deckbuilder set in a drowned conservatory. You are the Lantern Keeper, growing a deck of thorns, tides and lantern-light through 8 branching rooms: battles, elites, rest pools, treasure chests and a tide-priest's shrine, ending at The Drowned Gardener who tends the deep.

Every foe telegraphs its intent — attack, block, hex or bloom — so each turn is a plan: spend your Energy on attacks, block, Brine (poison), Cracked (vulnerable), Weak and Bloom (strength), then choose a new card after every victory and shape the deck that carries you down. Relics bend the rules, rest pools mend or upgrade, and no two descents draw the same road.

## How to play

- **Mouse:** click a card to play it; attack cards then ask you to click a foe. Click **End Turn** when done. Click a glowing room on the map to travel.
- **Keyboard:** `1`–`9` select/play cards, `←`/`→` choose a target, `Enter` confirm, `E` end turn, `D` view deck, `M` mute, `R` new descent, `Esc` cancel.
- Win by defeating The Drowned Gardener in room 8. Lose when your lantern goes out — then grow another deck.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. Or open `game/index.html` directly — the game is plain static files with no network requests, no build step and no dependencies. All art is drawn in code and all sound is generated WebAudio tones.

## Layout

- `game/src/state.js` — pure run logic (map, combat, rewards); `cards.js` / `enemies.js` — the card pool and foe intent patterns
- `game/src/render.js`, `render-cards.js`, `art.js` — screens, card faces and procedural art
- `game/src/main.js` — input and the render loop; `audio.js` — generated sound; `shots.js` — screenshot staging
- `main.ts` — the hand-in program; `screenshots/` — real captures of the game

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
