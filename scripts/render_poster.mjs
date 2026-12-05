#!/usr/bin/env node
// Reproducible broadsheet compositor for Saturday, 5 December 2026 (`news-image-20261205`).
// Composes 5 bespoke zero-text editorial illustrations, 1 BLS-verified financial graphic,
// and 20 balanced 2-line regional wire briefs into a crisp 1024x1024 lossless PNG.

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ART_DIR = process.env.ART_DIR || resolve(REPO_ROOT, 'assets');
const OUT_PNG = process.env.OUT_PNG || resolve(REPO_ROOT, 'entry.png');
const TMP_HTML = '/tmp/news20261205/final_poster.html';
const TMP_RAW_PNG = '/tmp/news20261205/final_raw.png';
const TMP_THUMB = '/tmp/news20261205/final_300.png';

function loadIllustrationUri(filename) {
  const fullPath = resolve(ART_DIR, filename);
  if (!existsSync(fullPath)) {
    throw new Error(`Missing illustration asset: ${fullPath}`);
  }
  const bytes = readFileSync(fullPath);
  return `data:image/jpeg;base64,${bytes.toString('base64')}`;
}

const artHormuz = loadIllustrationUri('art_hormuz_1796431608033.jpg');
const artKyiv = loadIllustrationUri('art_kyiv_v2_1796432038313.jpg');
const artOrbit = loadIllustrationUri('art_china_orbit_1796431645213.jpg');
const artGambia = loadIllustrationUri('art_gambia_1796431607828.jpg');
const artVolcano = loadIllustrationUri('art_volcano_final_1796431638241.jpg');

// BLS-verified US Nonfarm Payrolls (Sep +3K, Oct +144K revised, Nov -6K, 4.0% unemployment)
// paired with global tech market drop on OpenAI ~$50B annualized run-rate stall.
const svgMarkets = `
<svg viewBox="0 0 324 146" width="324" height="146" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="mBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0D1B30"/>
      <stop offset="55%" stop-color="#142947"/>
      <stop offset="100%" stop-color="#1C375E"/>
    </linearGradient>
    <linearGradient id="mArea" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#EF4444" stop-opacity="0.48"/>
      <stop offset="100%" stop-color="#EF4444" stop-opacity="0.02"/>
    </linearGradient>
  </defs>
  <rect width="324" height="146" fill="url(#mBg)"/>
  <line x1="118" y1="38" x2="314" y2="38" stroke="#CBD5E1" stroke-opacity="0.16" stroke-width="1"/>
  <line x1="118" y1="68" x2="314" y2="68" stroke="#CBD5E1" stroke-opacity="0.16" stroke-width="1"/>
  <line x1="118" y1="98" x2="314" y2="98" stroke="#CBD5E1" stroke-opacity="0.22" stroke-width="1"/>
  <line x1="118" y1="128" x2="314" y2="128" stroke="#CBD5E1" stroke-opacity="0.22" stroke-width="1"/>

  <rect x="8" y="32" width="102" height="104" rx="4" fill="#091323" stroke="#2D4A73" stroke-width="1"/>
  <text x="59" y="48" text-anchor="middle" fill="#93C5FD" font-family="'Noto Sans', sans-serif" font-size="9.2" font-weight="900" letter-spacing="0.5">US PAYROLLS</text>
  <line x1="16" y1="103" x2="102" y2="103" stroke="#64748B" stroke-width="1.2"/>
  <rect x="22" y="99" width="17" height="4" rx="1" fill="#60A5FA"/>
  <text x="30.5" y="94" text-anchor="middle" fill="#94A3B8" font-family="'Noto Sans', sans-serif" font-size="8" font-weight="700">+3K</text>
  <text x="30.5" y="118" text-anchor="middle" fill="#94A3B8" font-family="'Noto Sans', sans-serif" font-size="8" font-weight="700">SEP</text>
  <rect x="50" y="64" width="17" height="39" rx="1" fill="#3B82F6"/>
  <text x="58.5" y="60" text-anchor="middle" fill="#BFDBFE" font-family="'Noto Sans', sans-serif" font-size="8" font-weight="700">+144K</text>
  <text x="58.5" y="118" text-anchor="middle" fill="#94A3B8" font-family="'Noto Sans', sans-serif" font-size="8" font-weight="700">OCT</text>
  <rect x="78" y="103" width="17" height="17" rx="1" fill="#EF4444"/>
  <text x="86.5" y="96" text-anchor="middle" fill="#FCA5A5" font-family="'Noto Sans', sans-serif" font-size="11" font-weight="900">-6K</text>
  <text x="86.5" y="131" text-anchor="middle" fill="#FCA5A5" font-family="'Noto Sans', sans-serif" font-size="8" font-weight="900">NOV</text>

  <path d="M122,44 L152,49 L180,56 L208,53 L238,75 L272,95 L308,118 L308,136 L122,136 Z" fill="url(#mArea)"/>
  <polyline points="122,44 152,49 180,56 208,53 238,75 272,95 308,118" fill="none" stroke="#F87171" stroke-width="3.2" stroke-linejoin="round"/>
  <circle cx="308" cy="118" r="4.5" fill="#EF4444" stroke="#FFFFFF" stroke-width="1.4"/>

  <rect x="8" y="8" width="122" height="17" rx="2" fill="#1D4ED8"/>
  <text x="14" y="20" fill="#FFFFFF" font-family="'Noto Sans', sans-serif" font-size="9" font-weight="900" letter-spacing="0.5">JOBS &amp; AI SELL-OFF</text>
  <rect x="138" y="8" width="178" height="17" rx="2" fill="#7F1D1D" stroke="#FCA5A5" stroke-width="0.9"/>
  <text x="227" y="20" text-anchor="middle" fill="#FEF2F2" font-family="'Noto Sans', sans-serif" font-size="8.8" font-weight="800">OPENAI ~$50B RUN-RATE STALL</text>

  <text x="122" y="80" fill="#FFFFFF" font-family="'Noto Sans Display', 'Noto Sans', sans-serif" font-size="22.5" font-weight="900" letter-spacing="-0.3">NASDAQ -2.4%</text>
  <text x="122" y="101" fill="#E2E8F0" font-family="'Noto Sans', sans-serif" font-size="11.2" font-weight="800">S&amp;P -1.5%  ·  NIKKEI -2.7%</text>
  <rect x="122" y="112" width="130" height="19" rx="3" fill="#0F172A" fill-opacity="0.88" stroke="#60A5FA" stroke-width="0.9"/>
  <text x="187" y="125" text-anchor="middle" fill="#BFDBFE" font-family="'Noto Sans', sans-serif" font-size="9.6" font-weight="800">US JOBLESS RATE: 4.0%</text>
</svg>`;

const heroes = [
  {
    color: '#B91C1C',
    tag: 'MIDDLE EAST · SECURITY',
    ribbon: 'STRAIT OF HORMUZ',
    ribbonPos: 'bottom-left',
    stat: 'DRONE RESCUE · 3 TANKERS',
    img: artHormuz,
    pos: 'center 52%',
    titleHtml: 'US F-16 Crashes Near Hormuz;<br>Drone Rescues Pilot',
    sub: 'Uncrewed naval boat recovers pilot safely; cause probed. IRGC says 3 tankers hit mines.'
  },
  {
    color: '#163A5F',
    tag: 'GLOBAL ECONOMY · MARKETS',
    svg: svgMarkets,
    titleHtml: 'US Payrolls Fall 6,000;<br>AI Stall Sinks Tech',
    sub: 'Nov jobs miss forecasts (4.0% jobless); OpenAI ~$50B run-rate stall drags global tech.'
  },
  {
    color: '#1D4ED8',
    tag: 'EUROPE · UKRAINE-RUSSIA',
    ribbon: 'KYIV & PARIS',
    ribbonPos: 'top-right',
    stat: '2 KILLED · 40-NATION PACT',
    img: artKyiv,
    pos: 'center 42%',
    titleHtml: 'Ballistic Strike Hits Kyiv;<br>40 Nations Curb Fleet',
    sub: 'Overnight strike kills 2, hurts 12 in Kyiv; UK-France Paris summit targets shadow fleet.'
  },
  {
    color: '#6D28D9',
    tag: 'ASIA · SPACE & DEFENSE',
    ribbon: 'LOW EARTH ORBIT',
    ribbonPos: 'bottom-left',
    stat: 'PENTAGON CONFIRMED',
    img: artOrbit,
    pos: 'center 30%',
    titleHtml: 'China Tested Orbital<br>Missile Interceptor',
    sub: 'Pentagon confirms China fired a kinetic projectile from a satellite at a ballistic missile.'
  },
  {
    color: '#15803D',
    tag: 'AFRICA · ELECTIONS',
    ribbon: 'BANJUL · POLLING DAY',
    ribbonPos: 'top-left',
    stat: 'BARROW 3RD-TERM BID',
    img: artGambia,
    pos: 'center 76%',
    titleHtml: 'The Gambia Votes in<br>High-Stakes Election',
    sub: 'Voters cast ballots Saturday under Commonwealth & UN monitors as Barrow seeks 3rd term.'
  },
  {
    color: '#C2410C',
    tag: 'PACIFIC · DISASTERS',
    ribbon: 'KAMCHATKA · 10 KM ASH',
    ribbonPos: 'top-left',
    stat: 'RED AVIATION ALERT',
    img: artVolcano,
    pos: 'center 42%',
    titleHtml: 'Kamchatka Volcano Blasts<br>10 km Ash Plume',
    sub: 'Shiveluch eruption sends ash 32,800 ft high, triggering red flight alert over North Pacific.'
  }
];

const wireCols = [
  {
    title: 'EUROPE & MIDDLE EAST',
    color: '#991B1B',
    bg: '#FDF7F7',
    items: [
      { loc: 'GAZA', head: 'US Plans ~500-Troop Force', body: 'Stabilization troops slated in 30–60 days as winter rains flood displaced tents.' },
      { loc: 'RIYADH', head: 'Houthi Missile Intercepted', body: 'Saudi-led coalition downs missile over capital; falling shrapnel injures 4.' },
      { loc: 'SAROV', head: 'Nuclear Center Blast Kills 5', body: 'Non-nuclear powder blast hits Russian VNIIEF site; no leak, IAEA alerted.' },
      { loc: 'SPAIN', head: 'Barcelona Blaze Kills 4', body: 'Pre-dawn ground-floor flat fire in Sant Boi de Llobregat injures 13.' },
      { loc: 'UK·FR', head: 'Allies Slam Fake "Wiretap"', body: 'London and Paris reject fabricated Kremlin audio ahead of Ukraine talks.' }
    ]
  },
  {
    title: 'THE AMERICAS',
    color: '#163A5F',
    bg: '#F4F7FB',
    items: [
      { loc: 'ARIZONA', head: 'TSMC $100B Chip Expansion', body: 'Phase 5 Phoenix groundbreaking unites CEO C.C. Wei, Trump & Big Tech chiefs.' },
      { loc: 'US LAW', head: 'Bolton Gets 6 Months Prison', body: 'Ex-adviser fined $2.25M under Espionage Act; surrenders Feb 8, 2027.' },
      { loc: 'URUGUAY', head: 'Mercosur Trade Clash', body: 'Brazil’s Lula warns Argentina’s Milei over solo trade deals at 69th summit.' },
      { loc: 'MEXICO', head: 'Cartel Sweep Arrests 4 Mayors', body: '"Operation Swarm" detains 4 sitting mayors & 9 officials over extortion.' },
      { loc: 'CUBA', head: 'Planes Drop Havana Leaflets', body: 'Two small aircraft breach airspace demanding free vote; jets scramble.' }
    ]
  },
  {
    title: 'ASIA-PACIFIC',
    color: '#B45309',
    bg: '#FDF9F2',
    items: [
      { loc: 'PAPUA', head: 'Indonesia Riot Toll Hits 62+', body: 'Unrest in Jayapura and Paniai leaves 69 injured and thousands displaced.' },
      { loc: 'SEOUL', head: 'Yoon Term Cut to 23 Years', body: 'High Court trims ex-president’s 30-yr sentence over 2024 drone case.' },
      { loc: 'INDIA', head: 'RBI Surprises With +50 bps', body: 'Reserve Bank lifts repo rate to 6.00%, surprising markets & borrowers.' },
      { loc: 'INDIA', head: 'Jharkhand Crash Kills 10', body: 'Tanker slams auto-rickshaw in eastern India; 4 children among dead.' },
      { loc: 'JAPAN', head: 'US Sets Okinawa Curfew', body: 'Midnight–5 AM off-base drinking ban set after killing of local woman.' }
    ]
  },
  {
    title: 'AFRICA · GLOBAL · SPACE',
    color: '#0F766E',
    bg: '#F2FAF9',
    items: [
      { loc: 'ATLANTIC', head: '100+ Migrants Feared Dead', body: 'IOM cites thirst & hunger aboard boat from Senegal off Mauritania.' },
      { loc: 'AFRICA', head: 'UN Red Famine Alert (>19M)', body: 'Sudan, S. Sudan & Somalia at brink; UN slams Nyala NGO drone strike.' },
      { loc: 'DAVOS', head: 'Lagarde Tapped for WEF', body: 'Outgoing ECB chief Christine Lagarde positioned to chair global forum.' },
      { loc: 'SPACE', head: 'Falcon 9 Lifts 5 Radar Sats', body: 'SpaceX launches Canada & Finland SAR payloads on 15th booster flight.' },
      { loc: 'SPORT', head: 'F1 Finale Quali; Tokyo Judo', body: 'Yas Marina hosts F1 finale qualifying; Tokyo Judo Grand Slam opens.' }
    ]
  }
];

function ribbonPosition(pos) {
  if (pos === 'bottom-left') return 'bottom: 6px; left: 7px;';
  if (pos === 'top-right') return 'top: 7px; right: 7px;';
  return 'top: 7px; left: 7px;';
}

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1024px;
    height: 1024px;
    overflow: hidden;
    background: #F4EFE6;
    color: #0F172A;
    font-family: 'Noto Sans', sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  .page {
    width: 1024px;
    height: 1024px;
    display: flex;
    flex-direction: column;
    background: #F4EFE6;
  }
  .masthead {
    height: 84px;
    background: #0E1B2E;
    color: #FFFFFF;
    border-bottom: 3.5px solid #B91C1C;
    padding: 7px 14px 6px 14px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
  }
  .mast-left {
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 3px;
  }
  .date-row {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .date-hero {
    font-family: 'Noto Serif Display', 'Noto Serif', serif;
    font-size: 40px;
    font-weight: 900;
    line-height: 0.94;
    letter-spacing: 0.2px;
    color: #FFFFFF;
  }
  .day-pill {
    background: #B91C1C;
    color: #FFFFFF;
    font-size: 12px;
    font-weight: 900;
    letter-spacing: 1.2px;
    padding: 4px 9px;
    border-radius: 3px;
    box-shadow: inset 0 0 0 1px rgba(255,255,255,0.22);
  }
  .brand-sub {
    font-size: 11.2px;
    font-weight: 800;
    letter-spacing: 1.55px;
    color: #FDE68A;
    text-transform: uppercase;
  }
  .kpi-strip {
    display: grid;
    grid-template-columns: repeat(2, auto);
    gap: 5px 7px;
  }
  .kpi {
    background: #172B47;
    border: 1px solid #334E73;
    border-radius: 3px;
    padding: 4px 9px;
    font-size: 11.5px;
    font-weight: 800;
    color: #E2E8F0;
    white-space: nowrap;
  }
  .kpi .down { color: #FCA5A5; }
  .kpi .gold { color: #FDE68A; }

  .main {
    flex: 1;
    padding: 7px 9px 6px 9px;
    display: flex;
    flex-direction: column;
    gap: 7px;
  }

  .hero-grid {
    height: 506px;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    grid-template-rows: repeat(2, 1fr);
    gap: 8px;
  }
  .hero-card {
    background: #FFFFFF;
    border: 1px solid #D4CBB8;
    border-radius: 4px;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.06);
  }
  .hero-art {
    position: relative;
    height: 146px;
    width: 100%;
    overflow: hidden;
    flex-shrink: 0;
    border-bottom: 2px solid #0E1B2E;
    background: #0E1B2E;
  }
  .hero-art img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
  .hero-art svg {
    display: block;
    width: 100%;
    height: 146px;
  }
  .art-scrim {
    position: absolute;
    inset: 0;
    background: linear-gradient(180deg, rgba(14,27,46,0.22) 0%, rgba(14,27,46,0) 28%, rgba(14,27,46,0) 68%, rgba(14,27,46,0.52) 100%);
    pointer-events: none;
  }
  .art-ribbon {
    position: absolute;
    padding: 2.5px 7px;
    border-radius: 2px;
    color: #FFFFFF;
    font-size: 9px;
    font-weight: 900;
    letter-spacing: 0.55px;
    box-shadow: 0 1px 3px rgba(0,0,0,0.4);
  }
  .art-stat {
    position: absolute;
    bottom: 6px;
    right: 7px;
    padding: 2px 6.5px;
    border-radius: 2px;
    background: rgba(14, 27, 46, 0.90);
    border: 1px solid rgba(254, 240, 138, 0.65);
    color: #FEF08A;
    font-size: 8.6px;
    font-weight: 800;
    letter-spacing: 0.3px;
  }
  .hero-copy {
    flex: 1;
    padding: 6px 10px 6px 10px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .hero-tag {
    font-size: 9px;
    font-weight: 900;
    letter-spacing: 0.75px;
    text-transform: uppercase;
    margin-bottom: 2px;
  }
  .hero-h {
    font-family: 'Noto Serif', serif;
    font-size: 17.6px;
    font-weight: 900;
    line-height: 1.12;
    color: #0F172A;
    letter-spacing: -0.2px;
  }
  .hero-sub {
    font-size: 11.4px;
    font-weight: 500;
    line-height: 1.22;
    color: #334155;
  }

  .wire-grid {
    height: 390px;
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 8px;
  }
  .wire-col {
    border: 1px solid #D4CBB8;
    border-radius: 4px;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    background: #FFFFFF;
  }
  .wire-hdr {
    height: 24px;
    display: flex;
    align-items: center;
    padding: 0 8px;
    color: #FFFFFF;
    font-size: 10.8px;
    font-weight: 900;
    letter-spacing: 0.85px;
    flex-shrink: 0;
  }
  .wire-list {
    flex: 1;
    display: grid;
    grid-template-rows: repeat(5, 1fr);
  }
  .wire-item {
    padding: 5px 8px 5px 8px;
    border-bottom: 1px solid #E5DEC9;
    display: flex;
    flex-direction: column;
    justify-content: center;
    overflow: hidden;
  }
  .wire-item:last-child { border-bottom: none; }
  .wire-top {
    display: flex;
    align-items: center;
    gap: 5px;
    margin-bottom: 3px;
  }
  .wire-loc {
    font-size: 8.8px;
    font-weight: 900;
    letter-spacing: 0.35px;
    padding: 1.5px 4.5px;
    border-radius: 2px;
    color: #FFFFFF;
    flex-shrink: 0;
    text-transform: uppercase;
  }
  .wire-head {
    font-family: 'Liberation Sans Narrow', 'Noto Sans', sans-serif;
    font-size: 14px;
    font-weight: 800;
    line-height: 1.08;
    color: #0F172A;
    white-space: nowrap;
  }
  .wire-body {
    font-size: 11.4px;
    font-weight: 500;
    line-height: 1.24;
    color: #273447;
  }

  .footer {
    height: 24px;
    background: #0E1B2E;
    color: #E2E8F0;
    padding: 0 12px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-family: 'Noto Mono', 'DejaVu Sans Mono', monospace;
    font-size: 9.8px;
    font-weight: 700;
    flex-shrink: 0;
  }
  .footer .down { color: #FCA5A5; }
  .footer .up { color: #86EFAC; }
  .footer .gold { color: #FDE68A; }
</style>
</head>
<body>
<div class="page">
  <header class="masthead">
    <div class="mast-left">
      <div class="date-row">
        <span class="date-hero">5 DECEMBER 2026</span>
        <span class="day-pill">SATURDAY</span>
      </div>
      <div class="brand-sub">THE WORLD TODAY · GLOBAL EDITION · ALL TIME ZONES</div>
    </div>
    <div class="kpi-strip">
      <div class="kpi">US JOBS <span class="down">-6,000</span></div>
      <div class="kpi">NASDAQ <span class="down">-2.4%</span></div>
      <div class="kpi">BRENT <span class="gold">$91.63</span></div>
      <div class="kpi">GOLD <span class="gold">$3,648</span></div>
    </div>
  </header>

  <div class="main">
    <section class="hero-grid">
      ${heroes.map(h => `
        <article class="hero-card" style="border-top: 3px solid ${h.color}">
          <div class="hero-art">
            ${h.svg ? h.svg : `
              <img src="${h.img}" style="object-position:${h.pos}" alt="" />
              <div class="art-scrim"></div>
              <span class="art-ribbon" style="background:${h.color};${ribbonPosition(h.ribbonPos)}">${h.ribbon}</span>
              <span class="art-stat">${h.stat}</span>
            `}
          </div>
          <div class="hero-copy">
            <div>
              <div class="hero-tag" style="color:${h.color}">${h.tag}</div>
              <h2 class="hero-h">${h.titleHtml}</h2>
            </div>
            <p class="hero-sub">${h.sub}</p>
          </div>
        </article>
      `).join('')}
    </section>

    <section class="wire-grid">
      ${wireCols.map(col => `
        <div class="wire-col" style="background:${col.bg}">
          <div class="wire-hdr" style="background:${col.color}">${col.title}</div>
          <div class="wire-list">
            ${col.items.map(it => `
              <div class="wire-item">
                <div class="wire-top">
                  <span class="wire-loc" style="background:${col.color}">${it.loc}</span>
                  <span class="wire-head">${it.head}</span>
                </div>
                <div class="wire-body">${it.body}</div>
              </div>
            `).join('')}
          </div>
        </div>
      `).join('')}
    </section>
  </div>

  <footer class="footer">
    <span><span class="gold">MARKETS</span> S&amp;P 7,297 <span class="down">(-1.5%)</span> · NASDAQ 24,187 <span class="down">(-2.4%)</span> · DOW 50,761 <span class="down">(-0.8%)</span> · NIKKEI 59,945 <span class="down">(-2.7%)</span> · FTSE 10,997 <span class="up">(+0.6%)</span></span>
    <span>BTC <span class="down">~$50K</span> · RBI <span class="gold">6.00%</span></span>
  </footer>
</div>
<script>
(() => {
  const issues = [];
  for (const el of document.querySelectorAll('.hero-card, .hero-copy, .wire-item, .wire-top, .masthead, .footer')) {
    if (el.scrollWidth > el.clientWidth + 1) issues.push('W:' + el.innerText.replace(/\\s+/g,' ').slice(0,48));
    if (el.scrollHeight > el.clientHeight + 1) issues.push('H:' + el.innerText.replace(/\\s+/g,' ').slice(0,48));
  }
  const overTwo = [];
  for (const b of document.querySelectorAll('.wire-body')) {
    const lh = parseFloat(getComputedStyle(b).lineHeight);
    const lines = Math.round(b.getBoundingClientRect().height / lh);
    if (lines > 2) overTwo.push(b.innerText.slice(0, 36) + '(' + lines + 'L)');
  }
  document.body.dataset.overflow = issues.length ? issues.join(' | ') : 'CLEAN';
  document.body.dataset.lines = overTwo.length ? overTwo.join(' | ') : 'ALL_2_LINES';
})();
</script>
</body>
</html>`;

writeFileSync(TMP_HTML, html, 'utf8');
const flags = ['--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--window-size=1024,1024', '--hide-scrollbars'];

const dom = execFileSync('chromium', [...flags, '--dump-dom', `file://${TMP_HTML}`], { encoding: 'utf8', maxBuffer: 25 * 1024 * 1024 });
const mo = dom.match(/data-overflow="([^"]*)"/);
const ml = dom.match(/data-lines="([^"]*)"/);
console.log('OVERFLOW_AUDIT:', mo ? mo[1] : 'UNKNOWN');
console.log('LINE_BALANCE:', ml ? ml[1] : 'UNKNOWN');
if ((mo && mo[1] !== 'CLEAN') || (ml && ml[1] !== 'ALL_2_LINES')) {
  throw new Error('Layout audit failed');
}

execFileSync('chromium', [...flags, `--screenshot=${TMP_RAW_PNG}`, `file://${TMP_HTML}`], { stdio: 'pipe' });

execFileSync('python3', ['-c', `
import os
from PIL import Image
im = Image.open(${JSON.stringify(TMP_RAW_PNG)}).convert('RGB')
assert im.size == (1024, 1024), f'Bad size: {im.size}'
im.save(${JSON.stringify(OUT_PNG)}, format='PNG', optimize=True, compress_level=9)
im.resize((300, 300), Image.Resampling.LANCZOS).save(${JSON.stringify(TMP_THUMB)}, optimize=True)
sz = os.path.getsize(${JSON.stringify(OUT_PNG)})
assert sz <= 1048576, f'Exceeds 1 MiB: {sz}'
print('FINAL entry.png:', im.size, im.mode, sz, 'bytes')
`], { stdio: 'inherit' });
