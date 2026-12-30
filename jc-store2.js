/* JustCinema store, part two: profile banners, the animated frame tier, gift
 * points and favourite genres.
 *
 * Prices and ownership live in public.jc_store_items / jc_store_owned_items, so
 * nothing here can hand out an item the server has not recorded. The gift form
 * calls one RPC that moves both sides of the transfer in a single transaction.
 */
(function () {
  'use strict';

  /* The animated tier animates the artwork the frame already ships with. */
  var ANIMATED = {
    anim_lion:    { base: 'lion',      anim: 'shimmer' },
    anim_phoenix: { base: 'phoenixred', anim: 'flare' },
    anim_ring:    { base: 'ringglow',  anim: 'spin' }
  };

  var BANNER_ART = {
    nightcity: 'linear-gradient(120deg,#0b1024 0%,#1e1b4b 38%,#0e7490 68%,#0b1024 100%)',
    sunset:    'linear-gradient(120deg,#2b1055 0%,#c2410c 45%,#f59e0b 70%,#7c2d12 100%)',
    goldcover: 'linear-gradient(120deg,#1c1917 0%,#a16207 40%,#fbbf24 62%,#78350f 100%)'
  };

  var GENRES = [
    { id: 28, name: 'أكشن' }, { id: 12, name: 'مغامرة' }, { id: 16, name: 'أنيميشن' },
    { id: 35, name: 'كوميدي' }, { id: 80, name: 'جريمة' }, { id: 99, name: 'وثائقي' },
    { id: 18, name: 'دراما' }, { id: 10751, name: 'عائلي' }, { id: 14, name: 'فانتازيا' },
    { id: 36, name: 'تاريخي' }, { id: 27, name: 'رعب' }, { id: 9648, name: 'غموض' },
    { id: 10749, name: 'رومانسي' }, { id: 878, name: 'خيال علمي' }, { id: 53, name: 'إثارة' },
    { id: 10752, name: 'حرب' }, { id: 37, name: 'غربي' }
  ];

  var catalogue = [];
  var owned = [];
  var appearance = {};
  var session = null;
  var username = '';
  var genres = [];

  function client() {
    if (window.JCVip && typeof window.JCVip.client === 'function') return window.JCVip.client();
    return null;
  }
  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function has(type, id) {
    return owned.some(function (r) { return r.item_type === type && r.item_id === id; });
  }
  function note(text, bad) {
    var el = document.getElementById('jc-store-status');
    if (el) { el.textContent = text; el.style.color = bad ? '#fca5a5' : ''; }
  }
  function artFor(base) {
    var list = (window.JC_FRAMES && window.JC_FRAMES.list) || [];
    var frame = list.filter(function (f) { return f.id === base; })[0];
    return frame && frame.art ? String(frame.art) : '';
  }

  function css() {
    if (document.getElementById('jc-store2-style')) return;
    var st = document.createElement('style');
    st.id = 'jc-store2-style';
    st.textContent = ''
      + '.jc-b-cover{position:relative;height:92px;border-radius:12px;overflow:hidden}'
      + '.jc-b-cover:after{content:"";position:absolute;inset:0;background:radial-gradient(120% 90% at 50% 120%,#0000,#000a)}'
      + '.jc-b-face{position:absolute;left:50%;bottom:-16px;transform:translateX(-50%);width:42px;height:42px;border-radius:50%;'
      + 'background:radial-gradient(circle at 35% 30%,#7c8698,#263047 70%,#111827);border:2px solid #11121f;z-index:2}'
      + '.jc-anim-wrap{position:relative;width:96px;height:96px;display:grid;place-items:center}'
      + '.jc-anim-art{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;z-index:2;pointer-events:none}'
      + '.jc-anim-avatar{width:64px;height:64px;border-radius:50%;display:grid;place-items:center;z-index:1;'
      + 'background:radial-gradient(circle at 35% 30%,#7c8698,#263047 70%,#111827);border:2px solid #11121f}'
      + '.jc-anim-shimmer .jc-anim-art{animation:jcA_shimmer 3.2s ease-in-out infinite}'
      + '@keyframes jcA_shimmer{0%,100%{filter:brightness(1) drop-shadow(0 0 4px #ffd98055)}50%{filter:brightness(1.35) drop-shadow(0 0 16px #ffd980cc)}}'
      + '.jc-anim-flare .jc-anim-art{animation:jcA_flare 2.4s ease-in-out infinite}'
      + '@keyframes jcA_flare{0%,100%{transform:scale(1) rotate(-1deg);filter:brightness(1) saturate(1)}50%{transform:scale(1.07) rotate(1deg);filter:brightness(1.3) saturate(1.35) drop-shadow(0 0 14px #ff7a3d99)}}'
      + '.jc-anim-spin .jc-anim-art{animation:jcA_spin 9s linear infinite}'
      + '@keyframes jcA_spin{to{transform:rotate(360deg)}}'
      + '.jc-anim-badge{position:absolute;top:6px;right:6px;z-index:4;background:linear-gradient(135deg,#22d3ee,#a855f7);color:#08080f;'
      + 'font:900 .56rem system-ui;padding:2px 7px;border-radius:999px}'
      + '.jc-gift-row{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}'
      + '.jc-gift-row input{flex:1 1 130px;min-width:0;border-radius:11px;border:1px solid #ffffff24;background:#0e0c1c;color:#f4f2ff;padding:10px 12px;font:800 .82rem system-ui}'
      + '.jc-gift-row button{border:0;border-radius:11px;padding:10px 14px;font:900 .78rem system-ui;cursor:pointer;background:linear-gradient(135deg,#8b5cf6,#38bdf8);color:#080817}'
      + '.jc-gift-row button[disabled]{opacity:.5;cursor:default}'
      + '.jc-gift-note{font:700 .74rem system-ui;color:#a9a3bd;margin-top:8px}'
      + '.jc-genre-chips{display:flex;flex-wrap:wrap;gap:7px;margin:10px 0}'
      + '.jc-genre-chip{border:1px solid #ffffff26;background:#141228;color:#d8d4f0;border-radius:999px;padding:7px 12px;font:800 .74rem system-ui;cursor:pointer}'
      + '.jc-genre-chip[aria-pressed="true"]{background:linear-gradient(135deg,#8b5cf6,#38bdf8);color:#080817;border-color:transparent}'
      + '@media(prefers-reduced-motion:reduce){.jc-anim-art{animation:none!important}}';
    document.head.appendChild(st);
  }

  function cardShell(type, id, name, preview, stateText, actionHtml, flag) {
    return '<article class="jc-x-card" data-x-card="' + type + ':' + esc(id) + '">'
      + preview + (flag || '')
      + '<div class="jc-x-name">' + esc(name) + '</div>'
      + '<div class="jc-x-meta"><span>' + stateText + '</span></div>'
      + '<div class="jc-x-actions">' + actionHtml + '</div>'
      + '</article>';
  }

  function renderBanners() {
    var host = document.getElementById('jc-store-banner-grid');
    if (!host) return;
    var rows = catalogue.filter(function (i) { return i.item_type === 'banner'; });
    if (!rows.length) { host.innerHTML = '<p class="jc-store-empty">مفيش أغلفة متاحة دلوقتي.</p>'; return; }
    host.innerHTML = rows.map(function (item) {
      var isOwned = has('banner', item.item_id);
      var active = appearance.banner === item.item_id;
      var preview = '<div class="jc-b-cover" style="background:' + (BANNER_ART[item.item_id] || '#1b1733') + '"><span class="jc-b-face"></span></div>';
      var state = isOwned ? (active ? '<span class="jc-x-done">مُفعَّل</span>' : 'مملوك بالفعل') : item.price + ' نقطة';
      var action = isOwned
        ? '<button class="jc-x-btn" data-b-action="apply" data-b-id="' + esc(item.item_id) + '"' + (active ? ' disabled' : '') + '>' + (active ? 'مُفعَّل' : 'تفعيل') + '</button>'
        : '<button class="jc-x-btn" data-b-action="buy" data-b-id="' + esc(item.item_id) + '">شراء بالنقاط</button>';
      return cardShell('banner', item.item_id, item.label, preview, state, action);
    }).join('');
    host.querySelectorAll('[data-b-action]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-b-id');
        if (btn.getAttribute('data-b-action') === 'buy') return buy('banner', id);
        return equipBanner(id);
      });
    });
  }

  function renderAnimated() {
    var host = document.getElementById('jc-store-anim-grid');
    if (!host) return;
    var rows = catalogue.filter(function (i) { return i.item_type === 'frame' && ANIMATED[i.item_id]; });
    if (!rows.length) { host.innerHTML = '<p class="jc-store-empty">مفيش إطارات متحركة متاحة دلوقتي.</p>'; return; }
    host.innerHTML = rows.map(function (item) {
      var spec = ANIMATED[item.item_id];
      var art = artFor(spec.base);
      var isOwned = has('frame', item.item_id);
      var active = appearance.frameAnim === spec.anim;
      var avatar = '<span class="jc-anim-avatar"><svg viewBox="0 0 24 24" width="32" height="32" aria-hidden="true">'
        + '<circle cx="12" cy="8.5" r="4" fill="#cbd5e1"/><path d="M3.5 21c0-4.4 3.8-7.2 8.5-7.2s8.5 2.8 8.5 7.2z" fill="#cbd5e1"/></svg></span>';
      var preview = '<div class="jc-x-art" style="background:radial-gradient(circle at center,#1b1733,#0b1024)">'
        + '<div class="jc-anim-wrap jc-anim-' + spec.anim + '">' + avatar
        + (art ? '<img class="jc-anim-art" src="' + esc(art) + '" alt="" loading="lazy" onerror="this.style.display=\'none\'">' : '')
        + '</div><span class="jc-anim-badge">متحرك</span></div>';
      var state = isOwned ? (active ? '<span class="jc-x-done">مُفعَّل</span>' : 'مملوك بالفعل') : item.price + ' نقطة';
      var action = isOwned
        ? '<button class="jc-x-btn" data-a-action="apply" data-a-id="' + esc(item.item_id) + '"' + (active ? ' disabled' : '') + '>' + (active ? 'مُفعَّل' : 'تفعيل') + '</button>'
        : '<button class="jc-x-btn" data-a-action="buy" data-a-id="' + esc(item.item_id) + '">شراء بالنقاط</button>';
      return cardShell('frame', item.item_id, item.label, preview, state, action);
    }).join('');
    host.querySelectorAll('[data-a-action]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-a-id');
        if (btn.getAttribute('data-a-action') === 'buy') return buy('frame', id);
        return equipAnim(id);
      });
    });
  }

  function saveAppearance(patch) {
    if (!window.JCVipSpace) return Promise.resolve(false);
    return window.JCVipSpace.load().then(function (result) {
      var doc = result && result.doc ? result.doc : window.JCVipSpace.blank();
      doc.appearance = Object.assign({}, doc.appearance || {}, patch);
      appearance = doc.appearance;
      return window.JCVipSpace.save(doc).then(function () { return true; });
    }).catch(function () { return false; });
  }

  function equipBanner(id) {
    return saveAppearance({ banner: id }).then(function (ok) {
      note(ok ? 'الغلاف اتفعّل على كارت البروفايل بتاعك.' : 'مش قادر أحفظ الاختيار دلوقتي.', !ok);
      renderBanners();
      try { window.dispatchEvent(new CustomEvent('jc-cosmetics-updated')); } catch (e) {}
    });
  }

  function equipAnim(id) {
    var spec = ANIMATED[id];
    if (!spec) return Promise.resolve();
    if (!has('frame', id)) { note('الإطار ده مش مملوك على حسابك.', true); return Promise.resolve(); }
    if (window.JC_FRAMES) window.JC_FRAMES.set(spec.base);
    return saveAppearance({ frameId: spec.base, frameAnim: spec.anim }).then(function (ok) {
      note(ok ? 'الإطار المتحرك اتفعّل على بروفايلك.' : 'مش قادر أحفظ الاختيار دلوقتي.', !ok);
      renderAnimated();
      try { window.dispatchEvent(new CustomEvent('jc-cosmetics-updated')); } catch (e) {}
    });
  }

  function buy(type, id) {
    var item = catalogue.filter(function (i) { return i.item_type === type && i.item_id === id; })[0];
    if (!item || !window.JCStore) { note('المتجر لسه بيحمّل.', true); return; }
    if (!window.confirm('تأكيد شراء ' + item.label + ' مقابل ' + item.price + ' نقطة؟')) return;
    window.JCStore.purchase(type, id).then(function (result) {
      if (result && result.ok) { note('تم الشراء. تقدر تفعّله دلوقتي.'); return refresh(); }
      note(result && result.error === 'insufficient_points' ? 'رصيدك من النقاط مش كفاية.' :
        (result && result.error === 'expired' ? 'العنصر ده خلص وقته.' : 'الشراء مش متاح دلوقتي.'), true);
    });
  }

  /* ------------------------------------------------------------ gift points */
  function renderGift() {
    var host = document.getElementById('jc-store-gift');
    if (!host) return;
    if (!session) {
      host.innerHTML = '<p class="jc-gift-note">سجّل الدخول عشان تبعت نقاط أو تستقبلها.</p>';
      return;
    }
    host.innerHTML = ''
      + '<div class="jc-gift-note">اسم المستخدم بتاعك: <strong style="color:#a5f3fc">' + (username ? '@' + esc(username) : 'لسه مفيش') + '</strong></div>'
      + '<div class="jc-gift-row"><input id="jc-claim-input" placeholder="اختار اسم مستخدم (3-20 حرف إنجليزي وأرقام و _)" value="' + esc(username) + '" maxlength="20"><button type="button" id="jc-claim-btn">' + (username ? 'تغيير الاسم' : 'حفظ الاسم') + '</button></div>'
      + '<div class="jc-gift-row"><input id="jc-gift-to" placeholder="اسم المستخدم للمستلم"><input id="jc-gift-amount" type="number" min="10" max="500" step="5" placeholder="عدد النقاط (10-500)"><button type="button" id="jc-gift-btn">🎁 إرسال</button></div>'
      + '<div class="jc-gift-note">الحد الأدنى ١٠ نقاط والأقصى ٥٠٠ في المرة، والتحويل بيتم على السيرفر في خطوة واحدة.</div>';
    document.getElementById('jc-claim-btn').addEventListener('click', claimUsername);
    document.getElementById('jc-gift-btn').addEventListener('click', sendGift);
  }

  function claimUsername() {
    var input = document.getElementById('jc-claim-input');
    var btn = document.getElementById('jc-claim-btn');
    var value = String(input.value || '').trim().toLowerCase();
    var c = client();
    if (!c || !session) return;
    btn.disabled = true;
    c.rpc('jc_claim_username', { p_username: value }).then(function (res) {
      btn.disabled = false;
      var data = res && res.data || {};
      if (res && res.error) { note('مش قادر أحفظ الاسم دلوقتي.', true); return; }
      if (data.ok) { username = data.username; note('اسم المستخدم بقى @' + username + '.'); renderGift(); return; }
      note(data.error === 'taken' ? 'الاسم ده محجوز لحساب تاني.' :
        (data.error === 'invalid_username' ? 'الاسم لازم ٣-٢٠ حرف إنجليزي صغير أو أرقام أو _.' : 'مش قادر أحفظ الاسم دلوقتي.'), true);
    }).catch(function () { btn.disabled = false; note('مش قادر أحفظ الاسم دلوقتي.', true); });
  }

  function sendGift() {
    var to = String((document.getElementById('jc-gift-to') || {}).value || '').trim().replace(/^@/, '').toLowerCase();
    var amount = parseInt((document.getElementById('jc-gift-amount') || {}).value, 10);
    var btn = document.getElementById('jc-gift-btn');
    var c = client();
    if (!c || !session) return;
    if (!to || !isFinite(amount)) { note('اكتب اسم المستلم وعدد النقاط.', true); return; }
    if (amount < 10 || amount > 500) { note('عدد النقاط لازم بين ١٠ و٥٠٠.', true); return; }
    if (!window.confirm('تحويل ' + amount + ' نقطة إلى @' + to + '؟')) return;
    btn.disabled = true;
    c.rpc('jc_gift_points', {
      p_to_username: to, p_points: amount,
      p_idempotency_key: (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : 'gift-' + Date.now()
    }).then(function (res) {
      btn.disabled = false;
      var data = res && res.data || {};
      if (res && res.error) { note('التحويل مش متاح دلوقتي.', true); return; }
      if (data.ok) {
        var done = 'تم تحويل ' + data.sent + ' نقطة إلى @' + data.to + '. رصيدك بقى ' + data.balance + ' نقطة.';
        note(done);
        if (window.JCStore) {
          // the store re-renders when the balance changes and rewrites the status
          // line, so the confirmation is restored after that refresh lands
          window.JCStore.load().then(function () { refresh(); setTimeout(function () { note(done); }, 900); });
        }
        return;
      }
      note(data.error === 'insufficient_points' ? 'رصيدك مش كفاية للتحويل ده.' :
        (data.error === 'recipient_not_found' ? 'مفيش حساب بالاسم ده.' :
        (data.error === 'self_gift' ? 'مش ممكن تحوّل لنفسك.' :
        (data.error === 'invalid_amount' ? 'عدد النقاط لازم بين ١٠ و٥٠٠.' : 'التحويل مش متاح دلوقتي.'))), true);
    }).catch(function () { btn.disabled = false; note('التحويل مش متاح دلوقتي.', true); });
  }

  /* ------------------------------------------------------- favourite genres */
  function renderGenres() {
    var host = document.getElementById('jc-store-genres');
    if (!host) return;
    if (!session) { host.innerHTML = '<p class="jc-gift-note">سجّل الدخول عشان تحفظ الأنواع المفضلة وتوصلك تنبيهات.</p>'; return; }
    host.innerHTML = '<div class="jc-genre-chips">' + GENRES.map(function (g) {
      return '<button type="button" class="jc-genre-chip" data-genre="' + g.id + '" aria-pressed="' + (genres.indexOf(g.id) >= 0) + '">' + g.name + '</button>';
    }).join('') + '</div><button type="button" class="jc-x-btn" id="jc-genre-save" style="max-width:200px">حفظ الأنواع المفضلة</button>';
    host.querySelectorAll('[data-genre]').forEach(function (chip) {
      chip.addEventListener('click', function () {
        var id = parseInt(chip.getAttribute('data-genre'), 10);
        var on = chip.getAttribute('aria-pressed') === 'true';
        chip.setAttribute('aria-pressed', on ? 'false' : 'true');
        if (on) genres = genres.filter(function (g) { return g !== id; });
        else if (genres.length < 12) genres.push(id);
      });
    });
    document.getElementById('jc-genre-save').addEventListener('click', function () {
      var c = client();
      if (!c || !session) return;
      c.rpc('jc_save_favorite_genres', { p_genre_ids: genres }).then(function (res) {
        var data = res && res.data || {};
        note(data.ok ? 'اتحفظت الأنواع المفضلة. أي عمل جديد في الأنواع دي هيوصلك في الجرس.' : 'مش قادر أحفظ الأنواع دلوقتي.', !data.ok);
      }).catch(function () { note('مش قادر أحفظ الأنواع دلوقتي.', true); });
    });
  }

  function refresh() {
    var c = client();
    if (!c) return Promise.resolve();
    return c.auth.getSession().then(function (res) {
      session = res && res.data && res.data.session || null;
      return Promise.all([
        c.from('jc_store_items').select('item_type,item_id,label,price').eq('active', true),
        session ? c.from('jc_store_owned_items').select('item_type,item_id').eq('user_id', session.user.id) : Promise.resolve({ data: [] }),
        window.JCVipSpace ? window.JCVipSpace.load().catch(function () { return null; }) : Promise.resolve(null),
        session ? c.from('jc_usernames').select('username').eq('user_id', session.user.id) : Promise.resolve({ data: [] }),
        session ? c.from('jc_favorite_genres').select('genre_ids').eq('user_id', session.user.id) : Promise.resolve({ data: [] })
      ]).then(function (out) {
        catalogue = Array.isArray(out[0].data) ? out[0].data : [];
        owned = Array.isArray(out[1].data) ? out[1].data : [];
        appearance = (out[2] && out[2].doc && out[2].doc.appearance) || {};
        username = (out[3] && out[3].data && out[3].data[0] && out[3].data[0].username) || '';
        genres = (out[4] && out[4].data && out[4].data[0] && Array.isArray(out[4].data[0].genre_ids)) ? out[4].data[0].genre_ids.slice() : [];
        renderBanners(); renderAnimated(); renderGift(); renderGenres();
      });
    }).catch(function () { renderBanners(); renderAnimated(); });
  }

  function boot() {
    if (!document.getElementById('jc-store-banner-grid') && !document.getElementById('jc-store-anim-grid')
      && !document.getElementById('jc-store-gift') && !document.getElementById('jc-store-genres')) return;
    css();
    if (window.JC_FRAMES && window.JC_FRAMES.manifest) {
      window.JC_FRAMES.manifest().then(refresh, refresh);
    } else refresh();
    window.addEventListener('jc-store-ready', function () { refresh(); });
    window.addEventListener('jc-vip-auth-change', function () { refresh(); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.JCStore2 = { refresh: refresh, animated: ANIMATED, banners: BANNER_ART };
})();
