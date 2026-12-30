/* JustCinema account cosmetics that live outside the store page: the cover
 * behind the profile card, the title pinned to the top of the home page, the
 * animation on a bought animated frame, and the alert bell for favourite genres.
 *
 * Everything is read from the account's own appearance document and its own
 * rows, so a signed-out visitor sees none of it.
 */
(function () {
  'use strict';

  var ANIM_CLASS = { shimmer: 'jc-anim-shimmer', flare: 'jc-anim-flare', spin: 'jc-anim-spin' };
  var COVERS = {
    nightcity: 'linear-gradient(120deg,#0b1024 0%,#1e1b4b 38%,#0e7490 68%,#0b1024 100%)',
    sunset:    'linear-gradient(120deg,#2b1055 0%,#c2410c 45%,#f59e0b 70%,#7c2d12 100%)',
    goldcover: 'linear-gradient(120deg,#1c1917 0%,#a16207 40%,#fbbf24 62%,#78350f 100%)'
  };

  var appearance = {};
  var owned = [];
  var session = null;
  var titles = {};
  var alerts = [];
  var clientRef = null;

  function client() {
    if (clientRef) return clientRef;
    if (window.JCVip && typeof window.JCVip.client === 'function') clientRef = window.JCVip.client();
    return clientRef;
  }
  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function owns(type, id) {
    return owned.some(function (r) { return r.item_type === type && r.item_id === id; });
  }

  function css() {
    if (document.getElementById('jc-cosmetics-style')) return;
    var st = document.createElement('style');
    st.id = 'jc-cosmetics-style';
    st.textContent = ''
      /* the cover sits behind the profile card, not over it */
      /* the profile card sets position:relative on all its children, so the cover
         has to win that rule to stay behind them */
      + '.gate-profile>.jc-card-cover,.p-card>.jc-card-cover{position:absolute!important;inset:0 0 auto 0!important;'
      + 'height:48%!important;width:100%!important;display:block!important;border-radius:22px 22px 0 0;opacity:.9;pointer-events:none;'
      + 'z-index:0!important;mask:linear-gradient(#000 45%,#0000)}'
      + '.gate-profile{position:relative;overflow:hidden}'
      + '.gate-profile>*{position:relative;z-index:1}'
      + '.jc-pinned-row{margin:16px 0 4px;padding:14px 16px;border-radius:18px;border:1px solid #ffffff1f;'
      + 'background:linear-gradient(120deg,#1b1733,#0d0b18);display:flex;align-items:center;gap:12px;flex-wrap:wrap}'
      + '.jc-pinned-row .jc-pin-eyebrow{font:900 .62rem system-ui;letter-spacing:.14em;color:#a9a3bd}'
      + '.jc-pinned-title{font:900 1rem system-ui;padding:6px 14px;border-radius:999px;color:#231200;'
      + 'background:linear-gradient(135deg,#fbbf24,#f97316)}'
      + '.jc-bell{position:relative;border:1px solid #ffffff26;background:#141228;color:#e8e4ff;border-radius:999px;'
      + 'width:34px;height:34px;display:grid;place-items:center;cursor:pointer;font-size:1rem}'
      + '.jc-bell-count{position:absolute;top:-4px;right:-4px;min-width:17px;height:17px;border-radius:999px;background:#ef4444;color:#fff;'
      + 'font:900 .58rem system-ui;display:grid;place-items:center;padding:0 4px}'
      + '.jc-bell-panel{position:fixed;top:64px;inset-inline-end:12px;width:min(340px,calc(100vw - 24px));max-height:70vh;overflow:auto;z-index:9000;'
      + 'background:#12101f;border:1px solid #ffffff26;border-radius:16px;box-shadow:0 24px 60px #000a;padding:12px}'
      + '.jc-bell-panel h3{margin:2px 0 10px;font:900 .92rem system-ui;color:#f4f2ff}'
      + '.jc-bell-item{display:grid;gap:3px;padding:9px 10px;border-radius:11px;background:#1a1730;margin-bottom:7px}'
      + '.jc-bell-item strong{font:900 .84rem system-ui;color:#fde68a}'
      + '.jc-bell-item small{font:700 .68rem system-ui;color:#a9a3bd}'
      + '.jc-bell-empty{font:700 .76rem system-ui;color:#a9a3bd}'
      /* the animation the animated frame tier sells, on the real painted frame */
      + '.jc-bandwrap.jc-anim-shimmer>.jc-band{animation:jcCosShimmer 3.2s ease-in-out infinite}'
      + '@keyframes jcCosShimmer{0%,100%{filter:brightness(1) drop-shadow(0 0 4px #ffd98055)}50%{filter:brightness(1.35) drop-shadow(0 0 16px #ffd980cc)}}'
      + '.jc-bandwrap.jc-anim-flare>.jc-band{animation:jcCosFlare 2.4s ease-in-out infinite}'
      + '@keyframes jcCosFlare{0%,100%{transform:scale(1) rotate(-1deg);filter:brightness(1)}50%{transform:scale(1.07) rotate(1deg);filter:brightness(1.3) saturate(1.35)}}'
      + '.jc-bandwrap.jc-anim-spin>.jc-band{animation:jcCosSpin 9s linear infinite}'
      + '@keyframes jcCosSpin{to{transform:rotate(360deg)}}'
      + '@media(prefers-reduced-motion:reduce){.jc-bandwrap>.jc-band{animation:none!important}}';
    document.head.appendChild(st);
  }

  /* --------------------------------------------------------- profile cover */
  function paintCover() {
    var cards = document.querySelectorAll('#jc-profile-gate .gate-profile, .profiles-grid .p-card');
    var cover = appearance.banner && owns('banner', appearance.banner) ? COVERS[appearance.banner] : '';
    Array.prototype.forEach.call(cards, function (card) {
      var existing = card.querySelector('.jc-card-cover');
      if (!cover) { if (existing) existing.remove(); return; }
      if (existing) { existing.style.background = cover; return; }
      var el = document.createElement('span');
      el.className = 'jc-card-cover';
      el.style.background = cover;
      card.insertBefore(el, card.firstChild);
    });
  }

  /* ---------------------------------------------------------- pinned title */
  function paintPinned() {
    var main = document.querySelector('main');
    if (!main) return;
    var existing = document.getElementById('jc-pinned-row');
    var id = appearance.pinnedTitle;
    if (!id || !owns('title', id)) { if (existing) existing.remove(); return; }
    var label = titles[id] || 'لقب';
    if (existing) { existing.querySelector('.jc-pinned-title').textContent = label; return; }
    var row = document.createElement('section');
    row.id = 'jc-pinned-row';
    row.className = 'jc-pinned-row';
    row.innerHTML = '<span class="jc-pin-eyebrow">📌 اللقب المثبت</span>'
      + '<span class="jc-pinned-title">' + esc(label) + '</span>'
      + '<a href="store.html" style="margin-inline-start:auto;font:800 .72rem system-ui;color:#7dd3fc;text-decoration:none">تغيير اللقب ↗</a>';
    main.insertBefore(row, main.firstChild);
  }

  /* ------------------------------------------------------- animated frames */
  /* The animated tier animates the artwork the frame already ships with. Only
     the frame worn on an avatar moves: the picker's previews stay still. */
  var ANIM_BASE = { shimmer: { base: 'lion', item: 'anim_lion' }, flare: { base: 'phoenixred', item: 'anim_phoenix' }, spin: { base: 'ringglow', item: 'anim_ring' } };

  function paintFrameAnim() {
    var anim = appearance.frameAnim;
    var spec = anim && ANIM_BASE[anim];
    var ownedAnim = spec && owns('frame', spec.item);
    // the base artwork is not itself owned, so the frame renderer must be told
    // to wear it whenever the animated version is the one on the account
    if (ownedAnim && window.JC_FRAMES && typeof window.JC_FRAMES.set === 'function') {
      if (window.JC_FRAMES.chosen && window.JC_FRAMES.chosen() !== spec.base) window.JC_FRAMES.set(spec.base);
    }
    var wraps = document.querySelectorAll('.jc-bandwrap');
    Array.prototype.forEach.call(wraps, function (wrap) {
      var inPicker = wrap.closest('#jc-frames-panel');
      Object.keys(ANIM_CLASS).forEach(function (key) { wrap.classList.remove(ANIM_CLASS[key]); });
      if (inPicker || !ownedAnim) return;
      wrap.classList.add(ANIM_CLASS[anim]);
    });
  }

  /* ------------------------------------------------------------- the bell */
  function bellHost() {
    var host = document.querySelector('.topbar .top-actions');
    if (host) return host;
    host = document.querySelector('.profile-top-actions');
    if (host) return host;
    return null;
  }

  function paintBell() {
    if (!session) return;
    var host = bellHost();
    if (!host) return;
    var btn = document.getElementById('jc-alert-bell');
    if (!btn) {
      btn = document.createElement('button');
      btn.id = 'jc-alert-bell';
      btn.className = 'jc-bell';
      btn.type = 'button';
      btn.setAttribute('aria-label', 'تنبيهات الأعمال الجديدة');
      btn.innerHTML = '🔔<span class="jc-bell-count" id="jc-bell-count" hidden>0</span>';
      btn.addEventListener('click', toggleBell);
      host.appendChild(btn);
    }
    var unread = alerts.filter(function (a) { return !a.read_at; }).length;
    var count = document.getElementById('jc-bell-count');
    if (count) { count.textContent = String(unread); count.hidden = unread === 0; }
  }

  function toggleBell() {
    var panel = document.getElementById('jc-bell-panel');
    if (panel) { panel.remove(); return; }
    panel = document.createElement('div');
    panel.id = 'jc-bell-panel';
    panel.className = 'jc-bell-panel';
    panel.innerHTML = '<h3>🔔 تنبيهات الأعمال الجديدة</h3>' + (alerts.length
      ? alerts.map(function (a) {
          var when = '';
          try { when = new Date(a.created_at).toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' }); } catch (e) {}
          return '<div class="jc-bell-item"><strong>' + esc(a.title) + '</strong><small>نوع من الأنواع اللي اخترتها • ' + esc(when) + '</small></div>';
        }).join('')
      : '<p class="jc-bell-empty">مفيش تنبيهات لسه. اختار أنواعك المفضلة من المتجر وهيوصلك أي عمل جديد فيها.</p>');
    // Inline geometry: the panel is fixed to the viewport whatever a stylesheet says.
    panel.style.position = 'fixed';
    panel.style.top = '64px';
    panel.style.right = '12px';
    panel.style.left = 'auto';
    panel.style.zIndex = '9000';
    document.body.appendChild(panel);
    if (alerts.some(function (a) { return !a.read_at; })) {
      var c = client();
      var ids = alerts.filter(function (a) { return !a.read_at; }).map(function (a) { return a.id; });
      if (c) {
        c.from('jc_title_alerts').update({ read_at: new Date().toISOString() }).in('id', ids).then(function () {
          alerts = alerts.map(function (a) { return Object.assign({}, a, { read_at: a.read_at || new Date().toISOString() }); });
          paintBell();
        });
      }
    }
  }

  function refresh() {
    var c = client();
    if (!c) return Promise.resolve();
    return c.auth.getSession().then(function (res) {
      session = res && res.data && res.data.session || null;
      if (!session) { appearance = {}; owned = []; alerts = []; paintCover(); paintPinned(); return; }
      return Promise.all([
        window.JCVipSpace ? window.JCVipSpace.load().catch(function () { return null; }) : Promise.resolve(null),
        c.from('jc_store_owned_items').select('item_type,item_id').eq('user_id', session.user.id),
        c.from('jc_store_items').select('item_id,label').eq('item_type', 'title'),
        c.from('jc_title_alerts').select('id,title,created_at,read_at').eq('user_id', session.user.id).order('created_at', { ascending: false }).limit(30)
      ]).then(function (out) {
        appearance = (out[0] && out[0].doc && out[0].doc.appearance) || {};
        owned = Array.isArray(out[1].data) ? out[1].data : [];
        titles = {};
        (out[2].data || []).forEach(function (row) { titles[row.item_id] = row.label; });
        alerts = Array.isArray(out[3].data) ? out[3].data : [];
        paintCover(); paintPinned(); paintBell(); paintFrameAnim();
      });
    }).catch(function () {});
  }

  function boot() {
    css();
    refresh();
    window.addEventListener('jc-store-ready', function () { refresh(); setTimeout(paintFrameAnim, 400); });
    window.addEventListener('jc-cosmetics-updated', function () { refresh(); setTimeout(paintFrameAnim, 400); });
    // the frame renderer paints asynchronously; keep the animation attached
    var tries = 0;
    var timer = setInterval(function () {
      paintFrameAnim(); paintCover();
      if (++tries > 12) clearInterval(timer);
    }, 700);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.JCCosmetics = { refresh: refresh, covers: COVERS };
})();
