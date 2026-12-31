/* JustCinema assistant brain.
   Pure, offline logic: no network calls, no keys, no paid service.
   The catalogue comes from what the page already has on screen and from the
   TMDB answers the page already downloaded (jc-ai-capture.js keeps those).
   assistant.js owns the panel; this file owns the answers. */
(function (global) {
  'use strict';

  /* ------------------------------------------------------------------ text */

  var DIACRITICS = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;
  var ARABIC_DIGITS = { '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4', '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9' };

  function norm(value) {
    var text = String(value == null ? '' : value).toLowerCase();
    text = text.replace(/[٠-٩]/g, function (d) { return ARABIC_DIGITS[d] || d; });
    return text
      .replace(DIACRITICS, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/ؤ/g, 'و')
      .replace(/ئ/g, 'ي')
      .replace(/[^\p{L}\p{N}\s]+/gu, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /* Letters people drop or double by accident. Used only as a last resort so a
     real word is never matched by a loose guess first. */
  function skeleton(value) {
    return norm(value).replace(/[اويىه]/g, '').replace(/(.)\1+/g, '$1');
  }

  function anyWord(text, words, sk) {
    for (var i = 0; i < words.length; i += 1) {
      var w = words[i];
      if (!w) continue;
      if (text.indexOf(w) > -1) return w;
      /* Loose matching only for long words: a short one would catch half the
         language («أفضل» inside «المفضلة», «كمان» inside «كام»). */
      if (sk && w.length >= 6) {
        var ws = skeleton(w);
        if (ws.length >= 5 && sk.indexOf(ws) > -1) return w;
      }
    }
    return '';
  }

  /* -------------------------------------------------------------- genres */

  var GENRE_NAMES = {
    28: 'أكشن', 12: 'مغامرة', 16: 'أنيميشن', 35: 'كوميدي', 80: 'جريمة', 99: 'وثائقي',
    18: 'دراما', 10751: 'عائلي', 14: 'فانتازيا', 36: 'تاريخي', 27: 'رعب', 9648: 'غموض',
    10749: 'رومانسي', 878: 'خيال علمي', 53: 'إثارة', 10752: 'حرب', 37: 'غربي',
    10759: 'أكشن ومغامرة', 10762: 'أطفال', 10763: 'أخبار', 10764: 'واقع',
    10765: 'خيال علمي', 10766: 'دراما', 10767: 'حوار', 10768: 'حرب وسياسة'
  };

  /* The words a person actually types, Egyptian first. Longer phrases sit before
     the word they contain so «خيال علمي» wins over «خيال». */
  var GENRE_WORDS = [
    { id: 878, words: ['خيال علمي', 'خيال علمى', 'ساينس فيكشن', 'فيلم فضاء', 'فضاء'] },
    { id: 10749, words: ['رومانسي', 'رومانسيه', 'رومانسية', 'غرامي', 'افلام حب', 'فيلم حب'] },
    { id: 16, words: ['انيميشن', 'انيميشن', 'كرتون', 'انيمي', 'انمي', 'رسوم متحركه'] },
    { id: 10751, words: ['عائلي', 'للعيله', 'للعائلة', 'افلام اطفال', 'فيلم اطفال'] },
    { id: 35, words: ['كوميدي', 'كوميديا', 'كوميدى', 'ضحك', 'مضحك', 'فكاهي', 'بتضحك', 'حاجه تضحك'] },
    { id: 28, words: ['اكشن', 'حركه', 'فيلم حركة', 'قتال', 'اكشنات'] },
    { id: 18, words: ['دراما', 'درامي', 'درامى'] },
    { id: 27, words: ['رعب', 'مرعب', 'مخيف', 'فيلم خوف'] },
    { id: 80, words: ['جريمه', 'جريمة', 'سرقات', 'مافيا'] },
    { id: 9648, words: ['غموض', 'تحقيق', 'الغاز'] },
    { id: 53, words: ['اثاره', 'اثارة', 'تشويق'] },
    { id: 12, words: ['مغامره', 'مغامرة', 'مغامرات'] },
    { id: 14, words: ['فانتازيا', 'سحر'] },
    { id: 10752, words: ['حرب', 'عسكري'] },
    { id: 99, words: ['وثائقي', 'وثائقى'] },
    { id: 36, words: ['تاريخي', 'تاريخى'] },
    { id: 37, words: ['غربي', 'ويسترن'] }
  ];

  /* --------------------------------------------------------- site answers */
  /* These are the answers the assistant already gave; the wording is kept so
     every question that worked before still gets the same reply. */

  var GUIDE = [
    {
      id: 'greet',
      words: ['مرحبا', 'السلام عليكم', 'اهلا', 'هاي', 'hello', 'hi', 'ازيك', 'ازيكم', 'صباح الخير', 'مساء الخير', 'ايه الاخبار', 'اخبارك', 'نورت', 'صباحو'],
      reply: 'أهلاً بيك! 🎬 نورت JustCinema. اسألني عن أي ميزة في الموقع، أو قولّي «اقترحلي حاجة» وأنا أرشحلك من مكتبة الموقع.'
    },
    {
      id: 'search',
      words: ['بحث', 'ابحث', 'ادور', 'دور', 'search', 'الاقي', 'ازاي اجيب', 'فين اكتب', 'شريط البحث', 'الشريط السفلي'],
      reply: '🔎 **البحث:** افتح زر البحث من الشريط السفلي، واكتب اسم الفيلم أو المسلسل أو الكرتون أو الأنمي. النتائج بتظهر أثناء الكتابة. جرّب كمان كتابة اسم العمل بالعربي أو الإنجليزي.'
    },
    {
      id: 'language',
      words: ['ترجم', 'ترجمه', 'لغة', 'لغه', 'انجليزي', 'english', 'عربي', 'subtitle', 'دبلجه'],
      reply: '🌐 **اللغة والترجمة:** زر AR / EN بيبدّل لغة واجهة الموقع. ترجمة الفيلم نفسها بتعتمد على السيرفر والمشغل؛ افتح إعدادات الترجمة داخل المشغل لو كانت متاحة.'
    },
    {
      id: 'profiles',
      words: ['بروفايل', 'بروفايلات', 'حساب', 'pin', 'بين', 'ملف شخصي', 'بروفايلاتي', 'الرقم السري'],
      reply: '👤 **البروفايلات:** افتح «بروفايلاتي» أو «مساحتي» لإدارة الملفات الشخصية وتغيير الصورة والاسم. لو البروفايل عليه PIN لازم تدخله عشان تفتحه.'
    },
    {
      id: 'favorites',
      words: ['مفضل', 'مفضله', 'حفظ', 'سجل', 'history', 'favorite', 'watchlist', 'قايمتي', 'قائمتي', 'اللي اتفرجت'],
      reply: '❤️ **المفضلة والحفظ:** استخدم أزرار الحفظ أو الإضافة للمفضلة من بطاقة العمل أو صفحة التفاصيل. سجل المشاهدة بيعرض الأعمال اللي بدأت تتفرج عليها، وبيكون مرتبط بالبروفايل النشط.'
    },
    {
      id: 'player',
      words: ['مشغل', 'سيرفر', 'سيرفرات', 'فيديو', 'مش شغال', 'لا يعمل', 'تحميل', 'بيفصل', 'واقف'],
      reply: '▶️ **المشغل والسيرفرات:** من صفحة العمل جرّب سيرفرًا آخر لو الحالي مش شغال. بعض السيرفرات خارجية، فممكن تختلف جودتها والترجمة والتحكم المتاح فيها. جرّب تحديث الصفحة والتأكد من اتصال الإنترنت.'
    },
    {
      id: 'sections',
      words: ['كرتون', 'انمي', 'أنمي', 'قنوات', 'مسلسل', 'مسلسلات', 'افلام', 'أفلام', 'قسم', 'اقسام', 'أقسام'],
      reply: '🍿 **الأقسام:** تقدر تتنقل بين الأفلام والمسلسلات والكرتون والأنمي والقنوات من قائمة الأقسام أو الشريط السفلي. افتح القسم وبعدها اختار العمل اللي عايز تشوفه.'
    },
    {
      id: 'fullscreen',
      words: ['تكبير', 'شاشة كاملة', 'ملء الشاشة', 'fullscreen', 'full screen'],
      reply: '⛶ **ملء الشاشة:** استخدم زر ملء الشاشة داخل المشغل. لو الزر مش ظاهر في سيرفر خارجي، جرّب زر التكبير الموجود في المشغل نفسه أو افتح الفيديو في وضع أفقي على الموبايل.'
    },
    {
      id: 'about',
      words: ['ذكاء اصطناعي', 'ai', 'فلوس', 'مجاني', 'ببلاش', 'بفلوس', 'اشتراك', 'بتحتاج نت'],
      reply: '✨ أنا النسخة المجانية المحلية من مساعد JustCinema. برد على الأسئلة الشائعة عن الموقع من غير API أو مفتاح مدفوع. مش بستخدم خدمة ذكاء اصطناعي سحابية، فإجابتي محددة بميزات الموقع ومكتبته.'
    }
  ];

  /* ------------------------------------------------------------ catalogue */

  var cachedCardsAt = 0;
  var cachedCards = [];

  function textOf(el, selector) {
    try {
      var node = el && el.querySelector ? el.querySelector(selector) : null;
      return node ? String(node.textContent || '').trim() : '';
    } catch (e) { return ''; }
  }

  function readCards() {
    var doc = global.document;
    if (!doc || !doc.querySelectorAll) return [];
    var now = Date.now();
    if (cachedCards.length && now - cachedCardsAt < 400) return cachedCards;
    var out = [];
    var nodes;
    try { nodes = doc.querySelectorAll('[data-media-key]'); } catch (e) { nodes = []; }
    for (var i = 0; i < nodes.length; i += 1) {
      var el = nodes[i];
      var key = '';
      try { key = String(el.getAttribute('data-media-key') || ''); } catch (e) { key = ''; }
      var cut = key.indexOf(':');
      if (cut < 1) continue;
      var type = key.slice(0, cut);
      var title = textOf(el, '.title') || textOf(el, '.poster-fallback');
      if (!title) continue;
      var meta = textOf(el, '.meta');
      var yearMatch = meta.match(/\b(19\d{2}|20\d{2})\b/);
      var rate = textOf(el, '.tag-rate').replace(/[^\d.]/g, '');
      var label = textOf(el, '.tag-type');
      var latin = meta.split('·').slice(1).join('·').trim();
      out.push({
        key: key,
        type: type,
        id: key.slice(cut + 1),
        title: title,
        orig: /^[\x20-\x7E]+$/.test(latin) ? latin : '',
        year: yearMatch ? yearMatch[1] : '',
        rating: rate ? Number(rate) || 0 : 0,
        votes: 0,
        genres: [],
        label: label,
        poster: '',
        fromDom: true
      });
    }
    cachedCards = out;
    cachedCardsAt = now;
    return out;
  }

  function catalogue() {
    var map = {};
    var order = [];
    var tap = global.__jcAiCat;
    if (tap && tap.items) {
      for (var key in tap.items) {
        if (!Object.prototype.hasOwnProperty.call(tap.items, key)) continue;
        var item = tap.items[key];
        if (!item || !item.title) continue;
        map[key] = {
          key: key, type: item.type, id: item.id, title: item.title, orig: item.orig || '',
          year: item.year || '', rating: Number(item.rating) || 0, votes: Number(item.votes) || 0,
          genres: Array.isArray(item.genres) ? item.genres.slice() : [], lang: item.lang || '',
          label: '', poster: item.poster || '', fromDom: false
        };
        order.push(key);
      }
    }
    var cards = readCards();
    for (var i = 0; i < cards.length; i += 1) {
      var card = cards[i];
      var have = map[card.key];
      if (have) {
        have.title = card.title || have.title;
        have.orig = card.orig || have.orig;
        have.year = card.year || have.year;
        if (!have.rating && card.rating) have.rating = card.rating;
        have.label = card.label || have.label;
        have.onPage = true;
      } else {
        map[card.key] = card;
        order.push(card.key);
      }
    }
    var list = [];
    for (var j = 0; j < order.length; j += 1) {
      if (map[order[j]]) list.push(map[order[j]]);
    }
    return list;
  }

  function byKey() {
    var map = {};
    var list = catalogue();
    for (var i = 0; i < list.length; i += 1) map[list[i].key] = list[i];
    return map;
  }

  function genreNames(item) {
    var out = [];
    var list = (item && item.genres) || [];
    for (var i = 0; i < list.length; i += 1) {
      var name = GENRE_NAMES[list[i]];
      if (name && out.indexOf(name) < 0) out.push(name);
    }
    return out;
  }

  function typeLabel(item) {
    if (!item) return '';
    if (item.type === 'tv') return 'مسلسل';
    if (item.type === 'custom') return item.label || 'من مكتبة JustCinema';
    if (item.label) return item.label;
    return 'فيلم';
  }

  /* -------------------------------------------------------------- history */

  function readJson(key) {
    try {
      var raw = global.localStorage ? global.localStorage.getItem(key) : null;
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  function profileName() {
    var profile = readJson('ac_active_profile_v1');
    if (profile && profile.name) return String(profile.name);
    try {
      if (global.JCVipSpace && typeof global.JCVipSpace.profileName === 'function') {
        var name = global.JCVipSpace.profileName();
        if (name) return String(name);
      }
    } catch (e) {}
    return 'Adham';
  }

  function historyItems() {
    var list = readJson('adham_saved_' + profileName());
    if (!Array.isArray(list)) return [];
    var out = [];
    for (var i = 0; i < list.length; i += 1) {
      var row = list[i];
      if (!row || row.id == null) continue;
      out.push({
        id: String(row.id),
        type: String(row.media_type || 'movie'),
        key: String(row.media_type || 'movie') + ':' + String(row.id),
        title: String(row.title || row.name || '').trim(),
        watched: Boolean(row.watched),
        favorite: Boolean(row.favorite),
        saved: Boolean(row.saved),
        progress: Number(row.progressSeconds) || 0,
        updatedAt: Number(row.updatedAt) || 0
      });
    }
    out.sort(function (a, b) { return b.updatedAt - a.updatedAt; });
    return out;
  }

  /* ------------------------------------------------------------- answers */

  var state = { convo: [] };

  function remember(turn) {
    state.convo.push(turn);
    if (state.convo.length > 6) state.convo.shift();
  }

  function lastTurn() {
    return state.convo.length ? state.convo[state.convo.length - 1] : null;
  }

  function lastTitle() {
    for (var i = state.convo.length - 1; i >= 0; i -= 1) {
      if (state.convo[i].title) return state.convo[i].title;
    }
    return null;
  }

  function fmt(item) {
    var bits = [item.title];
    if (item.year) bits.push('(' + item.year + ')');
    if (item.rating) bits.push('★ ' + item.rating.toFixed(1));
    return '• ' + bits.join(' ');
  }

  function lines(list, limit) {
    var out = [];
    for (var i = 0; i < list.length && i < limit; i += 1) out.push(fmt(list[i]));
    return out.join('\n');
  }

  /* A 2026 title with four votes can read 9.7 and mean nothing. The site's own
     top-rated row only trusts titles with a real vote count, so do the same. */
  function withRealVotes(list) {
    var strong = list.filter(function (i) { return (i.votes || 0) >= 300; });
    if (strong.length >= 5) return strong;
    var mid = list.filter(function (i) { return (i.votes || 0) >= 50; });
    if (mid.length >= 5) return mid;
    return list;
  }

  function blend(item) {
    return (item.rating || 0) + Math.min(3, Math.log10((item.votes || 0) + 1));
  }

  function sortByBlend(list) {
    return list.slice().sort(function (a, b) { return blend(b) - blend(a); });
  }

  function sortByRating(list) {
    return list.slice().sort(function (a, b) {
      var diff = (b.rating || 0) - (a.rating || 0);
      if (Math.abs(diff) > 0.05) return diff;
      return (b.votes || 0) - (a.votes || 0);
    });
  }

  function sortByFresh(list) {
    return list.slice().sort(function (a, b) {
      var diff = String(b.year || '').localeCompare(String(a.year || ''));
      if (diff) return diff;
      return (b.rating || 0) - (a.rating || 0);
    });
  }

  function genreIdOf(text, sk) {
    for (var i = 0; i < GENRE_WORDS.length; i += 1) {
      var hit = anyWord(text, GENRE_WORDS[i].words, sk);
      if (hit) return { id: GENRE_WORDS[i].id, word: hit };
    }
    return null;
  }

  function searchTitle(query) {
    var q = norm(query);
    if (!q) return [];
    var qsk = skeleton(q);
    var all = catalogue();
    var exact = [], partial = [], fuzzy = [];
    for (var i = 0; i < all.length; i += 1) {
      var item = all[i];
      var names = [];
      if (item.title) names.push(item.title);
      if (item.orig) names.push(item.orig);
      var isExact = false, isPartial = false, isFuzzy = false;
      for (var n = 0; n < names.length; n += 1) {
        var name = norm(names[n]);
        if (!name) continue;
        if (name === q) { isExact = true; break; }
        if (name.indexOf(q) > -1) { isPartial = true; continue; }
        if (name.length >= 4 && q.indexOf(name) > -1) { isPartial = true; continue; }
        if (q.length >= 4 && qsk.length >= 3) {
          var nsk = skeleton(names[n]);
          if (nsk && nsk.indexOf(qsk) > -1) isFuzzy = true;
        }
      }
      if (isExact) exact.push(item);
      else if (isPartial) partial.push(item);
      else if (isFuzzy) fuzzy.push(item);
    }
    return exact.concat(partial, fuzzy);
  }

  function genreList(gid) {
    var all = catalogue();
    var out = [];
    for (var i = 0; i < all.length; i += 1) {
      var genres = all[i].genres || [];
      if (genres.indexOf(gid) > -1) out.push(all[i]);
    }
    return sortByBlend(out);
  }

  function typedList(kind) {
    var all = catalogue();
    var out = [];
    for (var i = 0; i < all.length; i += 1) {
      var item = all[i];
      if (kind === 'tv' && item.type === 'tv') out.push(item);
      else if (kind === 'movie' && item.type === 'movie') out.push(item);
      else if (kind === 'cartoon' && (item.type === 'custom' || item.label === 'كرتون' || item.label === 'أنمي')) out.push(item);
    }
    return out;
  }

  function suggestionPool() {
    var history = historyItems();
    var seen = {};
    for (var i = 0; i < history.length; i += 1) seen[history[i].key] = true;
    var lookup = byKey();
    var taste = {};
    var seeds = history.slice(0, 4);
    for (var s = 0; s < seeds.length; s += 1) {
      var seedItem = lookup[seeds[s].key];
      var genres = (seedItem && seedItem.genres) || [];
      for (var g = 0; g < genres.length; g += 1) taste[genres[g]] = (taste[genres[g]] || 0) + 1;
    }
    var hasTaste = Object.keys(taste).length > 0;
    var all = catalogue();
    var pool = [];
    for (var a = 0; a < all.length; a += 1) {
      var item = all[a];
      if (!item.title || seen[item.key]) continue;
      var overlap = 0;
      var itemGenres = item.genres || [];
      for (var k = 0; k < itemGenres.length; k += 1) overlap += taste[itemGenres[k]] || 0;
      /* A title that shares a genre with what he watches beats one that does not,
         but among those the well-known and well-rated ones come first: an obscure
         third sequel should not lead the list just because it shares two genres. */
      pool.push({ item: item, overlap: overlap, score: (overlap > 0 ? 10 : 0) + blend(item) * 1.6 + (item.onPage ? 1.5 : 0) });
    }
    if (hasTaste) {
      var tasted = pool.filter(function (row) { return row.overlap > 0; });
      if (tasted.length >= 5) pool = tasted;
    }
    pool.sort(function (x, y) { return y.score - x.score; });
    var ranked = pool.map(function (row) { return row.item; });
    if (!hasTaste) {
      /* No genre evidence yet: the site's own «قد يعجبك» row is the next best
         source, because the page built it from the same history. */
      var forYou = [];
      try {
        var grid = global.document ? global.document.getElementById('foryou-grid') : null;
        if (grid && grid.querySelectorAll) {
          var cards = grid.querySelectorAll('[data-media-key]');
          for (var c = 0; c < cards.length; c += 1) {
            var key = cards[c].getAttribute('data-media-key');
            if (key && lookup[key] && !seen[key]) forYou.push(lookup[key]);
          }
        }
      } catch (e) {}
      if (forYou.length) ranked = forYou.concat(ranked);
    }
    return { ranked: ranked, seeds: seeds, hasTaste: hasTaste };
  }

  function suggestReply(exclude, preferType) {
    var result = suggestionPool();
    if (preferType) {
      var typed = result.ranked.filter(function (item) { return item.type === preferType; });
      if (typed.length >= 3) result = { ranked: typed, seeds: result.seeds, hasTaste: result.hasTaste };
    }
    var pool = result.ranked.filter(function (item) { return !(exclude && exclude[item.key]); });
    if (!pool.length) {
      return 'مش لاقي حاجات جديدة أرشحها دلوقتي. جرّب تفتح قسم الأفلام أو اكتب «فيه إيه أكشن؟» وأنا أختارلك من اللي عندي.';
    }
    var top = pool.slice(0, 5);
    var head = '';
    if (result.seeds.length) {
      var names = [];
      for (var i = 0; i < result.seeds.length && i < 2; i += 1) {
        if (result.seeds[i].title) names.push('«' + result.seeds[i].title + '»');
      }
      if (names.length) head = '🎯 على أساس اللي اتفرجت عليه' + (names.length > 1 ? ' (' + names.join(' و') + ')' : ' ' + names[0]) + '، دول أقرب حاجات في مكتبة الموقع:\n';
    }
    if (!head) head = '🎯 دي ترشيحات من مكتبة الموقع:\n';
    var tail = '\nاكتب اسم أي واحد فيهم في البحث وهيفتحلك صفحته. ولو عايز غيرهم اكتب «وكمان؟».';
    remember({ intent: 'suggest', results: top.map(function (i) { return i.key; }) });
    return head + lines(top, 5) + tail;
  }

  function moreReply() {
    var turn = lastTurn();
    if (!turn || !turn.intent) {
      return 'تحب أرشحلك حاجة؟ اكتب «اقترحلي حاجة» وأنا أختارلك من مكتبة الموقع.';
    }
    if (turn.intent === 'suggest') {
      var exclude = {};
      for (var i = 0; i < (turn.results || []).length; i += 1) exclude[turn.results[i]] = true;
      var all = state.convo.filter(function (t) { return t.intent === 'suggest'; });
      for (var j = 0; j < all.length; j += 1) {
        for (var k = 0; k < (all[j].results || []).length; k += 1) exclude[all[j].results[k]] = true;
      }
      return suggestReply(exclude);
    }
    if (turn.intent === 'genre' || turn.intent === 'top' || turn.intent === 'year' || turn.intent === 'type') {
      var skip = {};
      for (var a = 0; a < state.convo.length; a += 1) {
        var shown = state.convo[a].results || [];
        for (var b = 0; b < shown.length; b += 1) skip[shown[b]] = true;
      }
      var pool = (turn.pool || []).filter(function (item) { return !skip[item.key]; });
      if (!pool.length) return 'دي كل الحاجات اللي عندي في الاختيار ده. جرّب اختيار تاني، أو اكتب «اقترحلي حاجة».';
      var next = pool.slice(0, 5);
      remember({ intent: turn.intent, results: next.map(function (i) { return i.key; }), pool: turn.pool, title: turn.title });
      return '✳️ كمان من نفس الاختيار:\n' + lines(next, 5) + '\n\nاكتب «وكمان؟» لو عايز المزيد.';
    }
    if (turn.title) return detailReply(turn.title);
    return 'تحب أرشحلك حاجة؟ اكتب «اقترحلي حاجة».';
  }

  function detailReply(item) {
    if (!item) return '';
    var bits = ['🎬 ' + item.title];
    if (item.year) bits.push('سنة ' + item.year);
    bits.push(typeLabel(item));
    if (item.rating) bits.push('تقييمه ★ ' + item.rating.toFixed(1));
    var genres = genreNames(item);
    var text = bits.join(' — ');
    if (genres.length) text += '\nالتصنيف: ' + genres.slice(0, 3).join(' / ');
    text += '\nعشان تفتحه: اكتب «' + item.title + '» في شريط البحث واختار النتيجة.';
    remember({ intent: 'detail', title: item });
    return text;
  }

  function serverReply() {
    var item = lastTitle();
    var names = {
      cinezo: 'Cinezo', vidrift: 'VidRift', anyembed: 'AnyEmbed', vidnest: 'VidNest', vidnext: 'VidNext',
      vidora: 'Vidora', vidzee: 'VidZee', vidapi: 'VidAPI', vidfast: 'VidFast', autoembed: 'AutoEmbed',
      vidy: 'Vidy', vidrock: 'VidRock'
    };
    var memory = readJson('jc_server_memory_v1') || {};
    var entry = item && memory[item.key] ? memory[item.key] : null;
    var used = entry && entry.server ? (names[entry.server] || entry.server) : '';
    var failed = entry && Array.isArray(entry.failed) ? entry.failed.filter(function (s) { return names[s]; }).map(function (s) { return names[s]; }) : [];
    var head = item ? '▶️ «' + item.title + '»: ' : '▶️ السيرفرات: ';
    var body = used
      ? 'آخر سيرفر اتفتح عليه عندك كان ' + used + '.'
      : 'لسه مفيش سيرفر متسجل للعمل ده على الجهاز.';
    var text = head + body;
    text += '\nالسيرفر الافتراضي Cinezo، وغيره على صفحة العمل تحت المشغل: VidRift، AnyEmbed، VidNest، VidNext، Vidora، وفي سيرفرات إضافية للـ VIP.';
    if (failed.length) text += '\nسيرفرات جربتها وطلعت فاضية قبل كده: ' + failed.join('، ') + '.';
    text += '\nلو مشغل مش شغال، جرّب السيرفر اللي بعده؛ بعضهم خارجي وبياخد وقت أطول قبل أول فريم.';
    remember({ intent: 'server', title: item || null });
    return text;
  }

  /* ------------------------------------------------------------- routing */

  var CONTINUE_WORDS = ['وكمان', 'و كمان', 'كمان', 'تاني', 'تانى', 'غيرهم', 'وغيرهم', 'حاجه تانيه', 'حاجه تانية', 'مفيش غير كده', 'more', 'زياده', 'زيادة'];
  var SERVER_WORDS = ['علي انهي سيرفر', 'علي انه سيرفر', 'انهي سيرفر', 'انه سيرفر', 'سيرفر ايه', 'بيتشغل علي انهي', 'من انهي سيرفر', 'سيرفر مين'];
  var DETAIL_WORDS = ['تقييمه', 'تقييم كام', 'كام تقييمه', 'سنه كام', 'سنة كام', 'عن ايه', 'قصته', 'قصته ايه', 'مين بطل', 'الممثل', 'نوعه ايه', 'تصنيفه'];
  var OPEN_WORDS = ['ازاي اشوفه', 'ازاى اشوفه', 'افتحه ازاي', 'فينه', 'فيييينه', 'اجيبه ازاي', 'اشغله ازاي'];
  var SUGGEST_WORDS = ['اقترح', 'اقتراح', 'رشح', 'ترشيح', 'انصح', 'نصيحه', 'مش عارف اتفرج', 'اتفرج علي ايه', 'اشوف ايه', 'اتفرج على ايه', 'حاجه حلوه', 'حاجه جديده', 'فيلم حلو', 'اقترحلي', 'رشحلي', 'قولي اشوف ايه'];
  var TOP_WORDS = ['احسن', 'أحسن', 'افضل', 'أفضل', 'اعلي', 'أعلى', 'اعلي تقييم', 'تقييم عالي', 'الافضل', 'احسن حاجه', 'اعلى تقييم'];
  var TITLE_LEAD = ['عندك', 'عندكم', 'هل عندك', 'هل عندكم', 'موجود عندك', 'متاح عندك', 'اسمه', 'اسمها', 'باسم', 'بعنوان', 'بتاع فيلم', 'بتاع مسلسل', 'دور علي', 'دور على', 'ابحث عن'];
  /* A question about a feature, not a name: these never start a title lookup. */
  var GUIDE_MARKERS = ['ازاي', 'ازاى', 'إزاي', 'فين', 'ليه', 'امتي', 'مش شغال', 'بقى', 'بقا', 'قسم', 'اقسام', 'عايز اغير', 'عايز افتح', 'بشتغل', 'بتشتغل', 'بعمل'];
  var STRIP_LEAD = ['عندك', 'عندكم', 'هل', 'فيه', 'فى', 'في', 'موجود', 'موجوده', 'متاح', 'اسمه', 'اسمها', 'باسم', 'بعنوان', 'فيلم', 'مسلسل', 'كرتون', 'انمي', 'انيمي', 'حاجه', 'حاجة', 'بتاع', 'عن', 'علي', 'ايه', 'اكون', 'الاقي', 'لاقي', 'دور', 'ابحث', 'بحث', 'هو', 'هي', 'ممكن', 'عايز', 'اشوف', 'اتفرج', 'لو', 'سمحت', 'يا', 'مستر', 'مين', 'عامل', 'فيه'];

  function stripLead(text) {
    var tokens = norm(text).split(' ').filter(Boolean);
    var changed = true;
    while (changed && tokens.length > 1) {
      changed = false;
      for (var i = 0; i < STRIP_LEAD.length; i += 1) {
        if (tokens[0] === STRIP_LEAD[i]) { tokens.shift(); changed = true; break; }
      }
    }
    return tokens.join(' ');
  }

  function guideReply(t, sk) {
    var best = null, bestScore = 0;
    for (var i = 0; i < GUIDE.length; i += 1) {
      var intent = GUIDE[i];
      var score = 0;
      for (var w = 0; w < intent.words.length; w += 1) {
        var word = norm(intent.words[w]);
        if (!word) continue;
        if (t.indexOf(word) > -1) score += word.length + 2;
        else if (word.length >= 6 && sk.indexOf(skeleton(word)) > -1) score += word.length;
      }
      if (score > bestScore) { bestScore = score; best = intent; }
    }
    if (best && bestScore >= 4) {
      remember({ intent: best.id });
      return best.reply;
    }
    return '';
  }

  function answer(raw) {
    var text = String(raw == null ? '' : raw).trim();
    if (!text) return 'اكتب سؤالك وأنا أرد عليك.';
    var t = norm(text);
    var sk = skeleton(t);
    var hasGuideMarker = Boolean(anyWord(t, GUIDE_MARKERS, ''));
    var pool;

    /* 0. a greeting always greets, even when the sentence also mentions the site */
    if (/^(مرحبا|السلام عليكم|اهلا|هاي|hi|hello|ازيك|ازيكم|صباح الخير|مساء الخير|صباحو|نورت)/.test(t)) {
      remember({ intent: 'greet' });
      return GUIDE[0].reply;
    }

    /* 1. follow-ups on the conversation so far */
    var continueHit = t.length <= 24 && anyWord(t, CONTINUE_WORDS, sk);
    if (continueHit && state.convo.length) return moreReply();
    var serverHit = anyWord(t, SERVER_WORDS, sk);
    if (serverHit && (lastTitle() || /(ده|العمل|الفيلم|المسلسل|بشتغل|بيشتغل)/.test(t))) return serverReply();
    if (anyWord(t, DETAIL_WORDS, sk)) {
      var last = lastTitle();
      if (last) return detailReply(last);
    }
    if (anyWord(t, OPEN_WORDS, sk)) {
      var openItem = lastTitle();
      if (openItem) {
        return '🔗 افتح «' + openItem.title + '» من البحث: اكتب الاسم في شريط البحث واختار النتيجة، وبعدها اختار السيرفر من صفحة العمل.';
      }
    }

    /* 2. taste-based suggestions */
    if (anyWord(t, SUGGEST_WORDS, sk)) {
      var prefer = /مسلسل/.test(t) ? 'tv' : (/فيلم/.test(t) ? 'movie' : '');
      return suggestReply(null, prefer);
    }

    /* 3. the catalogue: best rated, year, genre, then a title by name */
    var topWord = anyWord(t, TOP_WORDS, sk);
    var genreHit = genreIdOf(t, sk);
    var yearMatch = t.match(/\b(19\d{2}|20\d{2})\b/);
    var aboutFavorites = /مفضل|مفضله|قايمتي|قائمتي/.test(t);

    if (topWord && !genreHit && !aboutFavorites && !hasGuideMarker) {
      var rated = sortByRating(withRealVotes(catalogue().filter(function (i) { return (i.rating || 0) > 0; })));
      if (rated.length) {
        var best = rated.slice(0, 5);
        remember({ intent: 'top', results: best.map(function (i) { return i.key; }), pool: rated });
        return '⭐ أعلى التقييمات في مكتبة الموقع:\n' + lines(best, 5) + '\n\nاكتب «وكمان؟» لو عايز غيرهم.';
      }
    }

    if (yearMatch && !hasGuideMarker) {
      var byYear = sortByRating(catalogue().filter(function (i) { return String(i.year) === yearMatch[1]; }));
      if (byYear.length) {
        var yearTop = byYear.slice(0, 5);
        remember({ intent: 'year', results: yearTop.map(function (i) { return i.key; }), pool: byYear });
        return '📅 أعمال ' + yearMatch[1] + ' اللي عندي:\n' + lines(yearTop, 5) + '\n\nاكتب «وكمان؟» لو عايز غيرهم.';
      }
      remember({ intent: 'year', results: [], pool: [] });
      return '📅 مش لاقي أعمال من ' + yearMatch[1] + ' في اللي محمّل عندي دلوقتي. جرّب سنة قريبة أو اسألني عن تصنيف.';
    }

    var wantsSection = genreHit && (genreHit.id === 16 || genreHit.id === 10762) &&
      /(قسم|اشوف|اتفرج|افتح|فين|عايز)/.test(t) && !/فيه\s+ايه|ايه\s+فيه|فيه\s+ايه|ايه\s+عندك/.test(t);
    if (genreHit && !hasGuideMarker && !aboutFavorites && !wantsSection) {
      pool = genreList(genreHit.id);
      var name = GENRE_NAMES[genreHit.id] || genreHit.word;
      if (pool.length) {
        var genreTop = pool.slice(0, 5);
        remember({ intent: 'genre', results: genreTop.map(function (i) { return i.key; }), pool: pool });
        return '🎬 ' + name + ' عندنا:\n' + lines(genreTop, 5) + '\n\nاكتب «وكمان؟» لو عايز غيرهم.';
      }
      var fallback = genreHit.id === 16 ? typedList('cartoon') : [];
      if (fallback.length) {
        var fb = sortByRating(fallback).slice(0, 5);
        remember({ intent: 'genre', results: fb.map(function (i) { return i.key; }), pool: fallback });
        return '🎬 ' + name + ' عندنا:\n' + lines(fb, 5) + '\n\n(التصنيفات بتتجاب من اللي الصفحة حمّلته؛ لو مش لاقي كل حاجة، افتح قسم الأفلام واختار التصنيف من الفلتر.)';
      }
      return 'مش لاقي تصنيف «' + name + '» في اللي محمّل عندي دلوقتي. افتح قسم الأفلام واستخدم فلتر التصنيف، أو اسألني باسم العمل نفسه.';
    }

    /* 4. a title by name: an explicit lead, or a short bare name */
    var lead = anyWord(t, TITLE_LEAD, sk);
    var stripped = stripLead(t);
    var bareName = !hasGuideMarker && !lead && stripped && stripped.split(' ').length <= 4 && stripped.length >= 3;
    if ((lead || bareName) && !hasGuideMarker) {
      var query = stripped || t;
      if (query.length >= 2) {
        var found = searchTitle(query);
        if (found.length) {
          var first = found[0];
          remember({ intent: 'title', results: found.slice(0, 5).map(function (i) { return i.key; }), title: first });
          var reply = '✅ أيوه، «' + first.title + '» موجود عندنا' +
            (first.year ? ' (' + first.year + ')' : '') +
            (first.rating ? ' ★ ' + first.rating.toFixed(1) : '') + ' — ' + typeLabel(first) + '.';
          if (found.length > 1) reply += '\nوكمان قريب منه:\n' + lines(found.slice(1, 4), 3);
          reply += '\n\nافتحه: اكتب «' + first.title + '» في شريط البحث.';
          return reply;
        }
        if (lead) {
          remember({ intent: 'title', results: [] });
          return '❌ مش لاقي «' + query + '» في اللي محمّل عندي دلوقتي. جرّب جزء من الاسم، أو اكتبه بالإنجليزي، أو افتح البحث في الموقع.';
        }
      }
    }

    /* 5. the site's own how-to answers */
    var guide = guideReply(t, sk);
    if (guide) return guide;

    if (anyWord(t, ['شكرا', 'تسلم', 'متشكر', 'thank'], sk)) {
      return 'العفو! ❤️ أي وقت تحتاج مساعدة في استخدام JustCinema اسألني.';
    }
    if (anyWord(t, ['مين انت', 'انت ايه', 'اسمك', 'مين انتا', 'who are you'], sk)) {
      return 'أنا مساعد JustCinema المجاني ✦ موجود عشان أشرحلك استخدام الموقع وميزاته، وأرشحلك من مكتبته على حسب اللي بتتفرج عليه.';
    }

    return 'مش لاقي إجابة مؤكدة للسؤال ده. أقدر أساعدك في:\n• البحث والأقسام والبروفايلات والمفضلة وسجل المشاهدة والمشغل والترجمة\n• مكتبة الموقع: «فيه إيه كوميدي؟»، «أحسن فيلم تقييم؟»، «عندك فيلم …؟»\n• ترشيح على حسب مشاهداتك: «اقترحلي حاجة»\n\nاكتب سؤالك بطريقة تانية أو حدّد الميزة اللي تقصدها. 😊';
  }

  function reset() {
    state.convo = [];
  }

  global.JCAiBrain = {
    answer: answer,
    reset: reset,
    catalogue: catalogue,
    history: historyItems,
    _internal: { norm: norm, skeleton: skeleton, searchTitle: searchTitle, state: state }
  };
})(typeof window !== 'undefined' ? window : globalThis);
