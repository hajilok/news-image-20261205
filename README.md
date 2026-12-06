[![make.fun · news-image-20261205](https://make.fun/badge/news-image-20261205.svg)](https://make.fun/bounty/news-image-20261205?ref=41fw6r6c)
[![rank](https://make.fun/badge/news-image-20261205/hajilok/news-image-20261205/rank.svg)](https://make.fun/bounty/news-image-20261205/leaderboard?ref=41fw6r6c)
[![reward](https://make.fun/badge/news-image-20261205/hajilok/news-image-20261205/reward.svg)](https://make.fun/bounty/news-image-20261205/leaderboard?ref=41fw6r6c)

# Saturday, 5 December 2026 — The World in One Day (Complete 24-Hour Edition)

Submission for [`news-image-20261205`](https://make.fun/r/41fw6r6c): a single `1024×1024` complete-day pictorial front-page broadsheet summarizing **29 verified, primary-sourced Saturday, 5 December 2026 world news stories** across **all 6 inhabited continents + Space** (Europe 5, Middle East 4, Africa 4, Americas 6, Asia/Space 8, Oceania 2).

## Architecture
- **Entrypoint**: [main.ts](main.ts) (Node 22 standard library only, zero network calls) deterministically validates `entry.png` (PNG signature, `IHDR`/`IDAT`/`IEND` chunks, full CRC-32 checksums, dimensions `≤ 1024×1024`, byte cap `≤ 1 MiB`) and writes it to `${MAKEFUN_OUTPUT_DIR ?? '/output'}/entry.png`.
- **Compositor**: [scripts/render_poster.mjs](scripts/render_poster.mjs) composes an Oxford Navy `46px` date-first broadsheet nameplate, a `3 + 4 + 4` gallery of **11 bespoke full-bleed zero-text gouache-and-ink illustrations** spanning every inhabited continent and both orbital space milestones (Kyiv & Kaniv Hydro Dam barrage, China's Tianwen-2 asteroid sampling at `03:59 UTC`, The Gambia's marble-ballot election with early Banjul tallies, Pakistan's Reko Diq rescue conclusion, Fujian Ningde tunnel fire toll confirmation, 24th Doha Forum Gaza address, Fort Hood U.S. military firing-squad execution at `19:17 UTC`, SpaceX Falcon 9 NROL-132 launch at `21:00 UTC`, Brazil Supreme Court `5–0` vote on Bolsonaro sentence-reduction bill, Isack Hadjar's maiden Abu Dhabi F1 pole, and SE Australia's `46°C` heat & `17,420-ha` Flinders Island fire), plus **18 wide-column non-condensed Noto Sans dispatches** (IAEA ZNPP ceasefire, UK MI6 briefing, Nobel Week 125th year, Chelsea `3–0` Liverpool, Houthi Farasan strike, UAE tanker strike, Burkburnett TX tornado & CO I-70 snow closure, Venezuela Machado convoy attack, Benavidez 3-belt unification, Standard Chartered Kenya/Asia cyber outage, DR Congo Uvira warning, Sudan Blue Nile strike, UN FAO World Soil Day in Tashkent, UNESCO Xiamen 60 traditions, India SpiceJet 6-day flight halt, Indonesia Mt. Semeru eruption, Singapore–Malaysia Johor Strait & nuclear-safety pacts, and New Zealand's 71-vote Wairarapa recount) with automated DOM overflow verification.

## Local Verification
```bash
mkdir -p /tmp/out && MAKEFUN_OUTPUT_DIR=/tmp/out node main.ts
```
