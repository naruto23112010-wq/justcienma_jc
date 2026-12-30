/* JustCinema VIP admin panel.
 *
 * Adds a VIP box to the admin page: the names that are VIP right now, a search
 * over the accounts registered with the site, and a remove button on each name.
 *
 * Granting starts from the account: the admin picks the account by its email
 * (searching by email or by name), then sets how that VIP appears: a name of
 * his own (pre-filled with the account's Google name, editable) and an emoji
 * from a small grid. The account's own name is kept on the row so the VIP badge
 * still finds that person's profile, but nothing on the site shows it: the
 * ticker and the badge read the custom name and emoji. Revoking clears both.
 *
 * There is no code: the admin page is already owner-only, and the writes go
 * through the admin-communications edge function, which refuses every action
 * to anyone who is not the owner. The page never writes to vip_names itself.
 */
(function () {
  'use strict';

  var SUPABASE_URL = 'https://mgdsdwtqidkfpugjigrg.supabase.co';
  var SUPABASE_ANON_KEY = 'sb_publishable_sP2q331LHd8CnrcFUetGLw_UTJ6imK0';
  var MAX_RESULTS = 20;

  // A small, fixed grid: a tap each, no keyboard, and they all render the same
  // way in the ticker and the badge.
  var EMOJIS = ['⭐', '👑', '🔥', '😎', '🎬', '🍿', '💎', '🌙',
                '🦅', '🎯', '🚀', '💜', '🐉', '🎧', '🏆', '✨'];

  var ERR = {
    empty_name: 'اكتب الاسم الأول.',
    not_found: 'الاسم ده مش موجود في القائمة.',
    user_required: 'اختار حساب من القائمة.',
    plan_required: 'اختار نوع الاشتراك.',
    idempotency_key_required: 'جرّب تاني.',
    display_name_required: 'اكتب الاسم اللي هيظهر في الموقع.',
    account_not_found: 'الحساب ده مش موجود.',
    account_mismatch: 'البريد مش مطابق للحساب. اختار الحساب من القائمة تاني.',
    vip_grant_failed: 'تعذر منح الـ VIP. جرّب تاني.',
    confirm_after_manual_payment: 'لازم تأكد إنك حوّلت المبلغ الأول.',
    payout_not_pending: 'الطلب ده مش مستني تحويل.',
    redemption_not_found: 'الطلب مش موجود.',
    invalid_points: 'عدد النقط مش صحيح.',
    invalid_months: 'عدد الشهور مش صحيح.',
    invalid_days: 'المدة لازم تكون من ١ إلى ٣٦٥٠ يوم.',
    invalid_duration: 'حدد مدة للاشتراك.',
    reason_required: 'اكتب سبب المنح.',
    vip_record_not_found: 'مفيش سجل VIP على الحساب ده. امنحه VIP الأول.'
  };

  var client = null;
  function sb() {
    if (client) return client;
    if (window.supabaseClient && window.supabaseClient.rpc) { client = window.supabaseClient; return client; }
    if (window.supabase && window.supabase.createClient) {
      client = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
      return client;
    }
    return null;
  }

  // Accounts and VIP changes all go through the admin edge function, which
  // needs the owner session the page already holds.
  function callAdmin(payload) {
    var c = sb();
    if (!c || !c.functions) return Promise.reject(new Error('مش عارف أوصل لـ Supabase.'));
    return c.functions.invoke('admin-communications', { body: payload }).then(function (res) {
      if (res.error) {
        var text = (res.error.message || '').trim();
        throw new Error(text || 'تعذر تنفيذ الطلب.');
      }
      if (res.data && res.data.error) throw new Error(res.data.error);
      return res.data;
    });
  }

  function css() {
    return ''
      + '.jc-vipadm{margin:22px auto;max-width:760px;background:var(--card,#151515);color:var(--text,#eee);'
      + 'border:1px solid var(--border,#2a2a2a);border-radius:16px;padding:16px}'
      + '.jc-vipadm h2{margin:0 0 4px;font-size:1rem}'
      + '.jc-vipadm p.hint{margin:0 0 12px;font-size:.76rem;opacity:.7;line-height:1.5}'
      + '.jc-vipadm-row{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px}'
      + '.jc-vipadm input{flex:1 1 150px;min-width:0;padding:9px 11px;border-radius:10px;'
      + 'border:1px solid var(--border,#2a2a2a);background:var(--surface,#1d1d1d);color:inherit;font:inherit;font-size:.85rem}'
      + '.jc-vipadm button{padding:9px 14px;border-radius:10px;border:1px solid var(--border,#2a2a2a);'
      + 'background:var(--accent,#2a6df4);color:#fff;font-weight:800;font-size:.82rem;cursor:pointer}'
      + '.jc-vipadm button:disabled{opacity:.55;cursor:default}'
      + '.jc-vipadm-search{margin:4px 0 6px}'
      + '.jc-vipadm-search input{width:100%}'
      + '.jc-vipadm-results{display:grid;gap:6px;max-height:240px;overflow-y:auto;overscroll-behavior:contain}'
      + '.jc-vipadm-result{display:flex;flex-direction:column;align-items:flex-start;gap:2px;width:100%;'
      + 'text-align:start;background:var(--surface,#1d1d1d)!important;color:inherit!important;'
      + 'border:1px solid var(--border,#2a2a2a)!important;padding:8px 11px;border-radius:10px;font-weight:600;font-size:.82rem}'
      + '.jc-vipadm-result:hover{border-color:var(--accent,#2a6df4)!important}'
      + '.jc-vipadm-result b{font-size:.85rem;word-break:break-all}'
      + '.jc-vipadm-result span{font-size:.76rem;opacity:.75}'
      + '.jc-vipadm-picked{margin:12px 0 4px;padding:10px 12px;border-radius:12px;'
      + 'border:1px solid var(--accent,#2a6df4);background:rgba(42,109,244,.08)}'
      + '.jc-vipadm-picked-who{font-size:.82rem;font-weight:700;margin-bottom:8px;word-break:break-all}'
      + '.jc-vipadm-noname{font-size:.76rem;opacity:.75;margin:-4px 0 8px;line-height:1.5}'
      + '.jc-vipadm-label{display:block;font-size:.74rem;font-weight:700;opacity:.8;margin:10px 0 6px}'
      + '.jc-vipadm-emojis{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px}'
      + '@media (min-width:420px){.jc-vipadm-emojis{grid-template-columns:repeat(9,minmax(0,1fr))}}'
      + '.jc-vipadm .jc-vipadm-emoji{display:flex;align-items:center;justify-content:center;min-height:38px;'
      + 'min-width:0;padding:0;box-sizing:border-box;'
      + 'border-radius:10px;border:1px solid var(--border,#2a2a2a)!important;background:var(--surface,#1d1d1d)!important;'
      + 'color:inherit!important;font-size:1.05rem;line-height:1;cursor:pointer}'
      + '.jc-vipadm-emoji[aria-pressed="true"]{border-color:var(--accent,#2a6df4)!important;'
      + 'box-shadow:0 0 0 1px var(--accent,#2a6df4) inset}'
      + '.jc-vipadm-emoji.jc-vipadm-emoji-none{font-size:.72rem;font-weight:800}'
      + '.jc-vipadm-preview{display:flex;align-items:center;gap:8px;margin-top:10px;padding:8px 11px;border-radius:10px;'
      + 'background:rgba(255,255,255,.04);font-size:.85rem;font-weight:800}'
      + '.jc-vipadm-preview .jc-vipadm-preview-badge{padding:1px 7px;border-radius:999px;'
      + 'background:var(--accent,#2a6df4);color:#fff;font-size:.68rem;font-weight:800}'
      + '.jc-vipadm-count{font-size:.74rem;opacity:.6;margin:6px 0 0}'
      + '.jc-vipadm-list{display:flex;flex-wrap:wrap;gap:8px;margin-top:6px}'
      + '.jc-vipadm-ticker{display:grid;gap:7px;margin-top:8px}'
      + '.jc-vipadm-trow{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 11px;'
      + 'border:1px solid var(--border);border-radius:11px;background:rgba(255,255,255,.03)}'
      + '.jc-vipadm-trow span{font-weight:800;font-size:.86rem;color:var(--text)}'
      + '.jc-vipadm-trow.is-off span{opacity:.5}'
      + '.jc-vipadm-tacc{display:block;margin-top:2px;font-size:.68rem;font-weight:600;color:var(--muted)}'
      + '.jc-vipadm-switch{position:relative;flex:0 0 auto;box-sizing:border-box;width:46px!important;min-width:46px!important;'
      + 'max-width:46px!important;height:26px!important;min-height:26px!important;max-height:26px!important;padding:0!important;border-radius:999px;border:1px solid var(--border);'
      + 'background:rgba(255,255,255,.08);cursor:pointer;transition:background .18s,border-color .18s}'
      + '.jc-vipadm-switch::after{content:"";position:absolute;top:2px;inset-inline-start:2px;width:20px;height:20px;border-radius:50%;'
      + 'background:#fff;transition:transform .18s}'
      + '.jc-vipadm-switch[aria-checked="true"]{background:linear-gradient(135deg,#ffd166,#e0a92e);border-color:#ffd166}'
      + '.jc-vipadm-switch[aria-checked="true"]::after{transform:translateX(-20px)}'
      + '[dir="rtl"] .jc-vipadm-switch[aria-checked="true"]::after{transform:translateX(-20px)}'
      + '.jc-vipadm-chip{display:inline-flex;align-items:center;gap:6px;padding:5px 8px 5px 11px;border-radius:999px;'
      + 'background:var(--surface,#1d1d1d);border:1px solid var(--border,#2a2a2a);font-size:.8rem;font-weight:700}'
      + '.jc-vipadm-chip button{padding:0 7px;border-radius:999px;background:transparent;color:#ff6b6b;'
      + 'border:0;font-size:.95rem;line-height:1.1;cursor:pointer}'
      + '.jc-vipadm-msg{font-size:.78rem;margin-top:10px;min-height:1em}'
      + '.jc-vipadm-msg.bad{color:#ff7b7b}'
      + '.jc-vipadm-msg.good{color:#5fd38d}'
      + '.jc-vipadm-plans{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin:2px 0 12px}'
      + '.jc-vipadm .jc-vipadm-plan{display:flex;flex-direction:column;align-items:flex-start;gap:2px;min-width:0;'
      + 'text-align:start;padding:9px 11px;border-radius:10px;background:var(--surface,#1d1d1d)!important;'
      + 'border:1px solid var(--border,#2a2a2a)!important;color:inherit!important;font-weight:700;font-size:.8rem;cursor:pointer}'
      + '.jc-vipadm .jc-vipadm-plan small{font-size:.72rem;opacity:.7;font-weight:600}'
      + '.jc-vipadm .jc-vipadm-plan[aria-pressed="true"]{border-color:var(--accent,#2a6df4)!important;'
      + 'box-shadow:0 0 0 1px var(--accent,#2a6df4) inset}'
      + '.jc-vipadm-pay{margin-top:18px;padding-top:14px;border-top:1px solid var(--border,#2a2a2a)}'
      + '.jc-vipadm-pay h3{margin:0 0 4px;font-size:.9rem}'
      + '.jc-vipadm-pay-list{display:grid;gap:8px;margin-top:8px}'
      + '.jc-vipadm-pay-row{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:10px 12px;border-radius:12px;'
      + 'background:var(--surface,#1d1d1d);border:1px solid var(--border,#2a2a2a)}'
      + '.jc-vipadm-pay-row .who{flex:1 1 160px;min-width:0;font-size:.82rem;font-weight:700;word-break:break-all}'
      + '.jc-vipadm-pay-row .when{font-size:.74rem;opacity:.7;width:100%}'
      + '.jc-vipadm-pay-row .amount{font-size:.9rem;font-weight:900;color:#ffd166;white-space:nowrap}'
      + '.jc-vipadm-pay-row input{flex:1 1 140px;min-width:0;padding:7px 9px;border-radius:9px;'
      + 'border:1px solid var(--border,#2a2a2a);background:var(--card,#151515);color:inherit;font:inherit;font-size:.78rem}'
      + '.jc-vipadm-pay-empty{font-size:.78rem;opacity:.7}';
  }

  var accounts = null;
  var accountsError = '';
  var selectedAccount = null;
  var selectedEmoji = '';
  var selectedPlan = 'monthly';
  // One key per grant attempt: a failed attempt keeps its key so a retry cannot award twice.
  var grantKey = '';

  var PLANS = [
    { code: 'monthly', label: 'شهري', price: 20, points: 10, days: 30, note: '٢٠ ج.م — ١٠ نقط' },
    { code: 'q3', label: '٣ شهور', price: 55, points: 25, days: 90, note: '٥٥ ج.م — ٢٥ نقطة' },
    { code: 'h6', label: '٦ شهور', price: 110, points: 45, days: 180, note: '١١٠ ج.م — ٤٥ نقطة' },
    { code: 'm10', label: '١٠ شهور', price: 175, points: 50, days: 300, note: '١٧٥ ج.م — ٥٠ نقطة' },
    { code: 'free', label: 'مجاني', price: 0, points: 0, days: 30, note: 'بدون دفع وبدون نقط' }
  ];
  var giftAccount = null;

  function newKey() {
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

  function panel() {
    var wrap = document.createElement('section');
    wrap.className = 'jc-vipadm';
    wrap.id = 'jc-vipadm';
    wrap.innerHTML = ''
      + '<h2>⭐ إدارة الـ VIP</h2>'
      + '<p class="hint">اختار الحساب المسجل بالبريد، وبعدها حدد الاسم اللي هيظهر في الموقع والإيموجي اللي جنبه — '
      + 'مش شرط يكون اسمه في Google. الإضافة والشيل بيتنفذوا بحساب الأونر، والصفحة مش بتكتب في الجدول مباشرة.</p>'
      + '<div class="jc-vipadm-search">'
      + '  <input id="jc-vipadm-search" type="search" autocomplete="off" placeholder="ابحث بالبريد أو باسم الحساب...">'
      + '</div>'
      + '<div class="jc-vipadm-results" id="jc-vipadm-results" role="listbox" aria-label="نتائج البحث عن حساب"></div>'
      + '<div class="jc-vipadm-count" id="jc-vipadm-count"></div>'
      + '<div class="jc-vipadm-picked" id="jc-vipadm-picked" hidden>'
      + '  <div class="jc-vipadm-picked-who" id="jc-vipadm-picked-who"></div>'
      + '  <div class="jc-vipadm-noname" id="jc-vipadm-noname" hidden>الحساب ده مش مسجل باسم من Google. اكتب الاسم اللي تحب يظهر بيه.</div>'
      + '  <label class="jc-vipadm-label" for="jc-vipadm-name">الاسم اللي هيظهر في الموقع</label>'
      + '  <div class="jc-vipadm-row">'
      + '    <input id="jc-vipadm-name" type="text" autocomplete="off" placeholder="اكتب الاسم اللي تحب يظهر بيه">'
      + '  </div>'
      + '  <div class="jc-vipadm-label" id="jc-vipadm-emoji-label">الإيموجي جنب الاسم</div>'
      + '  <div class="jc-vipadm-emojis" id="jc-vipadm-emojis" role="group" aria-labelledby="jc-vipadm-emoji-label"></div>'
      + '  <div class="jc-vipadm-preview" id="jc-vipadm-preview" hidden></div>'
      + '  <div class="jc-vipadm-label" id="jc-vipadm-plan-label">نوع الاشتراك</div>'
      + '  <div class="jc-vipadm-plans" id="jc-vipadm-plans" role="group" aria-labelledby="jc-vipadm-plan-label"></div>'
      + '  <label class="jc-vipadm-label" for="jc-vipadm-days">المدة بالأيام</label>'
      + '  <div class="jc-vipadm-row">'
      + '    <input id="jc-vipadm-days" type="number" min="1" max="3650" step="1" value="30" inputmode="numeric" aria-label="المدة بالأيام">'
      + '  </div>'
      + '  <div class="jc-vipadm-row">'
      + '    <button type="button" id="jc-vipadm-add">منح VIP</button>'
      + '  </div>'
      + '</div>'
      + '<div class="jc-vipadm-list" id="jc-vipadm-list"></div>'
      + '<h3>📜 شريط الأسماء المتحرك</h3>'
      + '<p class="hint">اختار مين يظهر في الشريط اللي بيلف تحت التوب بار. اللي مش مختار مش هيظهر خالص، ولو مفيش ولا اسم مختار الشريط بيختفي.</p>'
      + '<div class="jc-vipadm-row">'
      + '  <button type="button" id="jc-ticker-all">الكل</button>'
      + '  <button type="button" id="jc-ticker-none">مفيش</button>'
      + '</div>'
      + '<div class="jc-vipadm-ticker" id="jc-ticker-list"></div>'
      + '<div class="jc-vipadm-msg" id="jc-vipadm-msg"></div>'
      + '<div class="jc-vipadm-pay">'
      + '  <h3>🎁 منح نقط لحساب</h3>'
      + '  <p class="hint">نقط هدية للمسابقات. بتظهر في سجل الحساب كهدية، ولو غلطت في المبلغ تقدر تلغيها من سجل الحركات.</p>'
      + '  <div class="jc-vipadm-row">'
      + '    <input id="jc-vipadm-gift-search" type="search" autocomplete="off" placeholder="ابحث بالبريد أو الاسم...">'
      + '  </div>'
      + '  <div class="jc-vipadm-results" id="jc-vipadm-gift-results" role="listbox" aria-label="نتائج البحث عن حساب للنقط"></div>'
      + '  <div class="jc-vipadm-picked" id="jc-vipadm-gift-picked" hidden>'
      + '    <div class="jc-vipadm-picked-who" id="jc-vipadm-gift-who"></div>'
      + '    <div class="jc-vipadm-row">'
      + '      <input id="jc-vipadm-gift-points" type="number" min="1" max="10000" step="1" inputmode="numeric" placeholder="عدد النقط">'
      + '      <input id="jc-vipadm-gift-reason" type="text" maxlength="300" placeholder="السبب (مسابقة، تعويض...)">'
      + '    </div>'
      + '    <div class="jc-vipadm-row">'
      + '      <button type="button" id="jc-vipadm-gift-send">امنح النقط</button>'
      + '    </div>'
      + '  </div>'
      + '  <div class="jc-vipadm-msg" id="jc-vipadm-gift-msg"></div>'
      + '</div>'
      + '<div class="jc-vipadm-pay">'
      + '  <h3>📲 طلبات اشتراك فودافون كاش</h3>'
      + '  <p class="hint">كل طلب فيه الخطة والمبلغ والرقم اللي حوّل منه ورقم العملية. الموافقة بتفعّل الـ VIP وتضيف النقط في عملية واحدة.</p>'
      + '  <div class="jc-vipadm-pay-list" id="jc-vipadm-sub-list"><div class="jc-vipadm-pay-empty">بجيب الطلبات...</div></div>'
      + '  <div class="jc-vipadm-msg" id="jc-vipadm-sub-msg"></div>'
      + '</div>'
      + '<div class="jc-vipadm-pay">'
      + '  <h3>💸 كاش باك مستحق</h3>'
      + '  <p class="hint">طلبات استرداد النقط: ٣٠ نقطة = ١٠ ج.م. اضغط تسجيل بعد ما تحوّل المبلغ فعلًا — الزرار مش بيحوّل حاجة بنفسه.</p>'
      + '  <div class="jc-vipadm-pay-list" id="jc-vipadm-pay-list"><div class="jc-vipadm-pay-empty">بجيب الطلبات...</div></div>'
      + '  <div class="jc-vipadm-msg" id="jc-vipadm-pay-msg"></div>'
      + '</div>';
    return wrap;
  }

  function msg(text, kind) {
    var el = document.getElementById('jc-vipadm-msg');
    if (!el) return;
    el.textContent = text || '';
    el.className = 'jc-vipadm-msg' + (kind ? ' ' + kind : '');
  }

  function accountsMsg(text) {
    var el = document.getElementById('jc-vipadm-count');
    if (!el) return;
    el.textContent = text || '';
    el.className = 'jc-vipadm-count';
  }

  function vipRows(data) {
    if (data && Array.isArray(data.vips)) return data.vips;
    var names = (data && Array.isArray(data.names)) ? data.names : [];
    return names.map(function (n) { return { name: n, email: '', displayName: '', emoji: '' }; });
  }

  function shownName(v) {
    var name = String(v.displayName || v.name || '').trim();
    var emoji = String(v.emoji || '').trim();
    return (emoji ? emoji + ' ' : '') + name;
  }

  function drawList(data) {
    var host = document.getElementById('jc-vipadm-list');
    if (!host) return;
    host.innerHTML = '';
    var rows = vipRows(data);
    if (!rows.length) {
      host.textContent = 'مفيش أسماء VIP دلوقتي.';
      return;
    }
    rows.forEach(function (v) {
      var chip = document.createElement('span');
      chip.className = 'jc-vipadm-chip';
      var label = document.createElement('span');
      label.textContent = shownName(v);
      if (v.displayName && v.name && v.displayName !== v.name) chip.title = 'الحساب: ' + (v.email || v.name);
      var x = document.createElement('button');
      x.type = 'button';
      x.title = 'شيل الـ VIP';
      x.textContent = '✕';
      x.addEventListener('click', function () {
        change('revoke-vip', { name: v.name, email: v.email }, x, 'تم. الاسم اتشال من الـ VIP.');
      });
      chip.appendChild(label);
      chip.appendChild(x);
      host.appendChild(chip);
    });
  }

  // ---- شريط الأسماء: مين يظهر ومين لأ ----
  var tickerRows = [];

  function tickerRefreshSite() {
    try { if (typeof window.JC_VIP_REFRESH === 'function') window.JC_VIP_REFRESH(); } catch (error) { /* ignore */ }
  }

  function drawTicker(rows) {
    var host = document.getElementById('jc-ticker-list');
    if (!host) return;
    host.innerHTML = '';
    tickerRows = Array.isArray(rows) ? rows : [];
    if (!tickerRows.length) {
      host.textContent = 'مفيش أسماء VIP مسجلة دلوقتي.';
      return;
    }
    tickerRows.forEach(function (row) {
      var line = document.createElement('div');
      line.className = 'jc-vipadm-trow' + (row.ticker ? '' : ' is-off');
      var name = document.createElement('span');
      name.textContent = row.name;
      if (row.account && row.account !== row.name) {
        var acc = document.createElement('small');
        acc.className = 'jc-vipadm-tacc';
        acc.textContent = 'الحساب: ' + row.account;
        name.appendChild(acc);
      }
      var sw = document.createElement('button');
      sw.type = 'button';
      sw.className = 'jc-vipadm-switch';
      sw.setAttribute('role', 'switch');
      sw.setAttribute('aria-checked', row.ticker ? 'true' : 'false');
      sw.setAttribute('aria-label', 'إظهار ' + row.name + ' في الشريط');
      sw.addEventListener('click', function () {
        var next = sw.getAttribute('aria-checked') !== 'true';
        sw.disabled = true;
        setTicker(row.name, next).then(function () {
          sw.setAttribute('aria-checked', next ? 'true' : 'false');
          line.classList.toggle('is-off', !next);
        }).finally(function () { sw.disabled = false; });
      });
      line.appendChild(name);
      line.appendChild(sw);
      host.appendChild(line);
    });
  }

  function setTicker(name, visible) {
    var c = sb();
    if (!c || !c.rpc) return Promise.reject(new Error('no client'));
    return c.rpc('jc_admin_ticker_set', { p_name: name, p_ticker: !!visible }).then(function (res) {
      if (res.error) throw res.error;
      if (res.data && res.data.error) throw new Error(res.data.error);
      tickerRefreshSite();
    });
  }

  function setTickerAll(visible) {
    var c = sb();
    if (!c || !c.rpc) return Promise.reject(new Error('no client'));
    return c.rpc('jc_admin_ticker_set_all', { p_ticker: !!visible }).then(function (res) {
      if (res.error) throw res.error;
      if (res.data && res.data.error) throw new Error(res.data.error);
      tickerRefreshSite();
      return loadTicker();
    });
  }

  function loadTicker() {
    var c = sb();
    if (!c || !c.rpc) { drawTicker([]); return Promise.resolve(); }
    return c.rpc('jc_admin_ticker_list').then(function (res) {
      if (res.error) throw res.error;
      var data = res.data;
      if (data && data.error) throw new Error(data.error);
      drawTicker(Array.isArray(data) ? data : []);
    }).catch(function (error) {
      msg('مش عارف أقرأ قايمة الشريط: ' + ((error && error.message) || 'خطأ'), 'bad');
    });
  }

  function loadNames() {
    callAdmin({ action: 'list-vips' }).then(function (data) {
      drawList(data);
    }).catch(function (error) {
      msg('مش عارف أقرأ أسماء الـ VIP: ' + ((error && error.message) || 'خطأ'), 'bad');
    });
  }

  function renderResults() {
    var host = document.getElementById('jc-vipadm-results');
    var input = document.getElementById('jc-vipadm-search');
    if (!host || !input) return;
    host.innerHTML = '';
    var query = input.value.trim().toLowerCase();
    if (!accounts) {
      accountsMsg(accountsError || 'بجيب قائمة الحسابات...');
      return;
    }
    if (!query) {
      accountsMsg(accounts.length + ' حساب مسجل. اكتب جزءًا من البريد أو الاسم.');
      return;
    }
    var matches = [];
    for (var i = 0; i < accounts.length && matches.length < MAX_RESULTS; i++) {
      var a = accounts[i];
      var email = String(a.email || '').toLowerCase();
      var name = String(a.displayName || '').toLowerCase();
      if (email.indexOf(query) !== -1 || (name && name.indexOf(query) !== -1)) matches.push(a);
    }
    if (!matches.length) {
      accountsMsg('مفيش حساب مطابق للبحث ده.');
      return;
    }
    accountsMsg(matches.length >= MAX_RESULTS
      ? 'أول ' + MAX_RESULTS + ' نتيجة — زوّد دقة البحث.'
      : 'نتائج البحث: ' + matches.length);
    matches.forEach(function (a) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'jc-vipadm-result';
      btn.setAttribute('role', 'option');
      var mail = document.createElement('b');
      mail.textContent = a.email || 'بريد غير متاح';
      var who = document.createElement('span');
      who.textContent = a.displayName ? a.displayName : 'بدون اسم مسجل';
      btn.appendChild(mail);
      btn.appendChild(who);
      btn.addEventListener('click', function () { pickAccount(a); });
      host.appendChild(btn);
    });
  }

  function pickAccount(a) {
    selectedAccount = a;
    grantKey = '';
    var picked = document.getElementById('jc-vipadm-picked');
    var who = document.getElementById('jc-vipadm-picked-who');
    var nameEl = document.getElementById('jc-vipadm-name');
    var noName = document.getElementById('jc-vipadm-noname');
    if (picked) picked.hidden = false;
    if (who) who.textContent = 'الحساب: ' + (a.email || '') + (a.displayName ? ' — ' + a.displayName : '');
    if (nameEl) nameEl.value = a.displayName || '';
    if (noName) noName.hidden = Boolean(a.displayName);
    setEmoji('');
    drawPreview();
    var host = document.getElementById('jc-vipadm-results');
    if (host) host.innerHTML = '';
    accountsMsg('الحساب اتحدد. راجع الاسم واضغط منح VIP.');
    if (nameEl) { try { nameEl.focus(); } catch (e) { /* ignore */ } }
  }

  function clearPick() {
    selectedAccount = null;
    grantKey = '';
    var picked = document.getElementById('jc-vipadm-picked');
    if (picked) picked.hidden = true;
    var nameEl = document.getElementById('jc-vipadm-name');
    if (nameEl) nameEl.value = '';
    setEmoji('');
    drawPreview();
    var search = document.getElementById('jc-vipadm-search');
    if (search) search.value = '';
    renderResults();
  }

  function loadAccounts() {
    accountsMsg('بجيب قائمة الحسابات...');
    callAdmin({ action: 'list-users' }).then(function (data) {
      accounts = Array.isArray(data && data.users) ? data.users : [];
      accountsError = '';
      renderResults();
    }).catch(function (error) {
      accounts = null;
      accountsError = 'مش عارف أجيب الحسابات: ' + ((error && error.message) || 'خطأ');
      renderResults();
    });
  }

  function change(action, target, btn, note, onOk) {
    var payload = { action: action };
    if (target && typeof target === 'object') {
      payload.name = String(target.name || '').trim();
      payload.email = String(target.email || '').trim();
      if (action === 'grant-vip') {
        payload.displayName = String(target.displayName || '').trim();
        payload.emoji = String(target.emoji || '').trim();
      }
    } else {
      payload.name = String(target || '').trim();
    }
    if (!payload.name && !payload.email) { msg('اختار حساب من القائمة أو اكتب الاسم اللي هيظهر.', 'bad'); return; }
    if (btn) btn.disabled = true;
    msg('لحظة...');
    callAdmin(payload).then(function (data) {
      if (btn) btn.disabled = false;
      drawList(data);
      msg(note, 'good');
      if (typeof onOk === 'function') onOk();
    }).catch(function (error) {
      if (btn) btn.disabled = false;
      var text = (error && error.message) || 'خطأ';
      msg(ERR[text] || ('مش عارف أنفذ: ' + text), 'bad');
    });
  }

  function grant(btn) {
    var nameEl = document.getElementById('jc-vipadm-name');
    var typed = nameEl ? nameEl.value.trim() : '';
    if (!selectedAccount) { msg('اختار حساب من القائمة الأول.', 'bad'); return; }
    if (!selectedAccount.id) { msg('الحساب ده ناقص معرّف. ابحث عنه من جديد.', 'bad'); return; }
    if (!typed) { msg('اكتب الاسم اللي هيظهر في الموقع.', 'bad'); return; }
    if (!grantKey) grantKey = newKey();
    if (btn) btn.disabled = true;
    msg('لحظة...');
    var days = parseInt((document.getElementById('jc-vipadm-days') || {}).value, 10);
    if (!Number.isInteger(days) || days < 1 || days > 3650) { msg('اكتب مدة صحيحة بالأيام (١ إلى ٣٦٥٠).', 'bad'); if (btn) btn.disabled = false; return; }
    var payload = selectedPlan === 'free'
      ? {
          action: 'grant-free-subscription',
          userId: selectedAccount.id,
          days: days,
          idempotencyKey: grantKey,
          displayName: typed,
          emoji: selectedEmoji
        }
      : {
          action: 'grant-vip',
          userId: selectedAccount.id,
          email: selectedAccount.email || '',
          plan: selectedPlan,
          days: days,
          idempotencyKey: grantKey,
          displayName: typed,
          emoji: selectedEmoji
        };
    callAdmin(payload).then(function (data) {
      if (btn) btn.disabled = false;
      grantKey = '';
      drawList(data);
      var points = data && (data.pointsAwarded != null ? data.pointsAwarded : data.points_awarded) != null
        ? Number(data.pointsAwarded != null ? data.pointsAwarded : data.points_awarded) : 0;
      var balance = data && data.balance != null ? Number(data.balance) : null;
      var endsAt = data && (data.endsAt || data.ends_at);
      var until = endsAt ? ' لحد ' + new Date(endsAt).toLocaleDateString('ar-EG', { day: '2-digit', month: 'short', year: 'numeric' }) : '';
      msg('تم. الحساب بقى VIP' + until + (points ? ' واتضاف له ' + points + ' نقط' : '')
        + (balance != null ? ' (الرصيد بقى ' + balance + ' نقطة)' : '') + '.', 'good');
      clearPick();
      loadPayouts();
    }).catch(function (error) {
      if (btn) btn.disabled = false;
      var text = (error && error.message) || 'خطأ';
      msg(ERR[text] || ('مش عارف أنفذ: ' + text), 'bad');
    });
  }

  function drawPlans() {
    var host = document.getElementById('jc-vipadm-plans');
    if (!host) return;
    host.innerHTML = '';
    PLANS.forEach(function (plan) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'jc-vipadm-plan';
      b.setAttribute('data-plan', plan.code);
      b.setAttribute('aria-pressed', plan.code === selectedPlan ? 'true' : 'false');
      b.innerHTML = '<span>' + plan.label + '</span><small>' + plan.note + '</small>';
      b.addEventListener('click', function () {
        selectedPlan = plan.code;
        Array.prototype.slice.call(host.querySelectorAll('[data-plan]')).forEach(function (other) {
          other.setAttribute('aria-pressed', other.getAttribute('data-plan') === selectedPlan ? 'true' : 'false');
        });
        var daysEl = document.getElementById('jc-vipadm-days');
        if (daysEl && plan.days) daysEl.value = String(plan.days);
      });
      host.appendChild(b);
    });
  }

  function payMsg(text, kind) {
    var el = document.getElementById('jc-vipadm-pay-msg');
    if (!el) return;
    el.textContent = text || '';
    el.className = 'jc-vipadm-msg' + (kind ? ' ' + kind : '');
  }

  function drawPayouts(data) {
    var host = document.getElementById('jc-vipadm-pay-list');
    if (!host) return;
    host.innerHTML = '';
    var rows = (data && Array.isArray(data.payouts)) ? data.payouts : [];
    if (!rows.length) {
      host.innerHTML = '<div class="jc-vipadm-pay-empty">مفيش طلبات كاش باك مستنية دلوقتي.</div>';
      return;
    }
    rows.forEach(function (row) {
      var wrap = document.createElement('div');
      wrap.className = 'jc-vipadm-pay-row';

      var who = document.createElement('div');
      who.className = 'who';
      who.textContent = row.email || 'حساب بدون بريد';

      var amount = document.createElement('div');
      amount.className = 'amount';
      amount.textContent = Number(row.amountEgp || 0) + ' ج.م';

      var when = document.createElement('div');
      when.className = 'when';
      when.textContent = 'اتطلب في ' + (row.requestedAt ? new Date(row.requestedAt).toLocaleString('ar-EG', { dateStyle: 'short', timeStyle: 'short' }) : 'وقت غير معروف')
        + ' • ' + Number(row.pointsCost || 0) + ' نقطة';

      var reference = document.createElement('input');
      reference.type = 'text';
      reference.placeholder = 'رقم عملية التحويل (اختياري)';
      reference.setAttribute('aria-label', 'رقم عملية التحويل');

      var settle = document.createElement('button');
      settle.type = 'button';
      settle.textContent = 'سجّل التحويل';
      var armed = false;
      var timer = null;
      settle.addEventListener('click', function () {
        if (!armed) {
          armed = true;
          settle.textContent = 'متأكد؟ اضغط تاني';
          timer = setTimeout(function () {
            armed = false;
            settle.textContent = 'سجّل التحويل';
          }, 6000);
          return;
        }
        clearTimeout(timer);
        settle.disabled = true;
        settle.textContent = 'لحظة...';
        callAdmin({
          action: 'settle-cash-payout',
          redemptionId: row.id,
          confirmedPaid: true,
          paymentReference: reference.value.trim()
        }).then(function () {
          payMsg('تم تسجيل التحويل لـ ' + (row.email || 'الحساب') + '.', 'good');
          loadPayouts();
        }).catch(function (error) {
          settle.disabled = false;
          settle.textContent = 'سجّل التحويل';
          armed = false;
          var text = (error && error.message) || 'خطأ';
          payMsg(ERR[text] || ('مش عارف أسجل التحويل: ' + text), 'bad');
        });
      });

      wrap.appendChild(who);
      wrap.appendChild(amount);
      wrap.appendChild(when);
      wrap.appendChild(reference);
      wrap.appendChild(settle);
      host.appendChild(wrap);
    });
  }

  function giftMsg(text, kind) {
    var el = document.getElementById('jc-vipadm-gift-msg');
    if (!el) return;
    el.textContent = text || '';
    el.className = 'jc-vipadm-msg' + (kind ? ' ' + kind : '');
  }

  function renderGiftResults() {
    var host = document.getElementById('jc-vipadm-gift-results');
    var input = document.getElementById('jc-vipadm-gift-search');
    if (!host || !input) return;
    host.innerHTML = '';
    var query = input.value.trim().toLowerCase();
    if (!accounts || query.length < 2) return;
    var matches = [];
    for (var i = 0; i < accounts.length && matches.length < 6; i++) {
      var a = accounts[i];
      if (String(a.email || '').toLowerCase().indexOf(query) !== -1
        || String(a.displayName || '').toLowerCase().indexOf(query) !== -1) matches.push(a);
    }
    matches.forEach(function (a) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'jc-vipadm-result';
      var mail = document.createElement('b');
      mail.textContent = a.email || 'بريد غير متاح';
      var who = document.createElement('span');
      who.textContent = a.displayName || 'بدون اسم مسجل';
      btn.appendChild(mail);
      btn.appendChild(who);
      btn.addEventListener('click', function () {
        giftAccount = a;
        host.innerHTML = '';
        var picked = document.getElementById('jc-vipadm-gift-picked');
        var whoEl = document.getElementById('jc-vipadm-gift-who');
        if (picked) picked.hidden = false;
        if (whoEl) whoEl.textContent = 'الحساب: ' + (a.email || '') + (a.displayName ? ' — ' + a.displayName : '');
      });
      host.appendChild(btn);
    });
  }

  function sendGift(btn) {
    if (!giftAccount) { giftMsg('اختار الحساب الأول.', 'bad'); return; }
    var pointsEl = document.getElementById('jc-vipadm-gift-points');
    var reasonEl = document.getElementById('jc-vipadm-gift-reason');
    var points = parseInt(pointsEl ? pointsEl.value : '', 10);
    var reason = reasonEl ? reasonEl.value.trim() : '';
    if (!Number.isInteger(points) || points === 0 || Math.abs(points) > 10000) { giftMsg('اكتب عدد نقط صحيح (١ إلى ١٠٠٠٠).', 'bad'); return; }
    if (reason.length < 3) { giftMsg('اكتب سبب المنح (مسابقة، تعويض...).', 'bad'); return; }
    if (btn) btn.disabled = true;
    giftMsg('لحظة...');
    callAdmin({
      action: 'add-points',
      userId: giftAccount.id,
      points: points,
      reason: reason,
      idempotencyKey: newKey()
    }).then(function (data) {
      if (btn) btn.disabled = false;
      var balance = data && data.balance != null ? Number(data.balance) : null;
      giftMsg('تم. اتضاف ' + points + ' نقطة لـ ' + (giftAccount.email || 'الحساب')
        + (balance != null ? ' والرصيد بقى ' + balance + ' نقطة' : '') + '.', 'good');
      if (pointsEl) pointsEl.value = '';
      if (reasonEl) reasonEl.value = '';
      giftAccount = null;
      var picked = document.getElementById('jc-vipadm-gift-picked');
      if (picked) picked.hidden = true;
      var search = document.getElementById('jc-vipadm-gift-search');
      if (search) search.value = '';
    }).catch(function (error) {
      if (btn) btn.disabled = false;
      var text = (error && error.message) || 'خطأ';
      giftMsg(ERR[text] || ('مش عارف أمنح النقط: ' + text), 'bad');
    });
  }

  function subMsg(text, kind) {
    var el = document.getElementById('jc-vipadm-sub-msg');
    if (!el) return;
    el.textContent = text || '';
    el.className = 'jc-vipadm-msg' + (kind ? ' ' + kind : '');
  }

  function drawSubscriptionRequests(data) {
    var host = document.getElementById('jc-vipadm-sub-list');
    if (!host) return;
    host.innerHTML = '';
    var rows = (data && Array.isArray(data.requests)) ? data.requests : [];
    if (!rows.length) {
      host.innerHTML = '<div class="jc-vipadm-pay-empty">مفيش طلبات اشتراك مستنية دلوقتي.</div>';
      return;
    }
    rows.forEach(function (row) {
      var wrap = document.createElement('div');
      wrap.className = 'jc-vipadm-pay-row';

      var who = document.createElement('div');
      who.className = 'who';
      who.textContent = (row.email || 'حساب بدون بريد') + (row.displayName ? ' — ' + row.displayName : '');

      var amount = document.createElement('div');
      amount.className = 'amount';
      var planLabel = ({ monthly: 'شهري', q3: '٣ شهور', h6: '٦ شهور', m10: '١٠ شهور', annual: 'سنوي (قديم)', free_month: 'شهر مجاني' })[row.plan] || String(row.plan || '');
      amount.textContent = Number(row.amountEgp || 0) + ' ج.م • ' + planLabel;

      var when = document.createElement('div');
      when.className = 'when';
      when.textContent = 'من ' + (row.senderNumber || '—') + ' • عملية ' + (row.reference || '—')
        + (row.requestedAt ? ' • ' + new Date(row.requestedAt).toLocaleString('ar-EG', { dateStyle: 'short', timeStyle: 'short' }) : '');

      var approve = document.createElement('button');
      approve.type = 'button';
      approve.textContent = 'موافقة';
      var reject = document.createElement('button');
      reject.type = 'button';
      reject.textContent = 'رفض';
      reject.style.background = 'transparent';
      reject.style.color = '#ff9a9a';
      reject.style.border = '1px solid rgba(255,120,120,.4)';

      function act(action, btn, note) {
        btn.disabled = true;
        var label = btn.textContent;
        btn.textContent = 'لحظة...';
        callAdmin({ action: action, requestId: row.id }).then(function () {
          subMsg(note, 'good');
          loadSubscriptionRequests();
        }).catch(function (error) {
          btn.disabled = false;
          btn.textContent = label;
          subMsg((error && error.message) || 'مش عارف أنفذ الطلب.', 'bad');
        });
      }

      approve.addEventListener('click', function () { act('approve-subscription-request', approve, 'تم تفعيل الاشتراك لـ ' + (row.email || 'الحساب') + '.'); });
      reject.addEventListener('click', function () { act('reject-subscription-request', reject, 'تم رفض الطلب.'); });

      wrap.appendChild(who);
      wrap.appendChild(amount);
      wrap.appendChild(when);
      wrap.appendChild(approve);
      wrap.appendChild(reject);
      host.appendChild(wrap);
    });
  }

  function loadSubscriptionRequests() {
    var host = document.getElementById('jc-vipadm-sub-list');
    if (host && !host.children.length) host.innerHTML = '<div class="jc-vipadm-pay-empty">بجيب الطلبات...</div>';
    callAdmin({ action: 'list-subscription-requests' }).then(function (data) {
      drawSubscriptionRequests(data);
    }).catch(function (error) {
      var el = document.getElementById('jc-vipadm-sub-list');
      if (el) el.innerHTML = '<div class="jc-vipadm-pay-empty">مش عارف أجيب طلبات الاشتراك: ' + ((error && error.message) || 'خطأ') + '</div>';
    });
  }

  function loadPayouts() {
    var host = document.getElementById('jc-vipadm-pay-list');
    if (host && !host.children.length) host.innerHTML = '<div class="jc-vipadm-pay-empty">بجيب الطلبات...</div>';
    callAdmin({ action: 'list-cash-payouts' }).then(function (data) {
      drawPayouts(data);
    }).catch(function (error) {
      var el = document.getElementById('jc-vipadm-pay-list');
      if (el) el.innerHTML = '<div class="jc-vipadm-pay-empty">مش عارف أجيب الطلبات: ' + ((error && error.message) || 'خطأ') + '</div>';
    });
  }

  function setEmoji(value) {
    selectedEmoji = String(value || '');
    var host = document.getElementById('jc-vipadm-emojis');
    if (!host) return;
    Array.prototype.slice.call(host.querySelectorAll('[data-emoji]')).forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-emoji') === selectedEmoji ? 'true' : 'false');
    });
  }

  function drawPreview() {
    var box = document.getElementById('jc-vipadm-preview');
    if (!box) return;
    var nameEl = document.getElementById('jc-vipadm-name');
    var name = nameEl ? nameEl.value.trim() : '';
    box.innerHTML = '';
    if (!name) { box.hidden = true; return; }
    box.hidden = false;
    var text = document.createElement('span');
    text.textContent = (selectedEmoji ? selectedEmoji + ' ' : '') + name;
    var badge = document.createElement('span');
    badge.className = 'jc-vipadm-preview-badge';
    badge.textContent = (selectedEmoji ? selectedEmoji + ' ' : '') + 'VIP';
    box.appendChild(text);
    box.appendChild(badge);
  }

  function buildEmojis() {
    var host = document.getElementById('jc-vipadm-emojis');
    if (!host) return;
    host.innerHTML = '';
    var none = document.createElement('button');
    none.type = 'button';
    none.className = 'jc-vipadm-emoji jc-vipadm-emoji-none';
    none.setAttribute('data-emoji', '');
    none.setAttribute('aria-pressed', 'true');
    none.title = 'بدون إيموجي';
    none.textContent = 'بدون';
    none.addEventListener('click', function () { setEmoji(''); drawPreview(); });
    host.appendChild(none);
    EMOJIS.forEach(function (e) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'jc-vipadm-emoji';
      b.setAttribute('data-emoji', e);
      b.setAttribute('aria-pressed', 'false');
      b.setAttribute('aria-label', 'إيموجي ' + e);
      b.textContent = e;
      b.addEventListener('click', function () { setEmoji(e); drawPreview(); });
      host.appendChild(b);
    });
  }

  function boot() {
    if (document.getElementById('jc-vipadm')) return;
    var st = document.createElement('style');
    st.textContent = css();
    (document.head || document.documentElement).appendChild(st);

    var p = panel();
    var main = document.querySelector('main') || document.body;
    if (main.firstChild) main.insertBefore(p, main.firstChild); else main.appendChild(p);

    var search = document.getElementById('jc-vipadm-search');
    if (search) search.addEventListener('input', renderResults);

    var addBtn = document.getElementById('jc-vipadm-add');
    if (addBtn) addBtn.addEventListener('click', function () { grant(addBtn); });

    var nameEl = document.getElementById('jc-vipadm-name');
    if (nameEl) {
      nameEl.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') grant(addBtn); });
      nameEl.addEventListener('input', drawPreview);
    }

    buildEmojis();
    drawPlans();

    var giftSearch = document.getElementById('jc-vipadm-gift-search');
    if (giftSearch) giftSearch.addEventListener('input', renderGiftResults);
    var giftSend = document.getElementById('jc-vipadm-gift-send');
    if (giftSend) giftSend.addEventListener('click', function () { sendGift(giftSend); });

    loadNames();
    loadTicker();
    var allBtn = document.getElementById('jc-ticker-all');
    if (allBtn) allBtn.addEventListener('click', function () { allBtn.disabled = true; setTickerAll(true).finally(function () { allBtn.disabled = false; }); });
    var noneBtn = document.getElementById('jc-ticker-none');
    if (noneBtn) noneBtn.addEventListener('click', function () { noneBtn.disabled = true; setTickerAll(false).finally(function () { noneBtn.disabled = false; }); });
    loadAccounts();
    loadSubscriptionRequests();
    loadPayouts();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
