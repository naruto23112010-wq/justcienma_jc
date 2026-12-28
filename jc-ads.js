/* JustCinema ad slots.
 *
 * Everything that decides what runs is in this one object. To change a sponsor,
 * edit the slot below: point img at an image, href at the link, alt at the text
 * that should show if the image fails. Leave a slot empty ('' for img or href)
 * and it renders nothing at all - no box, no gap, no placeholder.
 *
 * No ad network, no third-party script, no tracking. An image and a link you
 * host or trust, nothing else.
 */
window.JC_ADS = {
  homeTop:    { img: '', href: '', alt: '' },   // wide banner under the top bar
  homeMiddle: { img: '', href: '', alt: '' },   // between the home rails
  watchUnder: { img: '', href: '', alt: '' },   // under the player on the watch page
  pageBottom: { img: '', href: '', alt: '' }    // bottom of the page
};

(function () {
  'use strict';

  var SLOTS = window.JC_ADS || {};

  var css = ''
    + '.jc-ad{display:none;margin:18px 0;text-align:center;line-height:0}'
    + '.jc-ad.jc-ad-on{display:block}'
    + '.jc-ad a{display:block;line-height:0}'
    + '.jc-ad img{display:block;width:100%;height:auto;max-width:970px;margin:0 auto;'
    + 'border-radius:12px;border:1px solid rgba(255,255,255,.08)}'
    + '.jc-ad-homeTop{margin-top:14px}'
    + '.jc-ad-watchUnder{margin:10px 0 4px}'
    + '@media (max-width:640px){'
    + '.jc-ad{margin:12px 0}'
    + '.jc-ad img{max-height:110px;object-fit:cover;border-radius:10px}'
    + '.jc-ad-watchUnder img{max-height:90px}'
    + '}';

  function injectStyle() {
    if (document.getElementById('jc-ad-style')) return;
    var st = document.createElement('style');
    st.id = 'jc-ad-style';
    st.textContent = css;
    (document.head || document.documentElement).appendChild(st);
  }

  function build(slot, cfg) {
    var a = document.createElement('a');
    a.href = cfg.href;
    a.target = '_blank';
    a.rel = 'noopener sponsored';

    var img = document.createElement('img');
    img.alt = cfg.alt || '';
    img.decoding = 'async';
    img.loading = 'lazy';
    img.width = 970;
    img.height = 250;

    // The source is only set when the slot is near the viewport, so an ad that is
    // never scrolled to never costs a request.
    var src = cfg.img;
    var load = function () {
      if (img.getAttribute('src')) return;
      img.setAttribute('src', src);
    };
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        for (var i = 0; i < entries.length; i++) {
          if (entries[i].isIntersecting) { load(); io.disconnect(); break; }
        }
      }, { rootMargin: '250px 0px' });
      io.observe(a);
    } else {
      load();
    }

    img.addEventListener('error', function () {
      // A broken image takes its slot with it rather than leaving a grey box.
      var box = a.parentNode;
      if (box) { box.className = 'jc-ad'; box.innerHTML = ''; }
    });

    a.appendChild(img);
    slot.appendChild(a);
    slot.className = 'jc-ad jc-ad-' + slot.getAttribute('data-ad-slot') + ' jc-ad-on';
  }

  function render() {
    injectStyle();
    var nodes = document.querySelectorAll('[data-ad-slot]');
    for (var i = 0; i < nodes.length; i++) {
      var node = nodes[i];
      var key = node.getAttribute('data-ad-slot');
      var cfg = SLOTS[key];
      if (!cfg || !cfg.img || !cfg.href) continue;   // empty slot: nothing renders
      build(node, cfg);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', render);
  else render();
})();
