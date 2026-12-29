/* JustCinema — safe, no-cost movie roulette powered by TMDB discover. */
(function () {
  'use strict';
  var API_KEY = '6610f3cb9a6526be075db072322f7f9d';
  var IMAGE = 'https://image.tmdb.org/t/p/w500';
  var MOODS = {
    action: { label: 'حماس وأكشن', genres: '28,12' },
    comedy: { label: 'ضحك وكوميديا', genres: '35' },
    mystery: { label: 'غموض وتشويق', genres: '9648,53,80' },
    horror: { label: 'رعب', genres: '27' },
    fantasy: { label: 'خيال ومغامرة', genres: '14,878,12' },
    drama: { label: 'دراما وقصة قوية', genres: '18' },
    animation: { label: 'أنيميشن', genres: '16,10751' },
    any: { label: 'فاجئني بأي نوع', genres: '' }
  };
  var lastPick = null;
  function $(id) { return document.getElementById(id); }
  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c];
    });
  }
  function activeName() {
    try { var p = JSON.parse(localStorage.getItem('ac_active_profile_v1') || 'null'); if (p && p.name) return p.name; } catch (e) {}
    return 'Adham';
  }
  function savedIds() {
    try {
      var rows = JSON.parse(localStorage.getItem('adham_saved_' + activeName()) || '[]');
      return new Set((Array.isArray(rows) ? rows : []).filter(function (x) { return x && (x.watched || x.isWatched); }).map(function (x) { return String(x.media_type || 'movie') + ':' + x.id; }));
    } catch (e) { return new Set(); }
  }
  function setStatus(message) { var node = $('roulette-status'); if (node) node.textContent = message; }
  function render(item) {
    if (!item) return;
    lastPick = item;
    var title = item.title || item.name || 'عمل سينمائي';
    var poster = item.poster_path ? IMAGE + item.poster_path : '';
    var year = String(item.release_date || item.first_air_date || '').slice(0, 4);
    var type = item.media_type === 'tv' ? 'tv' : 'movie';
    $('roulette-result').innerHTML = '<article class="roulette-card">'
      + '<div class="roulette-poster">' + (poster ? '<img src="' + esc(poster) + '" alt="' + esc(title) + '">' : '<span>🎬</span>') + '</div>'
      + '<div class="roulette-copy"><span class="roulette-kicker">اختيار JustCinema ليك</span><h2>' + esc(title) + '</h2>'
      + '<p>' + esc(item.overview || 'اكتشف تفاصيل العمل من صفحة المشاهدة.') + '</p>'
      + '<div class="roulette-meta">' + (year ? year + ' • ' : '') + '⭐ ' + Number(item.vote_average || 0).toFixed(1) + '</div>'
      + '<a class="roulette-watch" href="watch.html?type=' + type + '&id=' + encodeURIComponent(item.id) + '">افتح صفحة العمل ←</a></div></article>';
  }
  async function pick() {
    var button = $('roulette-spin');
    if (button) { button.disabled = true; button.textContent = 'بنختارلك...'; }
    setStatus('بنبحث عن اختيارات مناسبة لذوقك...');
    try {
      var mood = MOODS[$('roulette-mood').value] || MOODS.any;
      var page = 1 + Math.floor(Math.random() * 5);
      var params = new URLSearchParams({
        api_key: API_KEY, language: 'ar-SA', include_adult: 'false',
        sort_by: 'popularity.desc', page: String(page), 'vote_average.gte': '5.5',
        'vote_count.gte': '40'
      });
      if (mood.genres) params.set('with_genres', mood.genres);
      var response = await fetch('https://api.themoviedb.org/3/discover/movie?' + params.toString());
      if (!response.ok) throw new Error('tmdb_unavailable');
      var data = await response.json();
      var excluded = savedIds();
      var candidates = (data.results || []).filter(function (item) {
        return item && item.id && item.poster_path && !excluded.has('movie:' + item.id) && (!lastPick || String(lastPick.id) !== String(item.id));
      });
      if (!candidates.length) {
        params.set('page', '1');
        params.delete('vote_count.gte');
        var fallback = await fetch('https://api.themoviedb.org/3/discover/movie?' + params.toString());
        var alt = await fallback.json();
        candidates = (alt.results || []).filter(function (item) { return item && item.id && !excluded.has('movie:' + item.id); });
      }
      if (!candidates.length) throw new Error('no_results');
      var chosen = candidates[Math.floor(Math.random() * candidates.length)];
      chosen.media_type = 'movie';
      render(chosen);
      setStatus('اترشحلك فيلم من تصنيف: ' + mood.label + '. دوس جرّب تاني لو عايز اختيار مختلف.');
    } catch (error) {
      setStatus(error.message === 'no_results' ? 'ملقيناش اختيار مناسب دلوقتي. جرّب تصنيف تاني.' : 'مش قادر أوصل لمكتبة الترشيحات حاليًا. جرّب بعد شوية.');
    } finally {
      if (button) { button.disabled = false; button.textContent = '🎲 اختارلي فيلم'; }
    }
  }
  async function boot() {
    var button = $('roulette-spin');
    var select = $('roulette-mood');
    if (!button) return;
    button.disabled = true;
    try {
      var status = window.JCVip && window.JCVip.status ? await window.JCVip.status() : null;
      if (!status || !status.vip) {
        if (select) select.disabled = true;
        var gate = $('roulette-gate'); if (gate) gate.style.display = 'block';
        setStatus('الميزة دي متاحة لأعضاء VIP بس.');
        return;
      }
      button.disabled = false;
      button.addEventListener('click', pick);
      setStatus('اختار مزاجك واضغط الزر عشان نبدأ.');
    } catch (error) {
      var locked = $('roulette-gate'); if (locked) locked.style.display = 'block';
      setStatus('مش قادر أتحقق من عضوية VIP دلوقتي. جرّب بعد شوية.');
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
