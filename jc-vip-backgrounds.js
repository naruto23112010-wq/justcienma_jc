/* JustCinema — VIP profile covers.
 *
 * A VIP picks a background for a profile from a fixed set of built-in covers.
 * The choice is stored per profile on this device and painted on the profile
 * cards and the profile picker. Non-VIPs never see the picker.
 */
(function () {
  'use strict';

  var KEY = 'jc_profile_cover_v1';
  var STYLE_ID = 'jc-cover-style';
  var BTN_ID = 'jc-cover-btn';
  var SHEET_ID = 'jc-cover-sheet';

  var COVERS = [
    { id: 'night', label: 'ليل سينما', css: 'linear-gradient(150deg,#101a33,#060a14)' },
    { id: 'gold', label: 'دهبي VIP', css: 'linear-gradient(150deg,#3a2a08,#12100a)' },
    { id: 'cinema', label: 'أحمر السينما', css: 'linear-gradient(150deg,#3a0d12,#12070a)' },
    { id: 'neon', label: 'نيون', css: 'linear-gradient(150deg,#0b2a35,#08131a)' },
    { id: 'violet', label: 'بنفسجي', css: 'linear-gradient(150deg,#2a1440,#100a1a)' },
    { id: 'emerald', label: 'أخضر', css: 'linear-gradient(150deg,#0d2f24,#08140f)' },
    { id: 'sunset', label: 'غروب', css: 'linear-gradient(150deg,#3b1d10,#160d09)' },
    { id: 'plain', label: 'افتراضي', css: '' }
  ];

  function read() {
    try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; }
  }

  function write(map) {
    try { localStorage.setItem(KEY, JSON.stringify(map || {})); } catch (e) { /* ignore */ }
  }

  function css() {
    return ''
      + '#' + BTN_ID + '{display:inline-flex;align-items:center;gap:7px;padding:9px 13px;border-radius:11px;'
      + 'border:1px solid rgba(251,191,36,.55);background:rgba(251,191,36,.14);color:#ffd166;'
      + 'font:900 .8rem system-ui,Tahoma,sans-serif;cursor:pointer}'
      + '#' + BTN_ID + ':hover,#' + BTN_ID + ':focus-visible{background:rgba(251,191,36,.26);outline:none}'
      + '#' + SHEET_ID + '{position:fixed;inset:0;z-index:2147483000;display:none;align-items:flex-end;justify-content:center;'
      + 'background:rgba(2,4,10,.72);padding:14px}'
      + '#' + SHEET_ID + '.is-open{display:flex}'
      + '#' + SHEET_ID + ' .jc-cover-card{width:min(520px,100%);max-height:80dvh;overflow:auto;border-radius:18px;'
      + 'border:1px solid var(--border);background:linear-gradient(160deg,#151a26,#0b0e16);padding:15px}'
      + '#' + SHEET_ID + ' h3{margin:0 0 4px;font-size:1rem;color:#fff}'
      + '#' + SHEET_ID + ' p{margin:0 0 12px;font-size:.76rem;color:var(--muted);line-height:1.6}'
      + '#' + SHEET_ID + ' .jc-cover-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}'
      + '#' + SHEET_ID + ' .jc-cover-opt{height:72px;border-radius:12px;border:1px solid rgba(255,255,255,.16);cursor:pointer;'
      + 'display:flex;align-items:flex-end;padding:7px;color:#fff;font:800 .72rem system-ui,Tahoma,sans-serif;'
      + 'text-shadow:0 1px 6px #000}'
      + '#' + SHEET_ID + ' .jc-cover-opt[aria-pressed="true"]{border-color:#fbbf24;box-shadow:0 0 0 2px rgba(251,191,36,.35)}'
      + '#' + SHEET_ID + ' .jc-cover-close{width:100%;margin-top:12px;padding:10px;border-radius:11px;border:1px solid var(--border);'
      + 'background:rgba(255,255,255,.06);color:#fff;font:800 .82rem system-ui,Tahoma,sans-serif;cursor:pointer}';
  }

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    var st = document.createElement('style');
    st.id = STYLE_ID;
    st.textContent = css();
    document.head.appendChild(st);
  }

  function activeProfileName() {
    try {
      var active = JSON.parse(localStorage.getItem('ac_active_profile_v1') || 'null');
      if (active && active.name) return String(active.name);
    } catch (e) { /* ignore */ }
    return 'Adham';
  }

  function paint() {
    var map = read();
    var name = activeProfileName();
    var cover = COVERS.find(function (c) { return c.id === map[name]; });
    Array.prototype.forEach.call(document.querySelectorAll('.p-card'), function (card) {
      var title = card.querySelector('strong');
      var cardName = title ? title.textContent.trim() : '';
      var chosen = COVERS.find(function (c) { return c.id === map[cardName]; });
      card.style.backgroundImage = chosen && chosen.css ? chosen.css : '';
    });
    Array.prototype.forEach.call(document.querySelectorAll('.gate-profile'), function (tile) {
      var strong = tile.querySelector('strong');
      var tileName = strong ? strong.textContent.trim() : '';
      var chosen = COVERS.find(function (c) { return c.id === map[tileName]; });
      tile.style.backgroundImage = chosen && chosen.css ? chosen.css : '';
    });
    return cover;
  }

  function sheet() {
    var existing = document.getElementById(SHEET_ID);
    if (existing) return existing;
    var box = document.createElement('div');
    box.id = SHEET_ID;
    box.innerHTML = '<div class="jc-cover-card" role="dialog" aria-modal="true" aria-label="خلفية البروفايل">'
      + '<h3>🖼 خلفية البروفايل</h3>'
      + '<p>ميزة VIP: اختار خلفية لبروفايلك. بتتحفظ على الجهاز ده وبتظهر في كارت البروفايل.</p>'
      + '<div class="jc-cover-grid" id="jc-cover-grid"></div>'
      + '<button class="jc-cover-close" type="button">إغلاق</button></div>';
    document.body.appendChild(box);
    box.addEventListener('click', function (event) {
      if (event.target === box) box.classList.remove('is-open');
    });
    box.querySelector('.jc-cover-close').addEventListener('click', function () {
      box.classList.remove('is-open');
    });
    return box;
  }

  function openSheet() {
    injectStyle();
    var box = sheet();
    var grid = box.querySelector('#jc-cover-grid');
    var name = activeProfileName();
    var map = read();
    grid.innerHTML = '';
    COVERS.forEach(function (cover) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'jc-cover-opt';
      b.style.background = cover.css || 'linear-gradient(150deg,#202127,#111318)';
      b.textContent = cover.label;
      b.setAttribute('aria-pressed', map[name] === cover.id ? 'true' : 'false');
      b.addEventListener('click', function () {
        var current = read();
        if (cover.id === 'plain') delete current[name];
        else current[name] = cover.id;
        write(current);
        Array.prototype.forEach.call(grid.children, function (child) { child.setAttribute('aria-pressed', 'false'); });
        b.setAttribute('aria-pressed', 'true');
        paint();
      });
      grid.appendChild(b);
    });
    box.classList.add('is-open');
  }

  function mount() {
    if (document.getElementById(BTN_ID)) return;
    var host = document.querySelector('.profiles-grid') || document.querySelector('.wrap');
    if (!host || !host.parentNode) return;
    injectStyle();
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = BTN_ID;
    btn.textContent = '🖼 خلفية البروفايل (VIP)';
    btn.addEventListener('click', openSheet);
    host.parentNode.insertBefore(btn, host);
    paint();
  }

  function run() {
    if (typeof window.JC_VIP_CHECK !== 'function') return;
    Promise.resolve(window.JC_VIP_CHECK()).then(function (vip) {
      if (!vip) {
        var btn = document.getElementById(BTN_ID);
        if (btn) btn.remove();
        return;
      }
      mount();
      // cards are re-rendered by the page; repaint when that happens
      var grid = document.querySelector('.profiles-grid');
      if (grid && typeof MutationObserver === 'function') {
        new MutationObserver(function () { paint(); }).observe(grid, { childList: true });
      }
    }).catch(function () { /* not a VIP */ });
  }

  window.addEventListener('jc-vip-status-updated', run);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();
