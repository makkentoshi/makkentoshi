// Draws every picture on the profile and writes README.md.
// Edit data/config.json, then run: node scripts/render.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = (p) => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
const config = read('data/config.json');
const stats = read('data/stats.json');
mkdirSync(new URL('assets/', root), { recursive: true });

const THEMES = {
  dark: {
    ink: '#e6edf3', muted: '#8b949e', line: '#30363d', card: '#0f141c',
    gold: '#f2c14e', blue: '#7aa2ff', green: '#5fd3a6',
    sky: ['#070b1d', '#111a3d', '#26305c'], city: '#050814', water: '#0a1029',
    star: '#ffffff', moon: '#f4ecd2', window: '#f2c14e', heroInk: '#f3f5ff', heroMuted: '#aab3da',
  },
  light: {
    ink: '#1f2328', muted: '#656d76', line: '#d0d7de', card: '#f6f8fa',
    gold: '#9a6700', blue: '#3451b2', green: '#1a7f5a',
    sky: ['#dbe7ff', '#f3ddea', '#ffe6c7'], city: '#4a5180', water: '#cfdcf7',
    star: '#7d88c9', moon: '#ffd27a', window: '#ffe9b0', heroInk: '#1c2350', heroMuted: '#4d5684',
  },
};

const SERIF = "Georgia, 'Times New Roman', 'DejaVu Serif', serif";
const SANS = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif";
const MONO = "ui-monospace, SFMono-Regular, Consolas, 'Liberation Mono', monospace";

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const text = (x, y, s, { size = 14, fill, family = SANS, weight = 400, anchor = 'start', italic = false, spacing = 0 } = {}) =>
  `<text x="${x}" y="${y}" font-family="${family}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}"${italic ? ' font-style="italic"' : ''}${spacing ? ` letter-spacing="${spacing}"` : ''}>${esc(s)}</text>`;

const svg = (w, h, body, css = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">` +
  (css ? `<style>${css}@media (prefers-reduced-motion: reduce){*{animation:none!important}}</style>` : '') +
  `${body}</svg>\n`;

// Fixed seed, so a daily run changes nothing unless the numbers change.
const random = (seed) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

// ---------- pixel duckling ----------
const DUCK = [
  '.....YYYY.....',
  '....YYYYYY....',
  '....YYYEYYOO..',
  '....YYYYYYOOO.',
  '.....YYYYY....',
  'Y...YYYYYY....',
  'YY.YYYYYYYY...',
  'YYYYDDDDYYYY..',
  '.YYYYDDDDYYY..',
  '..YYYYYYYYY...',
  '....YYYYY.....',
];
const DUCK_COLORS = { Y: '#ffd84d', D: '#eeb31f', O: '#ff8c2b', E: '#1c1c28' };

const duck = (x, y, px) =>
  `<g transform="translate(${x} ${y})" shape-rendering="crispEdges">` +
  DUCK.flatMap((row, r) =>
    [...row].map((c, i) => (DUCK_COLORS[c] ? `<rect x="${i * px}" y="${r * px}" width="${px}" height="${px}" fill="${DUCK_COLORS[c]}"/>` : '')),
  ).join('') +
  '</g>';

// ---------- hero ----------
function skyline(t, x, base) {
  const windows = random(11);
  const tower = (dx, w, h) => {
    let out = `<rect x="${x + dx}" y="${base - h}" width="${w}" height="${h}" fill="${t.city}"/>`;
    for (let wy = base - h + 6; wy < base - 6; wy += 9)
      for (let wx = x + dx + 4; wx < x + dx + w - 4; wx += 8)
        if (windows() > 0.72) out += `<rect x="${wx}" y="${wy}" width="3" height="4" fill="${t.window}" opacity=".85"/>`;
    return out;
  };
  const b = x + 112; // Baiterek
  return (
    tower(0, 30, 46) + tower(34, 22, 70) + tower(60, 28, 38) +
    `<path d="M${b - 13} ${base}L${b - 4} ${base - 96}h8L${b + 13} ${base}z" fill="${t.city}"/>` +
    `<path d="M${b - 3} ${base - 92}Q${b - 26} ${base - 112} ${b - 16} ${base - 132}M${b + 3} ${base - 92}Q${b + 26} ${base - 112} ${b + 16} ${base - 132}" stroke="${t.city}" stroke-width="4" fill="none"/>` +
    `<circle cx="${b}" cy="${base - 120}" r="16" fill="${t.window}"/>` +
    tower(136, 26, 56) + tower(166, 20, 82) +
    // Khan Shatyr
    `<path d="M${x + 190} ${base}Q${x + 232} ${base - 30} ${x + 250} ${base - 104}Q${x + 256} ${base - 40} ${x + 290} ${base}z" fill="${t.city}"/>` +
    `<path d="M${x + 250} ${base - 104}v-16" stroke="${t.city}" stroke-width="2"/>` +
    tower(294, 30, 44)
  );
}

function hero(t, narrow) {
  const w = narrow ? 420 : 850;
  const h = narrow ? 390 : 260;
  const base = h - 52;
  const rnd = random(7);
  let stars = '';
  for (let i = 0; i < (narrow ? 40 : 70); i++) {
    const big = rnd() > 0.85;
    stars += `<circle class="s${i % 3}" cx="${(rnd() * w).toFixed(1)}" cy="${(rnd() * (base - 40)).toFixed(1)}" r="${big ? 1.5 : 0.8}" fill="${t.star}"/>`;
  }
  let ripples = '';
  for (let i = 0; i < 14; i++)
    ripples += `<rect class="r${i % 2}" x="${(rnd() * (w - 40)).toFixed(0)}" y="${(base + 8 + rnd() * 36).toFixed(0)}" width="${(12 + rnd() * 26).toFixed(0)}" height="1.5" fill="${t.star}" opacity=".35"/>`;

  const cityX = narrow ? 60 : 500;
  const moonX = narrow ? 372 : 800;
  const moonY = narrow ? 190 : 52;
  const nameY = narrow ? 72 : 90;
  const tx = narrow ? w / 2 : 40;
  const anchor = narrow ? 'middle' : 'start';

  const body =
    `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">` +
    t.sky.map((c, i) => `<stop offset="${i / 2}" stop-color="${c}"/>`).join('') +
    `</linearGradient><clipPath id="c"><rect width="${w}" height="${h}" rx="14"/></clipPath></defs>` +
    `<g clip-path="url(#c)"><rect width="${w}" height="${h}" fill="url(#sky)"/>${stars}` +
    `<circle cx="${moonX}" cy="${moonY}" r="18" fill="${t.moon}"/>` +
    skyline(t, cityX, base) +
    `<rect y="${base}" width="${w}" height="${h - base}" fill="${t.water}"/>${ripples}` +
    `<g class="bob">${duck(narrow ? 290 : 395, base - 26, 4)}</g>` +
    text(tx, nameY, config.name, { size: narrow ? 40 : 52, family: SERIF, italic: true, fill: t.heroInk, anchor }) +
    text(tx, nameY + 34, config.role, { size: narrow ? 15 : 18, fill: t.heroInk, anchor }) +
    text(tx, nameY + 62, config.motto, { size: narrow ? 14 : 15, family: SERIF, italic: true, fill: t.heroMuted, anchor }) +
    '</g>';

  const css =
    '.s0{animation:t 3s infinite}.s1{animation:t 4s 1s infinite}.s2{animation:t 5s 2s infinite}@keyframes t{50%{opacity:.15}}' +
    '.bob{animation:b 3.2s ease-in-out infinite}@keyframes b{50%{transform:translateY(3px)}}' +
    '.r0{animation:d 6s ease-in-out infinite alternate}.r1{animation:d 8s ease-in-out infinite alternate-reverse}@keyframes d{to{transform:translateX(18px)}}';
  return svg(w, h, body, css);
}

// ---------- section labels ----------
function label(title, t, narrow) {
  const w = narrow ? 420 : 850;
  const from = title.length * 13 + 24;
  let wave = `M${from} 22`;
  for (let x = from; x < w - 24; x += 16) wave += 'q4 -4 8 0t8 0';
  return svg(
    w, 40,
    text(2, 27, title.toUpperCase(), { size: 14, weight: 600, spacing: 3, fill: t.ink }) +
      `<path d="${wave}" fill="none" stroke="${t.line}" stroke-width="1.5"/>`,
  );
}

// ---------- wins ----------
function win(item, t, narrow) {
  const w = narrow ? 420 : 850;
  const h = narrow ? 84 : 72;
  const accent = item.badge === '1st' ? t.gold : item.badge === '2nd' ? t.blue : t.green;
  const bx = narrow ? 40 : 54;
  const tx = narrow ? 78 : 104;
  const [head, ...rest] = item.title.split(' · ');
  const title = narrow
    ? text(tx, 26, head, { size: 15, weight: 600, fill: t.ink }) +
      text(tx, 47, rest.join(' · '), { size: 14, fill: t.ink }) +
      text(tx, 68, item.text, { size: 11.5, fill: t.muted })
    : text(tx, 32, item.title, { size: 17, weight: 600, fill: t.ink }) +
      text(tx, 54, item.text, { size: 13, fill: t.muted });
  return svg(
    w, h + 8,
    `<rect x="1" y="1" width="${w - 2}" height="${h}" rx="10" fill="${t.card}" stroke="${t.line}"/>` +
      `<circle cx="${bx}" cy="${h / 2 + 1}" r="${narrow ? 26 : 27}" fill="none" stroke="${accent}" stroke-width="2"/>` +
      `<circle cx="${bx}" cy="${h / 2 + 1}" r="${narrow ? 22 : 23}" fill="none" stroke="${accent}" stroke-width=".75" stroke-dasharray="2 3"/>` +
      text(bx, h / 2 + 6, item.badge, { size: item.badge.length > 3 ? 11.5 : 16, weight: 700, fill: accent, anchor: 'middle' }) +
      title,
  );
}

// ---------- what I am building ----------
function now(n, t, narrow) {
  const accent = t[n.accent];
  const w = narrow ? 420 : 850;
  const h = 150;
  return svg(
    w, h + 8,
    `<rect x="1" y="1" width="${w - 2}" height="${h}" rx="10" fill="${t.card}" stroke="${t.line}"/>` +
      `<rect x="1" y="18" width="4" height="${h - 34}" fill="${accent}"/>` +
      text(26, 40, n.title, { size: 24, weight: 700, spacing: 2, fill: t.ink }) +
      text(w - 24, 38, n.tag, { size: 13, family: SERIF, italic: true, fill: t.muted, anchor: 'end' }) +
      n.lines.map((l, i) => text(26, 70 + i * 21, l, { size: narrow ? 13 : 15, fill: t.ink })).join('') +
      `<circle class="p" cx="31" cy="${h - 24}" r="4" fill="${t.green}"/>` +
      text(44, h - 19, n.status, { size: 13, fill: t.green }) +
      text(w - 24, h - 19, narrow ? '↗' : `${n.linkText} ↗`, { size: 13, fill: t.blue, anchor: 'end' }),
    '.p{animation:p 2s infinite}@keyframes p{50%{opacity:.25}}',
  );
}

// ---------- repositories ----------
const LANG = { Python: '#3572a5', TypeScript: '#3178c6', Dart: '#00b4ab' };

function work(item, t, narrow) {
  const w = narrow ? 420 : 850;
  const h = narrow ? 68 : 40;
  const stars = `★ ${stats.stars[item.repo] ?? 0}`;
  const body = narrow
    ? `<circle cx="9" cy="17" r="5" fill="${LANG[item.lang]}"/>` +
      text(22, 22, item.repo, { size: 15, weight: 600, family: MONO, fill: t.ink }) +
      text(w - 4, 22, stars, { size: 13, fill: t.gold, anchor: 'end' }) +
      text(22, 46, item.text, { size: 11.5, fill: t.muted })
    : `<circle cx="9" cy="20" r="5" fill="${LANG[item.lang]}"/>` +
      text(22, 25, item.repo, { size: 15, weight: 600, family: MONO, fill: t.ink }) +
      text(232, 25, item.text, { size: 13.5, fill: t.muted }) +
      text(w - 4, 25, stars, { size: 13, fill: t.gold, anchor: 'end' });
  return svg(w, h, body + `<path d="M0 ${h - 2}H${w}" stroke="${t.line}" stroke-dasharray="2 4"/>`);
}

// ---------- stack ----------
function stack(t, narrow) {
  const w = narrow ? 420 : 850;
  let x = 0;
  let y = 4;
  let out = '';
  for (const s of config.stack) {
    const cw = Math.round(s.length * 8.2 + 26);
    if (x + cw > w - 2) [x, y] = [0, y + 40];
    out +=
      `<rect x="${x + 1}" y="${y}" width="${cw}" height="30" rx="15" fill="${t.card}" stroke="${t.line}"/>` +
      text(x + 1 + cw / 2, y + 20, s, { size: 13, fill: t.ink, anchor: 'middle' });
    x += cw + 10;
  }
  return svg(w, y + 40, out);
}

// ---------- the past year ----------
function year(t, narrow) {
  const w = narrow ? 420 : 850;
  const h = 170;
  const floor = h - 12;
  const max = Math.max(1, ...stats.weeks);
  // Square root keeps quiet weeks visible next to a hackathon spike.
  const pts = stats.weeks.map((n, i) => [
    (i / (stats.weeks.length - 1)) * (w - 4) + 2,
    floor - Math.sqrt(n / max) * 100,
  ]);
  const line = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
  return svg(
    w, h,
    `<defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t.blue}" stop-opacity=".35"/><stop offset="1" stop-color="${t.blue}" stop-opacity="0"/></linearGradient></defs>` +
      text(2, 28, stats.total.toLocaleString('en-US'), { size: 28, family: SERIF, italic: true, fill: t.ink }) +
      text(2, 48, 'contributions in the past year', { size: 12, fill: t.muted }) +
      `<path d="${line}L${w - 2} ${floor}L2 ${floor}z" fill="url(#a)"/>` +
      `<path d="${line}" fill="none" stroke="${t.blue}" stroke-width="2" stroke-linejoin="round"/>` +
      `<path d="M0 ${floor}H${w}" stroke="${t.line}"/>`,
  );
}

// ---------- footer ----------
function footer(t, narrow) {
  const w = narrow ? 420 : 850;
  return svg(
    w, 96,
    `<g class="bob">${duck(w / 2 - 21, 6, 3)}</g>` +
      `<path d="M${w / 2 - 46} 44h30m12 4h44" stroke="${t.line}" stroke-width="2"/>` +
      text(w / 2, 78, 'Still learning. Still shipping.', { size: 14, family: SERIF, italic: true, fill: t.muted, anchor: 'middle' }),
    '.bob{animation:b 3s ease-in-out infinite}@keyframes b{50%{transform:translateY(3px)}}',
  );
}

// ---------- write pictures and README ----------
const raw = `https://raw.githubusercontent.com/${config.repo}/${config.branch}/assets`;

function picture(id, draw, alt, url) {
  for (const [theme, t] of Object.entries(THEMES)) {
    writeFileSync(new URL(`assets/${id}-${theme}.svg`, root), draw(t, false));
    writeFileSync(new URL(`assets/${id}-narrow-${theme}.svg`, root), draw(t, true));
  }
  const img =
    '<picture>' +
    `<source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="${raw}/${id}-narrow-dark.svg">` +
    `<source media="(max-width: 600px)" srcset="${raw}/${id}-narrow-light.svg">` +
    `<source media="(prefers-color-scheme: dark)" srcset="${raw}/${id}-dark.svg">` +
    `<img src="${raw}/${id}-light.svg" alt="${esc(alt)}" width="100%">` +
    '</picture>';
  return url ? `<a href="${url}">${img}</a>` : img;
}

const section = (...items) => `<p>\n  ${items.join('\n  ')}\n</p>`;
const heading = (id, title) => picture(`label-${id}`, (t, n) => label(title, t, n), title);

const readme = [
  '<!-- Generated by scripts/render.mjs from data/config.json. Edit the config, not this file. -->',
  section(picture('hero', hero, `${config.name} — ${config.role}. ${config.motto}`)),
  section(
    heading('wins', 'Wins'),
    ...config.wins.map((w) => picture(`win-${w.id}`, (t, n) => win(w, t, n), `${w.title}. ${w.text}`, w.url)),
  ),
  section(
    heading('now', 'Building now'),
    ...config.now.map((p) =>
      picture(`now-${p.id}`, (t, n) => now(p, t, n), `${p.title}: ${p.lines.join(' ')} ${p.status}.`, p.url),
    ),
  ),
  section(
    heading('work', 'Selected work'),
    ...config.work.map((r) =>
      picture(`work-${r.repo}`, (t, n) => work(r, t, n), `${r.repo}: ${r.text}`, `https://github.com/${config.login}/${r.repo}`),
    ),
  ),
  section(heading('stack', 'Stack'), picture('stack', stack, `Stack: ${config.stack.join(', ')}`)),
  section(heading('year', 'The past year'), picture('year', year, `${stats.total} contributions in the past year`)),
  section(picture('footer', footer, 'Still learning. Still shipping.')),
  `<p align="center">\n  ${config.links.map((l) => `<a href="${l.url}">${esc(l.label)}</a>`).join(' ·\n  ')}\n</p>`,
].join('\n\n');

writeFileSync(new URL('README.md', root), readme + '\n');
console.log('README.md and assets/ written');
