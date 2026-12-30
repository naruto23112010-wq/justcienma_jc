/* JustCinema points card.
 *
 * Shows the signed-in account its points balance, how the balance was built,
 * and the two rewards it can spend 30 points on: one free month of VIP, or
 * 10 EGP cash back. Nothing renders for a visitor who is not signed in.
 *
 * The balance and the history come from jc_points_overview, a self-scoped view
 * that returns only the caller's own ledger. Spending goes through
 * jc_redeem_points, which takes an idempotency key so a double tap or a retry
 * cannot spend twice. Cash back is never paid automatically: the request lands
 * as pending and the owner settles it by hand after sending the money.
 */
(function () {
  'use strict';

  var SUPABASE_URL = 'https://mgdsdwtqidkfpugjigrg.supabase.co';
  var SUPABASE_ANON_KEY = 'sb_publishable_sP2q331LHd8CnrcFUetGLw_UTJ6imK0';
  var AUTH_KEY = 'sb-mgdsdwtqidkfpugjigrg-auth-token';
  var REWARD_COST = 30;

  var clientRef = null;
  var mounted = null;
  var state = { loading: false, loaded: false, balance: 0, history: [], error: '' };
  var pendingKey = '';

  function client() {
    if (clientRef) return clientRef;
    if (window.__jcSupabaseClient && typeof window.__jcSupabaseClient.rpc === 'function') clientRef = window.__jcSupabaseClient;
    else if (window.supabaseClient && typeof window.supabaseClient.rpc === 'function') clientRef = window.supabaseClient;
    else if (window.supabase && typeof window.supabase.createClient === 'function') clientRef = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    if (clientRef && clientRef.auth && typeof clientRef.auth.onAuthStateChange === 'function') {
      clientRef.auth.onAuthStateChange(function () { load(); });
    }
    return clientRef;
  }

  // The page's client can still be restoring its session when this runs, which reads as
  // zero points. The saved session in storage is available immediately, so prefer it.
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

  function uuid() {
    try {
      if (window.crypto && typeof window.crypto.randomUUID === 'function') return window.crypto.randomUUID();
    } catch (error) { /* fall through */ }
    var bytes = new Uint8Array(16);
    if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(bytes);
    else for (var i = 0; i < 16; i += 1) bytes[i] = Math.floor(Math.random() * 256);
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    var hex = Array.prototype.map.call(bytes, function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
    return hex.slice(0, 8) + '-' + hex.slice(8, 12) + '-' + hex.slice(12, 16) + '-' + hex.slice(16, 20) + '-' + hex.slice(20);
  }

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function arNumber(value) {
    try { return Number(value || 0).toLocaleString('ar-EG'); } catch (error) { return String(value || 0); }
  }

  function arDate(value) {
    var date = new Date(value);
    if (isNaN(date.getTime())) return '';
    try { return date.toLocaleDateString('ar-EG', { day: '2-digit', month: 'short' }); } catch (error) { return ''; }
  }

  function css() {
    return ''
      + '.jc-pts{margin:14px 0;padding:14px;border-radius:14px;border:1px solid rgba(255,255,255,.12);'
      + 'background:linear-gradient(150deg,rgba(139,92,246,.14),rgba(56,189,248,.07));color:inherit}'
      + '.jc-pts-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px}'
      + '.jc-pts-title{font-size:.85rem;font-weight:800;opacity:.9}'
      + '.jc-pts-bal{display:flex;align-items:baseline;gap:6px}'
      + '.jc-pts-bal b{font-size:1.6rem;font-weight:900;letter-spacing:-.02em}'
      + '.jc-pts-bal span{font-size:.75rem;opacity:.7}'
      + '.jc-pts-rewards{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px;margin:10px 0 6px}'
      + '.jc-pts-reward{display:flex;flex-direction:column;gap:6px;padding:10px;border-radius:12px;'
      + 'border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.04)}'
      + '.jc-pts-reward strong{font-size:.82rem}'
      + '.jc-pts-reward small{font-size:.72rem;opacity:.72;line-height:1.5}'
      + '.jc-pts-reward button{margin-top:auto;padding:8px 10px;border-radius:10px;border:0;'
      + 'background:linear-gradient(135deg,#8b5cf6,#38bdf8);color:#fff;font-weight:800;font-size:.78rem;cursor:pointer}'
      + '.jc-pts-reward button:disabled{opacity:.5;cursor:default}'
      + '.jc-pts-hist{margin-top:8px;display:grid;gap:6px;max-height:190px;overflow-y:auto;overscroll-behavior:contain}'
      + '.jc-pts-entry{display:flex;align-items:center;justify-content:space-between;gap:8px;'
      + 'padding:7px 9px;border-radius:9px;background:rgba(255,255,255,.035);font-size:.76rem}'
      + '.jc-pts-entry span.what{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
      + '.jc-pts-entry span.delta{font-weight:800;white-space:nowrap}'
      + '.jc-pts-entry span.delta.plus{color:#5fd38d}'
      + '.jc-pts-entry span.delta.minus{color:#ff9a9a}'
      + '.jc-pts-empty{font-size:.76rem;opacity:.7;line-height:1.6}'
      + '.jc-pts-msg{font-size:.76rem;margin-top:8px;min-height:1em;line-height:1.6}'
      + '.jc-pts-line{display:flex;align-items:center;gap:8px;padding:10px 12px;border-radius:12px;'
      + 'border:1px solid rgba(255,209,102,.4);background:rgba(255,209,102,.08);color:inherit;text-decoration:none;font-size:.84rem}'
      + '.jc-pts-line b{font-size:1.05rem;font-weight:900;color:#ffd166}'
      + '.jc-pts-line span{margin-inline-start:auto;font-size:.76rem;opacity:.75}'
      + '.jc-pts-line-wait{font-size:.78rem;opacity:.7}'
      + '.jc-home-points{display:inline-flex;align-items:center;gap:8px;margin:2px 0 14px;padding:8px 12px;'
      + 'border-radius:999px;border:1px solid rgba(255,209,102,.38);background:rgba(255,209,102,.08);'
      + 'color:inherit;text-decoration:none;font-size:.82rem;font-weight:700;line-height:1;max-width:100%;'
           + 'white-space:nowrap;flex-wrap:nowrap;width:fit-content}'
      + '.jc-home-points .ic{font-size:.95rem}'
      + '.jc-home-points b{font-size:1rem;font-weight:900;color:#ffd166}'
      + '.jc-home-points .go{margin-inline-start:2px;font-size:.76rem;opacity:.8;white-space:nowrap}'
      + '@media(max-width:520px){.jc-home-points{font-size:.78rem;padding:7px 10px}.jc-home-points .go{font-size:.72rem}}'
      + '.jc-pts-msg.bad{color:#ff9a9a}'
      + '.jc-pts-msg.good{color:#5fd38d}'
      + '.jc-pts-quiz{display:flex;align-items:center;gap:8px;margin-top:10px;padding:10px 12px;border-radius:12px;'
      + 'border:1px solid rgba(255,209,102,.4);background:rgba(255,209,102,.08);color:inherit;'
      + 'text-decoration:none;font-size:.8rem;font-weight:800;line-height:1.5}'
      + '.jc-pts-quiz .go{margin-inline-start:auto;font-size:.74rem;opacity:.85;white-space:nowrap}';
  }

  var LABELS = {
    subscription_award: 'نقط اشتراك',
    redemption: 'استرداد',
    reversal: 'تصحيح',
    adjustment: 'تعديل',
    gift_sent: 'نقاط هدية اتبعتت',
    gift_received: 'نقاط هدية وصلتك',
    quiz_award: 'إجابة صح في مسابقة الأفلام',
    quiz_week_award: 'جايزة مسابقة الأفلام الأسبوعية'
  };

  function entryLabel(entry) {
    var base = LABELS[entry.entry_type] || 'حركة نقط';
    if (entry.entry_type === 'adjustment' && entry.details && entry.details.reason === 'store_purchase') base = 'شراء من المتجر';
    if (entry.entry_type === 'subscription_award' && entry.plan_code) {
      base += entry.plan_code === 'annual' ? ' — اشتراك سنوي' : entry.plan_code === 'monthly' ? ' — اشتراك شهري' : '';
    }
    if (entry.entry_type === 'redemption') {
      if (entry.reward_type === 'free_month') base = 'شهر مجاني';
      else if (entry.reward_type === 'cashback_10_egp') base = 'كاش باك ١٠ ج.م';
      else if (entry.reward_type === 'cashback_20_egp') base = 'كاش باك ٢٠ ج.م (قديم)';
    }
    var when = arDate(entry.created_at);
    return when ? base + ' • ' + when : base;
  }

  // A compact balance for the home page: reads as part of the page, and only
  // exists for a signed-in account.
  // The header pill: the balance is visible the moment the page opens.
  function renderTop() {
    var slots = document.querySelectorAll('[data-jc-points-top]');
    if (!slots.length) return;
    var pill = document.getElementById('jc-top-points');
    if (!state.loaded) { if (pill) pill.hidden = true; return; }
    Array.prototype.slice.call(slots).forEach(function (slot) {
      slot.textContent = arNumber(state.balance);
    });
    if (pill) pill.hidden = false;
  }

  function renderHome() {
    var strips = document.querySelectorAll('[data-jc-points-home]');
    if (!strips.length) return;
    Array.prototype.slice.call(strips).forEach(function (strip) {
      if (!state.loaded) { strip.hidden = true; return; }
      strip.hidden = false;
      strip.innerHTML = '<a class="jc-home-points" href="my-profiles.html#jc-points">'
        + '<span class="ic" aria-hidden="true">⭐</span>'
        + '<span><b>' + arNumber(state.balance) + '</b> نقطة</span>'
        + '<span class="go">مكافآتك ←</span></a>';
    });
  }

  // A one-line balance for the account box, so the number is visible without opening a page.
  function renderLine() {
    renderTop();
    renderHome();
    var line = document.querySelector('[data-jc-points-line]');
    if (!line) return;
    if (state.loading || !state.loaded) { line.innerHTML = '<span class="jc-pts-line-wait">بجيب رصيد النقط...</span>'; return; }
    if (state.error) { line.innerHTML = '<a class="jc-pts-line" href="my-profiles.html#jc-points">النقط والمكافآت</a>'; return; }
    var balance = Number(state.balance || 0);
    line.innerHTML = '<a class="jc-pts-line" href="my-profiles.html#jc-points">'
      + '<b>' + arNumber(balance) + '</b>&nbsp;نقطة'
      + '<span>اعرض مكافآتك</span></a>';
  }

  function render() {
    renderLine();
    if (!mounted) return;
    if (!mounted) return;
    var wrap = mounted.querySelector('.jc-pts-body');
    if (!wrap) return;
    if (state.loading || !state.loaded) { wrap.innerHTML = '<div class="jc-pts-empty">بجيب رصيد النقط...</div>'; return; }
    if (state.error) { wrap.innerHTML = '<div class="jc-pts-msg bad">' + esc(state.error) + '</div>'; return; }

    var balance = Number(state.balance || 0);
    var canRedeem = balance >= REWARD_COST;
    var history = state.history.slice().reverse().slice(0, 12);
    var html = ''
      + '<div class="jc-pts-bal"><b>' + arNumber(balance) + '</b><span>نقطة</span></div>'
      + '<div class="jc-pts-rewards">'
      + '  <div class="jc-pts-reward">'
      + '    <strong>شهر VIP مجاني</strong>'
      + '    <small>بيتضاف على آخر مدة عندك، مش بدل منها.</small>'
      + '    <button type="button" data-reward="free_month"' + (canRedeem ? '' : ' disabled') + '>' + arNumber(REWARD_COST) + ' نقطة</button>'
      + '  </div>'
      + '  <div class="jc-pts-reward">'
      + '    <strong>كاش باك ١٠ ج.م</strong>'
      + '    <small>بيتسجل طلب، والتحويل بيتم بعد المراجعة.</small>'
      + '    <button type="button" data-reward="cashback_10_egp"' + (canRedeem ? '' : ' disabled') + '>' + arNumber(REWARD_COST) + ' نقطة</button>'
      + '  </div>'
      + '</div>'
      + (canRedeem ? '' : '<div class="jc-pts-empty">محتاج ' + arNumber(REWARD_COST) + ' نقطة عشان تستبدل. كل اشتراك بيضيف نقط.</div>')
      + '<a class="jc-pts-quiz" href="quiz.html"><span aria-hidden="true">🏆</span><span>مسابقة الأفلام — سؤال كل يوم ونقط على كل إجابة صح</span><span class="go">العب ←</span></a>'
      + (history.length
        ? '<div class="jc-pts-hist">' + history.map(function (entry) {
            var delta = Number(entry.points_delta || 0);
            var sign = delta > 0 ? '+' : '';
            return '<div class="jc-pts-entry"><span class="what">' + esc(entryLabel(entry)) + '</span>'
              + '<span class="delta ' + (delta >= 0 ? 'plus' : 'minus') + '">' + sign + arNumber(delta) + '</span></div>';
          }).join('') + '</div>'
        : '<div class="jc-pts-empty">مفيش حركات نقط لحد الآن.</div>')
      + '<div class="jc-pts-msg" role="status" aria-live="polite"></div>';
    wrap.innerHTML = html;

    Array.prototype.slice.call(wrap.querySelectorAll('[data-reward]')).forEach(function (button) {
      button.addEventListener('click', function () { redeem(button.getAttribute('data-reward'), button); });
    });
  }

  function say(text, kind) {
    if (!mounted) return;
    var el = mounted.querySelector('.jc-pts-msg');
    if (!el) return;
    el.textContent = text || '';
    el.className = 'jc-pts-msg' + (kind ? ' ' + kind : '');
  }

  function redeem(reward, button) {
    if (!pendingKey) pendingKey = uuid();
    var session = storedSession();
    var tokenPromise = session
      ? Promise.resolve(session)
      : (function () {
          var c = client();
          if (!c) return Promise.resolve(null);
          return c.auth.getSession().then(function (res) { return res && res.data && res.data.session; });
        })();
    if (button) button.disabled = true;
    say('لحظة...');
    tokenPromise.then(function (active) {
      if (!active || !active.access_token) throw new Error('sign_in_required');
      return fetch(SUPABASE_URL + '/rest/v1/rpc/jc_redeem_points', {
        method: 'POST',
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: 'Bearer ' + active.access_token,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ p_reward: reward, p_idempotency_key: pendingKey })
      }).then(function (response) { return response.json(); });
    }).then(function (data) {
      if (button) button.disabled = false;
      data = data || {};
      if (data.ok !== true) {
        var code = String(data.error || '');
        var messages = {
          sign_in_required: 'سجّل الدخول الأول.',
          insufficient_points: 'النقط مش كفاية.',
          already_permanent_vip: 'عندك VIP دائم بالفعل، مش محتاج شهر مجاني.',
          vip_record_not_found: 'مفيش سجل VIP على الحساب ده. تواصل مع الدعم.',
          invalid_reward: 'الاختيار مش متاح.',
          idempotency_key_required: 'جرّب تاني.',
          redemption_failed: 'مش عارف أنفذ الطلب دلوقتي. جرّب تاني.'
        };
        say(messages[code] || 'مش عارف أنفذ الطلب دلوقتي.', 'bad');
        return;
      }
      pendingKey = '';
      say(reward === 'free_month'
        ? 'تم. الشهر اتضاف على حسابك، والـ VIP شغال.'
        : 'تم. طلب الكاش باك اتسجل، والتحويل بيتم بعد المراجعة.', 'good');
      state.loaded = false;
      load();
    }).catch(function (error) {
      if (button) button.disabled = false;
      var text = (error && error.message) || 'خطأ';
      say(text === 'sign_in_required' ? 'سجّل الدخول الأول.' : ('مش عارف أنفذ الطلب: ' + text), 'bad');
    });
  }

  var loadTries = 0;

  function load() {
    var line = document.querySelector('[data-jc-points-line]');
    if (!mounted && !line) return;
    var session = storedSession();
    if (!session) {
      if (loadTries < 15) {
        loadTries += 1;
        setTimeout(load, 400);
        return;
      }
      if (mounted) mounted.hidden = true;
      if (line) line.hidden = true;
      Array.prototype.slice.call(document.querySelectorAll('[data-jc-points-home]')).forEach(function (strip) { strip.hidden = true; });
      var topPill = document.getElementById('jc-top-points');
      if (topPill) topPill.hidden = true;
      return;
    }
    loadTries = 0;
    if (line) line.hidden = false;
    if (mounted) mounted.hidden = false;
    if (!state.loaded) { state.loading = true; render(); }
    fetch(SUPABASE_URL + '/rest/v1/jc_points_overview?select=balance,history', {
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: 'Bearer ' + session.access_token }
    }).then(function (response) {
      if (!response.ok) throw new Error('HTTP ' + response.status);
      return response.json();
    }).then(function (rows) {
      var row = Array.isArray(rows) ? rows[0] : rows;
      row = row || {};
      state.balance = Number(row.balance || 0);
      state.history = Array.isArray(row.history) ? row.history : [];
      state.loading = false;
      state.loaded = true;
      state.error = '';
      render();
    }).catch(function (error) {
      state.loading = false;
      state.loaded = true;
      state.error = 'مش عارف أقرأ رصيد النقط: ' + ((error && error.message) || 'خطأ');
      render();
    });
  }

  var styleInjected = false;

  // The home strip and the account-box line need these styles too, and neither of
  // them mounts the full card, so the stylesheet goes in on its own.
  function ensureStyle() {
    if (styleInjected) return;
    styleInjected = true;
    var style = document.createElement('style');
    style.textContent = css();
    (document.head || document.documentElement).appendChild(style);
  }

  function mount() {
    if (mounted) return;
    // The full card goes only where a page asks for it; the account box gets the one-line balance.
    var host = document.querySelector('[data-jc-points]');
    if (!host) return;

    ensureStyle();

    var card = document.createElement('section');
    card.className = 'jc-pts';
    card.innerHTML = '<div class="jc-pts-head"><div class="jc-pts-title">🎁 نقطك ومكافآتك</div></div>'
      + '<div class="jc-pts-body"><div class="jc-pts-empty">بجيب رصيد النقط...</div></div>';
    host.appendChild(card);
    mounted = host;
    load();
  }

  function boot() {
    ensureStyle();
    mount();
    renderLine();
    load();
    if (!mounted) {
      // The account box can appear later (the overlay is built by the page), so retry briefly.
      var tries = 0;
      var timer = setInterval(function () {
        tries += 1;
        mount();
        if (mounted || tries > 20) clearInterval(timer);
      }, 500);
    }
  }

  window.JCPoints = { reload: load, state: function () { return state; } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
