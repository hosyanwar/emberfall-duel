# EMBERFALL DUEL

A three-lane elemental card battler that runs from static files in a desktop
browser. No build step, no network, no libraries.

## Play

Serve `game/` with any static server (or `node serve.ts`) and open
`game/index.html`.

- **Campaign** — climb 8 named courtiers of the Ashen Court, from Pip the
  Spark to EMBERFALL itself. Each has its own factions, life total and AI skill.
- **Quick Duel** — one duel against a random courtier.
- **Draft** — pick 2 of the 4 factions for your 24-card deck, then climb.
- **Endless** — survive rising courts for score.

## Rules in brief

- 48 cards across 4 factions (Ember, Tide, Thorn, Void), each with cost,
  power, guard, rarity and one of 12 abilities (Rush, Guard, Drain, Venom,
  Surge, Echo, Thorns, Pierce, Ward, Rally, Leech, Rebirth).
- Faction triangle: Ember beats Thorn, Thorn beats Tide, Tide beats Ember
  (+2 damage). Void stands outside it.
- Energy grows by 1 each turn (max 10). Deploy up to 3 units per lane across
  3 lanes. Units strike their own lane; Guards anywhere must be answered
  first. An open lane lets you strike the enemy hero directly.
- Click a card, click a lane. Ready units glow green — click one, then its
  target. Keys 1–8 pick a card, Space ends the turn, Esc clears selection.

## Source layout

- `game/src/cards.js` — faction and card pool, deck builder
- `game/src/engine.js` — pure duel rules (no DOM)
- `game/src/ai.js` — opponent brain (plays by value, trades, goes face)
- `game/src/campaign.js` — the 8 courtiers and the 4 modes
- `game/src/render.js` — title, ladder, draft, table, win/loss screens
- `game/src/main.js` — game state, input, screenshot staging (`?shot=`)
- `game/src/audio.js` — WebAudio synth sound effects, no audio files
- `game/src/style.css` — the table, cards and overlays

MIT licensed. Original idea, names and art.
