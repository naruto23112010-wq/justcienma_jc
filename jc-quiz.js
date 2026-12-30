/* JustCinema weekly quiz page.
 *
 * One question a day for the whole site, answered once per account. The points
 * for a correct answer and the three weekly awards come from jc_quiz_settings,
 * which the owner edits in the admin panel, so nothing here hard-codes a number.
 *
 * The correct answer never reaches the browser before the account answers: the
 * question comes from jc_quiz_today without it, and jc_quiz_answer decides.
 * The board is public, the question is public, answering needs a sign-in.
 */
(function () {
  'use strict';

  var SUPABASE_URL = 'https://mgdsdwtqidkfpugjigrg.supabase.co';
  var SUPABASE_ANON_KEY = 'sb_publishable_sP2q331LHd8CnrcFUetGLw_UTJ6imK0';
  var AUTH_KEY = 'sb-mgdsdwtqidkfpugjigrg-auth-token';
  var POSTER_BASE = 'https://image.tmdb.org/t/p/w342';

  var state = { signedIn: false, busy: false, data: null, tick: null };

  function client() {
    if (window.__jcQuizClient) return window.__jcQuizClient;
    window.__jcQuizClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    return window.__jcQuizClient;
  }

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  var AR_DIGITS = ['\u0660', '\u0661', '\u0662', '\u0663', '\u0664', '\u0665', '\u0666', '\u0667', '\u0668', '\u0669'];

  function arDigits(value) {
    return String(value == null ? '' : value).replace(/[0-9]/g, function (d) { return AR_DIGITS[Number(d)]; });
  }

  function arNum(value) {
    try { return Number(value || 0).toLocaleString('ar-EG'); } catch (error) { return String(value || 0); }
  }

  function asDate(value) {
    if (!value) return null;
    var date = new Date(String(value).length === 10 ? value + 'T12:00:00' : value);
    return isNaN(date.getTime()) ? null : date;
  }

  function arDay(value) {
    var date = asDate(value);
    if (!date) return '';
    try { return date.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' }); } catch (error) { return ''; }
  }

  function arFullDay(value) {
    var date = asDate(value);
    if (!date) return '';
    try { return date.toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' }); } catch (error) { return ''; }
  }

  function storedSession() {
    try {
      var raw = localStorage.getItem(AUTH_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      var session = parsed && (parsed.currentSession || parsed);
      return session && session.access_token ? session : null;
    } catch (error) { return null; }
  }

  // ------------------------------------------------------------------ render
  function renderPrizes(settings) {
    var box = document.getElementById('q-prizes');
    var pts = document.getElementById('q-points');
    if (pts) pts.textContent = arNum(settings.points_correct) + (Number(settings.points_correct) === 1 ? ' نقطة' : ' نقطة');
    if (!box) return;
    var rows = [
      [1, settings.award_1, 'الأول'],
      [2, settings.award_2, 'التاني'],
      [3, settings.award_3, 'التالت']
    ];
    box.innerHTML = rows.map(function (row) {
      return '<div class="prize"><span class="medal m' + row[0] + '">' + arNum(row[0]) + '</span>'
        + '<b>' + arNum(row[1]) + '</b><small>' + esc(row[2]) + ' — نقط</small></div>';
    }).join('');
  }

  function optionMark(index) {
    return ['أ', 'ب', 'ج', 'د'][index] || String(index + 1);
  }

  function renderQuestion() {
    var body = document.getElementById('q-body');
    var dateChip = document.getElementById('q-date');
    var data = state.data;
    if (!body) return;

    if (!data || !data.question) {
      if (dateChip) dateChip.textContent = arFullDay(data && data.today);
      body.innerHTML = '<div class="empty">سؤال النهاردة لسه مش جاهز. جرّب تحديث الصفحة بعد شوية.</div>';
      return;
    }

    var question = data.question;
    var answered = !!data.answered;
    var correctIndex = answered ? Number(data.correct_index) : -1;
    var myChoice = answered ? Number(data.my_choice) : -1;
    var options = Array.isArray(question.options) ? question.options : [];

    if (dateChip) dateChip.textContent = arFullDay(data.today);

    var html = '';
    if (question.poster) {
      html += '<img class="q-poster" src="' + esc(POSTER_BASE + question.poster) + '" alt="بوستر العمل" loading="lazy" />';
    }
    html += '<p class="q-prompt">' + esc(question.prompt) + '</p>';
    html += '<div class="opts" id="q-opts">';
    options.forEach(function (option, index) {
      var cls = 'opt';
      if (answered) {
        if (index === correctIndex) cls += ' correct';
        else if (index === myChoice) cls += ' wrong';
      }
      html += '<button type="button" class="' + cls + '" data-choice="' + index + '"' + (answered || state.busy ? ' disabled' : '') + '>'
        + '<span class="mark">' + optionMark(index) + '</span>'
        + '<span class="txt">' + esc(option) + '</span>'
        + '</button>';
    });
    html += '</div>';

    if (!state.signedIn) {
      html += '<div class="q-msg info">سجّل دخولك عشان تجاوب وتاخد نقط. <a href="my-profiles.html">تسجيل الدخول</a></div>';
    } else if (answered) {
      if (data.my_correct) {
        html += '<div class="q-msg ok">إجابة صح، خدت ' + arNum(data.my_points) + ' نقطة. استنى سؤال بكرة.</div>';
      } else {
        html += '<div class="q-msg bad">مش صح المرة دي. الإجابة الصح: «' + esc(options[correctIndex]) + '». سؤال جديد بكرة.</div>';
      }
    }

    if (data.next_question_at) {
      html += '<div class="count"><span>السؤال الجاي بعد</span><b id="q-count">—</b></div>';
    }

    body.innerHTML = html;

    Array.prototype.forEach.call(body.querySelectorAll('[data-choice]'), function (button) {
      button.addEventListener('click', function () {
        answer(Number(button.getAttribute('data-choice')));
      });
    });

    startCountdown(data.next_question_at);
  }

  function renderBoard() {
    var data = state.data || {};
    var box = document.getElementById('board');
    var weekChip = document.getElementById('board-week');
    var meLine = document.getElementById('board-me');
    if (!box) return;

    if (weekChip) weekChip.textContent = arDay(data.week_start) + ' — ' + arDay(data.week_end);

    var rows = Array.isArray(data.leaderboard) ? data.leaderboard : [];
    if (!rows.length) {
      box.innerHTML = '<div class="empty">مفيش حد سجّل نقط الأسبوع ده لسه. كن أول واحد.</div>';
    } else {
      box.innerHTML = rows.map(function (row) {
        var cls = 'brow';
        if (row.is_me) cls += ' me';
        if (Number(row.rank) === 1) cls += ' top1';
        else if (Number(row.rank) === 2) cls += ' top2';
        else if (Number(row.rank) === 3) cls += ' top3';
        var medal = Number(row.rank) <= 3 ? arNum(row.rank) : arNum(row.rank);
        return '<div class="' + cls + '">'
          + '<span class="pos' + (Number(row.rank) <= 3 ? ' medal m' + Number(row.rank) : '') + '">' + medal + '</span>'
          + '<span class="nm">' + esc(row.name) + (row.is_me ? ' <small style="color:#ffd166">(انت)</small>' : '') + '</span>'
          + '<span class="pts">' + arNum(row.points) + ' نقطة</span>'
          + '</div>';
      }).join('');
    }

    if (meLine) {
      if (!state.signedIn) {
        meLine.hidden = true;
      } else if (data.my_rank) {
        meLine.hidden = false;
        meLine.innerHTML = 'مكانك الأسبوع ده: <b style="color:#ffd166">' + arNum(data.my_rank) + '</b> بـ ' + arNum(data.my_week_points) + ' نقطة';
      } else {
        meLine.hidden = false;
        meLine.textContent = data.answered
          ? 'لسه ملكش نقط الأسبوع ده — جاوب صح بكرة وهتظهر في الترتيب.'
          : 'جاوب على سؤال النهاردة عشان تظهر في الترتيب.';
      }
    }
  }

  function renderLastWeek(board) {
    var card = document.getElementById('last-card');
    var box = document.getElementById('last-board');
    var chip = document.getElementById('last-week');
    if (!card || !box) return;
    if (!board || !board.length) { card.hidden = true; return; }
    card.hidden = false;
    if (chip && state.data) {
      var start = asDate(state.data.week_start);
      var end = asDate(state.data.week_end);
      if (start && end) {
        start.setDate(start.getDate() - 7);
        end.setDate(end.getDate() - 7);
        chip.textContent = arDay(start.toISOString().slice(0, 10)) + ' — ' + arDay(end.toISOString().slice(0, 10));
      }
    }
    var awards = state.data && state.data.settings ? [state.data.settings.award_1, state.data.settings.award_2, state.data.settings.award_3] : [];
    box.innerHTML = board.map(function (row) {
      var prize = awards[Number(row.rank) - 1];
      return '<div class="brow top' + Number(row.rank) + '">'
        + '<span class="pos medal m' + Number(row.rank) + '">' + arNum(row.rank) + '</span>'
        + '<span class="nm">' + esc(row.name) + '</span>'
        + '<span class="pts">+' + arNum(prize || 0) + '</span>'
        + '</div>';
    }).join('');
  }

  function startCountdown(iso) {
    var el = document.getElementById('q-count');
    if (!el) return;
    if (state.tick) { clearInterval(state.tick); state.tick = null; }
    var target = asDate(iso);
    if (!target) { el.textContent = '—'; return; }
    function paint() {
      var left = Math.max(0, target.getTime() - Date.now());
      var total = Math.floor(left / 1000);
      var hours = Math.floor(total / 3600);
      var minutes = Math.floor((total % 3600) / 60);
      var seconds = total % 60;
      var pad = function (n) { return arDigits((n < 10 ? '0' : '') + n); };
      el.textContent = arDigits(hours) + ':' + pad(minutes) + ':' + pad(seconds);
      if (left <= 0) {
        clearInterval(state.tick);
        state.tick = null;
        load();
      }
    }
    paint();
    state.tick = setInterval(paint, 1000);
  }

  function setBusy(busy) {
    state.busy = busy;
    Array.prototype.forEach.call(document.querySelectorAll('#q-body [data-choice]'), function (button) {
      if (busy) button.disabled = true;
    });
  }

  // ------------------------------------------------------------------- data
  async function load() {
    var supabase = client();
    try {
      var sessionResult = await supabase.auth.getSession();
      var session = (sessionResult && sessionResult.data && sessionResult.data.session) || storedSession();
      state.signedIn = !!(session && session.access_token);
    } catch (error) {
      state.signedIn = !!storedSession();
    }

    var response = await supabase.rpc('jc_quiz_today');
    if (response.error) {
      var body = document.getElementById('q-body');
      if (body) body.innerHTML = '<div class="empty">تعذر تحميل السؤال دلوقتي. جرّب تحديث الصفحة.</div>';
      return;
    }
    state.data = response.data || null;
    if (!state.data) return;

    renderPrizes(state.data.settings || { points_correct: 0, award_1: 0, award_2: 0, award_3: 0 });
    renderQuestion();
    renderBoard();

    var previous = null;
    if (state.data.week_start) {
      var start = asDate(state.data.week_start);
      if (start) {
        start.setDate(start.getDate() - 7);
        previous = start.toISOString().slice(0, 10);
      }
    }
    if (previous) {
      var last = await supabase.rpc('jc_quiz_leaderboard', { p_week: previous, p_limit: 3 });
      renderLastWeek(last.error ? [] : (last.data || []));
    }
  }

  async function answer(choice) {
    if (state.busy || !state.signedIn) return;
    setBusy(true);
    var supabase = client();
    var response = await supabase.rpc('jc_quiz_answer', { p_choice: choice });
    setBusy(false);
    if (response.error) {
      var body = document.getElementById('q-body');
      if (body) {
        var note = document.createElement('div');
        note.className = 'q-msg bad';
        note.textContent = 'تعذر تسجيل إجابتك. جرّب تاني.';
        body.appendChild(note);
      }
      return;
    }
    await load();
  }

  function boot() {
    var supabase = client();
    if (supabase && supabase.auth && typeof supabase.auth.onAuthStateChange === 'function') {
      supabase.auth.onAuthStateChange(function () { load(); });
    }
    load();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
