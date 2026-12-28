// Contrast check for every palette jc-themes.js ships.
//
// Run: node tools/theme-contrast.mjs
//
// It loads jc-themes.js in a stubbed DOM, reads the palettes it exports, and
// checks the pairs that decide whether text stays readable and buttons stay
// visible. The default theme ships no variables of its own (it is the site's
// own palette from premium.css), so its values are listed here as the baseline.
// Exits non-zero when any palette fails.
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';

const file = path.join(process.cwd(), 'jc-themes.js');
const source = fs.readFileSync(file, 'utf8');

// The site's own palette, from premium.css :root (the theme "dark" adds nothing).
const BASELINE = {
  '--bg': '#08060d', '--surface': '#110c1b', '--card': '#191126', '--raised': '#221733',
  '--accent': '#9333ea', '--accent2': '#7e22ce', '--cyan': '#c084fc', '--gold': '#e9d5ff',
  '--text': '#f7f2ff', '--muted': '#aaa0b8', '--border': 'rgba(192, 132, 252, .22)'
};

function makeEl() {
  const el = {
    style: { setProperty() {}, removeProperty() {}, getPropertyValue() { return ''; } },
    textContent: '', hidden: false, className: '', id: '', type: '',
    setAttribute() {}, getAttribute() { return null; }, appendChild() {}, remove() {},
    addEventListener() {}, querySelector() { return null; }, querySelectorAll() { return []; },
    focus() {}, getBoundingClientRect() { return { top: 0, left: 0, right: 0, bottom: 0, width: 0, height: 0 }; },
    offsetWidth: 0, offsetHeight: 0, children: [], classList: { add() {}, remove() {}, contains() { return false; } }
  };
  return el;
}

const documentStub = {
  readyState: 'complete',
  documentElement: makeEl(),
  head: makeEl(),
  body: makeEl(),
  createElement: makeEl,
  getElementById() { return null; },
  querySelector() { return null; },
  querySelectorAll() { return []; },
  addEventListener() {}
};
const windowStub = { innerWidth: 390, innerHeight: 844, addEventListener() {}, getComputedStyle() { return { getPropertyValue() { return ''; } }; } };
const localStorageStub = { getItem() { return null; }, setItem() {}, removeItem() {} };

const context = vm.createContext({
  window: windowStub,
  document: documentStub,
  localStorage: localStorageStub,
  getComputedStyle: windowStub.getComputedStyle,
  console
});
vm.runInContext(source, context);

const THEMES = context.window.JC_THEMES;
const contrast = context.window.JC_CONTRAST;
const palette = context.window.JC_PALETTE;

function hex(value, fallback) {
  const m = String(value || '').trim().match(/^#([0-9a-f]{6})$/i);
  return m ? '#' + m[1].toLowerCase() : fallback;
}

function varsFor(theme) {
  const out = Object.assign({}, BASELINE);
  for (const [k, v] of Object.entries(theme.vars || {})) {
    if (k.startsWith('--') && !k.includes('border')) out[k] = v;
  }
  return out;
}

const RULES = [
  { name: 'text on page background', fg: '--text', bg: '--bg', min: 7 },
  { name: 'text on cards', fg: '--text', bg: '--card', min: 7 },
  { name: 'muted text on cards', fg: '--muted', bg: '--card', min: 4.5 },
  { name: 'muted text on background', fg: '--muted', bg: '--bg', min: 4.5 },
  { name: 'accent visible on cards', fg: '--accent', bg: '--card', min: 3 },
  { name: 'white text on the accent bar', fg: '#ffffff', bg: '--accent', min: 4.5 },
  { name: 'white text on accent2', fg: '#ffffff', bg: '--accent2', min: 4.5 },
  { name: 'dark text on cyan pills', fg: '--cyan', bg: '#041022', min: 4.5 },
  { name: 'dark text on the gold badge', fg: '--gold', bg: '#1a1205', min: 4.5 }
];

const INFO = [];

let failures = 0;
const rows = [];

for (const [key, theme] of Object.entries(THEMES)) {
  const vars = varsFor(theme);
  for (const rule of RULES) {
    const fg = rule.fg.startsWith('#') ? rule.fg : hex(vars[rule.fg], '#000000');
    const bg = rule.bg.startsWith('#') ? rule.bg : hex(vars[rule.bg], '#000000');
    const ratio = contrast(fg, bg);
    const ok = ratio >= rule.min;
    if (!ok) failures++;
    rows.push({ theme: key, check: rule.name, ratio: ratio.toFixed(2), min: rule.min, ok });
  }
  const info = INFO.map((i) => {
    const fg = i.fg.startsWith('#') ? i.fg : hex(vars[i.fg], '#000000');
    const bg = i.bg.startsWith('#') ? i.bg : hex(vars[i.bg], '#000000');
    return `${i.name}: ${contrast(fg, bg).toFixed(2)}`;
  }).join(' · ');
  console.log(`\n${key} (${theme.label})  ${info}`);
  for (const row of rows.filter((r) => r.theme === key)) {
    console.log(`  ${row.ok ? 'ok  ' : 'FAIL'} ${row.check.padEnd(30)} ${row.ratio} (min ${row.min})`);
  }
}

// the custom palette generator: a spread of hues plus greys
const samples = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#14b8a6', '#0ea5e9', '#6366f1', '#a855f7', '#ec4899',
  '#7f1d1d', '#14532d', '#1e3a8a', '#4c1d95', '#78350f', '#111827', '#64748b', '#e5e7eb', '#ffffff', '#000000'];
console.log('\ncustom colour generator');
let customFailures = 0;
for (const sample of samples) {
  const p = palette(sample);
  const checks = [
    ['text on bg', contrast(p['--text'], p['--bg']), 7],
    ['text on card', contrast(p['--text'], p['--card']), 7],
    ['muted on card', contrast(p['--muted'], p['--card']), 4.5],
    ['accent on card', contrast(p['--accent'], p['--card']), 3],
    ['dark text on cyan', contrast(p['--cyan'], '#041022'), 4.5],
    ['badge gold', contrast(p['--gold'], '#1a1205'), 4.5],
    ['white on accent', contrast('#ffffff', p['--accent']), 4.5],
    ['white on accent2', contrast('#ffffff', p['--accent2']), 4.5]
  ];
  const bad = checks.filter(([, ratio, min]) => ratio < min);
  if (bad.length) {
    customFailures++;
    console.log(`  FAIL ${sample} -> ${bad.map(([n, r, m]) => `${n} ${r.toFixed(2)} < ${m}`).join(', ')}`);
  }
}
if (!customFailures) console.log(`  ok   ${samples.length} colours, every pair passed`);

const totalFailures = failures + customFailures;
console.log(`\n${totalFailures ? 'FAILED' : 'PASSED'}: ${Object.keys(THEMES).length} themes, ${samples.length} custom colours, ${totalFailures} problem(s)`);
process.exit(totalFailures ? 1 : 0);
