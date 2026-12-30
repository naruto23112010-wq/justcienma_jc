/* jc-overlays.js - keeps every fixed overlay panel over the viewport.

   Two things put a panel at the bottom of the page instead of over it:

   1. An ancestor that creates a containing block (transform, filter,
      backdrop-filter, perspective, contain, content-visibility or a
      will-change on one of those) becomes the box a position:fixed child is
      measured against, so the panel is placed inside that ancestor instead of
      against the screen. Each panel's ancestors are walked and, when one of
      them is guilty, the panel is re-parented to <body>: that removes the
      containing block without touching the wrapper itself.

   2. A position:fixed element with no top/right/bottom/left at all falls back
      to its static position, which is the end of the document - the panel
      shows up at the bottom of the page. A fixed box belongs on the screen, so
      any visible fixed panel sitting below the viewport is pinned back over
      it: full-bleed panels cover the viewport, ordinary panels sit centred
      under the top bar.

   Runs on load, on anything added to the page, on style/hidden/class changes
   (that is how a panel is opened) and shortly after a click. */
(function () {
  if (window.__jcOverlayGuard) return;
  window.__jcOverlayGuard = true;

  // Only real panels: a big surface that covers part of the screen. Small
  // floating controls (music/mute, back-to-top, the floating nav, the progress
  // bar, the assistant launcher) keep their own corner and are never touched.
  var SEL = [
    '#jc-ai-panel', '#jc-theme-panel', '#jc-bell-panel', '#jc-add-to-list',
    '#jc-profile-gate', '.drawer-overlay', '.auth-overlay',
    '.jc-nudge', '.jcparty-toast', '.jc-tr-veil',
    '[role="dialog"][aria-modal="true"]'
  ].join(',');

  // a panel is never a 40px button: this keeps a half-styled control from
  // being mistaken for one
  function looksLikePanel(r) {
    return r.width >= 180 && r.height >= 60;
  }

  // panels that are always overlays: if one of these is not fixed at all, its
  // stylesheet never applied, and it is sitting in the page instead of over it
  var ALWAYS = '#jc-theme-panel,#jc-ai-panel,#jc-bell-panel,.drawer-overlay,.jc-tr-veil,'
    + '.jcparty-toast,.jc-nudge,#jc-add-to-list,.auth-overlay,#jc-profile-gate';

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
    if (s.display === 'none' || s.visibility === 'hidden') return;
    if (s.position !== 'fixed') {
      if (!el.matches || !el.matches(ALWAYS)) return;
      var pre = el.getBoundingClientRect();
      if (!pre.width || !pre.height || !looksLikePanel(pre)) return;
      el.style.setProperty('position', 'fixed', 'important');
      el.setAttribute('data-jc-repaired', 'not-fixed');
      s = getComputedStyle(el);
    }

    // 1. a panel inside a containing-block ancestor is measured against it, not the screen
    if (el.parentElement && el.parentElement !== document.body) {
      var why = guiltyAncestor(el);
      if (why) {
        document.body.appendChild(el);
        el.setAttribute('data-jc-escaped', why);
      }
    }

    // 2. a fixed box belongs on the screen; one below the viewport fell back to
    //    its static position, which is the end of the document
    var r = el.getBoundingClientRect();
    if (!r.width || !r.height || !looksLikePanel(r)) return;
    if (r.top < window.innerHeight + 20) return;

    var fullBleed = r.width >= window.innerWidth * 0.9 && r.height >= window.innerHeight * 0.9;
    var st = el.style;
    st.setProperty('position', 'fixed', 'important');
    if (fullBleed) {
      st.setProperty('top', '0', 'important');
      st.setProperty('left', '0', 'important');
      st.setProperty('right', '0', 'important');
      st.setProperty('bottom', '0', 'important');
      st.setProperty('transform', 'none', 'important');
    } else {
      st.setProperty('top', '76px', 'important');
      st.setProperty('bottom', 'auto', 'important');
      st.setProperty('left', '50%', 'important');
      st.setProperty('right', 'auto', 'important');
      st.setProperty('transform', 'translateX(-50%)', 'important');
    }
    el.setAttribute('data-jc-repaired', 'static-position');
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
        if (busy) return;
        for (var i = 0; i < records.length; i++) {
          var rec = records[i];
          if (rec.type === 'attributes') {
            if (rec.target.matches && rec.target.matches(SEL)) fix(rec.target);
            continue;
          }
          var added = rec.addedNodes;
          for (var j = 0; j < added.length; j++) {
            if (added[j].nodeType === 1) scan(added[j]);
          }
        }
      }).observe(document.body, {
        childList: true, subtree: true, attributes: true,
        attributeFilter: ['style', 'hidden', 'class']
      });
    } catch (e) {}

    var t = null;
    document.addEventListener('click', function () {
      clearTimeout(t);
      t = setTimeout(function () { scan(document); }, 60);
    }, true);
    window.addEventListener('resize', function () { scan(document); });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', ready);
  } else {
    ready();
  }
})();
