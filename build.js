#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const ORIGIN = 'https://manapool.com';
const ROUTES = ['', 'cards', 'browse_sealed', 'decks', 'unique-cards', 'auth', 'add-deck', 'cart', 'optimizer', 'seller-directory', 'seller-info', 'search-tips', 'gradeyard'];
const SKIP_FILES = /^Toaster\./;
const SKIP_CONTENT = /\.maplibregl-/;
const VERSION = require('./package.json').version;
const REPO = 'https://github.com/furioursus/mana-pool-userstyles';
const RAW = 'https://raw.githubusercontent.com/furioursus/mana-pool-userstyles/main';
const OUT = {
  dark: path.join(__dirname, 'styles', 'mana-pool-dark.user.css'),
  protan: path.join(__dirname, 'styles', 'mana-pool-protanopia.user.css'),
};

const NEUTRAL_FAMILIES = new Set(['gray', 'slate', 'neutral', 'stone', 'zinc', 'white', 'black']);
const STATE_HUES = { green: 'success', emerald: 'success', red: 'danger' };

const TOKENS = `  color-scheme: dark;
  --mpd-surface-1: #0c1424;
  --mpd-surface-2: #121c2f;
  --mpd-surface-3: #1a2538;
  --mpd-surface-4: #253146;
  --mpd-surface-5: #334155;
  --mpd-text-1: #f1f5f9;
  --mpd-text-2: #cbd5e1;
  --mpd-text-3: #a3b1c6;
  --mpd-link: #7aadfb;
  --mpd-border-1: #1c2739;
  --mpd-border-2: #2a374c;
  --mpd-border-3: #3b4a61;
  --mpd-border-strong: #94a3b8;
  --destructive: 0 72.2% 45%;
  --destructive-foreground: 0 0% 100%;`;

// ---------- color math ----------

function hexToRgba(hex) {
  let h = hex.slice(1);
  if (h.length === 3 || h.length === 4) h = [...h].map((c) => c + c).join('');
  const n = (i) => parseInt(h.slice(i, i + 2), 16) / 255;
  return { r: n(0), g: n(2), b: n(4), a: h.length === 8 ? n(6) : 1 };
}

function toOklch({ r, g, b }) {
  const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  const [R, G, B] = [lin(r), lin(g), lin(b)];
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const Bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return { L, C: Math.hypot(A, Bb), h: ((Math.atan2(Bb, A) * 180) / Math.PI + 360) % 360 };
}

function oklchToRgb({ L, C, h }) {
  const a = C * Math.cos((h * Math.PI) / 180);
  const b = C * Math.sin((h * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const gam = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
  return {
    r: gam(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    g: gam(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    b: gam(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  };
}

function oklchToHex(lch) {
  let c = { ...lch };
  const inGamut = (p) => [p.r, p.g, p.b].every((v) => v >= -0.0005 && v <= 1.0005);
  let rgb = oklchToRgb(c);
  while (!inGamut(rgb) && c.C > 0) {
    c.C = Math.max(0, c.C - 0.004);
    rgb = oklchToRgb(c);
  }
  const to = (v) => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0');
  return '#' + to(rgb.r) + to(rgb.g) + to(rgb.b);
}

// ---------- CSS reading ----------

function parse(css) {
  const rules = [];
  const stack = [];
  let i = 0;
  let start = 0;
  let quote = null;
  while (i < css.length) {
    const ch = css[i];
    if (quote) {
      if (ch === '\\') i++;
      else if (ch === quote) quote = null;
    } else if (ch === '\\') i++;
    else if (ch === '"' || ch === "'") quote = ch;
    else if (ch === '/' && css[i + 1] === '*') {
      const end = css.indexOf('*/', i + 2);
      css = css.slice(0, i) + css.slice(end + 2);
      continue;
    } else if (ch === '{') {
      const prelude = css.slice(start, i).trim();
      if (prelude.startsWith('@')) {
        stack.push(prelude);
        start = i + 1;
      } else {
        let j = i + 1;
        let q = null;
        while (j < css.length && (q || css[j] !== '}')) {
          if (q) {
            if (css[j] === '\\') j++;
            else if (css[j] === q) q = null;
          } else if (css[j] === '\\') j++;
          else if (css[j] === '"' || css[j] === "'") q = css[j];
          j++;
        }
        rules.push({ at: [...stack], selector: prelude, body: css.slice(i + 1, j) });
        i = j;
        start = j + 1;
      }
    } else if (ch === '}') {
      stack.pop();
      start = i + 1;
    } else if (ch === ';' && stack.length === 0) start = i + 1;
    i++;
  }
  return rules;
}

function splitTop(str, sep) {
  const out = [];
  let depth = 0;
  let cur = '';
  let quote = null;
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (quote) {
      cur += ch;
      if (ch === '\\') cur += str[++i];
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") quote = ch;
    if (ch === '\\') {
      cur += ch + str[++i];
      continue;
    }
    if (ch === '(' || ch === '[') depth++;
    if (ch === ')' || ch === ']') depth--;
    if (ch === sep && depth === 0) {
      out.push(cur);
      cur = '';
    } else cur += ch;
  }
  if (cur.trim()) out.push(cur);
  return out;
}

function readTheme(rules) {
  const theme = {};
  for (const r of rules) {
    if (!r.selector.startsWith(':root')) continue;
    for (const d of splitTop(r.body, ';')) {
      const m = d.match(/^\s*(--color-[\w-]+)\s*:\s*(#[0-9a-f]{3,8})\s*$/i);
      if (m && !(m[1] in theme)) theme[m[1]] = m[2];
    }
  }
  return theme;
}

function resolve(value, theme) {
  const important = /!important\s*$/.test(value);
  let v = value.replace(/\s*!important\s*$/, '').trim();
  let alpha = 1;
  const mix = v.match(/^color-mix\(in (?:oklab|srgb),\s*(.+?)\s+([\d.]+)%\s*,\s*transparent\)$/);
  if (mix) {
    v = mix[1];
    alpha = parseFloat(mix[2]) / 100;
  }
  let ref = null;
  const vr = v.match(/^var\((--color-([a-z]+)(?:-(\d+))?)(?:,[^)]*)?\)$/);
  if (vr) {
    if (!theme[vr[1]]) return null;
    ref = { name: vr[1], family: vr[2], step: vr[3] ? +vr[3] : null };
    v = theme[vr[1]];
  }
  if (v === 'white') v = '#fff';
  if (v === 'black') v = '#000';
  if (!/^#[0-9a-f]{3,8}$/i.test(v)) return null;
  const rgba = hexToRgba(v);
  const lch = toOklch(rgba);
  const family = ref ? ref.family : null;
  const neutral = family ? NEUTRAL_FAMILIES.has(family) : lch.C < 0.025;
  return { ...lch, alpha: alpha * rgba.a, ref, neutral, hex: v, important };
}

// ---------- light value -> dark value ----------

const KIND = {
  'background-color': 'bg',
  background: 'bg',
  '--tw-gradient-from': 'bg',
  '--tw-gradient-via': 'bg',
  '--tw-gradient-to': 'bg',
  color: 'text',
  'border-color': 'border',
  'border-top-color': 'border',
  'border-right-color': 'border',
  'border-bottom-color': 'border',
  'border-left-color': 'border',
  'border-inline-color': 'border',
  'border-block-color': 'border',
  'border-inline-start-color': 'border',
  'border-inline-end-color': 'border',
  'outline-color': 'border',
  'text-decoration-color': 'border',
  '--tw-ring-color': 'ring',
  '--tw-inset-ring-color': 'ring',
  '--tw-ring-offset-color': 'bg',
  'caret-color': 'text',
};

function withAlpha(token, alpha) {
  if (alpha >= 0.995) return `var(${token})`;
  return `color-mix(in srgb, var(${token}) ${Math.round(alpha * 100)}%, transparent)`;
}

function chroma(c, L, C, tint) {
  const n = (x) => +x.toFixed(3);
  const a = c.alpha >= 0.995 ? '' : ` / ${+c.alpha.toFixed(2)}`;
  const role = c.ref && STATE_HUES[c.ref.family];
  const hue = role ? `var(--cvd-${role}-hue, ${n(c.h)})` : n(c.h);
  if (role === 'danger' && tint) return `oklch(calc(${L} + var(--cvd-danger-dark-l, 0)) calc(${n(C)} + var(--cvd-danger-dark-c, 0)) ${hue}${a})`;
  return `oklch(${L} ${n(C)} ${hue}${a})`;
}

function darken(kind, c) {
  const { L, alpha, neutral } = c;
  if (kind === 'bg') {
    if (neutral) {
      if (L > 0.995 && alpha < 0.5) return null;
      if (L > 0.995) return withAlpha('--mpd-surface-1', alpha);
      if (L >= 0.975) return withAlpha('--mpd-surface-2', alpha);
      if (L >= 0.95) return withAlpha('--mpd-surface-3', alpha);
      if (L >= 0.9) return withAlpha('--mpd-surface-4', alpha);
      if (L >= 0.8) return withAlpha('--mpd-surface-5', alpha);
      return null;
    }
    const tint = c.ref && c.ref.step ? c.ref.step <= 200 : L >= 0.93;
    if (!tint) return null;
    const step = c.ref && c.ref.step ? c.ref.step : 100;
    return chroma(c, step <= 50 ? 0.24 : step <= 100 ? 0.27 : 0.32, step <= 50 ? 0.045 : 0.06, true);
  }
  if (kind === 'text') {
    if (neutral) {
      if (L <= 0.3) return withAlpha('--mpd-text-1', alpha);
      if (L <= 0.4) return withAlpha('--mpd-text-2', alpha);
      if (L <= 0.6) return withAlpha('--mpd-text-3', alpha);
      return null;
    }
    if (L >= 0.68) return null;
    return chroma(c, L < 0.45 ? 0.86 : L < 0.56 ? 0.8 : 0.75, Math.min(c.C, 0.13));
  }
  if (kind === 'border' || kind === 'ring') {
    if (neutral) {
      if (L > 0.995) return kind === 'ring' || alpha < 0.5 ? null : withAlpha('--mpd-surface-1', alpha);
      if (L >= 0.95) return withAlpha('--mpd-border-1', alpha);
      if (L >= 0.9) return withAlpha('--mpd-border-2', alpha);
      if (L >= 0.8) return withAlpha('--mpd-border-3', alpha);
      if (L <= 0.4 && alpha >= 0.5) return withAlpha('--mpd-border-strong', alpha);
      return null;
    }
    const tint = c.ref && c.ref.step ? c.ref.step <= 300 : L >= 0.85;
    if (!tint) return null;
    return chroma(c, 0.45, Math.min(c.C, 0.11));
  }
  return null;
}

// ---------- selectors ----------

function guard(sel, kind) {
  const m = sel.match(/\.((?:[\w-]+\\:)*)(bg|text|border|ring|divide|outline|decoration|from|via|to)-/);
  if (!m || /[ >~+]/.test(sel.slice(m.index).replace(/\([^)]*\)/g, ''))) return '';
  const variants = m[1].replace(/\\/g, '');
  return `:not(:where([class*="dark:${variants}${m[2]}-"]))`;
}

function darkSelector(sel, scope, kind) {
  const s = sel.trim();
  if (/^(:root|html|:host)\b/.test(s)) return null;
  const pe = s.match(/^(.*?)(::[\w-]+(?:\([^)]*\))?|:after|:before)$/);
  const head = pe ? pe[1] : s;
  const tail = pe ? pe[2] : '';
  const where = head.match(/^:where\((.*)\)$/);
  if (where) return `${scope} ${where[1]}${tail}`;
  if (head === '*' || head === '') return `${scope} ${head}${tail}`;
  return `${scope} ${head}${guard(head, kind)}${tail}`;
}

// ---------- build ----------

function buildDark(sheets, theme, scope) {
  const out = new Map();
  let seen = 0;
  for (const rules of sheets) {
    for (const r of rules) {
      if (r.selector.includes('.dark') || r.selector.startsWith('@')) continue;
      if (r.at.some((a) => /^@(keyframes|property|font-face|media print|media \(forced-colors)/.test(a))) continue;
      const decls = [];
      for (const d of splitTop(r.body, ';')) {
        const idx = d.indexOf(':');
        if (idx < 0) continue;
        const prop = d.slice(0, idx).trim();
        const kind = KIND[prop];
        if (!kind) continue;
        if (kind === 'text' && /^\s*hsl\(var\(--primary\)( \/ 1)?\)\s*(!important)?\s*$/.test(d.slice(idx + 1))) {
          if (/!important/.test(d)) decls.push({ prop: '--primary', kind, value: '216 94% 73%' });
          else decls.push({ prop, kind, value: 'var(--mpd-link)' });
          continue;
        }
        const c = resolve(d.slice(idx + 1), theme);
        if (!c) continue;
        seen++;
        const v = darken(kind, c);
        if (!v) continue;
        if (c.important && c.ref) decls.push({ prop: c.ref.name, kind, value: v });
        else decls.push({ prop, kind, value: c.important ? v + ' !important' : v });
      }
      if (!decls.length) continue;
      const at = r.at.filter((a) => !/^@layer|^@supports \(color:color-mix/.test(a)).join('{');
      for (const sel of splitTop(r.selector, ',')) {
        const ds = darkSelector(sel, scope, decls[0].kind);
        if (!ds) continue;
        const key = at + '|' + ds;
        const entry = out.get(key) || { at, selector: ds, decls: new Map() };
        for (const d of decls) entry.decls.set(d.prop, d.value);
        out.set(key, entry);
      }
    }
  }
  const groups = [];
  for (const e of out.values()) {
    const body = [...e.decls].map(([p, v]) => `${p}: ${v}`).join('; ');
    const last = groups[groups.length - 1];
    if (last && last.at === e.at && last.body === body) last.selectors.push(e.selector);
    else groups.push({ at: e.at, body, selectors: [e.selector] });
  }
  const lines = [];
  for (const g of groups) {
    const rule = `${g.selectors.join(',\n')} { ${g.body} }`;
    lines.push(g.at ? `${g.at} {\n${rule}\n${'}'.repeat(g.at.split('{').length)}` : rule);
  }
  return { css: lines.join('\n'), rules: out.size, seen };
}

function buildExtras(sheets, scope) {
  const names = new Set();
  for (const r of sheets.flat()) for (const m of r.body.matchAll(/--tw-prose-invert-([a-z-]+)\s*:/g)) names.add(m[1]);
  const prose = [...names].map((n) => `--tw-prose-${n}: var(--tw-prose-invert-${n})`).join('; ');
  return [
    names.size ? `${scope} .prose:not(:where([class*="prose-invert"])) { ${prose}; --tw-prose-links: var(--mpd-link) }` : '',
    `${scope} svg#Layer_2 .cls-2 { fill: var(--mpd-text-1) }`,
    ...svgPatterns(sheets, scope),
    ...SELLER_CHART.map(([sel, decl]) => `${scope} .seller-page svg ${sel} { ${decl} }`),
    `${scope} :is(${STRIPE_FIELDS.join(', ')}) iframe { filter: invert(1) hue-rotate(180deg) }`,
  ].filter(Boolean).join('\n');
}

// Checkout's card fields are Stripe iframes from another origin, so no CSS reaches the text inside.
// The page doesn't give Stripe a text color, so Stripe draws its default near-black on a transparent
// frame. Inverting the frame from outside turns that light; hue-rotate puts hues back near where they were.
const STRIPE_FIELDS = ['#cardNumber', '#expirationDate', '#cvc'];

const SELLER_CHART = [
  ['[fill="#eef2ff"]', 'fill: rgb(122 173 251 / 0.16)'],
  ['[stroke="#233fb6"]', 'stroke: var(--mpd-link)'],
  ['circle[fill="#233fb6"]', 'fill: var(--mpd-link); stroke: var(--mpd-surface-1)'],
  ['rect[fill="white"]', 'fill: var(--mpd-surface-5)'],
  ['circle[fill="white"]', 'fill: var(--mpd-surface-3)'],
  ['line[stroke="#e2e8f0"]', 'stroke: var(--mpd-border-2)'],
  ['text[fill="#64748b"]', 'fill: var(--mpd-text-3)'],
  ['text[fill="#475569"]', 'fill: var(--mpd-text-2)'],
];

const SURFACE_L =toOklch(hexToRgba('#0c1424')).L;

function svgPatterns(sheets, scope) {
  const out = [];
  for (const r of sheets.flat()) {
    const m = r.body.match(/background-image\s*:\s*url\((["']?)(data:image\/svg\+xml,[^)]*?)\1\)/);
    if (!m) continue;
    let svg = decodeURIComponent(m[2].slice(m[2].indexOf(',') + 1));
    let changed = false;
    svg = svg.replace(/(stroke|fill)=(['"])#([0-9a-f]{3,6})\2/gi, (all, attr, q, hex) => {
      const c = toOklch(hexToRgba('#' + hex));
      if (c.L < 0.85) return all;
      changed = true;
      return `${attr}=${q}${oklchToHex({ L: SURFACE_L + (1 - c.L), C: c.C, h: c.h })}${q}`;
    });
    if (!changed) continue;
    const uri = 'data:image/svg+xml,' + encodeURIComponent(svg).replace(/'/g, '%27');
    const rule = `${scope} ${r.selector} { background-image: url("${uri}") }`;
    const at = r.at.filter((a) => !/^@layer/.test(a));
    out.push(at.length ? `${at.join(' { ')} { ${rule} ${'}'.repeat(at.length)}` : rule);
  }
  return out;
}

function nativeDark(sheets) {
  const tokens = [];
  const rules = [];
  for (const sheet of sheets) {
    for (const r of sheet) {
      if (r.at.some((a) => /^@supports \(color:color-mix/.test(a)) === false && r.selector === '.dark') tokens.push(r.body);
      else if (/:is\(\.dark \*\)/.test(r.selector)) {
        const at = r.at.filter((a) => !/^@layer/.test(a));
        const rule = `${r.selector.replace(/:is\(\.dark \*\)/g, '')} { ${r.body} }`;
        rules.push(at.length ? `${at.join(' { ')} { ${rule} ${'}'.repeat(at.length)}` : rule);
      }
    }
  }
  return { tokens: tokens.join(';'), rules: rules.join('\n') };
}

const CVD = {
  success: { hue: 190, shift: 0.04, chroma: 1, max: 0.2 },
  danger: { hue: 30, shift: -0.08, chroma: 1.3, max: 0.25, darkL: 0.08, darkC: 0.05 },
};

function protanColor(hex, role) {
  const c = toOklch(hexToRgba(hex));
  const p = CVD[role];
  const L = Math.min(0.99, Math.max(0.1, c.L + p.shift * (c.L > 0.8 ? 0.35 : c.L < 0.6 && p.shift < 0 ? 1 : 0)));
  return { L, C: Math.min(c.C * p.chroma, p.max), h: p.hue };
}

function buildProtan(theme, scope) {
  const n = (x) => +x.toFixed(3);
  const lines = [];
  for (const [name, hex] of Object.entries(theme)) {
    const role = STATE_HUES[name.match(/^--color-([a-z]+)/)[1]];
    if (!role) continue;
    const c = protanColor(hex, role);
    lines.push(`  ${name}: oklch(${n(c.L)} ${n(c.C)} var(--cvd-${role}-hue));`);
  }
  return `${scope} {\n  --cvd-success-hue: ${CVD.success.hue};\n  --cvd-danger-hue: ${CVD.danger.hue};\n  --cvd-danger-dark-l: ${CVD.danger.darkL};\n  --cvd-danger-dark-c: ${CVD.danger.darkC};\n${lines.join('\n')}\n}`;
}

async function fetchSheets() {
  const urls = new Set();
  for (const route of ROUTES) {
    const res = await fetch(`${ORIGIN}/${route}`, { headers: { 'user-agent': 'Mozilla/5.0' } });
    if (!res.ok) continue;
    for (const m of (await res.text()).matchAll(/\/_app\/immutable\/assets\/[\w.-]+\.css/g)) urls.add(m[0]);
  }
  const sheets = [];
  for (const u of [...urls].sort()) {
    const name = path.basename(u);
    if (SKIP_FILES.test(name)) continue;
    sheets.push({ name, css: await (await fetch(ORIGIN + u)).text() });
  }
  return sheets;
}

function readLocal(dir) {
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.css') && !SKIP_FILES.test(f))
    .sort()
    .map((name) => ({ name, css: fs.readFileSync(path.join(dir, name), 'utf8') }));
}

async function load(from) {
  const files = (from ? readLocal(from) : await fetchSheets()).filter((f) => !SKIP_CONTENT.test(f.css));
  const sheets = files.map((f) => parse(f.css));
  return { files, sheets, theme: readTheme(sheets.flat()) };
}

async function main() {
  const args = process.argv.slice(2);
  const write = args.includes('--write');
  const from = args.find((a) => a.startsWith('--from='));
  const { files, sheets, theme } = await load(from && from.slice(7));

  const dark = buildDark(sheets, theme, ':root');
  const native = nativeDark(sheets);
  const userHead = (name, file, desc) =>
    `/* ==UserStyle==\n@name ${name}\n@namespace furioursus.dev\n@version ${VERSION}\n@description ${desc}\n@author Christopher Kennedy-Nuñez\n@homepageURL ${REPO}\n@supportURL ${REPO}/issues\n@updateURL ${RAW}/styles/${file}\n@license MIT\n==/UserStyle== */\n`;
  const wrap = (body) => `@-moz-document domain("manapool.com") {\n${body}\n}\n`;
  const darkCss =
    userHead('Mana Pool Dark', path.basename(OUT.dark), 'Dark mode for manapool.com') +
    wrap(`:root { ${native.tokens} }\n:root {\n${TOKENS}\n}\n${native.rules}\n${dark.css}\n${buildExtras(sheets, ':root')}`);
  const protanCss =
    userHead('Mana Pool Protanopia', path.basename(OUT.protan), 'Protanopia-friendly success and danger colors for manapool.com') +
    wrap(buildProtan(theme, ':root'));

  const report = {
    sheets: files.map((f) => f.name),
    themeColors: Object.keys(theme).length,
    colorDeclarationsRead: dark.seen,
    darkRules: dark.rules,
    bytes: { dark: darkCss.length, protan: protanCss.length },
  };
  console.log(JSON.stringify(report, null, 2));
  if (!write) {
    console.log('Dry run. Pass --write to write the userstyles.');
    return;
  }
  fs.writeFileSync(OUT.dark, darkCss);
  fs.writeFileSync(OUT.protan, protanCss);
  console.log('Wrote', Object.values(OUT).map((p) => path.relative(__dirname, p)).join(', '));
}

if (require.main === module) {
  main().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}

module.exports = { load, buildDark, buildExtras, buildProtan, TOKENS, VERSION, parse, readTheme, toOklch, hexToRgba, oklchToHex, protanColor, CVD };
