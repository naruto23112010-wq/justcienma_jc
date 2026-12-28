/* JustCinema subscription requests (Vodafone Cash).
 *
 * The visitor picks a plan, pays the fixed amount to the Vodafone number shown
 * on the page, then records the transfer: the number they paid from and the
 * transaction reference. One pending request per account, so an account that
 * already asked sees its request instead of a second form.
 *
 * Amounts and points are fixed in the database; this file only displays them.
 * Approving happens in the admin panel and is what activates VIP and awards
 * the points, in one transaction.
 */
(function () {
  'use strict';

  var SUPABASE_URL = 'https://mgdsdwtqidkfpugjigrg.supabase.co';
  var SUPABASE_ANON_KEY = 'sb_publishable_sP2q331LHd8CnrcFUetGLw_UTJ6imK0';
  var VODAFONE_NUMBER = '01017898364';
  var PLANS = {
    monthly: { label: 'شهري', price: 20, points: 10, note: 'شهر واحد' },
    annual: { label: 'سنوي', price: 240, points: 50, note: '١٢ شهر' }
  };

  var clientRef = null;
  var plan = 'monthly';
  var busy = false;

  function client() {
    if (clientRef) return clientRef;
    if (window.__jcSupabaseClient && typeof window.__jcSupabaseClient.rpc === 'function') clientRef = window.__jcSupabaseClient;
    else if (window.supabaseClient && typeof window.supabaseClient.rpc === 'function') clientRef = window.supabaseClient;
    else if (window.supabase && typeof window.supabase.createClient === 'function') clientRef = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    return clientRef;
  }

  function $(id) { return document.getElementById(id); }
  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function ar(n) { try { return Number(n || 0).toLocaleString('ar-EG'); } catch (e) { return String(n || 0); } }

  function say(text, kind) {
    var el = $('sub-msg');
    if (!el) return;
    el.textContent = text || '';
    el.className = 'sub-msg' + (kind ? ' ' + kind : '');
  }

  function drawPlans() {
    var host = $('sub-plans');
    if (!host) return;
    host.innerHTML = '';
    Object.keys(PLANS).forEach(function (code) {
      var p = PLANS[code];
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'sub-plan';
      b.setAttribute('data-plan', code);
      b.setAttribute('aria-pressed', code === plan ? 'true' : 'false');
      b.innerHTML = '<strong>' + p.label + '</strong>'
        + '<span class="price">' + ar(p.price) + ' ج.م</span>'
        + '<small>' + p.note + ' • ' + ar(p.points) + ' نقطة</small>';
      b.addEventListener('click', function () {
        plan = code;
        Array.prototype.slice.call(host.querySelectorAll('[data-plan]')).forEach(function (other) {
          other.setAttribute('aria-pressed', other.getAttribute('data-plan') === plan ? 'true' : 'false');
        });
        var amount = $('sub-amount');
        if (amount) amount.textContent = ar(PLANS[plan].price) + ' ج.م';
      });
      host.appendChild(b);
    });
    var amount = $('sub-amount');
    if (amount) amount.textContent = ar(PLANS[plan].price) + ' ج.م';
    var number = $('sub-vodafone');
    if (number) number.textContent = VODAFONE_NUMBER;
  }

  function showPending(request) {
    var pending = $('sub-pending');
    var form = $('sub-form');
    if (!pending || !form) return;
    if (!request) {
      pending.hidden = true;
      form.hidden = false;
      return;
    }
    pending.hidden = false;
    form.hidden = true;
    var label = (PLANS[request.plan] && PLANS[request.plan].label) || request.plan || 'اشتراك';
    var when = request.requested_at ? new Date(request.requested_at).toLocaleString('ar-EG', { dateStyle: 'short', timeStyle: 'short' }) : '';
    pending.innerHTML = ''
      + '<div class="sub-pending-title">طلبك مستني المراجعة</div>'
      + '<div class="sub-pending-row"><span>الخطة</span><b>' + esc(label) + '</b></div>'
      + '<div class="sub-pending-row"><span>المبلغ</span><b>' + ar(request.amount_egp) + ' ج.م</b></div>'
      + '<div class="sub-pending-row"><span>الرقم اللي حوّلت منه</span><b dir="ltr">' + esc(request.sender_number || '—') + '</b></div>'
      + '<div class="sub-pending-row"><span>رقم العملية</span><b dir="ltr">' + esc(request.reference || '—') + '</b></div>'
      + (when ? '<div class="sub-pending-when">اتطلب في ' + esc(when) + '</div>' : '')
      + '<div class="sub-pending-note">بمجرد ما نراجع التحويل، الـ VIP بيتفعل والنقط بتتضاف على حسابك تلقائيًا.</div>';
  }

  function loadPending(c) {
    return c.auth.getSession().then(function (res) {
      var session = res && res.data && res.data.session;
      // Signed out: the plans and the number stay visible. Sign-in is only
      // needed at the moment the request is sent.
      if (!session) {
        var pendingOut = $('sub-pending');
        if (pendingOut) pendingOut.hidden = true;
        var formOut = $('sub-form');
        if (formOut) formOut.hidden = false;
        return;
      }
      var gate = $('sub-gate');
      if (gate) gate.hidden = true;
      return c.from('subscription_requests')
        .select('id, plan, amount_egp, sender_number, reference, status, requested_at')
        .eq('user_id', session.user.id)
        .eq('status', 'pending')
        .order('requested_at', { ascending: false })
        .limit(1)
        .then(function (out) {
          if (out.error) throw out.error;
          var row = Array.isArray(out.data) ? out.data[0] : out.data;
          showPending(row || null);
        });
    });
  }

  function submit(button) {
    var c = client();
    if (!c || busy) return;
    c.auth.getSession().then(function (res) {
      if (res && res.data && res.data.session) { doSubmit(button); return; }
      var gate = $('sub-gate');
      if (gate) gate.hidden = false;
      say('سجّل الدخول الأول عشان الطلب يتسجل على حسابك، وبعدها ابعت نفس البيانات.', 'bad');
    }).catch(function () { doSubmit(button); });
  }

  function doSubmit(button) {
    var c = client();
    if (!c || busy) return;
    var raw = ($('sub-sender') && $('sub-sender').value || '').replace(/[^0-9]/g, '');
    // A pasted international number becomes the local wallet number the server expects.
    if (raw.length === 12 && raw.indexOf('20') === 0) raw = '0' + raw.slice(2);
    var sender = raw;
    var reference = ($('sub-reference') && $('sub-reference').value || '').trim();
    if (!/^01\d{9}$/.test(sender)) { say('اكتب رقم فودافون صحيح (١١ رقم يبدأ بـ 01).', 'bad'); return; }
    if (reference.length < 4) { say('اكتب رقم عملية التحويل كما ظهر في رسالة فودافون.', 'bad'); return; }
    busy = true;
    if (button) button.disabled = true;
    say('بنسجل الطلب...');
    c.rpc('jc_create_subscription_request', {
      p_plan: plan,
      p_amount_egp: PLANS[plan].price,
      p_sender_number: sender,
      p_reference: reference
    }).then(function (res) {
      if (res.error) throw res.error;
      var data = res.data || {};
      if (data.ok === false) {
        var code = String(data.error || '');
        var messages = {
          sign_in_required: 'سجّل الدخول الأول.',
          pending_request_exists: 'عندك طلب مستني المراجعة بالفعل، وهنراجعه في أقرب وقت.',
          invalid_plan: 'اختار الخطة تاني.',
          amount_mismatch: 'المبلغ مش مطابق للخطة. حدّث الصفحة وجرب تاني.',
          invalid_sender_number: 'رقم المحفظة مش صحيح.',
          invalid_transaction_reference: 'رقم عملية التحويل مش صحيح.',
          account_not_found: 'الحساب مش موجود. سجّل الدخول من جديد.'
        };
        say(messages[code] || 'مش عارف أسجل الطلب دلوقتي.', 'bad');
        if (code === 'pending_request_exists') loadPending(c);
        return;
      }
      say('تم. طلبك اتسجل ومستني المراجعة.', 'good');
      return loadPending(c);
    }).catch(function (error) {
      say('مش عارف أسجل الطلب: ' + ((error && error.message) || 'خطأ'), 'bad');
    }).then(function () {
      busy = false;
      if (button) button.disabled = false;
    });
  }

  function boot() {
    var c = client();
    drawPlans();
    var formEl = $('sub-form-el');
    if (formEl) formEl.addEventListener('submit', function (event) {
      event.preventDefault();
      submit($('sub-send'));
    });
    var send = $('sub-send');
    if (send) send.addEventListener('click', function () { submit(send); });
    var copy = $('sub-copy');
    if (copy) copy.addEventListener('click', function () {
      try {
        navigator.clipboard.writeText(VODAFONE_NUMBER);
        copy.textContent = 'اتنسخ';
        setTimeout(function () { copy.textContent = 'انسخ'; }, 2000);
      } catch (error) { /* the number is on screen anyway */ }
    });
    if (!c) { say('مش عارف أوصل للسيرفر دلوقتي. حدّث الصفحة.', 'bad'); return; }
    loadPending(c).catch(function (error) {
      say('مش عارف أقرأ طلباتك: ' + ((error && error.message) || 'خطأ'), 'bad');
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
