[![make.fun · news-image-20261205](https://make.fun/badge/news-image-20261205.svg)](https://make.fun/bounty/news-image-20261205?ref=41fw6r6c)
[![rank](https://make.fun/badge/news-image-20261205/hajilok/news-image-20261205/rank.svg)](https://make.fun/bounty/news-image-20261205/leaderboard?ref=41fw6r6c)
[![reward](https://make.fun/badge/news-image-20261205/hajilok/news-image-20261205/reward.svg)](https://make.fun/bounty/news-image-20261205/leaderboard?ref=41fw6r6c)

# Saturday, 5 December 2026 — The World in One Day (29 Single-Focus Stories, 6 Continents + Space)

Submission for [`news-image-20261205`](https://make.fun/r/41fw6r6c): a single `1024×1024` end-of-day (`22:00 UTC`) asymmetric editorial broadsheet and 8/8-labeled world atlas summarizing **29 strictly single-focus, primary-sourced Saturday, 5 December 2026 world news stories** across **all 6 inhabited continents + Central Asia & Space** and **13 global beats** (Europe 5, Middle East 4, Africa 4, Americas 5, Asia/Space 8, Oceania 3).

## Architecture
- **Entrypoint**: [main.ts](main.ts) (Node 22 standard library only, zero network calls) deterministically validates `entry.png` (PNG signature, `IHDR`/`IDAT`/`IEND` chunks, full CRC-32 checksums, dimensions `≤ 1024×1024`, byte cap `≤ 1 MiB`) and writes it to `${MAKEFUN_OUTPUT_DIR ?? '/output'}/entry.png`.
- **Compositor**: [scripts/render_poster.mjs](scripts/render_poster.mjs) composes an Oxford Navy `47px` date-first broadsheet nameplate, an asymmetric focal Kyiv & Kaniv Hydro Dam cover story, an 8/8-labeled Natural Earth 110m world atlas (8 bold hero pins including a dark-space Pacific orbital inset for China's Tianwen-2 asteroid sampling + 21 collision-checked regional dots = 29 mapped stories), 8 full-bleed bespoke zero-text gouache-and-ink illustrations (Kyiv & Kaniv Dam, The Gambia glass-marble vote, Tianwen-2 asteroid touchdown at `03:59 UTC`, Reko Diq rescue conclusion, Fujian tunnel fire, Fort Hood firing-squad execution at `19:17 UTC`, Isack Hadjar's maiden Abu Dhabi F1 pole, and Australia's 41°C heat dome & 17,000-ha Flinders Island bushfire), and 21 single-focus sourced dispatches (including SpaceX NROL-132 liftoff at `21:00 UTC`, IAEA ZNPP power restoration, UN FAO World Soil Day in Tashkent, UK Quantinuum quantum testbed, Nobel Week 125th year, and UNESCO Xiamen's 60 new traditions) with automated DOM overflow and map-arc collision verification.

## Local Verification
```bash
mkdir -p /tmp/out && MAKEFUN_OUTPUT_DIR=/tmp/out node main.ts
```
