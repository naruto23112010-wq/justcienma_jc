/* JustCinema drawer registry.
 *
 * The drawer used to be assembled by whoever felt like it: the page carried a
 * few entries in its markup and each feature script appended its own, so a
 * destination could appear twice and nobody owned the order. Everything now
 * goes through this one list: an entry is keyed, adding the same key twice is a
 * no-op, and the order comes from ORDER rather than from who ran first.
 */
(function () {
  'use strict';

  var ORDER = [
    'home', 'movies', 'series', 'arabic', 'cartoons', 'anime', 'tv', 'telegram',
    'history', 'profiles', 'lists', 'store', 'quiz', 'assistant', 'roulette', 'stats',
    'admin', 'reports', 'analytics'
  ];

  function host() {
    return document.querySelector('#drawer-overlay .drawer') || document.querySelector('.drawer');
  }
  function norm(href) {
    try {
      var a = document.createElement('a');
      a.href = href;
      return a.pathname.replace(/\/+$/, '') || '/';
    } catch (error) { return String(href || ''); }
  }
  function keyOf(el) {
    if (!el || el.nodeType !== 1) return '';
    return el.getAttribute('data-drawer-key') || norm(el.getAttribute('href') || '');
  }
  function entries() {
    var box = host();
    if (!box) return [];
    return Array.prototype.filter.call(box.children, function (el) {
      if (el.classList.contains('drawer-mobile-actions')) return false;
      if (el.id === 'drawer-close') return false;
      return el.tagName === 'A' || el.tagName === 'BUTTON' || el.hasAttribute('data-drawer-key');
    });
  }
  function rank(key) {
    var i = ORDER.indexOf(key);
    return i < 0 ? ORDER.length : i;
  }
  function matches(el, key, href) {
    var elKey = keyOf(el);
    if (key && elKey === key) return true;
    if (href && el.tagName === 'A' && norm(el.getAttribute('href') || '') === norm(href)) return true;
    return false;
  }

  /* Drop every repeat of a destination, keeping the first one in the drawer. */
  function sweep() {
    var seen = {};
    var removed = 0;
    entries().forEach(function (el) {
      var key = keyOf(el) || ('#' + (el.textContent || '').trim());
      if (seen[key]) { el.parentNode.removeChild(el); removed += 1; return; }
      seen[key] = true;
    });
    return removed;
  }

  function add(item) {
    var box = host();
    if (!box || !item || (!item.href && !item.onClick)) return null;
    var existing = entries().filter(function (el) { return matches(el, item.key, item.href); })[0];
    if (existing) {
      // idempotent: the entry is already there, and any stray copy goes away
      entries().forEach(function (el) {
        if (el !== existing && matches(el, item.key, item.href)) el.parentNode.removeChild(el);
      });
      return existing;
    }
    var el = document.createElement(item.tag || 'a');
    if (item.key) el.setAttribute('data-drawer-key', item.key);
    if (item.href) el.href = item.href;
    if (item.target) el.target = item.target;
    if (item.rel) el.rel = item.rel;
    if (item.id) el.id = item.id;
    if (item.className) el.className = item.className;
    if (item.hidden) el.hidden = true;
    el.textContent = item.label || '';
    if (typeof item.onClick === 'function') el.addEventListener('click', item.onClick);

    var mine = rank(item.key);
    var after = null;
    entries().forEach(function (el2) {
      if (after) return;
      var key = keyOf(el2);
      if (rank(key) > mine) after = el2;
    });
    if (after) box.insertBefore(el, after);
    else box.appendChild(el);
    return el;
  }

  function list() {
    return entries().map(function (el) {
      return { key: keyOf(el), href: el.getAttribute('href') || '', label: (el.textContent || '').trim(), hidden: Boolean(el.hidden) };
    });
  }

  window.JCDrawer = { add: add, sweep: sweep, list: list, order: ORDER };

  function boot() { sweep(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
