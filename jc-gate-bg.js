/* JustCinema — animated background for the profile picker.
 *
 * The first screen ("مين بيتفرج؟") gets a moving gradient backdrop. The VIP
 * picks it from إدارة وتبديل البروفايلات, and the choice is stored on the device.
 */
(function () {
  'use strict';

  var KEY = 'jc_gate_bg_v1';
  var STYLE_ID = 'jc-gate-bg-style';
  var PANEL_ID = 'jc-gate-bg-panel';

  var THEMES = [
    { id: 'aurora', label: 'أورورا',
      css: 'radial-gradient(circle at 18% 18%,rgba(124,58,237,.55),transparent 46%),radial-gradient(circle at 82% 12%,rgba(8,145,178,.5),transparent 46%),radial-gradient(circle at 50% 88%,rgba(229,9,20,.42),transparent 52%),linear-gradient(150deg,#04050f,#070c1d)' },
    { id: 'gold', label: 'دهبي',
      css: 'radial-gradient(circle at 22% 20%,rgba(251,191,36,.5),transparent 45%),radial-gradient(circle at 78% 78%,rgba(180,83,9,.45),transparent 48%),linear-gradient(150deg,#0b0803,#14100a)' },
    { id: 'neon', label: 'نيون',
      css: 'radial-gradient(circle at 25% 25%,rgba(6,182,212,.5),transparent 45%),radial-gradient(circle at 75% 75%,rgba(236,72,153,.45),transparent 48%),linear-gradient(150deg,#04070f,#0b0713)' },
    { id: 'cinema', label: 'أحمر السينما',
      css: 'radial-gradient(circle at 50% 10%,rgba(229,9,20,.5),transparent 50%),radial-gradient(circle at 20% 90%,rgba(120,7,14,.45),transparent 55%),linear-gradient(150deg,#0d0406,#140709)' },
    { id: 'violet', label: 'بنفسجي',
      css: 'radial-gradient(circle at 30% 20%,rgba(139,92,246,.5),transparent 48%),radial-gradient(circle at 72% 82%,rgba(76,29,149,.5),transparent 52%),linear-gradient(150deg,#070514,#0d0a1c)' },
    { id: 'plain', label: 'افتراضي', css: '' }
  ];

  function read() {
    try { return localStorage.getItem(KEY) || 'aurora'; } catch (e) { return 'aurora'; }
  }

  function write(id) {
    try { localStorage.setItem(KEY, id); } catch (e) { /* ignore */ }
  }

  function theme(id) {
    return THEMES.find(function (t) { return t.id === id; }) || THEMES[0];
  }

  function css() {
    return ''
      + '@keyframes jcGateBgMove{0%{background-position:0% 0%}50%{background-position:100% 100%}100%{background-position:0% 0%}}'
      + '#jc-profile-gate.jc-gate-bg{background-image:var(--jc-gate-bg);background-size:220% 220%;'
      + 'background-repeat:no-repeat;animation:jcGateBgMove 22s ease-in-out infinite}'
      + '@media (prefers-reduced-motion: reduce){#jc-profile-gate.jc-gate-bg{animation:none}}'
      + '#' + PANEL_ID + '{margin:16px 0 6px;padding:14px;border:1px solid rgba(251,191,36,.28);border-radius:16px;'
      + 'background:linear-gradient(160deg,rgba(30,26,16,.85),rgba(14,15,24,.9))}'
      + '#' + PANEL_ID + ' h3{margin:0 0 4px;font-size:.95rem;color:#ffd166;font-weight:900}'
      + '#' + PANEL_ID + ' p{margin:0 0 11px;font-size:.75rem;color:#93a0b5;line-height:1.6}'
      + '#' + PANEL_ID + ' .jc-gbg-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px}'
      + '#' + PANEL_ID + ' .jc-gbg-opt{height:64px;border-radius:12px;border:1px solid rgba(255,255,255,.16);cursor:pointer;'
      + 'display:flex;align-items:flex-end;justify-content:center;padding:6px;color:#fff;'
      + 'font:800 .72rem system-ui,Tahoma,sans-serif;text-shadow:0 1px 6px #000;background-size:200% 200%}'
      + '#' + PANEL_ID + ' .jc-gbg-opt[aria-pressed="true"]{border-color:#fbbf24;box-shadow:0 0 0 2px rgba(251,191,36,.35)}';
  }

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    var st = document.createElement('style');
    st.id = STYLE_ID;
    st.textContent = css();
    document.head.appendChild(st);
  }

  function paintGate() {
    var gate = document.getElementById('jc-profile-gate');
    if (!gate) return;
    var t = theme(read());
    if (!t.css) {
      gate.classList.remove('jc-gate-bg');
      gate.style.removeProperty('--jc-gate-bg');
      return;
    }
    gate.style.setProperty('--jc-gate-bg', t.css);
    gate.classList.add('jc-gate-bg');
  }

  function buildPanel() {
    var panel = document.createElement('section');
    panel.id = PANEL_ID;
    panel.innerHTML = '<h3>🎨 خلفية شاشة البروفايلات</h3>'
      + '<p>الخلفية المتحركة اللي بتظهر في أول ما تفتح الموقع، في شاشة «مين بيتفرج؟». اختار اللي يعجبك.</p>'
      + '<div class="jc-gbg-grid" id="jc-gbg-grid"></div>';
    var grid = panel.querySelector('#jc-gbg-grid');
    THEMES.forEach(function (t) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'jc-gbg-opt';
      b.style.background = t.css || 'linear-gradient(150deg,#202127,#111318)';
      b.textContent = t.label;
      b.setAttribute('aria-pressed', read() === t.id ? 'true' : 'false');
      b.addEventListener('click', function () {
        write(t.id);
        Array.prototype.forEach.call(grid.children, function (c) { c.setAttribute('aria-pressed', 'false'); });
        b.setAttribute('aria-pressed', 'true');
        paintGate();
      });
      grid.appendChild(b);
    });
    return panel;
  }

  function mountPanel() {
    if (document.getElementById(PANEL_ID)) return;
    var host = document.querySelector('.profiles-grid');
    if (!host || !host.parentNode) return;
    host.parentNode.insertBefore(buildPanel(), host);
  }

  function run() {
    injectStyle();
    paintGate();
    var host = document.querySelector('.profiles-grid');
    if (!host) return;
    /* every profile gets the backgrounds; VIP-only ones arrive with the store */
    mountPanel();
    paintGate();
  }

  window.JC_GATE_BG_PAINT = paintGate;
  window.addEventListener('jc-vip-status-updated', run);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();
