/* JustCinema store extras: limited-time items and home-page backgrounds.
 *
 * Everything here is driven by the public.jc_store_items table, so marking an
 * item limited is a row with an end date, not a code change: the card shows a
 * countdown, the buy button turns itself off when the date passes, and the
 * server refuses an expired item even if a stale page still offers it. What
 * someone already bought stays owned and wearable forever.
 */
(function () {
  'use strict';

  var catalogue = [];
  var owned = [];
  var appearance = {};
  var ready = false;

  function client() {
    if (window.JCVip && typeof window.JCVip.client === 'function') return window.JCVip.client();
    return null;
  }
  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function isOwned(type, id) {
    return owned.some(function (row) { return row.item_type === type && row.item_id === id; });
  }
  function activeKey(type) {
    if (type === 'title') return appearance.title === 'legend' ? 'legend' : '';
    if (type === 'background') return appearance.homeBg || '';
    return '';
  }
  /* "فاضل ٤ أيام" while it is far away, hours then minutes as it runs out. */
  function remaining(endsAt) {
    if (!endsAt) return '';
    var ms = new Date(endsAt).getTime() - Date.now();
    if (!isFinite(ms)) return '';
    if (ms <= 0) return 'انتهى';
    // rounded up: a seven-day window reads "فاضل ٧ أيام" until the last day
    var days = Math.ceil(ms / 86400000);
    if (days >= 1) return 'فاضل ' + days + (days === 1 ? ' يوم' : ' أيام');
    var hours = Math.floor(ms / 3600000);
    if (hours >= 1) return 'فاضل ' + hours + ' ساعة';
    var mins = Math.max(1, Math.floor(ms / 60000));
    return 'فاضل ' + mins + ' دقيقة';
  }
  function expired(item) {
    return Boolean(item.ends_at) && new Date(item.ends_at).getTime() <= Date.now();
  }

  function css() {
    if (document.getElementById('jc-store-extras-style')) return;
    var st = document.createElement('style');
    st.id = 'jc-store-extras-style';
    st.textContent = ''
      + '.jc-x-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px}'
      + '@media(max-width:520px){.jc-x-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}}'
      + '.jc-x-card{position:relative;border:1px solid rgba(255,255,255,.12);border-radius:16px;overflow:hidden;background:linear-gradient(155deg,#1b1733,#0d0b18);padding:10px;display:grid;gap:8px}'
      + '.jc-x-art{position:relative;height:96px;border-radius:12px;overflow:hidden;background:radial-gradient(circle at 30% 20%,#4c1d95,#0b1024 70%)}'
      + '.jc-x-title{position:absolute;inset:auto 0 0 0;padding:6px 8px;font:900 .82rem system-ui;color:#fde68a;text-align:center;text-shadow:0 2px 8px #000}'
      + '.jc-x-name{font:900 .84rem system-ui;color:#f4f2ff}'
      + '.jc-x-meta{font:700 .7rem system-ui;color:#a9a3bd;display:flex;justify-content:space-between;gap:6px}'
      + '.jc-x-left{color:#fbbf24}'
      + '.jc-x-actions{display:flex;gap:6px}'
      + '.jc-x-btn{flex:1;border:0;border-radius:10px;padding:8px 6px;font:900 .74rem system-ui;cursor:pointer;background:linear-gradient(135deg,#8b5cf6,#38bdf8);color:#080817}'
      + '.jc-x-btn[disabled]{opacity:.45;cursor:default;background:#2a2740;color:#9a96b5}'
      + '.jc-x-ghost{background:transparent;border:1px solid rgba(255,255,255,.18);color:#d8d4f0}'
      + '.jc-x-flag{position:absolute;top:8px;inset-inline-start:8px;background:linear-gradient(135deg,#f97316,#ef4444);color:#fff;font:900 .6rem system-ui;padding:3px 7px;border-radius:999px}'
      + '.jc-x-done{color:#34d399}'
      /* background preview: the same motion the home page uses, in miniature */
      + '.jc-x-bg{background:linear-gradient(120deg,#0b1024,#1e1b4b 35%,#0e7490 70%,#0b1024);background-size:220% 220%;animation:jcXDrift 14s ease-in-out infinite alternate}'
      + '@keyframes jcXDrift{from{background-position:0% 40%}to{background-position:100% 60%}}'
      + '@media(prefers-reduced-motion:reduce){.jc-x-bg{animation:none;background-position:40% 50%}}';
    document.head.appendChild(st);
  }

  function card(item) {
    var type = item.item_type;
    var ownedItem = isOwned(type, item.item_id);
    var active = activeKey(type) === item.item_id;
    var dead = expired(item);
    var left = remaining(item.ends_at);
    var art = type === 'background'
      ? '<div class="jc-x-art jc-x-bg"></div>'
      : '<div class="jc-x-art"><div class="jc-x-title">' + esc(item.label) + '</div></div>';
    var flag = item.ends_at ? '<span class="jc-x-flag">محدود</span>' : '';
    var state = ownedItem ? (active ? '<span class="jc-x-done">مُفعَّل</span>' : 'مملوك بالفعل') : (dead ? 'انتهى' : item.price + ' نقطة');
    var action = ownedItem
      ? '<button class="jc-x-btn" data-x-action="apply" data-x-type="' + type + '" data-x-id="' + esc(item.item_id) + '">' + (active ? 'مُفعَّل' : 'تفعيل') + '</button>'
      : '<button class="jc-x-btn" data-x-action="buy" data-x-type="' + type + '" data-x-id="' + esc(item.item_id) + '"' + (dead ? ' disabled' : '') + '>' + (dead ? 'انتهى' : 'شراء بالنقاط') + '</button>';
    // A bought title can be pinned to its own row at the top of the home page.
    if (type === 'title' && ownedItem) {
      var pinned = appearance.pinnedTitle === item.item_id;
      action += '<button class="jc-x-btn jc-x-ghost" data-x-action="pin" data-x-type="title" data-x-id="' + esc(item.item_id) + '">' + (pinned ? '📌 مثبت' : '📌 تثبيت') + '</button>';
    }
    return '<article class="jc-x-card" data-x-card="' + type + ':' + esc(item.item_id) + '">'
      + art + flag
      + '<div class="jc-x-name">' + esc(item.label) + '</div>'
      + '<div class="jc-x-meta"><span>' + state + '</span><span class="jc-x-left">' + esc(left) + '</span></div>'
      + '<div class="jc-x-actions">' + action + '</div>'
      + '</article>';
  }

  function render() {
    var limitedHost = document.getElementById('jc-store-limited-grid');
    var bgHost = document.getElementById('jc-store-bg-grid');
    if (limitedHost) {
      var titles = catalogue.filter(function (i) { return i.item_type === 'title'; });
      limitedHost.innerHTML = titles.length ? titles.map(card).join('') : '<p class="jc-store-empty">مفيش عناصر محدودة دلوقتي.</p>';
    }
    if (bgHost) {
      var bgs = catalogue.filter(function (i) { return i.item_type === 'background'; });
      bgHost.innerHTML = bgs.length ? bgs.map(card).join('') : '<p class="jc-store-empty">مفيش خلفيات متاحة دلوقتي.</p>';
    }
    document.querySelectorAll('[data-x-action]').forEach(function (button) {
      button.addEventListener('click', function () { onAction(button); });
    });
  }

  function note(text, bad) {
    var el = document.getElementById('jc-store-status');
    if (el) { el.textContent = text; el.style.color = bad ? '#fca5a5' : ''; }
  }

  function onAction(button) {
    var action = button.getAttribute('data-x-action');
    var type = button.getAttribute('data-x-type');
    var id = button.getAttribute('data-x-id');
    if (action === 'apply') return apply(type, id);
    if (action === 'pin') return pin(id);
    if (action === 'buy') return buy(button, type, id);
  }

  function apply(type, id) {
    if (!window.JCVipSpace) { note('مش قادر أحفظ الاختيار دلوقتي.', true); return; }
    return window.JCVipSpace.load().then(function (result) {
      var doc = result && result.doc ? result.doc : window.JCVipSpace.blank();
      doc.appearance = Object.assign({}, doc.appearance || {});
      if (type === 'title') doc.appearance.title = id;
      if (type === 'background') doc.appearance.homeBg = id;
      appearance = doc.appearance;
      return window.JCVipSpace.save(doc).then(function () {
        note(type === 'title' ? 'اللقب اتفعّل على بروفايلك.' : 'الخلفية اتفعّلت على الرئيسية لحسابك.');
        render();
      });
    }).catch(function () { note('مش قادر أحفظ الاختيار دلوقتي.', true); });
  }

  /* Pinning is per account: the title rides in the appearance document, so it
     shows on this account's home page and nowhere else. */
  function pin(id) {
    if (!window.JCVipSpace) { note('مش قادر أحفظ التثبيت دلوقتي.', true); return; }
    return window.JCVipSpace.load().then(function (result) {
      var doc = result && result.doc ? result.doc : window.JCVipSpace.blank();
      doc.appearance = Object.assign({}, doc.appearance || {});
      doc.appearance.pinnedTitle = doc.appearance.pinnedTitle === id ? '' : id;
      appearance = doc.appearance;
      return window.JCVipSpace.save(doc).then(function () {
        note(doc.appearance.pinnedTitle ? 'اللقب اتثبت في أول الرئيسية لحسابك.' : 'التثبيت اتلغى.');
        render();
        try { window.dispatchEvent(new CustomEvent('jc-cosmetics-updated')); } catch (e) {}
      });
    }).catch(function () { note('مش قادر أحفظ التثبيت دلوقتي.', true); });
  }

  function buy(button, type, id) {
    if (!window.JCStore) { note('المتجر لسه بيحمّل.', true); return; }
    var item = catalogue.filter(function (i) { return i.item_type === type && i.item_id === id; })[0];
    if (!item) return;
    if (!window.confirm('تأكيد شراء ' + item.label + ' مقابل ' + item.price + ' نقطة؟')) return;
    button.disabled = true;
    window.JCStore.purchase(type, id).then(function (result) {
      button.disabled = false;
      if (result && result.ok) {
        note('تم الشراء. تقدر تفعّله دلوقتي.');
        return refresh();
      }
      note(result && result.error === 'insufficient_points' ? 'رصيدك من النقاط مش كفاية.' :
        (result && result.error === 'expired' ? 'العنصر ده خلص وقته.' : 'الشراء مش متاح دلوقتي.'), true);
    });
  }

  function refresh() {
    var c = client();
    if (!c) return Promise.resolve();
    return Promise.all([
      c.from('jc_store_items').select('item_type,item_id,label,price,ends_at').order('item_type'),
      c.auth.getSession()
    ]).then(function (out) {
      catalogue = Array.isArray(out[0].data) ? out[0].data : [];
      var session = out[1] && out[1].data && out[1].data.session;
      if (!session) { owned = []; appearance = {}; ready = true; render(); return; }
      return Promise.all([
        c.from('jc_store_owned_items').select('item_type,item_id').eq('user_id', session.user.id),
        window.JCVipSpace ? window.JCVipSpace.load().catch(function () { return null; }) : Promise.resolve(null)
      ]).then(function (more) {
        owned = Array.isArray(more[0].data) ? more[0].data : [];
        appearance = (more[1] && more[1].doc && more[1].doc.appearance) || {};
        ready = true;
        render();
        paintTitle();
      });
    }).catch(function () { ready = true; render(); });
  }

  /* The bought title is worn on the profile card. */
  function paintTitle() {
    var label = document.getElementById('active-label');
    if (!label || appearance.title !== 'legend') return;
    if (document.getElementById('jc-worn-title')) return;
    var chip = document.createElement('span');
    chip.id = 'jc-worn-title';
    chip.textContent = 'أسطورة السينما';
    chip.style.cssText = 'margin-inline-start:8px;padding:2px 9px;border-radius:999px;font:900 .68rem system-ui;'
      + 'background:linear-gradient(135deg,#fbbf24,#f97316);color:#231200;vertical-align:middle';
    label.parentNode.insertBefore(chip, label.nextSibling);
  }

  function boot() {
    var onStore = document.getElementById('jc-store-limited-grid') || document.getElementById('jc-store-bg-grid');
    var onProfiles = document.getElementById('active-label');
    if (!onStore && !onProfiles) return;
    css();
    refresh();
    window.addEventListener('jc-store-ready', function () { refresh(); });
    // a card whose window closes while the page is open turns itself off
    setInterval(function () {
      if (!ready) return;
      var hasLimited = catalogue.some(function (i) { return i.ends_at; });
      if (hasLimited) render();
    }, 60000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.JCStoreExtras = { refresh: refresh, items: function () { return catalogue; } };
})();
