/* JustCinema resume rail.
 *
 * "كمّل من حيث وقفت" on the home page: the last title this profile opened, the
 * server it was on, and, for titles the site hosts itself as mp4, the second
 * the viewer stopped at. Embeds play inside someone else's player, so for them
 * only the title and the server are known, and the card says exactly that.
 */
(function () {
  'use strict';

  var IMG = 'https://image.tmdb.org/t/p/w185';
  var TMDB = 'https://api.themoviedb.org/3';
  var TMDB_KEY = '6610f3cb9a6526be075db072322f7f9d';
  var POSTER_CACHE = 'jc_poster_v1';
  var MAX_CARDS = 6;
  var SERVER_LABELS = {
    cinezo: 'Cinezo', vidrift: 'VidRift', anyembed: 'AnyEmbed', vidnest: 'VidNest',
    vidnext: 'VidNext', vidora: 'Vidora', vidzee: 'VidZee', vidapi: 'VidAPI',
    vidfast: 'VidFast', autoembed: 'AutoEmbed', vidy: 'Vidy', vidrock: 'VidRock'
  };

  function read(key, fallback) {
    try {
      var value = JSON.parse(localStorage.getItem(key) || 'null');
      return value == null ? fallback : value;
    } catch (error) {
      return fallback;
    }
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

  function clock(seconds) {
    var total = Math.max(0, Math.floor(Number(seconds) || 0));
    var hours = Math.floor(total / 3600);
    var minutes = Math.floor((total % 3600) / 60);
    var rest = total % 60;
    return (hours ? hours + ':' : '') + (minutes < 10 && hours ? '0' : '') + minutes + ':' + (rest < 10 ? '0' : '') + rest;
  }

  function mediaKey(item) {
    return String(item.media_type || 'movie') + ':' + String(item.id);
  }

  function hrefFor(item, server, position) {
    var url;
    if (item.media_type === 'custom') {
      url = 'watch.html?custom=' + encodeURIComponent(item.id);
      if (position > 5) url += '&t=' + Math.floor(position);
    } else {
      url = 'watch.html?type=' + (item.media_type === 'tv' ? 'tv' : 'movie') + '&id=' + encodeURIComponent(item.id);
      if (item.season && item.episode) url += '&season=' + encodeURIComponent(item.season) + '&episode=' + encodeURIComponent(item.episode);
    }
    if (server) url += '&server=' + encodeURIComponent(server);
    return url;
  }

  /* A stored title can arrive with no poster path, with a bare path, or with a
     whole URL already in it - each of those used to end up as a blank box. The
     rail now always renders something: a real poster when the path is usable,
     and a titled tile when it is not. */
  function posterUrl(item) {
    var raw = String((item && (item.poster_path || item.poster || item.img || item.image)) || '').trim();
    if (!raw) {
      try {
        var cached = JSON.parse(localStorage.getItem(POSTER_CACHE) || '{}') || {};
        raw = String(cached[mediaKey(item)] || '').trim();
      } catch (error) { raw = ''; }
    }
    if (!raw) return '';
    if (/^https?:\/\//i.test(raw)) return raw;
    return IMG + (raw.charAt(0) === '/' ? raw : '/' + raw);
  }

  function initials(title) {
    var words = String(title || '').trim().split(/\s+/).filter(Boolean);
    if (!words.length) return '؟';
    if (words.length === 1) return words[0].slice(0, 2);
    return (words[0].charAt(0) + words[1].charAt(0));
  }

  function tile(title) {
    return '<div class="jc-resume-poster jc-resume-fb" aria-hidden="true"><span>' + esc(initials(title)) + '</span></div>';
  }

  /* A poster that cannot load leaves the same blank box as a missing path, so
     a broken image becomes the titled tile too. It is exposed on window because
     the markup carries it as an inline onerror: a cached failure fires before
     any listener attached after the render could hear it. */
  window.JC_RESUME_FB = function (image) {
    if (!image || !image.parentNode) return;
    var holder = document.createElement('div');
    holder.className = 'jc-resume-poster jc-resume-fb';
    holder.setAttribute('aria-hidden', 'true');
    holder.innerHTML = '<span>' + esc(initials(image.getAttribute('data-fb') || image.getAttribute('alt') || '')) + '</span>';
    image.parentNode.replaceChild(holder, image);
  };

  function card(item, server, position, progress) {
    var url = posterUrl(item);
    var poster = url
      ? '<img src="' + esc(url) + '" alt="" data-fb="' + esc(item.title || item.name || '') + '"'
        + ' onerror="if(window.JC_RESUME_FB)window.JC_RESUME_FB(this)">'
      : tile(item.title || item.name || '');
    var bits = [];
    if (server && SERVER_LABELS[server]) bits.push('آخر سيرفر: ' + SERVER_LABELS[server]);
    if (position > 5) bits.push('وقفت عند ' + clock(position));
    else if (item.media_type === 'tv' && item.season) bits.push('موسم ' + item.season + ' حلقة ' + item.episode);
    else if (!server) bits.push('آخر عمل فتحته');
    var bar = progress > 0
      ? '<span class="jc-resume-bar" aria-hidden="true"><i style="width:' + Math.min(100, Math.round(progress * 100)) + '%"></i></span>'
      : '';
    return '<article class="jc-resume-card">' + poster
      + '<div class="jc-resume-info"><strong>' + esc(item.title || item.name || ('عمل #' + item.id)) + '</strong>'
      + '<span>' + esc(bits.join(' • ')) + '</span>' + bar
      + '<a href="' + hrefFor(item, server, position) + '">' + (position > 5 ? 'كمّل من ' + clock(position) : 'افتح تاني') + '</a>'
      + '</div></article>';
  }

  function style() {
    if (document.getElementById('jc-resume-style')) return;
    var element = document.createElement('style');
    element.id = 'jc-resume-style';
    element.textContent = ''
      + '.jc-resume-bar{display:block;height:3px;border-radius:3px;background:rgba(255,255,255,.12);margin:0 0 10px;overflow:hidden}'
      + '.jc-resume-bar i{display:block;height:100%;border-radius:3px;background:linear-gradient(90deg,#8b5cf6,#67e8f9)}'
      + '.jc-resume-card.is-last{border-color:rgba(103,232,249,.4);background:rgba(103,232,249,.07)}'
      + '.jc-resume-fb{display:grid!important;place-items:center;text-align:center;padding:4px;'
      + 'background:linear-gradient(150deg,#312e5f,#17172d)!important;color:#c7d2fe;font-weight:950;'
      + 'font-size:.82rem;line-height:1.1;letter-spacing:.5px}'
      + '.jc-resume-fb span{display:block;max-width:100%;overflow:hidden}';
    (document.head || document.documentElement).appendChild(element);
  }

  function build() {
    var section = document.getElementById('jc-continue-section');
    var rail = document.getElementById('jc-continue-rail');
    if (!section || !rail || isKids()) return;

    var name = profileName();
    var saved = read('adham_saved_' + name, []);
    var positions = read('jc_positions_v1_' + name, {});
    var last = read('jc_last_watch_v1_' + name, null);

    var items = [];
    var seen = {};
    function push(item, server, position, progress, isLast) {
      if (!item || item.id == null) return;
      var key = mediaKey(item);
      if (seen[key]) return;
      seen[key] = true;
      items.push({ item: item, server: server, position: position, progress: progress, isLast: Boolean(isLast) });
    }

    if (last && last.id != null && last.at && Date.now() - last.at < 1000 * 60 * 60 * 24 * 60) {
      var lastItem = {
        id: last.id,
        media_type: last.type || 'movie',
        title: last.title || '',
        poster_path: last.poster || '',
        season: last.season || null,
        episode: last.episode || null
      };
      var lastPos = Number((positions[mediaKey(lastItem)] || {}).seconds || 0);
      push(lastItem, last.server, lastPos, Number(last.progress || 0), true);
    }

    (Array.isArray(saved) ? saved : [])
      .slice()
      .sort(function (a, b) { return (Number(b.updatedAt) || 0) - (Number(a.updatedAt) || 0); })
      .forEach(function (item) {
        if (items.length >= MAX_CARDS) return;
        if (!item || item.id == null) return;
        var stored = positions[mediaKey(item)] || {};
        var position = Number(stored.seconds || item.progressSeconds || 0);
        var progress = Number(item.durationSeconds) > 0
          ? Math.min(1, Number(item.progressSeconds || 0) / Number(item.durationSeconds))
          : 0;
        push(item, stored.server || item.server || '', position, progress, false);
      });

    if (!items.length) return;

    style();
    rail.innerHTML = items.map(function (entry) {
      var html = card(entry.item, entry.server, entry.position, entry.progress);
      return entry.isLast ? html.replace('jc-resume-card', 'jc-resume-card is-last') : html;
    }).join('');
    section.hidden = false;

    var cards = rail.querySelectorAll('.jc-resume-card');
    items.forEach(function (entry, index) {
      var element = cards[index];
      if (!element) return;
      var image = element.querySelector('img');
      if (image) {
        image.addEventListener('error', function () { window.JC_RESUME_FB(image); });
        if (image.complete && image.naturalWidth === 0) window.JC_RESUME_FB(image);
        return;
      }
      heal(entry.item, element);
    });

    // One more look a moment later: a poster served from cache can report its
    // failure before this code ran, and that must not leave a blank box.
    window.setTimeout(function () {
      rail.querySelectorAll('img').forEach(function (image) {
        if (image.complete && image.naturalWidth === 0) window.JC_RESUME_FB(image);
      });
    }, 1200);
  }

  /* Nothing in the stored history carries a poster for older titles, so the
     first time the rail shows one it asks TMDB for the poster and keeps it -
     in the card, in the saved list and in a small cache - so the blank box
     never comes back. */
  function remember(item, path) {
    try {
      var cache = JSON.parse(localStorage.getItem(POSTER_CACHE) || '{}') || {};
      cache[mediaKey(item)] = path;
      localStorage.setItem(POSTER_CACHE, JSON.stringify(cache));
    } catch (error) { /* private mode */ }
    try {
      var key = 'adham_saved_' + profileName();
      var list = JSON.parse(localStorage.getItem(key) || '[]');
      if (Array.isArray(list)) {
        var touched = false;
        list.forEach(function (row) {
          if (row && String(row.id) === String(item.id) && String(row.media_type || 'movie') === String(item.media_type || 'movie')) {
            if (!row.poster_path) { row.poster_path = path; touched = true; }
          }
        });
        if (touched) localStorage.setItem(key, JSON.stringify(list));
      }
    } catch (error) { /* private mode */ }
    try {
      var lastKey = 'jc_last_watch_v1_' + profileName();
      var last = JSON.parse(localStorage.getItem(lastKey) || 'null');
      if (last && String(last.id) === String(item.id) && !last.poster) {
        last.poster = path;
        localStorage.setItem(lastKey, JSON.stringify(last));
      }
    } catch (error) { /* private mode */ }
  }

  function heal(item, element) {
    if (!item || item.id == null || item.media_type === 'custom') return;
    if (!window.fetch) return;
    var kind = item.media_type === 'tv' ? 'tv' : 'movie';
    fetch(TMDB + '/' + kind + '/' + encodeURIComponent(item.id) + '?api_key=' + TMDB_KEY)
      .then(function (response) { return response.ok ? response.json() : null; })
      .then(function (data) {
        var path = data && data.poster_path;
        if (!path || !element.isConnected) return;
        remember(item, path);
        var slot = element.querySelector('.jc-resume-fb');
        if (!slot) return;
        var image = document.createElement('img');
        image.src = IMG + path;
        image.alt = '';
        image.setAttribute('data-fb', item.title || item.name || '');
        image.addEventListener('error', function () { window.JC_RESUME_FB(image); });
        slot.replaceWith(image);
      })
      .catch(function () { /* offline: the tile stays */ });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();
