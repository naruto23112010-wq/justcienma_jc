/* JustCinema VIP admin panel.
 *
 * Adds a VIP box to the admin page: the names that are VIP right now, a field
 * to add one, and a remove button on each. The page cannot write to vip_names:
 * every change goes through the Postgres function public.vip_admin(code, name,
 * action), which checks the admin code inside the database. The code is typed
 * here each time and is never stored, logged, or shipped in this file.
 */
(function () {
  'use strict';

  var SUPABASE_URL = 'https://mgdsdwtqidkfpugjigrg.supabase.co';
  var SUPABASE_ANON_KEY = 'sb_publishable_sP2q331LHd8CnrcFUetGLw_UTJ6imK0';

  // The admin code is typed by him. Once the database has accepted it, it is
  // remembered on this device only, so he does not retype it every time.
  var CODE_KEY = 'jc_vip_code_v1';
  function savedCode() {
    try { return localStorage.getItem(CODE_KEY) || ''; } catch (e) { return ''; }
  }
  function saveCode(c) {
    try { if (c) localStorage.setItem(CODE_KEY, c); else localStorage.removeItem(CODE_KEY); } catch (e) { /* ignore */ }
  }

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
      + '.jc-vipadm button.ghost{background:transparent;color:inherit}'
      + '.jc-vipadm button:disabled{opacity:.55;cursor:default}'
      + '.jc-vipadm-forget{font-size:.74rem;margin:-2px 0 8px}'
      + '.jc-vipadm-forget a{color:inherit;opacity:.65;text-decoration:underline}'
      + '.jc-vipadm-list{display:flex;flex-wrap:wrap;gap:8px;margin-top:6px}'
      + '.jc-vipadm-chip{display:inline-flex;align-items:center;gap:6px;padding:5px 8px 5px 11px;border-radius:999px;'
      + 'background:var(--surface,#1d1d1d);border:1px solid var(--border,#2a2a2a);font-size:.8rem;font-weight:700}'
      + '.jc-vipadm-chip button{padding:0 7px;border-radius:999px;background:transparent;color:#ff6b6b;'
      + 'border:0;font-size:.95rem;line-height:1.1;cursor:pointer}'
      + '.jc-vipadm-msg{font-size:.78rem;margin-top:10px;min-height:1em}'
      + '.jc-vipadm-msg.bad{color:#ff7b7b}'
      + '.jc-vipadm-msg.good{color:#5fd38d}';
  }

  var ERR = {
    bad_code: 'الكود غلط. مفيش حاجة اتغيرت.',
    empty_name: 'اكتب الاسم الأول.',
    not_found: 'الاسم ده مش موجود في القائمة.',
    bad_action: 'عملية غير معروفة.',
    not_configured: 'الكود مش متسجل في قاعدة البيانات لسه.'
  };

  function panel() {
    var wrap = document.createElement('section');
    wrap.className = 'jc-vipadm';
    wrap.id = 'jc-vipadm';
    wrap.innerHTML = ''
      + '<h2>⭐ إدارة الـ VIP</h2>'
      + '<p class="hint">الأسماء هنا هي نفسها اللي بتظهر في شريط الـ VIP وبتاخد الشارة على الموقع. '
      + 'التغيير بيتحقق منه في قاعدة البيانات بالكود، والصفحة مش بتكتب في الجدول مباشرة.</p>'
      + '<div class="jc-vipadm-row">'
      + '  <input id="jc-vipadm-code" type="password" autocomplete="off" placeholder="كود الأدمن">'
      + '  <input id="jc-vipadm-name" type="text" autocomplete="off" placeholder="اسم العضو">'
      + '  <button type="button" id="jc-vipadm-add">أضف VIP</button>'
      + '</div>'
      + '<div class="jc-vipadm-forget"><a href="#" id="jc-vipadm-forget">نسيت الكود</a></div>'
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
      x.addEventListener('click', function () { run('revoke', n, x); });
      chip.appendChild(label);
      chip.appendChild(x);
      host.appendChild(chip);
    });
  }

  function loadNames() {
    var c = sb();
    if (!c) { msg('مش عارف أوصل لـ Supabase.', 'bad'); return; }
    c.from('vip_names').select('name').eq('active', true).order('id', { ascending: true })
      .then(function (res) {
        if (res.error) { msg('مش عارف أقرأ الأسماء: ' + res.error.message, 'bad'); return; }
        drawList((res.data || []).map(function (r) { return String(r.name || '').trim(); }).filter(Boolean));
      });
  }

  function run(action, name, btn) {
    var c = sb();
    if (!c) { msg('مش عارف أوصل لـ Supabase.', 'bad'); return; }
    var codeEl = document.getElementById('jc-vipadm-code');
    var code = codeEl ? codeEl.value.trim() : '';
    var nm = String(name || (document.getElementById('jc-vipadm-name') || {}).value || '').trim();
    if (!code) { msg('اكتب كود الأدمن الأول.', 'bad'); return; }
    if (!nm) { msg(ERR.empty_name, 'bad'); return; }
    if (btn) btn.disabled = true;
    msg('لحظة...');
    c.rpc('vip_admin', { p_code: code, p_name: nm, p_action: action }).then(function (res) {
      if (btn) btn.disabled = false;
      if (res.error) { msg('خطأ من قاعدة البيانات: ' + res.error.message, 'bad'); return; }
      var out = res.data || {};
      if (out.ok) {
        saveCode(code);
        var nameEl = document.getElementById('jc-vipadm-name');
        if (action === 'grant' && nameEl) nameEl.value = '';
        msg(action === 'grant' ? 'تم. الاسم بقى VIP.' : 'تم. الاسم اتشال من الـ VIP.', 'good');
        drawList(out.names || []);
      } else {
        msg(ERR[out.error] || ('مرفوض: ' + (out.error || 'unknown')), 'bad');
      }
    }).catch(function (e) {
      if (btn) btn.disabled = false;
      msg('مش عارف أنفذ: ' + (e && e.message ? e.message : 'خطأ'), 'bad');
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

    var codeEl = document.getElementById('jc-vipadm-code');
    if (codeEl && !codeEl.value) codeEl.value = savedCode();

    var forget = document.getElementById('jc-vipadm-forget');
    if (forget) {
      forget.addEventListener('click', function (ev) {
        ev.preventDefault();
        saveCode('');
        if (codeEl) codeEl.value = '';
        msg('الكود اتشال من الجهاز ده.', 'good');
      });
    }

    var addBtn = document.getElementById('jc-vipadm-add');
    if (addBtn) {
      addBtn.addEventListener('click', function () {
        run('grant', null, addBtn);
      });
    }
    var nameEl = document.getElementById('jc-vipadm-name');
    if (nameEl) {
      nameEl.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') run('grant', null, addBtn); });
    }
    loadNames();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
