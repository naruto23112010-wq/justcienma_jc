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
  apply(saved());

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
    sel.value = saved();
    sel.addEventListener('change', function () {
      var t = sel.value;
      apply(t);
      try { localStorage.setItem(storageKey(), t); localStorage.setItem('jc_theme_v1', t); } catch (e) { /* ignore */ }
    });
    wrap.appendChild(icon);
    wrap.appendChild(sel);
    bar.appendChild(wrap);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();

  window.JC_THEMES = THEMES;
  window.JC_APPLY_THEME = apply;
})();
