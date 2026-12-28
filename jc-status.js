/* JustCinema subscription status.
 *
 * One small module that answers the only question a visitor has: do I have a
 * subscription, and until when. It reads jc_my_vip_status(), which reports the
 * account's real expiry date, so nothing here is guessed.
 *
 * Three states:
 *   none     - no VIP row for this account; point them at subscribe.html
 *   active   - VIP now, with the date it ends (or "بدون تاريخ انتهاء")
 *   expired  - a row that ran out; say when it ended and offer renewal
 */
(function () {
  'use strict';

  var SUPABASE_URL = 'https://mgdsdwtqidkfpugjigrg.supabase.co';
  var SUPABASE_ANON_KEY = 'sb_publishable_sP2q331LHd8CnrcFUetGLw_UTJ6imK0';
  var AUTH_KEY = 'sb-mgdsdwtqidkfpugjigrg-auth-token';

  function storedSession() {
    try {
      var raw = localStorage.getItem(AUTH_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      var session = parsed && (parsed.currentSession || parsed);
      if (!session || !session.access_token) return null;
      var expiresAt = Number(session.expires_at || 0) * 1000;
      if (expiresAt && expiresAt - Date.now() < 60000) return null;
      return session;
    } catch (error) {
      return null;
    }
  }

  function arDate(value) {
    var date = new Date(value);
    if (isNaN(date.getTime())) return '';
    try { return date.toLocaleDateString('ar-EG', { day: '2-digit', month: 'long', year: 'numeric' }); } catch (error) { return ''; }
  }

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function css() {
    return ''
      + '.jc-substat{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:12px;'
      + 'border:1px solid var(--border,rgba(255,255,255,.14));background:rgba(255,255,255,.04);'
      + 'font-size:.84rem;line-height:1.5;text-decoration:none;color:inherit}'
      + '.jc-substat b{font-weight:900}'
      + '.jc-substat .jc-substat-go{margin-inline-start:auto;font-size:.76rem;opacity:.8;white-space:nowrap}'
      + '.jc-substat.active{border-color:rgba(95,211,141,.45);background:rgba(95,211,141,.09)}'
      + '.jc-substat.active b{color:#5fd38d}'
      + '.jc-substat.none{border-color:rgba(255,209,102,.45);background:rgba(255,209,102,.08)}'
      + '.jc-substat.none b{color:#ffd166}'
      + '.jc-substat.expired{border-color:rgba(255,154,154,.4);background:rgba(255,154,154,.08)}'
      + '.jc-substat.expired b{color:#ff9a9a}'
      + '.jc-substat-card{padding:14px;border-radius:14px;margin-bottom:14px}'
      + '.jc-substat-card .t{font-size:.8rem;opacity:.75;margin-bottom:6px}'
      + '.jc-substat-card .v{font-size:1rem;font-weight:900;margin-bottom:4px}'
      + '.jc-substat-card .d{font-size:.8rem;opacity:.8}'
      + '.jc-substat-card a{display:inline-block;margin-top:10px;font-size:.82rem;font-weight:800;color:#7dd3fc;text-decoration:none}';
  }

  var state = { loaded: false, status: null };

  function render() {
    var nodes = document.querySelectorAll('[data-jc-vip-status], [data-jc-vip-status-card]');
    if (!nodes.length) return;
    var s = state.status;
    Array.prototype.forEach.call(nodes, function (node) {
      var card = node.hasAttribute('data-jc-vip-status-card');
      node.className = 'jc-substat ' + (card ? 'jc-substat-card ' : '') + (s ? s.kind : 'none');
      if (!state.loaded) { node.innerHTML = '<span>بجيب حالة الاشتراك...</span>'; return; }
      if (!s) { node.hidden = true; return; }
      node.hidden = false;
      if (s.kind === 'active') {
        var until = s.expiresAt ? ('ينتهي في ' + arDate(s.expiresAt)) : 'بدون تاريخ انتهاء';
        node.innerHTML = card
          ? '<div class="t">اشتراكك</div><div class="v">✅ مشترك في VIP</div><div class="d">' + esc(until) + '</div>'
          : '<span>✅ مشترك في VIP</span><b>' + esc(until) + '</b>';
        if (card) node.innerHTML += '<a href="subscribe.html">تجديد أو ترقية</a>';
        return;
      }
      if (s.kind === 'expired') {
        node.innerHTML = card
          ? '<div class="t">اشتراكك</div><div class="v">انتهى الاشتراك</div><div class="d">انتهى في ' + esc(arDate(s.expiresAt)) + '</div><a href="subscribe.html">جدّد من هنا</a>'
          : '<span>انتهى اشتراكك</span><b>' + esc(arDate(s.expiresAt)) + '</b><span class="jc-substat-go">جدّد ›</span>';
        return;
      }
      node.innerHTML = card
        ? '<div class="t">اشتراكك</div><div class="v">مفيش اشتراك مفعّل</div><div class="d">اشترك بفودافون كاش أو إنستاباي، والنقط بتتضاف على حسابك.</div><a href="subscribe.html">اشترك في VIP</a>'
        : '<span>مفيش اشتراك</span><b>اشترك في VIP</b><span class="jc-substat-go">›</span>';
      if (!card) node.setAttribute('href', 'subscribe.html');
    });
  }

  function load() {
    var nodes = document.querySelectorAll('[data-jc-vip-status], [data-jc-vip-status-card]');
    if (!nodes.length) return;
    var session = storedSession();
    if (!session) {
      state.loaded = true;
      state.status = null;
      Array.prototype.forEach.call(nodes, function (node) { node.hidden = true; });
      return;
    }
    fetch(SUPABASE_URL + '/rest/v1/rpc/jc_my_vip_status', {
      method: 'POST',
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: 'Bearer ' + session.access_token, 'Content-Type': 'application/json' },
      body: '{}'
    }).then(function (response) {
      if (!response.ok) throw new Error('HTTP ' + response.status);
      return response.json();
    }).then(function (data) {
      var expiresAt = data && data.expires_at ? data.expires_at : null;
      state.loaded = true;
      if (data && data.vip === true) state.status = { kind: 'active', expiresAt: expiresAt };
      else if (expiresAt) state.status = { kind: 'expired', expiresAt: expiresAt };
      else state.status = { kind: 'none', expiresAt: null };
      render();
    }).catch(function () {
      state.loaded = true;
      state.status = { kind: 'none', expiresAt: null };
      render();
    });
  }

  function boot() {
    var style = document.createElement('style');
    style.textContent = css();
    (document.head || document.documentElement).appendChild(style);
    var nodes = document.querySelectorAll('[data-jc-vip-status], [data-jc-vip-status-card]');
    if (!nodes.length) return;
    if (!storedSession()) {
      Array.prototype.forEach.call(nodes, function (node) { node.hidden = true; });
      return;
    }
    render();
    load();
    var tries = 0;
    var timer = setInterval(function () {
      tries += 1;
      if (state.loaded || tries > 20) { clearInterval(timer); return; }
      if (!storedSession()) return;
      load();
    }, 500);
  }

  window.JCSubscriptionStatus = { reload: load };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
