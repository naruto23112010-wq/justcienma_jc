/* JustCinema episode alerts.
 *
 * Series in this profile's list that aired a new episode lately, read from
 * TMDB's own air dates (the same source the site already uses). An episode
 * counts as new until the viewer opens it; the last check is cached for a few
 * hours so a busy home page does not hammer TMDB.
 */
(function () {
  'use strict';

  var API_KEY = '6610f3cb9a6526be075db072322f7f9d';
  var IMG = 'https://image.tmdb.org/t/p/w185';
  var MAX_TITLES = 10;
  var CACHE_TTL = 6 * 60 * 60 * 1000;
  var FRESH_DAYS = 21;

  function read(key, fallback) {
    try {
      var value = JSON.parse(localStorage.getItem(key) || 'null');
      return value == null ? fallback : value;
    } catch (error) {
      return fallback;
    }
  }

  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (error) { /* storage full */ }
  }

  function profileName() {
    var active = read('ac_active_profile_v1', null);
    if (active && String(active.name || '').trim()) return String(active.name).trim();
    return 'Adham';
  }

  function isKids() {
    var active = read('ac_active_profile_v1', null);
    return Boolean(active && (active.isKids || String(active.name || '').trim().toLowerCase() === 'kids'));
  }

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function daysSince(dateText) {
    var then = new Date(dateText + 'T00:00:00');
    if (isNaN(then.getTime())) return null;
    return Math.floor((Date.now() - then.getTime()) / 86400000);
  }

  function whenText(days) {
    if (days <= 0) return 'نزلت النهاردة';
    if (days === 1) return 'نزلت إمبارح';
    if (days === 2) return 'نزلت من يومين';
    return 'نزلت من ' + days + ' يوم';
  }

  function style() {
    if (document.getElementById('jc-alerts-style')) return;
    var element = document.createElement('style');
    element.id = 'jc-alerts-style';
    element.textContent = ''
      + '#jc-alerts-section{border-color:rgba(251,191,36,.35);background:linear-gradient(120deg,rgba(60,44,16,.55),rgba(10,15,30,.8))}'
      + '.jc-alert-card{flex:0 0 min(310px,82vw);display:grid;grid-template-columns:76px 1fr;gap:12px;align-items:center;'
      + 'padding:9px;border:1px solid rgba(251,191,36,.28);border-radius:15px;background:rgba(251,191,36,.07);scroll-snap-align:start}'
      + '.jc-alert-card img,.jc-alert-poster{width:76px;height:108px;object-fit:cover;border-radius:9px;background:#17172d}'
      + '.jc-alert-info{min-width:0}'
      + '.jc-alert-info strong{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:.88rem}'
      + '.jc-alert-info span{display:block;color:#e8d9b0;font-size:.72rem;margin:5px 0 10px;line-height:1.5}'
      + '.jc-alert-info a{display:inline-flex;padding:7px 11px;border-radius:8px;background:linear-gradient(120deg,#fbbf24,#f59e0b);'
      + 'color:#1a1205;font-size:.73rem;font-weight:950;text-decoration:none}';
    (document.head || document.documentElement).appendChild(element);
  }

  async function fetchShow(id) {
    var url = 'https://api.themoviedb.org/3/tv/' + encodeURIComponent(id) + '?api_key=' + API_KEY + '&language=ar-SA';
    var response = await fetch(url, { cache: 'no-store' });
    if (!response.ok) throw new Error('TMDB ' + response.status);
    return response.json();
  }

  async function check() {
    var section = document.getElementById('jc-alerts-section');
    var rail = document.getElementById('jc-alerts-rail');
    if (!section || !rail || isKids()) return;

    var name = profileName();
    var saved = read('adham_saved_' + name, []);
    var shows = (Array.isArray(saved) ? saved : [])
      .filter(function (item) { return item && item.id != null && (item.media_type === 'tv' || item.name); })
      .sort(function (a, b) { return (Number(b.updatedAt) || 0) - (Number(a.updatedAt) || 0); })
      .slice(0, MAX_TITLES);
    if (!shows.length) return;

    var cacheKey = 'jc_ep_cache_v1_' + name;
    var cache = read(cacheKey, null);
    var fresh = cache && cache.at && (Date.now() - cache.at) < CACHE_TTL && cache.rows;

    var rows = fresh ? cache.rows : {};
    if (!fresh) {
      await Promise.all(shows.map(async function (show) {
        try {
          var data = await fetchShow(show.id);
          var episode = data.last_episode_to_air || null;
          rows[String(show.id)] = {
            title: data.name || show.title || show.name || '',
            poster: data.poster_path || show.poster_path || '',
            air: episode && episode.air_date ? episode.air_date : '',
            season: episode ? episode.season_number : null,
            episode: episode ? episode.episode_number : null,
            episodeName: episode ? (episode.name || '') : ''
          };
        } catch (error) {
          rows[String(show.id)] = rows[String(show.id)] || null;
        }
      }));
      write(cacheKey, { at: Date.now(), rows: rows });
    }

    var seenKey = 'jc_ep_alerts_seen_v1_' + name;
    var seen = read(seenKey, {});
    var alerts = [];

    shows.forEach(function (show) {
      var row = rows[String(show.id)];
      if (!row || !row.air) return;
      var days = daysSince(row.air);
      if (days == null || days < 0 || days > FRESH_DAYS) return;
      var marker = row.season + '-' + row.episode;
      if (seen[String(show.id)] === marker) return;
      alerts.push({ show: show, row: row, days: days, marker: marker });
    });

    if (!alerts.length) return;

    style();
    rail.innerHTML = alerts.map(function (alert) {
      var poster = alert.row.poster
        ? '<img src="' + IMG + esc(alert.row.poster) + '" alt="" loading="lazy">'
        : '<div class="jc-alert-poster" aria-hidden="true"></div>';
      var label = 'موسم ' + alert.row.season + ' حلقة ' + alert.row.episode
        + (alert.row.episodeName ? ' • ' + alert.row.episodeName : '');
      var href = 'watch.html?type=tv&id=' + encodeURIComponent(alert.show.id)
        + '&season=' + encodeURIComponent(alert.row.season) + '&episode=' + encodeURIComponent(alert.row.episode);
      return '<article class="jc-alert-card" data-show="' + esc(alert.show.id) + '" data-marker="' + esc(alert.marker) + '">'
        + poster + '<div class="jc-alert-info"><strong>' + esc(alert.row.title || alert.show.title || '') + '</strong>'
        + '<span>' + esc(label + ' • ' + whenText(alert.days)) + '</span>'
        + '<a href="' + href + '">شوف الحلقة</a></div></article>';
    }).join('');
    section.hidden = false;

    rail.addEventListener('click', function (event) {
      var card = event.target.closest ? event.target.closest('.jc-alert-card') : null;
      if (!card) return;
      var current = read(seenKey, {});
      current[card.dataset.show] = card.dataset.marker;
      write(seenKey, current);
    }, true);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { check(); });
  else check();
})();
