/* JustCinema compact top bar.
 *
 * The header of each page carries a row of pill buttons (الرئيسية، مساحتي،
 * البلاغات، ...). They are wide and eat the screen on a phone, so each one
 * becomes a small circle with an icon, keeping a 40px touch target around a
 * 32px visible disc. The Arabic label is not lost: it moves into a
 * screen-reader-only span, and the same words become the title tooltip.
 *
 * Only links in the page's own header row are touched, so body links such as
 * "العودة للرئيسية" or the "فتح" buttons in tables keep their normal shape.
 */
(function () {
  'use strict';

  // href -> icon. Drawn here as a small stroked glyph in currentColor so it
  // takes the theme's colour instead of the device's emoji font. A link that is
  // not in here is left alone.
  var SVG = {
    home: '<path d="M3 11.2 12 4l9 7.2"/><path d="M5.6 9.6V20h12.8V9.6"/>',
    person: '<circle cx="12" cy="8" r="3.6"/><path d="M4.8 20c0-4 3.2-7 7.2-7s7.2 3 7.2 7"/>',
    clock: '<circle cx="12" cy="12" r="8"/><path d="M12 7.6V12l3.2 2"/>',
    flag: '<path d="M6 4v16"/><path d="M6 4.8h11l-1.7 4 1.7 4H6"/>',
    chart: '<path d="M4 20h16"/><path d="M7.5 20V12"/><path d="M12 20V6.5"/><path d="M16.5 20v-5"/>',
    gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 3.6v2.2M12 18.2v2.2M4.9 7.9l1.9 1.1M17.2 15l1.9 1.1M4.9 16.1l1.9-1.1M17.2 9l1.9-1.1"/>',
    vip: '<path d="M3.5 8.5 7.6 12 12 6.4 16.4 12l4.1-3.5-1.6 9.6H5.1z"/>'
  };

  var ICONS = {
    'index.html': SVG.home,
    'my-profiles.html': SVG.person,
    'profiles.html': SVG.clock,
    'reports.html': SVG.flag,
    'analytics.html': SVG.chart,
    'admin.html': SVG.gear,
    'subscribe.html': SVG.vip
  };

  function fileOf(href) {
    var raw = String(href || '').trim();
    if (!raw || raw.charAt(0) === '#') return '';
    raw = raw.split('#')[0].split('?')[0];
    var parts = raw.split('/');
    return (parts[parts.length - 1] || '').toLowerCase();
  }

  function labelOf(el) {
    return String(el.textContent || '')
      .replace(/[\u2190-\u21ff\u2600-\u27bf\u2b00-\u2bff\ufe0f]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function css() {
    return ''
      + '.jc-navrow{display:flex;align-items:center;gap:6px;flex-wrap:nowrap}'
      + '.jc-navrow a.jc-navcirc{position:relative;display:inline-flex;align-items:center;justify-content:center;'
      + 'width:40px!important;min-width:0!important;max-width:40px!important;height:40px!important;'
      + 'padding:0!important;margin:0!important;border:0!important;background:transparent!important;'
      + 'border-radius:50%!important;flex:0 0 auto;color:inherit;font-size:1rem;line-height:1;'
      + 'text-decoration:none;box-shadow:none!important}'
      + 'a.jc-navcirc::before{content:"";position:absolute;width:32px;height:32px;border-radius:50%;'
      + 'border:1px solid var(--border,rgba(255,255,255,.16));background:var(--card,#191126);'
      + 'transition:border-color .18s ease,background .18s ease}'
      + 'a.jc-navcirc:hover::before{border-color:var(--accent,#9333ea)}'
      + 'a.jc-navcirc:focus-visible{outline:2px solid var(--accent,#9333ea);outline-offset:2px}'
      + 'a.jc-navcirc .jc-navcirc-icon{position:relative;display:inline-flex;align-items:center;justify-content:center;'
      + 'width:18px;height:18px;line-height:0}'
      + 'a.jc-navcirc .jc-navcirc-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;'
      + 'overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}'
      + 'a.jc-navcirc[hidden]{display:none!important}';
  }

  function injectStyle() {
    if (document.getElementById('jc-navcirc-style')) return;
    var st = document.createElement('style');
    st.id = 'jc-navcirc-style';
    st.textContent = css();
    (document.head || document.documentElement).appendChild(st);
  }

  function convert(link, file) {
    var label = labelOf(link) || file;
    link.classList.add('jc-navcirc');
    link.setAttribute('title', label);
    link.setAttribute('aria-label', label);
    link.innerHTML = '';
    var icon = document.createElement('span');
    icon.className = 'jc-navcirc-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" '
      + 'stroke-linecap="round" stroke-linejoin="round" width="18" height="18">' + ICONS[file] + '</svg>';
    var sr = document.createElement('span');
    sr.className = 'jc-navcirc-sr';
    sr.textContent = label;
    link.appendChild(icon);
    link.appendChild(sr);
  }

  function run() {
    var all = Array.prototype.slice.call(document.querySelectorAll('a.btn, a.btn-sm'));
    var groups = [];
    all.forEach(function (link) {
      var file = fileOf(link.getAttribute('href'));
      if (!ICONS[file]) return;
      // header only: anything below the first screenful keeps its own shape
      var box = link.getBoundingClientRect();
      if (box.top > 420 || !box.width) return;
      var parent = link.parentElement;
      if (!parent) return;
      var entry = groups.filter(function (g) { return g.parent === parent; })[0];
      if (!entry) { entry = { parent: parent, links: [] }; groups.push(entry); }
      entry.links.push({ link: link, file: file });
    });
    groups.forEach(function (g) {
      if (g.links.length < 2) return;          // a lone link is not a nav row
      injectStyle();
      g.parent.classList.add('jc-navrow');
      g.links.forEach(function (item) { convert(item.link, item.file); });
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();
