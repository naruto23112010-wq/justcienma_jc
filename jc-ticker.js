/* JustCinema VIP ticker.
 *
 * Reads the approved VIP names from Supabase and scrolls them right to left in a
 * strip under the top bar. If the table is empty, missing, or the request fails,
 * nothing renders: no strip, no gap, no error.
 *
 * The table it expects is in supabase/vip_names.sql in this repo.
 */
(function () {
  'use strict';

  var SUPABASE_URL = 'https://mgdsdwtqidkfpugjigrg.supabase.co';
  var SUPABASE_ANON_KEY = 'sb_publishable_sP2q331LHd8CnrcFUetGLw_UTJ6imK0';
  var SPEED_PX_PER_SEC = 42;   // slow enough to read a name twice over

  function css() {
    return ''
      /* The strip is a block box holding one row that is deliberately wider
         than the screen. The row must never wrap: a second line of names is
         what made the strip look frozen, so width/nowrap are pinned here with
         !important, whatever a cached copy of an older stylesheet says. */
      /* direction:ltr on the strip itself, not only on the row: in an RTL box a
         max-content row is placed against the right edge and overflows to the
         left, so the marquee travelled off into empty space and the strip sat
         blank for most of every loop. Left edge, overflow to the right, and the
         names stay in view for the whole travel. */
      + '.jc-vip{position:relative;overflow:hidden;display:none;direction:ltr;text-align:left;'
      + 'background:linear-gradient(90deg,var(--card),var(--surface));'
      + 'border-bottom:1px solid var(--border);height:34px;align-items:center}'
      + '.jc-vip.jc-vip-on{display:block}'
      + '.jc-vip-track{display:flex!important;flex-wrap:nowrap!important;align-items:center;gap:46px;'
      + 'white-space:nowrap!important;width:max-content;min-width:max-content;flex:0 0 auto;'
      + 'will-change:transform;padding-inline-start:0;direction:ltr}'
      + '.jc-vip-name{color:var(--gold);font-weight:800;font-size:.82rem;letter-spacing:.2px;direction:rtl;unicode-bidi:isolate;'
      + 'display:inline-flex;align-items:center;gap:6px;padding:2px 12px;border-radius:999px;'
      + 'background:rgba(251,191,36,.12);border:1px solid rgba(251,191,36,.38);'
      + 'white-space:nowrap;line-height:1.5;flex:0 0 auto;max-width:70vw;overflow:hidden;text-overflow:ellipsis}'
      + '.jc-vip-sep{color:var(--cyan);font-size:.7rem;opacity:.75;margin:0 4px;flex:0 0 auto}'
      + '@keyframes jc-vip-marquee{from{transform:translate3d(0,0,0)}to{transform:translate3d(-50%,0,0)}}'
      /* Reading a name should not need chasing it: the strip holds still while
         the pointer is on it, then carries on from the same spot. */
      + '@media (hover:hover) and (pointer:fine){.jc-vip:hover .jc-vip-track{animation-play-state:paused}}'
      /* Reduced motion is a real setting, so the names stop moving - but the
         strip stays usable: it scrolls sideways by hand instead of clipping. */
      + '@media (prefers-reduced-motion: reduce){'
      + '.jc-vip{overflow-x:auto;overflow-y:hidden;-webkit-overflow-scrolling:touch;scrollbar-width:thin}'
      + '.jc-vip-track{animation:none!important;transform:none!important;padding-inline-start:12px}}'
      + '@media (max-width:640px){.jc-vip{height:34px}.jc-vip-track{gap:34px}.jc-vip-name{font-size:.76rem;padding:2px 10px}}';
  }

  function injectStyle() {
    if (document.getElementById('jc-vip-style')) return;
    var st = document.createElement('style');
    st.id = 'jc-vip-style';
    st.textContent = css();
    (document.head || document.documentElement).appendChild(st);
  }

  function strip() {
    var bar = document.createElement('div');
    bar.className = 'jc-vip';
    bar.id = 'jc-vip';
    bar.setAttribute('aria-label', 'أسماء الـ VIP');
    var track = document.createElement('div');
    track.className = 'jc-vip-track';
    bar.appendChild(track);
    return { bar: bar, track: track };
  }

  // A VIP row can carry a name the owner chose for this strip plus an emoji;
  // both replace the account name here. Plain strings still work (the local
  // preview and any older row without the custom columns).
  function plain(text) {
    var out = String(text || '');
    try { if (typeof out.normalize === 'function') out = out.normalize('NFKC'); } catch (error) { /* keep */ }
    return out;
  }

  function stripVipSuffix(raw) {
    return String(raw || '').trim().replace(/\s*[\(\[]\s*([^\)\]]{1,12})\s*[\)\]]\s*$/, function (match, inner) {
      return /^vip$/i.test(plain(inner).trim()) ? '' : match;
    }).trim();
  }

  function label(row) {
    if (typeof row === 'string') return stripVipSuffix(row);
    var name = stripVipSuffix((row && (row.display_name || row.name)) || '');
    var emoji = String((row && row.emoji) || '').trim();
    return (emoji ? emoji + ' ' : '') + name;
  }

  function fill(track, rows) {
    track.innerHTML = '';
    // Two passes of the same list: the animation travels exactly one copy, so
    // the loop is seamless and every name leaves the left edge before the
    // first one comes back on the right.
    var pass = rows.concat(rows);
    pass.forEach(function (row, i) {
      var second = i >= rows.length;
      var text = label(row);
      if (!text) return;
      if (track.childNodes.length) {
        var sep = document.createElement('span');
        sep.className = 'jc-vip-sep';
        sep.setAttribute('aria-hidden', 'true');
        sep.textContent = '\u2022';
        track.appendChild(sep);
      }
      var span = document.createElement('span');
      span.className = 'jc-vip-name';
      if (second) span.setAttribute('aria-hidden', 'true');
      span.textContent = text;
      track.appendChild(span);
    });
  }

  function place(bar) {
    var topbar = document.querySelector('header.topbar') || document.querySelector('.jc-watch-topbar');
    var placed = false;
    if (topbar && topbar.parentNode) {
      topbar.parentNode.insertBefore(bar, topbar.nextSibling);
      placed = true;
    } else {
      var body = document.body;
      if (!body) return false;
      body.insertBefore(bar, body.firstChild);
      placed = true;
    }
    if (placed) pin(bar);
    return placed;
  }

  /* The strip used to ride along in the document, so it slid out of view on the
     first scroll and looked like it had disappeared. It is pinned under the top
     bar instead, and a spacer of the same height keeps the page exactly where it
     was, so nothing below it moves. */
  function topbarBottom() {
    var topbar = document.querySelector('header.topbar') || document.querySelector('.jc-watch-topbar');
    if (!topbar) return 0;
    var rect = topbar.getBoundingClientRect();
    // bottom, not height: the bar can sit a few pixels below the top edge, and
    // the strip has to clear all of it, not just its own height.
    return Math.round(rect.bottom);
  }

  function pin(bar) {
    var top = topbarBottom();
    var spacer = document.getElementById('jc-vip-spacer');
    if (!spacer && bar.parentNode) {
      spacer = document.createElement('div');
      spacer.id = 'jc-vip-spacer';
      spacer.setAttribute('aria-hidden', 'true');
      spacer.style.height = (bar.offsetHeight || 34) + 'px';
      bar.parentNode.insertBefore(spacer, bar);
    }
    bar.style.position = 'fixed';
    bar.style.top = top + 'px';
    bar.style.left = '0';
    bar.style.right = '0';
    bar.style.zIndex = '1090';
    function settle() { bar.style.top = topbarBottom() + 'px'; }
    window.addEventListener('resize', settle, { passive: true });
    window.addEventListener('orientationchange', settle, { passive: true });
    window.setTimeout(settle, 350);
    window.addEventListener('load', settle);
  }


  /* The strip moves itself: the list is rendered twice and travels exactly the
     distance from the first copy to the second one, so the loop lands on an
     identical picture - no pause, no blink, no jump, for any number of names. */
  /* One copy of the list is followed by an identical copy, and the row travels
     exactly half its own width: the frame it lands on is the frame it started
     on, so the loop has no jump. The duration comes from the measured width, so
     the speed stays the same for two names or twenty, on a phone or on a wide
     desktop. Nothing here depends on the viewport being a phone. */
  function startScroll(track) {
    var reduce = false;
    try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (error) { reduce = false; }
    if (reduce) { track.style.animation = 'none'; track.style.transform = 'none'; return; }
    var half = 0;
    try {
      var items = track.querySelectorAll('.jc-vip-name');
      var count = Math.floor(items.length / 2);
      if (count >= 1) half = items[count].offsetLeft - items[0].offsetLeft;
    } catch (error) { half = 0; }
    if (!half || half < 10) half = (track.scrollWidth || 0) / 2;
    if (!half || half < 10) half = (track.getBoundingClientRect().width || 0) / 2;
    var seconds = Math.max(10, Math.round((half || 600) / SPEED_PX_PER_SEC));
    track.style.animation = 'jc-vip-marquee ' + seconds + 's linear infinite';
    track.style.transform = 'translate3d(0,0,0)';
    // a late webfont or a rotate can change the width; re-time once it settles
    if (document.fonts && document.fonts.ready && document.fonts.ready.then) {
      document.fonts.ready.then(function () { retime(track); }).catch(function () { /* keep */ });
    }
    window.addEventListener('resize', function () { retime(track); }, { passive: true });
  }

  function retime(track) {
    if (!track || !track.isConnected) return;
    var reduce = false;
    try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (error) { reduce = false; }
    if (reduce) return;
    var items = track.querySelectorAll('.jc-vip-name');
    var count = Math.floor(items.length / 2);
    if (count < 1) return;
    var half = items[count].offsetLeft - items[0].offsetLeft;
    if (!half || half < 10) return;
    track.style.animationDuration = Math.max(10, Math.round(half / SPEED_PX_PER_SEC)) + 's';
  }

  function render(names) {
    // a refresh replaces the strip instead of stacking a second one
    var old = document.getElementById('jc-vip');
    if (old && old.parentNode) old.parentNode.removeChild(old);
    if (!names || !names.length) return;
    injectStyle();
    var parts = strip();
    fill(parts.track, names);
    if (!place(parts.bar)) return;
    parts.bar.classList.add('jc-vip-on');
    startScroll(parts.track);
  }

  function load() {
    // A page can hand the names in directly (used by the local preview).
    if (Array.isArray(window.JC_VIP_DEMO)) { render(window.JC_VIP_DEMO); return; }
    if (!window.fetch) return;
    var headers = {
      apikey: SUPABASE_ANON_KEY,
      Authorization: 'Bearer ' + SUPABASE_ANON_KEY
    };
    function rowsFrom(url) {
      return fetch(url, { headers: headers }).then(function (r) { return r.ok ? r.json() : null; });
    }
    // The public view is the safe source; until it exists, read the base table the same way.
    rowsFrom(SUPABASE_URL + '/rest/v1/jc_vip_names_public?select=name,display_name,emoji,badge,ticker&order=name.asc')
      .then(function (rows) {
        if (Array.isArray(rows)) return rows;
        return rowsFrom(SUPABASE_URL + '/rest/v1/vip_names?select=name,display_name,emoji,active&active=eq.true&order=name.asc')
          .then(function (fallback) { return Array.isArray(fallback) ? fallback : []; });
      })
      .then(function (rows) {
        // only the names the owner ticked in the admin panel; an explicit false
        // hides the name, and no names at all means no strip
        render((Array.isArray(rows) ? rows : []).filter(function (r) { return label(r) && r.ticker !== false; }));
      })
      .catch(function () { /* no table, no strip, no noise */ });
  }

  // Anything that grants a VIP calls this to re-read the table, so the strip
  // always shows exactly what vip_names holds.
  window.JC_VIP_REFRESH = load;

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', load);
  else load();
})();
