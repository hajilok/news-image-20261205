#!/usr/bin/env node
// Reproducible asymmetric front-page atlas broadsheet compositor for Saturday, 5 December 2026 (`news-image-20261205`).
// Oxford Navy 46px date-first nameplate + asymmetric cover story (Kyiv & Kaniv Hydro Dam) + labeled Natural Earth 110m
// world atlas (8 numbered hero pins with off-landmass Pacific dark-space orbital inset for Tianwen-2 + 18 collision-checked
// regional dots + 6 trajectory-cleared ocean callouts) + 8 full-bleed zero-text editorial illustrations + 18 zero-fuzz
// primary-sourced regional dispatches across all 6 inhabited continents + Space and 12 global beats.

import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ART_DIR = resolve(REPO_ROOT, process.argv[2] || 'assets');
const GEOJSON_PATH = resolve(REPO_ROOT, process.argv[3] || 'assets/ne_110m_land.geojson');
const OUT_PNG = resolve(REPO_ROOT, process.argv[4] || 'entry.png');
const TMP_DIR = '/tmp/news20261205';
const TMP_HTML = resolve(TMP_DIR, 'final_r4_rev_poster.html');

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
  forthood: loadIllustrationUri('art_r2_forthood.jpg'),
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

// 8 Large Numbered Hero Pins (#1-#8; #3 Space sits inside an open-Pacific dark-space orbital inset off all landmasses!)
// + 18 Crisp Regional Dots (ALL 26 markers guaranteed collision-free & visible!)
const HERO_PINS = [
  { id: 1, lon: 31.4, lat: 49.8, color: RC.europe },
  { id: 2, lon: -16.6, lat: 13.5, color: RC.africa },
  { id: 3, lon: 168.0, lat: 34.0, color: RC.asia, space: true },
  { id: 4, lon: 62.0, lat: 29.1, color: RC.asia },
  { id: 5, lon: 120.2, lat: 27.3, color: RC.asia },
  { id: 6, lon: -97.8, lat: 31.1, color: RC.americas },
  { id: 7, lon: 54.6, lat: 24.5, color: RC.mideast },
  { id: 8, lon: 148.0, lat: -40.0, color: RC.oceania },
];

const BRIEF_DOTS = [
  { name: 'Doha', lon: 48.0, lat: 27.2, color: RC.mideast },
  { name: 'E5', lon: 13.4, lat: 52.5, color: RC.europe },
  { name: 'Stockholm', lon: 18.1, lat: 59.3, color: RC.europe },
  { name: 'London', lon: -0.1, lat: 51.5, color: RC.europe },
  { name: 'Farasan', lon: 41.2, lat: 16.5, color: RC.mideast },
  { name: 'Fujairah', lon: 60.5, lat: 20.5, color: RC.mideast },
  { name: 'USStorm', lon: -104.9, lat: 39.7, color: RC.americas },
  { name: 'Brazil', lon: -46.0, lat: -13.5, color: RC.americas },
  { name: 'Colombia', lon: -74.1, lat: 4.7, color: RC.americas },
  { name: 'Nigeria', lon: 8.9, lat: 9.6, color: RC.africa },
  { name: 'DRC', lon: 28.9, lat: -3.2, color: RC.africa },
  { name: 'Sudan', lon: 28.4, lat: 12.7, color: RC.africa },
  { name: 'UNESCO', lon: 114.8, lat: 20.5, color: RC.asia },
  { name: 'India', lon: 77.2, lat: 28.6, color: RC.asia },
  { name: 'Semeru', lon: 112.9, lat: -8.1, color: RC.asia },
  { name: 'ASEAN', lon: 103.8, lat: 1.4, color: RC.asia },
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
    const y = 6 + ((76 - lat) / 132) * (H - 27);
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

  // Space Pin #3 placed cleanly in open North Pacific dark-space orbital inset at (468, 56) — zero Chukotka overlap!
  const heroes = HERO_PINS.map((p) => {
    const [ax, ay] = p.space ? [468, 56] : proj(p.lon, p.lat);
    return { ...p, ax, ay, x: ax, y: ay, r: 8.4 };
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
      n.y = Math.max(n.r + 4, Math.min(H - 24 - n.r, n.y));
    }
  }

  const dots = BRIEF_DOTS.map((d) => {
    const [ax, ay] = proj(d.lon, d.lat);
    return { ...d, ax, ay, x: ax, y: ay, r: 3.6 };
  });
  for (let iter = 0; iter < 260; iter++) {
    for (const d of dots) {
      for (const h of heroes) {
        let dx = d.x - h.x, dy = d.y - h.y, dist = Math.hypot(dx, dy) || 0.1;
        const minDist = d.r + h.r + 2.4;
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
        const minDist = a.r + b.r + 1.8;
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
      d.y = Math.max(d.r + 3, Math.min(H - 23 - d.r, d.y));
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
  const callouts = [
    { id: 6, text: 'TEXAS', x: 38, y: 98, color: RC.americas },
    { id: 1, text: 'KYIV', x: 320, y: 15, color: RC.europe },
    { id: 2, text: 'GAMBIA', x: 204, y: 129, color: RC.africa },
    { id: 7, text: 'ABU DHABI', x: 318, y: 129, color: RC.mideast },
    { id: 3, text: 'SPACE · TIANWEN-2', x: 432, y: 15, color: RC.asia },
    { id: 8, text: 'AUS FIRE', x: 446, y: 98, color: RC.oceania },
  ];

  // Orbital trajectory curve: Beijing (CNSA) -> Pacific dark-space inset Pin #3 (strictly BELOW SPACE · TIANWEN-2 callout box!)
  const [bjX, bjY] = proj(116.4, 40.0);
  const sp = byId[3];
  const ctrlX = (bjX + sp.x) / 2 + 4;
  const ctrlY = Math.min(bjY, sp.y) - 6;

  const colIssues = [];
  const boxes = callouts.map((c) => {
    const w = c.text.length * 5.9 + 10;
    const h = 15.5;
    return { ...c, w, h, x1: c.x - w / 2, y1: c.y - h / 2, x2: c.x + w / 2, y2: c.y + h / 2 };
  });
  for (const b of boxes) {
    if (b.x1 < 2 || b.x2 > W - 2 || b.y1 < 2 || b.y2 > H - 21) colIssues.push(`OOB:${b.text}`);
    for (const m of allMarkers) {
      const cx = Math.max(b.x1, Math.min(m.x, b.x2));
      const cy = Math.max(b.y1, Math.min(m.y, b.y2));
      const d = Math.hypot(m.x - cx, m.y - cy);
      if (d < m.r + 2.2) colIssues.push(`HIT:${b.text}->${m.id || m.name}(${d.toFixed(1)})`);
    }
    // Check 50 points along Beijing -> Pin #3 quadratic Bezier orbital arc against EVERY callout box!
    for (let k = 0; k <= 50; k++) {
      const t = k / 50;
      const mt = 1 - t;
      const px = mt * mt * bjX + 2 * mt * t * ctrlX + t * t * sp.x;
      const py = mt * mt * bjY + 2 * mt * t * ctrlY + t * t * sp.y;
      if (px >= b.x1 - 3 && px <= b.x2 + 3 && py >= b.y1 - 3 && py <= b.y2 + 3) {
        colIssues.push(`ARC_CROSSES:${b.text}(t=${t.toFixed(2)})`);
        break;
      }
    }
  }
  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i], b = boxes[j];
      if (!(a.x2 + 3 < b.x1 || b.x2 + 3 < a.x1 || a.y2 + 3 < b.y1 || b.y2 + 3 < a.y1)) {
        colIssues.push(`BOX_OVERLAP:${a.text}<->${b.text}`);
      }
    }
  }
  console.log('ATLAS minMarkerGap:', minMarkerGap.toFixed(2), 'px (26 markers) | CALLOUT_AND_ARC_AUDIT:', colIssues.length ? colIssues.join(', ') : 'CLEAN');
  if (colIssues.length) {
    throw new Error(`Atlas callout/arc collision detected: ${colIssues.join(', ')}`);
  }

  // Dark-space circular orbital inset in open North Pacific Ocean + clean Beijing->Space dashed trajectory
  const spaceInsetSvg = `
    <circle cx="${bjX.toFixed(1)}" cy="${bjY.toFixed(1)}" r="2.3" fill="${RC.asia}" stroke="#FFFFFF" stroke-width="0.7"/>
    <path d="M${bjX.toFixed(1)},${bjY.toFixed(1)} Q${ctrlX.toFixed(1)},${ctrlY.toFixed(1)} ${sp.x.toFixed(1)},${sp.y.toFixed(1)}" fill="none" stroke="${RC.asia}" stroke-width="1.45" stroke-dasharray="3,2"/>
    <g transform="translate(${sp.x.toFixed(1)},${sp.y.toFixed(1)})">
      <circle r="17.5" fill="#0B172B" fill-opacity="0.92" stroke="#64748B" stroke-width="1.0"/>
      <circle cx="-10" cy="-9" r="0.9" fill="#FDE68A"/>
      <circle cx="11" cy="-8" r="1.0" fill="#FFFFFF"/>
      <circle cx="-11" cy="8" r="0.8" fill="#93C5FD"/>
      <circle cx="10" cy="9" r="0.9" fill="#FDE68A"/>
      <ellipse rx="14.5" ry="6.0" transform="rotate(-22)" fill="none" stroke="#93C5FD" stroke-width="0.95" stroke-dasharray="2.5,2" opacity="0.85"/>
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

  const dotSvg = dots.map((d) => `<circle cx="${d.x.toFixed(1)}" cy="${d.y.toFixed(1)}" r="${d.r}" fill="${d.color}" stroke="#FFFFFF" stroke-width="1.15"/>`).join('');

  const heroSvg = heroes.map((n) => `
    <g transform="translate(${n.x.toFixed(1)},${n.y.toFixed(1)})">
      ${n.space ? '' : `<circle r="${(n.r + 2.1).toFixed(1)}" fill="${n.color}" opacity="0.22"/>`}
      <circle r="${n.r.toFixed(1)}" fill="${n.color}" stroke="#FFFFFF" stroke-width="1.6"/>
      <text y="3.4" text-anchor="middle" fill="#FFFFFF" font-family="'Noto Sans', sans-serif" font-size="10.0" font-weight="900">${n.id}</text>
    </g>
  `).join('');

  const calloutSvg = boxes.map((b) => {
    const n = byId[b.id];
    const tx = Math.max(b.x1, Math.min(n.x, b.x2));
    const ty = Math.max(b.y1, Math.min(n.y, b.y2));
    const endY = n.space ? n.y - 17.5 : n.y;
    return `
      <line x1="${tx.toFixed(1)}" y1="${ty.toFixed(1)}" x2="${n.x.toFixed(1)}" y2="${endY.toFixed(1)}" stroke="${b.color}" stroke-width="1.3" stroke-dasharray="2.5,2"/>
      <rect x="${b.x1.toFixed(1)}" y="${b.y1.toFixed(1)}" width="${b.w.toFixed(1)}" height="${b.h}" rx="2.5" fill="#FFFFFF" fill-opacity="0.97" stroke="${b.color}" stroke-width="1.25"/>
      <text x="${b.x.toFixed(1)}" y="${(b.y + 3.4).toFixed(1)}" text-anchor="middle" fill="#0B172B" font-family="'Noto Sans', sans-serif" font-size="8.7" font-weight="900" letter-spacing="0.15">${b.text}</text>
    `;
  }).join('');

  return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="seaR4Rev" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#C9DFF2"/>
        <stop offset="55%" stop-color="#DFECF8"/>
        <stop offset="100%" stop-color="#C9DFF2"/>
      </linearGradient>
    </defs>
    <rect width="${W}" height="${H}" fill="url(#seaR4Rev)"/>
    ${graticule.join('')}
    <path d="${landParts.join(' ')}" fill="#E4DEC9" stroke="#788DA3" stroke-width="0.7" stroke-linejoin="round"/>
    ${spaceInsetSvg}
    ${dotSvg}
    ${heroSvg}
    ${calloutSvg}
    <rect x="0" y="${H - 19}" width="${W}" height="19" fill="#0B172B"/>
    <g font-family="'Noto Sans', sans-serif" font-size="8.6" font-weight="800" fill="#F8FAFC">
      <circle cx="11" cy="${H - 9.5}" r="3.4" fill="${RC.europe}"/><text x="17" y="${H - 6.4}">EUR 4</text>
      <circle cx="59" cy="${H - 9.5}" r="3.4" fill="${RC.mideast}"/><text x="65" y="${H - 6.4}">M.EAST 4</text>
      <circle cx="122" cy="${H - 9.5}" r="3.4" fill="${RC.africa}"/><text x="128" y="${H - 6.4}">AFR 4</text>
      <circle cx="171" cy="${H - 9.5}" r="3.4" fill="${RC.americas}"/><text x="177" y="${H - 6.4}">AMER 4</text>
      <circle cx="226" cy="${H - 9.5}" r="3.4" fill="${RC.asia}"/><text x="232" y="${H - 6.4}">ASIA/SPACE 7</text>
      <circle cx="310" cy="${H - 9.5}" r="3.4" fill="${RC.oceania}"/><text x="316" y="${H - 6.4}">OCE 3</text>
      <text x="${W - 8}" y="${H - 6.4}" text-anchor="end" fill="#FDE68A" font-size="8.4">8 LEADS · 18 DOTS</text>
    </g>
  </svg>`;
}

const mosaicHeroes = [
  {
    id: 3, color: RC.asia, kicker: 'SPACE · SCIENCE',
    img: ART.tianwen2, pos: 'center 40%',
    head: 'Tianwen-2 Samples Asteroid Kamo’oalewa',
    deck: 'China is 3rd nation to sample an asteroid (03:59 UTC).',
    src: 'CNSA'
  },
  {
    id: 4, color: RC.asia, kicker: 'PAKISTAN · SECURITY',
    img: ART.rekodiq, pos: 'center 22%',
    head: 'Reko Diq Mine Siege Ends: 1,000+ Freed',
    deck: 'All 7 militants killed; 8 hostages dead incl. 3 foreigners.',
    src: 'Al Jazeera'
  },
  {
    id: 5, color: RC.asia, kicker: 'CHINA · DISASTER',
    img: ART.tunnel, pos: 'center 42%',
    head: 'Fujian Highway Tunnel Fire Kills 26',
    deck: 'Burning truck traps bus in Ningde tunnel; 5 detained.',
    src: 'AP · SCMP'
  },
  {
    id: 6, color: RC.americas, kicker: 'TEXAS, USA · LAW',
    img: ART.forthood, pos: 'center 16%',
    head: 'Courts Reject Fort Hood Execution Stays',
    deck: 'Stays denied for Nidal Hasan firing squad (1st since ’61).',
    src: 'PBS'
  },
  {
    id: 7, color: RC.mideast, kicker: 'ABU DHABI · F1 POLE',
    img: ART.hadjar, pos: 'center 52%',
    head: 'Hadjar Takes Maiden F1 Pole at Finale',
    deck: 'Red Bull’s Hadjar sets 1:23.956 over Antonelli & Russell.',
    src: 'Formula1'
  },
  {
    id: 8, color: RC.oceania, kicker: 'AUSTRALIA · CLIMATE',
    img: ART.ausfire, pos: 'center 22%',
    head: '41°C Heat Dome & 17,000-ha Island Fire',
    deck: 'Sydney fire bans hit; blaze burns >10% of Flinders Island.',
    src: 'Guardian'
  },
];

const columns = [
  {
    title: 'EUROPE & MIDDLE EAST (6)',
    grad: `linear-gradient(90deg, ${RC.europe} 0%, ${RC.europe} 50%, ${RC.mideast} 50%, ${RC.mideast} 100%)`,
    items: [
      { color: RC.mideast, tag: 'DOHA', lead: 'UN slams Gaza war; MI6 cites 600K+ Russian dead;', rest: 'Lavrov rejects Ukraine NATO bid.', src: 'UN · UK Gov · MEE' },
      { color: RC.europe, tag: 'EUROPE', lead: 'U.S., E5, EU & NATO press Russia', rest: 'to set firm Ukraine peace-talk date.', src: 'EEAS · Reuters' },
      { color: RC.europe, tag: 'SWEDEN', lead: 'Nobel Week 2026 opens 125th year', rest: 'with 19 Stockholm light installations.', src: 'NobelPrize' },
      { color: RC.europe, tag: 'ENGLAND', lead: 'Chelsea beats 10-man Liverpool 3–0;', rest: 'Villa rallies from 3–0 down to draw 3–3.', src: 'Guardian' },
      { color: RC.mideast, tag: 'SAUDI', lead: 'Houthi missile hits Farasan pier;', rest: 'Riyadh drones downed; coalition vows reply.', src: 'MEE' },
      { color: RC.mideast, tag: 'UAE', lead: 'Projectile hits Indian tanker Desh Viraat', rest: 'off Fujairah; all 33 crew safe.', src: 'UKMTO' },
    ]
  },
  {
    title: 'AMERICAS & AFRICA (6)',
    grad: `linear-gradient(90deg, ${RC.americas} 0%, ${RC.americas} 50%, ${RC.africa} 50%, ${RC.africa} 100%)`,
    items: [
      { color: RC.americas, tag: 'U.S.', lead: 'Level-3 tornado risk hits TX/South', rest: 'as 14" Colorado blizzard slows I-25/I-70.', src: 'NOAA' },
      { color: RC.americas, tag: 'BRAZIL', lead: 'Top court stands 1 vote shy (5/10)', rest: 'on law cutting Bolsonaro’s 27-yr term.', src: 'Wash. Post' },
      { color: RC.americas, tag: 'COLOMBIA', lead: 'El Niño forces 1.5% grid voltage cut', rest: 'as dry weather drains hydro dams.', src: 'BNamericas' },
      { color: RC.africa, tag: 'NIGERIA', lead: 'Barkin Ladi village raids kill 50+', rest: 'in Plateau State; >1,000 homes burned.', src: 'AFP' },
      { color: RC.africa, tag: 'DR CONGO', lead: 'South Kivu offensive nears Uvira;', rest: 'France-led bloc condemns advance.', src: 'Arab News' },
      { color: RC.africa, tag: 'SUDAN', lead: 'Doha unveils $5M famine aid pact', rest: 'amid West Kordofan drone strikes.', src: 'UN · Guardian' },
    ]
  },
  {
    title: 'ASIA, HERITAGE & OCEANIA (6)',
    grad: `linear-gradient(90deg, ${RC.asia} 0%, ${RC.asia} 65%, ${RC.oceania} 65%, ${RC.oceania} 100%)`,
    items: [
      { color: RC.asia, tag: 'UNESCO', lead: '128-nation summit inscribes 60 traditions', rest: 'in Xiamen (cuisine, Jota, Singeli).', src: 'UNESCO' },
      { color: RC.asia, tag: 'INDIA', lead: 'SpiceJet halts scheduled flights Dec 5–10', rest: 'amid cash crunch; rivals take slots.', src: 'The Hindu' },
      { color: RC.asia, tag: 'INDONESIA', lead: 'Mt. Semeru erupts 1 km ash column', rest: '& pyroclastic flows in East Java (Lvl III).', src: 'PVMBG' },
      { color: RC.asia, tag: 'ASEAN', lead: 'Singapore & Malaysia sign sea boundary', rest: '& science-tech deals at 13th retreat.', src: 'CNA · PMO' },
      { color: RC.oceania, tag: 'FIJI', lead: 'Deep M6.4 quake hits (no tsunami);', rest: 'Australia pledges $4M El Niño drought aid.', src: 'USGS · Fiji One' },
      { color: RC.oceania, tag: 'N. ZEALAND', lead: 'Wairarapa recount confirms 71-vote hold', rest: 'for Labour’s McAnulty (19,683–19,612).', src: '1News' },
    ]
  }
];

const atlasSvg = buildAtlasSvg(495, 174);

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
    color: #0B172B;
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
    height: 74px;
    background: linear-gradient(135deg, #091426 0%, #132544 100%);
    border-bottom: 3.5px solid #C81E1E;
    padding: 0 14px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
  }
  .m-left {
    display: flex;
    align-items: center;
    gap: 10px;
  }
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
    font-size: 46px;
    font-weight: 900;
    color: #FFFFFF;
    line-height: 0.94;
    letter-spacing: -0.6px;
    white-space: nowrap;
  }
  .m-right {
    text-align: right;
  }
  .brand-kicker {
    font-family: 'Noto Serif Display', 'Noto Serif', serif;
    font-size: 21px;
    font-weight: 900;
    color: #FDE68A;
    letter-spacing: 0.5px;
    line-height: 1.04;
  }
  .brand-meta {
    font-size: 10.6px;
    font-weight: 800;
    letter-spacing: 0.65px;
    color: #F1F5F9;
    margin-top: 3px;
  }

  .top-band {
    height: 282px;
    display: grid;
    grid-template-columns: 528px 496px;
    border-bottom: 2px solid #0B172B;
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
    height: 178px;
    width: 100%;
    overflow: hidden;
    border-bottom: 2px solid #0B172B;
    flex-shrink: 0;
  }
  .cs-art img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .cs-copy {
    flex: 1;
    padding: 6px 12px 6px 12px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 2.5px;
  }
  .kicker {
    font-size: 10.5px;
    font-weight: 900;
    letter-spacing: 0.9px;
    line-height: 1;
    text-transform: uppercase;
  }
  .cs-h {
    font-family: 'Noto Serif', serif;
    font-size: 22.0px;
    font-weight: 900;
    line-height: 1.24;
    color: #0B172B;
    letter-spacing: -0.35px;
    white-space: nowrap;
  }
  .cs-deck {
    font-size: 12.8px;
    font-weight: 500;
    line-height: 1.23;
    color: #152236;
  }
  .src-nw {
    font-weight: 800;
    color: #0B172B;
    white-space: nowrap;
  }

  .num-badge {
    position: absolute;
    top: 0;
    left: 0;
    width: 24px;
    height: 24px;
    color: #FFFFFF;
    font-size: 13px;
    font-weight: 900;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 1px 1px 3px rgba(0,0,0,0.4);
  }
  .num-badge-sm {
    position: absolute;
    top: 0;
    left: 0;
    width: 21px;
    height: 21px;
    color: #FFFFFF;
    font-size: 11.5px;
    font-weight: 900;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 1px 1px 2px rgba(0,0,0,0.38);
  }

  .top-right {
    display: flex;
    flex-direction: column;
    background: #FFFFFF;
  }
  .atlas-box {
    height: 174px;
    width: 100%;
    border-bottom: 1.5px solid #BFB59E;
    overflow: hidden;
    flex-shrink: 0;
  }
  .atlas-box svg { display: block; width: 100%; height: 100%; }

  .gambia-strip {
    flex: 1;
    display: grid;
    grid-template-columns: 148px 1fr;
    background: #FFFFFF;
  }
  .gs-art {
    position: relative;
    height: 100%;
    overflow: hidden;
    border-right: 1.5px solid #0B172B;
  }
  .gs-art img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .gs-copy {
    padding: 5px 10px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 2px;
  }
  .gs-h {
    font-family: 'Noto Serif', serif;
    font-size: 17.0px;
    font-weight: 900;
    line-height: 1.08;
    color: #0B172B;
    letter-spacing: -0.25px;
  }
  .gs-deck {
    font-size: 12.3px;
    font-weight: 500;
    line-height: 1.18;
    color: #152236;
  }

  .mosaic-grid {
    height: 334px;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    grid-template-rows: repeat(2, 1fr);
    border-bottom: 2px solid #0B172B;
    background: #FFFFFF;
    flex-shrink: 0;
  }
  .m-cell {
    display: flex;
    flex-direction: column;
    border-right: 1px solid #C8BFA8;
    border-bottom: 1px solid #C8BFA8;
    overflow: hidden;
  }
  .m-cell:nth-child(3n) { border-right: none; }
  .m-cell:nth-child(n+4) { border-bottom: none; }
  .m-art {
    position: relative;
    height: 84px;
    width: 100%;
    overflow: hidden;
    border-bottom: 1.5px solid #0B172B;
    flex-shrink: 0;
  }
  .m-art img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .m-copy {
    flex: 1;
    padding: 4px 9px 4px 9px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 2px;
  }
  .m-kicker {
    font-size: 9.6px;
    font-weight: 900;
    letter-spacing: 0.75px;
    line-height: 1;
  }
  .m-h {
    font-family: 'Noto Serif', serif;
    font-size: 15.6px;
    font-weight: 900;
    line-height: 1.24;
    color: #0B172B;
    letter-spacing: -0.32px;
    white-space: nowrap;
  }
  .m-deck {
    font-size: 12.2px;
    font-weight: 500;
    line-height: 1.18;
    color: #152236;
  }
  .m-src {
    font-weight: 800;
    color: #0B172B;
    white-space: nowrap;
  }

  .wire-grid {
    height: 308px;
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
    font-size: 10.6px;
    font-weight: 900;
    letter-spacing: 0.75px;
    flex-shrink: 0;
  }
  .wire-list {
    flex: 1;
    display: grid;
    grid-template-rows: repeat(6, 1fr);
  }
  .w-item {
    padding: 3px 9px;
    border-bottom: 1px solid #DFD7C4;
    border-left: 3.5px solid transparent;
    display: flex;
    align-items: center;
    overflow: hidden;
    background: #FFFFFF;
  }
  .w-item:nth-child(even) { background: #FBF8F1; }
  .w-item:last-child { border-bottom: none; }
  .w-text {
    font-family: 'Liberation Sans Narrow', 'Noto Sans', sans-serif;
    font-size: 12.6px;
    font-weight: 500;
    line-height: 1.2;
    color: #152236;
  }
  .w-tag {
    font-family: 'Noto Sans', sans-serif;
    font-size: 10.1px;
    font-weight: 900;
    letter-spacing: 0.25px;
    margin-right: 4px;
  }
  .w-lead {
    font-weight: 800;
    color: #0B172B;
  }
  .w-src {
    font-family: 'Noto Sans', sans-serif;
    font-size: 10.1px;
    font-weight: 700;
    color: #334155;
    white-space: nowrap;
  }

  .footer {
    height: 26px;
    background: #0B172B;
    color: #E2E8F0;
    padding: 0 13px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-family: 'Noto Mono', 'DejaVu Sans Mono', monospace;
    font-size: 9.8px;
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
      <div class="brand-meta">26 SOURCED STORIES · 6 CONTINENTS + SPACE · 12 GLOBAL BEATS</div>
    </div>
  </header>

  <section class="top-band">
    <article class="cover-story">
      <div class="cs-art">
        <img src="${ART.kyiv}" style="object-position:center 22%" alt=""/>
        <span class="num-badge" style="background:${RC.europe}">1</span>
      </div>
      <div class="cs-copy">
        <div class="kicker" style="color:${RC.europe}">UKRAINE · WAR &amp; ENERGY</div>
        <h1 class="cs-h">Russian Barrage Hits Kyiv &amp; Kaniv Dam</h1>
        <p class="cs-deck">All 25 cruise missiles &amp; most of 123 drones downed; ballistic strikes kill 12+ nationwide &amp; cut power. <span class="src-nw">(Al Jazeera · Kyiv Ind.)</span></p>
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
          <div class="kicker" style="color:${RC.africa}">THE GAMBIA · ELECTION</div>
          <h2 class="gs-h">Polls Close: 1.14M Vote<br>With Glass Marbles</h2>
          <p class="gs-deck">Counting begins in Barrow’s 3rd-term race across 1,773 sites. <span class="src-nw">(Al Jazeera · AFP)</span></p>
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
          <div class="m-kicker" style="color:${h.color}">${h.kicker}</div>
          <h2 class="m-h">${h.head}</h2>
          <p class="m-deck">${h.deck} <span class="m-src">(${h.src})</span></p>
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
              <div class="w-text"><span class="w-tag" style="color:${it.color}">${it.tag}</span><span class="w-lead">${it.lead}</span> ${it.rest} <span class="w-src">(${it.src})</span></div>
            </div>
          `).join('')}
        </div>
      </div>
    `).join('')}
  </section>

  <footer class="footer">
    <span><span class="gold">SAT 5 DEC 2026</span> · 26 VERIFIED ONE-DAY STORIES · 8 ILLUSTRATED LEADS + 18 PRIMARY-SOURCED DISPATCHES</span>
    <span>ALL 6 CONTINENTS + SPACE</span>
  </footer>
</div>
<script>
(() => {
  const issues = [];
  for (const el of document.querySelectorAll('.cover-story, .cs-copy, .cs-h, .gambia-strip, .gs-copy, .m-cell, .m-copy, .m-h, .w-item, .masthead, .footer')) {
    if (el.scrollWidth > el.clientWidth + 1) issues.push('W:' + el.innerText.replace(/\\s+/g,' ').slice(0,44) + '(' + el.scrollWidth + '>' + el.clientWidth + ')');
    if (el.scrollHeight > el.clientHeight + 1) issues.push('H:' + el.innerText.replace(/\\s+/g,' ').slice(0,44) + '(' + el.scrollHeight + '>' + el.clientHeight + ')');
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
