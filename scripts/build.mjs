// Generates all Noir / Blanc / Rouge SVG assets for Oscorpyy's GitHub profile.
// Usage: node scripts/build.mjs
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const OUT = 'assets';
mkdirSync(OUT, { recursive: true });

const C = {
  bg: '#09090b',
  surface: '#111116',
  surfaceAlt: '#16161d',
  line: '#23232b',
  lineBright: '#32323d',
  ink: '#fafafa',
  muted: '#a1a1aa',
  dim: '#63636e',
  red: '#ef233c',
  redDim: '#7f1d1d',
};

const SANS = `'Segoe UI', -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif`;
const MONO = `ui-monospace, SFMono-Regular, 'SF Mono', Consolas, 'Liberation Mono', Menlo, monospace`;

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const r = (n) => Math.round(n * 100) / 100;

function brackets(w, h, rCorner = 12, arm = 12) {
  const i = 0.5;
  const c = rCorner - i;
  const x1 = w - i;
  const y1 = h - i;
  return [
    `<path d="M${i} ${i + c + arm}V${i + c}A${c} ${c} 0 0 1 ${i + c} ${i}H${i + c + arm}" fill="none" stroke="${C.red}" stroke-width="1.6" stroke-linecap="round"/>`,
    `<path d="M${x1 - c - arm} ${i}H${x1 - c}A${c} ${c} 0 0 1 ${x1} ${i + c}V${i + c + arm}" fill="none" stroke="${C.lineBright}" stroke-width="1.2" stroke-linecap="round"/>`,
    `<path d="M${i} ${y1 - c - arm}V${y1 - c}A${c} ${c} 0 0 0 ${i + c} ${y1}H${i + c + arm}" fill="none" stroke="${C.lineBright}" stroke-width="1.2" stroke-linecap="round"/>`,
    `<path d="M${x1 - c - arm} ${y1}H${x1 - c}A${c} ${c} 0 0 0 ${x1} ${y1 - c}V${y1 - c - arm}" fill="none" stroke="${C.lineBright}" stroke-width="1.2" stroke-linecap="round"/>`,
  ].join('');
}

function wrap(text, maxChars) {
  const lines = [];
  let current = '';
  for (const word of text.split(' ')) {
    const next = current ? `${current} ${word}` : word;
    if (next.length > maxChars) {
      if (current) lines.push(current);
      current = word;
    } else {
      current = next;
    }
  }
  if (current) lines.push(current);
  return lines;
}

// =============== LANGUAGE TOGGLE PILLS ===============
function langPill(label, active) {
  const W = 58;
  const H = 26;
  const bg = active ? C.surfaceAlt : C.bg;
  const border = active ? C.red : C.line;
  const textCol = active ? C.ink : C.dim;
  const dot = active ? `<circle cx="14" cy="${H / 2}" r="2.5" fill="${C.red}"/>` : '';
  const tx = active ? 36 : W / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}">
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="6" fill="${bg}" stroke="${border}"/>
${dot}
<text x="${tx}" y="17" text-anchor="middle" font-family="${MONO}" font-size="11.5" font-weight="${active ? 700 : 500}" fill="${textCol}" letter-spacing="1">${esc(label)}</text>
</svg>`;
}

// =============== BANNER ===============
function banner(lang) {
  const W = 1200;
  const H = 286;
  const copy =
    lang === 'fr'
      ? {
          eyebrow: '42 LYON  ·  MILESTONE 6  ·  UI / UX',
          status: 'EXAM 06 ✓  ·  FT_TRANSCENDENCE EN COURS',
          tagline: 'Concevoir des interfaces nettes, bâtir des systèmes propres.',
          footer: '00 // PYTHON · C · C++ · TYPESCRIPT · FULL-STACK',
          aria: 'Oscorpyy — Étudiant 42 Lyon, UI/UX et génie logiciel',
        }
      : {
          eyebrow: '42 LYON  ·  MILESTONE 6  ·  UI / UX',
          status: 'EXAM 06 ✓  ·  FT_TRANSCENDENCE IN PROGRESS',
          tagline: 'Designing sharp interfaces, engineering clean systems.',
          footer: '00 // PYTHON · C · C++ · TYPESCRIPT · FULL-STACK',
          aria: 'Oscorpyy — 42 Lyon student, UI/UX and software engineering',
        };

  const pillW = copy.status.length * 8.1 + 42;
  const pillX = W - 46 - pillW;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(copy.aria)}">
<defs>
  <clipPath id="bframe"><rect width="${W}" height="${H}" rx="12"/></clipPath>
  <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse">
    <circle cx="1.5" cy="1.5" r="1" fill="#ffffff" opacity=".045"/>
  </pattern>
  <radialGradient id="redGlow" cx="1" cy="0.15" r="0.65">
    <stop offset="0" stop-color="${C.red}" stop-opacity=".22"/>
    <stop offset=".55" stop-color="${C.red}" stop-opacity=".05"/>
    <stop offset="1" stop-color="${C.red}" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="scan" x1="0" x2="1">
    <stop offset="0" stop-color="${C.red}" stop-opacity="0"/>
    <stop offset=".5" stop-color="${C.red}" stop-opacity=".85"/>
    <stop offset="1" stop-color="${C.red}" stop-opacity="0"/>
  </linearGradient>
</defs>
<g clip-path="url(#bframe)">
  <rect width="${W}" height="${H}" fill="${C.bg}"/>
  <rect width="${W}" height="${H}" fill="url(#grid)"/>
  <rect width="${W}" height="${H}" fill="url(#redGlow)">
    <animate attributeName="opacity" values=".65;1;.65" dur="7s" repeatCount="indefinite"/>
  </rect>

  <!-- Subtle architectural vertical crosshair line on right -->
  <line x1="940" y1="0" x2="940" y2="${H}" stroke="${C.line}" stroke-width="1" opacity=".45"/>

  <!-- Top eyebrow + pulsing status dot -->
  <circle cx="48" cy="46" r="4" fill="${C.red}"/>
  <circle cx="48" cy="46" r="4" fill="none" stroke="${C.red}" stroke-width="1.5">
    <animate attributeName="r" values="4;11" dur="2.4s" repeatCount="indefinite"/>
    <animate attributeName="opacity" values=".8;0" dur="2.4s" repeatCount="indefinite"/>
  </circle>
  <text x="64" y="50" font-family="${MONO}" font-size="12.5" letter-spacing="1.8" fill="${C.muted}">${esc(copy.eyebrow)}</text>

  <!-- Status pill -->
  <rect x="${r(pillX)}" y="31" width="${r(pillW)}" height="28" rx="6" fill="${C.surface}" stroke="${C.line}"/>
  <circle cx="${r(pillX + 15)}" cy="45" r="3" fill="${C.red}"/>
  <text x="${r(pillX + 26)}" y="49" font-family="${MONO}" font-size="11.5" letter-spacing=".8" fill="${C.ink}">${esc(copy.status)}</text>

  <!-- Name -->
  <text x="44" y="150" font-family="${SANS}" font-size="82" font-weight="800" letter-spacing="-3" fill="${C.ink}">Oscorpyy</text>
  <rect x="46" y="170" width="44" height="3" rx="1.5" fill="${C.red}"/>

  <!-- Tagline -->
  <text x="46" y="210" font-family="${SANS}" font-size="20" font-weight="400" fill="${C.muted}">${esc(copy.tagline)}</text>

  <!-- Bottom metadata strip -->
  <line x1="46" y1="238" x2="${W - 46}" y2="238" stroke="${C.line}" stroke-width="1"/>
  <text x="46" y="264" font-family="${MONO}" font-size="11.5" letter-spacing="1.2" fill="${C.dim}">${esc(copy.footer)}</text>
  <text x="${W - 46}" y="264" text-anchor="end" font-family="${MONO}" font-size="11.5" letter-spacing="1" fill="${C.dim}">github.com/Oscorpyy</text>

  <!-- Micro laser sweep along bottom -->
  <rect x="-260" y="${H - 2}" width="260" height="2" fill="url(#scan)">
    <animate attributeName="x" values="-260;${W}" dur="8s" repeatCount="indefinite"/>
  </rect>
</g>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="12" fill="none" stroke="${C.line}"/>
${brackets(W, H, 12, 14)}
</svg>`;
}

// =============== TECH STACK ===============
function stack(lang) {
  const W = 1200;
  const H = 204;
  const rows = [
    [
      ['c', 'C'],
      ['cplusplus', 'C++'],
      ['python', 'Python'],
      ['typescript', 'TypeScript'],
      ['react', 'React'],
      ['vite', 'Vite'],
      ['tailwindcss', 'Tailwind'],
    ],
    [
      ['nodedotjs', 'Node.js'],
      ['express', 'Express'],
      ['prisma', 'Prisma'],
      ['postgresql', 'PostgreSQL'],
      ['socketdotio', 'Socket.io'],
      ['docker', 'Docker'],
      ['nginx', 'Nginx'],
    ],
  ];

  const tileW = 152;
  const tileH = 52;
  const gapX = 12;
  const startX = (W - (7 * tileW + 6 * gapX)) / 2;
  const rowY = [64, 128];

  let tiles = '';
  rows.forEach((items, rowIdx) => {
    const y = rowY[rowIdx];
    items.forEach(([slug, label], colIdx) => {
      const x = r(startX + colIdx * (tileW + gapX));
      const raw = readFileSync(`${OUT}/icons/${slug}.svg`, 'utf8');
      const b64 = Buffer.from(raw).toString('base64');
      tiles += `<rect x="${x}" y="${y}" width="${tileW}" height="${tileH}" rx="8" fill="${C.surface}" stroke="${C.line}"/>`
        + `<image x="${x + 15}" y="${y + 15}" width="22" height="22" href="data:image/svg+xml;base64,${b64}" preserveAspectRatio="xMidYMid meet"/>`
        + `<text x="${x + 47}" y="${y + 31}" font-family="${SANS}" font-size="14" font-weight="500" fill="${C.ink}">${esc(label)}</text>`;
    });
  });

  const rightLabel = lang === 'fr' ? 'SYSTÈMES · FULL-STACK · INFRA' : 'SYSTEMS · FULL-STACK · INFRA';
  const aria = lang === 'fr' ? 'Stack technique' : 'Tech stack';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${aria}">
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="12" fill="${C.bg}" stroke="${C.line}"/>
${brackets(W, H, 12, 10)}
<rect x="32" y="24" width="6" height="6" fill="${C.red}"/>
<text x="48" y="31" font-family="${MONO}" font-size="12" letter-spacing="1.6" fill="${C.muted}">01 // STACK</text>
<text x="${W - 32}" y="31" text-anchor="end" font-family="${MONO}" font-size="11.5" letter-spacing="1.2" fill="${C.dim}">${esc(rightLabel)}</text>
${tiles}
</svg>`;
}

function approxSansWidth(str, size) {
  let units = 0;
  for (const ch of str) {
    if ('iljtfrI.,:;|! '.includes(ch)) units += 0.34;
    else if ('mwMW@'.includes(ch)) units += 0.82;
    else if (ch >= 'A' && ch <= 'Z') units += 0.68;
    else units += 0.56;
  }
  return units * size;
}

// =============== PROJECT CARDS (FULL-WIDTH ARCHITECTURAL ROWS) ===============
function projectCard({ file, index, name, tag, desc, stackTags, redAccent = true }) {
  const W = 1200;
  const H = 136;
  const lines = wrap(desc, 78).slice(0, 2);
  const tagColor = redAccent ? C.red : C.ink;
  const tagBgOpacity = redAccent ? '.14' : '.08';
  const tagW = tag.length * 7.2 + 20;
  const titleX = 122;
  const titleW = approxSansWidth(name, 24);
  const badgeX = r(titleX + titleW + 18);

  // Build right-aligned stack pills (up to 4)
  let px = W - 64;
  let pills = '';
  for (const st of [...stackTags].reverse()) {
    const pw = st.length * 7.4 + 20;
    px -= pw;
    pills += `<rect x="${r(px)}" y="54" width="${r(pw)}" height="26" rx="5" fill="${C.bg}" stroke="${C.line}"/>`
      + `<text x="${r(px + pw / 2)}" y="71" text-anchor="middle" font-family="${MONO}" font-size="11.5" fill="${C.muted}">${esc(st)}</text>`;
    px -= 8;
  }

  const gradId = `cg_${index}`;
  const clipId = `cc_${index}`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(name)}: ${esc(desc)}">
<defs>
  <clipPath id="${clipId}"><rect width="${W}" height="${H}" rx="12"/></clipPath>
  <radialGradient id="${gradId}" cx="1" cy="0" r="0.85">
    <stop offset="0" stop-color="${redAccent ? C.red : '#ffffff'}" stop-opacity="${redAccent ? '.18' : '.07'}"/>
    <stop offset=".6" stop-color="${redAccent ? C.red : '#ffffff'}" stop-opacity="0"/>
  </radialGradient>
</defs>
<g clip-path="url(#${clipId})">
  <rect width="${W}" height="${H}" fill="${C.surface}"/>
  <rect width="${W}" height="${H}" fill="url(#${gradId})">
    <animate attributeName="opacity" values=".65;1;.65" dur="6s" repeatCount="indefinite"/>
  </rect>
</g>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="12" fill="none" stroke="${C.line}"/>
${brackets(W, H, 12, 9)}

<!-- Index column -->
<text x="56" y="74" text-anchor="middle" font-family="${MONO}" font-size="15" font-weight="700" fill="${redAccent ? C.red : C.muted}">${esc(index)}</text>
<line x1="94" y1="24" x2="94" y2="${H - 24}" stroke="${C.line}" stroke-width="1"/>

<!-- Title + Tag -->
<text x="${titleX}" y="52" font-family="${SANS}" font-size="24" font-weight="700" letter-spacing="-.5" fill="${C.ink}">${esc(name)}</text>
<rect x="${badgeX}" y="33" width="${r(tagW)}" height="22" rx="4" fill="${tagColor}" fill-opacity="${tagBgOpacity}" stroke="${tagColor}" stroke-opacity=".4"/>
<text x="${r(badgeX + tagW / 2)}" y="48" text-anchor="middle" font-family="${MONO}" font-size="11" letter-spacing=".8" fill="${tagColor}">${esc(tag)}</text>

<!-- Description -->
${lines.map((l, i) => `<text x="${titleX}" y="${82 + i * 21}" font-family="${SANS}" font-size="14.5" fill="${C.muted}">${esc(l)}</text>`).join('')}

<!-- Stack pills & arrow -->
${pills}
<text x="${W - 30}" y="74" text-anchor="end" font-family="${SANS}" font-size="20" fill="${redAccent ? C.red : C.ink}">↗</text>
</svg>`;
  writeFileSync(`${OUT}/${file}`, svg);
}

// =============== 42 LYON MILESTONE PATH ===============
function path42(lang) {
  const W = 1200;
  const H = 224;
  const steps = [
    { m: 'M0', p: ['libft'] },
    { m: 'M1', p: ['get_next_line', 'ft_printf', 'push_swap'] },
    { m: 'M2', p: ['Born2BeRoot', 'Piscine Python', 'A_Maze_ing'] },
    { m: 'M3', p: ['Call_Me_Maybe', 'Codexion', 'Fly_in'] },
    { m: 'M4', p: ['RAG', 'Pac-Man', 'NetPractice'] },
    { m: 'M5', p: ['Inception', 'Answer Protocol', 'Tree_Nity'] },
    { m: 'M6', p: ['Exam 06 ✓', 'ft_transcendence'], now: true },
  ];

  const x0 = 92;
  const x1 = W - 92;
  const y = 96;
  const gap = (x1 - x0) / (steps.length - 1);

  const headerLeft = lang === 'fr' ? '03 // 42 LYON — TRONC COMMUN' : '03 // 42 LYON — COMMON CORE';
  const headerRight = lang === 'fr' ? 'MILESTONE 06  ·  EN COURS' : 'MILESTONE 06  ·  IN PROGRESS';
  const aria =
    lang === 'fr'
      ? 'Parcours 42 Lyon : Milestones 0 à 5 validés, Milestone 6 Exam 06 validé et ft_transcendence en cours'
      : '42 Lyon path: Milestones 0 to 5 done, Milestone 6 Exam 06 done and ft_transcendence in progress';

  let nodes = '';
  steps.forEach((s, i) => {
    const x = r(x0 + i * gap);
    const active = Boolean(s.now);
    const strokeCol = active ? C.red : C.ink;

    if (active) {
      nodes += `<circle cx="${x}" cy="${y}" r="12" fill="none" stroke="${C.red}" stroke-width="1.8">`
        + `<animate attributeName="r" values="12;24" dur="2.2s" repeatCount="indefinite"/>`
        + `<animate attributeName="opacity" values=".85;0" dur="2.2s" repeatCount="indefinite"/>`
        + `</circle>`;
    }

    nodes += `<circle cx="${x}" cy="${y}" r="11" fill="${active ? C.bg : C.surface}" stroke="${strokeCol}" stroke-width="2.5"/>`;
    if (!active) {
      nodes += `<path d="M${x - 4.5} ${y}l3 3 5.5-6" fill="none" stroke="${C.ink}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
    } else {
      nodes += `<circle cx="${x}" cy="${y}" r="4" fill="${C.red}"/>`;
    }

    nodes += `<text x="${x}" y="${y - 24}" text-anchor="middle" font-family="${MONO}" font-size="12.5" font-weight="${active ? 700 : 500}" fill="${active ? C.red : C.muted}">${s.m}</text>`;

    s.p.forEach((proj, j) => {
      const col = active ? (j === 0 ? C.ink : C.red) : C.muted;
      const weight = active ? 600 : 400;
      nodes += `<text x="${x}" y="${y + 34 + j * 18}" text-anchor="middle" font-family="${SANS}" font-size="13" font-weight="${weight}" fill="${col}">${esc(proj)}</text>`;
    });
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(aria)}">
<defs>
  <linearGradient id="trackGrad" x1="0" x2="1">
    <stop offset="0" stop-color="${C.ink}"/>
    <stop offset=".82" stop-color="${C.ink}"/>
    <stop offset="1" stop-color="${C.red}"/>
  </linearGradient>
</defs>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="12" fill="${C.bg}" stroke="${C.line}"/>
${brackets(W, H, 12, 10)}
<rect x="32" y="24" width="6" height="6" fill="${C.red}"/>
<text x="48" y="31" font-family="${MONO}" font-size="12" letter-spacing="1.6" fill="${C.muted}">${esc(headerLeft)}</text>
<text x="${W - 32}" y="31" text-anchor="end" font-family="${MONO}" font-size="11.5" letter-spacing="1.2" fill="${C.red}">${esc(headerRight)}</text>

<line x1="${x0}" x2="${x1}" y1="${y}" y2="${y}" stroke="${C.line}" stroke-width="3" stroke-linecap="round"/>
<line x1="${x0}" x2="${x1}" y1="${y}" y2="${y}" stroke="url(#trackGrad)" stroke-width="3" stroke-linecap="round" stroke-dasharray="${x1 - x0}" stroke-dashoffset="${x1 - x0}">
  <animate attributeName="stroke-dashoffset" values="${x1 - x0};0;0" keyTimes="0;.38;1" dur="8s" repeatCount="indefinite"/>
</line>
${nodes}
</svg>`;
}

// =============== CONTACT PILLS ===============
function contactPill(label, sub) {
  const W = 210;
  const H = 44;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}">
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="8" fill="${C.surface}" stroke="${C.line}"/>
<rect x="14" y="19" width="6" height="6" fill="${C.red}"/>
<text x="30" y="27" font-family="${SANS}" font-size="14" font-weight="600" fill="${C.ink}">${esc(label)}</text>
<text x="${W - 34}" y="26" text-anchor="end" font-family="${MONO}" font-size="11" fill="${C.dim}">${esc(sub)}</text>
<text x="${W - 16}" y="27" text-anchor="end" font-family="${SANS}" font-size="15" fill="${C.red}">↗</text>
</svg>`;
}

// =============== ACTIVITY FALLBACK (overwritten by GitHub Actions) ===============
function activityFallback(lang) {
  const W = 1200;
  const H = 200;
  const GAP = 16;
  const PW = (W - GAP) / 2;
  const isFr = lang === 'fr';
  const titleL = isFr ? '04 // LANGAGES LES PLUS UTILISÉS' : '04 // MOST USED LANGUAGES';
  const titleR = isFr ? 'ACTIVITÉ GITHUB' : 'GITHUB ACTIVITY';
  const hint = isFr ? 'Synchronisé automatiquement par GitHub Actions' : 'Auto-synced via GitHub Actions';
  const labels = isFr
    ? ['Contributions', 'Série actuelle', 'Record']
    : ['Total Contributions', 'Current Streak', 'Longest Streak'];

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(titleR)}">
<g>
  <rect x=".5" y=".5" width="${PW - 1}" height="${H - 1}" rx="12" fill="${C.bg}" stroke="${C.line}"/>
  ${brackets(PW, H, 12, 9)}
  <rect x="28" y="24" width="6" height="6" fill="${C.red}"/>
  <text x="44" y="31" font-family="${MONO}" font-size="12" letter-spacing="1.4" fill="${C.muted}">${esc(titleL)}</text>
  <rect x="28" y="64" width="${PW - 56}" height="8" rx="4" fill="${C.surface}"/>
  <rect x="28" y="64" width="${r((PW - 56) * 0.45)}" height="8" rx="4" fill="${C.red}"/>
  <text x="28" y="114" font-family="${SANS}" font-size="14" fill="${C.dim}">${esc(hint)}</text>
</g>
<g transform="translate(${PW + GAP} 0)">
  <rect x=".5" y=".5" width="${PW - 1}" height="${H - 1}" rx="12" fill="${C.bg}" stroke="${C.line}"/>
  ${brackets(PW, H, 12, 9)}
  <text x="28" y="31" font-family="${MONO}" font-size="12" letter-spacing="1.4" fill="${C.muted}">${esc(titleR)}</text>
  <text x="${PW / 6}" y="106" text-anchor="middle" font-family="${SANS}" font-size="34" font-weight="700" fill="${C.ink}">—</text>
  <text x="${PW / 6}" y="138" text-anchor="middle" font-family="${MONO}" font-size="11.5" fill="${C.muted}">${esc(labels[0])}</text>
  <text x="${PW / 2}" y="106" text-anchor="middle" font-family="${SANS}" font-size="34" font-weight="700" fill="${C.red}">—</text>
  <text x="${PW / 2}" y="138" text-anchor="middle" font-family="${MONO}" font-size="11.5" fill="${C.red}">${esc(labels[1])}</text>
  <text x="${(PW * 5) / 6}" y="106" text-anchor="middle" font-family="${SANS}" font-size="34" font-weight="700" fill="${C.ink}">—</text>
  <text x="${(PW * 5) / 6}" y="138" text-anchor="middle" font-family="${MONO}" font-size="11.5" fill="${C.muted}">${esc(labels[2])}</text>
</g>
</svg>`;
}

// ---- Write all static SVGs ----
writeFileSync(`${OUT}/lang-en-active.svg`, langPill('EN', true));
writeFileSync(`${OUT}/lang-en.svg`, langPill('EN', false));
writeFileSync(`${OUT}/lang-fr-active.svg`, langPill('FR', true));
writeFileSync(`${OUT}/lang-fr.svg`, langPill('FR', false));

writeFileSync(`${OUT}/banner.svg`, banner('en'));
writeFileSync(`${OUT}/banner-fr.svg`, banner('fr'));

writeFileSync(`${OUT}/stack.svg`, stack('en'));
writeFileSync(`${OUT}/stack-fr.svg`, stack('fr'));

writeFileSync(`${OUT}/path-42.svg`, path42('en'));
writeFileSync(`${OUT}/path-42-fr.svg`, path42('fr'));

// Projects (EN)
projectCard({
  file: 'card-hide-and-think.svg',
  index: '01',
  name: 'Hide-and-Think',
  tag: 'PERSONAL',
  redAccent: true,
  desc: 'Social deduction party game turning smartphones into tools for bluff and investigation, built for local and remote play.',
  stackTags: ['Next.js', 'TypeScript', 'Tailwind'],
});
projectCard({
  file: 'card-wishlist.svg',
  index: '02',
  name: 'wishlist',
  tag: 'PERSONAL',
  redAccent: false,
  desc: 'Serverless gift wishlist app with automatic OpenGraph metadata scraping and anti-spoiler dual links for creators and guests.',
  stackTags: ['Next.js', 'TypeScript', 'Supabase', 'Tailwind'],
});
projectCard({
  file: 'card-fly-in.svg',
  index: '03',
  name: 'Fly_in',
  tag: '42 CURRICULUM',
  redAccent: true,
  desc: 'Drone network logistics and pathfinding simulation across constrained hubs with an interactive 2D/3D PyQt6 visualizer.',
  stackTags: ['Python', 'PyQt6', 'Pathfinding'],
});

// Projects (FR)
projectCard({
  file: 'card-hide-and-think-fr.svg',
  index: '01',
  name: 'Hide-and-Think',
  tag: 'PERSO',
  redAccent: true,
  desc: "Jeu de déduction sociale transformant les smartphones en outils de bluff et d'enquête, pensé pour le jeu local et à distance.",
  stackTags: ['Next.js', 'TypeScript', 'Tailwind'],
});
projectCard({
  file: 'card-wishlist-fr.svg',
  index: '02',
  name: 'wishlist',
  tag: 'PERSO',
  redAccent: false,
  desc: 'Application de wishlist serverless avec scraping automatique de métadonnées et double lien anti-spoiler créateur / invité.',
  stackTags: ['Next.js', 'TypeScript', 'Supabase', 'Tailwind'],
});
projectCard({
  file: 'card-fly-in-fr.svg',
  index: '03',
  name: 'Fly_in',
  tag: 'CURSUS 42',
  redAccent: true,
  desc: 'Simulation de routage et pathfinding de drones sur réseau contraint avec interface interactive 2D/3D sous PyQt6.',
  stackTags: ['Python', 'PyQt6', 'Pathfinding'],
});

writeFileSync(`${OUT}/contact-linkedin.svg`, contactPill('LinkedIn', 'PROFILE'));
writeFileSync(`${OUT}/contact-linkedin-fr.svg`, contactPill('LinkedIn', 'PROFIL'));
writeFileSync(`${OUT}/contact-email.svg`, contactPill('Email', 'DIRECT'));

if (!existsSync(`${OUT}/activity.svg`)) writeFileSync(`${OUT}/activity.svg`, activityFallback('en'));
if (!existsSync(`${OUT}/activity-fr.svg`)) writeFileSync(`${OUT}/activity-fr.svg`, activityFallback('fr'));

console.log('Generated SVG assets in', OUT);
