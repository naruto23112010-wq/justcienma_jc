/* JustCinema VIP chip.
 *
 * A small fixed badge that follows a VIP around the site: the emoji the owner
 * chose, the name he gave them, and the VIP mark. It reads the same vip_names
 * rows as the ticker and the badge, and it only appears when the profile in use
 * on this browser is one of them, so nobody else ever sees it.
 *
 * It sits in the bottom corner above the dock, is not clickable (so it can never
 * swallow a tap meant for the page), and carries its own dark plate so it stays
 * readable on every theme.
 */
(function () {
  'use strict';

  var SUPABASE_URL = 'https://mgdsdwtqidkfpugjigrg.supabase.co';
  var SUPABASE_ANON_KEY = 'sb_publishable_sP2q331LHd8CnrcFUetGLw_UTJ6imK0';
  var ACTIVE_KEY = 'ac_active_profile_v1';
  var LIST_KEY = 'jc_profiles_list_v1';
  var CACHE_KEY = 'jc_vip_row_v1';

  function norm(s) { return String(s || '').trim().toLowerCase(); }

  function currentName() {
    try {
      var active = JSON.parse(localStorage.getItem(ACTIVE_KEY) || 'null');
      if (active && String(active.name || '').trim()) return String(active.name).trim();
    } catch (e) { /* ignore */ }
    try {
      var list = JSON.parse(localStorage.getItem(LIST_KEY) || '[]');
      if (Array.isArray(list) && list.length === 1 && String(list[0].name || '').trim()) return String(list[0].name).trim();
    } catch (e) { /* ignore */ }
    return '';
  }

  function css() {
    return ''
      // Its own row under the top bar, not floating over the page: it takes space
      // in the layout, so it cannot sit on top of a card at any width.
      + '.jc-vipchip-row{display:none;justify-content:center;padding:8px 12px 4px}'
      + '.jc-vipchip-row.jc-vipchip-on{display:flex}'
      + '.jc-vipchip{position:relative;display:inline-flex;align-items:center;gap:8px;'
      + 'max-width:min(86vw,340px);padding:6px 12px;border-radius:999px;'
      + 'background:linear-gradient(180deg,rgba(251,191,36,.16),rgba(8,8,12,.92));'
      + 'border:1px solid rgba(251,191,36,.6);'
      + 'box-shadow:0 6px 18px rgba(0,0,0,.35),0 0 0 1px rgba(251,191,36,.12) inset;'
      + "font-family:system-ui,-apple-system,Tahoma,sans-serif;"
      + 'opacity:0;transform:translateY(-4px);transition:opacity .28s ease,transform .28s ease}'
      + '.jc-vipchip-row.jc-vipchip-on .jc-vipchip{opacity:1;transform:none}'
      + '.jc-vipchip-name{color:#fdf7e3;font-weight:800;font-size:.8rem;line-height:1.2;'
      + 'white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
      + '.jc-vipchip-mark{flex:0 0 auto;padding:2px 7px;border-radius:999px;'
      + 'background:linear-gradient(135deg,#fbbf24,#f59e0b);color:#1a1205;'
      + 'font-size:.62rem;font-weight:900;letter-spacing:.4px}'
      + '.jc-vipchip-emoji{font-size:.95rem;line-height:1}'
      + '@media (max-width:420px){.jc-vipchip{max-width:92vw;padding:6px 10px}}'
      + '@media (prefers-reduced-motion: reduce){.jc-vipchip{transition:none}}';
  }

  function injectStyle() {
    if (document.getElementById('jc-vipchip-style')) return;
    var st = document.createElement('style');
    st.id = 'jc-vipchip-style';
    st.textContent = css();
    (document.head || document.documentElement).appendChild(st);
  }

  // Where it sits: straight after the top bar (and after the VIP strip when that
  // is on the page), so it reads as part of the header and pushes the page down
  // instead of covering it.
  function slot() {
    var row = document.getElementById('jc-vipchip-row');
    if (row) return row;
    row = document.createElement('div');
    row.className = 'jc-vipchip-row';
    row.id = 'jc-vipchip-row';
    var topbar = document.querySelector('header.topbar') || document.querySelector('.jc-watch-topbar');
    var ticker = document.getElementById('jc-vip');
    if (ticker && ticker.parentNode) ticker.parentNode.insertBefore(row, ticker.nextSibling);
    else if (topbar && topbar.parentNode) topbar.parentNode.insertBefore(row, topbar.nextSibling);
    else if (document.body) document.body.insertBefore(row, document.body.firstChild);
    return row;
  }

  function show(vip) {
    injectStyle();
    var row = slot();
    var chip = document.getElementById('jc-vipchip');
    if (!chip) {
      chip = document.createElement('div');
      chip.className = 'jc-vipchip';
      chip.id = 'jc-vipchip';
      chip.setAttribute('role', 'status');
      chip.setAttribute('aria-label', 'حساب VIP');
      row.appendChild(chip);
    }
    chip.innerHTML = '';
    var emoji = String(vip.emoji || '').trim();
    if (emoji) {
      var e = document.createElement('span');
      e.className = 'jc-vipchip-emoji';
      e.textContent = emoji;
      chip.appendChild(e);
    }
    var name = document.createElement('span');
    name.className = 'jc-vipchip-name';
    name.textContent = String(vip.display_name || vip.displayName || vip.name || '').trim();
    chip.appendChild(name);
    var mark = document.createElement('span');
    mark.className = 'jc-vipchip-mark';
    mark.textContent = 'VIP';
    chip.appendChild(mark);
    requestAnimationFrame(function () { row.classList.add('jc-vipchip-on'); });
  }

  function cached() {
    try { return JSON.parse(localStorage.getItem(CACHE_KEY) || 'null'); } catch (e) { return null; }
  }

  function remember(row) {
    try {
      if (row) localStorage.setItem(CACHE_KEY, JSON.stringify(row));
      else localStorage.removeItem(CACHE_KEY);
    } catch (e) { /* ignore */ }
  }

  // The signed-in account's email, when this browser holds a Supabase session.
  function accountEmail() {
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (!k || k.indexOf('sb-') !== 0 || k.indexOf('auth-token') === -1) continue;
        var raw = JSON.parse(localStorage.getItem(k) || 'null');
        var sess = raw && (raw.currentSession || raw);
        var email = sess && sess.user && sess.user.email;
        if (email) return String(email).trim().toLowerCase();
      }
    } catch (e) { /* ignore */ }
    return '';
  }

  // One answer for "is this visitor a VIP?", shared by the chip, the badge and
  // the theme control. It is the signed-in account's email against vip_names and
  // nothing else: no profile name, no custom display name, and no fallback. A
  // visitor who is not signed in is not a VIP, whatever their profile is called.
  function check() {
    if (window.__jcVipPromise) return window.__jcVipPromise;
    var email = accountEmail();
    if (!email) { remember(null); return Promise.resolve(null); }
    if (!window.fetch) return Promise.resolve(null);
    window.__jcVipPromise = fetch(SUPABASE_URL + '/rest/v1/vip_names?select=name,email,display_name,emoji&active=eq.true', {
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: 'Bearer ' + SUPABASE_ANON_KEY }
    }).then(function (r) { return r.ok ? r.json() : []; })
      .then(function (rows) {
        var hit = null;
        (Array.isArray(rows) ? rows : []).forEach(function (row) {
          if (hit) return;
          if (norm(row && row.email) === email) hit = row;
        });
        remember(hit);
        return hit;
      })
      .catch(function () { return null; });
    return window.__jcVipPromise;
  }

  window.JC_VIP_CHECK = check;
  window.JC_VIP_CACHED = cached;

  function load() {
    check().then(function (vip) { if (vip) show(vip); })
      .catch(function () { /* no table, no chip, no noise */ });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', load);
  else load();
})();
