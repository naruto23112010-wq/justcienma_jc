/* JustCinema points card.
 *
 * Shows the signed-in account its points balance, how the balance was built,
 * and the two rewards it can spend 30 points on: one free month of VIP, or
 * 20 EGP cash back. Nothing renders for a visitor who is not signed in.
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
  var REWARD_COST = 30;

  var clientRef = null;
  var mounted = null;
  var state = { loading: false, balance: 0, history: [], error: '' };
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
      + '.jc-pts-msg.bad{color:#ff9a9a}'
      + '.jc-pts-msg.good{color:#5fd38d}';
  }

  var LABELS = {
    subscription_award: 'نقط اشتراك',
    redemption: 'استرداد',
    reversal: 'تصحيح',
    adjustment: 'تعديل'
  };

  function entryLabel(entry) {
    var base = LABELS[entry.entry_type] || 'حركة نقط';
    if (entry.entry_type === 'subscription_award' && entry.plan_code) {
      base += entry.plan_code === 'annual' ? ' — اشتراك سنوي' : entry.plan_code === 'monthly' ? ' — اشتراك شهري' : '';
    }
    if (entry.entry_type === 'redemption') {
      if (entry.reward_type === 'free_month') base = 'شهر مجاني';
      else if (entry.reward_type === 'cashback_20_egp') base = 'كاش باك ٢٠ ج.م';
    }
    var when = arDate(entry.created_at);
    return when ? base + ' • ' + when : base;
  }

  function render() {
    if (!mounted) return;
    var wrap = mounted.querySelector('.jc-pts-body');
    if (!wrap) return;
    if (state.loading) { wrap.innerHTML = '<div class="jc-pts-empty">بجيب رصيد النقط...</div>'; return; }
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
      + '    <strong>كاش باك ٢٠ ج.م</strong>'
      + '    <small>بيتسجل طلب، والتحويل بيتم بعد المراجعة.</small>'
      + '    <button type="button" data-reward="cashback_20_egp"' + (canRedeem ? '' : ' disabled') + '>' + arNumber(REWARD_COST) + ' نقطة</button>'
      + '  </div>'
      + '</div>'
      + (canRedeem ? '' : '<div class="jc-pts-empty">محتاج ' + arNumber(REWARD_COST) + ' نقطة عشان تستبدل. كل اشتراك بيضيف نقط.</div>')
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
    var c = client();
    if (!c) { say('مش عارف أوصل للسيرفر دلوقتي.', 'bad'); return; }
    if (!pendingKey) pendingKey = uuid();
    if (button) button.disabled = true;
    say('لحظة...');
    c.rpc('jc_redeem_points', { p_reward: reward, p_idempotency_key: pendingKey }).then(function (res) {
      if (button) button.disabled = false;
      if (res.error) throw res.error;
      var data = res.data || {};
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
      load();
    }).catch(function (error) {
      if (button) button.disabled = false;
      say('مش عارف أنفذ الطلب: ' + ((error && error.message) || 'خطأ'), 'bad');
    });
  }

  function load() {
    var c = client();
    if (!mounted || !c) return;
    c.auth.getSession().then(function (res) {
      var session = res && res.data && res.data.session;
      if (!session) { mounted.hidden = true; return; }
      mounted.hidden = false;
      state.loading = true;
      render();
      return c.from('jc_points_overview').select('balance, history').maybeSingle().then(function (out) {
        if (out.error) throw out.error;
        var row = out.data || {};
        state.balance = Number(row.balance || 0);
        state.history = Array.isArray(row.history) ? row.history : [];
        state.loading = false;
        state.error = '';
        render();
      }).catch(function (error) {
        state.loading = false;
        state.error = 'مش عارف أقرأ رصيد النقط: ' + ((error && error.message) || 'خطأ');
        render();
      });
    }).catch(function () {
      mounted.hidden = true;
    });
  }

  function mount() {
    if (mounted) return;
    var target = document.querySelector('[data-jc-points]');
    var host = null;
    if (target) {
      host = target;
    } else {
      var accountArea = document.getElementById('auth-account-area');
      if (accountArea) {
        host = document.createElement('div');
        host.setAttribute('data-jc-points', '');
        var logout = document.getElementById('auth-logout');
        if (logout && logout.parentNode === accountArea) accountArea.insertBefore(host, logout);
        else accountArea.appendChild(host);
      }
    }
    if (!host) return;

    var style = document.createElement('style');
    style.textContent = css();
    (document.head || document.documentElement).appendChild(style);

    var card = document.createElement('section');
    card.className = 'jc-pts';
    card.innerHTML = '<div class="jc-pts-head"><div class="jc-pts-title">🎁 نقطك ومكافآتك</div></div>'
      + '<div class="jc-pts-body"><div class="jc-pts-empty">بجيب رصيد النقط...</div></div>';
    host.appendChild(card);
    mounted = host;
    load();
  }

  function boot() {
    mount();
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

  window.JCPoints = { reload: load };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
