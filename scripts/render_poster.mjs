#!/usr/bin/env node
// Reproducible panoramic atlas broadsheet compositor for Saturday, 5 December 2026 (`news-image-20261205`).
// Projects 27 declustered numbered pins across all 6 inhabited continents on a Natural Earth 110m map,
// paired with 6 bespoke zero-text editorial lead illustrations and 21 single-focus regional wire dispatches.

import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ART_DIR = resolve(REPO_ROOT, process.argv[2] || 'assets');
const GEOJSON_PATH = resolve(REPO_ROOT, process.argv[3] || 'assets/ne_110m_land.geojson');
const OUT_PNG = resolve(REPO_ROOT, process.argv[4] || 'entry.png');
const TMP_DIR = '/tmp/news20261205';
const TMP_HTML = resolve(TMP_DIR, 'final_r2_poster.html');

function loadIllustrationUri(filename) {
  const fullPath = resolve(ART_DIR, filename);
  if (!existsSync(fullPath)) {
    throw new Error(`Missing illustration asset: ${fullPath}`);
  }
  const bytes = readFileSync(fullPath);
  return `data:image/jpeg;base64,${bytes.toString('base64')}`;
}

const ART = {
  gambia: loadIllustrationUri('art_r2_gambia.jpg'),
  kyiv: loadIllustrationUri('art_r2_kyiv_kaniv.jpg'),
  rekodiq: loadIllustrationUri('art_r2_rekodiq.jpg'),
  forthood: loadIllustrationUri('art_r2_forthood.jpg'),
  doha: loadIllustrationUri('art_r2_doha.jpg'),
  f1: loadIllustrationUri('art_r2_f1.jpg'),
};

const RC = {
  europe: '#1D4ED8',
  mideast: '#B91C1C',
  africa: '#15803D',
  americas: '#6D28D9',
  asia: '#C2410C',
  oceania: '#0F766E',
};

const PINS = [
  { id: 1, lon: -16.6, lat: 13.5, color: RC.africa, lead: true },
  { id: 2, lon: 31.4, lat: 49.8, color: RC.europe, lead: true },
  { id: 3, lon: 62.0, lat: 29.1, color: RC.asia, lead: true },
  { id: 4, lon: -97.8, lat: 31.1, color: RC.americas, lead: true },
  { id: 5, lon: 51.5, lat: 25.3, color: RC.mideast, lead: true },
  { id: 6, lon: 54.6, lat: 24.5, color: RC.mideast, lead: true },
  { id: 7, lon: 11.5, lat: 51.0, color: RC.europe },
  { id: 8, lon: 2.35, lat: 48.85, color: RC.europe },
  { id: 9, lon: -3.7, lat: 40.4, color: RC.europe },
  { id: 10, lon: -0.1, lat: 51.5, color: RC.europe },
  { id: 11, lon: 42.1, lat: 16.7, color: RC.mideast },
  { id: 12, lon: 56.6, lat: 25.1, color: RC.mideast },
  { id: 13, lon: 34.4, lat: 31.4, color: RC.mideast },
  { id: 14, lon: -96.8, lat: 32.8, color: RC.americas },
  { id: 15, lon: -120.6, lat: 34.7, color: RC.americas },
  { id: 16, lon: -47.9, lat: -15.8, color: RC.americas },
  { id: 17, lon: -74.1, lat: 4.7, color: RC.americas },
  { id: 18, lon: -64.2, lat: -31.4, color: RC.americas },
  { id: 19, lon: 32.5, lat: 15.6, color: RC.africa },
  { id: 20, lon: 18.4, lat: -33.9, color: RC.africa },
  { id: 21, lon: 77.2, lat: 28.6, color: RC.asia },
  { id: 22, lon: 116.4, lat: 39.9, color: RC.asia },
  { id: 23, lon: 139.7, lat: 35.7, color: RC.asia },
  { id: 24, lon: 138.9, lat: -4.1, color: RC.asia },
  { id: 25, lon: 145.0, lat: -37.8, color: RC.oceania },
  { id: 26, lon: 178.4, lat: -18.1, color: RC.oceania },
  { id: 27, lon: 176.9, lat: -39.5, color: RC.oceania },
];

function buildPanoramaMapSvg(W, H) {
  if (!existsSync(GEOJSON_PATH)) {
    throw new Error(`Missing Natural Earth land GeoJSON: ${GEOJSON_PATH}`);
  }
  const geo = JSON.parse(readFileSync(GEOJSON_PATH, 'utf8'));
  const proj = (lon, lat) => {
    const rad = (lat * Math.PI) / 180;
    const kx = 0.86 + 0.14 * Math.cos(rad);
    const x = W * 0.50 + (lon / 180) * (W * 0.48) * kx;
    const y = 5 + ((75 - lat) / 131) * (H - 27);
    return [x, y];
  };
  const ringToPath = (ring) => {
    if (Math.max(...ring.map((p) => p[1])) < -57) return '';
    const pts = ring.map(([lon, lat]) => proj(lon, Math.max(-56, Math.min(75, lat))).map((v) => v.toFixed(1)).join(','));
    return `M${pts[0]}L${pts.slice(1).join('L')}Z`;
  };
  const landParts = [];
  for (const f of geo.features) {
    const g = f.geometry;
    if (!g) continue;
    const polys = g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [];
    for (const poly of polys) {
      for (const ring of poly) {
        const d = ringToPath(ring);
        if (d) landParts.push(d);
      }
    }
  }

  const nodes = PINS.map((p) => {
    const [ax, ay] = proj(p.lon, p.lat);
    return { ...p, ax, ay, x: ax, y: ay, r: p.lead ? 9.2 : 7.3 };
  });
  for (let iter = 0; iter < 340; iter++) {
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j];
        let dx = b.x - a.x, dy = b.y - a.y, dist = Math.hypot(dx, dy);
        const minDist = a.r + b.r + 3.0;
        if (dist < 0.01) { dx = (i % 2 ? 0.5 : -0.5); dy = (j % 2 ? 0.5 : -0.5); dist = Math.hypot(dx, dy); }
        if (dist < minDist) {
          const push = (minDist - dist) * 0.54;
          a.x -= (dx / dist) * push; a.y -= (dy / dist) * push;
          b.x += (dx / dist) * push; b.y += (dy / dist) * push;
        }
      }
    }
    for (const n of nodes) {
      n.x += (n.ax - n.x) * 0.04;
      n.y += (n.ay - n.y) * 0.04;
      n.x = Math.max(n.r + 4, Math.min(W - n.r - 4, n.x));
      n.y = Math.max(n.r + 3, Math.min(H - 25 - n.r, n.y));
    }
  }
  for (let iter = 0; iter < 160; iter++) {
    let moved = false;
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j];
        const dx = b.x - a.x, dy = b.y - a.y, dist = Math.hypot(dx, dy) || 0.01;
        const minDist = a.r + b.r + 2.4;
        if (dist < minDist) {
          const push = (minDist - dist) * 0.52;
          a.x -= (dx / dist) * push; a.y -= (dy / dist) * push;
          b.x += (dx / dist) * push; b.y += (dy / dist) * push;
          moved = true;
        }
      }
    }
    for (const n of nodes) {
      n.x = Math.max(n.r + 4, Math.min(W - n.r - 4, n.x));
      n.y = Math.max(n.r + 3, Math.min(H - 25 - n.r, n.y));
    }
    if (!moved) break;
  }

  const graticule = [];
  for (const lat of [-30, 0, 30, 60]) {
    const pts = [];
    for (let lon = -180; lon <= 180; lon += 10) pts.push(proj(lon, lat).map((v) => v.toFixed(1)).join(','));
    graticule.push(`<polyline points="${pts.join(' ')}" fill="none" stroke="${lat === 0 ? '#9EBCD6' : '#C5D9EA'}" stroke-width="${lat === 0 ? 1 : 0.6}" stroke-dasharray="${lat === 0 ? '4,3' : '2,3'}"/>`);
  }
  for (const lon of [-120, -60, 0, 60, 120]) {
    const pts = [];
    for (let lat = -56; lat <= 75; lat += 10) pts.push(proj(lon, lat).map((v) => v.toFixed(1)).join(','));
    graticule.push(`<polyline points="${pts.join(' ')}" fill="none" stroke="#C5D9EA" stroke-width="0.6" stroke-dasharray="2,3"/>`);
  }

  const leaders = nodes.map((n) => {
    if (Math.hypot(n.x - n.ax, n.y - n.ay) < 3) return '';
    return `<line x1="${n.ax.toFixed(1)}" y1="${n.ay.toFixed(1)}" x2="${n.x.toFixed(1)}" y2="${n.y.toFixed(1)}" stroke="${n.color}" stroke-width="1.1" stroke-opacity="0.82"/><circle cx="${n.ax.toFixed(1)}" cy="${n.ay.toFixed(1)}" r="2.2" fill="${n.color}"/>`;
  }).join('');

  const pinSvg = nodes.map((n) => `
    <g transform="translate(${n.x.toFixed(1)},${n.y.toFixed(1)})">
      ${n.lead ? `<circle r="${(n.r + 2.5).toFixed(1)}" fill="${n.color}" opacity="0.24"/>` : ''}
      <circle r="${n.r.toFixed(1)}" fill="${n.color}" stroke="#FFFFFF" stroke-width="${n.lead ? 1.8 : 1.3}"/>
      <text y="${n.lead ? 3.4 : 2.8}" text-anchor="middle" fill="#FFFFFF" font-family="'Noto Sans', sans-serif" font-size="${n.lead ? 10.2 : 8.4}" font-weight="900">${n.id}</text>
    </g>
  `).join('');

  return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="seaBP" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#D4E5F4"/>
        <stop offset="55%" stop-color="#E4EFF9"/>
        <stop offset="100%" stop-color="#D4E4F2"/>
      </linearGradient>
    </defs>
    <rect width="${W}" height="${H}" fill="url(#seaBP)"/>
    ${graticule.join('')}
    <path d="${landParts.join(' ')}" fill="#DDD7C5" stroke="#8596A8" stroke-width="0.8" stroke-linejoin="round"/>
    ${leaders}
    ${pinSvg}
    <rect x="8" y="${H - 21}" width="${W - 16}" height="17.5" rx="3" fill="#0F1E36" fill-opacity="0.93"/>
    <g font-family="'Noto Sans', sans-serif" font-size="9.2" font-weight="800" fill="#F8FAFC">
      <circle cx="22" cy="${H - 12.2}" r="3.8" fill="${RC.europe}"/><text x="30" y="${H - 9.2}">EUROPE (5)</text>
      <circle cx="114" cy="${H - 12.2}" r="3.8" fill="${RC.mideast}"/><text x="122" y="${H - 9.2}">MIDDLE EAST (5)</text>
      <circle cx="232" cy="${H - 12.2}" r="3.8" fill="${RC.africa}"/><text x="240" y="${H - 9.2}">AFRICA (3)</text>
      <circle cx="320" cy="${H - 12.2}" r="3.8" fill="${RC.americas}"/><text x="328" y="${H - 9.2}">AMERICAS (6)</text>
      <circle cx="426" cy="${H - 12.2}" r="3.8" fill="${RC.asia}"/><text x="434" y="${H - 9.2}">ASIA (5)</text>
      <circle cx="504" cy="${H - 12.2}" r="3.8" fill="${RC.oceania}"/><text x="512" y="${H - 9.2}">OCEANIA (3)</text>
      <text x="${W - 16}" y="${H - 9.2}" text-anchor="end" fill="#FDE68A" font-size="8.8">27 SATURDAY STORIES · ALL 6 CONTINENTS · PINS #1–#27</text>
    </g>
  </svg>`;
}

const leads = [
  {
    id: 1, color: RC.africa, tag: 'THE GAMBIA · 5 DEC · POLLS',
    img: ART.gambia, pos: 'center 32%',
    head: '1.14M Gambians Vote With Glass Marbles',
    sub: 'President Adama Barrow seeks a 3rd term against 6 rivals under AU & ECOWAS monitors.'
  },
  {
    id: 2, color: RC.europe, tag: 'UKRAINE · 5 DEC · OVERNIGHT',
    img: ART.kyiv, pos: 'center 26%',
    head: 'Ballistic Strikes Hit Kyiv & Kaniv Dam',
    sub: 'Defenses down 123 drones & 25 cruise missiles; hits kill 4 and halt Kaniv HPP dam traffic.'
  },
  {
    id: 3, color: RC.asia, tag: 'PAKISTAN · 5 DEC · ONGOING',
    img: ART.rekodiq, pos: 'center 22%',
    head: 'Over 950 Rescued After Reko Diq Raid',
    sub: 'BLF attack kills 5, hurts 14; clearance continues for hostages incl. 2 Australians.'
  },
  {
    id: 4, color: RC.americas, tag: 'TEXAS, USA · 5 DEC · 19:00 UTC',
    img: ART.forthood, pos: 'center 15%',
    head: 'First US Military Execution Since 1961',
    sub: 'Final stay denied Saturday; Fort Hood shooter ex-Maj. Nidal Hasan faces firing squad at 1 p.m. CT.'
  },
  {
    id: 5, color: RC.mideast, tag: 'QATAR · 5 DEC · DOHA FORUM',
    img: ART.doha, pos: 'center 50%',
    head: 'Doha Forum: Gaza Rebuke, MI6 AI Warning',
    sub: 'UN chief Guterres condemns Gaza collective punishment; MI6 chief warns of AI warfare.'
  },
  {
    id: 6, color: RC.mideast, tag: 'ABU DHABI · 5 DEC · 14:00 UTC',
    img: ART.f1, pos: 'center 56%',
    head: 'Norris Tops F1 Finale Final Practice',
    sub: 'McLaren driver clocks 1:24.902 in FP3 ahead of Saturday’s Yas Marina qualifying.'
  },
];

const columns = [
  {
    title: 'EUROPE & MIDDLE EAST · 5 DEC (7)',
    grad: `linear-gradient(90deg, ${RC.europe} 0%, ${RC.europe} 56%, ${RC.mideast} 56%, ${RC.mideast} 100%)`,
    items: [
      { id: 7, color: RC.europe, loc: 'EUROPE', text: '<b>Allies urge Moscow to set talk date</b> — UK, France, Germany, Italy, Poland & NATO align.' },
      { id: 8, color: RC.europe, loc: 'PARIS', text: '<b>BHV Marais reopens Saturday</b> — Historic Paris store resumes trade after safety closure.' },
      { id: 9, color: RC.europe, loc: 'SPAIN', text: '<b>Podemos chief Ione Belarra resigns</b> — Quits after zero-seat loss as holiday starts.' },
      { id: 10, color: RC.europe, loc: 'UK', text: '<b>UK awards £14M quantum grants</b> — Innovate UK ProQure backs Diraq and Aegiq.' },
      { id: 11, color: RC.mideast, loc: 'SAUDI', text: '<b>Houthi missile hits Farasan pier</b> — No injuries; coalition downs Riyadh drones, hits Taiz.' },
      { id: 12, color: RC.mideast, loc: 'UAE', text: '<b>Projectile hits tanker off Fujairah</b> — UKMTO logs 2nd strike in two days; fire put out.' },
      { id: 13, color: RC.mideast, loc: 'GAZA', text: '<b>Winter rains flood Gaza tent camps</b> — Downpours swamp Deir al-Balah displaced shelters.' }
    ]
  },
  {
    title: 'AMERICAS & AFRICA · 5 DEC (7)',
    grad: `linear-gradient(90deg, ${RC.americas} 0%, ${RC.americas} 70%, ${RC.africa} 70%, ${RC.africa} 100%)`,
    items: [
      { id: 14, color: RC.americas, loc: 'US SOUTH', text: '<b>Level-3 tornado risk sweeps Plains</b> — Severe storms hit Texas & South; DFW waivers set.' },
      { id: 15, color: RC.americas, loc: 'SPACE', text: '<b>SpaceX targets 19:48 UTC NROL-132</b> — Falcon 9 readies Saturday Vandenberg liftoff.' },
      { id: 16, color: RC.americas, loc: 'BRAZIL', text: '<b>Top court 1 vote shy on Bolsonaro cut</b> — Five justices back law trimming 27-yr term.' },
      { id: 17, color: RC.americas, loc: 'COLOMBIA', text: '<b>El Niño forces hydropower curbs</b> — Drought strains national grid electricity supply.' },
      { id: 18, color: RC.americas, loc: 'ARGENTINA', text: '<b>Córdoba IDs 11 more junta victims</b> — EAAF forensics bring La Perla identified total to 49.' },
      { id: 19, color: RC.africa, loc: 'SUDAN', text: '<b>Doha unveils Sudan famine pledge</b> — Qatar Charity & Islamic Relief launch aid drive.' },
      { id: 20, color: RC.africa, loc: 'S. AFRICA', text: '<b>Cape Town Rugby Sevens opens</b> — International HSBC SVNS pool play kicks off Saturday.' }
    ]
  },
  {
    title: 'ASIA-PACIFIC & OCEANIA · 5 DEC (7)',
    grad: `linear-gradient(90deg, ${RC.asia} 0%, ${RC.asia} 56%, ${RC.oceania} 56%, ${RC.oceania} 100%)`,
    items: [
      { id: 21, color: RC.asia, loc: 'INDIA', text: '<b>SpiceJet halts flights Dec 5–10</b> — Carrier drops to charters amid fuel-cost surge.' },
      { id: 22, color: RC.asia, loc: 'CHINA', text: '<b>400 km/h CR450 train finalized</b> — State Railway clears next-gen bullet train design.' },
      { id: 23, color: RC.asia, loc: 'JAPAN', text: '<b>Japan takes 5 of 7 Tokyo Judo golds</b> — Murao wins 3rd −90kg crown; Keldiyorova −52kg.' },
      { id: 24, color: RC.asia, loc: 'PAPUA', text: '<b>Indonesia Papua riot toll hits 62</b> — 1,900 extra police sent; 11,000 displaced, 69+ hurt.' },
      { id: 25, color: RC.oceania, loc: 'AUSTRALIA', text: '<b>Niemann leads Aus Open by 4</b> — Fires 66 (-13) in Melbourne R3; McIlroy 9 back.' },
      { id: 26, color: RC.oceania, loc: 'FIJI', text: '<b>Deep M6.4 quake hits Fiji region</b> — 575 km depth, no tsunami; drought fire ban set.' },
      { id: 27, color: RC.oceania, loc: 'N. ZEALAND', text: '<b>Napier 30°C+ heat; recount holds</b> — Labour’s McAnulty keeps Wairarapa by 71 votes.' }
    ]
  }
];

const mapSvg = buildPanoramaMapSvg(1008, 184);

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
    background: #F5F1E8;
    color: #0F172A;
    font-family: 'Noto Sans', sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  .page {
    width: 1024px;
    height: 1024px;
    display: flex;
    flex-direction: column;
    background: #F5F1E8;
  }
  .masthead {
    height: 70px;
    background: #FFFFFF;
    border-top: 4px solid #0F1E36;
    border-bottom: 2.5px solid #0F1E36;
    padding: 4px 14px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
  }
  .brand-title {
    font-family: 'Noto Serif Display', 'Noto Serif', serif;
    font-size: 37px;
    font-weight: 900;
    line-height: 0.94;
    color: #0F1E36;
    letter-spacing: -0.5px;
  }
  .brand-sub {
    font-size: 10.3px;
    font-weight: 800;
    letter-spacing: 1.05px;
    color: #475569;
    margin-top: 3px;
  }
  .date-badge {
    background: #B91C1C;
    color: #FFFFFF;
    padding: 5px 14px;
    border-radius: 3px;
    text-align: right;
  }
  .db-top {
    font-size: 9.6px;
    font-weight: 800;
    letter-spacing: 1.65px;
    color: #FEF08A;
    line-height: 1;
    margin-bottom: 2px;
  }
  .db-date {
    font-family: 'Noto Serif Display', 'Noto Serif', serif;
    font-size: 27px;
    font-weight: 900;
    line-height: 1;
    white-space: nowrap;
  }
  .main {
    flex: 1;
    padding: 5px 8px 5px 8px;
    display: flex;
    flex-direction: column;
    gap: 5px;
  }
  .map-box {
    height: 184px;
    border: 1.5px solid #96ACC2;
    border-radius: 4px;
    overflow: hidden;
    background: #DCEAF6;
  }
  .map-box svg { display: block; width: 100%; height: 100%; }
  .leads-grid {
    height: 394px;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    grid-template-rows: repeat(2, 1fr);
    gap: 6px;
  }
  .lead-card {
    background: #FFFFFF;
    border: 1px solid #D4CBB8;
    border-radius: 4px;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }
  .lead-art {
    position: relative;
    height: 115px;
    width: 100%;
    overflow: hidden;
    flex-shrink: 0;
    border-bottom: 2px solid #0F1E36;
  }
  .lead-art img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .pin-overlay {
    position: absolute;
    top: 6px;
    left: 6px;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    color: #FFFFFF;
    font-size: 11.5px;
    font-weight: 900;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 2px solid #FFFFFF;
    box-shadow: 0 1px 3px rgba(0,0,0,0.45);
  }
  .lead-copy {
    flex: 1;
    padding: 4.5px 8px 4.5px 8px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .lead-tag {
    font-size: 8.6px;
    font-weight: 900;
    letter-spacing: 0.55px;
    text-transform: uppercase;
  }
  .lead-h {
    font-family: 'Noto Serif', serif;
    font-size: 14.2px;
    font-weight: 900;
    line-height: 1.24;
    color: #0F172A;
    letter-spacing: -0.25px;
    white-space: nowrap;
  }
  .lead-sub {
    font-size: 11.1px;
    font-weight: 500;
    line-height: 1.19;
    color: #334155;
  }
  .wire-grid {
    height: 334px;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 6px;
  }
  .wire-col {
    background: #FFFFFF;
    border: 1px solid #D4CBB8;
    border-radius: 4px;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }
  .wire-hdr {
    height: 22px;
    display: flex;
    align-items: center;
    padding: 0 8px;
    color: #FFFFFF;
    font-size: 10.3px;
    font-weight: 900;
    letter-spacing: 0.7px;
    flex-shrink: 0;
  }
  .wire-list {
    flex: 1;
    display: grid;
    grid-template-rows: repeat(7, 1fr);
  }
  .wire-item {
    padding: 3px 7.5px;
    border-bottom: 1px solid #E6DFD0;
    display: flex;
    align-items: center;
    gap: 5.5px;
    overflow: hidden;
  }
  .wire-item:last-child { border-bottom: none; }
  .wire-item:nth-child(even) { background: #FAF8F3; }
  .w-pin {
    width: 17px;
    height: 17px;
    border-radius: 50%;
    color: #FFFFFF;
    font-size: 9.2px;
    font-weight: 900;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .w-text {
    font-size: 11.4px;
    line-height: 1.2;
    color: #273447;
  }
  .w-text b {
    color: #0F172A;
    font-weight: 800;
  }
  .w-loc {
    display: inline-block;
    font-size: 8.2px;
    font-weight: 900;
    padding: 0.5px 4px;
    border-radius: 2px;
    border: 1px solid;
    margin-right: 3.5px;
    vertical-align: 0.5px;
    background: #FFFFFF;
  }
  .footer {
    height: 22px;
    background: #0F1E36;
    color: #E2E8F0;
    padding: 0 11px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-family: 'Noto Mono', 'DejaVu Sans Mono', monospace;
    font-size: 9.2px;
    font-weight: 700;
    flex-shrink: 0;
  }
  .footer .gold { color: #FDE68A; }
</style>
</head>
<body>
<div class="page">
  <header class="masthead">
    <div>
      <div class="brand-title">THE WORLD IN ONE DAY</div>
      <div class="brand-sub">SATURDAY, 5 DECEMBER 2026 · ALL TIME ZONES (UTC−12 TO UTC+14) · MAJOR EXCHANGES CLOSED</div>
    </div>
    <div class="date-badge">
      <div class="db-top">SATURDAY · 27 DATED STORIES</div>
      <div class="db-date">5 DECEMBER 2026</div>
    </div>
  </header>

  <div class="main">
    <div class="map-box">${mapSvg}</div>

    <section class="leads-grid">
      ${leads.map((l) => `
        <article class="lead-card" style="border-top: 3px solid ${l.color}">
          <div class="lead-art">
            <img src="${l.img}" style="object-position:${l.pos}" alt=""/>
            <span class="pin-overlay" style="background:${l.color}">${l.id}</span>
          </div>
          <div class="lead-copy">
            <div class="lead-tag" style="color:${l.color}">${l.tag}</div>
            <h2 class="lead-h">${l.head}</h2>
            <p class="lead-sub">${l.sub}</p>
          </div>
        </article>
      `).join('')}
    </section>

    <section class="wire-grid">
      ${columns.map((col) => `
        <div class="wire-col">
          <div class="wire-hdr" style="background:${col.grad}">${col.title}</div>
          <div class="wire-list">
            ${col.items.map((it) => `
              <div class="wire-item">
                <span class="w-pin" style="background:${it.color}">${it.id}</span>
                <div class="w-text"><span class="w-loc" style="border-color:${it.color};color:${it.color}">${it.loc}</span>${it.text}</div>
              </div>
            `).join('')}
          </div>
        </div>
      `).join('')}
    </section>
  </div>

  <footer class="footer">
    <span><span class="gold">SAT 5 DEC 2026</span> · 27 ONE-DAY STORIES ACROSS ALL 6 CONTINENTS · PINS #1–#27 MAPPED ABOVE</span>
    <span>SOURCES: AP · REUTERS · USGS · UKMTO · IJF · F1</span>
  </footer>
</div>
<script>
(() => {
  const issues = [];
  for (const el of document.querySelectorAll('.lead-card, .lead-copy, .lead-h, .wire-item, .masthead, .footer')) {
    if (el.scrollWidth > el.clientWidth + 1) issues.push('W:' + el.innerText.replace(/\\s+/g,' ').slice(0,48));
    if (el.scrollHeight > el.clientHeight + 1) issues.push('H:' + el.innerText.replace(/\\s+/g,' ').slice(0,48));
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
