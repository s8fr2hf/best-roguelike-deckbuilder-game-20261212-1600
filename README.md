[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/s8fr2hf/best-roguelike-deckbuilder-game-20261212-1600/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/s8fr2hf/best-roguelike-deckbuilder-game-20261212-1600/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

# 🌿 Verdigris — A Clockwork Garden Roguelike Deckbuilder

![Combat](screenshots/1-combat.jpg)

The garden has wound itself too tight. Brass beetles patrol the hedges,
topiary knights duel at the crossroads, and the **Rust Queen** turns the
great key at the garden's heart. You are the last gardener, armed with a
deck of shears, sunlight and stubborn green things. Climb eight branching
floors, graft your deck card by card, and unwind her.

## How to play

1. **Choose a path** on the branching garden map — battles, elites,
   greenhouses (heal or upgrade), the potting shed (shop), buried treasure
   and strange groves all lead, eventually, to the Queen.
2. **Fight with cards.** Each turn you get **3 ☀ Sunlight** and draw
   **5 cards**. Click a card to play it; attacks then ask you to click a
   target. Unplayed cards are discarded, and the discard pile reshuffles
   when the draw pile runs out.
3. **Read the intent bubbles.** Every enemy telegraphs its exact next move —
   attack damage, Bark, buffs, curses — so every turn is a puzzle.
4. **Grow stronger.** Win a fight, choose 1 of 3 cards (or skip). Elites and
   treasure guard **relics** with passive powers. Spend gold at the shed,
   compost the cards you regret, and upgrade your favourites at greenhouses.
5. **Unwind the Rust Queen** on floor 9. She summons her court — and below
   half health, she enrages.

### Statuses

| Status | Effect |
| --- | --- |
| 🛡 **Bark** | Block. Absorbs damage, resets each turn. |
| 💔 **Exposed** | Takes 50% more attack damage. |
| 🥀 **Wilted** | Deals 25% less attack damage. |
| 🍯 **Sap** | Poison. Drains HP at turn start, then ticks down. |
| 💪 **Strength** / 🍃 **Dexterity** | +damage / +Bark from your cards. |
| 🌵 **Thorns** / 🌱 **Regrowth** | Attackers hurt themselves / heal each turn. |

### Controls

- **Mouse** — click cards, targets, map nodes, potions
- **1–9** — play the matching card in hand
- **E** or **Space** — end turn · **D** — view deck · **M** — mute · **Esc** — cancel/close
- **Seed** — type one on the title screen, or add `?seed=YOURSEED` to the
  URL. The same seed grows the same garden: same map, encounters and offers.

## Features

- 🗺 **Branching map** with 7 node types and real route decisions
- 🃏 **36 distinct cards** — starter/common/uncommon/rare, attack/skill/power,
  every one upgradeable, including an X-cost Solar Flare
- 👹 **10 enemy types** with distinct hand-drawn SVG silhouettes, weighted
  move patterns and honest intent telegraphs
- 💎 **12 relics** and **4 potions**, elites, a summoning/enraging boss
- 🛒 Shop with card removal, rest-site upgrades, choice-driven events
- 🎨 All art is CSS/SVG drawn in code; all sound is WebAudio oscillators —
  **zero network requests, zero external assets**
- ✨ Particles, floating damage numbers, screen shake, fanned hand,
  tooltips everywhere, combat log, viewable draw/discard/exhaust piles

## Run it

```sh
node main.ts            # copies game/ + screenshots/ to $MAKEFUN_OUTPUT_DIR (or ./out)
                        # and writes a deterministic dossier.json

# …then serve the game and open it in a browser:
python3 -m http.server 8000
# visit http://localhost:8000/game/
```

Any static file server works; the game is plain HTML/CSS/ES modules with
relative paths only.

## Project layout

```
game/index.html     page shell
game/style.css      all styling and animation
game/src/rng.js     seeded RNG (mulberry32)
game/src/cards.js   36 card definitions + reward rolls
game/src/enemies.js enemy stats, move patterns, intents, encounters
game/src/relics.js  relics and potions
game/src/map.js     branching map generation
game/src/combat.js  turn-based combat engine (pure logic)
game/src/render.js  DOM rendering + all SVG art
game/src/audio.js   procedural WebAudio SFX
game/src/main.js    run state, screens, input, effects
main.ts             packaging entry point (Node 22+)
screenshots/        1280×800 captures of the real game
```

## License

MIT — see [LICENSE](LICENSE).
