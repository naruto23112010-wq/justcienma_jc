/* JustCinema — "add this title to a list" on the watch page.
 *
 * The lists themselves live in the profile's space document (jc-space.js). The
 * button only appears for a VIP, and it sits beside حفظ / مفضلة / شاهدته so a
 * title can be filed while you are looking at it.
 */
(function () {
  'use strict';

  var BTN_ID = 'jc-add-list-btn';
  var SHEET_ID = 'jc-add-list-sheet';
  var IMG = 'https://image.tmdb.org/t/p/w185';

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m];
    });
  }

  function params() {
    var q = new URLSearchParams(location.search);
    return {
      id: q.get('id') || '',
      type: q.get('type') === 'tv' ? 'tv' : 'movie'
    };
  }

  function currentTitle() {
    var heading = document.getElementById('media-title');
    return heading ? String(heading.textContent || '').trim() : '';
  }

  function currentPoster() {
    var saved = savedItem();
    if (saved && saved.poster_path) return saved.poster_path;
    var img = document.querySelector('.poster img, #poster-img, .media-poster img');
    var src = img ? String(img.getAttribute('src') || '') : '';
    var match = src.match(/image\.tmdb\.org\/t\/p\/[^/]+\/(.+)$/);
    return match ? '/' + match[1] : '';
  }

  function savedItem() {
    var p = params();
    var name = 'Adham';
    try {
      var active = JSON.parse(localStorage.getItem('ac_active_profile_v1') || 'null');
      if (active && active.name) name = active.name;
    } catch (e) { /* ignore */ }
    try {
      var list = JSON.parse(localStorage.getItem('adham_saved_' + name) || '[]');
      return (Array.isArray(list) ? list : []).filter(function (item) {
        return String(item.id) === String(p.id) && (item.media_type || 'movie') === p.type;
      })[0] || null;
    } catch (e) { return null; }
  }

  function css() {
    return ''
      + '#' + BTN_ID + '[hidden]{display:none!important}'
      + '#' + SHEET_ID + '{position:fixed;inset:0;z-index:9990;background:rgba(3,4,8,.74);display:flex;align-items:flex-end;justify-content:center;backdrop-filter:blur(3px)}'
      + '#' + SHEET_ID + '[hidden]{display:none!important}'
      + '#' + SHEET_ID + ' .jc-al-in{width:100%;max-width:520px;max-height:80vh;overflow:auto;background:#101320;'
      + 'border:1px solid rgba(255,255,255,.12);border-radius:20px 20px 0 0;padding:16px 14px 22px}'
      + '#' + SHEET_ID + ' h3{margin:0 0 4px;font-size:.98rem}'
      + '#' + SHEET_ID + ' p{margin:0 0 12px;font-size:.74rem;color:#93a0b5;line-height:1.6}'
      + '#' + SHEET_ID + ' .jc-al-list{display:grid;gap:8px;margin-bottom:12px}'
      + '#' + SHEET_ID + ' .jc-al-item{display:flex;align-items:center;gap:9px;padding:10px;border:1px solid rgba(255,255,255,.12);'
      + 'border-radius:12px;background:rgba(255,255,255,.04);color:#f4f6fb;font:800 .84rem system-ui;cursor:pointer;text-align:start}'
      + '#' + SHEET_ID + ' .jc-al-item small{margin-inline-start:auto;font-size:.7rem;color:#93a0b5;font-weight:700}'
      + '#' + SHEET_ID + ' .jc-al-actions{display:flex;gap:8px}'
      + '#' + SHEET_ID + ' .jc-al-actions button{flex:1;min-height:42px;border-radius:11px;border:1px solid rgba(255,255,255,.14);'
      + 'background:rgba(255,255,255,.06);color:#f4f6fb;font:800 .8rem system-ui;cursor:pointer}'
      + '#' + SHEET_ID + ' .jc-al-actions .primary{background:linear-gradient(135deg,#fbbf24,#e0a92e);color:#1a1205;border:0;font-weight:900}';
  }

  function toast(text) {
    if (typeof window.showToast === 'function') { window.showToast(text); return; }
    var el = document.createElement('div');
    el.textContent = text;
    el.style.cssText = 'position:fixed;bottom:80px;left:50%;transform:translateX(-50%);background:#111827;color:#fff;'
      + 'padding:10px 16px;border-radius:12px;font:800 .8rem system-ui;z-index:200;border:1px solid rgba(251,191,36,.4)';
    document.body.appendChild(el);
    setTimeout(function () { el.remove(); }, 2400);
  }

  function openSheet() {
    var p = params();
    if (!p.id) { toast('افتح عمل الأول عشان تضيفه لقايمة.'); return; }
    window.JCVipSpace.load().then(function (res) {
      var doc = res.doc;
      var sheet = document.getElementById(SHEET_ID);
      sheet.innerHTML = '<div class="jc-al-in"><h3>ضيف لمين؟</h3>'
        + '<p>' + esc(currentTitle() || 'العمل ده') + '</p>'
        + '<div class="jc-al-list">' + (doc.lists.length
          ? doc.lists.map(function (list) {
            var has = list.items.some(function (i) { return String(i.id) === String(p.id) && i.media_type === p.type; });
            return '<button class="jc-al-item" type="button" data-add="' + esc(list.id) + '">'
              + (list.private ? '🔒 ' : '') + esc(list.name)
              + '<small>' + (has ? 'مضاف' : list.items.length + ' عمل') + '</small></button>';
          }).join('')
          : '<div style="font-size:.8rem;color:#93a0b5">لسه مفيش قوايم. اعمل واحدة من هنا.</div>')
        + '</div>'
        + '<div class="jc-al-actions"><button type="button" id="jc-al-new" class="primary">＋ قايمة جديدة</button>'
        + '<button type="button" id="jc-al-close">قفل</button></div></div>';
      sheet.hidden = false;

      document.getElementById('jc-al-close').onclick = function () { sheet.hidden = true; sheet.innerHTML = ''; };
      document.getElementById('jc-al-new').onclick = function () {
        var name = window.prompt('اسم القايمة الجديدة:');
        if (!name || String(name).trim().length < 2) return;
        doc.lists.unshift({ id: window.JCVipSpace.newId(), name: String(name).trim().slice(0, 40), cover: '', private: false, createdAt: Date.now(), items: [] });
        window.JCVipSpace.save(doc).then(function () { openSheet(); });
      };
      Array.prototype.forEach.call(sheet.querySelectorAll('[data-add]'), function (btn) {
        btn.onclick = function () {
          var list = doc.lists.filter(function (l) { return l.id === btn.getAttribute('data-add'); })[0];
          if (!list) return;
          var has = list.items.some(function (i) { return String(i.id) === String(p.id) && i.media_type === p.type; });
          if (!has) {
            list.items.unshift({
              id: Number(p.id) || p.id,
              media_type: p.type,
              title: currentTitle() || 'عمل',
              poster_path: currentPoster(),
              vote_average: 0,
              addedAt: Date.now()
            });
            window.JCVipSpace.save(doc).then(function (cloud) {
              toast(cloud ? 'اتضاف لـ«' + list.name + '»' : 'اتضاف لـ«' + list.name + '» على الجهاز ده');
            });
          } else {
            toast('العمل ده موجود في «' + list.name + '» بالفعل');
          }
          sheet.hidden = true;
          sheet.innerHTML = '';
        };
      });
    });
  }

  function mount() {
    if (document.getElementById(BTN_ID)) return;
    var row = document.querySelector('.jc-watch-actions');
    if (!row) return;
    var style = document.createElement('style');
    style.textContent = css();
    document.head.appendChild(style);

    var sheet = document.createElement('div');
    sheet.id = SHEET_ID;
    sheet.hidden = true;
    sheet.addEventListener('click', function (event) { if (event.target === sheet) { sheet.hidden = true; sheet.innerHTML = ''; } });
    document.body.appendChild(sheet);

    var btn = document.createElement('button');
    btn.id = BTN_ID;
    btn.type = 'button';
    btn.className = 'btn jc-action-btn';
    btn.title = 'ضيف لقايمة مشاهدة';
    btn.hidden = true;
    btn.innerHTML = '<svg class="jc-action-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6.5h11M4 12h11M4 17.5h7"/><path d="M18 10.5v7M14.5 14h7"/></svg><span>قايمة</span>';
    btn.onclick = openSheet;
    row.appendChild(btn);

    window.JCVipSpace.isVip().then(function (vip) { btn.hidden = !vip; });
  }

  function boot() {
    if (!window.JCVipSpace) return;
    window.JCVipSpace.isVip().then(function (vip) {
      if (!vip) return;
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
      else mount();
    });
  }

  boot();
})();
