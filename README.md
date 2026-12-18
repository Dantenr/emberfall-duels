# Emberfall Duels

An original elemental card duel for the make.fun "best card game" bounty.
You are the Ember Adept; across the table sits the Ash Warden, keeper of the
cold hearth. Reduce his **30 HP** to zero before he snuffs out your flame.

![Title screen](screenshots/01-title.jpg)
![A duel in progress](screenshots/02-battle.jpg)
![Playing a card](screenshots/03-action.jpg)
![Victory](screenshots/04-end.jpg)

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any static
server). No build step, no network, no accounts — everything is plain files.

- Click **Start Duel**, then click a glowing card in your hand to play it.
- **Energy** refills each round and grows as rounds pass (3 → 7). Cards cost
  energy; unplayable cards dim until you can afford them.
- You draw a card at the start of your turn. Both duelists have a 26-card deck;
  an empty deck means escalating **fatigue** damage, so duels always end.
- **Shield** absorbs damage before HP. **Burn** ticks at the start of the
  victim's turn and fades by 1 each tick. **Pierce** damage ignores Shield.
- Press **End Turn** and the Ash Warden plays his own hand — he scores every
  card he can afford (lethal first, heals when hurt, shield when low) and
  plays the best ones, so watch his energy and hand size to read him.

## The cards

15 original designs across eight elements (fire, frost, stone, nature, storm,
arcane, shadow, venom), told apart by colour, icon and cost: cheap strikes
(Ember Strike, Frost Shard, Venom Dart), heavy hits (Stone Slam, Inferno for
13), defence (Aegis Ward, Stone Skin, Mirror Veil), healing (Renewal, Second
Wind), and engine cards (Insight, Surge, Lightning Arc, Drain Soul, Shatter).
Every card's rules text is printed on its face.

## Layout

- `game/index.html` — the table markup; `game/style.css` — all styling.
- `game/src/cards.js` — the card pool and deck building.
- `game/src/engine.js` — duel state, drawing, damage, effects, playing cards.
- `game/src/ai.js` — the Ash Warden's card scoring and turn.
- `game/src/render.js` — card faces, hands, hero panels, log, end screen.
- `game/src/fx.js` — banners, floating numbers, card flight.
- `game/src/audio.js` — synthesized sound effects.
- `game/src/state.js` — shared state and helpers.
- `game/src/main.js` — turn flow and button wiring.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` with `vendor/makefun-game.ts`
  (the competition kit's library, unchanged).
- `screenshots/` — four real renders of the game; the first is the cover.

## License

MIT — see [LICENSE](LICENSE).

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/Dantenr/emberfall-duels/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/Dantenr/emberfall-duels/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

Built for the [make.fun "Make the best card game" bounty](https://make.fun/bounty/best-card-game-20261218-0000).
