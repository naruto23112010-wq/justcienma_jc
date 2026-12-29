/* JustCinema referral card ("ادعو صحابك").
 *
 * Every account has one code and one link: https://justcienmajc.vercel.app/?ref=CODE
 * The link is captured on whatever page it lands on, and claimed for the signed-in
 * account once there is a session. Nothing is counted here: the database counts a
 * referral only when the invited account's payment request is approved, and it hands
 * out the 15 days itself. This file only shows the link, the counter and the reward.
 *
 * The code and the counter come from jc_my_referral(), which answers for the caller
 * only. Neither table behind it is readable by the browser.
 */
(function () {
  'use strict';

  var SUPABASE_URL = 'https://mgdsdwtqidkfpugjigrg.supabase.co';
  var SUPABASE_ANON_KEY = 'sb_publishable_sP2q331LHd8CnrcFUetGLw_UTJ6imK0';
  var AUTH_KEY = 'sb-mgdsdwtqidkfpugjigrg-auth-token';
  var REF_KEY = 'jc_ref_code';
  var CANONICAL_ORIGIN = 'https://justcienmajc.vercel.app';

  var clientRef = null;
  var mounted = null;
  var state = { loading: false, loaded: false, code: '', qualified: 0, pending: 0, target: 2, rewardDays: 15, rewarded: false, rewardEndsAt: null, error: '' };
  var claimTried = false;

  function client() {
    if (clientRef) return clientRef;
    if (window.__jcSupabaseClient && typeof window.__jcSupabaseClient.rpc === 'function') clientRef = window.__jcSupabaseClient;
    else if (window.supabaseClient && typeof window.supabaseClient.rpc === 'function') clientRef = window.supabaseClient;
    else if (window.supabase && typeof window.supabase.createClient === 'function') clientRef = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    return clientRef;
  }

  // The page's client can still be restoring its session when this runs, which reads
  // as signed out. The saved session in storage is available immediately.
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

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  // Plain digits for the day counts and the tallies: in this font the Arabic-Indic
  // five is a small circle, which reads as a zero (١٥ looks like ١٠).
  function num(value) {
    return String(Number(value || 0));
  }

  function arNumber(value) {
    try { return Number(value || 0).toLocaleString('ar-EG'); } catch (error) { return String(value || 0); }
  }

  function arDate(value) {
    var date = new Date(value);
    if (isNaN(date.getTime())) return '';
    try { return date.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' }); } catch (error) { return ''; }
  }

  function siteOrigin() {
    var host = location.hostname;
    if (!host || host === 'localhost' || host === '127.0.0.1' || host === '0.0.0.0') return CANONICAL_ORIGIN;
    return location.origin;
  }

  function linkFor(code) {
    return siteOrigin() + '/?ref=' + encodeURIComponent(code);
  }

  // 1. Remember the code the visitor arrived with, so it survives the signup round
  // trip (email confirmation, or an OAuth redirect back).
  function capture() {
    try {
      var params = new URLSearchParams(location.search);
      var code = String(params.get('ref') || '').trim().toUpperCase();
      if (!/^[A-Z0-9]{6,12}$/.test(code)) return;
      if (localStorage.getItem(REF_KEY)) return; // first link wins
      localStorage.setItem(REF_KEY, code);
    } catch (error) { /* storage blocked: the link still works for this page load */ }
  }

  function pendingCode() {
    try { return String(localStorage.getItem(REF_KEY) || '').trim(); } catch (error) { return ''; }
  }

  function forgetCode() {
    try { localStorage.removeItem(REF_KEY); } catch (error) { /* nothing to clean */ }
  }

  // A code typed by hand on the signup form is also kept on the account's own
  // metadata, so an account confirmed on another device still carries it.
  function metadataCode(session) {
    try {
      var user = session && session.user;
      return String((user && user.user_metadata && user.user_metadata.ref_code) || '').trim().toUpperCase();
    } catch (error) { return ''; }
  }

  // The database answers once per account: a code already recorded comes back as a
  // plain success, not an error. That answer is remembered for the device so the
  // same account does not ask again on every page.
  function doneKey(session) {
    var id = session && session.user && session.user.id;
    return id ? 'jc_ref_done:' + id : '';
  }

  function claimSettled(session) {
    var key = doneKey(session);
    if (!key) return false;
    try { return localStorage.getItem(key) === '1'; } catch (error) { return false; }
  }

  function settle(session) {
    var key = doneKey(session);
    if (!key) return;
    try { localStorage.setItem(key, '1'); } catch (error) { /* nothing to remember */ }
  }

  function announce(detail) {
    try { document.dispatchEvent(new CustomEvent('jc:referral-claimed', { detail: detail })); } catch (error) { /* no listeners */ }
  }

  // 2. Once there is a session, record the inviter. The database refuses a self
  // referral, an unknown code, an old account, and a second account on the same
  // email; those answers are final, so the code is dropped either way.
  function claim(session) {
    if (claimTried) return Promise.resolve();
    if (!session) return Promise.resolve();
    var code = pendingCode() || metadataCode(session);
    if (!code) return Promise.resolve();
    if (claimSettled(session)) { announce({ ok: true, status: '', settled: true }); return Promise.resolve(); }
    claimTried = true;
    return fetch(SUPABASE_URL + '/rest/v1/rpc/jc_referral_claim', {
      method: 'POST',
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: 'Bearer ' + session.access_token,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ p_code: code })
    }).then(function (response) {
      return response.json().then(function (data) {
        if (response.ok && data && data.ok === true) {
          forgetCode();
          settle(session);
          announce({ ok: true, status: data.status || '', idempotent: data.idempotent === true });
        } else if (data && ['self_referral', 'invalid_code', 'account_too_old', 'already_counted', 'account_email_missing'].indexOf(data.error) >= 0) {
          forgetCode();
          settle(session);
          announce({ ok: false, error: data.error });
        } else {
          claimTried = false; // a network hiccup: try again on the next load
        }
      });
    }).catch(function () { claimTried = false; });
  }

  function css() {
    return ''
      + '.jc-ref{margin:14px 0;padding:14px;border-radius:14px;border:1px solid rgba(255,255,255,.12);'
      + 'background:linear-gradient(150deg,rgba(139,92,246,.14),rgba(255,209,102,.07));color:inherit}'
      + '.jc-ref-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:6px}'
      + '.jc-ref-title{font-size:.85rem;font-weight:800;opacity:.92}'
      + '.jc-ref-count{font-size:.78rem;font-weight:800;color:#ffd166;white-space:nowrap}'
      + '.jc-ref-copy{font-size:.76rem;opacity:.75;line-height:1.6;margin:0 0 10px}'
      + '.jc-ref-row{display:flex;gap:8px;align-items:center}'
      + '.jc-ref-row input{flex:1 1 auto;min-width:0;padding:9px 11px;border-radius:10px;'
      + 'border:1px solid rgba(255,255,255,.16);background:rgba(0,0,0,.28);color:inherit;font-size:.64rem;'
      + 'letter-spacing:0;direction:ltr;text-align:left}'
      + '.jc-ref-code{font-size:.74rem;opacity:.75;margin:8px 0 0}'
      + '.jc-ref-code b{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.06em;color:#ffd166;direction:ltr;display:inline-block}'
      + '.jc-ref-row button{padding:9px 12px;border-radius:10px;border:0;white-space:nowrap;'
      + 'background:linear-gradient(135deg,#8b5cf6,#38bdf8);color:#fff;font-weight:800;font-size:.78rem;cursor:pointer}'
      + '.jc-ref-row button:active{transform:translateY(1px)}'
      + '.jc-ref-progress{display:flex;gap:6px;margin:10px 0 4px}'
      + '.jc-ref-dot{flex:1 1 0;height:6px;border-radius:999px;background:rgba(255,255,255,.14)}'
      + '.jc-ref-dot.on{background:linear-gradient(90deg,#8b5cf6,#ffd166)}'
      + '.jc-ref-line{font-size:.76rem;opacity:.8;line-height:1.65}'
      + '.jc-ref-line b{color:#ffd166}'
      + '.jc-ref-msg,.jc-ref-status{font-size:.78rem;margin-top:8px;line-height:1.6}'
      + '.jc-ref-msg.good,.jc-ref-status.good{color:#5fd38d}'
      + '.jc-ref-msg.bad,.jc-ref-status.bad{color:#ff9a9a}'
      + '.jc-ref-empty{font-size:.76rem;opacity:.7;line-height:1.6}';
  }

  function render() {
    if (!mounted) return;
    var body = mounted.querySelector('.jc-ref-body');
    if (!body) return;
    if (state.loading || !state.loaded) { body.innerHTML = '<div class="jc-ref-empty">بجيب لينك الدعوة...</div>'; return; }
    if (state.error) { body.innerHTML = '<div class="jc-ref-msg bad">' + esc(state.error) + '</div>'; return; }

    var qualified = Number(state.qualified || 0);
    var target = Number(state.target || 2);
    var filled = Math.min(qualified, target);
    var extra = Math.max(qualified - target, 0);
    var dots = '';
    for (var i = 0; i < target; i += 1) dots += '<span class="jc-ref-dot' + (i < filled ? ' on' : '') + '"></span>';
    var left = Math.max(target - qualified, 0);
    var link = linkFor(state.code);

    var html = ''
      + '<div class="jc-ref-row">'
      + '  <input id="jc-ref-link" readonly value="' + esc(link) + '" aria-label="لينك الدعوة" />'
      + '  <button type="button" id="jc-ref-copy">انسخ اللينك</button>'
      + '</div>'
      + '<div class="jc-ref-code">كودك: <b>' + esc(state.code) + '</b></div>'
      + '<div class="jc-ref-progress">' + dots + '</div>'
      + '<div class="jc-ref-count" style="margin-bottom:6px">عندك ' + arNumber(filled) + ' من ' + arNumber(target) + '</div>'
      + (state.rewarded
        ? '<div class="jc-ref-msg good">🎉 خدت المكافأة: ' + num(state.rewardDays) + ' يوم VIP مجانًا'
          + (state.rewardEndsAt ? ' لحد ' + esc(arDate(state.rewardEndsAt)) : '') + '.</div>'
        : '<div class="jc-ref-line">فاضل ' + num(left) + ' ' + (left === 1 ? 'مشترك' : 'مشتركين')
          + ' على ' + num(state.rewardDays) + ' يوم VIP مجانًا.</div>')
      + (extra > 0
        ? '<div class="jc-ref-line">و' + num(extra) + ' كمان سجلوا بعد ما خدت المكافأة.</div>'
        : '')
      + (Number(state.pending) > 0
        ? '<div class="jc-ref-line">' + num(state.pending) + ' سجلوا بلينكك ولسه ما دفعوش.</div>'
        : '')
      + '<div class="jc-ref-status" role="status" aria-live="polite"></div>';

    body.innerHTML = html;

    var copyButton = body.querySelector('#jc-ref-copy');
    var input = body.querySelector('#jc-ref-link');
    if (copyButton) {
      copyButton.addEventListener('click', function () {
        var done = function () { say('اللينك اتنسخ. ابعته لأصحابك.', 'good'); };
        var fallback = function () {
          try {
            input.focus();
            input.select();
            input.setSelectionRange(0, 999);
            var ok = document.execCommand('copy');
            if (ok) done();
            else say('مش قادر أنسخ لوحده. اللينك متحدد، اضغط نسخ من الكيبورد.', 'bad');
          } catch (error) {
            say('مش قادر أنسخ لوحده. اللينك متحدد، اضغط نسخ من الكيبورد.', 'bad');
          }
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(link).then(done).catch(fallback);
        } else fallback();
      });
    }
  }

  function say(text, kind) {
    if (!mounted) return;
    var el = mounted.querySelector('.jc-ref-status');
    if (!el) return;
    el.textContent = text || '';
    el.className = 'jc-ref-status' + (kind ? ' ' + kind : '');
  }

  var loadTries = 0;

  function load() {
    var session = storedSession();
    if (!session) {
      if (loadTries < 15) {
        loadTries += 1;
        setTimeout(load, 400);
        return;
      }
      if (mounted) mounted.hidden = true;
      return;
    }
    loadTries = 0;
    if (mounted) {
      mounted.hidden = false;
      if (!state.loaded) { state.loading = true; render(); }
    }
    // The counter is read after the claim answers, so a code recorded on this load
    // is already in it.
    claim(session).then(refreshCounter);
  }

  function refreshCounter() {
    var session = storedSession();
    if (!session) return Promise.resolve();
    if (!mounted) return Promise.resolve();
    return fetch(SUPABASE_URL + '/rest/v1/rpc/jc_my_referral', {
      method: 'POST',
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: 'Bearer ' + session.access_token,
        'Content-Type': 'application/json'
      },
      body: '{}'
    }).then(function (response) {
      if (!response.ok) throw new Error('HTTP ' + response.status);
      return response.json();
    }).then(function (data) {
      data = data || {};
      if (data.ok !== true) throw new Error(data.error || 'unknown');
      state.code = String(data.code || '');
      state.qualified = Number(data.qualified || 0);
      state.pending = Number(data.pending || 0);
      state.target = Number(data.target || 2);
      state.rewardDays = Number(data.reward_days || 15);
      state.rewarded = data.rewarded === true;
      state.rewardEndsAt = data.reward_ends_at || null;
      state.loading = false;
      state.loaded = true;
      state.error = '';
      render();
    }).catch(function (error) {
      state.loading = false;
      state.loaded = true;
      state.error = 'مش قادر أجيب لينك الدعوة: ' + ((error && error.message) || 'خطأ');
      render();
    });
  }

  var styleInjected = false;

  function ensureStyle() {
    if (styleInjected) return;
    styleInjected = true;
    var style = document.createElement('style');
    style.textContent = css();
    (document.head || document.documentElement).appendChild(style);
  }

  function mount() {
    if (mounted) return;
    var host = document.querySelector('[data-jc-referrals]');
    if (!host) return;
    ensureStyle();
    var card = document.createElement('section');
    card.className = 'jc-ref';
    card.innerHTML = '<div class="jc-ref-head"><div class="jc-ref-title">🎟️ ادعو صحابك</div></div>'
      + '<div class="jc-ref-copy">ابعت لينكك لأصحابك. كل صاحب يسجل من اللينك ويدفع اشتراكه بيتحسبلك، '
      + 'ولما توصل اتنين بنضيفلك 15 يوم VIP على حسابك.</div>'
      + '<div class="jc-ref-body"><div class="jc-ref-empty">بجيب لينك الدعوة...</div></div>';
    host.hidden = true;
    host.appendChild(card);
    mounted = host;
    load();
  }

  function boot() {
    capture();
    ensureStyle();
    mount(); // loads the card, or leaves it for the retry below
    if (!mounted) {
      var tries = 0;
      var timer = setInterval(function () {
        tries += 1;
        mount();
        if (mounted) { load(); clearInterval(timer); }
        else if (tries > 20) clearInterval(timer);
      }, 500);
    }
  }

  window.JCReferrals = { reload: load, state: function () { return state; }, link: function () { return state.code ? linkFor(state.code) : ''; } };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
