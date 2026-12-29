/* JustCinema — VIP badge.
 *
 * A VIP gets the gold VIP mark next to their own profile name, on the profile
 * picker and on the profile card. The animated frame around the avatar is
 * jc-frames.js; Kids never carries either.
 */
(function () {
  'use strict';

  var CSS_ID = 'jc-vip-flair-style';
  var NAMES = ['.gate-profile strong', '.p-name'];

  function css() {
    return ''
      + '@keyframes jcVipGlow{0%,100%{box-shadow:0 0 0 0 rgba(251,191,36,.4)}50%{box-shadow:0 0 12px 2px rgba(251,191,36,.5)}}'
      + '.jc-vip-badge{display:inline-flex;align-items:center;gap:3px;margin-inline-start:6px;'
      + 'padding:1px 7px;border-radius:999px;background:linear-gradient(135deg,#fbbf24,#f59e0b);'
      + 'color:#1a1205;font-size:.62rem;font-weight:900;letter-spacing:.4px;line-height:1.7;'
      + 'box-shadow:0 0 10px rgba(251,191,36,.45);vertical-align:middle;animation:jcVipGlow 3s ease-in-out infinite}'
      + '@media (prefers-reduced-motion: reduce){.jc-vip-badge{animation:none}}';
  }

  function injectStyle() {
    if (document.getElementById(CSS_ID)) return;
    var st = document.createElement('style');
    st.id = CSS_ID;
    st.textContent = css();
    document.head.appendChild(st);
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

  function decorate(own) {
    injectStyle();
    NAMES.forEach(function (sel) {
      Array.prototype.forEach.call(document.querySelectorAll(sel), function (el) {
        var text = String(el.textContent || '');
        if (isKidsName(text) || !samePerson(text, own)) return;
        if (el.querySelector('.jc-vip-badge')) return;
        var badge = document.createElement('span');
        badge.className = 'jc-vip-badge';
        badge.textContent = 'VIP';
        el.appendChild(badge);
      });
    });
  }

  function clear() {
    Array.prototype.forEach.call(document.querySelectorAll('.jc-vip-badge'), function (el) { el.remove(); });
  }

  function run() {
    if (typeof window.JC_VIP_CHECK !== 'function') return;
    Promise.resolve(window.JC_VIP_CHECK()).then(function (vip) {
      if (vip) decorate(ownProfileName());
      else clear();
    }).catch(function () { /* not a VIP, or the check failed: no badge */ });
  }

  window.JC_VIP_FLAIR = run;
  window.addEventListener('jc-vip-status-updated', run);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();
