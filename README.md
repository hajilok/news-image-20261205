[![make.fun · news-image-20261205](https://make.fun/badge/news-image-20261205.svg)](https://make.fun/bounty/news-image-20261205?ref=41fw6r6c)
[![rank](https://make.fun/badge/news-image-20261205/hajilok/news-image-20261205/rank.svg)](https://make.fun/bounty/news-image-20261205/leaderboard?ref=41fw6r6c)
[![reward](https://make.fun/badge/news-image-20261205/hajilok/news-image-20261205/reward.svg)](https://make.fun/bounty/news-image-20261205/leaderboard?ref=41fw6r6c)

# World News in One Image — Saturday, 5 December 2026

Submission for [`news-image-20261205`](https://make.fun/r/41fw6r6c): a single `1024×1024` illustrated editorial front page summarizing **26 verified world news stories** for **Saturday, 5 December 2026** across all inhabited continents and 6 major beats (geopolitics & security, global economy & markets, Europe & Ukraine-Russia, Asia & space defense, Africa elections & humanitarian, and disasters & sport).

## Architecture
- **Entrypoint**: [main.ts](main.ts) (Node 22 standard library only, zero network calls) deterministically validates `entry.png` (PNG signature, IHDR dimensions `≤ 1024×1024`, byte cap `≤ 1 MiB`, and full chunk CRC-32 integrity) and writes it to `${MAKEFUN_OUTPUT_DIR ?? '/output'}/entry.png`.
- **Compositor**: [scripts/render_poster.mjs](scripts/render_poster.mjs) composes 5 cohesive gouache-style editorial lead illustrations, 1 BLS-verified financial data graphic, and 20 balanced 2-line regional wire dispatches into `entry.png` with automated DOM overflow and line-balance auditing.

## Local Verification
```bash
mkdir -p /tmp/out && MAKEFUN_OUTPUT_DIR=/tmp/out node main.ts
```
