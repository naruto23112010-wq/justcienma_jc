/* JustCinema — animated avatar frames.
 *
 * Each frame is drawn as SVG artwork around the profile picture: a banded ring
 * with multi-stop gradients, a bevel with a rim light, an inner shadow, a soft
 * outer glow and a specular sweep, plus themed ornaments and depth particles.
 * The photo itself never moves or animates. Two frames are free for every
 * profile, some are VIP, the rest carry a price in points for the store.
 */
(function () {
  'use strict';

  var KEY = 'jc_frames_v1';
  var MANIFEST_URL = 'frames/manifest.json?v=10';
  var GLYPHS = { star: '✦', flake: '❄', flame: '✹', heart: '♥', petal: '' };
  var STYLE_ID = 'jc-frames-style';
  var PANEL_ID = 'jc-frames-panel';
  var uid = 0;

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

  /* per-frame palette: [dark, mid, light, accent, glow] */
  var PALETTE = {
    silver: ['#4b5563', '#cbd5e1', '#ffffff', '#94a3b8', 'rgba(226,232,240,.55)'],
    king: ['#7c2d12', '#f59e0b', '#fff7cc', '#fde68a', 'rgba(253,224,71,.6)'],
    gold: ['#7c2d12', '#f59e0b', '#fff7cc', '#fcd34d', 'rgba(251,191,36,.6)'],
    princess: ['#9d174d', '#f9a8d4', '#fff1f2', '#fbcfe8', 'rgba(244,114,182,.6)'],
    neon: ['#0e7490', '#22d3ee', '#f0abfc', '#a855f7', 'rgba(34,211,238,.7)'],
    fire: ['#7f1d1d', '#ea580c', '#fde68a', '#fbbf24', 'rgba(249,115,22,.75)'],
    emerald: ['#065f46', '#10b981', '#d1fae5', '#6ee7b7', 'rgba(16,185,129,.65)'],
    snow: ['#0369a1', '#7dd3fc', '#f0f9ff', '#e0f2fe', 'rgba(125,211,252,.65)'],
    flowers: ['#9f1239', '#fb7185', '#fff1f2', '#fecdd3', 'rgba(251,113,133,.6)'],
    rainbow: ['#7c3aed', '#f97316', '#facc15', '#22c55e', 'rgba(168,85,247,.6)'],
    galaxy: ['#1e1b4b', '#6d28d9', '#22d3ee', '#c4b5fd', 'rgba(139,92,246,.7)']
  };

  var PARTICLES = {
    snow: { n: 10, glyph: '❄', cls: 'flake', size: [7, 13] },
    fire: { n: 8, glyph: '✹', cls: 'flame', size: [8, 14] },
    flowers: { n: 8, cls: 'petal', size: [6, 11] },
    princess: { n: 6, glyph: '♥', cls: 'heart', size: [7, 12] },
    galaxy: { n: 9, glyph: '✦', cls: 'star', size: [6, 12] },
    gold: { n: 4, glyph: '✦', cls: 'star', size: [5, 8] },
    king: { n: 4, glyph: '✦', cls: 'star', size: [5, 8] }
  };

  var manifestState = { started: false, promise: null };

  function loadManifest() {
    if (manifestState.started) return manifestState.promise;
    manifestState.started = true;
    var p = (typeof fetch === 'function')
      ? fetch(MANIFEST_URL, { cache: 'no-cache' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .catch(function () { return null; })
      : Promise.resolve(null);
    manifestState.promise = p.then(function (data) {
      if (!data || !data.frames || !data.frames.length) return false;
      data.frames.forEach(function (row) {
        if (!row || !row.id) return;
        var cur = null;
        for (var i = 0; i < FRAMES.length; i++) {
          if (FRAMES[i].id === row.id) { cur = FRAMES[i]; break; }
        }
        if (cur) {
          if (row.label) cur.label = row.label;
          if (row.tier) cur.tier = row.tier;
          if (typeof row.price === 'number') cur.price = row.price;
          cur.art = row.art || null;
          cur.glow = row.glow || null;
          cur.particles = row.particles || null;
          cur.ornaments = row.ornaments || null;
          cur.animate = row.animate === false ? false : true;
          cur.hole = typeof row.hole === 'number' ? row.hole : null;
          cur.holeX = typeof row.holeX === 'number' ? row.holeX : 0.5;
          cur.holeY = typeof row.holeY === 'number' ? row.holeY : 0.5;
          cur.halo = typeof row.halo === 'number' ? row.halo : null;
        } else if (row.tier) {
          FRAMES.push({
            id: row.id, label: row.label || row.id, tier: row.tier,
            price: typeof row.price === 'number' ? row.price : 0,
            art: row.art || null, glow: row.glow || null,
            particles: row.particles || null, ornaments: row.ornaments || null,
            animate: row.animate === false ? false : true,
            hole: typeof row.hole === 'number' ? row.hole : null,
            holeX: typeof row.holeX === 'number' ? row.holeX : 0.5,
            holeY: typeof row.holeY === 'number' ? row.holeY : 0.5,
            halo: typeof row.halo === 'number' ? row.halo : null
          });
        }
      });
      return true;
    });
    return manifestState.promise;
  }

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
    if (frame.tier === 'vip') return Boolean(isVip);
    return frame.tier === 'points' && Boolean(window.JCStore && window.JCStore.isOwned('frame', frame.id));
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

  /* ---------- artwork ---------- */

  function ringPos(deg, radius) {
    var r = (deg - 90) * Math.PI / 180;
    return [50 + radius * Math.cos(r), 50 + radius * Math.sin(r)];
  }

  function crownOrnament() {
    return '<g class="jc-orn jc-crown">'
      + '<path d="M36 12.6 L38.6 3.4 L44.8 8.4 L50 1.4 L55.2 8.4 L61.4 3.4 L64 12.6 Z" fill="url(#gGold)" stroke="rgba(120,53,15,.55)" stroke-width=".7"/>'
      + '<rect x="35.4" y="12.4" width="29.2" height="4" rx="2" fill="url(#gGold)"/>'
      + '<circle cx="50" cy="6.4" r="1.5" fill="#fff8dc"/>'
      + '<circle cx="40.4" cy="11" r="1.15" fill="#fff8dc" opacity=".9"/>'
      + '<circle cx="59.6" cy="11" r="1.15" fill="#fff8dc" opacity=".9"/>'
      + '</g>';
  }

  function flowerOrnament(x, y, delay, scale) {
    var petals = '';
    for (var k = 0; k < 5; k++) {
      petals += '<ellipse cx="0" cy="-4.6" rx="2.5" ry="4.2" fill="url(#gPetal)" transform="rotate(' + (k * 72) + ')"/>';
    }
    return '<g class="jc-orn" transform="translate(' + x + ',' + y + ') scale(' + scale + ')">'
      + '<g class="jc-flower" style="animation-delay:' + delay + 's">' + petals
      + '<circle cx="0" cy="0" r="1.9" fill="url(#gGold)"/></g></g>';
  }

  function snowflakeOrnament(x, y, delay, scale) {
    var arms = '';
    for (var k = 0; k < 6; k++) {
      arms += '<g transform="rotate(' + (k * 60) + ')">'
        + '<line x1="0" y1="0" x2="0" y2="-6" stroke="#eaf7ff" stroke-width="1.1" stroke-linecap="round"/>'
        + '<line x1="0" y1="-3.6" x2="-1.8" y2="-5.2" stroke="#eaf7ff" stroke-width=".9" stroke-linecap="round"/>'
        + '<line x1="0" y1="-3.6" x2="1.8" y2="-5.2" stroke="#eaf7ff" stroke-width=".9" stroke-linecap="round"/>'
        + '</g>';
    }
    return '<g class="jc-orn jc-frost" style="animation-delay:' + delay + 's" transform="translate(' + x + ',' + y + ') scale(' + scale + ')">'
      + arms + '<circle cx="0" cy="0" r="1.1" fill="#fff"/></g>';
  }

  function gemOrnament(x, y, delay, scale) {
    return '<g class="jc-orn" transform="translate(' + x + ',' + y + ') scale(' + (scale || 1) + ')"><g class="jc-gem" style="animation-delay:' + delay + 's">'
      + '<path d="M0 -5 L3.6 0 L0 5 L-3.6 0 Z" fill="url(#gGem)" stroke="rgba(255,255,255,.75)" stroke-width=".6"/>'
      + '<path d="M0 -5 L1.2 0 L0 5 L-1.2 0 Z" fill="rgba(255,255,255,.5)"/></g></g>';
  }

  function faceOrnament(x, y) {
    return '<g class="jc-orn" transform="translate(' + x + ',' + y + ')"><g class="jc-face">'
      + '<circle r="8" fill="url(#gFace)"/>'
      + '<circle cx="-2.6" cy="-1.6" r="1.05" fill="#3b2a06"/>'
      + '<circle cx="2.6" cy="-1.6" r="1.05" fill="#3b2a06"/>'
      + '<path d="M-3.4 2.4 Q0 5.6 3.4 2.4" fill="none" stroke="#3b2a06" stroke-width="1.1" stroke-linecap="round"/>'
      + '</g></g>';
  }

  function starOrnament(x, y, delay, scale) {
    return '<g class="jc-orn jc-star" style="animation-delay:' + delay + 's" transform="translate(' + x + ',' + y + ') scale(' + scale + ')">'
      + '<path d="M0 -4.6 L1.15 -1.15 L4.6 0 L1.15 1.15 L0 4.6 L-1.15 1.15 L-4.6 0 L-1.15 -1.15 Z" fill="#fff"/></g>';
  }

  function ornamentsFor(id) {
    var out = '';
    if (id === 'king') {
      out += crownOrnament();
      out += starOrnament.apply(null, ringPos(140, 44).concat(['.2s', 1.5]));
      out += starOrnament.apply(null, ringPos(220, 44).concat(['.9s', 1.1]));
    }
    if (id === 'flowers') {
      [45, 135, 225, 315].forEach(function (deg, i) {
        var p = ringPos(deg, 44);
        out += flowerOrnament(p[0].toFixed(1), p[1].toFixed(1), (i * 0.45).toFixed(2), 1.25);
      });
    }
    if (id === 'snow') {
      [0, 60, 120, 180, 240, 300].forEach(function (deg, i) {
        var p = ringPos(deg, 44);
        out += snowflakeOrnament(p[0].toFixed(1), p[1].toFixed(1), (i * 0.35).toFixed(2), 1.15);
      });
    }
    if (id === 'emerald') {
      [0, 90, 180, 270].forEach(function (deg, i) {
        var p = ringPos(deg, 43.5);
        out += gemOrnament(p[0].toFixed(1), p[1].toFixed(1), (i * 0.5).toFixed(2), 1.2);
      });
    }
    if (id === 'princess') {
      var fp = ringPos(225, 43);
      out += faceOrnament(fp[0].toFixed(1), fp[1].toFixed(1));
    }
    if (id === 'galaxy') {
      [20, 95, 165, 250, 320].forEach(function (deg, i) {
        var p = ringPos(deg, 43);
        out += starOrnament(p[0].toFixed(1), p[1].toFixed(1), (i * 0.4).toFixed(2), 1);
      });
      out += '<path class="jc-shoot" d="M14 22 L30 30" stroke="url(#gShoot)" stroke-width="1.6" stroke-linecap="round"/>';
    }
    return out;
  }

  function svgFor(id) {
    var p = PALETTE[id] || PALETTE.silver;
    var u = 'jc' + (++uid);
    var rainbow = id === 'rainbow';
    var bandGradient = rainbow
      ? '<linearGradient id="band' + u + '" x1="0" y1="0" x2="1" y2="1">'
        + '<stop offset="0" stop-color="#ef4444"/><stop offset=".18" stop-color="#f97316"/>'
        + '<stop offset=".36" stop-color="#facc15"/><stop offset=".54" stop-color="#22c55e"/>'
        + '<stop offset=".72" stop-color="#3b82f6"/><stop offset=".88" stop-color="#a855f7"/>'
        + '<stop offset="1" stop-color="#ef4444"/></linearGradient>'
      : '<linearGradient id="band' + u + '" x1="0" y1="0" x2="1" y2="1">'
        + '<stop offset="0" stop-color="' + p[2] + '"/>'
        + '<stop offset=".13" stop-color="' + p[1] + '"/>'
        + '<stop offset=".27" stop-color="' + p[2] + '"/>'
        + '<stop offset=".45" stop-color="' + p[1] + '"/>'
        + '<stop offset=".74" stop-color="' + p[1] + '"/>'
        + '<stop offset=".92" stop-color="' + p[0] + '"/>'
        + '<stop offset="1" stop-color="' + p[1] + '"/></linearGradient>';

    return '<svg class="jc-svg" viewBox="0 0 100 100" aria-hidden="true">'
      + '<defs>'
      + bandGradient
      + '<linearGradient id="bev' + u + '" x1="0" y1="0" x2="0" y2="1">'
      + '<stop offset="0" stop-color="#ffffff" stop-opacity=".6"/>'
      + '<stop offset=".3" stop-color="#ffffff" stop-opacity=".1"/>'
      + '<stop offset=".55" stop-color="#000000" stop-opacity=".04"/>'
      + '<stop offset=".8" stop-color="#000000" stop-opacity=".2"/>'
      + '<stop offset="1" stop-color="#000000" stop-opacity=".42"/></linearGradient>'
      + '<radialGradient id="glow' + u + '" cx="50%" cy="50%" r="50%">'
      + '<stop offset=".72" stop-color="' + p[4] + '" stop-opacity="0"/>'
      + '<stop offset=".9" stop-color="' + p[4] + '" stop-opacity=".85"/>'
      + '<stop offset="1" stop-color="' + p[4] + '" stop-opacity="0"/></radialGradient>'
      + '<linearGradient id="shn' + u + '" x1="0" y1="0" x2="1" y2="0">'
      + '<stop offset="0" stop-color="#fff" stop-opacity="0"/>'
      + '<stop offset=".5" stop-color="#fff" stop-opacity=".85"/>'
      + '<stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>'
      + '<linearGradient id="rim' + u + '" x1="0" y1="0" x2="1" y2="1">'
      + '<stop offset="0" stop-color="#fff" stop-opacity=".95"/>'
      + '<stop offset=".4" stop-color="#fff" stop-opacity=".18"/>'
      + '<stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>'
      + '<linearGradient id="gGold" x1="0" y1="0" x2="0" y2="1">'
      + '<stop offset="0" stop-color="#fef3c7"/><stop offset=".45" stop-color="#fbbf24"/><stop offset="1" stop-color="#b45309"/></linearGradient>'
      + '<linearGradient id="gPetal" x1="0" y1="0" x2="0" y2="1">'
      + '<stop offset="0" stop-color="#fff1f2"/><stop offset=".55" stop-color="#fda4af"/><stop offset="1" stop-color="#fb7185"/></linearGradient>'
      + '<linearGradient id="gGem" x1="0" y1="0" x2="1" y2="1">'
      + '<stop offset="0" stop-color="#a7f3d0"/><stop offset=".5" stop-color="#10b981"/><stop offset="1" stop-color="#065f46"/></linearGradient>'
      + '<radialGradient id="gFace" cx="35%" cy="30%" r="75%">'
      + '<stop offset="0" stop-color="#fef9c3"/><stop offset=".7" stop-color="#fbbf24"/><stop offset="1" stop-color="#d97706"/></radialGradient>'
      + '<linearGradient id="gShoot" x1="0" y1="0" x2="1" y2="1">'
      + '<stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".95"/></linearGradient>'
      + '<mask id="ring' + u + '" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">'
      + '<rect x="0" y="0" width="100" height="100" fill="#fff"/>'
      + '<circle cx="50" cy="50" r="37.4" fill="#000"/></mask>'
      + '<filter id="soft' + u + '" x="-30%" y="-30%" width="160%" height="160%">'
      + '<feGaussianBlur stdDeviation="1.1"/></filter>'
      + '</defs>'
      /* outer glow */
      + '<circle class="jc-glow" cx="50" cy="50" r="50" fill="url(#glow' + u + ')"/>'
      /* band */
      + '<g class="jc-band' + (rainbow ? ' jc-hue' : '') + '">'
      + '<g mask="url(#ring' + u + ')">'
      + '<circle cx="50" cy="50" r="50" fill="url(#band' + u + ')"/>'
      + '<circle cx="50" cy="50" r="50" fill="url(#bev' + u + ')" opacity=".26"/>'
      + '<ellipse cx="23.5" cy="23" rx="11.5" ry="6.2" fill="#ffffff" opacity=".2" transform="rotate(-40 23.5 23)"/>'
      + '<ellipse cx="76" cy="76.5" rx="9" ry="5" fill="#ffffff" opacity=".1" transform="rotate(-40 76 76.5)"/>'
      + '</g>'
      + '</g>'
      /* rim light arc + inner shadow */
      + '<circle cx="50" cy="50" r="49.2" fill="none" stroke="url(#rim' + u + ')" stroke-width="1.6" opacity=".9"/>'
      + '<circle cx="50" cy="50" r="49.7" fill="none" stroke="' + p[2] + '" stroke-width="1" opacity=".85"/>'
      + '<circle cx="50" cy="50" r="38.3" fill="none" stroke="' + p[0] + '" stroke-width="1.1" opacity=".7"/>'
      + '<circle cx="50" cy="50" r="46.4" fill="none" stroke="#ffffff" stroke-width="3.2" opacity=".26"'
      + ' stroke-dasharray="52 240" stroke-linecap="round" transform="rotate(-42 50 50)"/>'
      + '<circle cx="50" cy="50" r="37.6" fill="none" stroke="#05070d" stroke-width="2.4" opacity=".55" filter="url(#soft' + u + ')"/>'
      + '<circle cx="50" cy="50" r="36.6" fill="none" stroke="#ffffff" stroke-width=".7" opacity=".14"/>'
      /* ornaments */
      + ornamentsFor(id)
      + '</svg>';
  }

  /* ---------- styles ---------- */

  function css() {
    return ''
      + '@keyframes jcGlowPulse{0%,100%{opacity:.45}50%{opacity:.9}}'
      + '@keyframes jcSweep{0%,58%{transform:translateX(-40px)}86%,100%{transform:translateX(140px)}}'
      + '@keyframes jcHue{to{filter:hue-rotate(360deg)}}'
      + '@keyframes jcCrown{0%,100%{transform:translateY(0) rotate(-2deg)}50%{transform:translateY(-1.6px) rotate(2deg)}}'
      + '@keyframes jcBloom{0%,100%{transform:scale(.82) rotate(-8deg)}50%{transform:scale(1.08) rotate(8deg)}}'
      + '@keyframes jcTwinkle{0%,100%{opacity:.35}50%{opacity:1}}'
      + '@keyframes jcFaceBob{0%,100%{transform:translateY(0) rotate(-8deg)}50%{transform:translateY(-1.4px) rotate(8deg)}}'
      + '@keyframes jcShoot{0%{opacity:0}12%{opacity:1}46%{opacity:1;transform:translate(16px,10px)}60%,100%{opacity:0;transform:translate(16px,10px)}}'
      + '@keyframes jcFall{0%{top:-12%;opacity:0}14%{opacity:1}82%{opacity:1}100%{top:104%;opacity:0}}'
      + '@keyframes jcRise{0%{bottom:-12%;opacity:0}24%{opacity:.95}100%{bottom:100%;opacity:0}}'
      /* frame box */
      + '.jc-frame{position:relative;display:inline-grid;place-items:center;aspect-ratio:1;isolation:isolate;'
      + 'vertical-align:middle;width:var(--fr-size,100%);height:var(--fr-size,auto);overflow:visible;z-index:0}'
      + '.gate-profile strong,.gate-profile .gate-name,.gate-profile .jc-vip-chip,.gate-profile .gate-badge,'
      + '.p-card strong,.p-card .p-name,.p-card .p-badge{position:relative;z-index:6}'
      + '.jc-frame>img,.jc-frame>.profile-monogram{position:relative;z-index:2;display:block!important;'
      + 'width:var(--fr-photo,71.43%)!important;height:auto!important;aspect-ratio:1;border-radius:50%!important;border:0!important;'
      + 'object-fit:cover;margin:0!important;animation:none!important;transform:none!important;'
      + 'box-shadow:0 3px 8px rgba(0,0,0,.55)}'
      /* the home dock's avatar sits in a 39x35 thumbnail box with overflow
         hidden, which would clip the ring away entirely: the box gives the
         space back and the frame is sized to the dock, not to the photo */
      + '.dock-thumb.jc-frame-host{overflow:visible!important;border:0!important;border-radius:0!important;'
      + 'background:transparent!important;box-shadow:none!important}'
      + '.dock-thumb.jc-frame-host .jc-frame{--fr-size:44px!important;--fr-photo:31px!important}'
      + '.jc-svg{position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none;overflow:visible}'
      + '.jc-svg .jc-glow{animation:jcGlowPulse 3.4s ease-in-out infinite}'
      + '.jc-svg .jc-sweep{animation:jcSweep 4.6s ease-in-out infinite}'
      + '.jc-svg .jc-hue{animation:jcHue 6s linear infinite}'
      + '.jc-svg .jc-crown{animation:jcCrown 3s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}'
      + '.jc-svg .jc-flower{animation:jcBloom 3.6s ease-in-out infinite;transform-box:fill-box;transform-origin:center}'
      + '.jc-svg .jc-frost{animation:jcTwinkle 3.2s ease-in-out infinite}'
      + '.jc-svg .jc-gem{animation:jcTwinkle 3.4s ease-in-out infinite}'
      + '.jc-svg .jc-star{animation:jcTwinkle 2.6s ease-in-out infinite}'
      + '.jc-svg .jc-face{animation:jcFaceBob 2.6s ease-in-out infinite;transform-box:fill-box;transform-origin:center}'
      + '.jc-svg .jc-shoot{animation:jcShoot 5s ease-in-out infinite}'
      /* supplied-artwork mode */
      + '.jc-bandwrap{position:absolute;inset:0;z-index:1;display:block;pointer-events:none}'
      + '.jc-bandwrap>.jc-band{width:100%!important;height:100%!important;display:block!important;'
      + 'object-fit:contain;border-radius:0!important;border:0!important;margin:0!important;'
      + 'box-shadow:none!important;animation:none!important;transform:none!important}'
      + '.jc-glowpulse{position:absolute;inset:-8%;z-index:0;border-radius:50%;pointer-events:none;'
      + 'background:radial-gradient(circle at 50% 50%,transparent 54%,var(--fr-glow,transparent) 70%,transparent 88%);'
      + 'opacity:.55;filter:blur(2px);animation:jcGlowPulse 3.8s ease-in-out infinite}'
      + '.jc-orn-layer{position:absolute;inset:0;z-index:4;pointer-events:none}'
      + '.jc-orn-img{position:absolute;display:block;height:auto;transform:translate(-50%,-50%);'
      + 'filter:drop-shadow(0 2px 3px rgba(0,0,0,.5));animation-iteration-count:infinite;'
      + 'animation-timing-function:ease-in-out;animation-delay:var(--orn-delay,0s)}'
      + '.jc-anim-bob{animation-name:jcOrnBob;animation-duration:3.2s}'
      + '.jc-anim-bloom{animation-name:jcOrnBloom;animation-duration:3.6s}'
      + '.jc-anim-twinkle{animation-name:jcOrnTwinkle;animation-duration:3s}'
      + '.jc-anim-sway{animation-name:jcOrnSway;animation-duration:4.2s}'
      + '@keyframes jcOrnBob{0%,100%{transform:translate(-50%,-50%) translateY(0) rotate(var(--orn-rot,0deg))}'
      + '50%{transform:translate(-50%,-50%) translateY(-7%) rotate(calc(var(--orn-rot,0deg) + 3deg))}}'
      + '@keyframes jcOrnBloom{0%,100%{transform:translate(-50%,-50%) scale(.9) rotate(var(--orn-rot,0deg))}'
      + '50%{transform:translate(-50%,-50%) scale(1.1) rotate(calc(var(--orn-rot,0deg) + 10deg))}}'
      + '@keyframes jcOrnTwinkle{0%,100%{opacity:.45;transform:translate(-50%,-50%) scale(.92) rotate(var(--orn-rot,0deg))}'
      + '50%{opacity:1;transform:translate(-50%,-50%) scale(1.06) rotate(var(--orn-rot,0deg))}}'
      + '@keyframes jcOrnSway{0%,100%{transform:translate(-50%,-50%) rotate(calc(var(--orn-rot,0deg) - 6deg))}'
      + '50%{transform:translate(-50%,-50%) rotate(calc(var(--orn-rot,0deg) + 6deg))}}'
      /* depth particles: near ones big and sharp, far ones small and blurred */
      + '.jc-fx{position:absolute;inset:0;border-radius:50%;overflow:hidden;pointer-events:none;z-index:3;'
      + '-webkit-mask:radial-gradient(circle at 50% 50%,transparent 0 60%,#000 63%);'
      + 'mask:radial-gradient(circle at 50% 50%,transparent 0 60%,#000 63%)}'
      + '.jc-fx>*{position:absolute;display:block;line-height:1;animation-timing-function:linear;animation-iteration-count:infinite}'
      + '.jc-fx>.fall{animation-name:jcFall}'
      + '.jc-fx>.rise{animation-name:jcRise}'
      + '.jc-fx>.flake{color:#f4fcff;text-shadow:0 0 6px rgba(125,211,252,.95)}'
      + '.jc-fx>.flame{color:#fdba74;text-shadow:0 0 9px rgba(249,115,22,1)}'
      + '.jc-fx>.star{color:#f5f3ff;text-shadow:0 0 7px rgba(196,181,253,1)}'
      + '.jc-fx>.heart{color:#fecdd3;text-shadow:0 0 7px rgba(244,114,182,1)}'
      + '.jc-fx>.petal{width:8%;height:6%;border-radius:62% 0 62% 0;'
      + 'background:linear-gradient(140deg,#fff1f2,#fb7185);box-shadow:0 0 6px rgba(251,113,133,.85)}'
      + '.jc-fx>.far{filter:blur(1px);opacity:.55}'
      /* gallery */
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
      + '#' + PANEL_ID + ' .jc-fr-price.paid{background:rgba(148,163,184,.14);color:#cbd5e1;border:1px solid rgba(148,163,184,.3)}'
      + '@media (prefers-reduced-motion: reduce){.jc-svg *,.jc-fx *,.jc-orn-img,.jc-glowpulse{animation:none!important}}';
  }

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    var st = document.createElement('style');
    st.id = STYLE_ID;
    st.textContent = css();
    document.head.appendChild(st);
  }

  /* ---------- mounting ---------- */

  function buildParticles(frame, wrap) {
    var old = wrap.querySelector('.jc-fx');
    if (old) old.remove();
    var spec = frame.particles || PARTICLES[frame.id];
    if (!spec) return;
    if (spec.kind) {
      spec = { n: spec.count || 5, cls: spec.kind, glyph: GLYPHS[spec.kind] || '', size: spec.size || [6, 12] };
    }
    var layer = document.createElement('span');
    layer.className = 'jc-fx';
    for (var i = 0; i < spec.n; i++) {
      var far = i % 3 === 2;
      var dot = document.createElement('span');
      dot.className = (spec.cls === 'petal' ? 'petal' : spec.cls) + ' ' + (frame.id === 'fire' ? 'rise' : 'fall') + (far ? ' far' : '');
      if (spec.glyph) dot.textContent = spec.glyph;
      var size = spec.size[0] + Math.random() * (spec.size[1] - spec.size[0]);
      dot.style.fontSize = size.toFixed(1) + 'px';
      dot.style.left = (4 + Math.random() * 88).toFixed(1) + '%';
      dot.style.animationDuration = ((frame.id === 'fire' ? 1.8 : 3.4) + Math.random() * 2.6).toFixed(2) + 's';
      dot.style.animationDelay = (-Math.random() * 4).toFixed(2) + 's';
      layer.appendChild(dot);
    }
    wrap.appendChild(layer);
  }

  /* Supplied artwork mode: a transparent PNG ring behind the photo, with the
   * animation layer (glow pulse, ornament sprites, particles) on top. Falls
   * back to the drawn SVG ring if the artwork fails to load. */
  function rgbaOf(hex, a) {
    var m = /^#([0-9a-f]{6})$/i.exec(String(hex || ''));
    if (!m) return 'rgba(255,255,255,' + a + ')';
    var n = parseInt(m[1], 16);
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a.toFixed(2) + ')';
  }

  function buildArt(frame, wrap) {
    var pic = document.createElement('picture');
    pic.className = 'jc-bandwrap';
    var src = document.createElement('source');
    src.srcset = frame.art.replace(/\.png$/i, '.webp');
    src.type = 'image/webp';
    var im = document.createElement('img');
    im.className = 'jc-band';
    im.alt = '';
    im.decoding = 'async';
    im.loading = 'lazy';
    im.src = frame.art;
    im.addEventListener('error', function () {
      if (pic.parentNode) pic.remove();
      if (!wrap.querySelector('.jc-svg')) wrap.insertAdjacentHTML('afterbegin', svgFor(frame.id));
    });
    /* the site's card rule sizes every img inside a profile card with
     * !important; an inline !important is the only declaration that outranks
     * it, so the artwork keeps filling its own box instead of being squashed
     * into a corner of it */
    im.style.setProperty('width', '100%', 'important');
    im.style.setProperty('height', '100%', 'important');
    im.style.setProperty('object-fit', 'contain', 'important');
    im.style.setProperty('background', 'transparent', 'important');
    im.style.setProperty('border', '0', 'important');
    im.style.setProperty('border-radius', '0', 'important');
    im.style.setProperty('box-shadow', 'none', 'important');
    pic.appendChild(src);
    pic.appendChild(im);
    wrap.insertBefore(pic, wrap.firstChild);
    /* the halo follows the artwork's own silhouette: a tight drop shadow on the
     * artwork itself, not a soft bloom behind it, and nothing at all on the
     * white line-art frames where any glow reads as a white wash */
    var haloA = (typeof frame.halo === 'number') ? frame.halo : 0.3;
    if (frame.animate === false) haloA = 0;
    if (frame.glow && haloA > 0) {
      im.style.filter = 'drop-shadow(0 0 2px ' + rgbaOf(frame.glow, haloA)
        + ') drop-shadow(0 0 6px ' + rgbaOf(frame.glow, haloA * 0.55) + ')';
    }
  }

  function buildOrnaments(frame, wrap) {
    var list = frame.ornaments;
    if (!list || !list.length) return;
    var layer = document.createElement('span');
    layer.className = 'jc-orn-layer';
    list.forEach(function (o) {
      if (!o || !o.sprite) return;
      var im = document.createElement('img');
      im.className = 'jc-orn-img jc-anim-' + (o.anim || 'bob');
      im.src = o.sprite;
      im.alt = '';
      im.decoding = 'async';
      im.loading = 'lazy';
      im.style.left = (o.x == null ? 50 : o.x) + '%';
      im.style.top = (o.y == null ? 50 : o.y) + '%';
      im.style.setProperty('width', (o.size || 26) + '%', 'important');
      im.style.setProperty('height', 'auto', 'important');
      im.style.setProperty('background', 'transparent', 'important');
      im.style.setProperty('border', '0', 'important');
      im.style.setProperty('border-radius', '0', 'important');
      im.style.setProperty('box-shadow', 'none', 'important');
      im.style.setProperty('--orn-delay', (o.delay || 0) + 's');
      im.style.setProperty('--orn-rot', (o.rotate || 0) + 'deg');
      layer.appendChild(im);
    });
    wrap.appendChild(layer);
  }

  function paintFrame(frame, wrap) {
    ['.jc-svg', '.jc-fx', '.jc-bandwrap', '.jc-glowpulse', '.jc-orn-layer'].forEach(function (sel) {
      Array.prototype.forEach.call(wrap.querySelectorAll(sel), function (n) { n.remove(); });
    });
    wrap.className = 'jc-frame jc-frame-' + frame.id;
    if (frame.art) buildArt(frame, wrap);
    else wrap.insertAdjacentHTML('afterbegin', svgFor(frame.id));
    if (frame.animate !== false) {
      buildOrnaments(frame, wrap);
      buildParticles(frame, wrap);
    }
  }

  /* Supplied artwork carries its own opening. Scaling the art by a shared
   * multiple blows ornament-heavy frames up over the card, so each frame is
   * scaled from its own measured hole: the transparent opening is sized to the
   * avatar's diameter, and whatever the artwork draws outside that ring grows
   * in proportion instead of exploding. */
  function holeOf(frame) {
    var h = frame && frame.hole;
    return (typeof h === 'number' && h > 0.15 && h < 1) ? h : null;
  }

  function layoutFrame(wrap, avatar, frame, avatarPx) {
    var hole = holeOf(frame);
    var card = cardOf(avatar);
    var box, photo;
    if (hole) {
      if (card) {
        box = Math.round(avatarPx / hole);
        photo = avatarPx;
      } else {
        box = Number(wrap.getAttribute('data-box')) || Math.round(avatarPx * 1.4);
        photo = Math.round(box * hole);
      }
    } else {
      box = Number(wrap.getAttribute('data-box')) || Math.round(avatarPx * 1.4);
      photo = Math.round(box * 0.7143);
    }
    wrap.style.setProperty('--fr-size', box + 'px');
    wrap.style.setProperty('--fr-photo', photo + 'px');
    var dx = hole ? Math.round(((frame.holeX || 0.5) - 0.5) * box) : 0;
    var dy = hole ? Math.round(((frame.holeY || 0.5) - 0.5) * box) : 0;
    if (card) {
      /* a profile card gives the frame its own slot, so the art can never land
       * on the name, the tier badge or the card edge */
      wrap.style.margin = '0';
    } else {
      var neg = Math.round((box - avatarPx) / 2);
      wrap.style.margin = '-' + neg + 'px';
    }
    wrap.style.left = (-dx) + 'px';
    wrap.style.top = (-dy) + 'px';
    if (avatar && avatar.style) { avatar.style.left = dx + 'px'; avatar.style.top = dy + 'px'; }
    wrap.setAttribute('data-fr', String(avatarPx));
  }

  function frameAvatar(avatar, frame) {
    if (!avatar || !avatar.parentNode) return;
    var wrap = avatar.closest ? avatar.closest('.jc-frame') : null;
    var avatarPx;
    if (wrap) {
      avatarPx = Number(wrap.getAttribute('data-fr')) || Math.round(avatar.getBoundingClientRect().width || 0);
    } else {
      /* measure before wrapping: once the avatar is inside the frame its width
       * follows the frame, so measuring later would feed back on itself */
      avatarPx = Math.round(avatar.getBoundingClientRect().width || avatar.offsetWidth || avatar.clientWidth || 0);
      if (!avatarPx) {
        var host = avatar.parentElement;
        avatarPx = Math.round((host && (host.getBoundingClientRect().width || host.offsetWidth)) || 64);
      }
      wrap = document.createElement('span');
      wrap.className = 'jc-frame';
      wrap.setAttribute('data-fr', String(avatarPx));
      wrap.style.setProperty('--fr-size', Math.round(avatarPx * 1.4) + 'px');
      avatar.parentNode.insertBefore(wrap, avatar);
      wrap.appendChild(avatar);
    }
    layoutFrame(wrap, avatar, frame, avatarPx);
    paintFrame(frame, wrap);
  }

  function cardOf(node) {
    var n = node;
    for (var i = 0; i < 4 && n; i++) {
      n = n.parentElement;
      if (!n) return null;
      if (n.classList && (n.classList.contains('gate-profile') || n.classList.contains('p-card'))) return n;
    }
    return null;
  }

  function frameFor(name, isVip) {
    var own = ownProfileName();
    var fallback = (isVip && samePerson(name, own)) ? 'gold' : 'silver';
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
      var thumb = dock.closest ? dock.closest('.dock-thumb') : null;
      if (isKidsName(activeName)) {
        if (thumb) thumb.classList.remove('jc-frame-host');
      } else {
        frameAvatar(dock, frameFor(activeName, isVip));
        if (thumb) thumb.classList.add('jc-frame-host');
      }
    }
  }

  function buildPanel(isVip) {
    var panel = document.createElement('section');
    panel.id = PANEL_ID;
    panel.innerHTML = '<h3>🖼 فريمات البروفايل</h3>'
      + '<p>فريم متحرك حوالين صورتك، بيظهر في شاشة «مين بيتفرج؟» وعلى كارت البروفايل. فريمين مجانيين للكل، وفريمات VIP، وفريمات تقدر تفتحها بالنقط من <a href="store.html" style="color:#fbbf24;font-weight:900">المتجر</a>.</p>'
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
      preview.className = 'jc-frame';
      var img = document.createElement('img');
      img.src = 'https://api.dicebear.com/9.x/bottts-neutral/svg?seed=' + encodeURIComponent(own || 'JustCinema');
      img.alt = '';
      img.style.width = '60px';
      img.style.height = '60px';
      preview.setAttribute('data-box', '84');
      preview.setAttribute('data-fr', '60');
      preview.appendChild(img);
      layoutFrame(preview, img, frame, 60);
      paintFrame(frame, preview);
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
          price.textContent = frame.tier === 'vip' ? 'محتاج VIP' : 'افتح المتجر';
          window.location.href = frame.tier === 'vip' ? 'subscribe.html' : 'store.html?item=frame:' + encodeURIComponent(frame.id);
          return;
        }
        var map = read();
        map[own] = frame.id;
        write(map);
        if (window.JCStore && typeof window.JCStore.applyFrame === 'function') window.JCStore.applyFrame(frame.id);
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
    loadManifest().then(function () {
      var vipPromise = (typeof window.JC_VIP_CHECK === 'function')
      ? Promise.resolve(window.JC_VIP_CHECK()).catch(function () { return null; })
      : Promise.resolve(null);
      vipPromise.then(function (vip) {
        if (document.querySelector('.profiles-grid')) mountPanel(Boolean(vip));
        paint(Boolean(vip));
      });
    });
  }

  window.JC_FRAMES = {
    list: FRAMES,
    manifest: loadManifest,
    paint: paint,
    chosen: function () { return chosenFor(ownProfileName()); },
    set: function (id) { var map = read(); map[ownProfileName()] = id; write(map); paint(Boolean(window.JCStore && window.JCStore.state && window.JCStore.state().vip)); }
  };
  window.addEventListener('jc-vip-status-updated', run);
  window.addEventListener('jc-store-ready', run);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();
