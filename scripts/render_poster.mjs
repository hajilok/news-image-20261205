#!/usr/bin/env node
// Reproducible 34-story hybrid pictorial front-page compositor for Saturday, 5 December 2026 (`news-image-20261205`).
// Complete 24-hour edition (00:00-23:59 UTC): Oxford Navy 42px date-first nameplate + 2 above-the-fold hero paintings
// + 356x156 numbered (1-10) Natural Earth 110m World Story Atlas (34 markers across 6 continents + Space & explicit legend)
// + 38px 7-anchor exact-minute 24H UTC chronology timeline + 18px archival Date Check milestone strip
// + 8 additional bespoke zero-text gouache leads (10 numbered scenes spanning all 6 inhabited continents + Space)
// + symmetrical 3x8 wide-column 12.1px non-condensed Noto Sans regional wire (24 dispatches = 34 verified stories).

import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ART_DIR = resolve(REPO_ROOT, process.argv[2] || 'assets');
const GEOJSON_PATH = resolve(REPO_ROOT, process.argv[3] || 'assets/ne_110m_land.geojson');
const OUT_PNG = resolve(REPO_ROOT, process.argv[4] || 'entry.png');
const TMP_DIR = '/tmp/news20261205';
const TMP_HTML = resolve(TMP_DIR, 'final_r7_poster.html');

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
  brazil: loadIllustrationUri('art_r5_brazil_stf.jpg'),
  hadjar: loadIllustrationUri('art_r3_hadjar.jpg'),
  ausfire: loadIllustrationUri('art_r4_aus_fire.jpg'),
};

const RC = {
  europe: '#1E40AF',
  mideast: '#B91C1C',
  africa: '#15803D',
  americas: '#6D28D9',
  asia: '#C2410C',
  oceania: '#0F766E',
  space: '#0284C7',
  spaceDark: '#22D3EE',
};

// Exact 34 Story Locations: 10 Numbered Hero Pins (#1-#10) + 24 Wire Dots = 34
// EUR 6, M.EAST 5, AFR 4, AMER 6, ASIA 9, OCE 2, SPACE 2 = 34
const HERO_PINS = [
  { num: 1, id: 'kyiv', lon: 31.4, lat: 49.8, color: RC.europe },
  { num: 2, id: 'tianwen2', lon: 165.0, lat: 36.0, color: RC.space, space: 'cn' },
  { num: 3, id: 'gambia', lon: -16.6, lat: 13.5, color: RC.africa },
  { num: 4, id: 'rekodiq', lon: 65.5, lat: 30.8, color: RC.asia },
  { num: 5, id: 'fujian', lon: 119.5, lat: 26.7, color: RC.asia },
  { num: 6, id: 'doha', lon: 51.2, lat: 25.5, color: RC.mideast },
  { num: 7, id: 'forthood', lon: -97.8, lat: 31.1, color: RC.americas },
  { num: 8, id: 'brazil', lon: -47.9, lat: -15.8, color: RC.americas },
  { num: 9, id: 'f1', lon: 56.5, lat: 21.8, color: RC.mideast },
  { num: 10, id: 'ausfire', lon: 148.0, lat: -40.0, color: RC.oceania },
];

const WIRE_DOTS = [
  // Europe (5)
  { id: 'znpp', lon: 35.5, lat: 46.8, color: RC.europe },
  { id: 'france', lon: 27.5, lat: 59.4, color: RC.europe },
  { id: 'ukmi6', lon: -1.8, lat: 53.8, color: RC.europe },
  { id: 'leningrad', lon: 31.5, lat: 60.2, color: RC.europe },
  { id: 'chelsea', lon: -0.2, lat: 50.8, color: RC.europe },
  // Middle East (3)
  { id: 'gaza', lon: 34.4, lat: 31.4, color: RC.mideast },
  { id: 'saudi', lon: 42.1, lat: 16.7, color: RC.mideast },
  { id: 'uae', lon: 60.5, lat: 20.0, color: RC.mideast },
  // Space (1 wire)
  { id: 'spacex', lon: -145.0, lat: 30.0, color: RC.spaceDark, space: 'us' },
  // Americas (4)
  { id: 'canada', lon: -75.7, lat: 45.4, color: RC.americas },
  { id: 'usai', lon: -122.4, lat: 37.8, color: RC.americas },
  { id: 'usstorm', lon: -98.6, lat: 36.2, color: RC.americas },
  { id: 'venezuela', lon: -69.2, lat: 9.1, color: RC.americas },
  // Africa (3)
  { id: 'kenya', lon: 36.8, lat: -1.3, color: RC.africa },
  { id: 'drc', lon: 29.1, lat: -3.4, color: RC.africa },
  { id: 'sudan', lon: 34.3, lat: 11.2, color: RC.africa },
  // Asia (7)
  { id: 'korea', lon: 127.0, lat: 37.6, color: RC.asia },
  { id: 'japan', lon: 142.5, lat: 43.4, color: RC.asia },
  { id: 'asean', lon: 103.8, lat: 1.4, color: RC.asia },
  { id: 'uzbek', lon: 69.2, lat: 41.3, color: RC.asia },
  { id: 'unesco', lon: 115.0, lat: 21.8, color: RC.asia },
  { id: 'india', lon: 77.2, lat: 28.6, color: RC.asia },
  { id: 'semeru', lon: 112.9, lat: -8.1, color: RC.asia },
  // Oceania (1)
  { id: 'nz', lon: 175.6, lat: -41.0, color: RC.oceania },
];

function buildNumberedAtlasSvg(W, H) {
  if (!existsSync(GEOJSON_PATH)) {
    throw new Error(`Missing Natural Earth GeoJSON: ${GEOJSON_PATH}`);
  }
  const geo = JSON.parse(readFileSync(GEOJSON_PATH, 'utf8'));
  const proj = (lon, lat) => {
    const rad = (lat * Math.PI) / 180;
    const kx = 0.86 + 0.14 * Math.cos(rad);
    const x = W * 0.502 + (lon / 180) * (W * 0.478) * kx;
    const y = 7 + ((76 - lat) / 132) * (H - 14);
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
    let [ax, ay] = proj(p.lon, p.lat);
    if (p.space === 'cn') [ax, ay] = [W - 21, 36];
    return { ...p, ax, ay, x: ax, y: ay, r: 6.2, hero: true };
  });
  const dots = WIRE_DOTS.map((p) => {
    let [ax, ay] = proj(p.lon, p.lat);
    if (p.space === 'us') [ax, ay] = [21, 60];
    return { ...p, ax, ay, x: ax, y: ay, r: 2.5, hero: false };
  });

  for (let iter = 0; iter < 420; iter++) {
    for (let i = 0; i < heroes.length; i++) {
      for (let j = i + 1; j < heroes.length; j++) {
        const a = heroes[i], b = heroes[j];
        const dx = b.x - a.x, dy = b.y - a.y, dist = Math.hypot(dx, dy) || 0.1;
        const minD = a.r + b.r + 1.9;
        if (dist < minD) {
          const push = (minD - dist) * 0.55;
          if (!a.space) { a.x -= (dx / dist) * push; a.y -= (dy / dist) * push; }
          if (!b.space) { b.x += (dx / dist) * push; b.y += (dy / dist) * push; }
        }
      }
    }
    for (const h of heroes) {
      if (h.space) continue;
      h.x += (h.ax - h.x) * 0.055;
      h.y += (h.ay - h.y) * 0.055;
      h.x = Math.max(h.r + 4, Math.min(W - h.r - 4, h.x));
      h.y = Math.max(h.r + 4, Math.min(H - h.r - 4, h.y));
    }
  }

  for (let iter = 0; iter < 420; iter++) {
    for (const d of dots) {
      if (d.space) continue;
      for (const h of heroes) {
        const dx = d.x - h.x, dy = d.y - h.y, dist = Math.hypot(dx, dy) || 0.1;
        const minD = d.r + h.r + 2.0;
        if (dist < minD) {
          const push = (minD - dist) * 0.65;
          d.x += (dx / dist) * push; d.y += (dy / dist) * push;
        }
      }
    }
    for (let i = 0; i < dots.length; i++) {
      for (let j = i + 1; j < dots.length; j++) {
        const a = dots[i], b = dots[j];
        const dx = b.x - a.x, dy = b.y - a.y, dist = Math.hypot(dx, dy) || 0.1;
        const minD = a.r + b.r + 1.8;
        if (dist < minD) {
          const push = (minD - dist) * 0.55;
          if (!a.space) { a.x -= (dx / dist) * push; a.y -= (dy / dist) * push; }
          if (!b.space) { b.x += (dx / dist) * push; b.y += (dy / dist) * push; }
        }
      }
    }
    for (const d of dots) {
      if (d.space) continue;
      d.x += (d.ax - d.x) * 0.04;
      d.y += (d.ay - d.y) * 0.04;
      d.x = Math.max(d.r + 3, Math.min(W - d.r - 3, d.x));
      d.y = Math.max(d.r + 3, Math.min(H - d.r - 3, d.y));
    }
  }

  const all = [...heroes, ...dots];
  let minGap = Infinity;
  for (let i = 0; i < all.length; i++) {
    for (let j = i + 1; j < all.length; j++) {
      const g = Math.hypot(all[j].x - all[i].x, all[j].y - all[i].y) - (all[i].r + all[j].r);
      if (g < minGap) minGap = g;
    }
  }
  console.log(`ATLAS_AUDIT: ${all.length} markers (10 numbered + 24 dots), minGap=${minGap.toFixed(2)}px`);

  const spCn = heroes.find((p) => p.space === 'cn');
  const spUs = dots.find((p) => p.space === 'us');
  const [bjX, bjY] = proj(116.4, 40.0);
  const [vbX, vbY] = proj(-120.6, 34.7);

  const graticule = [];
  for (const lat of [-30, 0, 30, 60]) {
    const gpts = [];
    for (let lon = -180; lon <= 180; lon += 10) gpts.push(proj(lon, lat).map((v) => v.toFixed(1)).join(','));
    graticule.push(`<polyline points="${gpts.join(' ')}" fill="none" stroke="${lat === 0 ? '#90B5D6' : '#BFD6EA'}" stroke-width="${lat === 0 ? 0.85 : 0.5}" stroke-dasharray="${lat === 0 ? '4,3' : '2,3'}"/>`);
  }
  for (const lon of [-120, -60, 0, 60, 120]) {
    const gpts = [];
    for (let lat = -56; lat <= 76; lat += 10) gpts.push(proj(lon, lat).map((v) => v.toFixed(1)).join(','));
    graticule.push(`<polyline points="${gpts.join(' ')}" fill="none" stroke="#BFD6EA" stroke-width="0.5" stroke-dasharray="2,3"/>`);
  }

  const spaceSvg = `
    <path d="M${bjX.toFixed(1)},${bjY.toFixed(1)} Q${((bjX + spCn.x) / 2).toFixed(1)},${(Math.min(bjY, spCn.y) - 9).toFixed(1)} ${spCn.x.toFixed(1)},${spCn.y.toFixed(1)}" fill="none" stroke="${RC.space}" stroke-width="1.2" stroke-dasharray="2.5,2"/>
    <g transform="translate(${spCn.x.toFixed(1)},${spCn.y.toFixed(1)})">
      <circle r="12.0" fill="#081224" fill-opacity="0.93" stroke="${RC.spaceDark}" stroke-width="1.15"/>
      <ellipse rx="9.8" ry="3.7" transform="rotate(-22)" fill="none" stroke="#BAE6FD" stroke-width="0.8" stroke-dasharray="2,1.5"/>
    </g>
    <path d="M${vbX.toFixed(1)},${vbY.toFixed(1)} Q${((vbX + spUs.x) / 2).toFixed(1)},${(Math.min(vbY, spUs.y) - 5).toFixed(1)} ${spUs.x.toFixed(1)},${spUs.y.toFixed(1)}" fill="none" stroke="${RC.space}" stroke-width="1.1" stroke-dasharray="2.5,2"/>
    <g transform="translate(${spUs.x.toFixed(1)},${spUs.y.toFixed(1)})">
      <circle r="6.8" fill="#081224" fill-opacity="0.92" stroke="${RC.spaceDark}" stroke-width="1.0"/>
      <ellipse rx="5.5" ry="2.2" transform="rotate(20)" fill="none" stroke="#BAE6FD" stroke-width="0.65" stroke-dasharray="1.8,1.2"/>
    </g>
  `;

  const wireSvg = dots.map((d) =>
    `<circle cx="${d.x.toFixed(1)}" cy="${d.y.toFixed(1)}" r="${d.r}" fill="${d.color}" stroke="#FFFFFF" stroke-width="0.95"/>`
  ).join('');

  const heroSvg = heroes.map((h) => `
    <g transform="translate(${h.x.toFixed(1)},${h.y.toFixed(1)})">
      ${h.space ? '' : `<circle r="${(h.r + 1.5).toFixed(1)}" fill="${h.color}" opacity="0.24"/>`}
      <circle r="${h.r.toFixed(1)}" fill="${h.color}" stroke="#FFFFFF" stroke-width="1.25"/>
      <text y="2.7" text-anchor="middle" fill="#FFFFFF" font-family="'Noto Sans', sans-serif" font-size="${h.num >= 10 ? 7.2 : 8.0}" font-weight="900">${h.num}</text>
    </g>
  `).join('');

  return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="sea7F" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#C6DDF0"/>
        <stop offset="50%" stop-color="#DFECF8"/>
        <stop offset="100%" stop-color="#C6DDF0"/>
      </linearGradient>
    </defs>
    <rect width="${W}" height="${H}" fill="url(#sea7F)"/>
    ${graticule.join('')}
    <path d="${landParts.join(' ')}" fill="#E6DFCA" stroke="#7A90A6" stroke-width="0.65" stroke-linejoin="round"/>
    ${spaceSvg}
    ${wireSvg}
    ${heroSvg}
  </svg>`;
}

const timelineEvents = [
  { time: '03:59', label: 'Tianwen-2', color: RC.spaceDark },
  { time: '08:00', label: 'Gambia Polls', color: '#22C55E' },
  { time: '14:00', label: 'Hadjar Pole', color: '#EF4444' },
  { time: '15:46', label: 'ZNPP Grid', color: '#3B82F6' },
  { time: '19:17', label: 'Fort Hood', color: '#A855F7' },
  { time: '21:00', label: 'SpaceX Launch', color: RC.spaceDark },
  { time: '23:06', label: 'Texas Tornado', color: '#A855F7' },
];

const row1Heroes = [
  {
    num: 1, color: RC.europe, kicker: 'UKRAINE · WAR & ENERGY', src: 'Al Jazeera · Kyiv Ind.',
    img: ART.kyiv, pos: 'center 8%',
    head: 'Russian Barrage Hits<br>Kyiv &amp; Kaniv Dam',
    deck: 'All 25 Kh-101 missiles & 92+ drones downed; ballistic hits kill 12 nationwide & halt Kaniv Dam bridge traffic.'
  },
  {
    num: 2, color: RC.space, kicker: 'SPACE · CHINA', src: 'CNSA · Xinhua',
    img: ART.tianwen2, pos: 'center 42%',
    head: 'Tianwen-2 Samples<br>Asteroid Kamo’oalewa',
    deck: '03:59 UTC touchdown makes China the third nation ever to sample an asteroid.'
  },
];

const row2Leads = [
  {
    num: 3, color: RC.africa, kicker: 'THE GAMBIA · ELECTION', src: 'APA · Standard',
    img: ART.gambia, pos: 'center 18%',
    head: 'Barrow Leads Partial<br>Marble-Ballot Tally',
    deck: 'Dec 5 polls (08:00–17:00 UTC): Barrow leads Darboe in partial 53-seat tally; final pending.'
  },
  {
    num: 4, color: RC.asia, kicker: 'PAKISTAN · SECURITY', src: 'AP · Al Jazeera',
    img: ART.rekodiq, pos: 'center 22%',
    head: 'Reko Diq Siege Ends:<br>1,000+ Staff Freed',
    deck: 'Dec 5 raid kills 7 militants; 8 hostages & 1 soldier dead; Barrick halts mining.'
  },
  {
    num: 5, color: RC.asia, kicker: 'CHINA · DISASTER', src: 'AP · SCMP',
    img: ART.tunnel, pos: 'center 42%',
    head: 'Fujian Tunnel Fire<br>Toll Confirmed at 26',
    deck: 'Official toll reaches 26 on Dec 5 after Jikeng tunnel truck-bus fire; 5 detained.'
  },
  {
    num: 6, color: RC.mideast, kicker: 'QATAR · DOHA FORUM', src: 'UN · Doha News',
    img: ART.doha, pos: 'center 44%',
    head: 'Guterres Slams Gaza<br>War at Doha Forum',
    deck: 'At Dec 5 opening, UN chief condemns Gaza campaign as "collective punishment."'
  },
];

const row3Leads = [
  {
    num: 7, color: RC.americas, kicker: 'USA · MILITARY JUSTICE', src: 'U.S. Army · PBS',
    img: ART.forthood, pos: 'center 46%',
    head: 'U.S. Executes Fort<br>Hood Shooter Hasan',
    deck: '19:17 UTC firing squad — first U.S. military execution since 1961.'
  },
  {
    num: 8, color: RC.americas, kicker: 'BRAZIL · JUDICIARY', src: 'Ag. Brasil · UOL',
    img: ART.brazil, pos: 'center 42%',
    head: 'Supreme Court 5–0 on<br>Bolsonaro 27-Yr Cut',
    deck: 'Court reaches 5–0 on Dec 5 (needs 6) to uphold sentence-reduction law.'
  },
  {
    num: 9, color: RC.mideast, kicker: 'ABU DHABI · F1 POLE', src: 'Formula1.com',
    img: ART.hadjar, pos: 'center 52%',
    head: 'Hadjar Takes Maiden<br>F1 Pole at Finale',
    deck: 'Red Bull’s Isack Hadjar clocks 1:23.956 in Dec 5 qualifying (14:00 UTC).'
  },
  {
    num: 10, color: RC.oceania, kicker: 'AUSTRALIA · CLIMATE', src: 'Guardian · Tas.',
    img: ART.ausfire, pos: 'center 22%',
    head: '46°C Heat & 17,420-ha<br>Flinders Island Fire',
    deck: 'Dec 5 heatwave (41–46°C) fuels uncontrolled blaze across >10% of island.'
  },
];

const wireCols = [
  {
    title: 'EUROPE & MIDDLE EAST · 8',
    grad: `linear-gradient(90deg, ${RC.europe} 0%, ${RC.europe} 62.5%, ${RC.mideast} 62.5%, ${RC.mideast} 100%)`,
    items: [
      { color: RC.europe, tag: 'UKRAINE', text: 'IAEA truce restores ZNPP 330 kV line at 15:46 UTC.', src: 'IAEA' },
      { color: RC.europe, tag: 'FRANCE', text: 'FM vows in Estonia to halve Russian tourist visas.', src: 'Kyiv Post' },
      { color: RC.europe, tag: 'UK · MI6', text: 'Chief Metreweli at Doha cites 600K+ Russian dead & AI peril.', src: 'UK Gov' },
      { color: RC.europe, tag: 'ARCTIC', text: 'Russia floats out nuclear icebreaker Leningrad for Arctic LNG.', src: 'AA' },
      { color: RC.europe, tag: 'ENGLAND', text: 'Chelsea 3–0 Liverpool — biggest win over Reds since ’05.', src: 'Guardian' },
      { color: RC.mideast, tag: 'GAZA', text: 'Dec 5 storm floods 12 camps (4,000+ displaced) & Nasser ER.', src: 'UN' },
      { color: RC.mideast, tag: 'SAUDI', text: 'Houthis hit Farasan pier; coalition downs Riyadh drones.', src: 'Arab News' },
      { color: RC.mideast, tag: 'UAE · SEA', text: 'Projectile hits tanker Desh Viraat; 33 crew safe.', src: 'UKMTO' },
    ]
  },
  {
    title: 'AMERICAS, SPACE & AFRICA · 8',
    grad: `linear-gradient(90deg, ${RC.space} 0%, ${RC.space} 12.5%, ${RC.americas} 12.5%, ${RC.americas} 62.5%, ${RC.africa} 62.5%, ${RC.africa} 100%)`,
    items: [
      { color: RC.space, tag: 'SPACEX', text: 'Falcon 9 orbits NROL-132 satellites (21:00 UTC); B1088 lands.', src: 'Spaceflight Now' },
      { color: RC.americas, tag: 'CANADA', text: 'PM Mark Carney named 2027 Charlemagne laureate — first Canadian.', src: 'CBC' },
      { color: RC.americas, tag: 'USA · AI', text: 'Anthropic & OpenAI Dec 5 pledge speeds post-quantum crypto.', src: 'Guardian' },
      { color: RC.americas, tag: 'U.S. STORMS', text: 'Texas tornado (23:06 UTC) hits 10+ homes; Colorado snow shuts I-70.', src: 'CBS' },
      { color: RC.americas, tag: 'VENEZUELA', text: 'Mobs stone Machado convoy; press vans damaged.', src: 'AA' },
      { color: RC.africa, tag: 'KENYA · BANK', text: 'Standard Chartered halts digital banking in Kenya & Asia.', src: 'Bank · MAS' },
      { color: RC.africa, tag: 'DR CONGO', text: 'US/EU bloc condemns South Kivu push on Uvira.', src: 'State' },
      { color: RC.africa, tag: 'SUDAN', text: 'RSF drone strikes Wad al-Mahi homes in Blue Nile.', src: 'Sudan Tr.' },
    ]
  },
  {
    title: 'ASIA, TRADE & OCEANIA · 8',
    grad: `linear-gradient(90deg, ${RC.asia} 0%, ${RC.asia} 87.5%, ${RC.oceania} 87.5%, ${RC.oceania} 100%)`,
    items: [
      { color: RC.asia, tag: 'S. KOREA', text: 'Seoul announces Dec 5 restart of Mercosur FTA talks.', src: 'KHerald' },
      { color: RC.asia, tag: 'JAPAN', text: 'Hokkaido protests missiles as U.S. urges ¥70T defense.', src: 'Kyodo' },
      { color: RC.asia, tag: 'ASEAN', text: 'Singapore & Malaysia sign Johor Strait & nuclear-safety pacts.', src: 'PMO' },
      { color: RC.asia, tag: 'UZBEKISTAN', text: 'UN FAO marks World Soil Day (Dec 5) in Tashkent.', src: 'UN FAO' },
      { color: RC.asia, tag: 'UNESCO', text: 'Xiamen summit closes Dec 5, adding 60 traditions.', src: 'UNESCO' },
      { color: RC.asia, tag: 'INDIA', text: 'SpiceJet halts flights Dec 5–10 amid cash & fuel crunch.', src: 'Ind. Exp.' },
      { color: RC.asia, tag: 'INDONESIA', text: 'Mt. Semeru erupts Dec 5: 1 km ash & flows (Alert Level 3).', src: 'PVMBG' },
      { color: RC.oceania, tag: 'N. ZEALAND', text: 'Wairarapa recount confirms 71-vote Labour hold.', src: '1News' },
    ]
  }
];

const mapSvg = buildNumberedAtlasSvg(356, 156);

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1024px; height: 1024px; overflow: hidden;
    background: #F7F3E9; color: #081224;
    font-family: 'Noto Sans', sans-serif; -webkit-font-smoothing: antialiased;
  }
  .page { width: 1024px; height: 1024px; display: flex; flex-direction: column; background: #F7F3E9; }

  .masthead {
    height: 56px; background: linear-gradient(135deg, #081224 0%, #132645 100%);
    border-bottom: 3px solid #C81E1E; padding: 0 14px;
    display: flex; align-items: center; justify-content: space-between; flex-shrink: 0;
  }
  .m-left { display: flex; align-items: center; gap: 10px; }
  .sat-pill {
    background: #C81E1E; color: #FFFFFF; font-size: 10.6px; font-weight: 900;
    letter-spacing: 1.4px; padding: 4.5px 8px; line-height: 1;
  }
  .date-main {
    font-family: 'Noto Serif Display', 'Noto Serif', serif;
    font-size: 42px; font-weight: 900; color: #FFFFFF; line-height: 0.92; letter-spacing: -0.6px; white-space: nowrap;
  }
  .m-right { text-align: right; }
  .brand-kicker {
    font-family: 'Noto Serif Display', 'Noto Serif', serif;
    font-size: 19.5px; font-weight: 900; color: #FDE68A; letter-spacing: 0.45px; line-height: 1.0;
  }
  .brand-meta { font-size: 9.8px; font-weight: 800; letter-spacing: 0.45px; color: #F1F5F9; margin-top: 2px; }

  .row1 {
    height: 214px; display: grid; grid-template-columns: 356px 312px 356px;
    border-bottom: 1.5px solid #081224; background: #FFFFFF; flex-shrink: 0;
  }
  .r1-card { display: flex; flex-direction: column; border-right: 1.5px solid #BFB59E; overflow: hidden; }
  .r1-art { position: relative; height: 118px; width: 100%; overflow: hidden; border-bottom: 1.5px solid #081224; flex-shrink: 0; }
  .r1-art img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .r1-copy { flex: 1; padding: 4px 10px; display: flex; flex-direction: column; justify-content: center; gap: 2px; }
  .kicker-row { display: flex; align-items: baseline; justify-content: space-between; gap: 4px; }
  .kicker { font-size: 9.6px; font-weight: 900; letter-spacing: 0.5px; line-height: 1; text-transform: uppercase; }
  .k-src { font-size: 9.2px; font-weight: 700; color: #334155; white-space: nowrap; }
  .r1-h { font-family: 'Noto Serif', serif; font-size: 18.6px; font-weight: 900; line-height: 1.05; color: #081224; letter-spacing: -0.35px; }
  .r1-deck { font-size: 11.4px; font-weight: 500; line-height: 1.15; color: #152236; }
  .cat-bar { position: absolute; top: 0; left: 0; height: 3.5px; width: 100%; }
  .num-pin {
    position: absolute; top: 6px; left: 6px; width: 20px; height: 20px; border-radius: 50%;
    color: #FFFFFF; font-size: 10.6px; font-weight: 900; border: 1.6px solid #FFFFFF;
    display: flex; align-items: center; justify-content: center;
    box-shadow: 0 1px 3px rgba(0,0,0,0.55);
  }

  .atlas-panel { display: flex; flex-direction: column; background: #081224; overflow: hidden; }
  .atlas-hdr {
    height: 20px; background: #081224; color: #FDE68A; padding: 0 9px;
    display: flex; align-items: center; justify-content: space-between;
    font-size: 9.2px; font-weight: 900; letter-spacing: 0.55px; flex-shrink: 0;
  }
  .atlas-map { height: 156px; width: 356px; overflow: hidden; flex-shrink: 0; }
  .atlas-map svg { display: block; width: 100%; height: 100%; }
  .atlas-leg {
    height: 38px; background: #0E1D38; color: #F8FAFC; padding: 3px 10px;
    display: flex; flex-direction: column; justify-content: center; gap: 3px;
    font-size: 9.6px; font-weight: 800; flex-shrink: 0;
  }
  .leg-row { display: flex; align-items: center; justify-content: space-between; }
  .leg-it { display: inline-flex; align-items: center; gap: 3.5px; white-space: nowrap; }
  .leg-dot { width: 7.5px; height: 7.5px; border-radius: 50%; display: inline-block; }

  .utc-wrap { height: 56px; display: flex; flex-direction: column; flex-shrink: 0; border-bottom: 2px solid #081224; }
  .utc-bar {
    height: 38px; background: #081224; padding: 0 10px;
    display: flex; align-items: center; gap: 8px; flex-shrink: 0;
  }
  .utc-badge {
    background: #C81E1E; color: #FFFFFF; font-size: 9.2px; font-weight: 900;
    letter-spacing: 0.55px; padding: 3.5px 6.5px; line-height: 1.05; text-align: center;
    flex-shrink: 0; border-radius: 2px;
  }
  .utc-track {
    flex: 1; position: relative; display: grid; grid-template-columns: repeat(7, 1fr);
    align-items: center; gap: 4px;
  }
  .utc-track::before {
    content: ''; position: absolute; left: 16px; right: 16px; top: 7px; height: 2px;
    background: rgba(203, 213, 225, 0.55); z-index: 0;
  }
  .utc-node { position: relative; z-index: 1; display: flex; flex-direction: column; align-items: center; text-align: center; }
  .utc-top { display: flex; align-items: center; gap: 4px; background: #081224; padding: 0 4px; }
  .utc-dot { width: 8.5px; height: 8.5px; border-radius: 50%; border: 1.5px solid #FFFFFF; flex-shrink: 0; }
  .utc-time { font-family: 'Noto Mono', monospace; font-size: 12.8px; font-weight: 900; color: #FEF08A; line-height: 1.05; }
  .utc-lbl { font-size: 9.9px; font-weight: 800; color: #FFFFFF; line-height: 1.1; white-space: nowrap; margin-top: 1px; }

  .date-check {
    height: 18px; background: #132645; border-top: 1px solid rgba(253, 230, 138, 0.35);
    padding: 0 12px; display: flex; align-items: center; justify-content: space-between;
    font-size: 8.9px; font-weight: 800; color: #E2E8F0; letter-spacing: 0.25px; flex-shrink: 0;
  }
  .dc-tag {
    background: #FDE68A; color: #081224; font-weight: 900; padding: 0.5px 5px;
    border-radius: 2px; margin-right: 6px; font-size: 8.4px; letter-spacing: 0.5px;
  }

  .row4 {
    height: 172px; display: grid; grid-template-columns: repeat(4, 1fr);
    border-bottom: 1.5px solid #BFB59E; background: #FFFFFF; flex-shrink: 0;
  }
  .row4.last-row4 { border-bottom: 2px solid #081224; }
  .c4 { display: flex; flex-direction: column; border-right: 1px solid #C8BFA8; overflow: hidden; }
  .c4:last-child { border-right: none; }
  .c4-art { position: relative; height: 84px; width: 100%; overflow: hidden; border-bottom: 1.5px solid #081224; flex-shrink: 0; }
  .c4-art img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .c4-copy { flex: 1; padding: 3px 8px; display: flex; flex-direction: column; justify-content: center; gap: 1.5px; }
  .c4-kicker { font-size: 9.2px; font-weight: 900; letter-spacing: 0.35px; line-height: 1; }
  .c4-h { font-family: 'Noto Serif', serif; font-size: 15.2px; font-weight: 900; line-height: 1.06; color: #081224; letter-spacing: -0.3px; }
  .c4-deck { font-size: 11.1px; font-weight: 500; line-height: 1.13; color: #152236; }

  .wire-grid {
    height: 334px; display: grid; grid-template-columns: repeat(3, 1fr);
    background: #F7F3E9; flex-shrink: 0;
  }
  .wire-col { display: flex; flex-direction: column; border-right: 1px solid #BFB59E; overflow: hidden; }
  .wire-col:last-child { border-right: none; }
  .wire-hdr {
    height: 20px; display: flex; align-items: center; padding: 0 9px;
    color: #FFFFFF; font-size: 10.0px; font-weight: 900; letter-spacing: 0.65px; flex-shrink: 0;
  }
  .wire-list { flex: 1; display: grid; grid-template-rows: repeat(8, 1fr); }
  .w-item {
    padding: 1px 8.5px; border-bottom: 1px solid #DFD7C4; border-left: 4px solid transparent;
    display: flex; align-items: center; overflow: hidden; background: #FFFFFF;
  }
  .w-item:nth-child(even) { background: #FAF7EF; }
  .w-item:last-child { border-bottom: none; }
  .w-text { font-family: 'Noto Sans', sans-serif; font-size: 12.1px; font-weight: 500; line-height: 1.17; color: #081224; }
  .w-pre { font-size: 10.6px; font-weight: 900; letter-spacing: 0.14px; margin-right: 3.5px; }
  .w-src { font-size: 9.6px; font-weight: 700; color: #334155; white-space: nowrap; }

  .footer {
    height: 20px; background: #081224; color: #E2E8F0; padding: 0 13px;
    display: flex; align-items: center; justify-content: space-between;
    font-family: 'Noto Mono', 'DejaVu Sans Mono', monospace;
    font-size: 9.1px; font-weight: 700; flex-shrink: 0;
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
      <div class="brand-meta">34 VERIFIED STORIES · 00:00–23:59 UTC · ALL 6 CONTINENTS + SPACE</div>
    </div>
  </header>

  <section class="row1">
    ${row1Heroes.map((h) => `
      <article class="r1-card">
        <div class="r1-art">
          <img src="${h.img}" style="object-position:${h.pos}" alt=""/>
          <span class="cat-bar" style="background:${h.color}"></span>
          <span class="num-pin" style="background:${h.color}">${h.num}</span>
        </div>
        <div class="r1-copy">
          <div class="kicker-row">
            <span class="kicker" style="color:${h.color}">${h.kicker}</span>
            <span class="k-src">${h.src}</span>
          </div>
          <h2 class="r1-h">${h.head}</h2>
          <p class="r1-deck">${h.deck}</p>
        </div>
      </article>
    `).join('')}
    <div class="atlas-panel">
      <div class="atlas-hdr"><span>WORLD STORY ATLAS</span><span style="color:#CBD5E1">①–⑩ LEADS · • 24 WIRE</span></div>
      <div class="atlas-map">${mapSvg}</div>
      <div class="atlas-leg">
        <div class="leg-row">
          <span class="leg-it"><span class="leg-dot" style="background:#3B82F6"></span>EUR 6</span>
          <span class="leg-it"><span class="leg-dot" style="background:#EF4444"></span>M.EAST 5</span>
          <span class="leg-it"><span class="leg-dot" style="background:#22C55E"></span>AFR 4</span>
          <span class="leg-it"><span class="leg-dot" style="background:#A855F7"></span>AMER 6</span>
        </div>
        <div class="leg-row">
          <span class="leg-it"><span class="leg-dot" style="background:#F97316"></span>ASIA 9</span>
          <span class="leg-it"><span class="leg-dot" style="background:#14B8A6"></span>OCE 2</span>
          <span class="leg-it"><span class="leg-dot" style="background:${RC.spaceDark}"></span>SPACE 2</span>
          <span style="color:#FEF08A;font-weight:900">TOTAL 34</span>
        </div>
      </div>
    </div>
  </section>

  <section class="utc-wrap">
    <div class="utc-bar">
      <div class="utc-badge">24H UTC<br>5 DEC</div>
      <div class="utc-track">
        ${timelineEvents.map((ev) => `
          <div class="utc-node">
            <div class="utc-top"><span class="utc-dot" style="background:${ev.color}"></span><span class="utc-time">${ev.time}</span></div>
            <div class="utc-lbl">${ev.label}</div>
          </div>
        `).join('')}
      </div>
    </div>
    <div class="date-check">
      <span><span class="dc-tag">DATE CHECK</span>EVERY EVENT ANCHORED TO SAT 5 DEC 2026 MILESTONES · MULTI-DAY STORIES DATED TO 5 DEC BREAKING TURNS</span>
      <span style="color:#FDE68A">WORLD SOIL DAY · DEC 5</span>
    </div>
  </section>

  <section class="row4">
    ${row2Leads.map((h) => `
      <article class="c4">
        <div class="c4-art">
          <img src="${h.img}" style="object-position:${h.pos}" alt=""/>
          <span class="cat-bar" style="background:${h.color}"></span>
          <span class="num-pin" style="background:${h.color}">${h.num}</span>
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
          <span class="num-pin" style="background:${h.color}">${h.num}</span>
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
    <span><span class="gold">SAT 5 DEC 2026</span> · 10 NUMBERED ILLUSTRATED LEADS + WORLD STORY ATLAS + 24 SOURCED DISPATCHES</span>
    <span>ALL 6 CONTINENTS + SPACE</span>
  </footer>
</div>
<script>
(() => {
  const issues = [];
  for (const el of document.querySelectorAll('.r1-card, .r1-copy, .c4, .c4-copy, .w-item, .utc-node, .date-check, .masthead, .footer')) {
    if (el.scrollWidth > el.clientWidth + 1) issues.push('W:' + el.innerText.replace(/\\s+/g,' ').slice(0,38) + '(' + el.scrollWidth + '>' + el.clientWidth + ')');
    if (el.scrollHeight > el.clientHeight + 1) issues.push('H:' + el.innerText.replace(/\\s+/g,' ').slice(0,38) + '(' + el.scrollHeight + '>' + el.clientHeight + ')');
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
