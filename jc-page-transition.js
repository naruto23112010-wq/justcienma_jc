/* JustCinema — page transition.
 *
 * A short curtain between pages: the page fades in when it loads, and an
 * internal link fades it out before the browser follows it. Same-tab links only;
 * new tabs, downloads, external hosts, hash links and modifier clicks are left
 * exactly as they are.
 */
(function () {
  'use strict';

  var STYLE_ID = 'jc-transition-style';
  var FADE_MS = 220;

  function reduce() {
    try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
  }

  function css() {
    return ''
      + 'html.jc-tr-init body{opacity:0}'
      + 'html.jc-tr-ready body{opacity:1;transition:opacity ' + FADE_MS + 'ms ease}'
      + 'html.jc-tr-out body{opacity:0;transition:opacity ' + Math.round(FADE_MS * 0.8) + 'ms ease}'
      + '.jc-tr-veil{position:fixed;inset:0;z-index:2147483600;pointer-events:none;opacity:0;'
      + 'background:radial-gradient(circle at 50% 40%,rgba(229,9,20,.22),rgba(4,6,12,.96) 70%);'
      + 'transition:opacity ' + FADE_MS + 'ms ease}'
      + '.jc-tr-veil.is-on{opacity:1}'
      + '@media (prefers-reduced-motion: reduce){html.jc-tr-init body{opacity:1}'
      + '.jc-tr-veil{display:none}}';
  }

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    var st = document.createElement('style');
    st.id = STYLE_ID;
    st.textContent = css();
    document.head.appendChild(st);
  }

  function internalLink(a, event) {
    if (!a || !a.href) return null;
    if (event.defaultPrevented || event.button !== 0) return null;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return null;
    if (a.target && a.target !== '_self') return null;
    if (a.hasAttribute('download')) return null;
    var url;
    try { url = new URL(a.href, location.href); } catch (e) { return null; }
    if (url.origin !== location.origin) return null;
    if (!/\.html?$/.test(url.pathname) && url.pathname !== '/') return null;
    if (url.pathname === location.pathname && url.search === location.search) return null;
    return url;
  }

  function veil() {
    var v = document.querySelector('.jc-tr-veil');
    if (v) return v;
    v = document.createElement('div');
    v.className = 'jc-tr-veil';
    v.setAttribute('aria-hidden', 'true');
    document.body.appendChild(v);
    return v;
  }

  function boot() {
    if (reduce()) return;
    injectStyle();
    document.documentElement.classList.add('jc-tr-init');
    requestAnimationFrame(function () {
      document.documentElement.classList.remove('jc-tr-init');
      document.documentElement.classList.add('jc-tr-ready');
    });

    document.addEventListener('click', function (event) {
      var a = event.target.closest ? event.target.closest('a') : null;
      var url = internalLink(a, event);
      if (!url) return;
      event.preventDefault();
      var v = veil();
      document.documentElement.classList.add('jc-tr-out');
      v.classList.add('is-on');
      setTimeout(function () { location.href = url.href; }, FADE_MS - 40);
    }, true);

    // a page restored from the back/forward cache must not stay faded out
    window.addEventListener('pageshow', function (event) {
      if (!event.persisted) return;
      document.documentElement.classList.remove('jc-tr-out');
      var v = document.querySelector('.jc-tr-veil');
      if (v) v.classList.remove('is-on');
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
