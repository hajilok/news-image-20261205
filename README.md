[![make.fun · news-image-20261205](https://make.fun/badge/news-image-20261205.svg)](https://make.fun/bounty/news-image-20261205?ref=41fw6r6c)
[![rank](https://make.fun/badge/news-image-20261205/hajilok/news-image-20261205/rank.svg)](https://make.fun/bounty/news-image-20261205/leaderboard?ref=41fw6r6c)
[![reward](https://make.fun/badge/news-image-20261205/hajilok/news-image-20261205/reward.svg)](https://make.fun/bounty/news-image-20261205/leaderboard?ref=41fw6r6c)

# Saturday, 5 December 2026 — The World in One Day (28 Sourced Stories, 6 Continents)

Submission for [`news-image-20261205`](https://make.fun/r/41fw6r6c): a single `1024×1024` date-first editorial broadsheet and labeled world atlas summarizing **28 verified, primary-sourced Saturday, 5 December 2026 world news stories** across **all 6 inhabited continents** (Europe 4, Middle East 6, Africa 4, Americas 5, Asia 6, Oceania 3) with explicit weekend calendar discipline (`major exchanges closed`).

## Architecture
- **Entrypoint**: [main.ts](main.ts) (Node 22 standard library only, zero network calls) deterministically validates `entry.png` (PNG signature, `IHDR`/`IDAT`/`IEND` chunks, full CRC-32 checksums, dimensions `≤ 1024×1024`, byte cap `≤ 1 MiB`) and writes it to `${MAKEFUN_OUTPUT_DIR ?? '/output'}/entry.png`.
- **Compositor**: [scripts/render_poster.mjs](scripts/render_poster.mjs) composes an Oxford Navy date-first masthead, a true `2.45:1` Natural Earth 110m world atlas with 28 declustered pins (`minGap ≥ 2.3 px`) and 6 collision-checked ocean callouts (`TEXAS`, `KYIV DAM`, `GAMBIA`, `DOHA · F1`, `REKO DIQ`, `FUJIAN`), 7 bespoke zero-text editorial lead illustrations (Kyiv & Kaniv hydro dam barrage, The Gambia glass-marble ballot drum, Reko Diq mine rescue, Fujian highway tunnel fire, Fort Hood Supreme Court ruling, Doha Forum UN & MI6 remarks, and Isack Hadjar's maiden Abu Dhabi F1 pole), and 21 bold-headlined sourced dispatches with automated DOM overflow verification.

## Local Verification
```bash
mkdir -p /tmp/out && MAKEFUN_OUTPUT_DIR=/tmp/out node main.ts
```
