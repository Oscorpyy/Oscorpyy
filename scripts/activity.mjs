// Generates assets/activity.svg (EN) and assets/activity-fr.svg (FR)
// Fetches Oscorpyy's top languages and GitHub contribution streak via GitHub API.
// Run locally: GITHUB_TOKEN=$(gh auth token) node scripts/activity.mjs
import { writeFileSync } from 'node:fs';

const USER = process.env.GH_USER || 'Oscorpyy';
const TOKEN = process.env.GITHUB_TOKEN;
if (!TOKEN) throw new Error('Missing GITHUB_TOKEN environment variable');

const TOP = 6;
const IGNORE = new Set(['Makefile', 'Dockerfile', 'Shell', 'HTML', 'CSS', 'Handlebars', 'SCSS']);
const HEADERS = {
  'User-Agent': 'oscorpyy-profile-activity',
  Accept: 'application/vnd.github+json',
  Authorization: `Bearer ${TOKEN}`,
};

async function rest(url) {
  const res = await fetch(url, { headers: HEADERS });
  if (!res.ok) throw new Error(`REST ${res.status} ${url}`);
  return res.json();
}

async function gql(query, variables) {
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: HEADERS,
    body: JSON.stringify({ query, variables }),
  });
  const json = await res.json();
  if (json.errors) throw new Error(JSON.stringify(json.errors));
  return json.data;
}

// ---------- Languages ----------
const repos = (await rest(`https://api.github.com/users/${USER}/repos?per_page=100&type=owner`)).filter(
  (repo) => !repo.fork && !repo.archived && repo.name !== USER
);

const totals = {};
for (const repo of repos) {
  const langs = await rest(repo.languages_url);
  for (const [lang, bytes] of Object.entries(langs)) {
    if (!IGNORE.has(lang)) totals[lang] = (totals[lang] || 0) + bytes;
  }
}

const top = Object.entries(totals)
  .sort((a, b) => b[1] - a[1])
  .slice(0, TOP);
const topSum = top.reduce((sum, [, bytes]) => sum + bytes, 0);
if (!topSum) throw new Error('No language data found');

// ---------- Contributions (UTC calendar) ----------
const { user } = await gql(
  `query($u:String!){user(login:$u){createdAt contributionsCollection{contributionYears}}}`,
  { u: USER }
);

const days = new Map();
for (const year of user.contributionsCollection.contributionYears) {
  const from = `${year}-01-01T00:00:00Z`;
  const to = `${year}-12-31T23:59:59Z`;
  const data = await gql(
    `query($u:String!,$f:DateTime!,$t:DateTime!){user(login:$u){contributionsCollection(from:$f,to:$t){contributionCalendar{weeks{contributionDays{date contributionCount}}}}}}`,
    { u: USER, f: from, t: to }
  );
  for (const week of data.user.contributionsCollection.contributionCalendar.weeks) {
    for (const day of week.contributionDays) days.set(day.date, day.contributionCount);
  }
}

const today = new Date().toISOString().slice(0, 10);
const dates = [...days.keys()].filter((d) => d <= today).sort();
const totalContrib = dates.reduce((sum, d) => sum + days.get(d), 0);

let best = { len: 0 };
let run = null;
for (const d of dates) {
  if (days.get(d) > 0) {
    run = run ? { ...run, end: d, len: run.len + 1 } : { start: d, end: d, len: 1 };
    if (run.len > best.len) best = run;
  } else {
    run = null;
  }
}

let cur = { len: 0 };
let idx = dates.length - 1;
if (idx >= 0 && days.get(dates[idx]) === 0 && dates[idx] === today) idx--;
for (; idx >= 0 && days.get(dates[idx]) > 0; idx--) {
  cur = { start: dates[idx], end: cur.end || dates[idx], len: cur.len + 1 };
}

// ---------- Rendering (Noir / Blanc / Rouge DA) ----------
const W = 1200;
const H = 216;
const GAP = 16;
const PW = (W - GAP) / 2;

const C = {
  bg: '#09090b',
  surface: '#111116',
  line: '#23232b',
  lineBright: '#32323d',
  ink: '#fafafa',
  muted: '#a1a1aa',
  dim: '#63636e',
  red: '#ef233c',
};

// Monochromatic Noir / Blanc / Rouge scale for language segments
const BAR_SHADES = ['#ef233c', '#fafafa', '#a1a1aa', '#71717a', '#52525b', '#3f3f46'];

const SANS = `'Segoe UI', -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif`;
const MONO = `ui-monospace, SFMono-Regular, 'SF Mono', Consolas, 'Liberation Mono', Menlo, monospace`;

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const r = (n) => Math.round(n * 100) / 100;

function brackets(w, h, rCorner = 12, arm = 10) {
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

function render(lang) {
  const isFr = lang === 'fr';
  const MONTHS = isFr
    ? ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc']
    : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  const fmt = (d, withYear) => {
    const [y, m, dd] = d.split('-');
    return `${MONTHS[+m - 1]} ${+dd}${withYear ? `, ${y}` : ''}`;
  };
  const range = (s) => {
    if (!s.len) return isFr ? 'Aucune série' : 'No active streak';
    return s.start === s.end ? fmt(s.start) : `${fmt(s.start)} – ${fmt(s.end)}`;
  };

  const titleL = isFr ? '04 // LANGAGES LES PLUS UTILISÉS' : '04 // MOST USED LANGUAGES';
  const titleR = isFr ? 'ACTIVITÉ GITHUB' : 'GITHUB ACTIVITY';
  const lblTotal = isFr ? 'Contributions' : 'Total Contributions';
  const lblCurrent = isFr ? 'Série actuelle' : 'Current Streak';
  const lblBest = isFr ? 'Record' : 'Longest Streak';
  const present = isFr ? 'Présent' : 'Present';

  // Left panel: languages bar + 2x3 legend
  const P = 28;
  const BW = PW - P * 2;
  let bx = P;
  let bar = '';
  let legend = '';

  top.forEach(([name, bytes], k) => {
    const w = (bytes / topSum) * BW;
    const col = BAR_SHADES[k] || C.dim;
    bar += `<rect x="${r(bx)}" y="62" width="${r(w)}" height="9" fill="${col}"/>`;
    bx += w;

    const lx = P + (k % 2) * (BW / 2);
    const ly = 114 + Math.floor(k / 2) * 34;
    const pct = ((bytes / topSum) * 100).toFixed(1);
    legend += `<rect x="${lx}" y="${ly - 10}" width="10" height="10" rx="2" fill="${col}"/>`
      + `<text x="${lx + 18}" y="${ly}" font-family="${SANS}" font-size="15.5" font-weight="500" fill="${C.ink}">${esc(name)} <tspan font-family="${MONO}" font-size="13" fill="${C.muted}">${pct}%</tspan></text>`;
  });

  const left = `<g>
  <rect x=".5" y=".5" width="${PW - 1}" height="${H - 1}" rx="12" fill="${C.bg}" stroke="${C.line}"/>
  ${brackets(PW, H)}
  <rect x="${P}" y="24" width="6" height="6" fill="${C.red}"/>
  <text x="${P + 16}" y="31" font-family="${MONO}" font-size="12" letter-spacing="1.4" fill="${C.muted}">${esc(titleL)}</text>
  <clipPath id="langbar_${lang}"><rect x="${P}" y="62" width="${BW}" height="9" rx="4.5"/></clipPath>
  <g clip-path="url(#langbar_${lang})">${bar}</g>
  ${legend}
</g>`;

  // Right panel: contributions + streaks
  const col3 = PW / 3;
  const c1 = col3 * 0.5;
  const c2 = PW / 2;
  const c3 = col3 * 2.5;
  const sepTop = 52;
  const sepBot = H - 32;

  const totalFormatted = totalContrib.toLocaleString(isFr ? 'fr-FR' : 'en-US');
  const since = `${fmt(user.createdAt.slice(0, 10), true)} – ${present}`;

  const right = `<g transform="translate(${PW + GAP} 0)">
  <rect x=".5" y=".5" width="${PW - 1}" height="${H - 1}" rx="12" fill="${C.bg}" stroke="${C.line}"/>
  ${brackets(PW, H)}
  <text x="${P}" y="31" font-family="${MONO}" font-size="12" letter-spacing="1.4" fill="${C.muted}">${esc(titleR)}</text>
  <line x1="${r(col3)}" x2="${r(col3)}" y1="${sepTop}" y2="${sepBot}" stroke="${C.line}" stroke-width="1"/>
  <line x1="${r(col3 * 2)}" x2="${r(col3 * 2)}" y1="${sepTop}" y2="${sepBot}" stroke="${C.line}" stroke-width="1"/>

  <text x="${r(c1)}" y="114" text-anchor="middle" font-family="${SANS}" font-size="36" font-weight="700" fill="${C.ink}">${esc(totalFormatted)}</text>
  <text x="${r(c1)}" y="144" text-anchor="middle" font-family="${SANS}" font-size="14" fill="${C.muted}">${esc(lblTotal)}</text>
  <text x="${r(c1)}" y="172" text-anchor="middle" font-family="${MONO}" font-size="11.5" fill="${C.dim}">${esc(since)}</text>

  <circle cx="${r(c2)}" cy="98" r="38" fill="none" stroke="${C.red}" stroke-width="2.5" stroke-opacity=".85"/>
  <circle cx="${r(c2)}" cy="98" r="38" fill="none" stroke="${C.red}" stroke-width="1.5">
    <animate attributeName="r" values="38;46" dur="3s" repeatCount="indefinite"/>
    <animate attributeName="opacity" values=".5;0" dur="3s" repeatCount="indefinite"/>
  </circle>
  <text x="${r(c2)}" y="111" text-anchor="middle" font-family="${SANS}" font-size="36" font-weight="700" fill="${C.ink}">${cur.len}</text>
  <text x="${r(c2)}" y="158" text-anchor="middle" font-family="${SANS}" font-size="14" font-weight="600" fill="${C.red}">${esc(lblCurrent)}</text>
  <text x="${r(c2)}" y="180" text-anchor="middle" font-family="${MONO}" font-size="11.5" fill="${C.dim}">${esc(range(cur))}</text>

  <text x="${r(c3)}" y="114" text-anchor="middle" font-family="${SANS}" font-size="36" font-weight="700" fill="${C.ink}">${best.len}</text>
  <text x="${r(c3)}" y="144" text-anchor="middle" font-family="${SANS}" font-size="14" fill="${C.muted}">${esc(lblBest)}</text>
  <text x="${r(c3)}" y="172" text-anchor="middle" font-family="${MONO}" font-size="11.5" fill="${C.dim}">${esc(range(best))}</text>
</g>`;

  const aria = `${titleR}: ${top.map(([l]) => l).join(', ')}. ${totalContrib} contributions, current streak ${cur.len} days, longest ${best.len} days.`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(aria)}">
${left}
${right}
</svg>
`;
}

writeFileSync('assets/activity.svg', render('en'));
writeFileSync('assets/activity-fr.svg', render('fr'));
console.log(
  `activity SVGs updated: ${top.map(([l, b]) => `${l} ${((b / topSum) * 100).toFixed(1)}%`).join(', ')} | ${totalContrib} contribs | streak ${cur.len} | best ${best.len}`
);
