/* JustCinema whole-site themes.
 *
 * Loaded blocking in <head>, so the palette is decided before the body paints and
 * the page never flashes the old colours. Every theme only re-points the CSS
 * variables the site already uses, plus the few places that hardcode a colour
 * (body gradient, top bar, bottom dock). No component is rewritten and nothing
 * is moved.
 */
(function () {
  'use strict';

  var THEMES = {
    dark: {
      label: 'الليلي',
      vars: {}
    },
    light: {
      label: 'النهاري',
      vars: {
        '--bg': '#f4f7fb', '--surface': '#ffffff', '--card': '#ffffff',
        '--accent': '#0284c7', '--accent2': '#075985', '--cyan': '#0369a1',
        '--gold': '#b45309', '--text': '#0f172a', '--muted': '#475569',
        '--border': 'rgba(2, 6, 23, .14)'
      },
      body: 'radial-gradient(circle at 50% 0%, #e2eefc 0%, #f4f7fb 58%)',
      bar: 'rgba(255, 255, 255, .92)',
      dock: 'rgba(255, 255, 255, .96)',
      shadow: '0 10px 30px rgba(15, 23, 42, .10)'
    },
    ocean: {
      label: 'المحيط',
      vars: {
        '--bg': '#041014', '--surface': '#07222a', '--card': '#0a2f3a',
        '--accent': '#14b8a6', '--accent2': '#0f766e', '--cyan': '#2dd4bf',
        '--gold': '#fbbf24', '--text': '#ecfeff', '--muted': '#7dd3fc',
        '--border': 'rgba(45, 212, 191, .24)'
      },
      body: 'radial-gradient(circle at 50% 0%, #063a44 0%, #041014 58%)',
      bar: 'rgba(4, 16, 20, .86)',
      dock: 'rgba(6, 26, 32, .96)',
      shadow: '0 10px 30px rgba(0, 0, 0, .35)'
    },
    crimson: {
      label: 'القرمزي',
      vars: {
        '--bg': '#12060a', '--surface': '#20090f', '--card': '#2a0d15',
        '--accent': '#e11d48', '--accent2': '#9f1239', '--cyan': '#fb7185',
        '--gold': '#fbbf24', '--text': '#fff1f2', '--muted': '#fda4af',
        '--border': 'rgba(251, 113, 133, .26)'
      },
      body: 'radial-gradient(circle at 50% 0%, #3b0a1a 0%, #12060a 58%)',
      bar: 'rgba(18, 6, 10, .88)',
      dock: 'rgba(26, 8, 13, .96)',
      shadow: '0 10px 30px rgba(0, 0, 0, .4)'
    },
    violet: {
      label: 'البنفسجي',
      vars: {
        '--bg': '#0b0614', '--surface': '#150a24', '--card': '#1d0f30',
        '--accent': '#8b5cf6', '--accent2': '#6d28d9', '--cyan': '#a78bfa',
        '--gold': '#fbbf24', '--text': '#f5f3ff', '--muted': '#c4b5fd',
        '--border': 'rgba(167, 139, 250, .26)'
      },
      body: 'radial-gradient(circle at 50% 0%, #241046 0%, #0b0614 58%)',
      bar: 'rgba(11, 6, 20, .88)',
      dock: 'rgba(18, 10, 31, .96)',
      shadow: '0 10px 30px rgba(0, 0, 0, .4)'
    }
  };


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
    for (var i = 0; i < 40; i++) {
      if (contrast(best, bg) >= want) return best;
      l = goLighter ? Math.min(1, l + 0.02) : Math.max(0, l - 0.02);
      best = hslToHex(h, s, l);
    }
    return best;
  }

  function palette(hex) {
    var c = hexToRgb(hex) || { r: 56, g: 189, b: 248 };
    var hsl = rgbToHsl(c.r, c.g, c.b);
    var h = hsl.h, s = clamp(hsl.s, 0.15, 0.9);

    var bg = hslToHex(h, s * 0.55, 0.045);
    var surface = hslToHex(h, s * 0.6, 0.085);
    var card = hslToHex(h, s * 0.65, 0.13);
    var raised = hslToHex(h, s * 0.7, 0.18);

    // the surface set is always dark, so a colour that is too dark for it is pushed
    // lighter, never darker: that is what keeps a red or a grey readable
    var accent = readable(h, clamp(s, 0.55, 0.95), clamp(hsl.l, 0.35, 0.62), card, 4.5, true);
    var accent2 = readable(h, clamp(s, 0.55, 0.95), clamp(hsl.l - 0.12, 0.22, 0.5), card, 3.2, true);
    var cyan = readable(h, clamp(s * 0.9, 0.5, 0.95), clamp(hsl.l + 0.16, 0.55, 0.85), card, 4.5, true);

    var text = readable(h, 0.22, 0.97, card, 7, true);
    var muted = readable(h, 0.22, 0.74, card, 4.5, true);
    var gold = readable((h + 42) % 360, 0.85, 0.62, card, 4.5, true);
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
      + 'html[data-jc-theme="custom"] .dock{background:' + p['--surface'] + 'f5 !important}'
      + 'html[data-jc-theme="custom"] .jc-theme-btn{background:var(--card);color:var(--text);border-color:var(--border)}';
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

  function css() {
    var out = '';
    for (var name in THEMES) {
      if (!Object.prototype.hasOwnProperty.call(THEMES, name)) continue;
      var th = THEMES[name];
      var sel = 'html[data-jc-theme="' + name + '"]';
      var vars = '';
      for (var k in th.vars) if (Object.prototype.hasOwnProperty.call(th.vars, k)) vars += k + ':' + th.vars[k] + ';';
      if (vars) out += sel + '{' + vars + '}';
      if (th.body) out += sel + ' body{background:' + th.body + ' !important}';
      if (th.bar) out += sel + ' .topbar,' + sel + ' .top{' + 'background:' + th.bar + ' !important}';
      if (th.dock) out += sel + ' .dock{background:' + th.dock + ' !important}';
      if (th.shadow) out += sel + ' .panel,' + sel + ' .card,' + sel + ' .sec-card{' + 'box-shadow:' + th.shadow + '}';
      out += sel + ' .jc-theme-btn{background:var(--card);color:var(--text);border-color:var(--border)}';
    }
    out += '.jc-theme-btn{display:inline-flex;align-items:center;gap:6px;padding:6px 10px;border-radius:10px;'
      + 'border:1px solid var(--border);background:var(--card);color:var(--text);font-size:.8rem;cursor:pointer}'
      + '.jc-theme-btn select{background:transparent;border:0;color:inherit;font:inherit;cursor:pointer;outline:none}'
      + '.jc-theme-btn select option{color:#0f172a}';
    return out;
  }

  function apply(theme) {
    if (!THEMES[theme]) theme = 'dark';
    document.documentElement.setAttribute('data-jc-theme', theme);
  }

  // before the body exists: decide the palette now
  (function bootPalette() {
    var t = saved();
    if (t === 'custom') { applyCustom(savedColor()); return; }
    apply(t);
  })();

  function injectStyle() {
    if (document.getElementById('jc-theme-style')) return;
    var st = document.createElement('style');
    st.id = 'jc-theme-style';
    st.textContent = css();
    (document.head || document.documentElement).appendChild(st);
  }

  function mount() {
    injectStyle();
    if (document.getElementById('jc-theme-btn')) return;
    var bar = document.querySelector('.top-actions') || document.querySelector('.jc-watch-topbar .row');
    if (!bar) return;
    var wrap = document.createElement('span');
    wrap.className = 'jc-theme-btn';
    wrap.title = 'ثيم الموقع';
    wrap.setAttribute('aria-label', 'ثيم الموقع');
    var icon = document.createElement('span');
    icon.textContent = '🎨';
    var sel = document.createElement('select');
    sel.id = 'jc-theme-select';
    for (var name in THEMES) {
      if (!Object.prototype.hasOwnProperty.call(THEMES, name)) continue;
      var o = document.createElement('option');
      o.value = name;
      o.textContent = THEMES[name].label;
      sel.appendChild(o);
    }
    var custom = document.createElement('option');
    custom.value = 'custom';
    custom.textContent = 'لون خاص';
    sel.appendChild(custom);
    sel.value = saved();

    var picker = document.createElement('input');
    picker.type = 'color';
    picker.id = 'jc-theme-color';
    picker.title = 'اختار أي لون';
    picker.setAttribute('aria-label', 'لون الموقع');
    picker.value = savedColor() || '#38bdf8';
    picker.style.cssText = 'width:26px;height:26px;border:0;background:transparent;padding:0;cursor:pointer';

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

    picker.addEventListener('input', function () {
      applyCustom(picker.value);
      sel.value = 'custom';
      save('custom', picker.value);
    });
    picker.addEventListener('change', function () {
      applyCustom(picker.value);
      sel.value = 'custom';
      save('custom', picker.value);
    });

    sel.addEventListener('change', function () {
      var t = sel.value;
      if (t === 'custom') {
        var hex = picker.value || savedColor() || '#38bdf8';
        applyCustom(hex);
        save('custom', hex);
        return;
      }
      var root = document.documentElement;
      ['--bg','--surface','--card','--raised','--accent','--accent2','--cyan','--gold','--text','--muted','--border']
        .forEach(function (k) { root.style.removeProperty(k); });
      var st = document.getElementById('jc-custom-style');
      if (st) st.remove();
      apply(t);
      save(t, null);
    });

    wrap.appendChild(icon);
    wrap.appendChild(sel);
    wrap.appendChild(picker);
    bar.appendChild(wrap);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();

  window.JC_THEMES = THEMES;
  window.JC_APPLY_THEME = apply;
  window.JC_APPLY_COLOR = applyCustom;
  window.JC_PALETTE = palette;
})();
