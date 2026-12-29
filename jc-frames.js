/* JustCinema — animated avatar frames.
 *
 * Premium decorations around the profile picture: a band, real ornaments built
 * from layered elements, and a particle layer. The avatar itself never moves and
 * ornaments stay outside the photo. Two frames are free for every profile, some
 * are VIP, the rest carry a price in points for the store.
 */
(function () {
  'use strict';

  var KEY = 'jc_frames_v1';
  var STYLE_ID = 'jc-frames-style';
  var PANEL_ID = 'jc-frames-panel';

  var FRAMES = [
    { id: 'silver', label: 'فضي', tier: 'free', price: 0 },
    { id: 'king', label: 'الملك', tier: 'free', price: 0 },
    { id: 'gold', label: 'ذهبي VIP', tier: 'vip', price: 0 },
    { id: 'princess', label: 'الأميرة VIP', tier: 'vip', price: 0 },
    { id: 'neon', label: 'نيون VIP', tier: 'vip', price: 0 },
    { id: 'fire', label: 'نار VIP', tier: 'vip', price: 0 },
    { id: 'emerald', label: 'زمرد VIP', tier: 'vip', price: 0 },
    { id: 'snow', label: 'تلج', tier: 'points', price: 20 },
    { id: 'flowers', label: 'الزهور', tier: 'points', price: 30 },
    { id: 'rainbow', label: 'قوس قزح', tier: 'points', price: 40 },
    { id: 'galaxy', label: 'المجرة', tier: 'points', price: 60 }
  ];

  var DEFAULT_FREE = 'silver';
  var DEFAULT_VIP = 'gold';

  var PARTICLES = {
    snow: { count: 9, cls: 'flake fall', glyph: '❄' },
    fire: { count: 7, cls: 'flame rise', glyph: '✹' },
    fireEmber: { count: 5, cls: 'ember rise' },
    flowers: { count: 7, cls: 'petal fall' },
    princess: { count: 5, cls: 'heart rise', glyph: '♥' },
    galaxy: { count: 7, cls: 'star fall', glyph: '✦' }
  };

  function read() {
    try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; }
  }
  function write(map) {
    try { localStorage.setItem(KEY, JSON.stringify(map || {})); } catch (e) { /* ignore */ }
  }
  function byId(id) { return FRAMES.find(function (f) { return f.id === id; }) || FRAMES[0]; }
  function allowed(frame, isVip) {
    if (!frame) return false;
    if (frame.tier === 'free') return true;
    return frame.tier === 'vip' && isVip;
  }
  function norm(v) {
    return String(v == null ? '' : v).replace(/\(.*?\)/g, ' ').replace(/[\u064B-\u065F\u0670]/g, '')
      .replace(/[^\p{L}\p{N}]+/gu, '').toLowerCase();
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
    var map = read(), keys = Object.keys(map);
    for (var i = 0; i < keys.length; i++) if (samePerson(keys[i], name)) return byId(map[keys[i]]);
    return null;
  }

  function css() {
    return ''
      /* ---- motion ---- */
      + '@keyframes jcGlow{0%,100%{box-shadow:0 0 8px 1px var(--fr-glow)}50%{box-shadow:0 0 20px 5px var(--fr-glow)}}'
      + '@keyframes jcShine{0%,52%{transform:translateX(-140%) rotate(10deg)}82%,100%{transform:translateX(140%) rotate(10deg)}}'
      + '@keyframes jcFall{0%{top:-14%;opacity:0;transform:rotate(0)}12%{opacity:1}80%{opacity:1}100%{top:104%;opacity:0;transform:rotate(260deg)}}'
      + '@keyframes jcRise{0%{bottom:-14%;opacity:0;transform:scale(.5)}22%{opacity:.95}100%{bottom:100%;opacity:0;transform:scale(1.25)}}'
      + '@keyframes jcCrownBob{0%,100%{transform:translate(-50%,-52%) rotate(-3deg)}50%{transform:translate(-50%,-62%) rotate(3deg)}}'
      + '@keyframes jcBloom{0%,100%{transform:translate(-50%,-50%) scale(.78) rotate(-10deg)}50%{transform:translate(-50%,-50%) scale(1.08) rotate(10deg)}}'
      + '@keyframes jcFaceBob{0%,100%{transform:translateY(0) rotate(-8deg)}50%{transform:translateY(-2px) rotate(8deg)}}'
      + '@keyframes jcTwinkle{0%,100%{opacity:.3;transform:scale(.75)}50%{opacity:1;transform:scale(1.1)}}'
      + '@keyframes jcHue{to{filter:hue-rotate(360deg)}}'
      + '@keyframes jcNebula{0%,100%{opacity:.4;transform:scale(.96)}50%{opacity:.8;transform:scale(1.06)}}'
      + '@keyframes jcShoot{0%{opacity:0;transform:translate(0,0) rotate(40deg) scaleX(.3)}14%{opacity:1}46%{opacity:1;transform:translate(60%,60%) rotate(40deg) scaleX(1)}60%,100%{opacity:0;transform:translate(60%,60%) rotate(40deg) scaleX(.3)}}'
      + '@keyframes jcArc{0%,100%{opacity:.3}50%{opacity:.95}}'
      /* ---- frame: padded box, band behind the photo ---- */
      + '.jc-frame{position:relative;display:inline-grid;place-items:center;border-radius:50%;padding:11%;'
      + 'aspect-ratio:1;isolation:isolate;vertical-align:middle;max-width:100%;box-sizing:border-box}'
      + '.jc-band{position:absolute;inset:0;border-radius:50%;background:var(--fr-band);'
      + 'box-shadow:0 0 14px var(--fr-glow),inset 0 0 6px rgba(255,255,255,.35);z-index:0}'
      + '.jc-band::after{content:"";position:absolute;inset:0;border-radius:50%;'
      + 'box-shadow:inset 0 0 0 1.5px var(--fr-edge,rgba(255,255,255,.6));opacity:.75}'
      + '.jc-frame>img,.jc-frame>.profile-monogram{position:relative;z-index:2;display:block!important;'
      + 'width:100%!important;height:100%!important;border-radius:50%!important;border:0!important;'
      + 'object-fit:cover;margin:0!important;animation:none!important;transform:none!important}'
      + '.jc-shine{position:absolute;inset:0;border-radius:50%;overflow:hidden;z-index:3;pointer-events:none}'
      + '.jc-shine::before{content:"";position:absolute;top:-40%;bottom:-40%;width:46%;left:0;'
      + 'background:linear-gradient(115deg,transparent,rgba(255,255,255,.9),transparent);'
      + 'animation:jcShine 3.8s ease-in-out infinite}'
      /* particles ride the ring only, never the face */
      + '.jc-fx{position:absolute;inset:0;border-radius:50%;overflow:hidden;pointer-events:none;z-index:4;'
      + '-webkit-mask:radial-gradient(circle at 50% 50%,transparent 0 58%,#000 60%);'
      + 'mask:radial-gradient(circle at 50% 50%,transparent 0 58%,#000 60%)}'
      + '.jc-fx>*{position:absolute;display:block;line-height:1;font-style:normal;'
      + 'animation-timing-function:linear;animation-iteration-count:infinite}'
      + '.jc-fx>.fall{animation-name:jcFall}'
      + '.jc-fx>.rise{animation-name:jcRise}'
      + '.jc-fx>.flake{color:#f2fbff;text-shadow:0 0 6px rgba(125,211,252,.95)}'
      + '.jc-fx>.flame{color:#fdba74;text-shadow:0 0 8px rgba(249,115,22,1)}'
      + '.jc-fx>.ember{width:3px;height:3px;border-radius:50%;background:#fbbf24;box-shadow:0 0 7px rgba(251,146,60,1)}'
      + '.jc-fx>.star{color:#ede9fe;text-shadow:0 0 7px rgba(196,181,253,1)}'
      + '.jc-fx>.heart{color:#fda4af;text-shadow:0 0 7px rgba(244,114,182,1)}'
      + '.jc-fx>.petal{width:9%;height:7%;border-radius:62% 0 62% 0;'
      + 'background:linear-gradient(140deg,#fce7f3,#fb7185);box-shadow:0 0 6px rgba(251,113,133,.85)}'
      /* ---- ornaments: centred on the ring, half in / half out, clear of the face ---- */
      + '.jc-orn{position:absolute;inset:0;pointer-events:none;z-index:5}'
      + '.jc-orn>*{position:absolute;transform:translate(-50%,-50%)}'
      + '.jc-crown{left:50%;top:0;width:34%;height:27%;animation:jcCrownBob 3s ease-in-out infinite;'
      + 'filter:drop-shadow(0 2px 3px rgba(0,0,0,.5))}'
      + '.jc-crown::before{content:"";position:absolute;inset:0;'
      + 'background:linear-gradient(180deg,#fef3c7,#fbbf24 45%,#b45309);'
      + 'clip-path:polygon(0 100%,2% 32%,24% 64%,50% 4%,76% 64%,98% 32%,100% 100%)}'
      + '.jc-crown::after{content:"";position:absolute;left:6%;right:6%;bottom:-12%;height:14%;border-radius:2px;'
      + 'background:linear-gradient(180deg,#fde68a,#b45309)}'
      + '.jc-spark{width:20%;height:20%;background:radial-gradient(circle,#fff 0 16%,rgba(253,230,138,.9) 22%,transparent 62%);'
      + 'animation:jcTwinkle 2.4s ease-in-out infinite}'
      + '.jc-spark.s1{left:50%;top:100%}'
      + '.jc-spark.s2{left:100%;top:50%;animation-delay:.9s}'
      + '.jc-flower{width:28%;height:28%;animation:jcBloom 3.6s ease-in-out infinite;animation-delay:var(--d,0s);'
      + 'filter:drop-shadow(0 1px 3px rgba(0,0,0,.45))}'
      + '.jc-petal{position:absolute;left:50%;top:50%;width:42%;height:56%;margin:-28% 0 0 -21%;'
      + 'border-radius:60% 60% 55% 55%/72% 72% 38% 38%;'
      + 'background:linear-gradient(160deg,#fff1f2,#fda4af 55%,#fb7185);transform-origin:50% 100%}'
      + '.jc-flower-core{position:absolute;left:50%;top:50%;width:24%;height:24%;margin:-12% 0 0 -12%;'
      + 'border-radius:50%;background:radial-gradient(circle,#fff7cc,#fbbf24)}'
      + '.jc-frost{width:15%;height:15%;animation:jcTwinkle 3.2s ease-in-out infinite}'
      + '.jc-frost::before{content:"";position:absolute;inset:0;background:#eaf7ff;'
      + 'clip-path:polygon(44% 0,56% 0,56% 44%,88% 12%,96% 22%,64% 52%,100% 44%,100% 56%,64% 64%,96% 88%,88% 96%,56% 66%,56% 100%,44% 100%,44% 66%,12% 96%,4% 88%,36% 64%,0 56%,0 44%,36% 52%,4% 22%,12% 12%,44% 44%)}'
      + '.jc-gem{width:14%;height:14%;transform:translate(-50%,-50%) rotate(45deg);border-radius:3px;'
      + 'background:linear-gradient(135deg,#a7f3d0,#059669 55%,#065f46);'
      + 'box-shadow:0 0 10px rgba(16,185,129,.95),inset 0 0 6px rgba(255,255,255,.75);'
      + 'animation:jcTwinkle 3.4s ease-in-out infinite}'
      + '.jc-face{left:16%;top:84%;width:30%;height:30%;border-radius:50%;'
      + 'background:radial-gradient(circle at 34% 30%,#fef3c7,#fbbf24 70%);'
      + 'box-shadow:0 0 12px rgba(251,191,36,.9);animation:jcFaceBob 2.6s ease-in-out infinite}'
      + '.jc-face::before{content:"";position:absolute;top:30%;left:26%;width:13%;height:13%;border-radius:50%;'
      + 'background:#3b2a06;box-shadow:150% 0 0 #3b2a06}'
      + '.jc-face::after{content:"";position:absolute;top:52%;left:26%;width:48%;height:26%;'
      + 'border-bottom:2px solid #3b2a06;border-radius:0 0 60% 60%}'
      + '.jc-shoot{left:12%;top:14%;width:34%;height:2px;border-radius:2px;'
      + 'background:linear-gradient(90deg,transparent,#fff);box-shadow:0 0 8px #fff;'
      + 'animation:jcShoot 4.6s ease-in-out infinite;transform-origin:0 50%}'
      + '.jc-nebula{inset:-6%;border-radius:50%;transform:none;z-index:0;'
      + 'background:radial-gradient(circle at 30% 30%,rgba(139,92,246,.55),transparent 55%),'
      + 'radial-gradient(circle at 70% 70%,rgba(34,211,238,.45),transparent 55%);'
      + 'animation:jcNebula 5.2s ease-in-out infinite}'
      + '.jc-neon-arc{inset:-3%;border-radius:50%;border:2px solid rgba(34,211,238,.95);transform:none;'
      + 'clip-path:polygon(0 0,100% 0,100% 30%,0 30%);filter:drop-shadow(0 0 6px rgba(34,211,238,1));'
      + 'animation:jcArc 2.4s ease-in-out infinite}'
      /* ---- bands (colours only; filters stay off the photo) ---- */
      + '.jc-frame-silver{--fr-glow:rgba(226,232,240,.5);--fr-edge:rgba(255,255,255,.8);'
      + '--fr-band:linear-gradient(135deg,#f8fafc,#94a3b8 26%,#e2e8f0 46%,#64748b 68%,#f1f5f9)}'
      + '.jc-frame-king{--fr-glow:rgba(253,224,71,.6);--fr-edge:#fde68a;'
      + '--fr-band:linear-gradient(135deg,#fde68a,#f59e0b 28%,#fff7cc 48%,#d97706 70%,#fbbf24)}'
      + '.jc-frame-gold{--fr-glow:rgba(251,191,36,.55);--fr-edge:#fcd34d;'
      + '--fr-band:linear-gradient(135deg,#fde68a,#f59e0b 30%,#fff7cc 50%,#d97706 72%,#fbbf24)}'
      + '.jc-frame-princess{--fr-glow:rgba(244,114,182,.55);--fr-edge:#fbcfe8;'
      + '--fr-band:linear-gradient(135deg,#fff1f2,#f9a8d4 32%,#f472b6 56%,#fce7f3)}'
      + '.jc-frame-neon{--fr-glow:rgba(34,211,238,.7);--fr-edge:#67e8f9;'
      + '--fr-band:linear-gradient(135deg,#22d3ee,#a855f7 46%,#f0abfc 62%,#0891b2)}'
      + '.jc-frame-fire{--fr-glow:rgba(249,115,22,.75);--fr-edge:#fdba74;'
      + '--fr-band:linear-gradient(180deg,#fbbf24,#ea580c 46%,#7f1d1d)}'
      + '.jc-frame-emerald{--fr-glow:rgba(16,185,129,.6);--fr-edge:#6ee7b7;'
      + '--fr-band:linear-gradient(135deg,#a7f3d0,#059669 40%,#d1fae5 56%,#047857)}'
      + '.jc-frame-snow{--fr-glow:rgba(125,211,252,.6);--fr-edge:#bae6fd;'
      + '--fr-band:linear-gradient(135deg,#f0f9ff,#7dd3fc 42%,#e0f2fe 58%,#38bdf8)}'
      + '.jc-frame-flowers{--fr-glow:rgba(251,113,133,.55);--fr-edge:#fecdd3;'
      + '--fr-band:linear-gradient(135deg,#fff1f2,#fda4af 40%,#fb7185 62%,#fecdd3)}'
      + '.jc-frame-rainbow{--fr-glow:rgba(168,85,247,.55);--fr-edge:#f0abfc;'
      + '--fr-band:conic-gradient(from 0deg,#ef4444,#f97316,#facc15,#22c55e,#3b82f6,#a855f7,#ef4444)}'
      + '.jc-frame-galaxy{--fr-glow:rgba(139,92,246,.65);--fr-edge:#c4b5fd;'
      + '--fr-band:linear-gradient(135deg,#312e81,#6d28d9 34%,#22d3ee 58%,#1e1b4b)}'
      /* per-frame motion on the band only */
      + '.jc-frame-rainbow>.jc-band{animation:jcHue 5s linear infinite}'
      + '.jc-frame-rainbow>.jc-band::before{content:"";position:absolute;inset:0;border-radius:50%;'
      + 'background:radial-gradient(circle,rgba(255,255,255,.18),transparent 60%)}'
      + '.jc-frame-neon>.jc-band,.jc-frame-fire>.jc-band,.jc-frame-gold>.jc-band,.jc-frame-princess>.jc-band,'
      + '.jc-frame-emerald>.jc-band,.jc-frame-snow>.jc-band,.jc-frame-galaxy>.jc-band,.jc-frame-king>.jc-band'
      + '{animation:jcGlow 2.8s ease-in-out infinite}'
      + '.dock-thumb.jc-frame{padding:2px;overflow:hidden!important}'
      + '.dock-thumb.jc-frame img{width:100%!important;height:100%!important;border-radius:50%!important;border:0!important;object-fit:cover}'
      + '@media (prefers-reduced-motion: reduce){.jc-frame *,.jc-frame *::before,.jc-frame *::after{animation:none!important}}'
      /* ---- gallery ---- */
      + '#' + PANEL_ID + '{margin:16px 0 6px;padding:14px;border:1px solid rgba(251,191,36,.28);border-radius:16px;'
      + 'background:linear-gradient(160deg,rgba(30,26,16,.85),rgba(14,15,24,.9))}'
      + '#' + PANEL_ID + ' h3{margin:0 0 4px;font-size:.95rem;color:#ffd166;font-weight:900}'
      + '#' + PANEL_ID + ' p{margin:0 0 12px;font-size:.75rem;color:#93a0b5;line-height:1.6}'
      + '#' + PANEL_ID + ' .jc-fr-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}'
      + '#' + PANEL_ID + ' .jc-fr-opt{appearance:none;border:1px solid rgba(255,255,255,.14);border-radius:14px;'
      + 'background:rgba(255,255,255,.04);padding:14px 5px 10px;display:grid;justify-items:center;gap:8px;cursor:pointer;color:#fff}'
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

  function el(cls, style) {
    var d = document.createElement('span');
    d.className = cls;
    if (style) d.setAttribute('style', style);
    return d;
  }

  function buildParticles(frame, wrap) {
    var old = wrap.querySelector('.jc-fx');
    if (old) old.remove();
    var spec = PARTICLES[frame.id];
    var extra = frame.id === 'fire' ? PARTICLES.fireEmber : null;
    if (!spec && !extra) return;
    var layer = el('jc-fx');
    [spec, extra].forEach(function (s) {
      if (!s) return;
      for (var i = 0; i < s.count; i++) {
        var dot = el(s.cls);
        if (s.glyph) dot.textContent = s.glyph;
        dot.style.left = (4 + Math.random() * 88).toFixed(1) + '%';
        dot.style.fontSize = (9 + Math.random() * 6).toFixed(1) + 'px';
        var base = s.cls.indexOf('rise') > 0 ? 1.6 : 3.2;
        dot.style.animationDuration = (base + Math.random() * 2.4).toFixed(2) + 's';
        dot.style.animationDelay = (-Math.random() * 4).toFixed(2) + 's';
        layer.appendChild(dot);
      }
    });
    wrap.appendChild(layer);
  }

  function onRing(orn, node, deg, extraStyle) {
    var rad = (deg - 90) * Math.PI / 180;
    var x = 50 + 44 * Math.cos(rad);
    var y = 50 + 44 * Math.sin(rad);
    node.style.left = x.toFixed(1) + '%';
    node.style.top = y.toFixed(1) + '%';
    if (extraStyle) node.setAttribute('style', node.getAttribute('style') + ';' + extraStyle);
    orn.appendChild(node);
    return node;
  }

  function buildOrnaments(frame, wrap) {
    ['jc-orn', 'jc-shine', 'jc-ring2'].forEach(function (cls) {
      var old = wrap.querySelector('.' + cls);
      if (old) old.remove();
    });
    var id = frame.id;
    var band = wrap.querySelector('.jc-band');
    if (!band) {
      band = el('jc-band');
      wrap.insertBefore(band, wrap.firstChild);
    }
    if (id === 'gold' || id === 'silver' || id === 'king' || id === 'emerald') {
      wrap.appendChild(el('jc-shine'));
    }
    var orn = el('jc-orn');

    if (id === 'king') {
      orn.appendChild(el('jc-crown'));
      orn.appendChild(el('jc-spark s1'));
      onRing(orn, el('jc-spark s2'), 150);
    }
    if (id === 'flowers') {
      [45, 135, 225, 315].forEach(function (deg, i) {
        var f = el('jc-flower', '--d:' + (i * 0.4).toFixed(2) + 's');
        for (var k = 0; k < 5; k++) f.appendChild(el('jc-petal', 'transform:rotate(' + (k * 72) + 'deg)'));
        f.appendChild(el('jc-flower-core'));
        onRing(orn, f, deg);
      });
    }
    if (id === 'snow') {
      [0, 60, 120, 180, 240, 300].forEach(function (deg, i) {
        onRing(orn, el('jc-frost', 'animation-delay:' + (i * 0.3).toFixed(1) + 's'), deg);
      });
    }
    if (id === 'emerald') {
      [0, 90, 180, 270].forEach(function (deg, i) {
        onRing(orn, el('jc-gem', 'animation-delay:' + (i * 0.5).toFixed(1) + 's'), deg);
      });
    }
    if (id === 'princess') onRing(orn, el('jc-face'), 225);
    if (id === 'galaxy') {
      orn.appendChild(el('jc-nebula'));
      orn.appendChild(el('jc-shoot'));
    }
    if (id === 'neon') orn.appendChild(el('jc-neon-arc'));

    if (orn.childNodes.length) wrap.appendChild(orn);
  }

  function frameAvatar(avatar, frame) {
    if (!avatar || !avatar.parentNode) return;
    if (avatar.id === 'dock-avatar') {
      var thumb = avatar.parentElement;
      if (!thumb) return;
      thumb.className = thumb.className.replace(/\bjc-frame\b|\bjc-frame-[a-z]+\b/g, '').trim() + ' jc-frame jc-frame-' + frame.id;
      buildParticles(frame, thumb);
      buildOrnaments(frame, thumb);
      return;
    }
    var wrap = avatar.closest ? avatar.closest('.jc-frame') : null;
    if (!wrap) {
      wrap = document.createElement('span');
      wrap.className = 'jc-frame';
      avatar.parentNode.insertBefore(wrap, avatar);
      wrap.appendChild(avatar);
    }
    wrap.className = 'jc-frame jc-frame-' + frame.id;
    buildOrnaments(frame, wrap);
    buildParticles(frame, wrap);
  }

  function cardOf(el2) {
    var node = el2;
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
    Array.prototype.forEach.call(document.querySelectorAll('.gate-profile img, .p-card .p-avatar, .p-card .profile-monogram'), function (avatar) {
      var card = cardOf(avatar);
      var name = ownProfileName();
      if (card) {
        var strong = card.querySelector('strong');
        name = strong ? strong.textContent : name;
      }
      if (isKidsName(name)) return;
      frameAvatar(avatar, frameFor(name, isVip));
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
      + '<p>فريم متحرك حوالين صورتك، بيظهر في شاشة «مين بيتفرج؟» وعلى كارت البروفايل. فريمين مجانيين للكل، وفريمات VIP، والباقي بيتفتح في المتجر بالنقط.</p>'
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
      img.style.width = '56px';
      img.style.height = '56px';
      img.style.borderRadius = '50%';
      preview.appendChild(img);
      buildParticles(frame, preview);
      buildOrnaments(frame, preview);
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
