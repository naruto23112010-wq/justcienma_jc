/* JustCinema — cosmetic store and profile appearance sync. */
(function () {
  'use strict';
  var CACHE_KEY = 'jc_store_owned_cache_v1';
  var THEME_PRICES = { ocean: 50, crimson: 50, violet: 70, emerald: 70, amber: 70 };
  /* The eleven frames with no PNG artwork are drawn rings; these are the same
     palettes the profile renderer uses, so the card shows the real colours. */
  var FRAME_PALETTE = {
    silver: ['#4b5563', '#cbd5e1', '#ffffff', '#94a3b8', '#e2e8f0'],
    king: ['#7c2d12', '#f59e0b', '#fff7cc', '#fde68a', '#fde047'],
    gold: ['#7c2d12', '#f59e0b', '#fff7cc', '#fcd34d', '#fbbf24'],
    princess: ['#9d174d', '#f9a8d4', '#fff1f2', '#fbcfe8', '#f472b6'],
    neon: ['#0e7490', '#22d3ee', '#f0abfc', '#a855f7', '#22d3ee'],
    fire: ['#7f1d1d', '#ea580c', '#fde68a', '#fbbf24', '#f97316'],
    emerald: ['#065f46', '#10b981', '#d1fae5', '#6ee7b7', '#10b981'],
    snow: ['#0369a1', '#7dd3fc', '#f0f9ff', '#e0f2fe', '#7dd3fc'],
    flowers: ['#9f1239', '#fb7185', '#fff1f2', '#fecdd3', '#fb7185'],
    rainbow: ['#7c3aed', '#f97316', '#facc15', '#22c55e', '#a855f7'],
    galaxy: ['#1e1b4b', '#6d28d9', '#22d3ee', '#c4b5fd', '#8b5cf6']
  };
  var state = { ready: false, available: false, signedIn: false, userId: '', vip: false, owned: [], balance: 0, error: '' };
  var loading = null;
  var clientRef = null;

  function client() {
    if (clientRef) return clientRef;
    if (window.JCVip && typeof window.JCVip.client === 'function') clientRef = window.JCVip.client();
    return clientRef;
  }
  function uuid() {
    try { if (window.crypto && crypto.randomUUID) return crypto.randomUUID(); } catch (e) {}
    return 'jc-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 12);
  }
  function cacheOwned() {
    try {
      var raw = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
      return raw && raw.userId === state.userId && Array.isArray(raw.items) ? raw.items : [];
    } catch (e) { return []; }
  }
  function writeCache() {
    try { localStorage.setItem(CACHE_KEY, JSON.stringify({ userId: state.userId, items: state.owned })); } catch (e) {}
  }
  /* An animated frame is sold as its own item but carries the artwork it
     animates, so owning the animated version means owning that frame. */
  var ANIM_BASE = { anim_lion: 'lion', anim_phoenix: 'phoenixred', anim_ring: 'ringglow' };
  function has(type, id) {
    if (state.owned.some(function (row) { return row.item_type === type && row.item_id === id; })) return true;
    if (type !== 'frame') return false;
    return Object.keys(ANIM_BASE).some(function (key) {
      return ANIM_BASE[key] === id && state.owned.some(function (row) { return row.item_type === 'frame' && row.item_id === key; });
    });
  }
  function emit() {
    try { window.dispatchEvent(new CustomEvent('jc-store-ready', { detail: state })); } catch (e) {}
  }
  function session() {
    var c = client();
    if (!c || !c.auth) return Promise.resolve(null);
    return c.auth.getSession().then(function (r) { return r && r.data && r.data.session || null; }).catch(function () { return null; });
  }
  function persistAppearance(patch) {
    if (!window.JCVipSpace) return Promise.resolve(false);
    return window.JCVipSpace.load().then(function (result) {
      var doc = result && result.doc ? result.doc : window.JCVipSpace.blank();
      doc.appearance = Object.assign({}, doc.appearance || {}, patch || {});
      return window.JCVipSpace.save(doc);
    }).catch(function () { return false; });
  }
  function restoreAppearance() {
    if (!window.JCVipSpace) return Promise.resolve(false);
    return window.JCVipSpace.load().then(function (result) {
      var appearance = result && result.doc && result.doc.appearance || {};
      if (appearance.theme && window.JC_THEMES_STORE && canUseTheme(appearance.theme)) {
        window.JC_THEMES_STORE.apply(appearance.theme, false);
      }
      if (appearance.frameId && window.JC_FRAMES) {
        var frame = (window.JC_FRAMES.list || []).find(function (x) { return x.id === appearance.frameId; });
        if (frame && (frame.tier === 'free' || (frame.tier === 'vip' && state.vip) || has('frame', frame.id))) {
          window.JC_FRAMES.set(frame.id);
        }
      }
      return true;
    }).catch(function () { return false; });
  }
  function load() {
    if (loading) return loading;
    loading = (async function () {
      var c = client();
      var s = await session();
      state.signedIn = Boolean(s && s.user);
      state.userId = s && s.user ? String(s.user.id) : '';
      state.vip = false;
      state.owned = [];
      state.balance = 0;
      state.available = false;
      state.error = '';
      if (!state.signedIn) {
        try { localStorage.removeItem(CACHE_KEY); } catch (e) {}
        state.ready = true;
        emit();
        return state;
      }
      try {
        if (window.JCVip && window.JCVip.status) {
          var vip = await window.JCVip.status();
          state.vip = Boolean(vip && vip.vip);
        }
      } catch (error) { /* a VIP check must not hide the balance */ }
      // The balance is the account's, not the store's: read it on its own so a
      // store that cannot load ownership still shows the real points.
      try {
        var points = await c.from('jc_points_overview').select('balance').limit(1);
        if (!points.error && Array.isArray(points.data) && points.data[0]) state.balance = Number(points.data[0].balance || 0);
      } catch (error) { /* keep 0 */ }
      try {
        var owned = await c.from('jc_store_owned_items').select('item_type,item_id,created_at').eq('user_id', state.userId);
        if (owned.error) throw owned.error;
        state.owned = Array.isArray(owned.data) ? owned.data : [];
        state.available = true;
        writeCache();
        await restoreAppearance();
      } catch (error) {
        state.error = String(error && error.message || 'store_unavailable');
        state.available = false;
        state.owned = cacheOwned();
      }
      state.ready = true;
      emit();
      return state;
    })().finally(function () { loading = null; });
    return loading;
  }
  function canUseTheme(id) { return Boolean(state.vip || has('theme', id)); }
  function canUseFrame(frame) {
    if (!frame) return false;
    if (frame.tier === 'free') return true;
    if (frame.tier === 'vip') return Boolean(state.vip);
    return has('frame', frame.id);
  }
  async function purchase(type, id) {
    try {
      var c = client();
      var s = await session();
      if (!s || !s.user) return { ok: false, error: 'sign_in_required' };
      if (!state.available) return { ok: false, error: 'store_unavailable' };
      var result = await c.rpc('jc_store_purchase', {
        p_item_type: type, p_item_id: id, p_idempotency_key: uuid()
      });
      if (result.error) return { ok: false, error: String(result.error.message || 'purchase_failed') };
      var data = result.data || {};
      if (data.ok !== true) return data;
      loading = null;
      await load();
      return data;
    } catch (error) {
      return { ok: false, error: String(error && error.message || 'purchase_failed') };
    }
  }
  async function applyTheme(id) {
    if (!canUseTheme(id) || !window.JC_THEMES_STORE) return false;
    window.JC_THEMES_STORE.apply(id, true);
    await persistAppearance({ theme: id });
    return true;
  }
  async function applyFrame(id) {
    var frames = window.JC_FRAMES && window.JC_FRAMES.list || [];
    var frame = frames.find(function (x) { return x.id === id; });
    if (!canUseFrame(frame)) return false;
    if (window.JC_FRAMES) window.JC_FRAMES.set(id);
    // picking an ordinary frame drops the animation, or the animated frame the
    // account owns would keep re-asserting itself on every load
    await persistAppearance({ frameId: id, frameAnim: '' });
    return true;
  }

  function addNav() {
    var drawer = document.querySelector('.drawer');
    if (drawer && window.JCDrawer) {
      // One registry owns the drawer: adding an entry that is already there is
      // a no-op, so running this twice cannot duplicate anything.
      window.JCDrawer.add({ key: 'store', href: 'store.html', label: '🛍️ متجر JustCinema' });
      window.JCDrawer.add({ key: 'roulette', href: 'roulette.html', label: '🎲 اختارلي فيلم' });
    } else if (drawer && !drawer.querySelector('[data-jc-store-link]')) {
      var link = document.createElement('a');
      link.href = 'store.html'; link.setAttribute('data-jc-store-link', '1');
      link.textContent = '🛍️ متجر JustCinema';
      var lists = drawer.querySelector('a[href="lists.html"]');
      if (lists && lists.parentNode) lists.parentNode.insertBefore(link, lists.nextSibling);
      else drawer.appendChild(link);
      var roulette = document.createElement('a');
      roulette.href = 'roulette.html'; roulette.textContent = '🎲 اختارلي فيلم';
      drawer.appendChild(roulette);
    }
    var actions = document.querySelector('.profile-top-actions');
    if (actions && !actions.querySelector('[data-jc-store-link]')) {
      var a = document.createElement('a');
      a.className = 'btn'; a.href = 'store.html'; a.setAttribute('data-jc-store-link', '1'); a.textContent = '🛍️ المتجر';
      actions.appendChild(a);
    }
  }

  function renderStore() {
    var themeHost = document.getElementById('jc-store-themes-grid');
    var frameHost = document.getElementById('jc-store-frames-grid');
    var hosts = [themeHost, frameHost].filter(Boolean);
    var status = document.getElementById('jc-store-status');
    var balance = document.getElementById('jc-store-balance');
    if (!hosts.length) return;
    if (balance) balance.textContent = state.signedIn ? Number(state.balance || 0).toLocaleString('ar-EG') + ' نقطة' : 'سجّل الدخول لعرض رصيدك';
    if (!state.signedIn) {
      if (status) status.textContent = 'سجّل الدخول من صفحة بروفايلاتي عشان تشتري وتحتفظ بمقتنياتك.';
    } else if (!state.available) {
      if (status) status.textContent = 'المتجر جاهز للعرض، لكن شراء العناصر بالنقاط محتاج تشغيل تحديث قاعدة البيانات المرفق مع التطوير.';
    } else if (status) status.textContent = state.vip ? 'عضوية VIP بتفتح كل الثيمات وفريمات VIP تلقائيًا.' : 'اختار العنصر، جرّب معاينته، وبعدها أكّد الشراء بالنقاط.';
    var themes = window.JC_THEMES || {};
    var frames = window.JC_FRAMES && window.JC_FRAMES.list || [];
    var themeCards = [];
    var frameCards = [];
    Object.keys(themes).forEach(function (id) {
      if (id === 'dark') return;
      var th = themes[id], price = THEME_PRICES[id] || 70;
      var owned = has('theme', id), included = state.vip;
      var locked = !owned && !included;
      themeCards.push(productCard('theme', id, th.label, 'ثيم للموقع', price, owned, included,
        th.swatch && th.swatch.bg || '#100b20', th.swatch && th.swatch.surface || '#17132a',
        th.swatch && th.swatch.accent || '#a78bfa', locked));
    });
    frames.forEach(function (frame) {
      if (frame.tier === 'free') return;
      var price = frame.tier === 'points' ? Number(frame.price || 0) : 0;
      var owned = has('frame', frame.id), included = frame.tier === 'vip' && state.vip;
      var locked = frame.tier === 'vip' ? !state.vip : (!owned && frame.tier === 'points');
      var colours = frameColours(frame.id);
      frameCards.push(productCard('frame', frame.id, frame.label, 'إطار صورة البروفايل', price, owned, included,
        colours[0], colours[1], colours[2], locked));
    });
    if (themeHost) themeHost.innerHTML = themeCards.join('') || '<p class="jc-store-empty">مفيش ثيمات متاحة حاليًا.</p>';
    if (frameHost) frameHost.innerHTML = frameCards.join('') || '<p class="jc-store-empty">مفيش إطارات متاحة حاليًا.</p>';
    hosts.forEach(function (host) {
      host.querySelectorAll('[data-store-action]').forEach(function (button) {
        button.addEventListener('click', function () { onStoreAction(button); });
      });
    });
    reportMissingArt();
  }
  /* A frame whose artwork 404s is a content problem, not a styling one: name it
     in the section instead of letting it look like every other ring. */
  function reportMissingArt() {
    var host = document.getElementById('jc-store-frames-grid');
    if (!host) return;
    var broken = host.querySelectorAll('.jc-sp-frame-broken');
    var old = document.getElementById('jc-store-art-warning');
    if (!broken.length) { if (old) old.remove(); return; }
    var names = [];
    broken.forEach(function (el) {
      var card = el.closest('.jc-store-card');
      var strong = card && card.querySelector('strong');
      if (strong) names.push(strong.textContent.trim());
    });
    if (!old) {
      old = document.createElement('p');
      old.id = 'jc-store-art-warning';
      old.style.cssText = 'margin:8px 0 0;font:800 .74rem system-ui;color:#fca5a5';
      host.parentNode.insertBefore(old, host);
    }
    old.textContent = 'صورة الإطار ناقصة على السيرفر: ' + names.join('، ');
  }

  function frameColours(id) {
    var map = {
      gold: ['#7c2d12','#f59e0b','#fff7cc'], princess: ['#9d174d','#f9a8d4','#fff1f2'],
      neon: ['#0e7490','#22d3ee','#a855f7'], fire: ['#7f1d1d','#ea580c','#fde68a'],
      emerald: ['#065f46','#10b981','#d1fae5'], snow: ['#0369a1','#7dd3fc','#f0f9ff'],
      flowers: ['#9f1239','#fb7185','#fff1f2'], rainbow: ['#7c3aed','#f97316','#22c55e'],
      galaxy: ['#1e1b4b','#6d28d9','#22d3ee'], ringglow: ['#334155','#94a3b8','#f8fafc'],
      retro: ['#334155','#94a3b8','#f8fafc'], suits: ['#111827','#f87171','#ffffff'],
      cloud: ['#bae6fd','#ffffff','#60a5fa'], ice: ['#0e7490','#cffafe','#ffffff'],
      smoke: ['#7c2d12','#ea580c','#fbbf24'], glitter: ['#64748b','#f8fafc','#e2e8f0']
    };
    return map[id] || ['#25233f','#8b5cf6','#c4b5fd'];
  }
  /* A frame card shows the frame a buyer actually gets: the supplied artwork
     when the manifest has it, and the frame's own drawn ring when it does not.
     An artwork file that fails to load says so instead of quietly turning into
     the same generic ring as everything else. */
  function framePreview(frame, bg, surface, accent) {
    var avatar = '<span class="jc-sp-frame-avatar"><svg viewBox="0 0 24 24" aria-hidden="true" width="34" height="34">'
      + '<circle cx="12" cy="8.5" r="4" fill="#cbd5e1"/><path d="M3.5 21c0-4.4 3.8-7.2 8.5-7.2s8.5 2.8 8.5 7.2z" fill="#cbd5e1"/></svg></span>';
    if (frame && frame.art) {
      var art = String(frame.art);
      var webp = art.replace(/\.png$/i, '.webp');
      return '<span class="jc-sp-frame" data-frame-art="' + esc(art) + '">' + avatar
        + '<picture><source srcset="' + esc(webp) + '" type="image/webp">'
        + '<img class="jc-sp-frame-art" src="' + esc(art) + '" alt="" loading="lazy" '
        + 'onerror="this.style.display=\'none\';this.closest(\'.jc-sp-frame\').classList.add(\'jc-sp-frame-broken\')">'
        + '</picture></span>';
    }
    var palette = FRAME_PALETTE[(frame && frame.id) || ''] || [bg, surface, accent];
    var ring = 'conic-gradient(' + palette.concat([palette[0]]).join(',') + ')';
    return '<span class="jc-sp-frame jc-sp-frame-drawn" style="--ring:' + ring + '">' + avatar + '</span>';
  }

  function productCard(type, id, title, subtitle, price, owned, included, bg, surface, accent, locked) {
    var stateText = included ? 'متاح مع VIP' : (owned ? 'في مجموعتك' : (type === 'frame' && locked && !price ? 'VIP فقط' : (locked ? price + ' نقطة' : 'متاح')));
    var frameObj = type === 'frame' ? ((window.JC_FRAMES && window.JC_FRAMES.list || []).find(function (x) { return x.id === id; }) || { id: id }) : null;
    var preview = type === 'theme'
      ? '<span class="jc-store-theme-preview" style="--p-bg:'+bg+';--p-surface:'+surface+';--p-accent:'+accent+'"></span>'
      : framePreview(frameObj, bg, surface, accent);
    var action = included || owned ? 'apply' : (locked && price > 0 ? 'buy' : 'locked');
    if (action === 'buy' && !state.signedIn) action = 'signin';
    else if (action === 'buy' && !state.available) action = 'locked';
    var label = included || owned ? 'تفعيل' : (action === 'buy' ? 'شراء بالنقاط' : (action === 'signin' ? 'سجّل الدخول' : (state.available ? 'مقفول' : 'قريبًا')));
    var meta = type === 'theme' ? price + ' نقطة' : (price ? price + ' نقطة' : 'عضوية VIP');
    return '<article class="jc-store-card" data-item-type="'+type+'" data-item-id="'+id+'">'
      + '<div class="jc-store-art">'+preview+'<span class="jc-store-kind">'+(type === 'theme' ? 'THEME' : 'PROFILE')+'</span></div>'
      + '<div class="jc-store-info"><strong>'+esc(title)+'</strong><small>'+esc(subtitle)+'</small><span class="jc-store-price">'+esc(stateText === 'في مجموعتك' ? 'مملوك بالفعل' : stateText)+'</span></div>'
      + '<div class="jc-store-actions"><span>'+esc(meta)+'</span><button type="button" data-store-action="'+action+'" data-type="'+type+'" data-id="'+id+'" '+(action === 'locked' ? 'disabled' : '')+'>'+label+'</button>'
      + '<button type="button" class="jc-store-preview-btn" data-store-action="preview" data-type="'+type+'" data-id="'+id+'">معاينة</button>' + '</div></article>';
  }
  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c];
    });
  }
  async function onStoreAction(button) {
    var action = button.getAttribute('data-store-action');
    var type = button.getAttribute('data-type');
    var id = button.getAttribute('data-id');
    if (action === 'signin') { window.location.href = 'my-profiles.html'; return; }
    if (action === 'preview') {
      if (type === 'theme' && window.JC_THEMES_STORE) window.JC_THEMES_STORE.preview(id);
      var status = document.getElementById('jc-store-status');
      if (status) status.textContent = 'دي معاينة مؤقتة. اضغط تفعيل أو ارجع للثيم الحالي عشان تحفظ اختيارك.';
      return;
    }
    if (action === 'apply') {
      var ok = type === 'theme' ? await applyTheme(id) : await applyFrame(id);
      var statusEl = document.getElementById('jc-store-status');
      if (statusEl) statusEl.textContent = ok ? 'تم تفعيل العنصر على البروفايل النشط.' : 'العنصر ده مش متاح على حسابك.';
      return;
    }
    if (action === 'buy') {
      var product = type === 'theme' ? ((window.JC_THEMES || {})[id] || {}).label : ((window.JC_FRAMES && window.JC_FRAMES.list || []).find(function (x) { return x.id === id; }) || {}).label;
      var cost = type === 'theme' ? (THEME_PRICES[id] || 70) : Number(((window.JC_FRAMES && window.JC_FRAMES.list || []).find(function (x) { return x.id === id; }) || {}).price || 0);
      if (!window.confirm('تأكيد شراء ' + (product || 'العنصر') + ' مقابل ' + cost + ' نقطة؟')) return;
      button.disabled = true;
      var result = await purchase(type, id);
      button.disabled = false;
      var statusBuy = document.getElementById('jc-store-status');
      if (statusBuy) statusBuy.textContent = result.ok ? 'تم الشراء بنجاح! تقدر تفعّل العنصر دلوقتي.' :
        (result.error === 'insufficient_points' ? 'رصيدك من النقاط مش كفاية.' :
        result.error === 'sign_in_required' ? 'سجّل الدخول الأول.' :
        'الشراء مش متاح حاليًا. اتأكد إن تحديث المتجر اتطبق على قاعدة البيانات.');
      renderStore();
    }
  }
  function boot() {
    addNav();
    // The account's VIP flag and owned items are what the frame and cover
    // renderers read on every page, not only where the store's own grids are,
    // so the state loads wherever this file is included.
    load();
    if (!document.getElementById('jc-store-themes-grid') && !document.getElementById('jc-store-frames-grid')) return;
    Promise.all([
      window.JC_FRAMES && window.JC_FRAMES.manifest ? window.JC_FRAMES.manifest() : Promise.resolve(),
      load()
    ]).then(renderStore);
  }

  window.JCStore = {
    load: load,
    purchase: purchase,
    applyTheme: applyTheme,
    applyFrame: applyFrame,
    isOwned: has,
    canUseTheme: canUseTheme,
    canUseFrame: canUseFrame,
    state: function () { return state; },
    themePrices: THEME_PRICES
  };
  window.addEventListener('jc-vip-status-updated', function () { loading = null; load(); });
  window.addEventListener('jc-vip-auth-change', function () { loading = null; load(); });
  window.addEventListener('jc-store-ready', function () {
    if (window.JC_FRAMES && window.JC_FRAMES.paint) window.JC_FRAMES.paint(state.vip);
    if (window.JC_THEMES_STORE && window.JC_THEMES_STORE.mount) window.JC_THEMES_STORE.mount();
    renderStore();
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
