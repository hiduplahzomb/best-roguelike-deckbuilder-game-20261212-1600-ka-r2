# PAPER TIDE: 27 Islands — 40-Card Origami Deckbuilder

[![make.fun competition](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/hiduplahzomb/best-roguelike-deckbuilder-game-20261212-1600-ka-r2/rank.svg)](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/hiduplahzomb/best-roguelike-deckbuilder-game-20261212-1600-ka-r2/rank.svg)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/hiduplahzomb/best-roguelike-deckbuilder-game-20261212-1600-ka-r2/reward.svg)](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/hiduplahzomb/best-roguelike-deckbuilder-game-20261212-1600-ka-r2/reward.svg)

Entry for the make.fun competition: https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600

You are **Nami**, the lighthouse keeper's kid, sailing a paper boat across a sinking
origami archipelago. Your cards are folds — cranes, frogs, whales, kites — and the
beasts blocking the channels are paper too: snap crabs, gull pirates, a folded whale,
and at the end of the storm, **THE UNFOLDING**, the kraken opening the world like a letter.

## What's inside

- **3 acts, 27 islands**: Act I Shallows of Salt, Act II The Folded Reefs, Act III Eye of the Paper Storm — each a branching map of battle / elite / event / rest / shop / treasure nodes ending in a boss.
- **40 unique fold-cards** (Attack / Skill / Power; Common / Uncommon / Rare; cost 0–3; every card upgradeable with +): damage, multi-hit, AoE, Hull (block), draw, Energy, Soak / Torn / Soggy status, exhaust, retain, powers.
- **18 paper beasts**, including 3 elites and 3 bosses with 3-phase fights and telegraphed intents (ATK / WARD / HEX / BUFF).
- **14 relics**, 1-of-3 card drafts after every fight, gold, a gull-run shop (buy cards/relics, remove a card), rest coves (heal or upgrade), story events, and sunken treasure.
- Turn-based combat: 5-card hand, 3 Energy per turn, draw / discard / exhaust piles, Fold Chain counter, floating damage, procedural WebAudio blips.
- Fully procedural paper-cut watercolor art on canvas 2D — no libraries, no network, works offline. Deterministic with `?seed=N`.

## How to play

Open `game/index.html`, press Enter (or click) to set sail, then click a glowing island.
In combat, click a card, then click a beast to target it (or press `1`–`5`, pressing again
targets the first beast). `E` / Space ends the turn — watch the intent above each beast's
head before you do. `M` returns to the map view, `R` restarts the run with the same seed.
Survive all 27 islands and unfold the kraken before your paper boat gets soggy.

## License

MIT — see [LICENSE](LICENSE).
