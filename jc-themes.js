/* JustCinema whole-site themes.
 *
 * Loaded blocking in <head>, so the palette is decided before the body paints and
 * the page never flashes the old colours. Every theme only re-points the CSS
 * variables the site already uses, plus the few places that hardcode a colour
 * (body gradient, top bar, bottom dock). No component is rewritten and nothing
 * is moved.
 *
 * The picker is one small panel: a curated set of palettes, each shown as a
 * swatch of its own colours, and a custom colour with a real colour input. Every
 * palette is checked for contrast before it ships: body text on its background,
 * muted text on cards, white on the accent used by buttons, the light cyan that
 * carries dark text, and the gold badge. See tools/theme-contrast.mjs.
 *
 * The palettes are all dark on purpose. Much of the site paints its own
 * sections with fixed dark gradients and fixed light greys (for example
 * .sec-sub), so a light palette would leave parts of the page unreadable
 * without rewriting components in other files.
 */
(function () {
  'use strict';

  var THEMES = {
    dark: {
      label: 'الليلي',
      swatch: { bg: '#060608', surface: '#111216', accent: '#ef4444' },
      vars: {}
    },
    ocean: {
      label: 'المحيط',
      swatch: { bg: '#04121f', surface: '#061f30', accent: '#0369a1' },
      vars: {
        '--bg': '#04121f', '--surface': '#061b2b', '--card': '#05192a', '--raised': '#0a2c45',
        '--accent': '#0369a1', '--accent2': '#075985', '--cyan': '#7dd3fc',
        '--gold': '#fbbf24', '--text': '#eaf6ff', '--muted': '#a8cfe3',
        '--border': 'rgba(125, 211, 252, .26)'
      },
      body: 'radial-gradient(circle at 50% 0%, #0a3350 0%, #04121f 58%)',
      bar: 'rgba(4, 18, 31, .88)',
      dock: 'rgba(6, 26, 44, .96)',
      shadow: '0 10px 30px rgba(0, 0, 0, .38)'
    },
    crimson: {
      label: 'القرمزي',
      swatch: { bg: '#14060a', surface: '#1f0810', accent: '#cf1b45' },
      vars: {
        '--bg': '#14060a', '--surface': '#1f0810', '--card': '#260912', '--raised': '#350f1c',
        '--accent': '#cf1b45', '--accent2': '#881337', '--cyan': '#fda4af',
        '--gold': '#fbbf24', '--text': '#fff1f2', '--muted': '#f2b8c4',
        '--border': 'rgba(251, 113, 133, .26)'
      },
      body: 'radial-gradient(circle at 50% 0%, #3b0a1a 0%, #14060a 58%)',
      bar: 'rgba(20, 6, 10, .88)',
      dock: 'rgba(28, 9, 15, .96)',
      shadow: '0 10px 30px rgba(0, 0, 0, .4)'
    },
    violet: {
      label: 'البنفسجي',
      swatch: { bg: '#0a0614', surface: '#150b26', accent: '#7c3aed' },
      vars: {
        '--bg': '#0a0614', '--surface': '#150b26', '--card': '#1a0d2e', '--raised': '#271346',
        '--accent': '#7c3aed', '--accent2': '#5b21b6', '--cyan': '#c4b5fd',
        '--gold': '#fbbf24', '--text': '#f6f4ff', '--muted': '#c6baf2',
        '--border': 'rgba(167, 139, 250, .26)'
      },
      body: 'radial-gradient(circle at 50% 0%, #241046 0%, #0a0614 58%)',
      bar: 'rgba(10, 6, 20, .88)',
      dock: 'rgba(17, 9, 30, .96)',
      shadow: '0 10px 30px rgba(0, 0, 0, .4)'
    },
    emerald: {
      label: 'الزمردي',
      swatch: { bg: '#03100a', surface: '#05190f', accent: '#047857' },
      vars: {
        '--bg': '#03100a', '--surface': '#05190f', '--card': '#072314', '--raised': '#0a2e1b',
        '--accent': '#047857', '--accent2': '#065f46', '--cyan': '#6ee7b7',
        '--gold': '#fbbf24', '--text': '#ecfdf5', '--muted': '#a9dbc6',
        '--border': 'rgba(110, 231, 183, .24)'
      },
      body: 'radial-gradient(circle at 50% 0%, #08301f 0%, #04120c 58%)',
      bar: 'rgba(4, 18, 12, .88)',
      dock: 'rgba(7, 28, 19, .96)',
      shadow: '0 10px 30px rgba(0, 0, 0, .38)'
    },
    amber: {
      label: 'العنبري',
      swatch: { bg: '#120d05', surface: '#1d1405', accent: '#b45309' },
      vars: {
        '--bg': '#120d05', '--surface': '#1d1405', '--card': '#261a06', '--raised': '#33230a',
        '--accent': '#b45309', '--accent2': '#92400e', '--cyan': '#fcd34d',
        '--gold': '#fbbf24', '--text': '#fff8ec', '--muted': '#dcc19a',
        '--border': 'rgba(251, 191, 36, .26)'
      },
      body: 'radial-gradient(circle at 50% 0%, #35250c 0%, #120d05 58%)',
      bar: 'rgba(18, 13, 5, .88)',
      dock: 'rgba(26, 19, 7, .96)',
      shadow: '0 10px 30px rgba(0, 0, 0, .38)'
    }
  };

  var CUSTOM_LABEL = 'لون خاص';

  /* ------------------------------------------------ any colour at all */
  // One colour in, a whole coherent palette out. The surface set is built from the
  // hue at fixed lightness steps so it always reads as one family, and every text
  // colour is pushed until it clears WCAG contrast against the surface it sits on.
  function clamp(n, a, b) { return Math.min(b, Math.max(a, n)); }

  function hexToRgb(hex) {
    var h = String(hex || '').replace('#', '').trim();
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    if (!/^[0-9a-fA-F]{6}$/.test(h)) return null;
    return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16) };
  }

  function rgbToHex(r, g, b) {
    var f = function (v) { return clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0'); };
    return '#' + f(r) + f(g) + f(b);
  }

  function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    var max = Math.max(r, g, b), min = Math.min(r, g, b);
    var h = 0, s = 0, l = (max + min) / 2;
    if (max !== min) {
      var d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = ((g - b) / d + (g < b ? 6 : 0));
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h *= 60;
    }
    return { h: h, s: s, l: l };
  }

  function hslToHex(h, s, l) {
    h = ((h % 360) + 360) % 360; s = clamp(s, 0, 1); l = clamp(l, 0, 1);
    var c = (1 - Math.abs(2 * l - 1)) * s;
    var x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    var m = l - c / 2;
    var r = 0, g = 0, b = 0;
    if (h < 60) { r = c; g = x; }
    else if (h < 120) { r = x; g = c; }
    else if (h < 180) { g = c; b = x; }
    else if (h < 240) { g = x; b = c; }
    else if (h < 300) { r = x; b = c; }
    else { r = c; b = x; }
    return rgbToHex((r + m) * 255, (g + m) * 255, (b + m) * 255);
  }

  function luminance(hex) {
    var c = hexToRgb(hex);
    if (!c) return 0;
    var f = function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
  }

  function contrast(a, b) {
    var la = luminance(a), lb = luminance(b);
    var hi = Math.max(la, lb), lo = Math.min(la, lb);
    return (hi + 0.05) / (lo + 0.05);
  }

  // Push a colour's lightness until it clears `want` against `bg`.
  function readable(h, s, l, bg, want, goLighter) {
    var best = hslToHex(h, s, l);
    for (var i = 0; i < 60; i++) {
      if (contrast(best, bg) >= want) return best;
      l = goLighter ? Math.min(1, l + 0.02) : Math.max(0, l - 0.02);
      best = hslToHex(h, s, l);
    }
    return best;
  }

  // An accent that is visible on `card` and still readable under white text.
  function pickAccent(h, s, card) {
    var candidates = [];
    for (var l = 0.26; l <= 0.68; l += 0.01) {
      var c = hslToHex(h, s, l);
      if (contrast(c, card) >= 3 && contrast('#ffffff', c) >= 4.5) candidates.push({ c: c, l: l });
    }
    if (candidates.length) {
      candidates.sort(function (a, b) { return Math.abs(a.l - 0.48) - Math.abs(b.l - 0.48); });
      return candidates[0].c;
    }
    return readable(h, s, 0.5, card, 3, true);
  }

  function palette(hex) {
    var c = hexToRgb(hex) || { r: 56, g: 189, b: 248 };
    var hsl = rgbToHsl(c.r, c.g, c.b);
    var h = hsl.h, s = clamp(hsl.s, 0.15, 0.9);

    var bg = hslToHex(h, s * 0.55, 0.045);
    var surface = hslToHex(h, s * 0.6, 0.085);
    var card = hslToHex(h, s * 0.65, 0.13);
    var raised = hslToHex(h, s * 0.7, 0.18);

    // the accent has two jobs: it must read as a colour on the dark card, and it
    // carries white text in the announcement bar, so it has to clear both
    var accent = pickAccent(h, clamp(s, 0.55, 0.95), card);
    var accentL = rgbToHsl(hexToRgb(accent).r, hexToRgb(accent).g, hexToRgb(accent).b).l;
    var accent2 = readable(h, clamp(s, 0.5, 0.9), Math.max(0.24, accentL - 0.1), '#ffffff', 4.5, false);

    // the light colours carry dark text (.stat-pill.active, the VIP badge), so they
    // are checked against that text, not against the dark card
    var cyan = readable(h, clamp(s * 0.9, 0.45, 0.95), 0.72, '#041022', 4.5, true);
    var gold = readable((h + 42) % 360, 0.85, 0.66, '#1a1205', 4.5, true);

    var text = readable(h, 0.22, 0.97, card, 7, true);
    var muted = readable(h, 0.22, 0.74, card, 4.5, true);
    var border = 'rgba(' + c.r + ', ' + c.g + ', ' + c.b + ', .26)';

    return {
      '--bg': bg, '--surface': surface, '--card': card, '--raised': raised,
      '--accent': accent, '--accent2': accent2, '--cyan': cyan, '--gold': gold,
      '--text': text, '--muted': muted, '--border': border
    };
  }

  function applyCustom(hex) {
    var p = palette(hex);
    var root = document.documentElement;
    for (var k in p) if (Object.prototype.hasOwnProperty.call(p, k)) root.style.setProperty(k, p[k]);
    root.setAttribute('data-jc-theme', 'custom');
    var st = document.getElementById('jc-custom-style');
    if (!st) {
      st = document.createElement('style');
      st.id = 'jc-custom-style';
      (document.head || root).appendChild(st);
    }
    st.textContent = ''
      + 'html[data-jc-theme="custom"] body{background:radial-gradient(circle at 50% 0%, ' + p['--surface'] + ' 0%, ' + p['--bg'] + ' 58%) !important}'
      + 'html[data-jc-theme="custom"] .topbar,html[data-jc-theme="custom"] .top{background:' + p['--bg'] + 'ee !important}'
      + 'html[data-jc-theme="custom"] .dock{background:' + p['--surface'] + 'f5 !important}';
  }

  function savedColor() {
    var c = null;
    try { c = localStorage.getItem('jc_theme_color_v1:' + profileKey()) || localStorage.getItem('jc_theme_color_v1'); } catch (e) { c = null; }
    return hexToRgb(c) ? c : null;
  }

  function profileKey() {
    try {
      var raw = localStorage.getItem('ac_active_profile_v1');
      var p = raw ? JSON.parse(raw) : null;
      var name = p && (p.name || p.id);
      return name ? String(name) : 'guest';
    } catch (e) { return 'guest'; }
  }

  function storageKey() { return 'jc_theme_v1:' + profileKey(); }

  function saved() {
    var t = null;
    try { t = localStorage.getItem(storageKey()) || localStorage.getItem('jc_theme_v1'); } catch (e) { t = null; }
    if (t === 'custom' && savedColor()) return 'custom';
    return THEMES[t] ? t : 'dark';
  }

  function themeCss() {
    var out = '';
    for (var name in THEMES) {
      if (!Object.prototype.hasOwnProperty.call(THEMES, name)) continue;
      var th = THEMES[name];
      var sel = 'html[data-jc-theme="' + name + '"]';
      var vars = '';
      for (var k in th.vars) if (Object.prototype.hasOwnProperty.call(th.vars, k)) vars += k + ':' + th.vars[k] + ';';
      if (vars) out += sel + '{' + vars + '}';
      if (th.body) out += sel + ' body{background:' + th.body + ' !important}';
      if (th.bar) out += sel + ' .topbar,' + sel + ' .top{background:' + th.bar + ' !important}';
      if (th.dock) out += sel + ' .dock{background:' + th.dock + ' !important}';
      if (th.shadow) out += sel + ' .panel,' + sel + ' .card,' + sel + ' .sec-card{box-shadow:' + th.shadow + '}';
    }
    return out;
  }

  function uiCss() {
    return ''
      + '.jc-theme{position:relative;display:inline-flex;flex:0 0 auto}'
      + '.jc-theme-trigger{display:inline-flex;align-items:center;gap:7px;min-height:34px;padding:5px 11px;'
      + 'border-radius:999px;border:1px solid var(--border);background:var(--card);color:var(--text);'
      + 'font:inherit;font-size:.78rem;font-weight:800;cursor:pointer;white-space:nowrap}'
      + '.jc-theme-trigger:hover{border-color:var(--accent)}'
      + '.jc-theme-dot{width:14px;height:14px;border-radius:50%;background:var(--accent);'
      + 'box-shadow:0 0 0 2px rgba(255,255,255,.16) inset;flex:0 0 auto}'
      + '.jc-theme-trigger:focus-visible{outline:2px solid var(--accent);outline-offset:2px}'
      + '.jc-theme-panel{position:fixed;z-index:2147483100;width:min(330px,calc(100vw - 20px));'
      + 'background:var(--card,#15161c);color:var(--text,#f8fafc);border:1px solid var(--border,rgba(255,255,255,.12));'
      + 'border-radius:18px;padding:14px;box-shadow:0 22px 60px rgba(0,0,0,.55);'
      + 'font-family:system-ui,-apple-system,Tahoma,sans-serif;max-height:min(70vh,520px);overflow:auto}'
      + '.jc-theme-panel[hidden]{display:none}'
      + '.jc-theme-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px}'
      + '.jc-theme-head strong{font-size:.9rem}'
      + '.jc-theme-close{width:28px;height:28px;border-radius:9px;border:1px solid var(--border);'
      + 'background:transparent;color:inherit;font-size:.9rem;line-height:1;cursor:pointer}'
      + '.jc-theme-close:hover{border-color:var(--accent)}'
      + '.jc-theme-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}'
      + '.jc-theme-card{display:flex;align-items:center;gap:9px;padding:8px 9px;border-radius:12px;'
      + 'border:1px solid var(--border);background:rgba(255,255,255,.03);color:inherit;font:inherit;'
      + 'font-size:.78rem;font-weight:700;cursor:pointer;text-align:start}'
      + '.jc-theme-card:hover{border-color:var(--accent)}'
      + '.jc-theme-card[aria-pressed="true"]{border-color:var(--accent);box-shadow:0 0 0 1px var(--accent) inset}'
      + '.jc-theme-swatch{position:relative;width:34px;height:34px;border-radius:10px;flex:0 0 auto;'
      + 'background:var(--sw-bg);border:1px solid rgba(255,255,255,.16);overflow:hidden}'
      + '.jc-theme-swatch::after{content:"";position:absolute;inset-inline-start:6px;inset-block-end:6px;'
      + 'width:13px;height:13px;border-radius:50%;background:var(--sw-accent);'
      + 'box-shadow:0 0 0 2px var(--sw-surface)}'
      + '.jc-theme-name{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
      + '.jc-theme-check{opacity:0;font-size:.8rem;color:var(--accent)}'
      + '.jc-theme-card[aria-pressed="true"] .jc-theme-check{opacity:1}'
      + '.jc-theme-custom{display:flex;align-items:center;gap:10px;margin-top:12px;padding-top:12px;'
      + 'border-top:1px solid var(--border)}'
      + '.jc-theme-custom-text{flex:1 1 auto;min-width:0}'
      + '.jc-theme-custom-text b{display:block;font-size:.8rem}'
      + '.jc-theme-custom-text span{display:block;font-size:.7rem;opacity:.65;margin-top:2px}'
      + '.jc-theme-color{position:relative;width:44px;height:44px;border-radius:12px;flex:0 0 auto;'
      + 'border:1px solid var(--border);background:conic-gradient(#ef4444,#f59e0b,#22c55e,#06b6d4,#6366f1,#d946ef,#ef4444);'
      + 'cursor:pointer;overflow:hidden;padding:0}'
      + '.jc-theme-color input{position:absolute;inset:-6px;width:calc(100% + 12px);height:calc(100% + 12px);'
      + 'border:0;padding:0;background:transparent;cursor:pointer;opacity:0}'
      + '.jc-theme-color::after{content:"";position:absolute;inset:9px;border-radius:8px;'
      + 'background:var(--jc-custom-preview,#38bdf8);box-shadow:0 0 0 2px rgba(0,0,0,.35)}'
      + '.jc-theme-note{margin:10px 0 0;font-size:.68rem;opacity:.6;line-height:1.6}';
  }

  function apply(theme) {
    if (!THEMES[theme]) theme = 'dark';
    var root = document.documentElement;
    ['--bg','--surface','--card','--raised','--accent','--accent2','--cyan','--gold','--text','--muted','--border']
      .forEach(function (k) { root.style.removeProperty(k); });
    var st = document.getElementById('jc-custom-style');
    if (st) st.remove();
    root.setAttribute('data-jc-theme', theme);
  }

  // before the body exists: decide the palette now
  (function bootPalette() {
    var t = saved();
    if (t === 'custom') { applyCustom(savedColor()); return; }
    document.documentElement.setAttribute('data-jc-theme', t);
  })();

  function injectStyle() {
    if (document.getElementById('jc-theme-style')) return;
    var st = document.createElement('style');
    st.id = 'jc-theme-style';
    st.textContent = themeCss() + uiCss();
    (document.head || document.documentElement).appendChild(st);
  }

  function save(theme, hex) {
    try {
      localStorage.setItem(storageKey(), theme);
      localStorage.setItem('jc_theme_v1', theme);
      if (hex) {
        localStorage.setItem('jc_theme_color_v1:' + profileKey(), hex);
        localStorage.setItem('jc_theme_color_v1', hex);
      }
    } catch (e) { /* ignore */ }
  }

  function currentAccent() {
    var v = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
    return hexToRgb(v) ? v : '#ef4444';
  }

  function mount() {
    injectStyle();
    if (document.getElementById('jc-theme')) return;
    var bar = document.querySelector('.top-actions') || document.querySelector('.jc-watch-topbar .row');
    if (!bar) return;

    var wrap = document.createElement('span');
    wrap.className = 'jc-theme';
    wrap.id = 'jc-theme';

    var trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'jc-theme-trigger';
    trigger.id = 'jc-theme-trigger';
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.setAttribute('aria-expanded', 'false');
    trigger.title = 'ثيم الموقع';
    var dot = document.createElement('span');
    dot.className = 'jc-theme-dot';
    var label = document.createElement('span');
    label.textContent = 'الثيم';
    trigger.appendChild(dot);
    trigger.appendChild(label);

    var panel = document.createElement('div');
    panel.className = 'jc-theme-panel';
    panel.id = 'jc-theme-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'ثيم الموقع');
    panel.hidden = true;

    var head = document.createElement('div');
    head.className = 'jc-theme-head';
    var title = document.createElement('strong');
    title.textContent = 'ثيم الموقع';
    var close = document.createElement('button');
    close.type = 'button';
    close.className = 'jc-theme-close';
    close.setAttribute('aria-label', 'إغلاق');
    close.textContent = '✕';
    head.appendChild(title);
    head.appendChild(close);

    var grid = document.createElement('div');
    grid.className = 'jc-theme-grid';
    grid.id = 'jc-theme-grid';

    var cards = {};
    for (var name in THEMES) {
      if (!Object.prototype.hasOwnProperty.call(THEMES, name)) continue;
      var th = THEMES[name];
      var card = document.createElement('button');
      card.type = 'button';
      card.className = 'jc-theme-card';
      card.setAttribute('data-theme', name);
      card.setAttribute('aria-pressed', 'false');
      var sw = document.createElement('span');
      sw.className = 'jc-theme-swatch';
      sw.style.setProperty('--sw-bg', th.swatch.bg);
      sw.style.setProperty('--sw-surface', th.swatch.surface);
      sw.style.setProperty('--sw-accent', th.swatch.accent);
      var nm = document.createElement('span');
      nm.className = 'jc-theme-name';
      nm.textContent = th.label;
      var check = document.createElement('span');
      check.className = 'jc-theme-check';
      check.textContent = '✓';
      card.appendChild(sw);
      card.appendChild(nm);
      card.appendChild(check);
      card.addEventListener('click', function (themeName) {
        return function () {
          apply(themeName);
          save(themeName, null);
          markActive(themeName);
        };
      }(name));
      grid.appendChild(card);
      cards[name] = card;
    }

    var customRow = document.createElement('div');
    customRow.className = 'jc-theme-custom';
    var customText = document.createElement('div');
    customText.className = 'jc-theme-custom-text';
    var customTitle = document.createElement('b');
    customTitle.textContent = CUSTOM_LABEL;
    var customHint = document.createElement('span');
    customHint.textContent = 'أي لون، والموقع يبني منه الطاقم كله';
    customText.appendChild(customTitle);
    customText.appendChild(customHint);

    var colorWrap = document.createElement('label');
    colorWrap.className = 'jc-theme-color';
    colorWrap.title = 'اختار لون';
    var color = document.createElement('input');
    color.type = 'color';
    color.id = 'jc-theme-color';
    color.setAttribute('aria-label', 'لون مخصص');
    color.value = savedColor() || '#38bdf8';
    colorWrap.appendChild(color);
    colorWrap.style.setProperty('--jc-custom-preview', color.value);

    customRow.appendChild(customText);
    customRow.appendChild(colorWrap);

    var note = document.createElement('p');
    note.className = 'jc-theme-note';
    note.textContent = 'كل ثيم بيغيّر ألوان الموقع كلها، والنصوص والأزرار بتفضل مقروءة.';

    panel.appendChild(head);
    panel.appendChild(grid);
    panel.appendChild(customRow);
    panel.appendChild(note);
    wrap.appendChild(trigger);
    bar.appendChild(wrap);
    // the panel lives on body: the top bar is a glass bar with its own stacking
    // context, and a fixed child of it would be clipped and mispositioned
    document.body.appendChild(panel);

    var customCard = document.createElement('button');
    customCard.type = 'button';
    customCard.className = 'jc-theme-card';
    customCard.setAttribute('data-theme', 'custom');
    customCard.setAttribute('aria-pressed', 'false');
    var customSw = document.createElement('span');
    customSw.className = 'jc-theme-swatch';
    customSw.id = 'jc-theme-custom-swatch';
    customSw.style.setProperty('--sw-bg', color.value);
    customSw.style.setProperty('--sw-surface', 'rgba(0,0,0,.35)');
    customSw.style.setProperty('--sw-accent', '#ffffff');
    var customName = document.createElement('span');
    customName.className = 'jc-theme-name';
    customName.textContent = CUSTOM_LABEL;
    var customCheck = document.createElement('span');
    customCheck.className = 'jc-theme-check';
    customCheck.textContent = '✓';
    customCard.appendChild(customSw);
    customCard.appendChild(customName);
    customCard.appendChild(customCheck);
    customCard.addEventListener('click', function () {
      var hex = color.value || savedColor() || '#38bdf8';
      applyCustom(hex);
      save('custom', hex);
      markActive('custom');
      syncSwatches();
    });
    grid.appendChild(customCard);
    cards.custom = customCard;

    function markActive(theme) {
      for (var key in cards) {
        if (!Object.prototype.hasOwnProperty.call(cards, key)) continue;
        cards[key].setAttribute('aria-pressed', key === theme ? 'true' : 'false');
      }
      syncSwatches();
    }

    function syncSwatches() {
      var accent = currentAccent();
      dot.style.background = accent;
      customSw.style.setProperty('--sw-bg', color.value);
      colorWrap.style.setProperty('--jc-custom-preview', color.value);
    }

    function placePanel() {
      var rect = trigger.getBoundingClientRect();
      panel.hidden = false;
      var width = panel.offsetWidth;
      var height = panel.offsetHeight;
      var gap = 8;
      var left = rect.right - width;
      if (left < 10) left = 10;
      if (left + width > window.innerWidth - 10) left = window.innerWidth - width - 10;
      var top = rect.bottom + gap;
      if (top + height > window.innerHeight - 10) top = Math.max(10, rect.top - height - gap);
      panel.style.left = left + 'px';
      panel.style.top = top + 'px';
      panel.style.right = 'auto';
      panel.style.bottom = 'auto';
    }

    function openPanel() {
      trigger.setAttribute('aria-expanded', 'true');
      markActive(saved());
      placePanel();
      try { close.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
    }

    function closePanel() {
      panel.hidden = true;
      trigger.setAttribute('aria-expanded', 'false');
    }

    trigger.addEventListener('click', function (ev) {
      ev.stopPropagation();
      if (panel.hidden) openPanel(); else closePanel();
    });
    close.addEventListener('click', closePanel);
    panel.addEventListener('click', function (ev) { ev.stopPropagation(); });
    document.addEventListener('click', function () { if (!panel.hidden) closePanel(); });
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && !panel.hidden) closePanel(); });
    window.addEventListener('resize', function () { if (!panel.hidden) placePanel(); });

    color.addEventListener('input', function () {
      applyCustom(color.value);
      save('custom', color.value);
      markActive('custom');
    });
    color.addEventListener('change', function () {
      applyCustom(color.value);
      save('custom', color.value);
      markActive('custom');
    });

    markActive(saved());
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();

  window.JC_THEMES = THEMES;
  window.JC_APPLY_THEME = apply;
  window.JC_APPLY_COLOR = applyCustom;
  window.JC_PALETTE = palette;
  window.JC_CONTRAST = contrast;
})();
