/* jc-overlays.js - keeps every fixed overlay panel over the viewport.
   Two things put a panel at the bottom of the page instead of over it:

   1. An ancestor that creates a containing block (transform, filter,
      backdrop-filter, perspective, contain, content-visibility or a
      will-change on one of those) becomes the box a position:fixed child is
      measured against, so the panel is placed inside that ancestor instead of
      against the screen. This walks each panel's ancestors and, when one of
      them is guilty, re-parents the panel to <body>, which removes the
      containing block without touching the wrapper itself.

   2. A position:fixed element with no top/right/bottom/left at all falls back
      to its static position, which is the end of the document. Any panel in
      that state is given an explicit placement over the viewport.

   Runs on load, on anything added to the page, and shortly after a click
   (panels are usually opened by one). */
(function () {
  if (window.__jcOverlayGuard) return;
  window.__jcOverlayGuard = true;

  var SEL = [
    '#jc-ai-panel', '#jc-ai-launch', '#jc-theme-panel', '#jc-bell-panel',
    '#jc-add-to-list', '#jc-profile-gate', '#jc-music-control', '.jc-ai-launch-fallback',
    '.drawer-overlay', '.auth-overlay', '.jc-floating-nav', '.jc-back-top',
    '.jc-nudge', '.jcparty-toast', '.jc-tr-veil', '.jc-bell-panel', '.jc-theme-panel',
    '[role="dialog"]', '[aria-modal="true"]',
    '[class*="overlay"]', '[class*="modal"]', '[class*="popup"]', '[class*="drawer"]',
    '[class*="sheet"]', '[class*="panel"]', '[class*="toast"]', '[id^="jc-"]'
  ].join(',');

  function creating(el) {
    var s = getComputedStyle(el);
    if (s.transform && s.transform !== 'none') return 'transform';
    if (s.filter && s.filter !== 'none') return 'filter';
    var bf = s.backdropFilter || s.webkitBackdropFilter;
    if (bf && bf !== 'none') return 'backdrop-filter';
    if (s.perspective && s.perspective !== 'none') return 'perspective';
    if (s.contain && s.contain !== 'none') return 'contain';
    if (s.contentVisibility && s.contentVisibility !== 'visible') return 'content-visibility';
    var wc = s.willChange || '';
    if (wc.indexOf('transform') > -1 || wc.indexOf('filter') > -1 || wc.indexOf('perspective') > -1) return 'will-change';
    return null;
  }

  function guiltyAncestor(el) {
    var n = el.parentElement;
    while (n && n !== document.body && n !== document.documentElement) {
      var why = creating(n);
      if (why) return why;
      n = n.parentElement;
    }
    return null;
  }

  function fix(el) {
    if (!el || el.nodeType !== 1 || !el.isConnected) return;
    var s;
    try { s = getComputedStyle(el); } catch (e) { return; }
    if (s.position !== 'fixed') return;

    if (el.parentElement && el.parentElement !== document.body) {
      var why = guiltyAncestor(el);
      if (why) {
        document.body.appendChild(el);
        el.setAttribute('data-jc-escaped', why);
        s = getComputedStyle(el);
      }
    }

    // no offsets at all: a fixed box with top/left/right/bottom auto sits at
    // its static position, which is the end of the document
    if (s.top === 'auto' && s.bottom === 'auto') {
      el.style.setProperty('top', '76px', 'important');
      el.style.setProperty('bottom', 'auto', 'important');
    }
    if (s.left === 'auto' && s.right === 'auto') {
      el.style.setProperty('left', '50%', 'important');
      el.style.setProperty('right', 'auto', 'important');
      var tf = el.style.transform || '';
      if (tf.indexOf('translateX') === -1) {
        el.style.setProperty('transform', (tf ? tf + ' ' : '') + 'translateX(-50%)', 'important');
      }
    }
  }

  var busy = false;
  function scan(root) {
    if (busy) return;
    busy = true;
    try {
      var list = [];
      if (root && root.nodeType === 1 && root.matches && root.matches(SEL)) list.push(root);
      var found = (root || document).querySelectorAll ? (root || document).querySelectorAll(SEL) : [];
      for (var i = 0; i < found.length; i++) list.push(found[i]);
      for (var j = 0; j < list.length; j++) fix(list[j]);
    } catch (e) {
    } finally {
      busy = false;
    }
  }

  function ready() {
    scan(document);
    try {
      new MutationObserver(function (records) {
        for (var i = 0; i < records.length; i++) {
          var added = records[i].addedNodes;
          for (var j = 0; j < added.length; j++) {
            if (added[j].nodeType === 1) scan(added[j]);
          }
        }
      }).observe(document.body, { childList: true, subtree: true });
    } catch (e) {}

    var t = null;
    document.addEventListener('click', function () {
      clearTimeout(t);
      t = setTimeout(function () { scan(document); }, 60);
    }, true);
    window.addEventListener('resize', function () { scan(document); });
    window.addEventListener('jc:overlay', function () { scan(document); });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', ready);
  } else {
    ready();
  }
})();
