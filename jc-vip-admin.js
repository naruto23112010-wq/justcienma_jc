/* JustCinema VIP admin panel.
 *
 * Adds a VIP box to the admin page: the names that are VIP right now, a search
 * over the accounts registered with the site, and a remove button on each name.
 *
 * Granting starts from the account: the admin picks the account by its email
 * (searching by email or by name), and the VIP name written to the table is
 * that account's display name from its Google profile. Accounts that have no
 * display name ask for one instead of falling back to the email.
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

  function panel() {
    var wrap = document.createElement('section');
    wrap.className = 'jc-vipadm';
    wrap.id = 'jc-vipadm';
    wrap.innerHTML = ''
      + '<h2>⭐ إدارة الـ VIP</h2>'
      + '<p class="hint">اختار الحساب المسجل بالبريد، والاسم اللي هيظهر في شريط الـ VIP والشارة هو اسمه في حساب Google. '
      + 'الإضافة والشيل بيتنفذوا بحساب الأونر، والصفحة مش بتكتب في الجدول مباشرة.</p>'
      + '<div class="jc-vipadm-search">'
      + '  <input id="jc-vipadm-search" type="search" autocomplete="off" placeholder="ابحث بالبريد أو باسم الحساب...">'
      + '</div>'
      + '<div class="jc-vipadm-results" id="jc-vipadm-results" role="listbox" aria-label="نتائج البحث عن حساب"></div>'
      + '<div class="jc-vipadm-count" id="jc-vipadm-count"></div>'
      + '<div class="jc-vipadm-picked" id="jc-vipadm-picked" hidden>'
      + '  <div class="jc-vipadm-picked-who" id="jc-vipadm-picked-who"></div>'
      + '  <div class="jc-vipadm-noname" id="jc-vipadm-noname" hidden>الحساب ده مش مسجل باسم من Google. اكتب الاسم اللي تحب يظهر بيه.</div>'
      + '  <div class="jc-vipadm-row">'
      + '    <input id="jc-vipadm-name" type="text" autocomplete="off" placeholder="الاسم اللي هيظهر">'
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

  function drawList(names) {
    var host = document.getElementById('jc-vipadm-list');
    if (!host) return;
    host.innerHTML = '';
    if (!names || !names.length) {
      host.textContent = 'مفيش أسماء VIP دلوقتي.';
      return;
    }
    names.forEach(function (n) {
      var chip = document.createElement('span');
      chip.className = 'jc-vipadm-chip';
      var label = document.createElement('span');
      label.textContent = n;
      var x = document.createElement('button');
      x.type = 'button';
      x.title = 'شيل الـ VIP';
      x.textContent = '✕';
      x.addEventListener('click', function () { change('revoke-vip', n, x, 'تم. الاسم اتشال من الـ VIP.'); });
      chip.appendChild(label);
      chip.appendChild(x);
      host.appendChild(chip);
    });
  }

  function loadNames() {
    callAdmin({ action: 'list-vips' }).then(function (data) {
      drawList(Array.isArray(data && data.names) ? data.names : []);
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

  function change(action, name, btn, note, onOk) {
    var nm = String(name || '').trim();
    if (!nm) { msg('اختار حساب من القائمة أو اكتب الاسم اللي هيظهر.', 'bad'); return; }
    if (btn) btn.disabled = true;
    msg('لحظة...');
    callAdmin({ action: action, name: nm }).then(function (data) {
      if (btn) btn.disabled = false;
      drawList(Array.isArray(data && data.names) ? data.names : []);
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
    var name = nameEl ? nameEl.value.trim() : '';
    if (!selectedAccount && !name) { msg('اختار حساب من القائمة الأول.', 'bad'); return; }
    change('grant-vip', name, btn, 'تم. الحساب بقى VIP.', clearPick);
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
    }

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
