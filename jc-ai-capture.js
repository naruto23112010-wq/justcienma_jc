/* JustCinema assistant catalogue tap.
   Loaded in <head>, before the page starts asking TMDB for its home rows, so the
   assistant can read the very same responses the page already downloads.
   It never makes a request of its own: it only watches the ones the page makes
   and keeps the fields the assistant needs (title, year, rating, genres).
   Any failure here must stay invisible to the page: the original promise is
   always returned untouched. */
(function () {
  'use strict';
  try {
    var win = window;
    if (!win || win.__jcAiTapInstalled) return;
    win.__jcAiTapInstalled = true;
    var store = win.__jcAiCat = win.__jcAiCat || { items: {}, n: 0 };
    var originalFetch = win.fetch;
    if (typeof originalFetch !== 'function') return;

    var MAX_ITEMS = 900;

    function keep(key) {
      var keys = Object.keys(store.items);
      if (keys.length <= MAX_ITEMS) return;
      var drop = keys.length - MAX_ITEMS;
      for (var i = 0; i < drop; i += 1) delete store.items[keys[i]];
    }

    function ingest(url, data) {
      if (!data || typeof data !== 'object') return;
      var single = null;
      var m = String(url).match(/themoviedb\.org\/3\/(movie|tv)\/(\d+)/);
      if (m) single = { type: m[1], id: m[2] };
      var rows = [];
      if (Array.isArray(data.results)) rows = data.results;
      else if (data.id != null && (data.title || data.name)) rows = [data];
      for (var i = 0; i < rows.length; i += 1) {
        var raw = rows[i];
        if (!raw || raw.id == null) continue;
        var type = raw.media_type || (single ? single.type : '') || (raw.first_air_date || raw.name ? 'tv' : 'movie');
        if (type !== 'movie' && type !== 'tv') continue;
        var genres = [];
        if (Array.isArray(raw.genres)) {
          for (var g = 0; g < raw.genres.length; g += 1) {
            var entry = raw.genres[g];
            if (entry && entry.id != null) genres.push(Number(entry.id));
          }
        } else if (Array.isArray(raw.genre_ids)) {
          for (var j = 0; j < raw.genre_ids.length; j += 1) genres.push(Number(raw.genre_ids[j]));
        }
        var key = type + ':' + raw.id;
        store.items[key] = {
          key: key,
          type: type,
          id: String(raw.id),
          title: String(raw.title || raw.name || '').trim(),
          orig: String(raw.original_title || raw.original_name || '').trim(),
          year: String(raw.release_date || raw.first_air_date || '').slice(0, 4),
          rating: Number(raw.vote_average) || 0,
          votes: Number(raw.vote_count) || 0,
          lang: String(raw.original_language || ''),
          genres: genres,
          poster: raw.poster_path || ''
        };
      }
      store.n += 1;
      keep();
    }

    function watch(response, url) {
      try {
        if (!response || typeof response.clone !== 'function') return;
        var type = '';
        try { type = String((response.headers && response.headers.get('content-type')) || ''); } catch (e) { type = ''; }
        if (type && type.indexOf('json') < 0) return;
        response.clone().json().then(function (data) {
          try { ingest(url, data); } catch (e) {}
        }, function () {});
      } catch (e) {}
    }

    function wrappedFetch(input, init) {
      var promise = originalFetch.apply(this, arguments);
      try {
        var url = typeof input === 'string' ? input : (input && input.url) || '';
        if (url && url.indexOf('api.themoviedb.org/3/') > -1) {
          promise.then(function (response) { watch(response, url); }, function () {});
        }
      } catch (e) {}
      return promise;
    }
    wrappedFetch.__jcAiTap = true;
    win.fetch = wrappedFetch;
  } catch (e) {}
})();
