[![make.fun · news-image-20261205](https://make.fun/badge/news-image-20261205.svg)](https://make.fun/bounty/news-image-20261205?ref=41fw6r6c)
[![rank](https://make.fun/badge/news-image-20261205/hajilok/news-image-20261205/rank.svg)](https://make.fun/bounty/news-image-20261205/leaderboard?ref=41fw6r6c)
[![reward](https://make.fun/badge/news-image-20261205/hajilok/news-image-20261205/reward.svg)](https://make.fun/bounty/news-image-20261205/leaderboard?ref=41fw6r6c)

# Saturday, 5 December 2026 — The World in One Day (27 Dated Stories, 6 Continents)

Submission for [`news-image-20261205`](https://make.fun/r/41fw6r6c): a single `1024×1024` panoramic atlas editorial broadsheet summarizing **27 verified Saturday, 5 December 2026 world news stories** across **all 6 inhabited continents** (Europe 5, Middle East 5, Africa 3, Americas 6, Asia 5, Oceania 3) with explicit weekend calendar discipline (`major stock exchanges closed`).

## Architecture
- **Entrypoint**: [main.ts](main.ts) (Node 22 standard library only, zero network calls) deterministically verifies `entry.png` (PNG signature, `IHDR`/`IDAT`/`IEND` chunks, full CRC-32 checksums, dimensions `≤ 1024×1024`, byte cap `≤ 1 MiB`) and writes it to `${MAKEFUN_OUTPUT_DIR ?? '/output'}/entry.png`.
- **Compositor**: [scripts/render_poster.mjs](scripts/render_poster.mjs) projects a real-coastline panoramic World Map with 27 collision-free numbered pins (`#1`–`#27`), 6 bespoke zero-text editorial lead illustrations (The Gambia glass-marble ballot drum, Kyiv & Kaniv HPP Dam, Reko Diq mine rescue, Fort Hood historic US military justice milestone, Doha Forum Day 1, and Abu Dhabi F1 finale qualifying), and 21 regional wire briefs with automated DOM overflow verification.

## Local Verification
```bash
mkdir -p /tmp/out && MAKEFUN_OUTPUT_DIR=/tmp/out node main.ts
```
