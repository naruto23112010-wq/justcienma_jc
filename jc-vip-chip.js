/* JustCinema VIP chip.
 *
 * The viewer is authenticated with the private, no-argument
 * jc_my_vip_status() RPC. Display text comes from the safe public VIP view;
 * this script never reads or stores an account email.
 */
(function () {
  'use strict';

  var CACHE_KEY = 'jc_vip_row_v2';
  try { localStorage.removeItem('jc_vip_row_v1'); } catch (e) { /* ignore */ }

  function norm(value) { return String(value == null ? '' : value).trim().toLowerCase(); }

  function css() {
    return ''
      // Its own row under the top bar, not floating over the page: it takes space
      // in the layout, so it cannot sit on top of a card at any width.
      + '.jc-vipchip-row{display:none;justify-content:center;padding:8px 12px 4px}'
      + '.jc-vipchip-row.jc-vipchip-on{display:flex}'
      + '.jc-vipchip{position:relative;display:inline-flex;align-items:center;gap:8px;'
      + 'max-width:min(86vw,340px);padding:6px 12px;border-radius:999px;'
      + 'background:linear-gradient(180deg,rgba(251,191,36,.16),rgba(8,8,12,.92));'
      + 'border:1px solid rgba(251,191,36,.6);'
      + 'box-shadow:0 6px 18px rgba(0,0,0,.35),0 0 0 1px rgba(251,191,36,.12) inset;'
      + "font-family:system-ui,-apple-system,Tahoma,sans-serif;"
      + 'opacity:0;transform:translateY(-4px);transition:opacity .28s ease,transform .28s ease}'
      + '.jc-vipchip-row.jc-vipchip-on .jc-vipchip{opacity:1;transform:none}'
      + '.jc-vipchip-name{color:#fdf7e3;font-weight:800;font-size:.8rem;line-height:1.2;'
      + 'white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
      + '.jc-vipchip-mark{flex:0 0 auto;padding:2px 7px;border-radius:999px;'
      + 'background:linear-gradient(135deg,#fbbf24,#f59e0b);color:#1a1205;'
      + 'font-size:.62rem;font-weight:900;letter-spacing:.4px}'
      + '.jc-vipchip-emoji{font-size:.95rem;line-height:1}'
      + '@media (max-width:420px){.jc-vipchip{max-width:92vw;padding:6px 10px}}'
      + '@media (prefers-reduced-motion: reduce){.jc-vipchip{transition:none}}';
  }

  function injectStyle() {
    if (document.getElementById('jc-vipchip-style')) return;
    var st = document.createElement('style');
    st.id = 'jc-vipchip-style';
    st.textContent = css();
    (document.head || document.documentElement).appendChild(st);
  }

  // Where it sits: straight after the top bar (and after the VIP strip when that
  // is on the page), so it reads as part of the header and pushes the page down
  // instead of covering it.
  function slot() {
    var row = document.getElementById('jc-vipchip-row');
    if (row) return row;
    row = document.createElement('div');
    row.className = 'jc-vipchip-row';
    row.id = 'jc-vipchip-row';
    var topbar = document.querySelector('header.topbar') || document.querySelector('.jc-watch-topbar');
    var ticker = document.getElementById('jc-vip');
    if (ticker && ticker.parentNode) ticker.parentNode.insertBefore(row, ticker.nextSibling);
    else if (topbar && topbar.parentNode) topbar.parentNode.insertBefore(row, topbar.nextSibling);
    else if (document.body) document.body.insertBefore(row, document.body.firstChild);
    return row;
  }

  // "Adham (VIP)" next to a chip that already says VIP reads twice, and the
  // suffix can arrive in styled letters; NFKC turns those back into plain text
  // before the comparison.
  function stripVipSuffix(raw) {
    var text = String(raw || '').trim();
    return text.replace(/\s*[\(\[]\s*([^\)\]]{1,12})\s*[\)\]]\s*$/, function (match, inner) {
      var plain = inner;
      try { if (typeof plain.normalize === 'function') plain = plain.normalize('NFKC'); } catch (error) { /* keep as is */ }
      return /^vip$/i.test(String(plain).trim()) ? '' : match;
    }).trim();
  }

  function show(vip) {
    injectStyle();
    var row = slot();
    var chip = document.getElementById('jc-vipchip');
    if (!chip) {
      chip = document.createElement('div');
      chip.className = 'jc-vipchip';
      chip.id = 'jc-vipchip';
      chip.setAttribute('role', 'status');
      chip.setAttribute('aria-label', 'حساب VIP');
      row.appendChild(chip);
    }
    chip.innerHTML = '';
    var emoji = String(vip.emoji || '').trim();
    if (emoji) {
      var e = document.createElement('span');
      e.className = 'jc-vipchip-emoji';
      e.textContent = emoji;
      chip.appendChild(e);
    }
    var name = document.createElement('span');
    name.className = 'jc-vipchip-name';
    // The chip already carries the VIP mark, so a display name that ends in
    // "(VIP)" would read twice; keep the name and let the mark say the rest.
    name.textContent = stripVipSuffix(String(vip.display_name || vip.name || ''));
    chip.appendChild(name);
    var mark = document.createElement('span');
    mark.className = 'jc-vipchip-mark';
    mark.textContent = String(vip.badge || 'VIP');
    chip.appendChild(mark);
    requestAnimationFrame(function () { row.classList.add('jc-vipchip-on'); });
  }

  function cached() {
    try { return JSON.parse(localStorage.getItem(CACHE_KEY) || 'null'); } catch (e) { return null; }
  }

  function remember(row) {
    try {
      if (row) localStorage.setItem(CACHE_KEY, JSON.stringify(row));
      else localStorage.removeItem(CACHE_KEY);
    } catch (e) { /* ignore */ }
  }

  function check() {
    if (window.__jcVipPromise) return window.__jcVipPromise;
    if (!window.JCVip || typeof window.JCVip.status !== 'function') {
      remember(null);
      return Promise.resolve(null);
    }
    var publicRowsPromise = typeof window.JCVip.publicRows === 'function'
      ? window.JCVip.publicRows()
      : Promise.resolve([]);
    window.__jcVipPromise = Promise.all([window.JCVip.status(), publicRowsPromise])
      .then(function (values) {
        var status = values[0];
        var rows = Array.isArray(values[1]) ? values[1] : [];
        if (!status || !status.vip || !status.row) {
          remember(null);
          return null;
        }
        // The authenticated RPC identifies this visitor's row. The public view
        // supplies only public display text; no row is matched by email.
        var own = status.row;
        var label = String(own.display_name || own.name || '').trim();
        var ownEmoji = norm(own.emoji);
        var publicRow = rows.find(function (row) {
          return String((row && (row.display_name || row.name)) || '').trim() === label
            && norm(row && row.emoji) === ownEmoji;
        });
        var result = publicRow || own;
        remember(result);
        return result;
      })
      .catch(function () {
        remember(null);
        return null;
      });
    return window.__jcVipPromise;
  }

  window.JC_VIP_CHECK = check;
  window.JC_VIP_CACHED = cached;

  function load() {
    check().then(function (vip) {
      if (vip) show(vip);
      else {
        var chip = document.getElementById('jc-vipchip');
        if (chip) chip.classList.remove('jc-vipchip-on');
      }
      try { window.dispatchEvent(new Event('jc-vip-status-updated')); } catch (e) { /* ignore */ }
    }).catch(function () { /* no table, no chip, no noise */ });
  }

  window.addEventListener('jc-vip-auth-change', function () {
    window.__jcVipPromise = null;
    load();
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', load);
  else load();
})();
