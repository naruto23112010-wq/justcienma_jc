/* JustCinema — the colour a person picks is the colour the site paints.
 *
 * jc-themes.js derives a whole palette from the picked hex, and on the way it
 * re-lights the accent: pickAccent() walks lightness 0.26..0.68 and keeps the
 * candidate closest to L 0.48 that clears two contrast checks, and the
 * saturation is clamped to 0.55..0.95. So a dark crimson (#8c1540) came out as
 * a bright pink (#d52061), and a muted colour came out saturated. The rest of
 * the palette (backgrounds, text, muted) is meant to be derived, but the accent
 * is the colour the person chose, so this file puts it back exactly and picks
 * a readable ink for the few places that print white on top of it.
 *
 * jc-themes.js is not edited: the picked colour is read at the moment the theme
 * stores it, which is the same value the picker shows and the reload restores.
 */
(function () {
  'use strict';

  var COLOR_KEY = 'jc_theme_color_v1';

  function hexToRgb(hex) {
    var m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(hex || '').trim());
    if (!m) return null;
    var v = m[1];
    if (v.length === 3) v = v[0] + v[0] + v[1] + v[1] + v[2] + v[2];
    return { r: parseInt(v.slice(0, 2), 16), g: parseInt(v.slice(2, 4), 16), b: parseInt(v.slice(4, 6), 16) };
  }
  function channel(c) {
    c = c / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  }
  function luminance(rgb) {
    return 0.2126 * channel(rgb.r) + 0.7152 * channel(rgb.g) + 0.0722 * channel(rgb.b);
  }
  function contrast(a, b) {
    var l1 = luminance(a), l2 = luminance(b);
    var hi = Math.max(l1, l2), lo = Math.min(l1, l2);
    return (hi + 0.05) / (lo + 0.05);
  }
  function profileKey() {
    try {
      var raw = localStorage.getItem('ac_active_profile_v1');
      var p = raw ? JSON.parse(raw) : null;
      var name = p && (p.name || p.id);
      return name ? String(name) : 'guest';
    } catch (e) { return 'guest'; }
  }
  function savedColor() {
    var c = null;
    try { c = localStorage.getItem(COLOR_KEY + ':' + profileKey()) || localStorage.getItem(COLOR_KEY); } catch (e) { c = null; }
    return hexToRgb(c) ? c : null;
  }
  function normalise(hex) {
    var rgb = hexToRgb(hex);
    if (!rgb) return null;
    return '#' + [rgb.r, rgb.g, rgb.b].map(function (n) {
      return ('0' + n.toString(16)).slice(-2);
    }).join('');
  }

  /* The picked colour becomes --accent untouched; --accent-ink is only about
     the text printed on top of it. */
  function mix(a, b, weightB) {
    return {
      r: Math.round(a.r * (1 - weightB) + b.r * weightB),
      g: Math.round(a.g * (1 - weightB) + b.g * weightB),
      b: Math.round(a.b * (1 - weightB) + b.b * weightB)
    };
  }
  function toHex(rgb) {
    return '#' + [rgb.r, rgb.g, rgb.b].map(function (n) {
      return ('0' + Math.max(0, Math.min(255, n)).toString(16)).slice(-2);
    }).join('');
  }
  function themeBg() {
    var v = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
    return hexToRgb(v) || { r: 8, g: 6, b: 13 };
  }

  /* The picked colour is always --accent, untouched. A very light pick used as a
     large button or bar fill turns the page into a white block, so the fills get
     the same hue dimmed towards the page background until text on them reads. */
  function exact(hex) {
    var clean = normalise(hex);
    if (!clean) return;
    var root = document.documentElement;
    if (root.getAttribute('data-jc-theme') !== 'custom') return;
    var rgb = hexToRgb(clean);
    var fill = rgb;
    var guard = 0;
    while (contrast(fill, { r: 255, g: 255, b: 255 }) < 4.5 && contrast(fill, { r: 11, g: 11, b: 15 }) < 4.5 && guard < 12) {
      fill = mix(fill, themeBg(), 0.18);
      guard++;
    }
    var fillHex = toHex(fill);
    var ink = contrast(fill, { r: 255, g: 255, b: 255 }) >= 4.5 ? '#ffffff' : '#0b0b0f';
    // a very dark pick disappears as a hairline, so borders and small marks use
    // the same hue lifted until it reads against the page
    var mark = rgb, mGuard = 0;
    while (contrast(mark, themeBg()) < 3 && mGuard < 26) { mark = mix(mark, { r: 255, g: 255, b: 255 }, 0.13); mGuard++; }
    var markHex = toHex(mark);
    // idempotent: writing the same values again would only re-trigger the watcher
    if (String(root.style.getPropertyValue('--accent')).trim().toLowerCase() === clean
      && String(root.style.getPropertyValue('--accent-fill')).trim().toLowerCase() === fillHex) return;
    root.style.setProperty('--accent', clean);
    root.style.setProperty('--accent-fill', fillHex);
    root.style.setProperty('--accent-ink', ink);
    root.style.setProperty('--accent-mark', markHex);
    root.style.setProperty('--border', 'rgba(' + mark.r + ', ' + mark.g + ', ' + mark.b + ', .32)');
  }

  function css() {
    if (document.getElementById('jc-theme-exact-style')) return;
    var st = document.createElement('style');
    st.id = 'jc-theme-exact-style';
    /* The picked colour has to reach the surfaces a person actually looks at.
       These cards, buttons and the profile-picker backdrop ship with fixed
       purple gradients, so a custom colour used to leave the page looking
       purple with a thin accent on top. With a custom colour they follow the
       derived palette instead, which is built from the picked hue and stays
       dark enough for the text. */
    st.textContent = ''
      + 'html[data-jc-theme="custom"] .jc-theme-card[aria-pressed="true"]{border-color:var(--accent-mark)!important}'
      + 'html[data-jc-theme="custom"] .jc-theme-check{color:var(--accent-mark)!important}'
      + 'html[data-jc-theme="custom"] :focus-visible{outline-color:var(--accent-mark)!important}'
      + 'html[data-jc-theme="custom"] .jc-theme-apply{background:var(--accent-fill,var(--accent))!important;color:var(--accent-ink,#fff)}'
      + 'html[data-jc-theme="custom"] .jc-notice{background:linear-gradient(90deg,var(--accent2),var(--accent-fill,var(--accent)))!important;color:var(--accent-ink,#fff)}'
      + 'html[data-jc-theme="custom"] .jc-notice-link{color:var(--accent-ink,#fff)}'
      + 'html[data-jc-theme="custom"] a.card,html[data-jc-theme="custom"] .banner-card,'
      + 'html[data-jc-theme="custom"] .tv-card,html[data-jc-theme="custom"] .jc-resume-card,'
      + 'html[data-jc-theme="custom"] .s-card,html[data-jc-theme="custom"] .cartoon-entry{'
      + 'background-image:linear-gradient(155deg,var(--card),var(--surface))!important;'
      + 'border-color:var(--border)!important}'
      + 'html[data-jc-theme="custom"] a.cta,html[data-jc-theme="custom"] .btn,'
      + 'html[data-jc-theme="custom"] .btn-sm,html[data-jc-theme="custom"] .btn.sky{'
      + 'background-image:linear-gradient(120deg,var(--accent2),var(--accent-fill,var(--accent)))!important;'
      + 'color:var(--accent-ink,#fff)!important;border-color:var(--border)!important}'
      + 'html[data-jc-theme="custom"] .gate-profile{'
      + 'background-image:linear-gradient(155deg,var(--card),var(--surface))!important;'
      + 'border-color:var(--border)!important}'
      + 'html[data-jc-theme="custom"] #jc-profile-gate.jc-gate-bg{'
      + 'background-image:radial-gradient(circle at 20% 15%,var(--raised),transparent 55%),'
      + 'radial-gradient(circle at 80% 85%,var(--card),transparent 55%),'
      + 'linear-gradient(150deg,var(--bg),var(--surface))!important}'
      + 'html[data-jc-theme="custom"] .dock{background:var(--surface)!important}'
      + 'html[data-jc-theme="custom"] .topbar{background:color-mix(in srgb,var(--bg) 93%,transparent)!important}';
    document.head.appendChild(st);
  }

  /* The picker writes the chosen hex to storage as it applies it, and the theme
     restores from that same key on load, so this is the one place that holds
     the exact colour on both paths. */
  function watchStorage() {
    if (!window.Storage || Storage.prototype.__jcThemeExact) return;
    var setItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      var result = setItem.apply(this, arguments);
      try {
        if (String(key).indexOf(COLOR_KEY) === 0) {
          var hex = normalise(value);
          if (hex) setTimeout(function () { exact(hex); }, 0);
        }
      } catch (e) { /* never break the page over a colour */ }
      return result;
    };
    Storage.prototype.__jcThemeExact = true;
  }

  function reapply() {
    var root = document.documentElement;
    var hex = savedColor();
    if (!hex) return;
    if (root.getAttribute('data-jc-theme') !== 'custom') return;
    exact(hex);
  }

  /* The theme engine writes the whole derived palette onto <html> whenever it
     mounts, which on a cold load happens after its VIP check answers. Watching
     the root catches that write whenever it lands, instead of guessing a delay. */
  function watchRoot() {
    if (!window.MutationObserver) return;
    try {
      new MutationObserver(function () { reapply(); })
        .observe(document.documentElement, { attributes: true, attributeFilter: ['style', 'data-jc-theme'] });
    } catch (e) { /* the interval below still covers older browsers */ }
  }

  function boot() {
    css();
    watchStorage();
    watchRoot();
    // belt and braces for engines that paint without touching the root style
    var tries = 0;
    var timer = setInterval(function () {
      reapply();
      if (++tries > 40) clearInterval(timer);
    }, 400);
    reapply();
    window.addEventListener('jc-store-ready', reapply);
    window.addEventListener('jc-vip-status-updated', reapply);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) reapply(); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  /* Exposed so the whole colour matrix can be checked in one pass. */
  window.JC_THEME_EXACT = {
    apply: exact,
    saved: savedColor,
    surface: function (hex, bgHex) {
      var clean = normalise(hex);
      if (!clean) return null;
      var rgb = hexToRgb(clean);
      var base = hexToRgb(bgHex) || themeBg();
      var fill = rgb, guard = 0;
      while (contrast(fill, { r: 255, g: 255, b: 255 }) < 4.5 && contrast(fill, { r: 11, g: 11, b: 15 }) < 4.5 && guard < 12) {
        fill = mix(fill, base, 0.18);
        guard++;
      }
      var mark = rgb, mGuard = 0;
      while (contrast(mark, base) < 3 && mGuard < 26) { mark = mix(mark, { r: 255, g: 255, b: 255 }, 0.13); mGuard++; }
      return {
        accent: clean,
        mark: toHex(mark),
        fill: toHex(fill),
        ink: contrast(fill, { r: 255, g: 255, b: 255 }) >= 4.5 ? '#ffffff' : '#0b0b0f',
        contrast: contrast
      };
    },
    contrast: contrast
  };
})();
