/* JustCinema — إحصائياتي: stats, interactive history, badges, roulette and the
 * shareable monthly report.
 *
 * Everything on the page reads one merged history (jc-history.js): the
 * account's jc_profile_activity rows plus whatever the device kept locally.
 */
(function () {
  'use strict';

  var IMG = 'https://image.tmdb.org/t/p/w185';
  var IMG_BIG = 'https://image.tmdb.org/t/p/w342';
  var MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var TMDB_KEY = '6610f3cb9a6526be075db072322f7f9d';
  var WHEEL_COLORS = ['#b91c1c', '#1f2937', '#a16207', '#0f766e', '#7c2d12', '#1e3a8a'];

  var state = { items: [], source: '', stats: null, badges: [], type: 'all', flag: 'all', q: '' };
  var doc = null;
  var statusEl = null;
  var wheel = { slices: [], rotation: 0, spinning: false, target: -1, loading: false };

  function $(id) { return document.getElementById(id); }

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m];
    });
  }

  function say(text, tone) {
    if (!statusEl) statusEl = $('jc-stats-status');
    if (!statusEl) return;
    statusEl.textContent = text || '';
    statusEl.setAttribute('data-tone', tone || '');
    if (text) {
      clearTimeout(say.timer);
      say.timer = setTimeout(function () { if (statusEl) statusEl.textContent = ''; }, 5000);
    }
  }

  function initials(title) {
    var parts = String(title || '').trim().split(/\s+/).filter(Boolean).slice(0, 2);
    if (!parts.length) return '\ud83c\udfac';
    return parts.map(function (w) { return w.charAt(0); }).join('');
  }

  /* A poster that will not load is not an error state the user should see:
     swap it for a tile with the title's initials, in the same box. */
  window.JCPosterFail = function (img) {
    if (!img || !img.parentNode) return;
    var span = document.createElement('span');
    span.className = 'ph p-fb' + (img.className ? ' ' + img.className.replace(/\bph\b/g, '').trim() : '');
    span.textContent = img.getAttribute('data-fb') || '\ud83c\udfac';
    img.parentNode.replaceChild(span, img);
  };

  function poster(item) {
    var label = initials(item.title);
    if (item.poster) {
      return '<img class="ph" src="' + esc(IMG + item.poster) + '" alt="" loading="lazy" data-fb="' + esc(label) +
        '" onerror="window.JCPosterFail&&window.JCPosterFail(this)" />';
    }
    return '<span class="ph p-fb">' + esc(label) + '</span>';
  }

  function watchHref(item) {
    return 'watch.html?type=' + encodeURIComponent(item.media_type === 'tv' ? 'tv' : 'movie') +
      '&id=' + encodeURIComponent(item.id);
  }

  function dateLabel(ts) {
    var d = typeof ts === 'string' && /^\d{4}-\d{2}-\d{2}/.test(ts)
      ? new Date(ts)
      : new Date(Number(ts) || 0);
    if (isNaN(d.getTime())) return '—';
    return d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear();
  }

  function num(n) { return Number(n || 0).toLocaleString('ar-EG'); }

  /* ---------- tabs ---------- */

  function switchTab(tab) {
    ['stats', 'history', 'badges', 'wheel', 'report'].forEach(function (name) {
      var panel = $('jc-panel-' + name);
      if (panel) panel.hidden = name !== tab;
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-tab]'), function (btn) {
      var on = btn.getAttribute('data-tab') === tab;
      btn.setAttribute('aria-pressed', String(on));
    });
    if (tab === 'wheel') drawWheel();
  }

  /* ---------- stats ---------- */

  function renderStats() {
    var s = state.stats;
    var body = $('jc-stats-body');
    if (!s || !s.total) {
      body.innerHTML = '<div class="jc-empty">لسه مفيش سجل مشاهدة على البروفايل ده. افتح أي عمل من الموقع وارجع هنا.</div>';
      return;
    }
    var genreMax = s.genres.length ? s.genres[0][1] : 1;
    var genreBars = s.genres.map(function (g) {
      return '<div class="bar"><div class="row"><span>' + esc(g[0]) + '</span><span>' + num(g[1]) + '</span></div>' +
        '<div class="track"><i class="fill" style="width:' + Math.round((g[1] / genreMax) * 100) + '%"></i></div></div>';
    }).join('');
    var yearChips = s.years.map(function (y) {
      return '<span class="chip"><b>' + esc(y[0]) + '</b> · ' + num(y[1]) + '</span>';
    }).join('');
    var bestDayLabel = s.bestDay ? dateLabel(s.bestDay[0] + 'T12:00:00') : '—';

    body.innerHTML = ''
      + '<div class="hero">'
      + '  <div class="tile gold"><b>' + num(s.total) + '</b><small>عمل في السجل</small></div>'
      + '  <div class="tile"><b>' + num(s.hours) + '</b><small>ساعة مشاهدة تقريبًا</small></div>'
      + '  <div class="tile"><b>' + num(s.movies) + '</b><small>فيلم</small></div>'
      + '  <div class="tile"><b>' + num(s.series) + '</b><small>مسلسل</small></div>'
      + '</div>'
      + '<div class="block"><h3>أرقام سريعة</h3><div class="split">'
      + '  <div class="mini"><b>' + num(s.watched) + '</b><small>علّمت إنك شاهدته</small></div>'
      + '  <div class="mini"><b>' + num(s.distinctDays) + '</b><small>يوم فيهم نشاط</small></div>'
      + '  <div class="mini"><b>' + num(s.streak) + '</b><small>أطول سلسلة أيام</small></div>'
      + '  <div class="mini"><b>' + num(s.current) + '</b><small>سلسلة شغالة دلوقتي</small></div>'
      + '  <div class="mini"><b>' + num(s.marathon) + '</b><small>أكتر أعمال في يوم</small></div>'
      + '  <div class="mini"><b>' + esc(s.weekday.length ? JCHistory.weekdayName(s.weekday[0][0]) : '—') + '</b><small>أكتر يوم بتتفرج فيه</small></div>'
      + '</div></div>'
      + '<div class="block"><h3>أكتر الأنواع</h3>' + (genreBars || '<p class="note" style="margin:0">لسه مفيش تفاصيل أنواع كفاية.</p>') + '</div>'
      + '<div class="block"><h3>سنين الإنتاج</h3><div class="chips">' + (yearChips || '<span class="chip">—</span>') + '</div>'
      + '  <p class="note">أكتر سنة اتفرجت فيها: <b style="color:#fbbf24">' + esc(s.years.length ? s.years[0][0] : '—') + '</b></p></div>'
      + '<div class="block"><h3>لمحة</h3>'
      + '  <p class="note" style="margin:0">أول عمل في سجلك: ' + esc(s.first ? dateLabel(s.first) : '—') + '<br />'
      + '  آخر عمل: ' + esc(s.last ? dateLabel(s.last) : '—') + '<br />'
      + '  أكتر يوم: ' + esc(bestDayLabel) + ' · ' + num(s.bestDay ? s.bestDay[1] : 0) + ' عمل<br />'
      + '  مرات بعد نص الليل: ' + num(s.night) + '</p></div>'
      + '<p class="note">' + (state.source === 'cloud+device'
        ? 'الأرقام من حسابك (سجل البروفايل في السحابة) وسجل الجهاز، متدمجين.'
        : 'الحساب مش متاح دلوقتي، فالأرقام من سجل الجهاز بس.') + '</p>';
  }

  /* ---------- history ---------- */

  function renderHistory() {
    var host = $('jc-history-list');
    var list = state.items.filter(function (item) {
      if (state.type !== 'all' && (item.media_type === 'tv' ? 'tv' : 'movie') !== state.type) return false;
      if (state.flag === 'watched' && !item.watched) return false;
      if (state.flag === 'pending' && item.watched) return false;
      if (state.q && String(item.title).toLowerCase().indexOf(state.q) < 0) return false;
      return true;
    });
    if (!list.length) {
      host.innerHTML = '<div class="jc-empty">مفيش أعمال مطابقة للفلتر ده.</div>';
      return;
    }
    host.innerHTML = '<p class="note" style="margin:0 0 8px">' + num(list.length) + ' عمل</p>' + list.map(function (item) {
      var info = JCHistory.info(item);
      var bits = [];
      if (info.year) bits.push(info.year);
      if (info.genres && info.genres.length) bits.push(info.genres[0]);
      bits.push(item.media_type === 'tv' ? 'مسلسل' : 'فيلم');
      if (item.updatedAt) bits.push(dateLabel(item.updatedAt));
      return '<a class="h-row" href="' + esc(watchHref(item)) + '">'
        + poster(item)
        + '<span class="h-body"><strong>' + esc(item.title) + '</strong><small>' + esc(bits.join(' · ')) + '</small></span>'
        + '<span class="h-flag' + (item.watched ? '' : ' plan') + '">' + (item.watched ? 'شاهدته' : 'لسه') + '</span>'
        + '</a>';
    }).join('');
  }

  /* ---------- badges ---------- */

  function renderBadges() {
    var earned = state.badges.filter(function (b) { return b.earned; }).length;
    $('jc-badge-count').innerHTML = '<b>' + num(earned) + '</b> من ' + num(state.badges.length);
    $('jc-badges-grid').innerHTML = state.badges.map(function (b) {
      return '<div class="badge' + (b.earned ? ' on' : '') + '">'
        + '<span class="ic">' + b.icon + '</span>'
        + '<strong>' + esc(b.label) + '</strong>'
        + '<small>' + esc(b.desc) + '</small>'
        + '<div class="prog"><i style="width:' + b.pct + '%"></i></div>'
        + '<span class="cnt">' + (b.earned ? 'اتفتحت ✓' : num(Math.min(b.have, b.need)) + ' من ' + num(b.need)) + '</span>'
        + '</div>';
    }).join('');
  }

  /* ---------- roulette ---------- */

  /* The wheel's default is the site's own catalogue, not his shelf: a fresh
     random set of titles from TMDB, so it can land on something he has never
     saved. A list of his stays available, second. */
  function fetchCatalogue() {
    function page(kind, n) {
      return fetch('https://api.themoviedb.org/3/' + kind + '/popular?api_key=' + TMDB_KEY +
        '&language=ar-SA&page=' + n)
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (d) { return (d && d.results) || []; })
        .catch(function () { return []; });
    }
    function round() {
      var a = 1 + Math.floor(Math.random() * 12);
      var b = 1 + Math.floor(Math.random() * 12);
      return Promise.all([page('movie', a), page('tv', b)]).then(function (lists) {
        return lists[0].map(function (i) { i.media_type = 'movie'; return i; })
          .concat(lists[1].map(function (i) { i.media_type = 'tv'; return i; }));
      });
    }
    /* Arabic or Latin titles only: a Japanese or Thai title shows up as empty
       boxes on a phone with no font for it, and reads as broken. */
    function readable(title) {
      return /^[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFFA-Za-z0-9\s\-:'\u2019.,!?()&+%\/\u00b7]+$/.test(String(title || '').trim());
    }
    return round().then(function (first) {
      var pool = first.filter(function (i) { return i && i.id && (i.title || i.name); });
      var usable = pool.filter(function (i) { return readable(i.title || i.name); });
      if (usable.length >= 8) return usable;
      return round().then(function (second) {
        var more = second.filter(function (i) { return i && i.id && (i.title || i.name) && readable(i.title || i.name); });
        return usable.concat(more);
      });
    }).then(function (pool) {
      for (var k = pool.length - 1; k > 0; k -= 1) {
        var r = Math.floor(Math.random() * (k + 1));
        var t = pool[k]; pool[k] = pool[r]; pool[r] = t;
      }
      return pool.slice(0, 10).map(function (i) {
        return {
          id: i.id,
          media_type: i.media_type,
          title: String(i.title || i.name || 'عمل'),
          poster: i.poster_path || ''
        };
      });
    });
  }

  function wheelSources() {
    var list = [{ id: 'catalog', label: 'عشوائي من مكتبة الموقع (مفاجئني)' }];
    if (doc && Array.isArray(doc.lists)) {
      doc.lists.forEach(function (l) {
        var n = (l.items || []).length;
        if (n) list.push({ id: 'list:' + l.id, label: 'قايمة: ' + l.name + ' (' + n + ')' });
      });
    }
    return list;
  }

  function fillSources() {
    var select = $('jc-wheel-source');
    select.innerHTML = wheelSources().map(function (s) {
      return '<option value="' + esc(s.id) + '">' + esc(s.label) + '</option>';
    }).join('');
    select.value = 'catalog';
    buildSlices();
  }

  function listPool(id) {
    if (!doc || !Array.isArray(doc.lists)) return [];
    var list = doc.lists.filter(function (l) { return 'list:' + l.id === id; })[0];
    if (!list) return [];
    return (list.items || []).map(function (i) {
      return { id: i.id, media_type: i.media_type || 'movie', title: i.title || 'عمل', poster: i.poster_path || '' };
    });
  }

  function buildSlices() {
    var id = $('jc-wheel-source').value || 'catalog';
    wheel.rotation = 0;
    wheel.target = -1;
    $('jc-wheel-result').innerHTML = '';
    if (id === 'catalog') {
      wheel.loading = true;
      wheel.slices = [];
      drawWheel();
      return fetchCatalogue().then(function (slices) {
        wheel.loading = false;
        wheel.slices = slices;
        drawWheel();
        if (!slices.length) say('مكتبة الموقع مش راجعة دلوقتي. جرّب تاني.', 'bad');
        return slices;
      });
    }
    var pool = listPool(id);
    for (var i = pool.length - 1; i > 0; i -= 1) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = pool[i]; pool[i] = pool[j]; pool[j] = t;
    }
    wheel.slices = pool.slice(0, 12);
    drawWheel();
    return Promise.resolve(wheel.slices);
  }

  function drawWheel() {
    var canvas = $('jc-wheel');
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext('2d');
    var size = canvas.width;
    var cx = size / 2, cy = size / 2, r = size / 2 - 12;
    ctx.clearRect(0, 0, size, size);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(wheel.rotation);
    var slices = wheel.slices;
    if (!slices.length) {
      ctx.restore();
      ctx.save();
      ctx.fillStyle = 'rgba(255,255,255,.06)';
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#93a0b5';
      ctx.font = '900 30px system-ui,Tahoma,sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(wheel.loading ? 'بنجهز اختيارات…' : 'مفيش أعمال', 0, 0);
      ctx.restore();
      return;
    }
    var step = (Math.PI * 2) / slices.length;
    slices.forEach(function (slice, index) {
      var start = index * step - Math.PI / 2 - step / 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, r, start, start + step);
      ctx.closePath();
      ctx.fillStyle = WHEEL_COLORS[index % WHEEL_COLORS.length];
      ctx.fill();
      ctx.strokeStyle = 'rgba(251,191,36,.35)';
      ctx.lineWidth = 2;
      ctx.stroke();
      var mid = start + step / 2;
      var upside = Math.cos(mid) < 0;
      ctx.save();
      ctx.rotate(upside ? mid + Math.PI : mid);
      ctx.textAlign = upside ? 'left' : 'right';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fdf6e3';
      ctx.font = '900 24px system-ui,Tahoma,sans-serif';
      var label = String(slice.title || '');
      if (label.length > 16) label = label.slice(0, 15) + '…';
      ctx.fillText(label, upside ? -(r - 26) : r - 26, 0);
      ctx.restore();
    });
    ctx.restore();
    ctx.beginPath();
    ctx.arc(cx, cy, 40, 0, Math.PI * 2);
    ctx.fillStyle = '#0b0d14';
    ctx.fill();
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = '#fbbf24';
    ctx.font = '900 30px system-ui,Tahoma,sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🎬', cx, cy + 2);
  }

  function spin() {
    if (wheel.spinning || wheel.loading) return;
    if (wheel.slices.length < 2) {
      say('محتاج عملين على الأقل في المصدر ده عشان العجلة تلف.', 'bad');
      return;
    }
    wheel.spinning = true;
    wheel.target = Math.floor(Math.random() * wheel.slices.length);
    var step = (Math.PI * 2) / wheel.slices.length;
    var turns = 5 + Math.floor(Math.random() * 3);
    var from = wheel.rotation % (Math.PI * 2);
    var to = turns * Math.PI * 2 - wheel.target * step;
    var started = 0;
    var duration = 3800;
    function frame(now) {
      if (!started) started = now;
      var t = Math.min(1, (now - started) / duration);
      var eased = 1 - Math.pow(1 - t, 3);
      wheel.rotation = from + (to - from) * eased;
      drawWheel();
      if (t < 1) requestAnimationFrame(frame);
      else {
        wheel.spinning = false;
        showWinner(wheel.slices[wheel.target]);
      }
    }
    requestAnimationFrame(frame);
  }

  function showWinner(item) {
    if (!item) return;
    $('jc-wheel-result').innerHTML = '<div class="win">'
      + poster(item)
      + '<span class="w-body"><strong>' + esc(item.title) + '</strong>'
      + '<small>العجلة اختارت العمل ده</small>'
      + '<a href="' + esc(watchHref(item)) + '">مشاهدة</a>'
      + '<button class="jc-btn ghost" id="jc-wheel-again" type="button" style="margin-top:8px">🎲 جرّب تاني</button></span></div>';
    var again = $('jc-wheel-again');
    if (again) again.onclick = function () { buildSlices().then(function (s) { if (s.length > 1) spin(); }); };
    say('العجلة وقفت على: ' + item.title, 'good');
  }

  /* ---------- monthly report ---------- */

  var monthCursor = new Date();

  function ymOf(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); }

  function renderReport() {
    var ym = ymOf(monthCursor);
    var s = JCHistory.monthStats(state.items, ym);
    $('jc-month-label').textContent = JCHistory.monthLabel(ym);
    var host = $('jc-report-card');
    if (!s.total) {
      host.innerHTML = '<div class="jc-empty">مفيش مشاهدة في ' + esc(JCHistory.monthLabel(ym)) + '. جرّب شهر تاني.</div>';
      $('jc-report-image').disabled = true;
      $('jc-report-link').disabled = true;
      return;
    }
    $('jc-report-image').disabled = false;
    $('jc-report-link').disabled = false;
    var top = s.items.slice().sort(function (a, b) { return (b.updatedAt || 0) - (a.updatedAt || 0); })[0];
    host.innerHTML = '<div class="report-card">'
      + '<div class="rc-top"><span>JustCinema</span><span>تقرير شهري</span></div>'
      + '<h2>' + esc(JCHistory.monthLabel(ym)) + '</h2>'
      + '<div class="rc-big">' + num(s.total) + '<small>عمل اتفرجت عليه</small></div>'
      + '<div class="rc-grid">'
      + '  <div><b>' + num(s.hours) + '</b><small>ساعة</small></div>'
      + '  <div><b>' + num(s.movies) + '</b><small>فيلم</small></div>'
      + '  <div><b>' + num(s.series) + '</b><small>مسلسل</small></div>'
      + '</div>'
      + '<div class="rc-line"><span>النوع الأول</span><span>' + esc(s.genres.length ? s.genres[0][0] : '—') + '</span></div>'
      + '<div class="rc-line"><span>أكتر يوم</span><span>' + esc(s.bestDay ? dateLabel(s.bestDay[0] + 'T12:00:00') : '—') + '</span></div>'
      + '<div class="rc-line"><span>أطول سلسلة</span><span>' + num(s.streak) + ' يوم</span></div>'
      + '<div class="rc-line"><span>آخر عمل</span><span>' + esc(top ? top.title : '—') + '</span></div>'
      + '</div>';
  }

  function reportPayload() {
    var ym = ymOf(monthCursor);
    var s = JCHistory.monthStats(state.items, ym);
    if (!s.total) return null;
    var top = s.items.slice().sort(function (a, b) { return (b.updatedAt || 0) - (a.updatedAt || 0); })[0];
    return {
      v: 1,
      p: ym,
      n: s.total,
      h: s.hours,
      mv: s.movies,
      tv: s.series,
      g: s.genres.length ? s.genres[0][0] : '',
      t: top ? top.title : '',
      s: s.streak,
      d: s.bestDay ? s.bestDay[0] : ''
    };
  }

  function b64url(text) {
    return btoa(unescape(encodeURIComponent(text))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function reportLink() {
    var payload = reportPayload();
    if (!payload) return '';
    return location.origin + location.pathname.replace(/[^/]*$/, '') + 'monthly.html#d=' + b64url(JSON.stringify(payload));
  }

  function drawReportImage(payload) {
    var canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1350;
    var ctx = canvas.getContext('2d');
    ctx.direction = 'rtl';

    var bg = ctx.createLinearGradient(0, 0, 0, canvas.height);
    bg.addColorStop(0, '#1a1408');
    bg.addColorStop(0.55, '#0d1018');
    bg.addColorStop(1, '#07080d');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = 'rgba(251,191,36,.55)';
    ctx.lineWidth = 6;
    ctx.strokeRect(34, 34, canvas.width - 68, canvas.height - 68);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#93a0b5';
    ctx.font = '800 34px system-ui,Tahoma,sans-serif';
    ctx.fillText('JustCinema · تقرير شهري', canvas.width / 2, 130);

    ctx.fillStyle = '#fbbf24';
    ctx.font = '900 66px system-ui,Tahoma,sans-serif';
    ctx.fillText(JCHistory.monthLabel(payload.p), canvas.width / 2, 236);

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 200px system-ui,Tahoma,sans-serif';
    ctx.fillText(num(payload.n), canvas.width / 2, 470);
    ctx.fillStyle = '#93a0b5';
    ctx.font = '800 40px system-ui,Tahoma,sans-serif';
    ctx.fillText('عمل اتفرجت عليه', canvas.width / 2, 528);

    var boxes = [
      [num(payload.h), 'ساعة'],
      [num(payload.mv), 'فيلم'],
      [num(payload.tv), 'مسلسل']
    ];
    var boxW = 280, gap = 30;
    var startX = (canvas.width - (boxW * 3 + gap * 2)) / 2;
    boxes.forEach(function (box, i) {
      var x = startX + i * (boxW + gap);
      ctx.fillStyle = 'rgba(255,255,255,.06)';
      ctx.strokeStyle = 'rgba(251,191,36,.3)';
      ctx.lineWidth = 2;
      roundRect(ctx, x, 600, boxW, 190, 26);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 72px system-ui,Tahoma,sans-serif';
      ctx.fillText(box[0], x + boxW / 2, 700);
      ctx.fillStyle = '#93a0b5';
      ctx.font = '800 32px system-ui,Tahoma,sans-serif';
      ctx.fillText(box[1], x + boxW / 2, 750);
    });

    var lines = [
      ['النوع الأول', payload.g || '—'],
      ['أطول سلسلة', num(payload.s) + ' يوم'],
      ['آخر عمل', payload.t || '—']
    ];
    ctx.textAlign = 'right';
    var y = 900;
    lines.forEach(function (line) {
      ctx.fillStyle = '#93a0b5';
      ctx.font = '800 38px system-ui,Tahoma,sans-serif';
      ctx.fillText(line[0], canvas.width - 90, y);
      ctx.fillStyle = '#fbbf24';
      ctx.font = '900 42px system-ui,Tahoma,sans-serif';
      ctx.fillText(String(line[1]).slice(0, 22), canvas.width / 2 + 60, y);
      y += 90;
    });

    ctx.textAlign = 'center';
    ctx.fillStyle = '#93a0b5';
    ctx.font = '800 30px system-ui,Tahoma,sans-serif';
    ctx.fillText('justcienmajc.vercel.app', canvas.width / 2, canvas.height - 80);
    return canvas;
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function downloadReport() {
    var payload = reportPayload();
    if (!payload) return;
    var canvas = drawReportImage(payload);
    canvas.toBlob(function (blob) {
      if (!blob) { say('الصورة مش اتولدت، جرّب تاني.', 'bad'); return; }
      var name = 'justcinema-' + payload.p + '.png';
      var file = new File([blob], name, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file], title: 'تقريري على JustCinema' }).catch(function () { saveBlob(blob, name); });
      } else {
        saveBlob(blob, name);
      }
    }, 'image/png');
  }

  function saveBlob(blob, name) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 1500);
    say('التقرير اتنزّل كصورة.', 'good');
  }

  function copyLink() {
    var link = reportLink();
    if (!link) return;
    function fallback() {
      window.prompt('انسخ لينك التقرير:', link);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(link).then(function () {
        say('لينك التقرير اتنسخ. أي حد يفتحه يشوف التقرير.', 'good');
      }).catch(fallback);
    } else fallback();
  }

  /* ---------- boot ---------- */

  function boot() {
    var gate = $('jc-vip-gate');
    var app = $('jc-stats-app');
    var checking = $('jc-stats-checking');
    window.JCVipSpace.isVip().then(function (vip) {
      if (checking) checking.hidden = true;
      if (!vip) {
        if (gate) gate.hidden = false;
        if (app) app.hidden = true;
        return;
      }
      if (gate) gate.hidden = true;
      if (app) app.hidden = false;
      return Promise.all([
        window.JCHistory.load(),
        window.JCVipSpace.load().catch(function () { return { doc: null }; })
      ]).then(function (res) {
        state.items = res[0].items || [];
        state.source = res[0].source || '';
        doc = (res[1] && res[1].doc) || null;
        state.stats = window.JCHistory.stats(state.items);
        state.badges = window.JCHistory.badges(state.items, state.stats);
        renderStats();
        renderHistory();
        renderBadges();
        fillSources();
        renderReport();

        Array.prototype.forEach.call(document.querySelectorAll('[data-tab]'), function (btn) {
          btn.onclick = function () { switchTab(btn.getAttribute('data-tab')); };
        });
        Array.prototype.forEach.call(document.querySelectorAll('#jc-type-filter button'), function (btn) {
          btn.onclick = function () {
            state.type = btn.getAttribute('data-type');
            Array.prototype.forEach.call(document.querySelectorAll('#jc-type-filter button'), function (b) {
              b.setAttribute('aria-pressed', String(b === btn));
            });
            renderHistory();
          };
        });
        Array.prototype.forEach.call(document.querySelectorAll('#jc-flag-filter button'), function (btn) {
          btn.onclick = function () {
            state.flag = btn.getAttribute('data-flag');
            Array.prototype.forEach.call(document.querySelectorAll('#jc-flag-filter button'), function (b) {
              b.setAttribute('aria-pressed', String(b === btn));
            });
            renderHistory();
          };
        });
        var search = $('jc-h-search');
        var timer = null;
        search.addEventListener('input', function () {
          clearTimeout(timer);
          timer = setTimeout(function () {
            state.q = String(search.value || '').trim().toLowerCase();
            renderHistory();
          }, 180);
        });
        $('jc-wheel-source').onchange = buildSlices;
        $('jc-spin').onclick = spin;
        $('jc-reshuffle').onclick = function () {
          if (wheel.spinning || wheel.loading) return;
          buildSlices().then(function (slices) { if (slices.length > 1) spin(); });
        };
        $('jc-open-report').onclick = function () { switchTab('report'); renderReport(); };
        $('jc-close-report').onclick = function () { switchTab('stats'); };
        $('jc-month-prev').onclick = function () {
          monthCursor = new Date(monthCursor.getFullYear(), monthCursor.getMonth() - 1, 1);
          renderReport();
        };
        $('jc-month-next').onclick = function () {
          monthCursor = new Date(monthCursor.getFullYear(), monthCursor.getMonth() + 1, 1);
          renderReport();
        };
        $('jc-report-image').onclick = downloadReport;
        $('jc-report-link').onclick = copyLink;
      });
    }).catch(function () {
      if (checking) checking.hidden = true;
      if (gate) gate.hidden = false;
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
