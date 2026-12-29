/* JustCinema — VIP watchlists and viewing calendar.
 *
 * Two things a VIP gets here, both kept in the profile's space document
 * (jc-space.js) so they follow the profile to any device:
 *
 *   • قوائم مشاهدة غير محدودة: as many lists as you want, each with a name you
 *     pick, a cover you pick, and a private switch.
 *   • تقويم المشاهدة: a title on a date and time, seen on a month grid.
 */
(function () {
  'use strict';

  var IMG = 'https://image.tmdb.org/t/p/w185';
  var MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var DAYS = ['سبت', 'حد', 'اتنين', 'تلات', 'أربع', 'خميس', 'جمعة'];

  var doc = null;
  var activeTab = 'lists';
  var monthCursor = new Date();
  var selectedDay = null;
  var editingListId = null;
  var pendingCover = '';
  var savedItems = [];
  var statusEl = null;

  function $(id) { return document.getElementById(id); }

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m];
    });
  }

  function say(text, tone) {
    if (!statusEl) statusEl = $('jc-lists-status');
    if (!statusEl) return;
    statusEl.textContent = text || '';
    statusEl.setAttribute('data-tone', tone || '');
    if (text) {
      clearTimeout(say.timer);
      say.timer = setTimeout(function () { if (statusEl) statusEl.textContent = ''; }, 4200);
    }
  }

  function profileName() { return window.JCVipSpace.profileName(); }

  function activeProfile() { return window.JCVipSpace.activeProfile() || {}; }

  function savedList() {
    try {
      var raw = JSON.parse(localStorage.getItem('adham_saved_' + profileName()) || '[]');
      return Array.isArray(raw) ? raw.filter(function (i) { return i && i.id != null; }) : [];
    } catch (e) { return []; }
  }

  /* ---------- persistence ---------- */

  function persist() {
    return window.JCVipSpace.save(doc).then(function (cloud) {
      say(cloud ? 'محفوظ على حسابك.' : 'محفوظ على الجهاز ده. التزامن السحابي بيتفعّل بعد تشغيل جدول jc_profile_space.');
      return cloud;
    });
  }

  function listById(id) {
    return (doc.lists || []).filter(function (l) { return l.id === id; })[0] || null;
  }

  /* ---------- covers ---------- */

  function coverStyle(list) {
    if (!list.cover) return 'background:linear-gradient(140deg,#7f1d1d,#1f2937)';
    if (/^https?:/i.test(list.cover)) return 'background-image:url("' + list.cover.replace(/"/g, '') + '");background-size:cover;background-position:center';
    return 'background:linear-gradient(140deg,#7f1d1d,#1f2937)';
  }

  function paintSignedCovers() {
    (doc.lists || []).forEach(function (list) {
      if (!list.cover || /^https?:/i.test(list.cover)) return;
      window.JCVipSpace.coverUrl(list.cover).then(function (url) {
        if (!url) return;
        Array.prototype.forEach.call(document.querySelectorAll('[data-cover-for="' + list.id + '"]'), function (el) {
          el.style.backgroundImage = 'url("' + url + '")';
          el.style.backgroundSize = 'cover';
          el.style.backgroundPosition = 'center';
          el.removeAttribute('data-cover-for');
        });
      });
    });
  }

  /* ---------- lists ---------- */

  function renderLists() {
    var grid = $('jc-lists-grid');
    if (!grid) return;
    var lists = doc.lists || [];
    if (!lists.length) {
      grid.innerHTML = '<div class="jc-empty">لسه مفيش قوايم. اعمل أول قايمة وسمّيها زي ما تحب.</div>';
      return;
    }
    grid.innerHTML = lists.map(function (list) {
      var initial = esc(Array.from(list.name || 'ق')[0] || 'ق');
      var cover = list.cover ? '' : '<span class="jc-l-cover-initial">' + initial + '</span>';
      return '<button class="jc-l-card" type="button" data-open-list="' + esc(list.id) + '">'
        + '<span class="jc-l-cover" style="' + coverStyle(list) + '" ' + (list.cover && !/^https?:/i.test(list.cover) ? 'data-cover-for="' + esc(list.id) + '"' : '') + '>'
        + cover
        + (list.private ? '<span class="jc-l-lock" title="قايمة خاصة">🔒</span>' : '')
        + '</span>'
        + '<span class="jc-l-body"><strong>' + esc(list.name) + '</strong>'
        + '<small>' + list.items.length + ' عمل' + (list.private ? ' • خاصة' : '') + '</small></span>'
        + '</button>';
    }).join('');
    Array.prototype.forEach.call(grid.querySelectorAll('[data-open-list]'), function (btn) {
      btn.onclick = function () { openList(btn.getAttribute('data-open-list')); };
    });
    paintSignedCovers();
  }

  function profilePin() {
    var p = activeProfile();
    return { hash: p.pinHash || '', plain: p.pin || '' };
  }

  function askPin() {
    return new Promise(function (resolve) {
      var pin = profilePin();
      if (!pin.hash && !pin.plain) { resolve(true); return; }
      var entered = window.prompt('القايمة دي خاصة. اكتب رمز PIN بتاع البروفايل:');
      if (entered == null) { resolve(false); return; }
      if (pin.plain && !pin.hash) { resolve(String(entered) === String(pin.plain)); return; }
      verifyPin(String(entered), pin.hash).then(resolve);
    });
  }

  function verifyPin(pin, stored) {
    var parts = String(stored || '').split('$');
    if (parts.length !== 4 || parts[0] !== 'pbkdf2') return Promise.resolve(false);
    try {
      var salt = new Uint8Array(parts[2].match(/.{2}/g).map(function (v) { return parseInt(v, 16); }));
      return crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveBits'])
        .then(function (key) {
          return crypto.subtle.deriveBits({ name: 'PBKDF2', salt: salt, iterations: Number(parts[1]), hash: 'SHA-256' }, key, 256);
        })
        .then(function (bits) {
          var actual = Array.from(new Uint8Array(bits)).map(function (v) { return v.toString(16).padStart(2, '0'); }).join('');
          return actual === parts[3];
        })
        .catch(function () { return false; });
    } catch (e) { return Promise.resolve(false); }
  }

  function openList(id) {
    var list = listById(id);
    if (!list) return;
    var go = list.private ? askPin() : Promise.resolve(true);
    go.then(function (ok) {
      if (!ok) { say('رمز غلط، القايمة ما اتفتحتش.', 'bad'); return; }
      renderDetail(list);
      $('jc-list-detail').hidden = false;
      $('jc-list-detail').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  function renderDetail(list) {
    var panel = $('jc-list-detail');
    panel.innerHTML = '<div class="jc-detail-head">'
      + '<div class="jc-detail-titlewrap">'
      + '<h3 class="jc-detail-title">' + esc(list.name) + (list.private ? ' <span class="jc-lock-inline">🔒 خاصة</span>' : '') + '</h3>'
      + '<p class="jc-detail-sub">' + list.items.length + ' عمل في القايمة</p>'
      + '</div>'
      + '<div class="jc-detail-actions">'
      + '<button class="jc-btn" type="button" id="jc-edit-list">✎ تعديل</button>'
      + '<button class="jc-btn" type="button" id="jc-add-from-saved">＋ من قايمتك</button>'
      + '<button class="jc-back" type="button" id="jc-detail-back">→ رجوع</button>'
      + '</div></div>'
      + (list.items.length
        ? '<div class="jc-detail-grid">' + list.items.map(function (item, index) {
          return '<div class="jc-i-card">'
            + '<a href="watch.html?type=' + encodeURIComponent(item.media_type) + '&id=' + encodeURIComponent(item.id) + '">'
            + (item.poster_path ? '<img src="' + IMG + esc(item.poster_path) + '" alt="" loading="lazy" />' : '<span class="jc-i-noposter">' + esc(Array.from(item.title || '?')[0]) + '</span>')
            + '<span class="jc-i-title">' + esc(item.title) + '</span></a>'
            + '<button class="jc-i-remove" type="button" data-remove="' + index + '" aria-label="شيل من القايمة">✕</button>'
            + '</div>';
        }).join('') + '</div>'
        : '<div class="jc-empty">القايمة فاضية. ضيف من قايمتك المحفوظة أو من صفحة أي فيلم.</div>');

    $('jc-detail-back').onclick = function () { panel.hidden = true; panel.innerHTML = ''; };
    $('jc-edit-list').onclick = function () { openSheet(list); };
    $('jc-add-from-saved').onclick = function () { openFromSaved(list); };
    Array.prototype.forEach.call(panel.querySelectorAll('[data-remove]'), function (btn) {
      btn.onclick = function () {
        var index = Number(btn.getAttribute('data-remove'));
        list.items.splice(index, 1);
        persist().then(function () { renderDetail(list); renderLists(); });
      };
    });
  }

  function openFromSaved(list) {
    var items = savedList();
    var have = {};
    list.items.forEach(function (i) { have[i.media_type + ':' + i.id] = true; });
    var pick = items.filter(function (i) { return !have[(i.media_type || 'movie') + ':' + i.id]; });
    var sheet = $('jc-sheet');
    sheet.innerHTML = '<div class="jc-sheet-in"><h3>ضيف من قايمتك المحفوظة</h3>'
      + (pick.length ? '<div class="jc-pick-grid">' + pick.slice(0, 60).map(function (item, index) {
        var type = item.media_type === 'tv' ? 'tv' : 'movie';
        return '<button class="jc-pick" type="button" data-pick="' + index + '">'
          + (item.poster_path ? '<img src="' + IMG + esc(item.poster_path) + '" alt="" loading="lazy" />' : '<span class="jc-i-noposter">' + esc(Array.from(item.title || item.name || '?')[0]) + '</span>')
          + '<span>' + esc(item.title || item.name || '') + '</span></button>';
      }).join('') + '</div>'
        : '<div class="jc-empty">مفيش حاجة جديدة تضيفها من قايمتك.</div>')
      + '<div class="jc-sheet-actions"><button class="jc-btn ghost" type="button" id="jc-pick-close">قفل</button></div></div>';
    sheet.hidden = false;
    $('jc-pick-close').onclick = function () { sheet.hidden = true; sheet.innerHTML = ''; };
    Array.prototype.forEach.call(sheet.querySelectorAll('[data-pick]'), function (btn) {
      btn.onclick = function () {
        var item = pick[Number(btn.getAttribute('data-pick'))];
        if (!item) return;
        list.items.unshift({
          id: item.id,
          media_type: item.media_type === 'tv' ? 'tv' : 'movie',
          title: String(item.title || item.name || ''),
          poster_path: String(item.poster_path || ''),
          vote_average: Number(item.vote_average || 0),
          addedAt: Date.now()
        });
        persist().then(function () {
          sheet.hidden = true; sheet.innerHTML = '';
          renderDetail(list); renderLists();
        });
      };
    });
  }

  /* ---------- the list sheet (create / edit) ---------- */

  function openSheet(list) {
    editingListId = list ? list.id : null;
    pendingCover = list ? list.cover || '' : '';
    var sheet = $('jc-sheet');
    sheet.innerHTML = '<div class="jc-sheet-in">'
      + '<h3>' + (list ? 'تعديل القايمة' : 'قايمة جديدة') + '</h3>'
      + '<label class="jc-field"><span>اسم القايمة</span><input id="jc-list-name" maxlength="40" placeholder="مثال: أفلام الجمعة" value="' + esc(list ? list.name : '') + '" /></label>'
      + '<div class="jc-field"><span>غلاف القايمة</span>'
      + '<div class="jc-cover-row"><span class="jc-cover-preview" id="jc-cover-preview" style="' + (list ? coverStyle(list) : 'background:linear-gradient(140deg,#7f1d1d,#1f2937)') + '"></span>'
      + '<label class="jc-btn" for="jc-cover-file">📷 اختار صورة</label>'
      + '<input id="jc-cover-file" type="file" accept="image/*" hidden />'
      + '<button class="jc-btn ghost" type="button" id="jc-cover-clear">مسح</button></div></div>'
      + '<label class="jc-switch"><input type="checkbox" id="jc-list-private" ' + (list && list.private ? 'checked' : '') + ' /><span>قايمة خاصة</span></label>'
      + '<p class="jc-hint">القايمة الخاصة مش بتظهر في أي مشاركة، وبتطلب رمز PIN بتاع البروفايل قبل ما تتفتح.</p>'
      + '<div class="jc-sheet-actions">'
      + (list ? '<button class="jc-btn danger" type="button" id="jc-list-delete">حذف القايمة</button>' : '')
      + '<button class="jc-btn ghost" type="button" id="jc-sheet-cancel">إلغاء</button>'
      + '<button class="jc-btn primary" type="button" id="jc-list-save">حفظ</button>'
      + '</div></div>';
    sheet.hidden = false;

    var preview = $('jc-cover-preview');
    $('jc-cover-file').onchange = function (event) {
      var file = event.target.files && event.target.files[0];
      if (!file) return;
      preview.style.backgroundImage = 'url("' + URL.createObjectURL(file) + '")';
      preview.style.backgroundSize = 'cover';
      preview.style.backgroundPosition = 'center';
      preview.textContent = '';
      window.JCVipSpace.uploadCover(file).then(function (path) {
        if (path) { pendingCover = path; say('الصورة اترفعت.'); }
        else { pendingCover = ''; say('الرفع مشي معنا. جرّب صورة تانية أو سيب الغلاف الافتراضي.', 'bad'); }
      });
    };
    $('jc-cover-clear').onclick = function () {
      pendingCover = '';
      preview.style.backgroundImage = '';
      preview.style.background = 'linear-gradient(140deg,#7f1d1d,#1f2937)';
      preview.textContent = '';
    };
    $('jc-sheet-cancel').onclick = closeSheet;
    if (list) {
      $('jc-list-delete').onclick = function () {
        if (!window.confirm('حذف القايمة «' + list.name + '»؟')) return;
        doc.lists = doc.lists.filter(function (l) { return l.id !== list.id; });
        persist().then(function () {
          closeSheet();
          $('jc-list-detail').hidden = true;
          $('jc-list-detail').innerHTML = '';
          renderLists();
        });
      };
    }
    $('jc-list-save').onclick = function () {
      var name = String(($('jc-list-name').value || '')).trim();
      if (name.length < 2) { say('اكتب اسم للقايمة (حرفين على الأقل).', 'bad'); return; }
      var isPrivate = $('jc-list-private').checked;
      if (list) {
        list.name = name.slice(0, 40);
        list.private = isPrivate;
        list.cover = pendingCover;
        persist().then(function () {
          closeSheet();
          renderLists();
          renderDetail(list);
        });
      } else {
        var fresh = {
          id: window.JCVipSpace.newId(),
          name: name.slice(0, 40),
          cover: pendingCover,
          private: isPrivate,
          createdAt: Date.now(),
          items: []
        };
        doc.lists.unshift(fresh);
        persist().then(function () {
          closeSheet();
          renderLists();
        });
      }
    };
  }

  function closeSheet() {
    var sheet = $('jc-sheet');
    sheet.hidden = true;
    sheet.innerHTML = '';
  }

  /* ---------- calendar ---------- */

  function startOfMonth(date) {
    return new Date(date.getFullYear(), date.getMonth(), 1);
  }

  function isoDay(date) {
    var m = String(date.getMonth() + 1).padStart(2, '0');
    var d = String(date.getDate()).padStart(2, '0');
    return date.getFullYear() + '-' + m + '-' + d;
  }

  function entriesOn(dayKey) {
    return (doc.calendar || []).filter(function (e) { return String(e.at).slice(0, 10) === dayKey; })
      .sort(function (a, b) { return a.at < b.at ? -1 : 1; });
  }

  function renderCalendar() {
    var grid = $('jc-cal-grid');
    if (!grid) return;
    var year = monthCursor.getFullYear();
    var month = monthCursor.getMonth();
    $('jc-cal-title').textContent = MONTHS[month] + ' ' + year;

    var first = startOfMonth(monthCursor);
    /* Arabic week starts on Saturday */
    var lead = (first.getDay() + 1) % 7;
    var daysInMonth = new Date(year, month + 1, 0).getDate();
    var todayKey = isoDay(new Date());
    var cells = [];

    DAYS.forEach(function (d) { cells.push('<span class="jc-cal-dow">' + d + '</span>'); });
    for (var i = 0; i < lead; i += 1) cells.push('<span class="jc-cal-cell is-blank"></span>');
    for (var day = 1; day <= daysInMonth; day += 1) {
      var key = isoDay(new Date(year, month, day));
      var count = entriesOn(key).length;
      var cls = 'jc-cal-cell';
      if (key === todayKey) cls += ' is-today';
      if (selectedDay === key) cls += ' is-selected';
      if (count) cls += ' has-items';
      cells.push('<button class="' + cls + '" type="button" data-day="' + key + '">'
        + '<span class="jc-cal-num">' + day + '</span>'
        + (count ? '<span class="jc-cal-dot" aria-label="' + count + ' موعد"></span>' : '')
        + '</button>');
    }
    grid.innerHTML = cells.join('');

    Array.prototype.forEach.call(grid.querySelectorAll('[data-day]'), function (btn) {
      btn.onclick = function () {
        selectedDay = btn.getAttribute('data-day');
        renderCalendar();
        renderDay();
      };
    });
    renderDay();
  }

  function renderDay() {
    var box = $('jc-cal-day');
    if (!box) return;
    if (!selectedDay) {
      box.innerHTML = '<div class="jc-empty">اختار يوم من التقويم تشوف مواعيده، أو ضيف ميعاد جديد.</div>';
      return;
    }
    var list = entriesOn(selectedDay);
    var pretty = new Date(selectedDay + 'T12:00:00');
    var heading = pretty.toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' });
    box.innerHTML = '<h4 class="jc-day-title">' + esc(heading) + '</h4>'
      + (list.length ? '<ul class="jc-day-list">' + list.map(function (entry) {
        var time = String(entry.at).slice(11, 16);
        return '<li class="jc-day-item">'
          + (entry.poster ? '<img src="' + IMG + esc(entry.poster) + '" alt="" loading="lazy" />' : '<span class="jc-day-dot"></span>')
          + '<div class="jc-day-main"><strong>' + esc(entry.title) + '</strong>'
          + '<small>' + esc(time) + (entry.note ? ' • ' + esc(entry.note) : '') + '</small></div>'
          + '<button class="jc-day-del" type="button" data-del-entry="' + esc(entry.id) + '" aria-label="شيل الميعاد">✕</button>'
          + '</li>';
      }).join('') + '</ul>' : '<div class="jc-empty">مفيش مواعيد في اليوم ده.</div>');

    Array.prototype.forEach.call(box.querySelectorAll('[data-del-entry]'), function (btn) {
      btn.onclick = function () {
        var id = btn.getAttribute('data-del-entry');
        doc.calendar = doc.calendar.filter(function (e) { return e.id !== id; });
        persist().then(function () { renderCalendar(); });
      };
    });
  }

  function openEntrySheet() {
    var today = selectedDay || isoDay(new Date());
    var sheet = $('jc-sheet');
    var picks = savedList().slice(0, 12);
    sheet.innerHTML = '<div class="jc-sheet-in">'
      + '<h3>ميعاد مشاهدة جديد</h3>'
      + '<label class="jc-field"><span>اسم العمل</span><input id="jc-entry-title" maxlength="80" placeholder="اسم الفيلم أو المسلسل" /></label>'
      + (picks.length ? '<div class="jc-field"><span>أو اختار من قايمتك</span><div class="jc-quick">'
        + picks.map(function (item, index) {
          return '<button class="jc-quick-item" type="button" data-quick="' + index + '">'
            + (item.poster_path ? '<img src="' + IMG + esc(item.poster_path) + '" alt="" loading="lazy" />' : '')
            + '<span>' + esc(item.title || item.name || '') + '</span></button>';
        }).join('') + '</div></div>' : '')
      + '<div class="jc-field-row">'
      + '<label class="jc-field"><span>التاريخ</span><input id="jc-entry-date" type="date" value="' + today + '" /></label>'
      + '<label class="jc-field"><span>الوقت</span><input id="jc-entry-time" type="time" value="21:00" /></label>'
      + '</div>'
      + '<label class="jc-field"><span>ملاحظة (اختياري)</span><input id="jc-entry-note" maxlength="140" placeholder="مثال: مع يوسف" /></label>'
      + '<div class="jc-sheet-actions"><button class="jc-btn ghost" type="button" id="jc-entry-cancel">إلغاء</button>'
      + '<button class="jc-btn primary" type="button" id="jc-entry-save">حفظ الميعاد</button></div></div>';
    sheet.hidden = false;
    var chosen = null;
    Array.prototype.forEach.call(sheet.querySelectorAll('[data-quick]'), function (btn) {
      btn.onclick = function () {
        chosen = picks[Number(btn.getAttribute('data-quick'))];
        $('jc-entry-title').value = String(chosen.title || chosen.name || '');
        Array.prototype.forEach.call(sheet.querySelectorAll('[data-quick]'), function (b) { b.classList.remove('is-on'); });
        btn.classList.add('is-on');
      };
    });
    $('jc-entry-cancel').onclick = closeSheet;
    $('jc-entry-save').onclick = function () {
      var title = String($('jc-entry-title').value || '').trim();
      var date = String($('jc-entry-date').value || '').trim();
      var time = String($('jc-entry-time').value || '21:00').trim();
      if (!title) { say('اكتب اسم العمل الأول.', 'bad'); return; }
      if (!date) { say('اختار تاريخ.', 'bad'); return; }
      var at = date + 'T' + (time.length === 5 ? time : '21:00');
      doc.calendar.push({
        id: window.JCVipSpace.newId(),
        title: title.slice(0, 80),
        at: at,
        note: String($('jc-entry-note').value || '').trim().slice(0, 140),
        poster: chosen && chosen.poster_path ? String(chosen.poster_path) : '',
        media_type: chosen ? (chosen.media_type === 'tv' ? 'tv' : 'movie') : '',
        media_id: chosen ? chosen.id : null
      });
      selectedDay = date;
      var parsed = new Date(date + 'T12:00:00');
      monthCursor = new Date(parsed.getFullYear(), parsed.getMonth(), 1);
      persist().then(function () {
        closeSheet();
        renderCalendar();
        switchTab('calendar');
      });
    };
  }

  /* ---------- tabs ---------- */

  function switchTab(tab) {
    activeTab = tab;
    Array.prototype.forEach.call(document.querySelectorAll('[data-tab]'), function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-tab') === tab));
    });
    $('jc-panel-lists').hidden = tab !== 'lists';
    $('jc-panel-calendar').hidden = tab !== 'calendar';
    if (tab === 'calendar') renderCalendar();
  }

  /* ---------- boot ---------- */

  function boot() {
    var gate = $('jc-vip-gate');
    var app = $('jc-lists-app');
    var checking = $('jc-lists-checking');
    window.JCVipSpace.isVip().then(function (vip) {
      if (checking) checking.hidden = true;
      if (!vip) {
        if (gate) gate.hidden = false;
        if (app) app.hidden = true;
        return;
      }
      if (gate) gate.hidden = true;
      if (app) app.hidden = false;
      return window.JCVipSpace.load().then(function (res) {
        doc = res.doc;
        if (!doc.lists) doc.lists = [];
        if (!doc.calendar) doc.calendar = [];
        savedItems = savedList();
        selectedDay = isoDay(new Date());
        monthCursor = startOfMonth(new Date());
        renderLists();
        switchTab('lists');

        Array.prototype.forEach.call(document.querySelectorAll('[data-tab]'), function (btn) {
          btn.onclick = function () { switchTab(btn.getAttribute('data-tab')); };
        });
        $('jc-new-list').onclick = function () { openSheet(null); };
        $('jc-new-entry').onclick = function () { openEntrySheet(); };
        $('jc-cal-prev').onclick = function () {
          monthCursor = new Date(monthCursor.getFullYear(), monthCursor.getMonth() - 1, 1);
          renderCalendar();
        };
        $('jc-cal-next').onclick = function () {
          monthCursor = new Date(monthCursor.getFullYear(), monthCursor.getMonth() + 1, 1);
          renderCalendar();
        };
        $('jc-cal-today').onclick = function () {
          monthCursor = startOfMonth(new Date());
          selectedDay = isoDay(new Date());
          renderCalendar();
        };
        var sheet = $('jc-sheet');
        sheet.addEventListener('click', function (event) { if (event.target === sheet) closeSheet(); });
      });
    }).catch(function () {
      if (checking) checking.hidden = true;
      if (gate) gate.hidden = false;
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
