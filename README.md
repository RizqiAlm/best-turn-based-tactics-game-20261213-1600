# TERRACE GUARD — Sluice Tactics of the Green Steps

[![make.fun](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/RizqiAlm/best-turn-based-tactics-game-20261213-1600/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/RizqiAlm/best-turn-based-tactics-game-20261213-1600/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)

Turn-based tactics on bright rice terraces. Twelve terrace guardians — a
buffalo, heron spear, slinger, irrigator, duck flock, silat dancer,
scarecrow, eel-keeper, kite-runner, frog prince, rice witch and ox-cart —
rotate in squads of six to defend the green steps from forty kinds of
giant pests and five captains, up to Old Tusker, the 2×2 boar king.

**The sluice is the weapon.** Open the gate and a flood sweeps down the
terraces: foes in its path are pushed, soaked (−25% hit), and slammed
into the canal for damage and stun. Every foe swept fills the **SURGE**
meter; at full, HARVEST SURGE grants every hero +1 AP. Weather bends the
water: rain recharges the gate fast, dry season slows it, storms start
SURGE charged, mist blinds the pests, night slows them.

- **12 hero classes · 60 abilities · 40 foes · 6 captains · 25 missions
  · 24 upgrades**, three promotions per class
- Initiative turn order, 2 AP per turn, honest hit% preview with a full
  breakdown (high ground, flank, tall-rice cover, soaked, evade) — and a
  log that explains every miss.
- Terrain that changes plans: elevation bands, canals, flooded paddy,
  tall rice cover, mud, bamboo, bund paths, broken bunds, ponds.
- Campaign of 25 missions with different objectives (rout, defend the
  shrine, mend the bunds, escort the ducklings, survive the locusts,
  boss), star ratings, loot and a 1-of-3 upgrade draft between missions.
- Enemy intent icons show who each pest will hit and for how much.

## Play

Open `game/index.html` in a browser, or serve locally:

```
node serve.ts   # then http://localhost:8080
```

Controls: click to move / target, `1`–`5` abilities, `Space` end turn,
`Tab` next hero, arrows + `Enter` keyboard play, `M` mute.

Entry program (Node 22, standard library only) copies `game/` and
`screenshots/` to `/output` and writes `dossier.json`:

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed. All code, art and names original; canvas 2D, no libraries,
no network.
