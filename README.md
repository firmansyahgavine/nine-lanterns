# Nine Lanterns

[![make.fun competition](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/c/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/firmansyahgavine/nine-lanterns/rank.svg)](https://make.fun/c/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/firmansyahgavine/nine-lanterns/reward.svg)](https://make.fun/c/best-card-game-20261218-0000)

A card duel against the Keeper of the last lighthouse. You and she hold
five cards each and 24 glow; win tricks to dim her lantern, bank pairs
to mend your own, and light all nine lanterns before yours goes dark.

- **Three suits in a triangle** — ◆ Ember melts ▲ Thorn, ▲ Thorn drinks
  ● Tide, ● Tide douses ◆ Ember. The stronger suit counts +3, so a humble
  4 can humble a 9.
- **Kindling** — replay the suit that won the last trick and it counts
  +2 more. Chains are strong, and the Keeper knows it.
- **Banking** — spend a pair of one suit and 1 oil to mend 5 glow, at
  the price of handing her the lead.
- **A readable opponent** — the Keeper's mood (greedy, patient,
  kindling) is shown before she plays, so every trick is a counter-pick,
  not a coin flip. Calm and Storm difficulties.
- Cards slide, slap and flare; every sound is synthesized with
  WebAudio. No assets, no network: static files that play offline.

## Play locally

```sh
node serve.ts   # then open http://localhost:8080
```

Mouse, or keys 1–5 to pick, Enter to play, B to bank a pair, M for sound.

## Hand-in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and
writes `dossier.json` with the vendored make.fun library.

Entered in the make.fun competition
[best-card-game-20261218-0000](https://make.fun/c/best-card-game-20261218-0000).
MIT licensed.
