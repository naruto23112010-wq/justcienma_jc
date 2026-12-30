/* jc-corner.js - the two corner controls must always be there.
   The assistant launcher (sparkle) and the music/mute button sit in the
   bottom-right corner. They can go missing in ways the stylesheets cannot
   cover: a rule that hides everything while a modal is open and never comes
   off, a stale cached page that predates the button, a script that never ran,
   or a saved drag position from a bigger screen that leaves the button
   outside the window.

   This only acts when a control is actually missing, hidden or outside the
   window while nothing is open, and it puts it back in its own corner. It
   never moves a control that is already where it belongs. */
(function () {
  if (window.__jcCornerGuard) return;
  window.__jcCornerGuard = true;

  var AI = 'jc-ai-launch';
  var MUSIC = 'jc-music-control';

  function bodyHas(c) { return document.body && document.body.classList.contains(c); }

  function somethingOpen() {
    if (bodyHas('jc-modal-open') || bodyHas('jc-ai-open') || bodyHas('jc-gate-open')) return true;
    var panel = document.getElementById('jc-ai-panel');
    if (panel && panel.classList.contains('open')) return true;
    var drawer = document.querySelector('.drawer-overlay.open');
    if (drawer) return true;
    var gate = document.getElementById('jc-profile-gate');
    if (gate && gate.classList.contains('is-open')) return true;
    return false;
  }

  function usable(el) {
    if (!el || !el.isConnected) return false;
    var s = getComputedStyle(el);
    if (s.display === 'none' || s.visibility === 'hidden' || parseFloat(s.opacity) === 0) return false;
    var r = el.getBoundingClientRect();
    if (!r.width || !r.height) return false;
    return r.bottom > 0 && r.right > 0 && r.top < window.innerHeight && r.left < window.innerWidth;
  }

  var STYLE_ID = 'jc-corner-style';

  // The button carries its own look, so a stale or missing assistant.js cannot
  // take it off the screen.
  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    var st = document.createElement('style');
    st.id = STYLE_ID;
    st.textContent = '#jc-ai-launch{position:fixed!important;z-index:2147482005!important;'
      + 'top:auto!important;right:14px!important;left:auto!important;'
      + 'bottom:calc(132px + env(safe-area-inset-bottom))!important;'
      + 'display:flex!important;align-items:center;justify-content:center;gap:8px;'
      + 'min-width:44px;min-height:42px;padding:0 12px!important;'
      + 'border:1px solid #a78bfa!important;border-radius:999px!important;'
      + 'background:linear-gradient(135deg,#7c3aed,#0891b2)!important;color:#fff!important;'
      + 'font:800 13px system-ui,-apple-system,Tahoma,sans-serif!important;cursor:pointer!important;'
      + 'box-shadow:0 10px 30px rgba(124,58,237,.45)!important}'
      + '#jc-ai-launch:hover{filter:brightness(1.1)}';
    document.head.appendChild(st);
  }

  function openPanel() {
    var panel = document.getElementById('jc-ai-panel');
    if (!panel) return false;
    panel.classList.add('open');
    document.body.classList.add('jc-ai-open');
    return true;
  }

  function loadAssistant(then) {
    if (window.__jcAssistantLoading) return;
    window.__jcAssistantLoading = true;
    var s = document.createElement('script');
    s.src = 'assistant.js?v=20261231-ai1';
    s.defer = true;
    s.onload = function () {
      window.__jcAssistantLoading = false;
      if (typeof then === 'function') setTimeout(then, 80);
    };
    s.onerror = function () { window.__jcAssistantLoading = false; };
    document.head.appendChild(s);
  }

  function ensureAi() {
    injectStyle();
    var el = document.getElementById(AI);
    if (!el) {
      el = document.createElement('button');
      el.id = AI;
      el.type = 'button';
      el.className = 'jc-ai-launch-fallback';
      el.setAttribute('aria-label', 'فتح مساعد JustCinema');
      el.setAttribute('title', 'مساعد JustCinema');
      el.innerHTML = '<span aria-hidden="true">✦</span>';
      document.body.appendChild(el);
    }
    if (!el.getAttribute('data-jc-bound')) {
      el.setAttribute('data-jc-bound', '1');
      el.addEventListener('click', function () {
        // once assistant.js is on the page it binds its own toggle; until then
        // this loads it and opens the panel for him
        if (el.getAttribute('data-jc-assistant')) return;
        if (openPanel()) return;
        loadAssistant(function () { openPanel(); });
      });
    }
    return el;
  }

  function ensureMusic() {
    var el = document.getElementById(MUSIC);
    if (el) return el;
    if (!window.__jcMusicLoading) {
      window.__jcMusicLoading = true;
      var s = document.createElement('script');
      s.src = 'jc-background-music.js?v=1';
      s.defer = true;
      document.head.appendChild(s);
    }
    return null;
  }

  function pin(el, bottom, display) {
    var st = el.style;
    st.setProperty('position', 'fixed', 'important');
    st.setProperty('top', 'auto', 'important');
    st.setProperty('right', '14px', 'important');
    st.setProperty('left', 'auto', 'important');
    st.setProperty('bottom', bottom, 'important');
    st.setProperty('display', display, 'important');
    st.setProperty('visibility', 'visible', 'important');
    st.setProperty('opacity', '1', 'important');
    st.setProperty('z-index', '2147482006', 'important');
    el.setAttribute('data-jc-pinned', 'corner');
  }

  function unpin(el) {
    if (!el || !el.getAttribute('data-jc-pinned')) return;
    ['position', 'top', 'right', 'left', 'bottom', 'display', 'visibility', 'opacity', 'z-index']
      .forEach(function (prop) { el.style.removeProperty(prop); });
    el.removeAttribute('data-jc-pinned');
  }

  function check() {
    if (somethingOpen()) {
      unpin(document.getElementById(AI));
      unpin(document.getElementById(MUSIC));
      return;
    }
    var ai = ensureAi();
    if (ai && !usable(ai)) pin(ai, 'calc(132px + env(safe-area-inset-bottom))', 'flex');
    var music = ensureMusic();
    if (music && !usable(music)) pin(music, 'calc(84px + env(safe-area-inset-bottom))', 'grid');
  }

  var t = null;
  function later(ms) { clearTimeout(t); t = setTimeout(check, ms); }

  function ready() {
    check();
    later(1200);
    later(3000);
    window.addEventListener('resize', function () { later(120); });
    document.addEventListener('click', function () { later(260); }, true);
    try {
      new MutationObserver(function () { later(220); })
        .observe(document.body, { attributes: true, attributeFilter: ['class'], childList: true });
    } catch (e) {}
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready);
  else ready();
})();
