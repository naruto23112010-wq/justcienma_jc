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

  /* ---------- in-page browse views (production: real /movies etc.) ---------- */
  const home = $('#view-home');
  const browse = $('#view-browse');
  const VIEWS = {
    movies:  { title: 'أفلام',           cat: 'movies',   sub: 'أحدث وأشهر الأفلام في المكتبة' },
    series:  { title: 'مسلسلات',          cat: 'series',   sub: 'مسلسلات عربية وحلقات جديدة كل أسبوع' },
    arabic:  { title: 'سينما عربية',      cat: 'arabic',   sub: 'أفلام مصر والعالم العربي' },
    anime:   { title: 'كرتون وأنمي',      cat: 'anime',    sub: 'مدبلج ومترجم' },
    trending:{ title: 'الأكثر رواجًا',    cat: 'trending', sub: 'توب 10 هذا الأسبوع في مصر' },
    popular: { title: 'الأعلى تقييمًا',   cat: 'popular',  sub: 'أعمال مختارة بتقييم مرتفع' }
  };
  const showHome = () => {
    if (!browse || !home) return;
    browse.hidden = true; home.hidden = false;
    document.title = document.title.replace(/^.*\|/, 'جست سينما |');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };
  const showView = key => {
    const v = VIEWS[key];
    if (!v || !browse || !home) return false;
    const items = catalog.filter(c => c.c.includes(v.cat));
    $('#browse-title').textContent = v.title;
    $('#browse-sub').textContent = `${v.sub} — ${items.length} عمل`;
    $('#browse-grid').innerHTML = items.map(cardHTML).join('');
    home.hidden = true; browse.hidden = false;
    document.title = `${v.title} | جست سينما`;
    window.scrollTo({ top: 0, behavior: 'auto' });
    return true;
  };

  const toast = msg => {
    let t = $('#jc-toast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'jc-toast'; t.className = 'toast'; t.setAttribute('role', 'status');
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add('is-on');
    clearTimeout(t._t);
    t._t = setTimeout(() => t.classList.remove('is-on'), 2600);
  };

  const hasViews = !!(home && browse);
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || a.target === '_blank' || e.metaKey || e.ctrlKey) return;
    const href = a.getAttribute('href');
    if (!hasViews) {
      if (href && /^watch/.test(href)) return; // real prerendered page
      return;
    }
    const view = a.dataset.view || (href && href.match(/^(movies|series|arabic|anime|trending|popular)\.html/)?.[1]);
    if (view && VIEWS[view]) { e.preventDefault(); showView(view); history.replaceState(null, '', '#' + view); return; }
    if (href === 'index.html' || href === './') { e.preventDefault(); showHome(); history.replaceState(null, '', location.pathname); return; }
    if (href === 'watch.html') {
      e.preventDefault();
      toast('الصفحة العامة للمشاهدة — كل عمل ليه صفحته watch-<id>.html.');
    }
  });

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
})();
