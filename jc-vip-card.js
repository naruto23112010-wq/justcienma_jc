/* JustCinema — VIP profile card.
 *
 * A VIP shapes their own profile card: how big the avatar sits, how round the
 * card is, whether the name sits under the avatar or beside it, the name's
 * style and colour, and where the VIP badge goes.
 *
 * The settings live in the profile's space document (jc-space.js), so they
 * follow the profile to any device, and they are painted on the two places a
 * profile card shows: the "مين بيتفرج؟" picker and the card on بروفاييلاتي.
 */
(function () {
  'use strict';

  var STYLE_ID = 'jc-vip-card-style';
  var CARDS_KEY = 'jc_cards_v1';
  var SIZES = { s: 68, m: 82, l: 100, xl: 118 };
  var RADII = { round: 26, soft: 18, sharp: 8 };
  var NAME_STYLES = ['plain', 'gradient', 'glow', 'outline'];
  var BADGE_POS = ['end', 'start', 'above', 'none'];

  var cardsByName = {};
  var ownCard = null;
  var painted = false;
  var vipState = null;

  function readJson(key) {
    try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) { return null; }
  }

  function writeJson(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* ignore */ }
  }

  function norm(value) {
    return String(value == null ? '' : value)
      .replace(/\(.*?\)/g, ' ')
      .replace(/[\u064B-\u065F\u0670]/g, '')
      .replace(/[^\p{L}\p{N}]+/gu, '')
      .toLowerCase();
  }

  function isKidsName(name) {
    var n = norm(name);
    return n === 'kids' || n === 'اطفال' || n === 'الاطفال';
  }

  function profileList() {
    var list = readJson('jc_profiles_list_v1');
    return Array.isArray(list) ? list.filter(function (p) { return p && p.name; }) : [];
  }

  /* ---------- defaults and normalising ---------- */

  function normaliseCard(raw) {
    var card = raw && typeof raw === 'object' ? raw : {};
    return {
      size: SIZES[card.size] ? card.size : 'm',
      radius: RADII[card.radius] ? card.radius : 'soft',
      layout: card.layout === 'row' ? 'row' : 'stack',
      nameStyle: NAME_STYLES.indexOf(card.nameStyle) >= 0 ? card.nameStyle : 'plain',
      nameColor: /^#[0-9a-f]{6}$/i.test(String(card.nameColor || '')) ? String(card.nameColor) : '#ffd166',
      badge: BADGE_POS.indexOf(card.badge) >= 0 ? card.badge : 'end'
    };
  }

  function isDefault(card) {
    var d = normaliseCard({});
    return ['size', 'radius', 'layout', 'nameStyle', 'nameColor', 'badge'].every(function (k) { return card[k] === d[k]; });
  }

  /* ---------- the card map (every profile on this account) ---------- */

  function loadCardMap() {
    var saved = readJson(CARDS_KEY);
    cardsByName = saved && typeof saved === 'object' ? saved : {};
  }

  function rememberCard(name, card) {
    if (!name) return;
    cardsByName[name] = normaliseCard(card);
    writeJson(CARDS_KEY, cardsByName);
  }

  /* On a new device the map is empty until each profile's own page is opened.
     One query fills it for every profile at once. */
  function refreshFromCloud() {
    if (!window.JCVipSpace) return Promise.resolve(false);
    var supabase = window.JCVip && window.JCVip.client ? window.JCVip.client() : null;
    if (!supabase) return Promise.resolve(false);
    return supabase.auth.getSession().then(function (res) {
      var user = res && res.data && res.data.session && res.data.session.user;
      if (!user) return false;
      return supabase.from('profiles').select('id,name').then(function (rows) {
        var profiles = (rows && rows.data) || [];
        if (!profiles.length) return false;
        return supabase.from('jc_profile_space').select('profile_id,data').then(function (space) {
          if (space && space.error) return false;
          var byId = {};
          ((space && space.data) || []).forEach(function (row) { byId[row.profile_id] = row.data; });
          var next = {};
          profiles.forEach(function (p) {
            var doc = byId[p.id];
            if (doc && doc.card && Object.keys(doc.card).length) next[p.name] = normaliseCard(doc.card);
          });
          cardsByName = next;
          writeJson(CARDS_KEY, cardsByName);
          return true;
        });
      });
    }).catch(function () { return false; });
  }

  /* ---------- painting ---------- */

  function css() {
    return ''
      + '[data-jc-card]{border-radius:var(--jc-card-radius,18px)!important}'
      /* avatar size: the frame keeps its own 1.4 ratio around the photo, so the
         gold ring and its ornaments stay centred whatever size is chosen */
      + '[data-jc-card]:not([data-jc-framed]) img[data-jc-av],[data-jc-card]:not([data-jc-framed]) .profile-monogram{'
      + 'width:var(--jc-av,82px)!important;height:var(--jc-av,82px)!important}'
      /* name */
      + '[data-jc-card] strong{color:var(--jc-name-color,#ffd166)}'
      + '[data-jc-card][data-jc-name="plain"] strong{color:var(--jc-name-color,#ffd166)}'
      + '[data-jc-card][data-jc-name="gradient"] strong{background:linear-gradient(96deg,var(--jc-name-color,#ffd166),#fff3c4 45%,var(--jc-name-color,#ffd166));'
      + '-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;color:transparent}'
      + '[data-jc-card][data-jc-name="glow"] strong{text-shadow:0 0 10px var(--jc-name-color,#ffd166),0 0 22px rgba(255,209,102,.45)}'
      + '[data-jc-card][data-jc-name="outline"] strong{-webkit-text-stroke:1px var(--jc-name-color,#ffd166);color:transparent}'
      /* badge position */
      + '[data-jc-card][data-jc-badge="end"] strong,[data-jc-card][data-jc-badge="start"] strong{display:inline-flex;align-items:center;gap:6px}'
      + '[data-jc-card][data-jc-badge="start"] strong{flex-direction:row-reverse}'
      + '[data-jc-card][data-jc-badge="above"] strong{display:inline-flex;flex-direction:column-reverse;align-items:center;gap:3px}'
      + '[data-jc-card][data-jc-badge="none"] .jc-vip-badge{display:none!important}'
      /* layout */
      /* a row card takes the whole row: side by side inside a half-width phone
         card would leave the name a sliver */
      + '.profiles-grid [data-jc-card][data-jc-layout="row"],#jc-profile-gate .gate-grid [data-jc-card][data-jc-layout="row"]{grid-column:1/-1}'
      + '[data-jc-card][data-jc-layout="row"]{display:grid!important;grid-template-columns:auto minmax(0,1fr);'
      + 'grid-auto-rows:min-content;align-items:center;justify-items:start;column-gap:12px;row-gap:6px;text-align:start}'
      + '[data-jc-card][data-jc-layout="row"] .jc-frame,[data-jc-card][data-jc-layout="row"]>.profile-monogram{grid-column:1;grid-row:1/span 2}'
      + '[data-jc-card][data-jc-layout="row"]>strong{grid-column:2;grid-row:1;min-width:0;font-size:.95rem;'
      + 'white-space:nowrap;overflow:hidden;max-width:100%}'
      + '[data-jc-card][data-jc-layout="row"]>small{grid-column:2;grid-row:2}'
      + '[data-jc-card][data-jc-layout="row"]>div{grid-column:2;grid-row:2;justify-content:flex-start;flex-wrap:wrap}'
      + '[data-jc-card][data-jc-layout="row"] .jc-frame{grid-row:1/span 2}'
      /* the VIP mark batch one draws beside the name; the card needs its own
         copy of the pill so the badge position control has something to move */
      + '[data-jc-card] .jc-vip-badge{display:inline-flex;align-items:center;gap:3px;padding:1px 7px;'
      + 'border-radius:999px;background:linear-gradient(135deg,#fbbf24,#f59e0b);color:#1a1205;'
      + 'font-size:.62rem;font-weight:900;letter-spacing:.4px;line-height:1.7;box-shadow:0 0 10px rgba(251,191,36,.45);'
      /* the gradient and outline name styles paint the glyphs transparent; the
         pill has to opt back in or it reads as an empty capsule */
      + '-webkit-text-fill-color:#1a1205;text-shadow:none}'
      + '@media(max-width:520px){[data-jc-card][data-jc-layout="row"]{column-gap:9px}'
      + '[data-jc-card][data-jc-layout="row"]>strong{font-size:.92rem}}';
  }

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    var st = document.createElement('style');
    st.id = STYLE_ID;
    st.textContent = css();
    document.head.appendChild(st);
  }

  function cardNodes() {
    return Array.prototype.slice.call(document.querySelectorAll('#jc-profile-gate .gate-profile, .profiles-grid .p-card'));
  }

  function samePerson(a, b) {
    var na = norm(a), nb = norm(b);
    if (!na || !nb) return false;
    if (na === nb || na.indexOf(nb) >= 0 || nb.indexOf(na) >= 0) return true;
    if (na.indexOf('ادهم') >= 0 && nb.indexOf('adham') >= 0) return true;
    return nb.indexOf('ادهم') >= 0 && na.indexOf('adham') >= 0;
  }

  function ownName() {
    var active = readJson('ac_active_profile_v1');
    if (active && active.name) return String(active.name);
    return '';
  }

  function ensureBadge(card, name) {
    var strong = card.querySelector('strong');
    if (!strong) return;
    var existing = strong.querySelector('.jc-vip-badge');
    if (vipState === true && samePerson(name, ownName())) {
      if (!existing) {
        var badge = document.createElement('span');
        badge.className = 'jc-vip-badge';
        badge.textContent = 'VIP';
        strong.appendChild(badge);
      }
    } else if (existing) {
      existing.remove();
    }
  }

  function nameOfCard(card) {
    var strong = card.querySelector('strong');
    if (!strong) return '';
    var clone = strong.cloneNode(true);
    Array.prototype.forEach.call(clone.querySelectorAll('.jc-vip-badge'), function (b) { b.remove(); });
    return String(clone.textContent || '').trim();
  }

  function paintCard(card, settings) {
    var av = SIZES[settings.size] || SIZES.m;
    /* the card is ~150px wide in a two column phone grid: a huge avatar would
       either overflow the card or leave the name a sliver, so it is capped to
       the card it is drawn in */
    var width = card.clientWidth || 160;
    var cap = settings.layout === 'row' ? 88 : Math.max(64, Math.round(width * 0.55));
    av = Math.min(av, cap);
    card.setAttribute('data-jc-card', '1');
    card.setAttribute('data-jc-layout', settings.layout);
    card.setAttribute('data-jc-name', settings.nameStyle);
    card.setAttribute('data-jc-badge', settings.badge);
    card.style.setProperty('--jc-av', av + 'px');
    card.style.setProperty('--jc-card-radius', (RADII[settings.radius] || RADII.soft) + 'px');
    card.style.setProperty('--jc-name-color', settings.nameColor);
    var frame = card.querySelector('.jc-frame');
    if (frame) {
      card.setAttribute('data-jc-framed', '1');
      /* the frame draws itself at 1.4x the photo it holds */
      frame.style.setProperty('--fr-size', Math.round(av * 1.4) + 'px');
      frame.style.setProperty('--fr-photo', av + 'px');
      var photo = frame.querySelector('img, .profile-monogram');
      if (photo) photo.setAttribute('data-jc-av', '1');
    } else {
      card.removeAttribute('data-jc-framed');
      var bare = card.querySelector('img, .profile-monogram');
      if (bare) bare.setAttribute('data-jc-av', '1');
    }
  }

  function clearCard(card) {
    ['data-jc-card', 'data-jc-layout', 'data-jc-name', 'data-jc-badge', 'data-jc-framed'].forEach(function (a) {
      card.removeAttribute(a);
    });
    Array.prototype.forEach.call(card.querySelectorAll('.jc-vip-badge'), function (b) { b.remove(); });
    ['--jc-av', '--jc-card-radius', '--jc-name-color'].forEach(function (p) { card.style.removeProperty(p); });
  }

  function paint() {
    injectStyle();
    /* the card shape is a VIP extra: until the account check says VIP, every
       card is left exactly as the site draws it */
    if (vipState !== true) {
      cardNodes().forEach(clearCard);
      return;
    }
    cardNodes().forEach(function (card) {
      var name = nameOfCard(card);
      if (!name || isKidsName(name)) { clearCard(card); return; }
      ensureBadge(card, name);
      var settings = cardsByName[name];
      if (!settings || isDefault(settings)) { clearCard(card); return; }
      paintCard(card, normaliseCard(settings));
    });
    painted = true;
  }

  var repaintTimer = null;
  function schedulePaint() {
    if (repaintTimer) return;
    repaintTimer = setTimeout(function () { repaintTimer = null; paint(); }, 60);
  }

  function watchCards() {
    if (!window.MutationObserver) return;
    var observer = new MutationObserver(function (records) {
      for (var i = 0; i < records.length; i += 1) {
        var target = records[i].target;
        if (!target || !target.closest) continue;
        if (target.closest('#jc-gate-grid, .profiles-grid')) { schedulePaint(); return; }
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  /* ---------- the studio (بروفاييلاتي only) ---------- */

  function chip(label, value, current, onPick, hint) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'jc-cs-chip';
    b.textContent = label;
    b.setAttribute('aria-pressed', String(value === current));
    if (hint) b.title = hint;
    b.onclick = function () { onPick(value); };
    return b;
  }

  function row(title, chips) {
    var wrap = document.createElement('div');
    wrap.className = 'jc-cs-row';
    var label = document.createElement('span');
    label.className = 'jc-cs-label';
    label.textContent = title;
    var box = document.createElement('div');
    box.className = 'jc-cs-chips';
    chips.forEach(function (c) { box.appendChild(c); });
    wrap.appendChild(label);
    wrap.appendChild(box);
    return wrap;
  }

  function studioCss() {
    return ''
      + '#jc-card-studio{margin-top:18px;padding:16px;border:1px solid rgba(251,191,36,.3);border-radius:20px;'
      + 'background:radial-gradient(circle at 100% 0%,rgba(251,191,36,.12),transparent 46%),linear-gradient(160deg,#1b1710,#0b0d14)}'
      + '#jc-card-studio[hidden]{display:none!important}'
      + '#jc-card-studio h3{margin:0 0 4px;font-size:1rem;color:#ffd166;font-weight:900;display:flex;align-items:center;gap:8px}'
      + '#jc-card-studio .jc-cs-sub{margin:0 0 14px;font-size:.78rem;color:#9aa7bb;line-height:1.7}'
      + '.jc-cs-row{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:10px}'
      + '.jc-cs-label{flex:0 0 100%;font-size:.76rem;font-weight:800;color:#c7d2e0}'
      + '@media(min-width:520px){.jc-cs-label{flex:0 0 108px}}'
      + '.jc-cs-chips{display:flex;flex-wrap:wrap;gap:7px}'
      + '.jc-cs-chip{appearance:none;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.05);'
      + 'color:#e8eef7;font:800 .76rem system-ui,Tahoma,sans-serif;padding:9px 13px;border-radius:999px;min-height:38px;cursor:pointer}'
      + '.jc-cs-chip[aria-pressed="true"]{border-color:#fbbf24;background:rgba(251,191,36,.18);color:#ffe9a8;'
      + 'box-shadow:0 0 0 1px rgba(251,191,36,.4)}'
      + '.jc-cs-swatch{width:38px;height:38px;border-radius:50%;border:2px solid rgba(255,255,255,.22);cursor:pointer;padding:0}'
      + 'input.jc-cs-swatch[type="color"]{appearance:none;-webkit-appearance:none;padding:0;overflow:hidden;flex:0 0 38px}'
      + 'input.jc-cs-swatch[type="color"]::-webkit-color-swatch-wrapper{padding:0}'
      + 'input.jc-cs-swatch[type="color"]::-webkit-color-swatch{border:0;border-radius:50%}'
      + '.jc-cs-swatch[aria-pressed="true"]{border-color:#fff;box-shadow:0 0 0 3px rgba(251,191,36,.5)}'
      + '.jc-cs-status{font-size:.74rem;color:#8ea0b8;margin:8px 0 0;min-height:1.1em}'
      + '.jc-cs-reset{appearance:none;border:0;background:none;color:#93a3b8;font:800 .74rem system-ui;'
      + 'text-decoration:underline;padding:6px 0;cursor:pointer}'
      + '@media(max-width:390px){#jc-card-studio{padding:13px;border-radius:16px}.jc-cs-chip{padding:8px 11px;font-size:.72rem}}';
  }

  function mountStudio() {
    var host = document.getElementById('jc-card-studio');
    if (!host) return;
    window.JCVipSpace.isVip().then(function (vip) {
      if (!vip) { host.hidden = true; return; }
      host.hidden = false;
      if (host.getAttribute('data-built')) { refreshStudio(); return; }
      buildStudio(host);
    });
  }

  var studioCard = null;
  var studioDoc = null;

  function buildStudio(host) {
    if (!document.getElementById('jc-card-studio-style')) {
      var st = document.createElement('style');
      st.id = 'jc-card-studio-style';
      st.textContent = studioCss();
      document.head.appendChild(st);
    }
    host.setAttribute('data-built', '1');
    host.innerHTML = ''
      + '<h3>🎨 خصص كارت البروفايل</h3>'
      + '<p class="jc-cs-sub">غيّر شكل كارتك انت بس: حجم الصورة، استدارة الكارت، مكان الاسم، لونه، ومكان شارة VIP. التغيير بيتحفظ لوحده وبيوصلك على أي جهاز.</p>'
      + '<div id="jc-cs-controls"></div>'
      + '<p class="jc-cs-status" id="jc-cs-status"></p>';
    renderControls();
  }

  function renderControls() {
    var box = document.getElementById('jc-cs-controls');
    if (!box || !studioCard) return;
    box.innerHTML = '';
    var card = studioCard;

    function set(patch) {
      studioCard = normaliseCard(Object.assign({}, studioCard, patch));
      var name = window.JCVipSpace.profileName();
      rememberCard(name, studioCard);
      if (studioDoc) studioDoc.card = studioCard;
      paint();
      renderControls();
      var status = document.getElementById('jc-cs-status');
      if (status) status.textContent = 'بيتحفظ...';
      window.JCVipSpace.save(studioDoc || window.JCVipSpace.readLocal()).then(function (cloud) {
        var s = document.getElementById('jc-cs-status');
        if (!s) return;
        s.textContent = cloud ? 'محفوظ على حسابك، هيظهر على أي جهاز.' : 'محفوظ على الجهاز ده. التزامن السحابي بيتفعّل بعد تشغيل جدول jc_profile_space.';
      });
    }

    box.appendChild(row('حجم الصورة', [
      chip('صغير', 's', card.size, function (v) { set({ size: v }); }),
      chip('عادي', 'm', card.size, function (v) { set({ size: v }); }),
      chip('كبير', 'l', card.size, function (v) { set({ size: v }); }),
      chip('ضخم', 'xl', card.size, function (v) { set({ size: v }); })
    ]));
    box.appendChild(row('استدارة الكارت', [
      chip('دايري', 'round', card.radius, function (v) { set({ radius: v }); }),
      chip('ناعم', 'soft', card.radius, function (v) { set({ radius: v }); }),
      chip('حاد', 'sharp', card.radius, function (v) { set({ radius: v }); })
    ]));
    box.appendChild(row('مكان الاسم', [
      chip('تحت الصورة', 'stack', card.layout, function (v) { set({ layout: v }); }),
      chip('جنب الصورة', 'row', card.layout, function (v) { set({ layout: v }); })
    ]));
    box.appendChild(row('شكل الاسم', [
      chip('عادي', 'plain', card.nameStyle, function (v) { set({ nameStyle: v }); }),
      chip('متدرج', 'gradient', card.nameStyle, function (v) { set({ nameStyle: v }); }),
      chip('مضيء', 'glow', card.nameStyle, function (v) { set({ nameStyle: v }); }),
      chip('محدد', 'outline', card.nameStyle, function (v) { set({ nameStyle: v }); })
    ]));

    var colours = ['#ffd166', '#fbbf24', '#f472b6', '#38bdf8', '#34d399', '#f87171', '#ffffff'];
    var colourRow = document.createElement('div');
    colourRow.className = 'jc-cs-row';
    var cl = document.createElement('span');
    cl.className = 'jc-cs-label';
    cl.textContent = 'لون الاسم';
    var cbox = document.createElement('div');
    cbox.className = 'jc-cs-chips';
    colours.forEach(function (hex) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'jc-cs-swatch';
      b.style.background = hex;
      b.setAttribute('aria-label', hex);
      b.setAttribute('aria-pressed', String(card.nameColor.toLowerCase() === hex));
      b.onclick = function () { set({ nameColor: hex }); };
      cbox.appendChild(b);
    });
    var picker = document.createElement('input');
    picker.type = 'color';
    picker.value = card.nameColor;
    picker.className = 'jc-cs-swatch';
    picker.style.background = 'conic-gradient(#f87171,#fbbf24,#34d399,#38bdf8,#a78bfa,#f87171)';
    picker.setAttribute('aria-label', 'لون مخصص');
    picker.onchange = function () { set({ nameColor: picker.value }); };
    cbox.appendChild(picker);
    colourRow.appendChild(cl);
    colourRow.appendChild(cbox);
    box.appendChild(colourRow);

    box.appendChild(row('مكان شارة VIP', [
      chip('آخر الاسم', 'end', card.badge, function (v) { set({ badge: v }); }),
      chip('أول الاسم', 'start', card.badge, function (v) { set({ badge: v }); }),
      chip('فوق الاسم', 'above', card.badge, function (v) { set({ badge: v }); }),
      chip('مخفية', 'none', card.badge, function (v) { set({ badge: v }); })
    ]));

    var reset = document.createElement('button');
    reset.type = 'button';
    reset.className = 'jc-cs-reset';
    reset.textContent = 'رجّع الشكل الافتراضي';
    reset.onclick = function () {
      studioCard = normaliseCard({});
      rememberCard(window.JCVipSpace.profileName(), studioCard);
      if (studioDoc) studioDoc.card = studioCard;
      paint();
      renderControls();
      window.JCVipSpace.save(studioDoc || window.JCVipSpace.readLocal());
    };
    box.appendChild(reset);
  }

  function refreshStudio() {
    if (!studioCard) return;
    renderControls();
  }

  function bootStudio() {
    if (!document.getElementById('jc-card-studio')) return;
    window.JCVipSpace.load().then(function (res) {
      studioDoc = res.doc;
      studioCard = normaliseCard(res.doc.card);
      rememberCard(window.JCVipSpace.profileName(), studioCard);
      paint();
      mountStudio();
    }).catch(function () { mountStudio(); });
  }

  /* ---------- boot ---------- */

  function boot() {
    injectStyle();
    loadCardMap();
    if (window.JCVipSpace) {
      window.JCVipSpace.isVip().then(function (vip) { vipState = Boolean(vip); paint(); });
    }
    paint();
    watchCards();
    window.addEventListener('jc-vip-status-updated', function () {
      if (window.JCVipSpace) {
        window.JCVipSpace.isVip().then(function (vip) { vipState = Boolean(vip); setTimeout(paint, 80); });
      } else {
        setTimeout(paint, 80);
      }
    });
    /* the frame painter and the card renderer both land after load */
    setTimeout(paint, 400);
    setTimeout(paint, 1200);
    if (document.getElementById('jc-card-studio')) bootStudio();
    else refreshFromCloud().then(function (ok) { if (ok) paint(); });
  }

  window.JCVipCard = {
    paint: paint,
    cardFor: function (name) { return normaliseCard(cardsByName[name]); },
    setCard: function (name, card) { rememberCard(name, card); paint(); }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
