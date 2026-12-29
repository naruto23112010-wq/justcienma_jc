/* JustCinema — watch history, stats and badges data layer.
 *
 * One place that answers "what has this profile watched?" so the stats page,
 * the history list, the badges panel, the monthly report and the roulette all
 * read the same numbers.
 *
 * Two sources, merged:
 *   • the account: jc_profile_activity rows for the active profile (this is
 *     the copy that follows the profile to another device)
 *   • the device: adham_saved_<profile>, the list watch.html keeps locally
 *
 * Anything only one of them knows still counts, and the caller can say where
 * the numbers came from.
 */
(function () {
  'use strict';

  var TMDB_KEY = '6610f3cb9a6526be075db072322f7f9d';
  var META_KEY = 'jc_meta_v1';
  var META_TTL = 30 * 864e5;
  var ACTIVE_KEY = 'ac_active_profile_v1';
  var CACHE_MS = 60 * 1000;

  var clientRef = null;
  var cache = { at: 0, items: null, source: '' };
  var metaCache = null;

  function client() {
    if (clientRef) return clientRef;
    if (window.JCVip && typeof window.JCVip.client === 'function') clientRef = window.JCVip.client();
    if (!clientRef && window.__jcSupabaseClient) clientRef = window.__jcSupabaseClient;
    if (!clientRef && window.supabase && window.supabase.createClient) {
      var url = (window.JCVip && window.JCVip.url) || 'https://mgdsdwtqidkfpugjigrg.supabase.co';
      var key = (window.JCVip && window.JCVip.key) || 'sb_publishable_sP2q331LHd8CnrcFUetGLw_UTJ6imK0';
      clientRef = window.supabase.createClient(url, key);
    }
    return clientRef;
  }

  function readJson(key) {
    try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) { return null; }
  }

  function isKidsName(name) {
    var n = String(name || '').trim().toLowerCase();
    return n === 'kids' || n === 'اطفال' || n === 'الاطفال';
  }

  function activeProfile() {
    var active = readJson(ACTIVE_KEY);
    return active && active.id ? active : null;
  }

  function profileName() {
    if (window.JCVipSpace && typeof window.JCVipSpace.profileName === 'function') {
      return window.JCVipSpace.profileName();
    }
    var active = readJson(ACTIVE_KEY);
    if (active && active.name && !isKidsName(active.name)) return String(active.name);
    return 'Adham';
  }

  function keyOf(item) { return String(item.media_type || 'movie') + ':' + String(item.id); }

  /* ---------- the two sources ---------- */

  function deviceItems() {
    var raw = readJson('adham_saved_' + profileName());
    if (!Array.isArray(raw)) return [];
    return raw.filter(function (i) { return i && i.id != null; }).map(function (i) {
      return {
        id: i.id,
        media_type: i.media_type || 'movie',
        title: String(i.title || i.name || '').trim(),
        poster: i.poster_path || '',
        watched: Boolean(i.watched),
        favorite: Boolean(i.favorite),
        progress: Number(i.progressSeconds || 0),
        duration: Number(i.durationSeconds || 0),
        updatedAt: Number(i.updatedAt || 0),
        device: true
      };
    });
  }

  function cloudItems() {
    var supabase = client();
    var active = activeProfile();
    if (!supabase || !active) return Promise.resolve({ items: [], ok: false });
    return supabase.from('jc_profile_activity')
      .select('media_id,media_type,activity_type,media_snapshot,progress_seconds,duration_seconds,updated_at')
      .eq('profile_id', active.id)
      .order('updated_at', { ascending: false })
      .limit(500)
      .then(function (res) {
        if (res && res.error) return { items: [], ok: false };
        var rows = (res && res.data) || [];
        var map = {};
        rows.forEach(function (row) {
          var key = String(row.media_type) + ':' + String(row.media_id);
          var entry = map[key];
          if (!entry) {
            entry = map[key] = {
              id: row.media_id, media_type: row.media_type, title: '', poster: '',
              watched: false, favorite: false, progress: 0, duration: 0, updatedAt: 0, device: false
            };
          }
          var snap = row.media_snapshot || {};
          if (snap.title && !entry.title) entry.title = String(snap.title).trim();
          if (snap.poster_path && !entry.poster) entry.poster = snap.poster_path;
          var at = Date.parse(row.updated_at) || 0;
          if (row.activity_type === 'history') {
            if (snap.title) entry.title = String(snap.title).trim();
            if (snap.poster_path) entry.poster = snap.poster_path;
            entry.updatedAt = Math.max(entry.updatedAt, at);
          }
          if (row.activity_type === 'watched') entry.watched = true;
          if (row.activity_type === 'favorite') entry.favorite = true;
          if (row.activity_type === 'progress') {
            entry.progress = Math.max(entry.progress, Number(row.progress_seconds || 0));
            entry.duration = Math.max(entry.duration, Number(row.duration_seconds || 0));
          }
          entry.updatedAt = Math.max(entry.updatedAt, at);
        });
        return { items: Object.keys(map).map(function (k) { return map[k]; }), ok: true };
      })
      .catch(function () { return { items: [], ok: false }; });
  }

  function merge(cloud, device) {
    var byKey = {};
    (cloud || []).forEach(function (item) { byKey[keyOf(item)] = item; });
    (device || []).forEach(function (item) {
      var key = keyOf(item);
      var have = byKey[key];
      if (!have) { byKey[key] = item; return; }
      have.title = have.title || item.title;
      have.poster = have.poster || item.poster;
      have.watched = have.watched || item.watched;
      have.favorite = have.favorite || item.favorite;
      have.progress = Math.max(have.progress || 0, item.progress || 0);
      have.duration = Math.max(have.duration || 0, item.duration || 0);
      have.updatedAt = Math.max(have.updatedAt || 0, item.updatedAt || 0);
      have.device = true;
    });
    var items = Object.keys(byKey).map(function (k) { return byKey[k]; });
    items.forEach(function (i) { if (!i.title) i.title = 'عمل من غير اسم'; });
    items.sort(function (a, b) { return (b.updatedAt || 0) - (a.updatedAt || 0); });
    return items;
  }

  /* ---------- TMDB detail: genres, release year, runtime ---------- */

  function meta() {
    if (metaCache) return metaCache;
    var stored = readJson(META_KEY);
    metaCache = stored && typeof stored === 'object' ? stored : {};
    return metaCache;
  }

  function saveMeta() {
    try { localStorage.setItem(META_KEY, JSON.stringify(metaCache)); } catch (e) { /* full */ }
  }

  function fetchMeta(item) {
    var type = item.media_type === 'tv' ? 'tv' : 'movie';
    if (!/^\d+$/.test(String(item.id))) return Promise.resolve(null);
    return fetch('https://api.themoviedb.org/3/' + type + '/' + encodeURIComponent(item.id) +
      '?api_key=' + TMDB_KEY + '&language=ar-SA')
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (!d) return null;
        var runtime = type === 'movie'
          ? Number(d.runtime || 0)
          : Number((d.episode_run_time && d.episode_run_time[0]) || d.last_episode_to_air && d.last_episode_to_air.runtime || 45);
        return {
          at: Date.now(),
          year: String(d.release_date || d.first_air_date || '').slice(0, 4),
          genres: (d.genres || []).map(function (g) { return g.name; }).slice(0, 3),
          runtime: runtime || 0
        };
      })
      .catch(function () { return null; });
  }

  /* Fetch details for the newest titles first, six at a time, and remember
     them so the page does not hit TMDB again for a month. */
  function enrich(items) {
    var store = meta();
    var todo = items.slice(0, 120).filter(function (item) {
      var hit = store[keyOf(item)];
      return !hit || (Date.now() - Number(hit.at || 0)) > META_TTL;
    });
    if (!todo.length) return Promise.resolve(items);
    var index = 0;
    var touched = false;
    function worker() {
      if (index >= todo.length) return Promise.resolve();
      var item = todo[index++];
      return fetchMeta(item).then(function (info) {
        if (info) { store[keyOf(item)] = info; touched = true; }
        else store[keyOf(item)] = { at: Date.now(), year: '', genres: [], runtime: 0 };
        return worker();
      });
    }
    var lanes = [];
    for (var i = 0; i < 6; i += 1) lanes.push(worker());
    return Promise.all(lanes).then(function () {
      if (touched) saveMeta();
      return items;
    });
  }

  function infoFor(item) {
    return meta()[keyOf(item)] || { year: '', genres: [], runtime: 0 };
  }

  /* ---------- maths ---------- */

  function pad(n) { return String(n).padStart(2, '0'); }
  function dayKey(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }

  function longestStreak(days) {
    var sorted = days.slice().sort();
    var best = 0, run = 0, prev = null, bestEnd = '';
    sorted.forEach(function (day) {
      var d = new Date(day + 'T12:00:00');
      if (prev && Math.round((d - prev) / 864e5) === 1) run += 1;
      else run = 1;
      if (run > best) { best = run; bestEnd = day; }
      prev = d;
    });
    return { best: best, end: bestEnd };
  }

  function currentStreak(days) {
    var set = {};
    days.forEach(function (d) { set[d] = 1; });
    var cursor = new Date();
    if (!set[dayKey(cursor)]) {
      cursor = new Date(cursor.getTime() - 864e5);
      if (!set[dayKey(cursor)]) return 0;
    }
    var run = 0;
    while (set[dayKey(cursor)]) { run += 1; cursor = new Date(cursor.getTime() - 864e5); }
    return run;
  }

  function topList(map, n) {
    return Object.keys(map).map(function (k) { return [k, map[k]]; })
      .sort(function (a, b) { return b[1] - a[1]; }).slice(0, n || 5);
  }

  function computeStats(items) {
    var movies = 0, series = 0, watched = 0, favorites = 0, minutes = 0, night = 0;
    var genres = {}, years = {}, months = {}, days = {}, weekday = {};
    var oldest = 0, newest = 0;
    items.forEach(function (item) {
      var info = infoFor(item);
      if (item.media_type === 'tv') series += 1; else movies += 1;
      if (item.watched) watched += 1;
      if (item.favorite) favorites += 1;
      var mins = 0;
      if (item.progress > 60) mins = item.progress / 60;
      else if (info.runtime) mins = info.runtime;
      else if (item.duration > 60) mins = item.duration / 60;
      minutes += mins;
      (info.genres || []).slice(0, 2).forEach(function (g) { genres[g] = (genres[g] || 0) + 1; });
      if (info.year) years[info.year] = (years[info.year] || 0) + 1;
      var at = Number(item.updatedAt) || 0;
      if (at) {
        var d = new Date(at);
        if (!isNaN(d.getTime())) {
          days[dayKey(d)] = (days[dayKey(d)] || 0) + 1;
          months[d.getFullYear() + '-' + pad(d.getMonth() + 1)] = (months[d.getFullYear() + '-' + pad(d.getMonth() + 1)] || 0) + 1;
          weekday[d.getDay()] = (weekday[d.getDay()] || 0) + 1;
          if (d.getHours() < 5) night += 1;
        }
        if (!oldest || at < oldest) oldest = at;
        if (at > newest) newest = at;
      }
    });
    var dayKeys = Object.keys(days);
    var streak = longestStreak(dayKeys);
    var marathon = 0;
    dayKeys.forEach(function (d) { if (days[d] > marathon) marathon = days[d]; });
    var bestDay = topList(days, 1)[0] || null;
    return {
      total: items.length,
      movies: movies,
      series: series,
      watched: watched,
      favorites: favorites,
      minutes: Math.round(minutes),
      hours: Math.round(minutes / 60),
      genres: topList(genres, 5),
      years: topList(years, 4),
      months: months,
      days: days,
      weekday: topList(weekday, 1),
      night: night,
      streak: streak.best,
      streakEnd: streak.end,
      current: currentStreak(dayKeys),
      marathon: marathon,
      bestDay: bestDay,
      bestMonth: topList(months, 1)[0] || null,
      first: oldest,
      last: newest,
      distinctDays: dayKeys.length
    };
  }

  /* ---------- badges ---------- */

  var WEEKDAYS = ['الأحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة', 'السبت'];

  function badgeList(items, s) {
    var genreMax = s.genres.length ? s.genres[0] : null;
    var monthCount = Object.keys(s.months).length;
    var defs = [
      { id: 'first', icon: '🎬', label: 'أول عمل', desc: 'أول حاجة دخلت سجلك', have: s.total, need: 1 },
      { id: 'ten', icon: '🎞️', label: '١٠ أعمال', desc: 'عشرة أعمال في السجل', have: s.total, need: 10 },
      { id: 'twentyfive', icon: '🎟️', label: '٢٥ عمل', desc: 'خمسة وعشرين عمل', have: s.total, need: 25 },
      { id: 'fifty', icon: '🏅', label: '٥٠ عمل', desc: 'خمسين عمل في السجل', have: s.total, need: 50 },
      { id: 'hundred', icon: '🏆', label: '١٠٠ عمل', desc: 'مية عمل، ده إنجاز', have: s.total, need: 100 },
      { id: 'streak3', icon: '🔥', label: '٣ أيام ورا بعض', desc: 'تفرجت ٣ أيام متواصلة', have: s.streak, need: 3 },
      { id: 'streak7', icon: '⚡', label: 'أسبوع كامل', desc: '٧ أيام ورا بعض', have: s.streak, need: 7 },
      { id: 'streak30', icon: '👑', label: 'شهر ورا بعض', desc: '٣٠ يوم متواصل', have: s.streak, need: 30 },
      { id: 'movies10', icon: '🍿', label: '١٠ أفلام', desc: 'عشرة أفلام في السجل', have: s.movies, need: 10 },
      { id: 'series10', icon: '📺', label: '١٠ مسلسلات', desc: 'عشرة مسلسلات في السجل', have: s.series, need: 10 },
      { id: 'genre10', icon: '🎭', label: 'مخلص لنوع', desc: '١٠ أعمال من نوع واحد', have: genreMax ? genreMax[1] : 0, need: 10, note: genreMax ? genreMax[0] : '' },
      { id: 'marathon', icon: '🚀', label: 'ماراثون', desc: '٣ أعمال في يوم واحد', have: s.marathon, need: 3 },
      { id: 'night', icon: '🦉', label: 'بومة السينما', desc: '٥ مرات بعد نص الليل', have: s.night, need: 5 },
      { id: 'year', icon: '📅', label: 'سنة كاملة', desc: 'شهرت في ١٢ شهر', have: monthCount, need: 12 },
      { id: 'hours100', icon: '⏱️', label: '١٠٠ ساعة', desc: 'مية ساعة مشاهدة', have: s.hours, need: 100 },
      { id: 'save20', icon: '⭐', label: 'جامع أعمال', desc: '٢٠ عمل محفوظ', have: s.total, need: 20 }
    ];
    return defs.map(function (d) {
      var have = Math.max(0, Math.min(d.have || 0, d.need));
      return {
        id: d.id, icon: d.icon, label: d.label, desc: d.desc, note: d.note || '',
        earned: (d.have || 0) >= d.need,
        have: d.have || 0, need: d.need,
        pct: Math.round(Math.min(1, (d.have || 0) / d.need) * 100)
      };
    });
  }

  /* ---------- one month ---------- */

  function monthStats(items, ym) {
    var part = items.filter(function (item) {
      var d = new Date(Number(item.updatedAt) || 0);
      if (isNaN(d.getTime())) return false;
      return d.getFullYear() + '-' + pad(d.getMonth() + 1) === ym;
    });
    var s = computeStats(part);
    s.period = ym;
    s.items = part;
    return s;
  }

  function monthLabel(ym) {
    var parts = String(ym).split('-');
    var names = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    return names[Number(parts[1]) - 1] + ' ' + parts[0];
  }

  /* ---------- public ---------- */

  function load(force) {
    if (!force && cache.items && Date.now() - cache.at < CACHE_MS) {
      return Promise.resolve({ items: cache.items, source: cache.source });
    }
    return cloudItems().then(function (cloud) {
      var items = merge(cloud.items, deviceItems());
      cache = { at: Date.now(), items: items, source: cloud.ok ? 'cloud+device' : 'device' };
      return enrich(items).then(function () {
        return { items: items, source: cache.source };
      });
    });
  }

  window.JCHistory = {
    load: load,
    stats: computeStats,
    badges: badgeList,
    monthStats: monthStats,
    monthLabel: monthLabel,
    info: infoFor,
    profileName: profileName,
    activeProfile: activeProfile,
    weekdayName: function (n) { return WEEKDAYS[Number(n)] || ''; },
    dayKey: dayKey,
    keyOf: keyOf
  };
})();
