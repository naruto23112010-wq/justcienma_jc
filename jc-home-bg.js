/* JustCinema home background: an animated backdrop owned by one account.
 *
 * Only the account that bought it and switched it on sees it. It is one fixed
 * layer behind everything, painted with a slow CSS gradient drift: no canvas,
 * no requestAnimationFrame loop, no images, so a mid-range Android pays almost
 * nothing for it. Anyone else, and anyone with reduced motion on, keeps the
 * normal page background untouched.
 */
(function () {
  'use strict';

  var LAYER_ID = 'jc-home-bg-layer';
  var STYLE_ID = 'jc-home-bg-style';
  var KNOWN = { aurora: true };

  function reduced() {
    try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
  }
  function client() {
    if (window.JCVip && typeof window.JCVip.client === 'function') return window.JCVip.client();
    return null;
  }
  function style() {
    if (document.getElementById(STYLE_ID)) return;
    var st = document.createElement('style');
    st.id = STYLE_ID;
    st.textContent = ''
      + '#' + LAYER_ID + '{position:fixed;inset:0;z-index:0;pointer-events:none;opacity:.34;'
      + 'background:linear-gradient(120deg,#0b1024 0%,#1e1b4b 32%,#0e7490 62%,#3b0764 82%,#0b1024 100%);'
      + 'background-size:260% 260%;will-change:background-position;'
      + 'animation:jcHomeDrift 38s ease-in-out infinite alternate}'
      + '@keyframes jcHomeDrift{from{background-position:0% 45%}to{background-position:100% 55%}}'
      + 'body.jc-home-bg-on > :not(#' + LAYER_ID + '){position:relative;z-index:1}'
      + '@media (prefers-reduced-motion: reduce){#' + LAYER_ID + '{animation:none;background-position:35% 50%;opacity:.28}}'
      + '@media (max-width:640px){#' + LAYER_ID + '{opacity:.26}}';
    (document.head || document.documentElement).appendChild(st);
  }
  function paint(name) {
    if (!KNOWN[name]) return;
    if (document.getElementById(LAYER_ID)) return;
    style();
    var layer = document.createElement('div');
    layer.id = LAYER_ID;
    layer.setAttribute('aria-hidden', 'true');
    layer.setAttribute('data-bg', name);
    document.body.insertBefore(layer, document.body.firstChild);
    document.body.classList.add('jc-home-bg-on');
  }

  function boot() {
    var c = client();
    if (!c || !window.JCVipSpace || !document.body) return;
    c.auth.getSession().then(function (res) {
      var session = res && res.data && res.data.session;
      if (!session) return;
      return window.JCVipSpace.load().then(function (result) {
        var appearance = result && result.doc && result.doc.appearance || {};
        var name = String(appearance.homeBg || '');
        if (!KNOWN[name]) return;
        // owned is what makes it theirs: the appearance flag alone is not enough
        return c.from('jc_store_owned_items')
          .select('item_id').eq('user_id', session.user.id).eq('item_type', 'background').eq('item_id', name)
          .then(function (rows) {
            if (Array.isArray(rows.data) && rows.data.length) paint(name);
          });
      });
    }).catch(function () { /* no background, no noise */ });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.JCHomeBg = { paint: paint, reduced: reduced };
})();
