#!/usr/bin/env node
// Reproducible 29-story front-page atlas broadsheet compositor for Saturday, 5 December 2026 (`news-image-20261205`).
// End-of-day 22:00 UTC edition: Oxford Navy 47px date-first nameplate + asymmetric Kyiv & Kaniv Hydro Dam cover story
// + 8/8-labeled Natural Earth 110m world atlas (8 hero pins incl. Pacific dark-space Tianwen-2 orbital inset + 21
// collision-checked regional dots = 29 markers) + 8 bespoke full-bleed zero-text editorial illustrations + 21 strictly
// single-focus, zero-compound primary-sourced regional dispatches across all 6 inhabited continents + Central Asia & Space.

import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ART_DIR = resolve(REPO_ROOT, process.argv[2] || 'assets');
const GEOJSON_PATH = resolve(REPO_ROOT, process.argv[3] || 'assets/ne_110m_land.geojson');
const OUT_PNG = resolve(REPO_ROOT, process.argv[4] || 'entry.png');
const TMP_DIR = '/tmp/news20261205';
const TMP_HTML = resolve(TMP_DIR, 'final_r4f_poster.html');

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
  gambia: loadIllustrationUri('art_r2_gambia.jpg'),
  tianwen2: loadIllustrationUri('art_r4_tianwen2_wide.jpg'),
  rekodiq: loadIllustrationUri('art_r2_rekodiq.jpg'),
  tunnel: loadIllustrationUri('art_r3_tunnel.jpg'),
  forthood: loadIllustrationUri('art_r5_forthood.jpg'),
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

// 8 Large Numbered Hero Pins (#1-#8, ALL 8/8 labeled!) + 21 Collision-Checked Regional Dots = 29 Mapped Stories
// Exact Regional Breakdown: EUR 5, M.EAST 4, AFR 4, AMER 5, ASIA/SPACE 8, OCE 3 = 29
const HERO_PINS = [
  { id: 1, lon: 31.4, lat: 49.8, color: RC.europe },
  { id: 2, lon: -17.8, lat: 13.5, color: RC.africa },
  { id: 3, lon: 168.0, lat: 34.0, color: RC.asia, space: true },
  { id: 4, lon: 62.0, lat: 29.1, color: RC.asia },
  { id: 5, lon: 120.2, lat: 27.3, color: RC.asia },
  { id: 6, lon: -97.8, lat: 31.1, color: RC.americas },
  { id: 7, lon: 54.6, lat: 24.5, color: RC.mideast },
  { id: 8, lon: 148.0, lat: -40.0, color: RC.oceania },
];

const BRIEF_DOTS = [
  // Europe (4)
  { name: 'ZNPP', lon: 34.6, lat: 47.5, color: RC.europe },
  { name: 'UKQuant', lon: -1.8, lat: 53.5, color: RC.europe },
  { name: 'Sweden', lon: 18.1, lat: 59.3, color: RC.europe },
  { name: 'London', lon: -0.1, lat: 51.2, color: RC.europe },
  // Middle East (3)
  { name: 'DohaUN', lon: 49.5, lat: 26.8, color: RC.mideast },
  { name: 'DohaMI6', lon: 51.5, lat: 25.3, color: RC.mideast },
  { name: 'Farasan', lon: 41.2, lat: 16.5, color: RC.mideast },
  // Americas (4)
  { name: 'Vandenberg', lon: -120.6, lat: 34.7, color: RC.americas },
  { name: 'USStorm', lon: -104.9, lat: 39.7, color: RC.americas },
  { name: 'Brazil', lon: -46.0, lat: -13.5, color: RC.americas },
  { name: 'Colombia', lon: -74.1, lat: 4.7, color: RC.americas },
  // Africa (3)
  { name: 'DRC', lon: 28.9, lat: -3.2, color: RC.africa },
  { name: 'Sudan', lon: 28.4, lat: 12.7, color: RC.africa },
  { name: 'Algiers', lon: 3.1, lat: 36.7, color: RC.africa },
  // Asia / Central Asia (5)
  { name: 'Tashkent', lon: 69.2, lat: 41.3, color: RC.asia },
  { name: 'UNESCO', lon: 114.8, lat: 20.5, color: RC.asia },
  { name: 'India', lon: 77.2, lat: 28.6, color: RC.asia },
  { name: 'Semeru', lon: 112.9, lat: -8.1, color: RC.asia },
  { name: 'ASEAN', lon: 103.8, lat: 1.4, color: RC.asia },
  // Oceania (2)
  { name: 'Fiji', lon: 178.4, lat: -18.1, color: RC.oceania },
  { name: 'NZ', lon: 175.6, lat: -41.0, color: RC.oceania },
];

function buildAtlasSvg(W, H) {
  if (!existsSync(GEOJSON_PATH)) {
    throw new Error(`Missing Natural Earth GeoJSON: ${GEOJSON_PATH}`);
  }
  const geo = JSON.parse(readFileSync(GEOJSON_PATH, 'utf8'));
  const proj = (lon, lat) => {
    const rad = (lat * Math.PI) / 180;
    const kx = 0.85 + 0.15 * Math.cos(rad);
    const x = W * 0.502 + (lon / 180) * (W * 0.478) * kx;
    const y = 6 + ((76 - lat) / 132) * (H - 26);
    return [x, y];
  };
  const ringToPath = (ring) => {
    if (Math.max(...ring.map((p) => p[1])) < -57) return '';
    const pts = ring.map(([lon, lat]) => proj(lon, Math.max(-56, Math.min(76, lat))).map((v) => v.toFixed(1)).join(','));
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

  const heroes = HERO_PINS.map((p) => {
    const [ax, ay] = p.space ? [463, 55] : proj(p.lon, p.lat);
    return { ...p, ax, ay, x: ax, y: ay, r: 8.1 };
  });
  for (let iter = 0; iter < 300; iter++) {
    for (let i = 0; i < heroes.length; i++) {
      for (let j = i + 1; j < heroes.length; j++) {
        const a = heroes[i], b = heroes[j];
        let dx = b.x - a.x, dy = b.y - a.y, dist = Math.hypot(dx, dy) || 0.1;
        const minDist = a.r + b.r + 4.0;
        if (dist < minDist) {
          const push = (minDist - dist) * 0.52;
          if (!a.space) { a.x -= (dx / dist) * push; a.y -= (dy / dist) * push; }
          if (!b.space) { b.x += (dx / dist) * push; b.y += (dy / dist) * push; }
        }
      }
    }
    for (const n of heroes) {
      if (n.space) continue;
      n.x += (n.ax - n.x) * 0.04;
      n.y += (n.ay - n.y) * 0.04;
      n.x = Math.max(n.r + 4, Math.min(W - n.r - 4, n.x));
      n.y = Math.max(n.r + 4, Math.min(H - 23 - n.r, n.y));
    }
  }

  const dots = BRIEF_DOTS.map((d) => {
    const [ax, ay] = proj(d.lon, d.lat);
    return { ...d, ax, ay, x: ax, y: ay, r: 3.4 };
  });
  for (let iter = 0; iter < 300; iter++) {
    for (const d of dots) {
      for (const h of heroes) {
        let dx = d.x - h.x, dy = d.y - h.y, dist = Math.hypot(dx, dy) || 0.1;
        const minDist = d.r + h.r + 2.2;
        if (dist < minDist) {
          const push = (minDist - dist) * 0.65;
          d.x += (dx / dist) * push;
          d.y += (dy / dist) * push;
        }
      }
    }
    for (let i = 0; i < dots.length; i++) {
      for (let j = i + 1; j < dots.length; j++) {
        const a = dots[i], b = dots[j];
        let dx = b.x - a.x, dy = b.y - a.y, dist = Math.hypot(dx, dy) || 0.1;
        const minDist = a.r + b.r + 1.6;
        if (dist < minDist) {
          const push = (minDist - dist) * 0.52;
          a.x -= (dx / dist) * push; a.y -= (dy / dist) * push;
          b.x += (dx / dist) * push; b.y += (dy / dist) * push;
        }
      }
    }
    for (const d of dots) {
      d.x += (d.ax - d.x) * 0.04;
      d.y += (d.ay - d.y) * 0.04;
      d.x = Math.max(d.r + 3, Math.min(W - d.r - 3, d.x));
      d.y = Math.max(d.r + 3, Math.min(H - 22 - d.r, d.y));
    }
  }

  let minMarkerGap = Infinity;
  const allMarkers = [...heroes, ...dots];
  for (let i = 0; i < allMarkers.length; i++) {
    for (let j = i + 1; j < allMarkers.length; j++) {
      const g = Math.hypot(allMarkers[j].x - allMarkers[i].x, allMarkers[j].y - allMarkers[i].y) - (allMarkers[i].r + allMarkers[j].r);
      if (g < minMarkerGap) minMarkerGap = g;
    }
  }

  const byId = Object.fromEntries(heroes.map((n) => [n.id, n]));
  // ALL 8/8 hero pins labeled with boosted 9.4px bold 300px-legible callouts & non-crossing short leaders!
  const callouts = [
    { id: 6, text: 'TEXAS', x: 38, y: 98, color: RC.americas },
    { id: 1, text: 'KYIV', x: 304, y: 12, color: RC.europe },
    { id: 4, text: 'REKO DIQ', x: 374, y: 12, color: RC.asia },
    { id: 3, text: 'TIANWEN-2', x: 454, y: 12, color: RC.asia },
    { id: 2, text: 'GAMBIA', x: 204, y: 126, color: RC.africa },
    { id: 7, text: 'ABU DHABI', x: 304, y: 126, color: RC.mideast },
    { id: 5, text: 'FUJIAN', x: 388, y: 126, color: RC.asia },
    { id: 8, text: 'AUS FIRE', x: 444, y: 94, color: RC.oceania },
  ];

  const [bjX, bjY] = proj(116.4, 40.0);
  const sp = byId[3];
  const ctrlX = (bjX + sp.x) / 2 + 4;
  const ctrlY = Math.min(bjY, sp.y) - 6;

  const colIssues = [];
  const boxes = callouts.map((c) => {
    const w = c.text.length * 6.3 + 10;
    const h = 15.8;
    return { ...c, w, h, x1: c.x - w / 2, y1: c.y - h / 2, x2: c.x + w / 2, y2: c.y + h / 2 };
  });
  for (const b of boxes) {
    if (b.x1 < 2 || b.x2 > W - 2 || b.y1 < 2 || b.y2 > H - 20) colIssues.push(`OOB:${b.text}`);
    for (const m of allMarkers) {
      const cx = Math.max(b.x1, Math.min(m.x, b.x2));
      const cy = Math.max(b.y1, Math.min(m.y, b.y2));
      const d = Math.hypot(m.x - cx, m.y - cy);
      if (d < m.r + 1.8) colIssues.push(`HIT:${b.text}->${m.id || m.name}(${d.toFixed(1)})`);
    }
    for (let k = 0; k <= 50; k++) {
      const t = k / 50, mt = 1 - t;
      const px = mt * mt * bjX + 2 * mt * t * ctrlX + t * t * sp.x;
      const py = mt * mt * bjY + 2 * mt * t * ctrlY + t * t * sp.y;
      if (px >= b.x1 - 2.5 && px <= b.x2 + 2.5 && py >= b.y1 - 2.5 && py <= b.y2 + 2.5) {
        colIssues.push(`ARC_CROSSES:${b.text}`);
        break;
      }
    }
  }
  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i], b = boxes[j];
      if (!(a.x2 + 2 < b.x1 || b.x2 + 2 < a.x1 || a.y2 + 2 < b.y1 || b.y2 + 2 < a.y1)) {
        colIssues.push(`BOX_OVERLAP:${a.text}<->${b.text}`);
      }
    }
  }
  console.log('ATLAS minMarkerGap:', minMarkerGap.toFixed(2), 'px (29 markers, 8/8 labeled) | CALLOUT_AND_ARC_AUDIT:', colIssues.length ? colIssues.join(', ') : 'CLEAN');
  if (colIssues.length) {
    throw new Error(`Atlas callout/arc collision detected: ${colIssues.join(', ')}`);
  }

  const spaceInsetSvg = `
    <circle cx="${bjX.toFixed(1)}" cy="${bjY.toFixed(1)}" r="2.2" fill="${RC.asia}" stroke="#FFFFFF" stroke-width="0.7"/>
    <path d="M${bjX.toFixed(1)},${bjY.toFixed(1)} Q${ctrlX.toFixed(1)},${ctrlY.toFixed(1)} ${sp.x.toFixed(1)},${sp.y.toFixed(1)}" fill="none" stroke="${RC.asia}" stroke-width="1.4" stroke-dasharray="3,2"/>
    <g transform="translate(${sp.x.toFixed(1)},${sp.y.toFixed(1)})">
      <circle r="16.5" fill="#0B172B" fill-opacity="0.93" stroke="#64748B" stroke-width="1.0"/>
      <circle cx="-9" cy="-8" r="0.9" fill="#FDE68A"/>
      <circle cx="10" cy="-7" r="0.9" fill="#FFFFFF"/>
      <circle cx="-10" cy="7" r="0.8" fill="#93C5FD"/>
      <circle cx="9" cy="8" r="0.9" fill="#FDE68A"/>
      <ellipse rx="13.5" ry="5.5" transform="rotate(-22)" fill="none" stroke="#93C5FD" stroke-width="0.9" stroke-dasharray="2.5,2" opacity="0.85"/>
    </g>
  `;

  const graticule = [];
  for (const lat of [-30, 0, 30, 60]) {
    const pts = [];
    for (let lon = -180; lon <= 180; lon += 10) pts.push(proj(lon, lat).map((v) => v.toFixed(1)).join(','));
    graticule.push(`<polyline points="${pts.join(' ')}" fill="none" stroke="${lat === 0 ? '#91B4D4' : '#BDD4E8'}" stroke-width="${lat === 0 ? 0.9 : 0.55}" stroke-dasharray="${lat === 0 ? '4,3' : '2,3'}"/>`);
  }
  for (const lon of [-120, -60, 0, 60, 120]) {
    const pts = [];
    for (let lat = -56; lat <= 76; lat += 10) pts.push(proj(lon, lat).map((v) => v.toFixed(1)).join(','));
    graticule.push(`<polyline points="${pts.join(' ')}" fill="none" stroke="#BDD4E8" stroke-width="0.55" stroke-dasharray="2,3"/>`);
  }

  const dotSvg = dots.map((d) => `<circle cx="${d.x.toFixed(1)}" cy="${d.y.toFixed(1)}" r="${d.r}" fill="${d.color}" stroke="#FFFFFF" stroke-width="1.1"/>`).join('');

  const heroSvg = heroes.map((n) => `
    <g transform="translate(${n.x.toFixed(1)},${n.y.toFixed(1)})">
      ${n.space ? '' : `<circle r="${(n.r + 2.0).toFixed(1)}" fill="${n.color}" opacity="0.22"/>`}
      <circle r="${n.r.toFixed(1)}" fill="${n.color}" stroke="#FFFFFF" stroke-width="1.55"/>
      <text y="3.3" text-anchor="middle" fill="#FFFFFF" font-family="'Noto Sans', sans-serif" font-size="9.6" font-weight="900">${n.id}</text>
    </g>
  `).join('');

  const calloutSvg = boxes.map((b) => {
    const n = byId[b.id];
    const tx = Math.max(b.x1, Math.min(n.x, b.x2));
    const ty = Math.max(b.y1, Math.min(n.y, b.y2));
    const endY = n.space ? n.y - 16.5 : n.y;
    return `
      <line x1="${tx.toFixed(1)}" y1="${ty.toFixed(1)}" x2="${n.x.toFixed(1)}" y2="${endY.toFixed(1)}" stroke="${b.color}" stroke-width="1.3" stroke-dasharray="2.5,2"/>
      <rect x="${b.x1.toFixed(1)}" y="${b.y1.toFixed(1)}" width="${b.w.toFixed(1)}" height="${b.h}" rx="2.5" fill="#FFFFFF" fill-opacity="0.98" stroke="${b.color}" stroke-width="1.35"/>
      <text x="${b.x.toFixed(1)}" y="${(b.y + 3.4).toFixed(1)}" text-anchor="middle" fill="#091426" font-family="'Noto Sans', sans-serif" font-size="9.2" font-weight="900" letter-spacing="0.12">${b.text}</text>
    `;
  }).join('');

  return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="seaR4FP" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#C9DFF2"/>
        <stop offset="55%" stop-color="#DFECF8"/>
        <stop offset="100%" stop-color="#C9DFF2"/>
      </linearGradient>
    </defs>
    <rect width="${W}" height="${H}" fill="url(#seaR4FP)"/>
    ${graticule.join('')}
    <path d="${landParts.join(' ')}" fill="#E4DEC9" stroke="#788DA3" stroke-width="0.7" stroke-linejoin="round"/>
    ${spaceInsetSvg}
    ${dotSvg}
    ${heroSvg}
    ${calloutSvg}
    <rect x="0" y="${H - 18.5}" width="${W}" height="18.5" fill="#091426"/>
    <g font-family="'Noto Sans', sans-serif" font-size="8.4" font-weight="800" fill="#F8FAFC">
      <circle cx="10" cy="${H - 9.2}" r="3.2" fill="${RC.europe}"/><text x="16" y="${H - 6.2}">EUR 5</text>
      <circle cx="56" cy="${H - 9.2}" r="3.2" fill="${RC.mideast}"/><text x="62" y="${H - 6.2}">M.EAST 4</text>
      <circle cx="118" cy="${H - 9.2}" r="3.2" fill="${RC.africa}"/><text x="124" y="${H - 6.2}">AFR 4</text>
      <circle cx="165" cy="${H - 9.2}" r="3.2" fill="${RC.americas}"/><text x="171" y="${H - 6.2}">AMER 5</text>
      <circle cx="220" cy="${H - 9.2}" r="3.2" fill="${RC.asia}"/><text x="226" y="${H - 6.2}">ASIA/SPACE 8</text>
      <circle cx="302" cy="${H - 9.2}" r="3.2" fill="${RC.oceania}"/><text x="308" y="${H - 6.2}">OCE 3</text>
      <text x="${W - 7}" y="${H - 6.2}" text-anchor="end" fill="#FDE68A" font-size="8.2">8 LEADS · 21 DOTS</text>
    </g>
  </svg>`;
}

const mosaicHeroes = [
  {
    id: 3, color: RC.asia, kicker: 'SPACE · SCIENCE', src: 'CNSA · China Daily',
    img: ART.tianwen2, pos: 'center 40%',
    head: 'Tianwen-2 Samples Asteroid',
    deck: 'China touches down on Kamo’oalewa at 03:59 UTC — 3rd nation ever to sample an asteroid.'
  },
  {
    id: 4, color: RC.asia, kicker: 'PAKISTAN · SECURITY', src: 'AP · Al Jazeera',
    img: ART.rekodiq, pos: 'center 22%',
    head: 'Reko Diq Siege Ends: 1,000+ Freed',
    deck: 'SSG kills all 7 militants; 8 hostages (incl. 3 foreign staff) & 1 soldier confirmed killed.'
  },
  {
    id: 5, color: RC.asia, kicker: 'CHINA · DISASTER', src: 'AP · SCMP',
    img: ART.tunnel, pos: 'center 42%',
    head: 'Fujian Tunnel Fire Toll Hits 26',
    deck: 'Dec 5 official toll after burning truck traps bus in Ningde tunnel; 5 detained, probe opens.'
  },
  {
    id: 6, color: RC.americas, kicker: 'TEXAS, USA · JUSTICE', src: 'U.S. Army · Reuters',
    img: ART.forthood, pos: 'center 46%',
    head: 'U.S. Executes Fort Hood Shooter',
    deck: 'Nidal Hasan executed at 19:17 UTC — 1st U.S. military execution since ’61 (1st firing squad since ’45).'
  },
  {
    id: 7, color: RC.mideast, kicker: 'ABU DHABI · F1 POLE', src: 'Formula1.com',
    img: ART.hadjar, pos: 'center 52%',
    head: 'Hadjar Takes Maiden F1 Pole',
    deck: 'Red Bull’s Isack Hadjar clocks 1:23.956 over Mercedes’ Antonelli & Russell at Yas Marina.'
  },
  {
    id: 8, color: RC.oceania, kicker: 'AUSTRALIA · CLIMATE', src: 'Guardian · Tas. Gov',
    img: ART.ausfire, pos: 'center 22%',
    head: '41°C Heat & 17,000-ha Island Fire',
    deck: 'Sydney total fire bans hit as Flinders Island bushfire burns >10% of the Tasmanian island.'
  },
];

// 21 Strictly Single-Focus, Zero-Compound, 100% Dec 5 Dispatches (3 cols x 7 rows)
const columns = [
  {
    title: 'EUROPE & MIDDLE EAST · 7',
    grad: `linear-gradient(90deg, ${RC.europe} 0%, ${RC.europe} 54%, ${RC.mideast} 54%, ${RC.mideast} 100%)`,
    items: [
      { color: RC.europe, tag: 'UKRAINE', lead: 'IAEA ceasefire restores ZNPP backup line,', rest: 'reconnecting nuclear plant to grid.', src: 'IAEA' },
      { color: RC.europe, tag: 'UK TECH', lead: 'Quantinuum wins UK ProQure contract', rest: 'for fault-tolerant quantum testbed.', src: 'Innovate UK' },
      { color: RC.europe, tag: 'SWEDEN', lead: 'Nobel Week 2026 opens 125th year', rest: 'with 19 Stockholm light installations.', src: 'NobelPrize' },
      { color: RC.europe, tag: 'ENGLAND', lead: 'Chelsea beats 10-man Liverpool 3–0 —', rest: 'biggest home win over Reds in 21 yrs.', src: 'Guardian' },
      { color: RC.mideast, tag: 'DOHA · UN', lead: 'UN chief Guterres slams Gaza war', rest: 'as "collective punishment" at Doha Forum.', src: 'UN · Doha' },
      { color: RC.mideast, tag: 'DOHA · UK', lead: 'MI6 chief cites 600K+ Russian dead', rest: '(1.6M casualties) & warns on AI risks.', src: 'UK Gov' },
      { color: RC.mideast, tag: 'SAUDI', lead: 'Houthi missile hits Farasan pier;', rest: 'Riyadh drones downed; coalition vows reply.', src: 'MEE' },
    ]
  },
  {
    title: 'AMERICAS & AFRICA · 7',
    grad: `linear-gradient(90deg, ${RC.americas} 0%, ${RC.americas} 54%, ${RC.africa} 54%, ${RC.africa} 100%)`,
    items: [
      { color: RC.americas, tag: 'SPACEX', lead: 'Falcon 9 orbits NROL-132 U.S. spy sats', rest: 'at 21:00 UTC; B1088 lands (21st flight).', src: 'SFNow' },
      { color: RC.americas, tag: 'U.S. STORM', lead: 'Level-3 TX–OK–AR tornado watch active;', rest: 'Colorado snow storm hits I-25/I-70.', src: 'NOAA · NWS' },
      { color: RC.americas, tag: 'BRAZIL', lead: 'Supreme Court votes 5–0 (1 shy)', rest: 'to uphold law cutting Bolsonaro’s 27-yr term.', src: 'Ag. Brasil' },
      { color: RC.americas, tag: 'COLOMBIA', lead: 'El Niño forces 1.5% grid voltage cut', rest: 'as dry weather drains hydro dams.', src: 'BNamericas' },
      { color: RC.africa, tag: 'DR CONGO', lead: 'France-led group condemns South Kivu', rest: 'rebel offensive pushing toward Uvira.', src: 'Arab News' },
      { color: RC.africa, tag: 'SUDAN', lead: 'Doha unveils $5M famine aid pact', rest: 'amid West Kordofan drone strikes.', src: 'UN · Guardian' },
      { color: RC.africa, tag: 'ALGERIA', lead: '13th Algiers Intl. Film Festival opens', rest: 'Dec 5–12 with 100+ features.', src: 'APS' },
    ]
  },
  {
    title: 'ASIA, HERITAGE & OCEANIA · 7',
    grad: `linear-gradient(90deg, ${RC.asia} 0%, ${RC.asia} 60%, ${RC.oceania} 60%, ${RC.oceania} 100%)`,
    items: [
      { color: RC.asia, tag: 'UZBEKISTAN', lead: 'UN FAO launches World Soil Day 2026', rest: 'in Tashkent on crop-yield compaction.', src: 'UN FAO' },
      { color: RC.asia, tag: 'UNESCO', lead: '128-nation Xiamen summit concludes,', rest: 'inscribing 60 global cultural traditions.', src: 'UNESCO' },
      { color: RC.asia, tag: 'INDIA', lead: 'SpiceJet begins 6-day flight halt', rest: '(Dec 5–10) amid cash crunch; rivals add slots.', src: 'The Hindu' },
      { color: RC.asia, tag: 'INDONESIA', lead: 'Mt. Semeru erupts 1 km ash plume', rest: '& pyroclastic flows in East Java (Lvl III).', src: 'PVMBG' },
      { color: RC.asia, tag: 'ASEAN', lead: 'Singapore & Malaysia sign sea boundary', rest: '& science-tech deals at 13th retreat.', src: 'CNA · PMO' },
      { color: RC.oceania, tag: 'FIJI', lead: 'Deep M6.4 earthquake hits Fiji region', rest: 'at 575 km depth; no tsunami threat.', src: 'USGS' },
      { color: RC.oceania, tag: 'N. ZEALAND', lead: 'Wairarapa recount confirms 71-vote hold', rest: 'for Labour’s McAnulty (19,683–19,612).', src: '1News' },
    ]
  }
];

const atlasSvg = buildAtlasSvg(496, 170);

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
    color: #091426;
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
    height: 70px;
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
    font-size: 11.5px;
    font-weight: 900;
    letter-spacing: 1.5px;
    padding: 5.5px 9px;
    line-height: 1;
  }
  .date-main {
    font-family: 'Noto Serif Display', 'Noto Serif', serif;
    font-size: 47px;
    font-weight: 900;
    color: #FFFFFF;
    line-height: 0.92;
    letter-spacing: -0.6px;
    white-space: nowrap;
  }
  .m-right { text-align: right; }
  .brand-kicker {
    font-family: 'Noto Serif Display', 'Noto Serif', serif;
    font-size: 21px;
    font-weight: 900;
    color: #FDE68A;
    letter-spacing: 0.5px;
    line-height: 1.02;
  }
  .brand-meta {
    font-size: 10.6px;
    font-weight: 800;
    letter-spacing: 0.6px;
    color: #F1F5F9;
    margin-top: 3px;
  }

  .top-band {
    height: 272px;
    display: grid;
    grid-template-columns: 528px 496px;
    border-bottom: 2px solid #091426;
    flex-shrink: 0;
  }
  .cover-story {
    background: #FFFFFF;
    border-right: 1.5px solid #BFB59E;
    display: flex;
    flex-direction: column;
  }
  .cs-art {
    position: relative;
    height: 172px;
    width: 100%;
    overflow: hidden;
    border-bottom: 2px solid #091426;
    flex-shrink: 0;
  }
  .cs-art img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .cs-copy {
    flex: 1;
    padding: 5px 12px 5px 12px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 2.5px;
  }
  .kicker-row {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 6px;
  }
  .kicker {
    font-size: 10.2px;
    font-weight: 900;
    letter-spacing: 0.8px;
    line-height: 1;
    text-transform: uppercase;
  }
  .k-src {
    font-size: 9.8px;
    font-weight: 700;
    color: #475569;
    white-space: nowrap;
  }
  .cs-h {
    font-family: 'Noto Serif', serif;
    font-size: 22.4px;
    font-weight: 900;
    line-height: 1.3;
    color: #091426;
    letter-spacing: -0.35px;
    white-space: nowrap;
  }
  .cs-deck {
    font-size: 12.6px;
    font-weight: 500;
    line-height: 1.22;
    color: #152236;
  }

  .num-badge {
    position: absolute; top: 0; left: 0;
    width: 24px; height: 24px;
    color: #FFFFFF; font-size: 13px; font-weight: 900;
    display: flex; align-items: center; justify-content: center;
    box-shadow: 1px 1px 3px rgba(0,0,0,0.4);
  }
  .num-badge-sm {
    position: absolute; top: 0; left: 0;
    width: 21px; height: 21px;
    color: #FFFFFF; font-size: 11.5px; font-weight: 900;
    display: flex; align-items: center; justify-content: center;
    box-shadow: 1px 1px 2px rgba(0,0,0,0.38);
  }

  .top-right { display: flex; flex-direction: column; background: #FFFFFF; }
  .atlas-box {
    height: 170px; width: 100%;
    border-bottom: 1.5px solid #BFB59E;
    overflow: hidden; flex-shrink: 0;
  }
  .atlas-box svg { display: block; width: 100%; height: 100%; }

  .gambia-strip {
    flex: 1;
    display: grid;
    grid-template-columns: 146px 1fr;
    background: #FFFFFF;
  }
  .gs-art {
    position: relative; height: 100%; overflow: hidden;
    border-right: 1.5px solid #091426;
  }
  .gs-art img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .gs-copy {
    padding: 4px 10px;
    display: flex; flex-direction: column; justify-content: center; gap: 2px;
  }
  .gs-h {
    font-family: 'Noto Serif', serif;
    font-size: 17.0px; font-weight: 900; line-height: 1.07;
    color: #091426; letter-spacing: -0.25px;
  }
  .gs-deck {
    font-size: 12.1px; font-weight: 500; line-height: 1.18; color: #152236;
  }

  .mosaic-grid {
    height: 320px;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    grid-template-rows: repeat(2, 1fr);
    border-bottom: 2px solid #091426;
    background: #FFFFFF;
    flex-shrink: 0;
  }
  .m-cell {
    display: flex; flex-direction: column;
    border-right: 1px solid #C8BFA8;
    border-bottom: 1px solid #C8BFA8;
    overflow: hidden;
  }
  .m-cell:nth-child(3n) { border-right: none; }
  .m-cell:nth-child(n+4) { border-bottom: none; }
  .m-art {
    position: relative; height: 82px; width: 100%;
    overflow: hidden; border-bottom: 1.5px solid #091426; flex-shrink: 0;
  }
  .m-art img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .m-copy {
    flex: 1; padding: 4px 10px 4px 10px;
    display: flex; flex-direction: column; justify-content: center; gap: 2px;
  }
  .m-kicker {
    font-size: 9.5px; font-weight: 900; letter-spacing: 0.7px; line-height: 1;
  }
  .m-h {
    font-family: 'Noto Serif', serif;
    font-size: 16.0px; font-weight: 900; line-height: 1.22;
    color: #091426; letter-spacing: -0.28px; white-space: nowrap;
  }
  .m-deck {
    font-size: 12.1px; font-weight: 500; line-height: 1.17; color: #152236;
  }

  .wire-grid {
    height: 338px;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    background: #F7F3E9;
    flex-shrink: 0;
  }
  .wire-col {
    display: flex; flex-direction: column;
    border-right: 1px solid #BFB59E; overflow: hidden;
  }
  .wire-col:last-child { border-right: none; }
  .wire-hdr {
    height: 22px; display: flex; align-items: center; padding: 0 9px;
    color: #FFFFFF; font-size: 10.4px; font-weight: 900; letter-spacing: 0.75px; flex-shrink: 0;
  }
  .wire-list {
    flex: 1; display: grid; grid-template-rows: repeat(7, 1fr);
  }
  .w-item {
    padding: 2px 8px;
    border-bottom: 1px solid #DFD7C4;
    border-left: 3.5px solid transparent;
    display: flex; align-items: center; overflow: hidden;
    background: #FFFFFF;
  }
  .w-item:nth-child(even) { background: #FAF7EF; }
  .w-item:last-child { border-bottom: none; }
  .w-text {
    font-family: 'Liberation Sans Narrow', 'Noto Sans', sans-serif;
    font-size: 12.3px; font-weight: 500; line-height: 1.18; color: #152236;
  }
  .w-tag {
    display: inline-block;
    font-family: 'Noto Sans', sans-serif;
    font-size: 8.8px; font-weight: 900; letter-spacing: 0.25px;
    padding: 0.5px 4px; border-radius: 2px;
    color: #FFFFFF; margin-right: 4px; vertical-align: 0.6px;
  }
  .w-lead { font-weight: 800; color: #091426; }
  .w-src {
    font-family: 'Noto Sans', sans-serif;
    font-size: 9.7px; font-weight: 700; color: #334155; white-space: nowrap;
  }

  .footer {
    height: 24px; background: #091426; color: #E2E8F0; padding: 0 13px;
    display: flex; align-items: center; justify-content: space-between;
    font-family: 'Noto Mono', 'DejaVu Sans Mono', monospace;
    font-size: 9.6px; font-weight: 700; flex-shrink: 0;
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
      <div class="brand-meta">29 SOURCED STORIES · 6 CONTINENTS + SPACE · 13 GLOBAL BEATS</div>
    </div>
  </header>

  <section class="top-band">
    <article class="cover-story">
      <div class="cs-art">
        <img src="${ART.kyiv}" style="object-position:center 22%" alt=""/>
        <span class="num-badge" style="background:${RC.europe}">1</span>
      </div>
      <div class="cs-copy">
        <div class="kicker-row">
          <span class="kicker" style="color:${RC.europe}">UKRAINE · WAR &amp; ENERGY</span>
          <span class="k-src">Al Jazeera · Kyiv Ind.</span>
        </div>
        <h1 class="cs-h">Russian Barrage Hits Kyiv &amp; Kaniv Dam</h1>
        <p class="cs-deck">All 25 cruise missiles &amp; most of 123 drones downed; ballistic strikes kill 12+ nationwide, cut power &amp; halt Kaniv Dam road traffic.</p>
      </div>
    </article>

    <div class="top-right">
      <div class="atlas-box">${atlasSvg}</div>
      <article class="gambia-strip">
        <div class="gs-art">
          <img src="${ART.gambia}" style="object-position:center 15%" alt=""/>
          <span class="num-badge-sm" style="background:${RC.africa}">2</span>
        </div>
        <div class="gs-copy">
          <div class="kicker-row">
            <span class="kicker" style="color:${RC.africa}">THE GAMBIA · ELECTION</span>
            <span class="k-src">Al Jazeera · Standard</span>
          </div>
          <h2 class="gs-h">Polls Close: 1.14M Vote<br>With Glass Marbles</h2>
          <p class="gs-deck">IEC compiles tallies across 53 constituencies in Barrow’s 3rd-term race.</p>
        </div>
      </article>
    </div>
  </section>

  <section class="mosaic-grid">
    ${mosaicHeroes.map((h) => `
      <article class="m-cell">
        <div class="m-art">
          <img src="${h.img}" style="object-position:${h.pos}" alt=""/>
          <span class="num-badge-sm" style="background:${h.color}">${h.id}</span>
        </div>
        <div class="m-copy">
          <div class="kicker-row">
            <span class="m-kicker" style="color:${h.color}">${h.kicker}</span>
            <span class="k-src">${h.src}</span>
          </div>
          <h2 class="m-h">${h.head}</h2>
          <p class="m-deck">${h.deck}</p>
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
            <div class="w-item" style="border-left-color:${it.color}">
              <div class="w-text"><span class="w-tag" style="background:${it.color}">${it.tag}</span><span class="w-lead">${it.lead}</span> ${it.rest} <span class="w-src">(${it.src})</span></div>
            </div>
          `).join('')}
        </div>
      </div>
    `).join('')}
  </section>

  <footer class="footer">
    <span><span class="gold">SAT 5 DEC 2026 · 22:00 UTC</span> · 29 SINGLE-FOCUS STORIES · 8 ILLUSTRATED LEADS + 21 DISPATCHES</span>
    <span>ALL 6 CONTINENTS + SPACE</span>
  </footer>
</div>
<script>
(() => {
  const issues = [];
  for (const el of document.querySelectorAll('.cover-story, .cs-copy, .cs-h, .gambia-strip, .gs-copy, .m-cell, .m-copy, .m-h, .w-item, .masthead, .footer')) {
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
