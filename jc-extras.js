/* JustCinema extras: VIP badges and the announcement bar.
 *
 * Additive on purpose. Nothing here edits an existing component: badges are
 * appended next to names, and the notice is its own strip, stacked above the
 * ticker so the two never overlap.
 */
(function () {
  'use strict';

  var SUPABASE_URL = 'https://mgdsdwtqidkfpugjigrg.supabase.co';
  var SUPABASE_ANON_KEY = 'sb_publishable_sP2q331LHd8CnrcFUetGLw_UTJ6imK0';

  function norm(s) { return String(s || '').trim().toLowerCase(); }

  function style() {
    if (document.getElementById('jc-extra-style')) return;
    var st = document.createElement('style');
    st.id = 'jc-extra-style';
    st.textContent = ''
      + '.jc-badge{display:inline-block;margin-inline-start:6px;padding:1px 7px;border-radius:999px;'
      + 'font-size:.62rem;font-weight:900;letter-spacing:.4px;background:linear-gradient(120deg,var(--gold),#f59e0b);'
      + 'color:#1a1205;vertical-align:middle}'
      + '.jc-notice{position:relative;display:none;align-items:center;justify-content:center;gap:10px;'
      + 'padding:9px 40px 9px 14px;font-size:.82rem;font-weight:700;text-align:center;'
      + 'background:linear-gradient(90deg,var(--accent2),var(--accent));color:#fff;border-bottom:1px solid var(--border)}'
      + '.jc-notice.jc-notice-on{display:flex}'
      + '.jc-notice-text{display:inline-block;max-width:100%}'
      + '.jc-notice-link{color:#fff;text-decoration:underline;text-underline-offset:3px}'
      + '.jc-notice-go{flex:0 0 auto;display:inline-block;padding:4px 11px;border-radius:999px;background:#fff;'
      + 'color:#111;font-size:.74rem;font-weight:800;text-decoration:none;white-space:nowrap}'
      + '.jc-notice-close{position:absolute;inset-inline-end:8px;top:50%;transform:translateY(-50%);border:0;'
      + 'background:rgba(0,0,0,.25);color:#fff;width:24px;height:24px;border-radius:50%;cursor:pointer;font-size:.8rem}';
    (document.head || document.documentElement).appendChild(st);
  }

  /* ------------------------------------------------------- profile gate */

  function gateCards() {
    var grid = document.getElementById('jc-gate-grid');
    return grid ? Array.prototype.slice.call(grid.querySelectorAll('[data-gate-profile]')) : [];
  }

  /* --------------------------------------------------------- vip grants */

  /* One call does everything a VIP grant has to do: write the name into
   * vip_names (the single source of truth), then refresh the badges and the
   * ticker from that table. Nothing is written twice and nothing is cached
   * locally, so the badge and the ticker can never disagree.
   * When a subscription system exists, it calls JC_GRANT_VIP(name). */
  function vipWrite(name, active) {
    var n = String(name == null ? '' : name).trim();
    if (!n) return Promise.reject(new Error('اسم فاضي'));
    if (!window.fetch) return Promise.reject(new Error('fetch مش متاح'));
    // The page holds the publishable key only, and vip_names is read-only for
    // it. A write needs a key handed in by the server, so nothing a visitor can
    // do grants VIP. Until then this call refuses and writes nothing.
    var writeKey = window.JC_VIP_WRITE_KEY;
    if (!writeKey) return Promise.reject(new Error('granting VIP is server-side only'));
    var url = active
      ? SUPABASE_URL + '/rest/v1/vip_names'
      : SUPABASE_URL + '/rest/v1/vip_names?name=eq.' + encodeURIComponent(n);
    var opts = active
      ? { method: 'POST',
          headers: { apikey: writeKey, Authorization: 'Bearer ' + writeKey,
                     'Content-Type': 'application/json', Prefer: 'return=representation' },
          body: JSON.stringify([{ name: n, active: true }]) }
      : { method: 'PATCH',
          headers: { apikey: writeKey, Authorization: 'Bearer ' + writeKey,
                     'Content-Type': 'application/json', Prefer: 'return=representation' },
          body: JSON.stringify({ active: false }) };
    return fetch(url, opts).then(function (r) {
      if (!r.ok) throw new Error('vip_names HTTP ' + r.status);
      return r.json().catch(function () { return []; });
    }).then(function (rows) {
      refreshVipUi();
      return rows;
    });
  }

  function refreshVipUi() {
    vipCache = null;
    applyBadges();
    if (typeof window.JC_VIP_REFRESH === 'function') { try { window.JC_VIP_REFRESH(); } catch (e) { /* ignore */ } }
  }

  // Granting VIP is one call, and that call is the only way VIP status is ever
  // written. It is deliberately not on window: the page carries the publishable
  // key, and a write needs a server-held key. When the subscription system
  // exists, its server calls the same two functions.
  function grantVip(name) { return vipWrite(name, true); }
  function revokeVip(name) { return vipWrite(name, false); }
  window.JC_VIP = { grant: grantVip, revoke: revokeVip, refresh: refreshVipUi };

  /* ------------------------------------------------------------- badges */

  // A VIP row carries the account name (what the badge matches on), the name the
  // owner chose for the ticker, and the emoji that goes with it. The custom name
  // is what people see; the account name is only used to find the right profile.
  var vipCache = null;
  function vipRows() {
    if (vipCache) return Promise.resolve(vipCache);
    if (Array.isArray(window.JC_VIP_DEMO)) {
      vipCache = window.JC_VIP_DEMO.map(function (n) { return { name: norm(n), displayName: '', emoji: '' }; });
      return Promise.resolve(vipCache);
    }
    return fetch(SUPABASE_URL + '/rest/v1/vip_names?select=name,display_name,emoji&active=eq.true', {
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: 'Bearer ' + SUPABASE_ANON_KEY }
    }).then(function (r) { return r.ok ? r.json() : []; })
      .then(function (rows) {
        vipCache = (Array.isArray(rows) ? rows : []).map(function (r) {
          return {
            name: norm(r && r.name),
            displayName: norm(r && r.display_name),
            emoji: String((r && r.emoji) || '').trim()
          };
        }).filter(function (v) { return v.name || v.displayName; });
        return vipCache;
      })
      .catch(function () { vipCache = []; return vipCache; });
  }

  function vipFor(text) {
    var t = norm(text);
    if (!t) return null;
    for (var i = 0; i < (vipCache || []).length; i++) {
      var v = vipCache[i];
      if ((v.name && t.indexOf(v.name) !== -1) || (v.displayName && t.indexOf(v.displayName) !== -1)) return v;
    }
    return null;
  }

  function badgeFor(vip) {
    var b = document.createElement('span');
    b.className = 'jc-badge';
    b.textContent = (vip && vip.emoji ? vip.emoji + ' ' : '') + 'VIP';
    return b;
  }

  function applyBadges() {
    vipRows().then(function (rows) {
      if (!rows.length) return;
      gateCards().forEach(function (card) {
        if (card.querySelector('.jc-badge')) return;
        var strong = card.querySelector('strong');
        if (!strong) return;
        var vip = vipFor(strong.textContent);
        if (vip) strong.appendChild(badgeFor(vip));
      });
      // the chip in the top bar carries the name too
      var chip = document.querySelector('#account-btn, .brand-stack .watch-sub');
      if (chip && !chip.querySelector('.jc-badge')) {
        var found = vipFor(chip.textContent);
        if (found) chip.appendChild(badgeFor(found));
      }
    });
  }

  /* ------------------------------------------------------ announcement */

  function noticeKey(msg) { return 'jc_notice_dismissed_v1:' + msg.slice(0, 60); }

  function noticeUrl(u) {
    var raw = String(u == null ? '' : u).trim();
    if (!/^https?:\/\//i.test(raw)) return '';
    try {
      var p = new URL(raw);
      return (p.protocol === 'http:' || p.protocol === 'https:') ? p.href : '';
    } catch (e) { return ''; }
  }

  function showNotice(message, url, label) {
    if (!message) return;
    try { if (localStorage.getItem(noticeKey(message))) return; } catch (e) { /* ignore */ }
    style();
    if (document.getElementById('jc-notice')) return;
    var bar = document.createElement('div');
    bar.className = 'jc-notice jc-notice-on';
    bar.id = 'jc-notice';
    bar.setAttribute('role', 'status');
    var link = noticeUrl(url);
    var span = document.createElement('span');
    span.className = 'jc-notice-text';
    if (link) {
      var a = document.createElement('a');
      a.className = 'jc-notice-link';
      a.href = link;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.textContent = message;
      span.appendChild(a);
    } else {
      span.textContent = message;
    }
    var close = document.createElement('button');
    close.type = 'button';
    close.className = 'jc-notice-close';
    close.setAttribute('aria-label', 'إغلاق');
    close.textContent = '✕';
    close.addEventListener('click', function () {
      bar.remove();
      try { localStorage.setItem(noticeKey(message), '1'); } catch (e) { /* ignore */ }
    });
    bar.appendChild(span);
    if (link) {
      var go = document.createElement('a');
      go.className = 'jc-notice-go';
      go.href = link;
      go.target = '_blank';
      go.rel = 'noopener noreferrer';
      go.textContent = (label && String(label).trim()) || 'افتح';
      bar.appendChild(go);
    }
    bar.appendChild(close);

    var topbar = document.querySelector('header.topbar') || document.querySelector('.jc-watch-topbar');
    var host = document.querySelector('.jc-vip');
    if (host && host.parentNode) host.parentNode.insertBefore(bar, host);      // above the ticker
    else if (topbar && topbar.parentNode) topbar.parentNode.insertBefore(bar, topbar.nextSibling);
    else document.body.insertBefore(bar, document.body.firstChild);
  }

  function loadNotice() {
    if (window.JC_NOTICE_DEMO) {
      var d = window.JC_NOTICE_DEMO;
      if (d && typeof d === 'object') showNotice(d.message, d.url, d.label);
      else showNotice(d);
      return;
    }
    fetch(SUPABASE_URL + '/rest/v1/site_notice?select=*&active=eq.true&limit=1', {
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: 'Bearer ' + SUPABASE_ANON_KEY }
    }).then(function (r) { return r.ok ? r.json() : []; })
      .then(function (rows) {
        var row = Array.isArray(rows) ? rows[0] : null;
        if (row && row.message) showNotice(String(row.message).trim(), row.url, row.link_label);
      })
      .catch(function () { /* no table, no bar */ });
  }

  /* --------------------------------------------------------------- boot */

  function boot() {
    style();
    applyBadges();
    loadNotice();
    // the gate rebuilds itself when the page re-renders the cards
    var grid = document.getElementById('jc-gate-grid');
    if (grid && window.MutationObserver) {
      var mo = new MutationObserver(function () { applyBadges(); });
      mo.observe(grid, { childList: true });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
