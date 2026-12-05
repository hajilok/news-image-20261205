[![make.fun · news-image-20261205](https://make.fun/badge/news-image-20261205.svg)](https://make.fun/bounty/news-image-20261205?ref=41fw6r6c)
[![rank](https://make.fun/badge/news-image-20261205/hajilok/news-image-20261205/rank.svg)](https://make.fun/bounty/news-image-20261205/leaderboard?ref=41fw6r6c)
[![reward](https://make.fun/badge/news-image-20261205/hajilok/news-image-20261205/reward.svg)](https://make.fun/bounty/news-image-20261205/leaderboard?ref=41fw6r6c)

# Saturday, 5 December 2026 — The World in One Day (26 Sourced Stories, 6 Continents + Space)

Submission for [`news-image-20261205`](https://make.fun/r/41fw6r6c): a single `1024×1024` asymmetric print-editorial broadsheet and labeled world atlas summarizing **26 unique, primary-sourced Saturday, 5 December 2026 world news stories** across **all 6 inhabited continents + Space** and **12 global beats** (Europe 4, Middle East 4, Africa 4, Americas 4, Asia/Space 7, Oceania 3).

## Architecture
- **Entrypoint**: [main.ts](main.ts) (Node 22 standard library only, zero network calls) deterministically validates `entry.png` (PNG signature, `IHDR`/`IDAT`/`IEND` chunks, full CRC-32 checksums, dimensions `≤ 1024×1024`, byte cap `≤ 1 MiB`) and writes it to `${MAKEFUN_OUTPUT_DIR ?? '/output'}/entry.png`.
- **Compositor**: [scripts/render_poster.mjs](scripts/render_poster.mjs) composes an Oxford Navy `46px` date-first broadsheet nameplate, an asymmetric focal Kyiv & Kaniv Hydro Dam cover story, a Natural Earth 110m world atlas with 8 numbered hero pins (including an orbital Space arc for China's Tianwen-2 asteroid sampling) plus 18 collision-verified regional dots (`minMarkerGap ≥ 1.95 px`) and 6 ocean callouts, 8 bespoke zero-text gouache-and-ink illustrations (Kyiv & Kaniv Dam, The Gambia glass-marble ballot drum, Tianwen-2 asteroid Kamo'oalewa touchdown, Reko Diq rescue conclusion, Fujian highway tunnel fire, Fort Hood final court stay denials, Isack Hadjar's maiden Abu Dhabi F1 pole, and Australia's 41°C heat dome & 17,000-ha Flinders Island bushfire), and 18 zero-fuzz `13px` sourced dispatches with automated DOM overflow verification.

## Local Verification
```bash
mkdir -p /tmp/out && MAKEFUN_OUTPUT_DIR=/tmp/out node main.ts
```
