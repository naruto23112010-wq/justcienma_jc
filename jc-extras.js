/* JustCinema extras: private profiles, VIP badges, and the announcement bar.
 *
 * Additive on purpose. Nothing here edits an existing component: the profile
 * picker is already built by the page, so this only reads it, hides what the
 * visitor hid, marks what is locked, and adds a small manager for the two
 * states. Badges are appended next to names. The notice is its own strip,
 * stacked above the ticker so the two never overlap.
 */
(function () {
  'use strict';

  var SUPABASE_URL = 'https://mgdsdwtqidkfpugjigrg.supabase.co';
  var SUPABASE_ANON_KEY = 'sb_publishable_sP2q331LHd8CnrcFUetGLw_UTJ6imK0';
  var LIST_KEY = 'jc_profiles_list_v1';

  function readList() {
    try { var l = JSON.parse(localStorage.getItem(LIST_KEY) || '[]'); return Array.isArray(l) ? l : []; } catch (e) { return []; }
  }
  function writeList(list) { try { localStorage.setItem(LIST_KEY, JSON.stringify(list)); } catch (e) { /* ignore */ } }
  function norm(s) { return String(s || '').trim().toLowerCase(); }

  function style() {
    if (document.getElementById('jc-extra-style')) return;
    var st = document.createElement('style');
    st.id = 'jc-extra-style';
    st.textContent = ''
      + '.jc-badge{display:inline-block;margin-inline-start:6px;padding:1px 7px;border-radius:999px;'
      + 'font-size:.62rem;font-weight:900;letter-spacing:.4px;background:linear-gradient(120deg,var(--gold),#f59e0b);'
      + 'color:#1a1205;vertical-align:middle}'
      + '.jc-lock{display:inline-block;margin-inline-start:6px;font-size:.72rem;opacity:.85}'
      + '.jc-prof-manage{margin-top:14px;display:inline-flex;align-items:center;gap:8px;padding:10px 14px;border-radius:12px;'
      + 'border:1px solid var(--border);background:var(--card);color:var(--text);font-weight:800;cursor:pointer}'
      + '.jc-prof-panel{position:fixed;inset:auto 12px 24px 12px;z-index:9999;background:var(--surface);color:var(--text);'
      + 'border:1px solid var(--border);border-radius:16px;padding:14px;box-shadow:0 18px 50px rgba(0,0,0,.45);max-height:70vh;overflow:auto}'
      + '.jc-prof-row{display:flex;align-items:center;gap:8px;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--border)}'
      + '.jc-prof-row:last-child{border-bottom:0}'
      + '.jc-prof-row button{margin-inline-start:6px;padding:6px 10px;border-radius:9px;border:1px solid var(--border);'
      + 'background:var(--card);color:var(--text);font-size:.76rem;cursor:pointer}'
      + '.jc-prof-row button.jc-vip-on{background:linear-gradient(120deg,var(--gold),#f59e0b);color:#1a1205;border-color:transparent}'
      + '.jc-prof-note{margin:8px 0 0;font-size:.72rem;opacity:.75;line-height:1.5}'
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

  /* ---------------------------------------------------- private profiles */

  function gateCards() {
    var grid = document.getElementById('jc-gate-grid');
    return grid ? Array.prototype.slice.call(grid.querySelectorAll('[data-gate-profile]')) : [];
  }

  function cardName(card) {
    var s = card.querySelector('strong');
    return s ? s.textContent.trim() : '';
  }

  function applyHiddenAndLocks() {
    var list = readList();
    gateCards().forEach(function (card) {
      var name = cardName(card);
      var p = list.find(function (x) { return norm(x.name) === norm(name); });
      if (!p) return;
      if (p.hidden) { card.style.display = 'none'; return; }
      if ((p.pin || p.pinHash) && !card.querySelector('.jc-lock')) {
        var lock = document.createElement('span');
        lock.className = 'jc-lock';
        lock.textContent = '🔒';
        lock.title = 'بروفايل مقفول';
        (card.querySelector('strong') || card).appendChild(lock);
      }
    });
  }

  function manager() {
    var actions = document.querySelector('#jc-profile-gate .gate-actions');
    if (!actions || document.getElementById('jc-prof-manage')) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'jc-prof-manage';
    btn.className = 'jc-prof-manage';
    btn.textContent = '⚙️ خصوصية البروفايلات';
    btn.addEventListener('click', function (ev) {
      ev.preventDefault();
      openPanel();
    });
    actions.appendChild(btn);
  }

  function openPanel() {
    var old = document.getElementById('jc-prof-panel');
    if (old) { old.remove(); return; }
    var list = readList();
    var panel = document.createElement('div');
    panel.className = 'jc-prof-panel';
    panel.id = 'jc-prof-panel';
    if (!list.length) {
      panel.textContent = 'مفيش بروفايلات لسه.';
    }
    list.forEach(function (p, i) {
      var row = document.createElement('div');
      row.className = 'jc-prof-row';
      var label = document.createElement('span');
      label.textContent = p.name + (p.hidden ? ' (مخفي)' : '') + ((p.pin || p.pinHash) ? ' 🔒' : '');
      var tools = document.createElement('span');
      var lockBtn = document.createElement('button');
      lockBtn.type = 'button';
      lockBtn.textContent = (p.pin || p.pinHash) ? 'شيل الكود' : 'كود ٤ أرقام';
      lockBtn.addEventListener('click', function () {
        if (p.pin || p.pinHash) { delete p.pin; delete p.pinHash; }
        else {
          var pin = prompt('اكتب ٤ أرقام لبروفايل ' + p.name + ':') || '';
          if (!/^\d{4}$/.test(pin)) { alert('لازم ٤ أرقام بالظبط.'); return; }
          p.pin = pin;
        }
        list[i] = p; writeList(list); openPanel(); openPanel(); applyHiddenAndLocks();
      });
      var hideBtn = document.createElement('button');
      hideBtn.type = 'button';
      hideBtn.textContent = p.hidden ? 'أظهر' : 'اخفي';
      hideBtn.addEventListener('click', function () {
        p.hidden = !p.hidden;
        list[i] = p; writeList(list); openPanel(); openPanel(); applyHiddenAndLocks();
      });
      var vipBtn = document.createElement('button');
      vipBtn.type = 'button';
      vipBtn.textContent = 'VIP';
      vipBtn.title = 'الاسم في شريط الـ VIP';
      vipNames().then(function (names) {
        if (names.indexOf(norm(p.name)) !== -1) vipBtn.classList.add('jc-vip-on');
      });
      vipBtn.addEventListener('click', function () {
        var on = vipBtn.classList.contains('jc-vip-on');
        vipBtn.disabled = true;
        vipWrite(p.name, !on).then(function () {
          vipBtn.disabled = false;
          if (on) vipBtn.classList.remove('jc-vip-on'); else vipBtn.classList.add('jc-vip-on');
        }).catch(function (err) {
          vipBtn.disabled = false;
          alert('مش عارف أحفظ الـ VIP دلوقتي: ' + err.message);
        });
      });
      tools.appendChild(vipBtn);
      tools.appendChild(lockBtn);
      tools.appendChild(hideBtn);
      row.appendChild(label);
      row.appendChild(tools);
      panel.appendChild(row);
    });
    var note = document.createElement('p');
    note.className = 'jc-prof-note';
    note.textContent = 'زرار VIP بيكتب الاسم في vip_names مرة واحدة. الشارة وشريط الأسماء بيقروا من نفس الجدول، فالاسم بيظهر لكل الزوار.';
    panel.appendChild(note);
    document.body.appendChild(panel);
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
    var url = active
      ? SUPABASE_URL + '/rest/v1/vip_names?on_conflict=name'
      : SUPABASE_URL + '/rest/v1/vip_names?name=eq.' + encodeURIComponent(n);
    var opts = active
      ? { method: 'POST',
          headers: { apikey: SUPABASE_ANON_KEY, Authorization: 'Bearer ' + SUPABASE_ANON_KEY,
                     'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=representation' },
          body: JSON.stringify([{ name: n, active: true }]) }
      : { method: 'PATCH',
          headers: { apikey: SUPABASE_ANON_KEY, Authorization: 'Bearer ' + SUPABASE_ANON_KEY,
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

  window.JC_GRANT_VIP = function (name) { return vipWrite(name, true); };
  window.JC_REVOKE_VIP = function (name) { return vipWrite(name, false); };
  window.JC_REFRESH_VIP = refreshVipUi;

  /* ------------------------------------------------------------- badges */

  var vipCache = null;
  function vipNames() {
    if (vipCache) return Promise.resolve(vipCache);
    if (Array.isArray(window.JC_VIP_DEMO)) { vipCache = window.JC_VIP_DEMO.map(norm); return Promise.resolve(vipCache); }
    return fetch(SUPABASE_URL + '/rest/v1/vip_names?select=name&active=eq.true', {
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: 'Bearer ' + SUPABASE_ANON_KEY }
    }).then(function (r) { return r.ok ? r.json() : []; })
      .then(function (rows) {
        vipCache = (Array.isArray(rows) ? rows : []).map(function (r) { return norm(r && r.name); }).filter(Boolean);
        return vipCache;
      })
      .catch(function () { vipCache = []; return vipCache; });
  }

  function applyBadges() {
    vipNames().then(function (names) {
      if (!names.length) return;
      gateCards().forEach(function (card) {
        if (card.querySelector('.jc-badge')) return;
        var strong = card.querySelector('strong');
        if (!strong) return;
        if (names.indexOf(norm(strong.textContent)) === -1) return;
        var b = document.createElement('span');
        b.className = 'jc-badge';
        b.textContent = 'VIP';
        strong.appendChild(b);
      });
      // the chip in the top bar carries the name too
      var chip = document.querySelector('#account-btn, .brand-stack .watch-sub');
      if (chip) {
        var text = norm(chip.textContent);
        if (names.some(function (n) { return n && text.indexOf(n) !== -1; }) && !chip.querySelector('.jc-badge')) {
          var b2 = document.createElement('span');
          b2.className = 'jc-badge';
          b2.textContent = 'VIP';
          chip.appendChild(b2);
        }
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
    manager();
    applyHiddenAndLocks();
    applyBadges();
    loadNotice();
    // the gate rebuilds itself when the visitor manages profiles
    var grid = document.getElementById('jc-gate-grid');
    if (grid && window.MutationObserver) {
      var mo = new MutationObserver(function () { applyHiddenAndLocks(); applyBadges(); });
      mo.observe(grid, { childList: true });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
