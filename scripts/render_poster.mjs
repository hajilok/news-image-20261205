#!/usr/bin/env node
// Reproducible front-page atlas broadsheet compositor for Saturday, 5 December 2026 (`news-image-20261205`).
// Oxford Navy date-first masthead + true 2.45:1 labeled Natural Earth 110m world atlas (28 declustered pins
// + 6 collision-verified ocean callouts) + 7 bespoke zero-text editorial lead illustrations + 21 bold-headlined
// primary-sourced regional dispatches across all 6 inhabited continents.

import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ART_DIR = resolve(REPO_ROOT, process.argv[2] || 'assets');
const GEOJSON_PATH = resolve(REPO_ROOT, process.argv[3] || 'assets/ne_110m_land.geojson');
const OUT_PNG = resolve(REPO_ROOT, process.argv[4] || 'entry.png');
const TMP_DIR = '/tmp/news20261205';
const TMP_HTML = resolve(TMP_DIR, 'final_r3_poster.html');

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
  rekodiq: loadIllustrationUri('art_r2_rekodiq.jpg'),
  tunnel: loadIllustrationUri('art_r3_tunnel.jpg'),
  forthood: loadIllustrationUri('art_r2_forthood.jpg'),
  doha: loadIllustrationUri('art_r2_doha.jpg'),
  hadjar: loadIllustrationUri('art_r3_hadjar.jpg'),
};

const RC = {
  europe: '#1D4ED8',
  mideast: '#B91C1C',
  africa: '#15803D',
  americas: '#6D28D9',
  asia: '#C2410C',
  oceania: '#0F766E',
};

// 28 Verified Saturday, 5 December 2026 Pins (Europe 4, M.East 6, Africa 4, Americas 5, Asia 6, Oceania 3)
const PINS = [
  { id: 1, lon: 31.4, lat: 49.8, color: RC.europe, lead: true },     // Kyiv / Kaniv, Ukraine
  { id: 2, lon: -16.6, lat: 13.5, color: RC.africa, lead: true },    // Banjul, The Gambia
  { id: 3, lon: 62.0, lat: 29.1, color: RC.asia, lead: true },       // Reko Diq, Pakistan
  { id: 4, lon: 120.2, lat: 27.3, color: RC.asia, lead: true },      // Fuding, Fujian, China
  { id: 5, lon: -97.8, lat: 31.1, color: RC.americas, lead: true },  // Fort Hood, Texas
  { id: 6, lon: 51.5, lat: 25.3, color: RC.mideast, lead: true },    // Doha, Qatar
  { id: 7, lon: 54.6, lat: 24.5, color: RC.mideast, lead: true },    // Abu Dhabi, UAE
  { id: 8, lon: 13.4, lat: 52.5, color: RC.europe },                 // E5 / EU-Russia talks
  { id: 9, lon: 12.5, lat: 41.9, color: RC.europe },                 // Rome, Italy
  { id: 10, lon: -0.1, lat: 51.5, color: RC.europe },                // London, England
  { id: 11, lon: 42.1, lat: 16.7, color: RC.mideast },               // Farasan Port, Saudi Arabia
  { id: 12, lon: 56.6, lat: 25.1, color: RC.mideast },               // Fujairah, UAE
  { id: 13, lon: 36.3, lat: 33.5, color: RC.mideast },               // Damascus, Syria
  { id: 14, lon: 34.4, lat: 31.4, color: RC.mideast },               // Gaza
  { id: 15, lon: -96.8, lat: 32.8, color: RC.americas },             // US South / Colorado storm
  { id: 16, lon: -77.0, lat: 38.9, color: RC.americas },             // Washington DC
  { id: 17, lon: -46.0, lat: -13.5, color: RC.americas },            // Brasília / Central-East Brazil
  { id: 18, lon: -74.1, lat: 4.7, color: RC.americas },              // Bogotá, Colombia
  { id: 19, lon: 8.9, lat: 9.6, color: RC.africa },                  // Plateau State, Nigeria
  { id: 20, lon: 28.4, lat: 12.7, color: RC.africa },                // West Kordofan, Sudan
  { id: 21, lon: 28.9, lat: -3.2, color: RC.africa },                // South Kivu, DR Congo
  { id: 22, lon: 77.2, lat: 28.6, color: RC.asia },                  // New Delhi, India
  { id: 23, lon: 112.9, lat: -8.1, color: RC.asia },                 // Mt. Semeru, Indonesia
  { id: 24, lon: 103.8, lat: 1.4, color: RC.asia },                  // Singapore / Malaysia
  { id: 25, lon: 139.7, lat: 35.7, color: RC.asia },                 // Tokyo, Japan
  { id: 26, lon: 149.1, lat: -35.3, color: RC.oceania },             // Canberra, Australia
  { id: 27, lon: 178.4, lat: -18.1, color: RC.oceania },             // Suva, Fiji
  { id: 28, lon: 175.6, lat: -41.0, color: RC.oceania },             // Wairarapa, New Zealand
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
    const y = 7 + ((76 - lat) / 132) * (H - 30);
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

  const nodes = PINS.map((p) => {
    const [ax, ay] = proj(p.lon, p.lat);
    return { ...p, ax, ay, x: ax, y: ay, r: p.lead ? 7.3 : 5.8 };
  });
  for (let iter = 0; iter < 420; iter++) {
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j];
        let dx = b.x - a.x, dy = b.y - a.y, dist = Math.hypot(dx, dy);
        const minDist = a.r + b.r + 2.6;
        if (dist < 0.01) { dx = (i % 2 ? 0.5 : -0.5); dy = (j % 2 ? 0.5 : -0.5); dist = Math.hypot(dx, dy); }
        if (dist < minDist) {
          const push = (minDist - dist) * 0.54;
          a.x -= (dx / dist) * push; a.y -= (dy / dist) * push;
          b.x += (dx / dist) * push; b.y += (dy / dist) * push;
        }
      }
    }
    for (const n of nodes) {
      n.x += (n.ax - n.x) * 0.036;
      n.y += (n.ay - n.y) * 0.036;
      n.x = Math.max(n.r + 3, Math.min(W - n.r - 3, n.x));
      n.y = Math.max(n.r + 3, Math.min(H - 25 - n.r, n.y));
    }
  }
  for (let iter = 0; iter < 200; iter++) {
    let moved = false;
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j];
        const dx = b.x - a.x, dy = b.y - a.y, dist = Math.hypot(dx, dy) || 0.01;
        const minDist = a.r + b.r + 2.3;
        if (dist < minDist) {
          const push = (minDist - dist) * 0.52;
          a.x -= (dx / dist) * push; a.y -= (dy / dist) * push;
          b.x += (dx / dist) * push; b.y += (dy / dist) * push;
          moved = true;
        }
      }
    }
    for (const n of nodes) {
      n.x = Math.max(n.r + 3, Math.min(W - n.r - 3, n.x));
      n.y = Math.max(n.r + 3, Math.min(H - 25 - n.r, n.y));
    }
    if (!moved) break;
  }

  let minGap = Infinity;
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const g = Math.hypot(nodes[j].x - nodes[i].x, nodes[j].y - nodes[i].y) - (nodes[i].r + nodes[j].r);
      if (g < minGap) minGap = g;
    }
  }

  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const callouts = [
    { id: 5, text: 'TEXAS', x: 38, y: 108, color: RC.americas },
    { id: 1, text: 'KYIV DAM', x: 294, y: 18, color: RC.europe },
    { id: 2, text: 'GAMBIA', x: 214, y: 147, color: RC.africa },
    { id: 6, text: 'DOHA · F1', x: 332, y: 147, color: RC.mideast },
    { id: 3, text: 'REKO DIQ', x: 382, y: 34, color: RC.asia },
    { id: 4, text: 'FUJIAN', x: 440, y: 92, color: RC.asia },
  ];

  const colIssues = [];
  const boxes = callouts.map((c) => {
    const w = c.text.length * 6.3 + 10;
    const h = 15;
    return { ...c, w, h, x1: c.x - w / 2, y1: c.y - h / 2, x2: c.x + w / 2, y2: c.y + h / 2 };
  });
  for (const b of boxes) {
    if (b.x1 < 2 || b.x2 > W - 2 || b.y1 < 2 || b.y2 > H - 22) colIssues.push(`OUT_OF_BOUNDS:${b.text}`);
    for (const n of nodes) {
      const cx = Math.max(b.x1, Math.min(n.x, b.x2));
      const cy = Math.max(b.y1, Math.min(n.y, b.y2));
      const d = Math.hypot(n.x - cx, n.y - cy);
      if (d < n.r + 3.0) colIssues.push(`HIT:${b.text}->pin#${n.id}(d=${d.toFixed(1)})`);
    }
  }
  console.log('ATLAS minGap:', minGap.toFixed(2), 'px | CALLOUT_AUDIT:', colIssues.length ? colIssues.join(', ') : 'CLEAN');
  if (colIssues.length) {
    throw new Error(`Atlas callout collision detected: ${colIssues.join(', ')}`);
  }

  const calloutSvg = boxes.map((b) => {
    const n = byId[b.id];
    const tx = Math.max(b.x1, Math.min(n.x, b.x2));
    const ty = Math.max(b.y1, Math.min(n.y, b.y2));
    return `
      <line x1="${tx.toFixed(1)}" y1="${ty.toFixed(1)}" x2="${n.x.toFixed(1)}" y2="${n.y.toFixed(1)}" stroke="${b.color}" stroke-width="1.25" stroke-dasharray="2.5,2"/>
      <rect x="${b.x1.toFixed(1)}" y="${b.y1.toFixed(1)}" width="${b.w.toFixed(1)}" height="${b.h}" rx="3" fill="#FFFFFF" fill-opacity="0.97" stroke="${b.color}" stroke-width="1.25"/>
      <text x="${b.x.toFixed(1)}" y="${(b.y + 3.4).toFixed(1)}" text-anchor="middle" fill="#0C1A30" font-family="'Noto Sans', sans-serif" font-size="8.6" font-weight="900" letter-spacing="0.2">${b.text}</text>
    `;
  }).join('');

  const graticule = [];
  for (const lat of [-30, 0, 30, 60]) {
    const pts = [];
    for (let lon = -180; lon <= 180; lon += 10) pts.push(proj(lon, lat).map((v) => v.toFixed(1)).join(','));
    graticule.push(`<polyline points="${pts.join(' ')}" fill="none" stroke="${lat === 0 ? '#93B4D2' : '#BED4E8'}" stroke-width="${lat === 0 ? 0.9 : 0.55}" stroke-dasharray="${lat === 0 ? '4,3' : '2,3'}"/>`);
  }
  for (const lon of [-120, -60, 0, 60, 120]) {
    const pts = [];
    for (let lat = -56; lat <= 76; lat += 10) pts.push(proj(lon, lat).map((v) => v.toFixed(1)).join(','));
    graticule.push(`<polyline points="${pts.join(' ')}" fill="none" stroke="#BED4E8" stroke-width="0.55" stroke-dasharray="2,3"/>`);
  }

  const leaders = nodes.map((n) => {
    if (Math.hypot(n.x - n.ax, n.y - n.ay) < 3) return '';
    return `<line x1="${n.ax.toFixed(1)}" y1="${n.ay.toFixed(1)}" x2="${n.x.toFixed(1)}" y2="${n.y.toFixed(1)}" stroke="${n.color}" stroke-width="0.95" stroke-opacity="0.78"/><circle cx="${n.ax.toFixed(1)}" cy="${n.ay.toFixed(1)}" r="1.8" fill="${n.color}"/>`;
  }).join('');

  const pinSvg = nodes.map((n) => `
    <g transform="translate(${n.x.toFixed(1)},${n.y.toFixed(1)})">
      ${n.lead ? `<circle r="${(n.r + 1.9).toFixed(1)}" fill="${n.color}" opacity="0.24"/>` : ''}
      <circle r="${n.r.toFixed(1)}" fill="${n.color}" stroke="#FFFFFF" stroke-width="${n.lead ? 1.45 : 1.05}"/>
      <text y="${n.lead ? 2.8 : 2.4}" text-anchor="middle" fill="#FFFFFF" font-family="'Noto Sans', sans-serif" font-size="${n.lead ? 8.3 : 6.9}" font-weight="900">${n.id}</text>
    </g>
  `).join('');

  return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="seaR3BP" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#CBE0F2"/>
        <stop offset="55%" stop-color="#DFECF8"/>
        <stop offset="100%" stop-color="#CBE0F2"/>
      </linearGradient>
    </defs>
    <rect width="${W}" height="${H}" fill="url(#seaR3BP)"/>
    ${graticule.join('')}
    <path d="${landParts.join(' ')}" fill="#E3DDCB" stroke="#7E91A5" stroke-width="0.65" stroke-linejoin="round"/>
    ${leaders}
    ${pinSvg}
    ${calloutSvg}
    <rect x="5" y="${H - 20}" width="${W - 10}" height="16.5" rx="3" fill="#0C1A30" fill-opacity="0.96"/>
    <g font-family="'Noto Sans', sans-serif" font-size="8.0" font-weight="800" fill="#F8FAFC">
      <circle cx="15" cy="${H - 11.8}" r="3.2" fill="${RC.europe}"/><text x="21" y="${H - 9.0}">EUR 4</text>
      <circle cx="64" cy="${H - 11.8}" r="3.2" fill="${RC.mideast}"/><text x="70" y="${H - 9.0}">M.EAST 6</text>
      <circle cx="129" cy="${H - 11.8}" r="3.2" fill="${RC.africa}"/><text x="135" y="${H - 9.0}">AFR 4</text>
      <circle cx="179" cy="${H - 11.8}" r="3.2" fill="${RC.americas}"/><text x="185" y="${H - 9.0}">AMER 5</text>
      <circle cx="236" cy="${H - 11.8}" r="3.2" fill="${RC.asia}"/><text x="242" y="${H - 9.0}">ASIA 6</text>
      <circle cx="290" cy="${H - 11.8}" r="3.2" fill="${RC.oceania}"/><text x="296" y="${H - 9.0}">OCE 3</text>
      <text x="${W - 11}" y="${H - 9.0}" text-anchor="end" fill="#FDE68A" font-size="7.8">6 CONTINENTS · #1–#28</text>
    </g>
  </svg>`;
}

const heroLead = {
  id: 1, color: RC.europe, pill: 'UKRAINE · 5 DEC',
  img: ART.kyiv, pos: 'center 16%',
  head: 'Russian Ballistic Barrage Hits Kyiv & Kaniv Dam',
  sub: 'Defenses down 123 drones & 25 cruise missiles; ballistic hits kill 4 and halt Kaniv hydro dam traffic.',
  src: 'Al Jazeera · Kyiv Ind.'
};

const gridHeroes = [
  {
    id: 2, color: RC.africa, pill: 'THE GAMBIA · 5 DEC',
    img: ART.gambia, pos: 'center 30%',
    head: '1.14M Gambians Vote<br>With Glass Marbles',
    sub: 'Pres. Barrow seeks 3rd term vs 6 rivals at 1,773 drum sites.',
    src: 'Al Jazeera · AU'
  },
  {
    id: 3, color: RC.asia, pill: 'PAKISTAN · 5 DEC',
    img: ART.rekodiq, pos: 'center 22%',
    head: 'Over 1,200 Rescued<br>at Reko Diq Mine Raid',
    sub: 'Separatist raid kills 5; forces work to free ~24 hostages.',
    src: 'Guardian · CNN'
  },
  {
    id: 4, color: RC.asia, pill: 'CHINA · 5 DEC',
    img: ART.tunnel, pos: 'center 42%',
    head: 'Highway Tunnel Fire<br>Kills 26 in East China',
    sub: 'Burning truck traps bus in Fujian tunnel; 5 detained, probe set.',
    src: 'Al Jazeera · SCMP'
  },
  {
    id: 5, color: RC.americas, pill: 'TEXAS, USA · 5 DEC',
    img: ART.forthood, pos: 'center 16%',
    head: 'U.S. High Court Clears<br>Military Execution',
    sub: 'Fort Hood firing squad set 19:00 UTC after final stays denied.',
    src: 'AP · SCOTUSblog'
  },
  {
    id: 6, color: RC.mideast, pill: 'QATAR · 5 DEC · DOHA',
    img: ART.doha, pos: 'center 48%',
    head: 'Doha: UN Slams Gaza War;<br>MI6 Warns on AI & Russia',
    sub: 'Guterres blasts UNSC gridlock; MI6 cites 600K+ Russian dead.',
    src: 'UN · UK Gov'
  },
  {
    id: 7, color: RC.mideast, pill: 'ABU DHABI · 5 DEC · F1',
    img: ART.hadjar, pos: 'center 52%',
    head: 'Hadjar Takes Maiden<br>F1 Pole in Abu Dhabi',
    sub: 'Red Bull’s Hadjar clocks 1:23.956 over champion Antonelli.',
    src: 'Formula1.com'
  },
];

const columns = [
  {
    title: 'EUROPE & MIDDLE EAST · 5 DEC (7)',
    grad: `linear-gradient(90deg, ${RC.europe} 0%, ${RC.europe} 44%, ${RC.mideast} 44%, ${RC.mideast} 100%)`,
    items: [
      { id: 8, color: RC.europe, loc: 'EUROPE', head: 'Kremlin Demands Clarity on Ukraine Talks', detail: 'Peskov replies to E5–EU–NATO envoy call.', src: 'Reuters' },
      { id: 9, color: RC.europe, loc: 'ITALY', head: 'Meloni Hosts European Far-Right Summit', detail: 'Le Pen & Abascal join Rome Atreju talks.', src: 'Guardian' },
      { id: 10, color: RC.europe, loc: 'ENGLAND', head: 'Chelsea Defeats 10-Man Liverpool 3–0', detail: 'Caicedo, Emegha & Estêvão score; Barcola red.', src: 'Sky Sports' },
      { id: 11, color: RC.mideast, loc: 'SAUDI', head: 'Houthi Ballistic Missile Hits Farasan Pier', detail: 'No injuries reported; coalition downs drones.', src: 'Arab News' },
      { id: 12, color: RC.mideast, loc: 'UAE', head: 'Projectile Strikes Tanker Off Fujairah', detail: 'Hit 18 nm east 04:56 UTC; crew puts out fire.', src: 'UKMTO' },
      { id: 13, color: RC.mideast, loc: 'SYRIA', head: 'Al-Sharaa Awaits Israeli Cabinet on Pact', detail: 'Backs 1974 accord in Doha; Iran warns of risk.', src: 'Arab News' },
      { id: 14, color: RC.mideast, loc: 'GAZA', head: 'Heavy Winter Rains Flood Tent Camps', detail: 'Downpours swamp Nuseirat & Deir al-Balah.', src: 'New Arab' }
    ]
  },
  {
    title: 'AMERICAS & AFRICA · 5 DEC (7)',
    grad: `linear-gradient(90deg, ${RC.americas} 0%, ${RC.americas} 56%, ${RC.africa} 56%, ${RC.africa} 100%)`,
    items: [
      { id: 15, color: RC.americas, loc: 'US STORM', head: 'Tornado Risk & Colorado Blizzard Alerts', detail: 'Level-3 TX/South risk; snow hits I-25/I-70.', src: 'NWS · SPC' },
      { id: 16, color: RC.americas, loc: 'US', head: 'Trump Taps Mike Waltz Press Secretary', detail: 'UN envoy named WH spokesperson from Jan 1.', src: 'CNN' },
      { id: 17, color: RC.americas, loc: 'BRAZIL', head: 'Top Court 1 Vote Shy on Bolsonaro Law', detail: '5 of 10 justices back 27-yr term-cut bill.', src: 'Wash. Post' },
      { id: 18, color: RC.americas, loc: 'COLOMBIA', head: 'El Niño Forces 1.5% Grid Voltage Cut', detail: 'Low hydro dams (~72% supply) trigger curbs.', src: 'BNamericas' },
      { id: 19, color: RC.africa, loc: 'NIGERIA', head: 'Plateau Village Raids Kill Over 50', detail: 'Gunmen raid Barkin Ladi; 1,000+ homes burned.', src: 'AFP · AP' },
      { id: 20, color: RC.africa, loc: 'SUDAN', head: 'Doha $5M Famine Pact; 35 Dead in Strikes', detail: 'Aid pact as W. Kordofan drone hits kill 35.', src: 'UN · Guardian' },
      { id: 21, color: RC.africa, loc: 'DR CONGO', head: 'South Kivu Clashes Hit Ruzizi Border', detail: 'Army fights rebels by Burundi; Rwanda denies role.', src: 'Xinhua' }
    ]
  },
  {
    title: 'ASIA-PACIFIC & OCEANIA · 5 DEC (7)',
    grad: `linear-gradient(90deg, ${RC.asia} 0%, ${RC.asia} 56%, ${RC.oceania} 56%, ${RC.oceania} 100%)`,
    items: [
      { id: 22, color: RC.asia, loc: 'INDIA', head: 'SpiceJet Halts Scheduled Flights Dec 5–10', detail: 'Cash crunch shifts fleet; rivals take slots.', src: 'The Hindu' },
      { id: 23, color: RC.asia, loc: 'INDONESIA', head: 'Mt. Semeru Erupts 5 km Pyroclastic Flow', detail: 'East Java Level-III alert; Papua toll hits 62.', src: 'Malay Mail' },
      { id: 24, color: RC.asia, loc: 'ASEAN', head: 'Singapore & Malaysia Seal Nuclear Pact', detail: 'PMs Wong & Anwar sign safety & strait deals.', src: 'CNA · PMO' },
      { id: 25, color: RC.asia, loc: 'JAPAN', head: 'Host Japan Wins 5 of 7 Tokyo Judo Golds', detail: 'Murao takes −90kg; Keldiyorova beats Uta Abe.', src: 'IJF' },
      { id: 26, color: RC.oceania, loc: 'AUSTRALIA', head: 'Canberra Acts on 2 Aus. Mine Hostages', detail: 'FM Wong coordinates with Islamabad on Reko Diq.', src: 'Guardian' },
      { id: 27, color: RC.oceania, loc: 'FIJI', head: 'Australia Pledges $4M Aid; M6.4 Quake', detail: 'El Niño drought aid; 575 km-deep quake hits.', src: 'USGS · Fiji' },
      { id: 28, color: RC.oceania, loc: 'N. ZEALAND', head: 'Wairarapa Recount Confirms 71-Vote Hold', detail: 'Labour’s McAnulty wins recount 19,683–19,612.', src: '1News' }
    ]
  }
];

const atlasSvg = buildAtlasSvg(482, 196);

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
    background: #ECE7DA;
    color: #0C1A30;
    font-family: 'Noto Sans', sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  .page {
    width: 1024px;
    height: 1024px;
    display: flex;
    flex-direction: column;
    background: #ECE7DA;
  }

  .masthead {
    height: 68px;
    background: linear-gradient(135deg, #0A1628 0%, #132544 100%);
    border-bottom: 3.5px solid #DC2626;
    padding: 0 14px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
  }
  .m-left {
    display: flex;
    align-items: center;
    gap: 11px;
  }
  .sat-pill {
    background: #DC2626;
    color: #FFFFFF;
    font-size: 11px;
    font-weight: 900;
    letter-spacing: 1.4px;
    padding: 4px 9px;
    border-radius: 3px;
    line-height: 1;
    box-shadow: 0 1px 3px rgba(0,0,0,0.35);
  }
  .date-main {
    font-family: 'Noto Serif Display', 'Noto Serif', serif;
    font-size: 40px;
    font-weight: 900;
    color: #FFFFFF;
    line-height: 0.96;
    letter-spacing: -0.4px;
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
    letter-spacing: 0.4px;
    line-height: 1.05;
  }
  .brand-meta {
    font-size: 9.9px;
    font-weight: 800;
    letter-spacing: 0.85px;
    color: #E6EEF9;
    margin-top: 3px;
  }

  .main {
    flex: 1;
    padding: 5px 8px 5px 8px;
    display: flex;
    flex-direction: column;
    gap: 5px;
  }

  .row1 {
    height: 196px;
    display: grid;
    grid-template-columns: 482px 520px;
    gap: 6px;
  }
  .atlas-box {
    height: 196px;
    border: 1.5px solid #8EA5BC;
    border-radius: 4px;
    overflow: hidden;
    background: #D2E4F4;
    box-shadow: 0 1px 2px rgba(12,26,48,0.10);
  }
  .atlas-box svg { display: block; width: 100%; height: 100%; }

  .hero-main {
    background: #FFFFFF;
    border: 1px solid #CFC6B2;
    border-top: 3.5px solid #1D4ED8;
    border-radius: 4px;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    box-shadow: 0 1px 2px rgba(12,26,48,0.08);
  }
  .hm-art {
    position: relative;
    height: 122px;
    width: 100%;
    overflow: hidden;
    border-bottom: 2px solid #0C1A30;
    flex-shrink: 0;
  }
  .hm-art img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .hm-copy {
    flex: 1;
    padding: 4px 10px 4px 10px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 3px;
  }
  .hm-h {
    font-family: 'Noto Serif', serif;
    font-size: 20.0px;
    font-weight: 900;
    line-height: 1.2;
    color: #0C1A30;
    letter-spacing: -0.35px;
    white-space: nowrap;
  }
  .hm-sub {
    font-size: 11.1px;
    font-weight: 500;
    line-height: 1.22;
    color: #273447;
  }
  .src-inline {
    font-weight: 800;
    color: #0C1A30;
    font-size: 10.2px;
    white-space: nowrap;
  }

  .art-pill {
    position: absolute;
    top: 6px;
    left: 6px;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    background: rgba(10, 22, 40, 0.92);
    color: #FFFFFF;
    padding: 2px 7px 2px 3px;
    border-radius: 99px;
    font-size: 9px;
    font-weight: 900;
    letter-spacing: 0.5px;
    box-shadow: 0 1px 3px rgba(0,0,0,0.45);
    border: 1px solid rgba(255,255,255,0.32);
  }
  .art-pin {
    width: 17px;
    height: 17px;
    border-radius: 50%;
    color: #FFFFFF;
    font-size: 10px;
    font-weight: 900;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  .heroes-grid {
    height: 378px;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    grid-template-rows: repeat(2, 1fr);
    gap: 6px;
  }
  .h-card {
    background: #FFFFFF;
    border: 1px solid #CFC6B2;
    border-radius: 4px;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    box-shadow: 0 1px 2px rgba(12,26,48,0.08);
  }
  .h-art {
    position: relative;
    height: 109px;
    width: 100%;
    overflow: hidden;
    border-bottom: 2px solid #0C1A30;
    flex-shrink: 0;
  }
  .h-art img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .h-copy {
    flex: 1;
    padding: 4px 9px 4px 9px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 3px;
  }
  .h-head {
    font-family: 'Noto Serif', serif;
    font-size: 17.0px;
    font-weight: 900;
    line-height: 1.07;
    color: #0C1A30;
    letter-spacing: -0.28px;
  }
  .h-sub {
    font-size: 10.6px;
    font-weight: 500;
    line-height: 1.18;
    color: #334155;
  }

  .wire-grid {
    height: 340px;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 6px;
  }
  .wire-col {
    background: #FFFFFF;
    border: 1px solid #CFC6B2;
    border-radius: 4px;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    box-shadow: 0 1px 2px rgba(12,26,48,0.07);
  }
  .wire-hdr {
    height: 22px;
    display: flex;
    align-items: center;
    padding: 0 8px;
    color: #FFFFFF;
    font-size: 10.2px;
    font-weight: 900;
    letter-spacing: 0.7px;
    flex-shrink: 0;
  }
  .wire-list {
    flex: 1;
    display: grid;
    grid-template-rows: repeat(7, 1fr);
  }
  .w-row {
    padding: 2.5px 6px 2.5px 6px;
    border-bottom: 1px solid #E5DEC9;
    border-left: 3px solid transparent;
    display: flex;
    flex-direction: column;
    justify-content: center;
    overflow: hidden;
  }
  .w-row:last-child { border-bottom: none; }
  .w-row:nth-child(even) { background: #FAF7F0; }
  .w-l1 {
    display: flex;
    align-items: center;
    gap: 4px;
    margin-bottom: 1.5px;
  }
  .w-pin {
    width: 16px;
    height: 16px;
    border-radius: 50%;
    color: #FFFFFF;
    font-size: 8.8px;
    font-weight: 900;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .w-loc {
    font-size: 7.9px;
    font-weight: 900;
    padding: 0.5px 3px;
    border-radius: 2px;
    border: 1px solid;
    background: #FFFFFF;
    flex-shrink: 0;
    text-transform: uppercase;
  }
  .w-head {
    font-family: 'Liberation Sans Narrow', 'Noto Sans', sans-serif;
    font-size: 12.9px;
    font-weight: 800;
    line-height: 1.08;
    color: #0C1A30;
    white-space: nowrap;
  }
  .w-l2 {
    font-size: 9.6px;
    font-weight: 500;
    line-height: 1.15;
    color: #334155;
    letter-spacing: -0.09px;
    white-space: nowrap;
  }
  .w-src {
    font-weight: 800;
    color: #0C1A30;
  }

  .footer {
    height: 22px;
    background: #0C1A30;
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
    <div class="m-left">
      <span class="sat-pill">SATURDAY</span>
      <span class="date-main">5 DECEMBER 2026</span>
    </div>
    <div class="m-right">
      <div class="brand-kicker">THE WORLD IN ONE DAY</div>
      <div class="brand-meta">28 SOURCED STORIES · 6 CONTINENTS · MAJOR EXCHANGES CLOSED</div>
    </div>
  </header>

  <div class="main">
    <section class="row1">
      <div class="atlas-box">${atlasSvg}</div>
      <article class="hero-main">
        <div class="hm-art">
          <img src="${heroLead.img}" style="object-position:${heroLead.pos}" alt=""/>
          <span class="art-pill"><span class="art-pin" style="background:${heroLead.color}">${heroLead.id}</span>${heroLead.pill}</span>
        </div>
        <div class="hm-copy">
          <h1 class="hm-h">${heroLead.head}</h1>
          <p class="hm-sub">${heroLead.sub} <span class="src-inline">(${heroLead.src})</span></p>
        </div>
      </article>
    </section>

    <section class="heroes-grid">
      ${gridHeroes.map((h) => `
        <article class="h-card" style="border-top: 3.5px solid ${h.color}">
          <div class="h-art">
            <img src="${h.img}" style="object-position:${h.pos}" alt=""/>
            <span class="art-pill"><span class="art-pin" style="background:${h.color}">${h.id}</span>${h.pill}</span>
          </div>
          <div class="h-copy">
            <h2 class="h-head">${h.head}</h2>
            <p class="h-sub">${h.sub} <span class="src-inline">(${h.src})</span></p>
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
              <div class="w-row" style="border-left-color:${it.color}">
                <div class="w-l1">
                  <span class="w-pin" style="background:${it.color}">${it.id}</span>
                  <span class="w-loc" style="border-color:${it.color};color:${it.color}">${it.loc}</span>
                  <span class="w-head">${it.head}</span>
                </div>
                <div class="w-l2">${it.detail} <span class="w-src">(${it.src})</span></div>
              </div>
            `).join('')}
          </div>
        </div>
      `).join('')}
    </section>
  </div>

  <footer class="footer">
    <span><span class="gold">SAT 5 DEC 2026</span> · 28 VERIFIED ONE-DAY STORIES · 7 ILLUSTRATED LEADS + 21 SOURCED DISPATCHES · ALL 6 CONTINENTS</span>
    <span>PINS #1–#28 MAPPED ABOVE</span>
  </footer>
</div>
<script>
(() => {
  const issues = [];
  for (const el of document.querySelectorAll('.hero-main, .hm-h, .hm-copy, .h-card, .h-copy, .w-row, .w-l1, .w-l2, .masthead, .footer')) {
    if (el.scrollWidth > el.clientWidth + 1) issues.push('W:' + el.innerText.replace(/\\s+/g,' ').slice(0,46) + '(' + el.scrollWidth + '>' + el.clientWidth + ')');
    if (el.scrollHeight > el.clientHeight + 1) issues.push('H:' + el.innerText.replace(/\\s+/g,' ').slice(0,46) + '(' + el.scrollHeight + '>' + el.clientHeight + ')');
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
