#!/usr/bin/env node
// Reproducible 29-story pictorial front-page compositor for Saturday, 5 December 2026 (`news-image-20261205`).
// Complete 24-hour edition: Oxford Navy 46px date-first nameplate + 3+4+4 pictorial grid (11 cohesive bespoke
// zero-text editorial gouache paintings spanning all 6 inhabited continents + both China & U.S. Space missions)
// + 18 wide-column non-condensed Noto Sans regional dispatches with automated DOM overflow verification.

import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ART_DIR = resolve(REPO_ROOT, process.argv[2] || 'assets');
const OUT_PNG = resolve(REPO_ROOT, process.argv[3] || 'entry.png');
const TMP_DIR = '/tmp/news20261205';
const TMP_HTML = resolve(TMP_DIR, 'final_r5_poster.html');

function loadIllustrationUri(filename) {
  const fullPath = resolve(ART_DIR, filename);
  if (!existsSync(fullPath)) {
    throw new Error(`Missing illustration asset: ${fullPath}`);
  }
  const bytes = readFileSync(fullPath);
  return `data:image/jpeg;base64,${bytes.toString('base64')}`;
}

const ART = {
  kyiv: loadIllustrationUri('art_r2_kyiv_kaniv.jpg'),
  tianwen2: loadIllustrationUri('art_r4_tianwen2_wide.jpg'),
  gambia: loadIllustrationUri('art_r2_gambia.jpg'),
  rekodiq: loadIllustrationUri('art_r2_rekodiq.jpg'),
  tunnel: loadIllustrationUri('art_r3_tunnel.jpg'),
  doha: loadIllustrationUri('art_r5_doha_forum.jpg'),
  forthood: loadIllustrationUri('art_r5_forthood.jpg'),
  spacex: loadIllustrationUri('art_r5_spacex.jpg'),
  brazil: loadIllustrationUri('art_r5_brazil_stf.jpg'),
  hadjar: loadIllustrationUri('art_r3_hadjar.jpg'),
  ausfire: loadIllustrationUri('art_r4_aus_fire.jpg'),
};

const RC = {
  europe: '#1D4ED8',
  mideast: '#B91C1C',
  africa: '#15803D',
  americas: '#6D28D9',
  asia: '#C2410C',
  oceania: '#0F766E',
};

// Row 1: 3 Above-the-Fold Hero Paintings (424px | 300px | 300px, 266px tall, 158px art)
const row1Heroes = [
  {
    color: RC.europe, kicker: 'UKRAINE · WAR & ENERGY', src: 'Al Jazeera · Kyiv Ind.',
    img: ART.kyiv, pos: 'center 22%', big: true,
    head: 'Russian Barrage Hits Kyiv & Kaniv Dam',
    deck: 'All 25 Kh-101 cruise missiles & 92+ of 123 drones downed; ballistic hits kill 12+ nationwide & suspend Kaniv Dam traffic.'
  },
  {
    color: RC.asia, kicker: 'SPACE · CHINA', src: 'CNSA · Xinhua',
    img: ART.tianwen2, pos: 'center 42%',
    head: 'Tianwen-2 Samples<br>Asteroid Kamo’oalewa',
    deck: '03:59 UTC touchdown makes China the 3rd nation ever to sample an asteroid.'
  },
  {
    color: RC.africa, kicker: 'THE GAMBIA · ELECTION', src: 'Standard.gm · IEC',
    img: ART.gambia, pos: 'center 18%',
    head: 'Barrow Leads Banjul in<br>Marble-Ballot Election',
    deck: 'Polls close (1.14M voters); early capital tallies put Barrow (38.6%) ahead.'
  },
];

// Row 2: 4 Illustrated Global Leads (4 x 256px, 193px tall, 100px art + bold 15.8px serif heads)
const row2Leads = [
  {
    color: RC.asia, kicker: 'PAKISTAN · SECURITY', src: 'AP · Al Jazeera',
    img: ART.rekodiq, pos: 'center 22%',
    head: 'Reko Diq Siege Ends:<br>1,000+ Staff Freed',
    deck: 'SSG kills all 7 militants; 8 hostages (3 foreign) & 1 soldier dead.'
  },
  {
    color: RC.asia, kicker: 'CHINA · DISASTER', src: 'AP · SCMP',
    img: ART.tunnel, pos: 'center 42%',
    head: 'Fujian Tunnel Fire<br>Toll Confirmed at 26',
    deck: 'Official toll set at 26 after truck blaze trapped bus in Ningde; 5 held.'
  },
  {
    color: RC.mideast, kicker: 'QATAR · DOHA FORUM', src: 'UN · Doha News',
    img: ART.doha, pos: 'center 44%',
    head: 'Guterres Slams Gaza<br>War at Doha Forum',
    deck: 'UN chief condemns "collective punishment" at 24th Doha Forum.'
  },
  {
    color: RC.americas, kicker: 'USA · MILITARY JUSTICE', src: 'U.S. Army · PBS',
    img: ART.forthood, pos: 'center 46%',
    head: 'U.S. Executes Fort<br>Hood Shooter Hasan',
    deck: '19:17 UTC firing squad — 1st U.S. military execution since 1961.'
  },
];

// Row 3: 4 Illustrated Global Leads (4 x 256px, 193px tall, 100px art + bold 15.8px serif heads)
const row3Leads = [
  {
    color: RC.americas, kicker: 'SPACE · CALIFORNIA', src: 'Spaceflight Now',
    img: ART.spacex, pos: 'center 18%',
    head: 'SpaceX Launches<br>NROL-132 at 21:00 UTC',
    deck: 'Falcon 9 orbits NRO spy sats; booster B1088 lands (21st flight).'
  },
  {
    color: RC.americas, kicker: 'BRAZIL · JUDICIARY', src: 'Ag. Brasil · UOL',
    img: ART.brazil, pos: 'center 42%',
    head: 'Top Court 5–0 on<br>Bolsonaro 27-Yr Cut',
    deck: 'STF stands 1 shy of majority to uphold sentence-reduction bill.'
  },
  {
    color: RC.mideast, kicker: 'ABU DHABI · F1 POLE', src: 'Formula1.com',
    img: ART.hadjar, pos: 'center 52%',
    head: 'Hadjar Takes Maiden<br>F1 Pole at Finale',
    deck: 'Red Bull’s Isack Hadjar clocks 1:23.956 over Antonelli & Russell.'
  },
  {
    color: RC.oceania, kicker: 'AUSTRALIA · CLIMATE', src: 'Guardian · Tas.',
    img: ART.ausfire, pos: 'center 22%',
    head: '46°C Heat & 17,420-ha<br>Flinders Island Fire',
    deck: 'SE Australia hits 41–46°C; blaze burns >10% of Tasmanian island.'
  },
];

// Row 4: 3-Column x 6-Row Non-Condensed Noto Sans Global Wire (18 Dispatches -> 11 + 18 = 29 Verified Stories)
// Regional Breakdown: EUR 5, M.EAST 4, AFR 4, AMER 6, ASIA/SPACE 8, OCE 2 = 29
const wireCols = [
  {
    title: 'EUROPE & MIDDLE EAST · 6',
    grad: `linear-gradient(90deg, ${RC.europe} 0%, ${RC.europe} 66.7%, ${RC.mideast} 66.7%, ${RC.mideast} 100%)`,
    items: [
      { color: RC.europe, tag: 'UKRAINE', text: 'IAEA ceasefire restores ZNPP 330 kV backup power line.', src: 'IAEA' },
      { color: RC.europe, tag: 'UK · MI6', text: 'Chief cites 600K+ Russian dead (1.6M+ casualties) & AI risks.', src: 'UK Gov' },
      { color: RC.europe, tag: 'SWEDEN', text: 'Nobel Week 2026 opens 125th year with 19 light works.', src: 'NobelPrize' },
      { color: RC.europe, tag: 'ENGLAND', text: 'Chelsea beats 10-man Liverpool 3–0 — best over Reds in 21 yrs.', src: 'Guardian' },
      { color: RC.mideast, tag: 'SAUDI', text: 'Houthi ballistic missile damages Farasan pier; no injuries.', src: 'Arab News' },
      { color: RC.mideast, tag: 'UAE · SEA', text: 'Projectile hits Indian tanker Desh Viraat; 33 crew safe.', src: 'UKMTO' },
    ]
  },
  {
    title: 'AMERICAS & AFRICA · 6',
    grad: `linear-gradient(90deg, ${RC.americas} 0%, ${RC.americas} 50%, ${RC.africa} 50%, ${RC.africa} 100%)`,
    items: [
      { color: RC.americas, tag: 'U.S. STORMS', text: 'Burkburnett TX tornado hits 10+ homes; snow shuts CO’s I-70.', src: 'CBS' },
      { color: RC.americas, tag: 'VENEZUELA', text: 'Mobs stone Machado’s convoy; media vans damaged.', src: 'AA · JPost' },
      { color: RC.americas, tag: 'BOXING', text: 'David Benavidez TKO3s Cieslak to unify 3 world belts.', src: 'DAZN' },
      { color: RC.africa, tag: 'KENYA · CYBER', text: 'StanChart halts digital banking across Kenya & Asia.', src: 'MAS' },
      { color: RC.africa, tag: 'DR CONGO', text: 'US/EU Contact Group slams South Kivu push on Uvira.', src: 'State Dept' },
      { color: RC.africa, tag: 'SUDAN', text: 'RSF drone strikes Wad al-Mahi homes in Blue Nile.', src: 'Sudan Trib.' },
    ]
  },
  {
    title: 'ASIA, UN & OCEANIA · 6',
    grad: `linear-gradient(90deg, ${RC.asia} 0%, ${RC.asia} 83.3%, ${RC.oceania} 83.3%, ${RC.oceania} 100%)`,
    items: [
      { color: RC.asia, tag: 'UZBEKISTAN', text: 'UN FAO opens World Soil Day in Tashkent on soil health.', src: 'UN FAO' },
      { color: RC.asia, tag: 'UNESCO', text: '128-nation Xiamen meet inscribes 60 global traditions.', src: 'UNESCO' },
      { color: RC.asia, tag: 'INDIA', text: 'SpiceJet halts scheduled flights Dec 5–10 amid cash & fuel crunch.', src: 'Ind. Exp.' },
      { color: RC.asia, tag: 'INDONESIA', text: 'Mt. Semeru erupts 1 km ash & pyroclastic flows (Lvl III).', src: 'PVMBG' },
      { color: RC.asia, tag: 'ASEAN', text: 'Singapore & Malaysia sign Johor Strait & nuclear-safety pacts.', src: 'PMO · NST' },
      { color: RC.oceania, tag: 'N. ZEALAND', text: 'Wairarapa recount confirms 71-vote Labour hold.', src: '1News' },
    ]
  }
];

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1024px;
    height: 1024px;
    overflow: hidden;
    background: #F7F3E9;
    color: #081224;
    font-family: 'Noto Sans', sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  .page {
    width: 1024px;
    height: 1024px;
    display: flex;
    flex-direction: column;
    background: #F7F3E9;
  }

  .masthead {
    height: 66px;
    background: linear-gradient(135deg, #081224 0%, #132645 100%);
    border-bottom: 3.5px solid #C81E1E;
    padding: 0 14px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
  }
  .m-left { display: flex; align-items: center; gap: 10px; }
  .sat-pill {
    background: #C81E1E;
    color: #FFFFFF;
    font-size: 11px;
    font-weight: 900;
    letter-spacing: 1.5px;
    padding: 5px 8.5px;
    line-height: 1;
  }
  .date-main {
    font-family: 'Noto Serif Display', 'Noto Serif', serif;
    font-size: 46px;
    font-weight: 900;
    color: #FFFFFF;
    line-height: 0.92;
    letter-spacing: -0.6px;
    white-space: nowrap;
  }
  .m-right { text-align: right; }
  .brand-kicker {
    font-family: 'Noto Serif Display', 'Noto Serif', serif;
    font-size: 20.5px;
    font-weight: 900;
    color: #FDE68A;
    letter-spacing: 0.5px;
    line-height: 1.02;
  }
  .brand-meta {
    font-size: 10.2px;
    font-weight: 800;
    letter-spacing: 0.5px;
    color: #F1F5F9;
    margin-top: 2.5px;
  }

  .row1 {
    height: 266px;
    display: grid;
    grid-template-columns: 424px 300px 300px;
    border-bottom: 2px solid #081224;
    background: #FFFFFF;
    flex-shrink: 0;
  }
  .r1-card {
    display: flex;
    flex-direction: column;
    border-right: 1.5px solid #BFB59E;
    overflow: hidden;
  }
  .r1-card:last-child { border-right: none; }
  .r1-art {
    position: relative;
    height: 158px;
    width: 100%;
    overflow: hidden;
    border-bottom: 2px solid #081224;
    flex-shrink: 0;
  }
  .r1-art img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .r1-copy {
    flex: 1;
    padding: 5px 10px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 2.5px;
  }
  .kicker-row { display: flex; align-items: baseline; justify-content: space-between; gap: 4px; }
  .kicker { font-size: 9.7px; font-weight: 900; letter-spacing: 0.65px; line-height: 1; text-transform: uppercase; }
  .k-src { font-size: 9.2px; font-weight: 700; color: #475569; white-space: nowrap; }
  .r1-h-big {
    font-family: 'Noto Serif', serif;
    font-size: 20.0px;
    font-weight: 900;
    line-height: 1.3;
    color: #081224;
    letter-spacing: -0.35px;
    white-space: nowrap;
  }
  .r1-h {
    font-family: 'Noto Serif', serif;
    font-size: 17.0px;
    font-weight: 900;
    line-height: 1.09;
    color: #081224;
    letter-spacing: -0.25px;
  }
  .r1-deck { font-size: 12.1px; font-weight: 500; line-height: 1.2; color: #152236; }

  .cat-bar {
    position: absolute;
    top: 0;
    left: 0;
    height: 4px;
    width: 100%;
  }

  .row4 {
    height: 193px;
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    border-bottom: 1.5px solid #BFB59E;
    background: #FFFFFF;
    flex-shrink: 0;
  }
  .row4.last-row4 { border-bottom: 2px solid #081224; }
  .c4 {
    display: flex;
    flex-direction: column;
    border-right: 1px solid #C8BFA8;
    overflow: hidden;
  }
  .c4:last-child { border-right: none; }
  .c4-art {
    position: relative;
    height: 100px;
    width: 100%;
    overflow: hidden;
    border-bottom: 1.5px solid #081224;
    flex-shrink: 0;
  }
  .c4-art img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .c4-copy {
    flex: 1;
    padding: 4px 8px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 2.5px;
  }
  .c4-kicker { font-size: 9.0px; font-weight: 900; letter-spacing: 0.4px; line-height: 1; }
  .c4-h {
    font-family: 'Noto Serif', serif;
    font-size: 15.8px;
    font-weight: 900;
    line-height: 1.07;
    color: #081224;
    letter-spacing: -0.3px;
  }
  .c4-deck { font-size: 11.4px; font-weight: 500; line-height: 1.15; color: #152236; }

  .wire-grid {
    height: 282px;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    background: #F7F3E9;
    flex-shrink: 0;
  }
  .wire-col {
    display: flex;
    flex-direction: column;
    border-right: 1px solid #BFB59E;
    overflow: hidden;
  }
  .wire-col:last-child { border-right: none; }
  .wire-hdr {
    height: 22px;
    display: flex;
    align-items: center;
    padding: 0 9px;
    color: #FFFFFF;
    font-size: 10.4px;
    font-weight: 900;
    letter-spacing: 0.75px;
    flex-shrink: 0;
  }
  .wire-list { flex: 1; display: grid; grid-template-rows: repeat(6, 1fr); }
  .w-item {
    padding: 2px 9px;
    border-bottom: 1px solid #DFD7C4;
    border-left: 3.5px solid transparent;
    display: flex;
    align-items: center;
    overflow: hidden;
    background: #FFFFFF;
  }
  .w-item:nth-child(even) { background: #FAF7EF; }
  .w-item:last-child { border-bottom: none; }
  .w-text {
    font-family: 'Noto Sans', sans-serif;
    font-size: 12.1px;
    font-weight: 500;
    line-height: 1.22;
    color: #0F1E36;
  }
  .w-pre {
    font-size: 10.5px;
    font-weight: 900;
    letter-spacing: 0.2px;
    margin-right: 4px;
  }
  .w-src {
    font-size: 10.0px;
    font-weight: 700;
    color: #475569;
    white-space: nowrap;
  }

  .footer {
    height: 24px;
    background: #081224;
    color: #E2E8F0;
    padding: 0 13px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-family: 'Noto Mono', 'DejaVu Sans Mono', monospace;
    font-size: 9.6px;
    font-weight: 700;
    flex-shrink: 0;
  }
  .footer .gold { color: #FDE68A; }
</style>
</head>
<body>
<div class="page">
  <header class="masthead">
    <div class="m-left">
      <span class="sat-pill">SATURDAY</span>
      <span class="date-main">5 DECEMBER 2026</span>
    </div>
    <div class="m-right">
      <div class="brand-kicker">THE WORLD IN ONE DAY</div>
      <div class="brand-meta">29 VERIFIED STORIES · 11 ILLUSTRATED LEADS · ALL 6 CONTINENTS + SPACE</div>
    </div>
  </header>

  <section class="row1">
    ${row1Heroes.map((h) => `
      <article class="r1-card">
        <div class="r1-art">
          <img src="${h.img}" style="object-position:${h.pos}" alt=""/>
          <span class="cat-bar" style="background:${h.color}"></span>
        </div>
        <div class="r1-copy">
          <div class="kicker-row">
            <span class="kicker" style="color:${h.color}">${h.kicker}</span>
            <span class="k-src">${h.src}</span>
          </div>
          <h2 class="${h.big ? 'r1-h-big' : 'r1-h'}">${h.head}</h2>
          <p class="r1-deck">${h.deck}</p>
        </div>
      </article>
    `).join('')}
  </section>

  <section class="row4">
    ${row2Leads.map((h) => `
      <article class="c4">
        <div class="c4-art">
          <img src="${h.img}" style="object-position:${h.pos}" alt=""/>
          <span class="cat-bar" style="background:${h.color}"></span>
        </div>
        <div class="c4-copy">
          <div class="kicker-row">
            <span class="c4-kicker" style="color:${h.color}">${h.kicker}</span>
            <span class="k-src">${h.src}</span>
          </div>
          <h2 class="c4-h">${h.head}</h2>
          <p class="c4-deck">${h.deck}</p>
        </div>
      </article>
    `).join('')}
  </section>

  <section class="row4 last-row4">
    ${row3Leads.map((h) => `
      <article class="c4">
        <div class="c4-art">
          <img src="${h.img}" style="object-position:${h.pos}" alt=""/>
          <span class="cat-bar" style="background:${h.color}"></span>
        </div>
        <div class="c4-copy">
          <div class="kicker-row">
            <span class="c4-kicker" style="color:${h.color}">${h.kicker}</span>
            <span class="k-src">${h.src}</span>
          </div>
          <h2 class="c4-h">${h.head}</h2>
          <p class="c4-deck">${h.deck}</p>
        </div>
      </article>
    `).join('')}
  </section>

  <section class="wire-grid">
    ${wireCols.map((col) => `
      <div class="wire-col">
        <div class="wire-hdr" style="background:${col.grad}">${col.title}</div>
        <div class="wire-list">
          ${col.items.map((it) => `
            <div class="w-item" style="border-left-color:${it.color}">
              <div class="w-text"><span class="w-pre" style="color:${it.color}">${it.tag} ·</span>${it.text} <span class="w-src">(${it.src})</span></div>
            </div>
          `).join('')}
        </div>
      </div>
    `).join('')}
  </section>

  <footer class="footer">
    <span><span class="gold">SAT 5 DEC 2026</span> · COMPLETE 24-HOUR EDITION · 29 VERIFIED STORIES · 11 ILLUSTRATED LEADS + 18 DISPATCHES</span>
    <span>ALL 6 CONTINENTS + SPACE</span>
  </footer>
</div>
<script>
(() => {
  const issues = [];
  for (const el of document.querySelectorAll('.r1-card, .r1-copy, .r1-h-big, .c4, .c4-copy, .w-item, .masthead, .footer')) {
    if (el.scrollWidth > el.clientWidth + 1) issues.push('W:' + el.innerText.replace(/\\s+/g,' ').slice(0,42) + '(' + el.scrollWidth + '>' + el.clientWidth + ')');
    if (el.scrollHeight > el.clientHeight + 1) issues.push('H:' + el.innerText.replace(/\\s+/g,' ').slice(0,42) + '(' + el.scrollHeight + '>' + el.clientHeight + ')');
  }
  const fRect = document.querySelector('.footer').getBoundingClientRect();
  if (Math.round(fRect.bottom) > 1024) issues.push('FOOTER_CLIP:' + fRect.bottom.toFixed(1));
  document.body.dataset.overflow = issues.length ? issues.join(' | ') : 'CLEAN';
})();
</script>
</body>
</html>`;

mkdirSync(TMP_DIR, { recursive: true });
writeFileSync(TMP_HTML, html, 'utf8');
const flags = ['--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--window-size=1024,1024', '--hide-scrollbars'];

const dom = execFileSync('chromium', [...flags, '--dump-dom', `file://${TMP_HTML}`], { encoding: 'utf8', maxBuffer: 30 * 1024 * 1024 });
const mo = dom.match(/data-overflow="([^"]*)"/);
console.log('OVERFLOW_AUDIT:', mo ? mo[1] : 'UNKNOWN');
if (mo && mo[1] !== 'CLEAN') {
  throw new Error(`Layout audit failed: ${mo[1]}`);
}

execFileSync('chromium', [...flags, `--screenshot=${OUT_PNG}`, `file://${TMP_HTML}`], { stdio: 'pipe' });
const sizeBytes = statSync(OUT_PNG).size;
if (sizeBytes === 0 || sizeBytes > 1_048_576) {
  throw new Error(`Invalid output byte size: ${sizeBytes}`);
}
console.log(`FINAL ${OUT_PNG}: ${sizeBytes} bytes`);
