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
      + '.jc-vip{position:relative;overflow:hidden;display:none;'
      + 'background:linear-gradient(90deg,var(--card),var(--surface));'
      + 'border-bottom:1px solid var(--border);height:34px;align-items:center}'
      + '.jc-vip.jc-vip-on{display:flex}'
      + '.jc-vip-track{display:inline-flex;align-items:center;gap:46px;white-space:nowrap;'
      + 'will-change:transform;animation:jc-vip-scroll linear infinite;padding-inline-start:0}'
      + '.jc-vip-name{color:var(--gold);font-weight:800;font-size:.82rem;letter-spacing:.2px;'
      + 'display:inline-flex;align-items:center;gap:6px;padding:2px 12px;border-radius:999px;'
      + 'background:rgba(251,191,36,.12);border:1px solid rgba(251,191,36,.38);'
      + 'white-space:nowrap;line-height:1.5;flex:0 0 auto;max-width:70vw;overflow:hidden;text-overflow:ellipsis}'
      + '.jc-vip-sep{color:var(--cyan);font-size:.7rem;opacity:.75;margin:0 4px;flex:0 0 auto}'
      + '@keyframes jc-vip-scroll{from{transform:translateX(0)}to{transform:translateX(-50%)}}'
      + '@media (prefers-reduced-motion: reduce){.jc-vip-track{animation:none;padding-inline-start:12px}}'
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
    if (topbar && topbar.parentNode) {
      topbar.parentNode.insertBefore(bar, topbar.nextSibling);
      return true;
    }
    var body = document.body;
    if (!body) return false;
    body.insertBefore(bar, body.firstChild);
    return true;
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
    // one pass of the whole track, timed so the speed stays readable
    requestAnimationFrame(function () {
      var width = (parts.track.scrollWidth || 600) / 2;
      var secs = Math.max(12, Math.round(width / SPEED_PX_PER_SEC));
      parts.track.style.animationDuration = secs + 's';
    });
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
    rowsFrom(SUPABASE_URL + '/rest/v1/jc_vip_names_public?select=name,display_name,emoji,badge&order=name.asc')
      .then(function (rows) {
        if (Array.isArray(rows)) return rows;
        return rowsFrom(SUPABASE_URL + '/rest/v1/vip_names?select=name,display_name,emoji,active&active=eq.true&order=name.asc')
          .then(function (fallback) { return Array.isArray(fallback) ? fallback : []; });
      })
      .then(function (rows) {
        render((Array.isArray(rows) ? rows : []).filter(function (r) { return label(r); }));
      })
      .catch(function () { /* no table, no strip, no noise */ });
  }

  // Anything that grants a VIP calls this to re-read the table, so the strip
  // always shows exactly what vip_names holds.
  window.JC_VIP_REFRESH = load;

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', load);
  else load();
})();
