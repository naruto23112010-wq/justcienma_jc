/* JustCinema — VIP flair.
 *
 * A VIP gets a gold animated ring around their avatar and a VIP badge next to
 * their name, everywhere the page shows them: the header avatar, the profile
 * picker, and the profile cards. Nobody else is touched.
 */
(function () {
  'use strict';

  var CSS_ID = 'jc-vip-flair-style';
  var AVATARS = ['#dock-avatar', '.p-avatar', '.profile-monogram', '.gate-profile img', '.dock-thumb img'];
  // the header chip already prints its own VIP mark, so it is left alone
  var NAMES = ['.gate-profile strong', '.p-name'];

  function css() {
    return ''
      + '@keyframes jcVipSpin{to{transform:rotate(360deg)}}'
      + '@keyframes jcVipGlow{0%,100%{box-shadow:0 0 0 0 rgba(251,191,36,.45)}50%{box-shadow:0 0 14px 3px rgba(251,191,36,.55)}}'
      + '.jc-vip-ring{position:relative;display:inline-grid;place-items:center;isolation:isolate;overflow:visible!important}'
      + '.jc-vip-ring::before{content:"";position:absolute;inset:-4px;border-radius:50%;z-index:0;'
      + 'background:conic-gradient(from 0deg,#fbbf24,#fde68a,#f59e0b,#fbbf24);'
      + 'animation:jcVipSpin 3.6s linear infinite;filter:blur(.2px)}'
      + '.jc-vip-ring::after{content:"";position:absolute;inset:0;border-radius:50%;z-index:1;background:#0b0b12}'
      + '.jc-vip-ring img,.jc-vip-ring .profile-monogram,.jc-vip-ring .dock-avatar{position:relative;z-index:2}'
      + '.jc-vip-ring img,.jc-vip-ring .dock-avatar{border-radius:50%;border:0!important}'
      + '.jc-vip-badge{display:inline-flex;align-items:center;gap:3px;margin-inline-start:6px;'
      + 'padding:1px 7px;border-radius:999px;background:linear-gradient(135deg,#fbbf24,#f59e0b);'
      + 'color:#1a1205;font-size:.62rem;font-weight:900;letter-spacing:.4px;line-height:1.7;'
      + 'box-shadow:0 0 10px rgba(251,191,36,.45);vertical-align:middle;animation:jcVipGlow 3s ease-in-out infinite}'
      + '@media (prefers-reduced-motion: reduce){.jc-vip-ring::before{animation:none}.jc-vip-badge{animation:none}}';
  }

  function injectStyle() {
    if (document.getElementById(CSS_ID)) return;
    var st = document.createElement('style');
    st.id = CSS_ID;
    st.textContent = css();
    document.head.appendChild(st);
  }

  function decorate() {
    injectStyle();
    AVATARS.forEach(function (sel) {
      Array.prototype.forEach.call(document.querySelectorAll(sel), function (el) {
        var target = el;
        // the dock avatar is wrapped in .dock-thumb: ring the wrapper so the ring
        // is not clipped by the thumb's overflow
        if (el.id === 'dock-avatar' && el.parentElement) target = el.parentElement;
        if (target.classList.contains('jc-vip-ring')) return;
        target.classList.add('jc-vip-ring');
      });
    });
    NAMES.forEach(function (sel) {
      Array.prototype.forEach.call(document.querySelectorAll(sel), function (el) {
        if (el.querySelector('.jc-vip-badge') || el.parentElement.querySelector('.jc-vip-badge')) return;
        var badge = document.createElement('span');
        badge.className = 'jc-vip-badge';
        badge.textContent = 'VIP';
        el.appendChild(badge);
      });
    });
  }

  function clear() {
    Array.prototype.forEach.call(document.querySelectorAll('.jc-vip-ring'), function (el) {
      el.classList.remove('jc-vip-ring');
    });
    Array.prototype.forEach.call(document.querySelectorAll('.jc-vip-badge'), function (el) { el.remove(); });
  }

  function run() {
    if (typeof window.JC_VIP_CHECK !== 'function') return;
    Promise.resolve(window.JC_VIP_CHECK()).then(function (vip) {
      if (vip) decorate();
      else clear();
    }).catch(function () { /* not a VIP, or the check failed: no flair */ });
  }

  window.JC_VIP_FLAIR = run;
  window.addEventListener('jc-vip-status-updated', run);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();
