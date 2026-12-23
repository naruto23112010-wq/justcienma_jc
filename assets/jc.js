/* Just Cinema — homepage interactions. ~4 KB, no dependencies, no network. */
(() => {
  'use strict';
  const $  = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- header: solid after the hero starts leaving ---------- */
  const hdr = $('#hdr');
  let lastY = -1;
  const onScroll = () => {
    const y = window.scrollY;
    if ((y > 24) !== (lastY > 24)) hdr.classList.toggle('is-solid', y > 24);
    lastY = y;
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- rails: arrows, end states ---------- */
  $$('[data-rail]').forEach(btn => {
    const rail = document.getElementById(btn.dataset.rail);
    if (!rail) return;
    btn.addEventListener('click', () => {
      const dir = Number(btn.dataset.dir) || 1;
      const ltr = getComputedStyle(rail).direction === 'ltr';
      const amount = Math.round(rail.clientWidth * 0.82) * (ltr ? -dir : dir);
      rail.scrollBy({ left: amount, behavior: reduce.matches ? 'auto' : 'smooth' });
    });
  });

  const syncRail = rail => {
    const group = $$(`[data-rail="${rail.id}"]`);
    if (!group.length) return;
    const max = rail.scrollWidth - rail.clientWidth;
    const pos = Math.abs(rail.scrollLeft);
    group.forEach(b => {
      const dir = Number(b.dataset.dir) || 1;
      b.disabled = max < 8 || (dir === 1 ? pos < 8 : pos > max - 8);
    });
  };
  $$('.rail').forEach(rail => {
    syncRail(rail);
    rail.addEventListener('scroll', () => syncRail(rail), { passive: true });
    addEventListener('resize', () => syncRail(rail), { passive: true });
  });

  /* ---------- hero rotation ---------- */
  const hero = $('.hero');
  if (hero) {
    const imgs = $$('.hero__img', hero);
    const dots = $$('.hero__dot', hero);
    const title = $('#hero-title');
    const meta  = $('.hero__meta', hero);
    const desc  = $('.hero__desc', hero);
    const cta   = $$('.hero__cta a', hero);
    const count = $('.hero__count', hero);
    const data = window.__hero || [];
    let i = 0, timer = null, paused = false;

    const paint = n => {
      i = n;
      imgs.forEach((im, k) => im.classList.toggle('is-on', k === n));
      dots.forEach((d, k) => {
        d.classList.remove('is-active');
        if (k === n) { void d.offsetWidth; d.classList.add('is-active'); }
      });
      const item = data[n];
      if (item) {
        if (title) title.textContent = item.title;
        if (desc && item.overview) desc.textContent = item.overview;
        if (meta) meta.innerHTML = item.meta;
        if (count) count.textContent = `${String(n + 1).padStart(2, '0')} / ${String(imgs.length).padStart(2, '0')}`;
        cta.forEach(a => a.href = item.href);
        hero.setAttribute('aria-label', item.title);
      }
    };
    const start = () => {
      if (reduce.matches || imgs.length < 2) return;
      stop();
      timer = setInterval(() => { if (!paused && !document.hidden) paint((i + 1) % imgs.length); }, 7000);
    };
    const stop = () => { if (timer) clearInterval(timer); timer = null; };

    dots.forEach((d, k) => d.addEventListener('click', () => { paint(k); start(); }));
    hero.addEventListener('mouseenter', () => { paused = true; });
    hero.addEventListener('mouseleave', () => { paused = false; });
    hero.addEventListener('focusin', () => { paused = true; });
    hero.addEventListener('focusout', () => { paused = false; });
    start();
  }

  /* ---------- search ---------- */
  const norm = s => String(s || '')
    .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
    .replace(/[^\w\u0600-\u06FF ]/g, ' ')
    .replace(/\s+/g, ' ')
    .toLowerCase()
    .trim();

  let catalog = [];
  try { catalog = JSON.parse($('#jc-catalog').textContent); } catch (e) {}
  catalog.forEach(c => { c._n = norm(c.n); });

  const overlay = $('#search');
  const input = $('#search-input');
  const results = $('#search-results');
  let returnFocus = null;

  const cardHTML = m => {
    const kind = m.t === 'tv' ? 'مسلسل' : 'فيلم';
    const href = `watch.html?type=${m.t}&id=${m.id}`;
    return `<article class="card"><a class="card__link" href="${href}" data-internal>
      <div class="card__media"><img src="https://image.tmdb.org/t/p/w185${m.p}" alt="" width="185" height="278" loading="lazy" decoding="async">
      <div class="card__play"><span><svg aria-hidden="true"><use href="#i-play"/></svg></span></div></div></a>
      <div class="card__body"><div class="card__title"><a href="${href}" data-internal>${m.n.replace(/[<>&]/g, '')}</a></div>
      <div class="card__meta">${m.y || ''}<i class="dot"></i>${kind}</div></div></article>`;
  };

  const render = q => {
    const nq = norm(q);
    if (!nq) { results.innerHTML = ''; return; }
    const hits = catalog.filter(c => c._n.includes(nq)).slice(0, 18);
    results.innerHTML = hits.length
      ? hits.map(cardHTML).join('')
      : `<p class="search__empty">مفيش نتائج لـ «${q.replace(/[<>&"]/g, '')}». جرّب اسم تاني.</p>`;
  };

  const open = () => {
    returnFocus = document.activeElement;
    overlay.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    setTimeout(() => input.focus(), 30);
  };
  const close = () => {
    overlay.classList.remove('is-open');
    document.body.style.overflow = '';
    input.value = ''; results.innerHTML = '';
    if (returnFocus) returnFocus.focus();
  };
  $$('[data-search-open]').forEach(b => b.addEventListener('click', open));
  $$('[data-search-close]').forEach(b => b.addEventListener('click', close));
  overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
  input.addEventListener('input', e => render(e.target.value));
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && overlay.classList.contains('is-open')) return close();
    if (e.key === '/' && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && !e.target.isContentEditable) {
      e.preventDefault(); open();
    }
  });
  addEventListener('hashchange', () => { if (overlay.classList.contains('is-open')) close(); });

  /* ---------- "مين بيتفرج؟" gate ---------- */
  const gate = $('#gate');
  if (gate) {
    const KEY = 'jc_profile_v1';
    const tiles = $$('[data-profile]', gate);
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
    let lastFocus = null;

    const openGate = () => {
      lastFocus = document.activeElement;
      gate.hidden = false;
      gate.classList.add('is-open');
      document.body.style.overflow = 'hidden';
      setTimeout(() => { const first = tiles[0]; if (first) first.focus(); }, 60);
    };
    const closeGate = () => {
      gate.classList.remove('is-open');
      gate.hidden = true;
      document.body.style.overflow = '';
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    };

    if (!saved) openGate();

    tiles.forEach(t => t.addEventListener('click', () => {
      saved = { name: t.dataset.profile, at: Date.now() };
      try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) {}
      closeGate();
    }));
    $$('[data-gate-open]').forEach(b => b.addEventListener('click', e => {
      e.preventDefault();
      openGate();
    }));
    $$('[data-gate-close]', gate).forEach(b => b.addEventListener('click', () => {
      if (saved) { closeGate(); return; }
      const note = $('.gate__note', gate);
      if (note) note.textContent = 'اختار بروفايل الأول عشان نكمل.';
    }));
    addEventListener('keydown', e => {
      if (!gate.classList.contains('is-open')) return;
      if (e.key === 'Escape') { if (saved) closeGate(); return; }
      if (e.key !== 'Tab') return;
      const f = $$('button, a[href]', gate).filter(el => !el.hidden);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }

  /* ---------- player: one default server, honest failure ---------- */
  const frame = $('#justcinema-player');
  if (frame) {
    const stage = $('.stage');
    const bar = $('#player-bar');
    const status = $('#player-status');
    const retry = $('#player-retry');
    const srvs = $$('[data-server]', bar || document);
    const ORDER = ['vidfast', 'vidora'];
    let current = 'vidfast', token = 0, watchdog = null, advanced = false;

    const say = (msg, kind) => {
      if (!status) return;
      status.textContent = msg;
      status.classList.toggle('is-warn', kind === 'warn');
      status.classList.toggle('is-bad', kind === 'bad');
    };
    const label = s => s === 'vidfast' ? 'VidFast' : s === 'vidora' ? 'Vidora' : s;

    const start = server => {
      current = server;
      const my = ++token;
      advanced = false;
      srvs.forEach(b => b.classList.toggle('is-on', b.dataset.server === server));
      if (stage) stage.classList.add('has-frame');
      frame.hidden = false;
      if (retry) retry.hidden = true;
      say(`جاري تشغيل ${label(server)}…`);
      clearTimeout(watchdog);

      const players = window.JCPlayers;
      if (!players || typeof players.loadPlayer !== 'function') {
        say('مكتبة المشغلات مش متحمّلة، فالسيرفرات مش هتشتغل.', 'bad');
        return;
      }
      const st = document.getElementById('jc-player');
      const params = st ? { type: st.dataset.type, id: st.dataset.id, season: st.dataset.season, episode: st.dataset.episode } : {};
      const ok = players.loadPlayer('justcinema-player', server, params);
      if (!ok) { fail('مش قادرين نجهز رابط التشغيل للسيرفر ده.'); return; }

      frame.onload = () => {
        if (my !== token) return;
        clearTimeout(watchdog);
        /* load fires for 403s and error pages too, so we never claim success.
           Give the viewer a way out instead. */
        say(`${label(server)} بدأ التحميل — لو الشاشة فاضية، جرّب سيرفر تاني.`);
        if (retry) {
          retry.hidden = false;
          retry.textContent = 'جرّب ' + label(ORDER[(ORDER.indexOf(server) + 1) % ORDER.length]);
        }
      };
      watchdog = setTimeout(() => { if (my === token) fail(`${label(server)} مش بيرد.`); }, 7000);
    };

    const fail = msg => {
      clearTimeout(watchdog);
      say(msg + ' جرّب سيرفر تاني من تحت.', 'bad');
      if (retry) retry.hidden = false;
      if (!advanced) {
        advanced = true;
        const next = ORDER[(ORDER.indexOf(current) + 1) % ORDER.length];
        setTimeout(() => { if (next !== current) { say(`بنحوّل تلقائيًا لـ ${label(next)}…`, 'warn'); start(next); } }, 1400);
      }
    };

    srvs.forEach(b => b.addEventListener('click', () => start(b.dataset.server)));
    if (retry) retry.addEventListener('click', () => start('vidfast'));
    const playBtn = $('.stage__play');
    if (playBtn) playBtn.addEventListener('click', () => start('vidfast'));
    frame.addEventListener('error', () => fail('المشغل رجّع خطأ.'));
  }
})();
