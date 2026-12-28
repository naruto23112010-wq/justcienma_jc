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
    not_found: 'الاسم ده مش موجود في القائمة.'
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
      + '.jc-vipadm-chip{display:inline-flex;align-items:center;gap:6px;padding:5px 8px 5px 11px;border-radius:999px;'
      + 'background:var(--surface,#1d1d1d);border:1px solid var(--border,#2a2a2a);font-size:.8rem;font-weight:700}'
      + '.jc-vipadm-chip button{padding:0 7px;border-radius:999px;background:transparent;color:#ff6b6b;'
      + 'border:0;font-size:.95rem;line-height:1.1;cursor:pointer}'
      + '.jc-vipadm-msg{font-size:.78rem;margin-top:10px;min-height:1em}'
      + '.jc-vipadm-msg.bad{color:#ff7b7b}'
      + '.jc-vipadm-msg.good{color:#5fd38d}';
  }

  var accounts = null;
  var accountsError = '';
  var selectedAccount = null;
  var selectedEmoji = '';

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
      + '  <div class="jc-vipadm-row">'
      + '    <button type="button" id="jc-vipadm-add">منح VIP</button>'
      + '  </div>'
      + '</div>'
      + '<div class="jc-vipadm-picked" id="jc-vipadm-manual" hidden>'
      + '  <div class="jc-vipadm-row">'
      + '    <input id="jc-vipadm-manual-name" type="text" autocomplete="off" placeholder="اسم العضو">'
      + '    <button type="button" id="jc-vipadm-manual-add">أضف VIP</button>'
      + '  </div>'
      + '</div>'
      + '<div class="jc-vipadm-list" id="jc-vipadm-list"></div>'
      + '<div class="jc-vipadm-msg" id="jc-vipadm-msg"></div>';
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
      var manual = document.getElementById('jc-vipadm-manual');
      if (manual) manual.hidden = true;
      renderResults();
    }).catch(function (error) {
      accounts = null;
      accountsError = 'مش عارف أجيب الحسابات: ' + ((error && error.message) || 'خطأ');
      var manual = document.getElementById('jc-vipadm-manual');
      if (manual) manual.hidden = false;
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
    if (!typed) { msg('اكتب الاسم اللي هيظهر في الموقع.', 'bad'); return; }
    change('grant-vip', {
      name: selectedAccount.displayName || typed,   // the account name finds the profile
      email: selectedAccount.email || '',
      displayName: typed,                           // what the site shows instead
      emoji: selectedEmoji
    }, btn, 'تم. الحساب بقى VIP بالاسم والإيموجي اللي اخترتهم.', clearPick);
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

    var manualAdd = document.getElementById('jc-vipadm-manual-add');
    if (manualAdd) {
      manualAdd.addEventListener('click', function () {
        var manualName = document.getElementById('jc-vipadm-manual-name');
        var value = manualName ? manualName.value.trim() : '';
        if (!value) { msg('اكتب الاسم الأول.', 'bad'); return; }
        change('grant-vip', value, manualAdd, 'تم. الاسم بقى VIP.', function () { if (manualName) manualName.value = ''; });
      });
    }

    loadNames();
    loadAccounts();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
