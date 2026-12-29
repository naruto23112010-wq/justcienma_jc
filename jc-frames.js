/* JustCinema — animated avatar frames.
 *
 * A gallery of animated frames worn around the profile picture: on the profile
 * picker next to the name, on the profile card inside the site, and on the dock
 * avatar. Every profile gets the four free frames; VIPs get three extra ones;
 * the rest carry a price in points for the store. The chosen frame is stored per
 * profile on this device.
 */
(function () {
  'use strict';

  var KEY = 'jc_frames_v1';
  var STYLE_ID = 'jc-frames-style';
  var PANEL_ID = 'jc-frames-panel';

  var FRAMES = [
    /* free for every profile */
    { id: 'silver', label: 'فضي', tier: 'free', price: 0 },
    { id: 'crown', label: 'الملك', tier: 'free', price: 0, mark: '👑' },
    { id: 'princess', label: 'الأميرة', tier: 'free', price: 0, mark: '✨' },
    { id: 'neon', label: 'نيون', tier: 'free', price: 0 },
    /* VIP only */
    { id: 'gold', label: 'ذهبي VIP', tier: 'vip', price: 0 },
    { id: 'fire', label: 'نار VIP', tier: 'vip', price: 0, mark: '🔥' },
    { id: 'emerald', label: 'زمرد VIP', tier: 'vip', price: 0 },
    /* bought with points in the store */
    { id: 'snow', label: 'تلج', tier: 'points', price: 300, mark: '❄️' },
    { id: 'galaxy', label: 'مجرة', tier: 'points', price: 500, mark: '⭐' },
    { id: 'rainbow', label: 'قوس قزح', tier: 'points', price: 400 },
    { id: 'sakura', label: 'ساكورا', tier: 'points', price: 450, mark: '🌸' }
  ];

  var DEFAULT_FREE = 'silver';
  var DEFAULT_VIP = 'gold';

  function read() {
    try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; }
  }

  function write(map) {
    try { localStorage.setItem(KEY, JSON.stringify(map || {})); } catch (e) { /* ignore */ }
  }

  function byId(id) {
    return FRAMES.find(function (f) { return f.id === id; }) || FRAMES[0];
  }

  function allowed(frame, isVip) {
    if (!frame) return false;
    if (frame.tier === 'free') return true;
    return frame.tier === 'vip' && isVip;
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
    return n === 'kids' || n === 'اطفال' || n === 'الاطفال' || n.indexOf('kids') === 0;
  }

  function readJson(key) {
    try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) { return null; }
  }

  function ownProfileName() {
    var active = readJson('ac_active_profile_v1');
    if (active && active.name && !isKidsName(active.name)) return String(active.name);
    var list = readJson('jc_profiles_list_v1');
    if (Array.isArray(list)) {
      var grown = list.filter(function (p) { return p && p.name && !isKidsName(p.name) && !p.isKids; });
      if (grown.length === 1) return String(grown[0].name);
    }
    return 'Adham';
  }

  function samePerson(a, b) {
    var na = norm(a), nb = norm(b);
    if (!na || !nb) return false;
    if (na === nb || na.indexOf(nb) >= 0 || nb.indexOf(na) >= 0) return true;
    if (na.indexOf('ادهم') >= 0 && nb.indexOf('adham') >= 0) return true;
    return nb.indexOf('ادهم') >= 0 && na.indexOf('adham') >= 0;
  }

  function chosenFor(name) {
    var map = read();
    var keys = Object.keys(map);
    for (var i = 0; i < keys.length; i++) {
      if (samePerson(keys[i], name)) return byId(map[keys[i]]);
    }
    return null;
  }

  function css() {
    return ''
      + '@keyframes jcFrSpin{to{transform:rotate(360deg)}}'
      + '@keyframes jcFrPulse{0%,100%{box-shadow:0 0 8px 1px var(--fr-glow)}50%{box-shadow:0 0 18px 5px var(--fr-glow)}}'
      + '@keyframes jcFrBob{0%,100%{transform:translate(-50%,0)}50%{transform:translate(-50%,-3px)}}'
      + '.jc-frame{display:inline-grid;place-items:center;border-radius:50%;padding:4px;position:relative;'
      + 'max-width:100%;vertical-align:middle;isolation:isolate}'
      + '.jc-frame>*{display:block!important;border-radius:50%!important;border:0!important;object-fit:cover;margin:0!important}'
      + '.jc-frame::after{position:absolute;top:-9px;left:50%;transform:translateX(-50%);font-size:14px;color:#fff;text-shadow:0 1px 4px rgba(0,0,0,.75);'
      + 'line-height:1;filter:drop-shadow(0 2px 4px rgba(0,0,0,.6));animation:jcFrBob 2.6s ease-in-out infinite;pointer-events:none}'
      + '.jc-frame-silver{--fr-glow:rgba(226,232,240,.5);background:conic-gradient(from 0deg,#e2e8f0,#94a3b8,#f8fafc,#cbd5e1,#e2e8f0);animation:jcFrSpin 5.5s linear infinite}'
      + '.jc-frame-crown{--fr-glow:rgba(253,224,71,.6);background:conic-gradient(from 0deg,#fde68a,#f59e0b,#fef3c7,#d97706,#fde68a);animation:jcFrSpin 5s linear infinite,jcFrPulse 2.4s ease-in-out infinite}'
      + '.jc-frame-crown::after{content:"♛"}'
      + '.jc-frame-princess{--fr-glow:rgba(244,114,182,.6);background:conic-gradient(from 0deg,#f9a8d4,#fbcfe8,#ec4899,#f9a8d4);animation:jcFrSpin 4.4s linear infinite,jcFrPulse 2.2s ease-in-out infinite}'
      + '.jc-frame-princess::after{content:"✦"}'
      + '.jc-frame-neon{--fr-glow:rgba(34,211,238,.65);background:conic-gradient(from 0deg,#22d3ee,#a855f7,#f0abfc,#22d3ee);animation:jcFrSpin 2.4s linear infinite,jcFrPulse 1.6s ease-in-out infinite}'
      + '.jc-frame-gold{--fr-glow:rgba(251,191,36,.5);background:conic-gradient(from 0deg,#fbbf24,#fde68a,#f59e0b,#fbbf24);animation:jcFrSpin 3.6s linear infinite}'
      + '.jc-frame-fire{--fr-glow:rgba(249,115,22,.7);background:conic-gradient(from 0deg,#f97316,#facc15,#ef4444,#fb923c,#f97316);animation:jcFrSpin 1.9s linear infinite,jcFrPulse 1.2s ease-in-out infinite}'
      + '.jc-frame-fire::after{content:"✹"}'
      + '.jc-frame-emerald{--fr-glow:rgba(52,211,153,.6);background:conic-gradient(from 0deg,#34d399,#a7f3d0,#059669,#34d399);animation:jcFrSpin 3.2s linear infinite,jcFrPulse 2s ease-in-out infinite}'
      + '.jc-frame-snow{--fr-glow:rgba(125,211,252,.6);background:conic-gradient(from 0deg,#bae6fd,#e0f2fe,#38bdf8,#bae6fd);animation:jcFrSpin 7s linear infinite,jcFrPulse 3s ease-in-out infinite}'
      + '.jc-frame-snow::after{content:"❄"}'
      + '.jc-frame-galaxy{--fr-glow:rgba(139,92,246,.65);background:conic-gradient(from 0deg,#8b5cf6,#22d3ee,#f472b6,#8b5cf6);animation:jcFrSpin 6s linear infinite,jcFrPulse 2.6s ease-in-out infinite}'
      + '.jc-frame-galaxy::after{content:"★"}'
      + '.jc-frame-rainbow{--fr-glow:rgba(168,85,247,.6);background:conic-gradient(from 0deg,#ef4444,#f59e0b,#facc15,#22c55e,#3b82f6,#a855f7,#ef4444);animation:jcFrSpin 4s linear infinite,jcFrPulse 2.4s ease-in-out infinite}'
      + '.jc-frame-sakura{--fr-glow:rgba(251,207,232,.6);background:conic-gradient(from 0deg,#fbcfe8,#f9a8d4,#fff1f2,#f472b6,#fbcfe8);animation:jcFrSpin 6.5s linear infinite,jcFrPulse 2.8s ease-in-out infinite}'
      + '.jc-frame-sakura::after{content:"✿"}'
      + '.dock-thumb.jc-frame{padding:2px;overflow:hidden!important}'
      + '.dock-thumb.jc-frame img{width:100%!important;height:100%!important;border-radius:50%!important;border:0!important;object-fit:cover}'
      + '@media (prefers-reduced-motion: reduce){.jc-frame,.jc-frame::after{animation:none!important}}'
      + '#' + PANEL_ID + '{margin:16px 0 6px;padding:14px;border:1px solid rgba(251,191,36,.28);border-radius:16px;'
      + 'background:linear-gradient(160deg,rgba(30,26,16,.85),rgba(14,15,24,.9))}'
      + '#' + PANEL_ID + ' h3{margin:0 0 4px;font-size:.95rem;color:#ffd166;font-weight:900}'
      + '#' + PANEL_ID + ' p{margin:0 0 12px;font-size:.75rem;color:#93a0b5;line-height:1.6}'
      + '#' + PANEL_ID + ' .jc-fr-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}'
      + '#' + PANEL_ID + ' .jc-fr-opt{appearance:none;border:1px solid rgba(255,255,255,.14);border-radius:14px;'
      + 'background:rgba(255,255,255,.04);padding:11px 5px 9px;display:grid;justify-items:center;gap:7px;cursor:pointer;color:#fff}'
      + '#' + PANEL_ID + ' .jc-fr-opt[aria-pressed="true"]{border-color:#fbbf24;background:rgba(251,191,36,.12);box-shadow:0 0 0 2px rgba(251,191,36,.28)}'
      + '#' + PANEL_ID + ' .jc-fr-name{font:800 .72rem system-ui,Tahoma,sans-serif}'
      + '#' + PANEL_ID + ' .jc-fr-price{font:900 .64rem system-ui,Tahoma,sans-serif;padding:1px 7px;border-radius:999px}'
      + '#' + PANEL_ID + ' .jc-fr-price.free{background:rgba(52,211,153,.18);color:#6ee7b7;border:1px solid rgba(52,211,153,.35)}'
      + '#' + PANEL_ID + ' .jc-fr-price.vip{background:rgba(251,191,36,.16);color:#fcd34d;border:1px solid rgba(251,191,36,.4)}'
      + '#' + PANEL_ID + ' .jc-fr-price.paid{background:rgba(148,163,184,.14);color:#cbd5e1;border:1px solid rgba(148,163,184,.3)}';
  }

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    var st = document.createElement('style');
    st.id = STYLE_ID;
    st.textContent = css();
    document.head.appendChild(st);
  }

  function frameAvatar(el, frame) {
    if (!el || !el.parentNode) return;
    if (el.id === 'dock-avatar') {
      var thumb = el.parentElement;
      if (thumb) thumb.className = thumb.className.replace(/\bjc-frame\b|\bjc-frame-[a-z]+\b/g, '').trim() + ' jc-frame jc-frame-' + frame.id;
      return;
    }
    var outer = el.closest ? el.closest('.jc-frame') : null;
    if (outer) { outer.className = 'jc-frame jc-frame-' + frame.id; return; }
    var wrap = document.createElement('span');
    wrap.className = 'jc-frame jc-frame-' + frame.id;
    el.parentNode.insertBefore(wrap, el);
    wrap.appendChild(el);
  }

  function cardOf(el) {
    var node = el;
    for (var i = 0; i < 4 && node; i++) {
      node = node.parentElement;
      if (!node) return null;
      if (node.classList && (node.classList.contains('gate-profile') || node.classList.contains('p-card'))) return node;
    }
    return null;
  }

  function frameFor(name, isVip) {
    var own = ownProfileName();
    var fallback = (isVip && samePerson(name, own)) ? DEFAULT_VIP : DEFAULT_FREE;
    var chosen = chosenFor(name);
    if (chosen && allowed(chosen, isVip)) return chosen;
    return byId(fallback);
  }

  function paint(isVip) {
    injectStyle();
    var avatars = document.querySelectorAll('.gate-profile img, .p-card .p-avatar, .p-card .profile-monogram');
    Array.prototype.forEach.call(avatars, function (el) {
      var card = cardOf(el);
      var name = ownProfileName();
      if (card) {
        var strong = card.querySelector('strong');
        name = strong ? strong.textContent : name;
      }
      if (isKidsName(name)) return;
      frameAvatar(el, frameFor(name, isVip));
    });
    var dock = document.getElementById('dock-avatar');
    if (dock) {
      var active = readJson('ac_active_profile_v1');
      var activeName = (active && active.name) || ownProfileName();
      if (!isKidsName(activeName)) frameAvatar(dock, frameFor(activeName, isVip));
    }
  }

  function buildPanel(isVip) {
    var panel = document.createElement('section');
    panel.id = PANEL_ID;
    panel.innerHTML = '<h3>🖼 فريمات البروفايل</h3>'
      + '<p>فريم متحرك حوالين صورتك، بيظهر في شاشة «مين بيتفرج؟» وعلى كارت البروفايل. أربع فريمات مجانية للكل، وفريمات VIP، والباقي بيتفتح في المتجر بالنقط.</p>'
      + '<div class="jc-fr-grid" id="jc-fr-grid"></div>';
    var grid = panel.querySelector('#jc-fr-grid');
    var own = ownProfileName();
    var current = frameFor(own, isVip);
    FRAMES.forEach(function (frame) {
      var usable = allowed(frame, isVip);
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'jc-fr-opt';
      btn.setAttribute('aria-pressed', current.id === frame.id ? 'true' : 'false');
      var preview = document.createElement('span');
      preview.className = 'jc-frame jc-frame-' + frame.id;
      var img = document.createElement('img');
      img.src = 'https://api.dicebear.com/9.x/bottts-neutral/svg?seed=' + encodeURIComponent(own || 'JustCinema');
      img.alt = '';
      img.style.width = '52px';
      img.style.height = '52px';
      img.style.borderRadius = '50%';
      preview.appendChild(img);
      var label = document.createElement('span');
      label.className = 'jc-fr-name';
      label.textContent = frame.label;
      var price = document.createElement('span');
      price.className = 'jc-fr-price ' + (frame.tier === 'free' ? 'free' : (frame.tier === 'vip' ? 'vip' : 'paid'));
      price.textContent = frame.tier === 'free' ? 'مجاني' : (frame.tier === 'vip' ? 'VIP' : frame.price + ' نقطة');
      btn.appendChild(preview);
      btn.appendChild(label);
      btn.appendChild(price);
      btn.addEventListener('click', function () {
        if (!usable) {
          price.textContent = frame.tier === 'vip' ? 'محتاج VIP' : 'قريبًا في المتجر';
          return;
        }
        var map = read();
        map[own] = frame.id;
        write(map);
        Array.prototype.forEach.call(grid.children, function (c) { c.setAttribute('aria-pressed', 'false'); });
        btn.setAttribute('aria-pressed', 'true');
        paint(isVip);
      });
      grid.appendChild(btn);
    });
    return panel;
  }

  function mountPanel(isVip) {
    var existing = document.getElementById(PANEL_ID);
    if (existing) existing.remove();
    var host = document.querySelector('.profiles-grid');
    if (!host || !host.parentNode) return;
    host.parentNode.insertBefore(buildPanel(isVip), host);
  }

  function run() {
    injectStyle();
    var vipPromise = (typeof window.JC_VIP_CHECK === 'function')
      ? Promise.resolve(window.JC_VIP_CHECK()).catch(function () { return null; })
      : Promise.resolve(null);
    vipPromise.then(function (vip) {
      if (document.querySelector('.profiles-grid')) mountPanel(Boolean(vip));
      paint(Boolean(vip));
    });
  }

  window.JC_FRAMES = {
    list: FRAMES,
    paint: paint,
    chosen: function () { return chosenFor(ownProfileName()); },
    set: function (id) { var map = read(); map[ownProfileName()] = id; write(map); paint(false); }
  };
  window.addEventListener('jc-vip-status-updated', run);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();
