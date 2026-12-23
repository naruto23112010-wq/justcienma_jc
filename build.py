# -*- coding: utf-8 -*-
"""Builds index.html from TMDB sample data. Run: python3 build.py"""
import json, html, pathlib, shell

D = json.load(open('/downloads/jc/tmdb.json'))
SITE = "https://justcienmajc.vercel.app"
IMG = "https://image.tmdb.org/t/p/"

def esc(s): return html.escape(str(s or ""), quote=True)

def poster(p, w=342):
    return f"{IMG}w{w}{p}" if p else ""

def wh(m):
    """Per-title prerendered page (clean canonical lives in the head)."""
    return f"watch-{m['id']}.html"

def hero_slides():
    picks = [m for m in D['trending'] if m.get('backdrop')][:4]
    return picks

def card(m, badge=None, badge_cls="card__badge--new", rank=None):
    kind = "مسلسل" if m['media_type'] == 'tv' else "فيلم"
    href = wh(m)
    score = ""
    if m['vote'] and float(m['vote']) > 0:
        score = f'<span class="card__score"><svg aria-hidden="true"><use href="#i-star"/></svg>{m["vote"]:.1f}</span>'
    bd = f'<span class="card__badge {badge_cls}">{esc(badge)}</span>' if badge else ""
    return f"""<article class="card">
  <a class="card__link" href="{href}" aria-label="{esc(m['title'])} — {kind}">
    <div class="card__media">
      <img src="{poster(m['poster'])}" srcset="{poster(m['poster'],185)} 185w, {poster(m['poster'],342)} 342w"
           sizes="(max-width:720px) 40vw, 196px" alt="" width="342" height="513" loading="lazy" decoding="async">
      {bd}{score}
      <div class="card__play"><span><svg aria-hidden="true"><use href="#i-play"/></svg></span></div>
    </div>
  </a>
  <div class="card__body">
    <div class="card__title"><a href="{href}">{esc(m['title'])}</a></div>
    <div class="card__meta">{esc(m['year'])}<i class="dot"></i>{kind}</div>
  </div>
</article>"""

def topcard(m, n):
    kind = "مسلسل" if m['media_type'] == 'tv' else "فيلم"
    href = wh(m)
    cls = " is-10" if n == 10 else ""
    return f"""<div class="topcard">
  <span class="topcard__num{cls}" aria-hidden="true">{n}</span>
  <a class="card__link topcard__link" href="{href}" aria-label="المرتبة {n}: {esc(m['title'])}">
    <div class="card__media">
      <img src="{poster(m['poster'])}" srcset="{poster(m['poster'],185)} 185w, {poster(m['poster'],342)} 342w"
           sizes="(max-width:720px) 40vw, 200px" alt="" width="342" height="513" loading="lazy" decoding="async">
      <span class="card__score"><svg aria-hidden="true"><use href="#i-star"/></svg>{m['vote']:.1f}</span>
      <div class="card__play"><span><svg aria-hidden="true"><use href="#i-play"/></svg></span></div>
    </div>
  </a>
  <div class="card__body">
    <div class="card__title"><a href="{href}">{esc(m['title'])}</a></div>
    <div class="card__meta">{esc(m['year'])}<i class="dot"></i>{kind}</div>
  </div>
</div>"""

def resume(m, pct, left):
    href = wh(m)
    return f"""<div class="resume">
  <a class="resume__link" href="{href}">
    <div class="resume__media">
      <img src="{IMG}w780{m['backdrop']}" alt="" width="780" height="439" loading="lazy" decoding="async">
      <div class="resume__play"><span><svg aria-hidden="true"><use href="#i-play"/></svg></span></div>
      <div class="resume__bar"><i style="width:{pct}%"></i></div>
    </div>
  </a>
  <div class="resume__body">
    <div class="resume__title"><a href="{href}">{esc(m['title'])}</a></div>
    <div class="resume__meta">متبقي {left} · {pct}%</div>
  </div>
</div>"""

def rail(items, cid, head, sub, kicker=None, more="عرض الكل"):
    cards = "\n".join(items)
    kick = f'<div class="sec__kicker">{esc(kicker)}</div>' if kicker else ""
    return f"""<section class="sec" aria-labelledby="{cid}-h">
  <div class="wrap">
    <div class="sec__head">
      <div>
        {kick}
        <h2 class="sec__title" id="{cid}-h">{esc(head)}</h2>
        <div class="sec__sub">{esc(sub)}</div>
      </div>
      <div class="sec__tools">
        <a class="sec__more" href="{cid}.html">{more}<svg aria-hidden="true"><use href="#i-arrow-left"/></svg></a>
        <button class="arrow" type="button" data-rail="{cid}" data-dir="1" aria-label="السابق"><svg aria-hidden="true"><use href="#i-chev-right"/></svg></button>
        <button class="arrow" type="button" data-rail="{cid}" data-dir="-1" aria-label="التالي"><svg aria-hidden="true"><use href="#i-chev-left"/></svg></button>
      </div>
    </div>
  </div>
  <div class="wrap">
    <div class="rail" id="{cid}" role="list">{cards}</div>
  </div>
</section>"""

BRAND_AR = "جست سينما"
BRAND_EN = "Just Cinema"
TITLE = f"{BRAND_AR} | أفلام ومسلسلات وقنوات مباشرة"
DESC = ("جست سينما — مكتبة أفلام ومسلسلات عربية وأجنبية وأنمي وكرتون وقنوات مباشرة في مكان واحد. "
        "توب 10 أسبوعي، ترشيحات على مزاجك، وتكملة من حيث وقفت.")

HERO = hero_slides()
slides = []
for i, m in enumerate(HERO):
    kind = "مسلسل" if m['media_type'] == 'tv' else "فيلم"
    active = " is-on" if i == 0 else ""
    slides.append(f"""<img class="hero__img{active}" src="{IMG}w1280{m['backdrop']}" alt="" width="1280" height="720"
       {'fetchpriority="high"' if i==0 else 'loading="lazy"'} decoding="async" data-hero="{i}">""")

dots = "\n".join(
    f'<button class="hero__dot{" is-active" if i==0 else ""}" type="button" data-slide="{i}" aria-label="العرض {i+1}"><span></span></button>'
    for i in range(len(HERO)))

m0 = HERO[0]
hero_meta = f"""<span class="score"><svg aria-hidden="true"><use href="#i-star"/></svg>{m0['vote']:.1f}</span>
        <i class="dot"></i><span>{esc(m0['year'])}</span>
        <i class="dot"></i><span>{"مسلسل" if m0['media_type']=='tv' else "فيلم"}</span>
        <i class="dot"></i><span class="tag">عربي</span><span class="tag">أكشن</span>"""

MOODS = ["أكشن","كوميدي","دراما","رعب","خيال علمي","أنمي","كرتون","أفلام عربية","رومانسي","وثائقي"]

mood_chips = "\n".join(
    f'<a class="chip" href="movies.html?genre={i}"><svg aria-hidden="true"><use href="#i-spark"/></svg>{esc(x)}</a>'
    for i, x in enumerate(MOODS))

resume_cards = "\n".join([
    resume(D['topRated'][0], 62, "38 دقيقة"),
    resume(D['popularTv'][0], 24, "31 دقيقة"),
    resume(D['nowplaying'][1], 78, "12 دقيقة"),
    resume(D['arabic'][0], 41, "54 دقيقة"),
    resume(D['anime'][1], 15, "1 س 20 د"),
])

top10 = "\n".join(topcard(m, i+1) for i, m in enumerate(D['trending'][:10]))
newrel = "\n".join(card(m, "جديد") for m in D['nowplaying'][:12] if m['poster'])
series = "\n".join(card(m) for m in D['arabicTv'][:12] if m['poster'])
arabic = "\n".join(card(m) for m in D['arabic'][:12] if m['poster'])
anime = "\n".join(card(m) for m in D['anime'][:12] if m['poster'])
popular = "\n".join(card(m) for m in D['topRated'][:12] if m['poster'])

STUDIO_DATA = json.load(open('/downloads/jc/studios.json'))
STUDIO_LABELS = [("A24","أعمال A24"),("MARVEL","مارفل"),("DC","دي سي"),("PIXAR","بيكسار"),("NETFLIX","نتفليكس"),("APPLE TV+","أبل تي في")]

# only studios whose works actually have a prerendered page (no dead cards)
KNOWN_IDS = set()
for _l in (D['trending'], D['nowplaying'], D['topRated'], D['arabic'], D['anime'],
           D['arabicTv'], D['popularTv'], D['action'], D['comedy'], D['upcoming']):
    for _m in _l:
        if _m.get('poster'):
            KNOWN_IDS.add(_m['id'])
STUDIO_DATA = {k: v for k, v in STUDIO_DATA.items() if v}
STUDIOS = [(n, sub) for n, sub in STUDIO_LABELS if n in STUDIO_DATA]
print('studios kept:', [(n, len(STUDIO_DATA[n])) for n, _ in STUDIOS])
studios = "\n".join(f"""<a class="studio" href="studio.html?s={esc(n)}">
  <div><div class="studio__name">{esc(n)}</div><div class="studio__sub">{esc(s)}</div></div>
  <svg class="studio__arrow" aria-hidden="true" width="18" height="18"><use href="#i-arrow-left"/></svg>
</a>""" for n, s in STUDIOS)

CHANNELS = [("JC FILM","قناة الأفلام","فيلم · الآن","#8b5cf6"),
            ("JC SERIES","قناة المسلسلات","مسلسل · الآن","#6366f1"),
            ("JC ANIME","قناة الأنمي","أنمي · الآن","#a855f7"),
            ("JC KIDS","قناة الأطفال","كرتون · الآن","#ec4899"),
            ("JC SPORT","قناة الرياضة","مباشر · الآن","#f43f5e"),
            ("JC NEWS","قناة الأخبار","مباشر · الآن","#0ea5e9")]
live = "\n".join(f"""<div class="live">
  <a class="live__link" href="live.html?ch={i}">
    <div class="live__media" style="--h:{h}">
      <span class="live__logo">{esc(l)}</span>
      <span class="live__badge"><i class="live__pulse"></i>مباشر</span>
    </div>
  </a>
  <div class="live__name"><a href="live.html?ch={i}">{esc(n)}</a></div>
  <div class="live__meta">{esc(s)}</div>
</div>""" for i, (l, n, s, h) in enumerate(CHANNELS))

TPL = """<!doctype html>
<html lang="ar" dir="rtl">
<head>
{{HEAD}}
</head>
<body>
<a class="skip" href="#main">تخطي إلى المحتوى</a>

{{SPRITE}}
{{GATE}}

{{HEADER}}

<main id="main">
<div class="view" id="view-home">

  <section class="hero" aria-labelledby="hero-title">
    <div class="hero__media">
      {{HERO_SLIDES}}
    </div>
    <div class="hero__inner">
      <div class="wrap">
        <div class="hero__copy">
          <span class="eyebrow"><i class="eyebrow__dot"></i>الأكثر رواجًا هذا الأسبوع · #1</span>
          <h1 class="hero__title" id="hero-title">{{HERO_TITLE}}</h1>
          <div class="hero__meta">{{HERO_META}}</div>
          <p class="hero__desc">{{HERO_DESC}}</p>
          <div class="hero__cta">
            <a class="btn btn--primary" href="{{HERO_HREF}}">
              <svg aria-hidden="true"><use href="#i-play"/></svg>شاهد الآن
            </a>
            <a class="btn btn--ghost" href="{{HERO_HREF}}">
              <svg aria-hidden="true"><use href="#i-info"/></svg>التفاصيل
            </a>
            <button class="btn btn--ghost btn--icon" type="button" aria-label="أضف إلى قائمتي">
              <svg aria-hidden="true"><use href="#i-plus"/></svg>
            </button>
          </div>
          <div class="hero__dots" role="tablist" aria-label="اختيار العمل المعروض">
            {{HERO_DOTS}}
            <span class="hero__count">01 / {{HERO_N}}</span>
          </div>
        </div>
      </div>
    </div>
  </section>

  <div class="wrap"><div class="moods" aria-label="اكتشف بالمزاج"><span class="moods__label">اكتشف بالمزاج</span>{{MOODS}}</div></div>

  <section class="sec" aria-labelledby="resume-h">
    <div class="wrap">
      <div class="sec__head">
        <div>
          <div class="sec__kicker">مساحتك</div>
          <h2 class="sec__title" id="resume-h">كمّل من حيث وقفت</h2>
          <div class="sec__sub">آخر الأعمال اللي فتحتها على البروفايل ده</div>
        </div>
        <div class="sec__tools">
          <a class="sec__more" href="profiles.html">إدارة السجل<svg aria-hidden="true"><use href="#i-arrow-left"/></svg></a>
          <button class="arrow" type="button" data-rail="resume-rail" data-dir="1" aria-label="السابق"><svg aria-hidden="true"><use href="#i-chev-right"/></svg></button>
          <button class="arrow" type="button" data-rail="resume-rail" data-dir="-1" aria-label="التالي"><svg aria-hidden="true"><use href="#i-chev-left"/></svg></button>
        </div>
      </div>
    </div>
    <div class="wrap"><div class="rail" id="resume-rail">{{RESUME}}</div></div>
  </section>

  {{RAIL_TOP10}}

  {{RAIL_NEW}}

  {{RAIL_SERIES}}

  {{RAIL_ARABIC}}

  {{RAIL_ANIME}}

  <section class="sec" aria-labelledby="studios-h">
    <div class="wrap">
      <div class="sec__head">
        <div>
          <div class="sec__kicker">استوديوهات</div>
          <h2 class="sec__title" id="studios-h">تصفح حسب الاستوديو</h2>
          <div class="sec__sub">اختار الاستوديو وابدأ من مكتبته</div>
        </div>
      </div>
      <div class="studios">{{STUDIOS}}</div>
    </div>
  </section>

  <section class="sec" aria-labelledby="live-h">
    <div class="wrap">
      <div class="sec__head">
        <div>
          <div class="sec__kicker">بث مباشر</div>
          <h2 class="sec__title" id="live-h">قنوات مباشرة</h2>
          <div class="sec__sub">شغّل القناة داخل الموقع بدون تطبيق</div>
        </div>
        <div class="sec__tools">
          <a class="sec__more" href="live.html">كل القنوات<svg aria-hidden="true"><use href="#i-arrow-left"/></svg></a>
        </div>
      </div>
    </div>
    <div class="wrap"><div class="rail" id="live-rail">{{LIVE}}</div></div>
  </section>

  {{RAIL_POPULAR}}

</div>

<section class="view browse" id="view-browse" hidden aria-labelledby="browse-title">
  <div class="wrap">
    <div class="browse__head">
      <div class="sec__kicker" id="browse-kicker">تصفح</div>
      <h1 class="browse__title" id="browse-title">أفلام</h1>
      <div class="sec__sub" id="browse-sub"></div>
    </div>
    <div class="browse__grid" id="browse-grid"></div>
  </div>
</section>
</main>

{{FOOTER}}

{{TABS}}

<div class="search" id="search" role="dialog" aria-modal="true" aria-labelledby="search-label">
  <div class="search__box">
    <span class="sr" id="search-label">بحث في المكتبة</span>
    <div class="search__field">
      <svg aria-hidden="true"><use href="#i-search"/></svg>
      <input id="search-input" type="search" placeholder="ابحث عن فيلم، مسلسل أو أنمي…" autocomplete="off" spellcheck="false">
      <button class="iconbtn" type="button" data-search-close aria-label="إغلاق البحث"><svg aria-hidden="true" width="17" height="17"><use href="#i-close"/></svg></button>
    </div>
    <div class="search__hint"><span>اضغط <kbd>Esc</kbd> للإغلاق</span><span>النتائج من مكتبة الموقع</span></div>
    <div class="search__results" id="search-results"></div>
  </div>
</div>

<script src="assets/jc.js" defer></script>
</body>
</html>
"""

# ---------- catalog for search + browse views ----------
seen, catalog = set(), []
def add(items, cat):
    for m in items:
        key = (m['media_type'], m['id'])
        if not m['poster']:
            continue
        if key in seen:
            for c in catalog:
                if (c['t'], c['id']) == key and cat not in c['c']:
                    c['c'].append(cat)
            continue
        seen.add(key)
        catalog.append({'t': m['media_type'], 'id': m['id'], 'n': m['title'],
                        'y': m['year'], 's': m['vote'], 'p': m['poster'], 'c': [cat]})
add(D['trending'], 'trending'); add(D['nowplaying'], 'movies'); add(D['topRated'], 'movies')
add(D['arabic'], 'arabic'); add(D['anime'], 'anime'); add(D['arabicTv'], 'series')
add(D['popularTv'], 'series')
add(D['action'], 'movies'); add(D['comedy'], 'movies'); add(D['upcoming'], 'popular'); add(D['animeTv'], 'anime')
for _name, _items in STUDIO_DATA.items():
    add(_items, 'studio')
CATALOG_JSON = json.dumps(catalog, ensure_ascii=False, separators=(',', ':'))

RAIL_TOP10 = rail([topcard(m, i+1) for i, m in enumerate(D['trending'][:10])], 'top10',
                  'توب 10 في مصر', 'الأكثر مشاهدة هذا الأسبوع', kicker='الأعلى رواجًا')
RAIL_NEW = rail([card(m, 'جديد') for m in D['nowplaying'][:12] if m['poster']], 'new',
                'أحدث الأفلام', 'إصدارات نزلت دلوقتي', kicker='جديد')
RAIL_SERIES = rail([card(m) for m in D['arabicTv'][:12] if m['poster']], 'series',
                   'مسلسلات عربية', 'حلقات جديدة كل أسبوع', kicker='مسلسلات')
RAIL_ARABIC = rail([card(m) for m in D['arabic'][:12] if m['poster']], 'arabic',
                   'سينما عربية', 'أفلام مصر والعالم العربي', kicker='عربي')
RAIL_ANIME = rail([card(m) for m in D['anime'][:12] if m['poster']], 'anime',
                  'كرتون وأنمي', 'مدبلج ومترجم', kicker='أنمي')
RAIL_POPULAR = rail([card(m) for m in D['topRated'][:12] if m['poster']], 'popular',
                    'الأعلى تقييمًا', 'أعمال مختارة بتقييم مرتفع', kicker='تقييمات')

GATE = """
<section class="gate" id="gate" role="dialog" aria-modal="true" aria-labelledby="gate-title" hidden>
  <button class="iconbtn gate__close" type="button" data-gate-close aria-label="إغلاق">
    <svg aria-hidden="true" width="17" height="17"><use href="#i-close"/></svg>
  </button>
  <div class="gate__shell">
    <span class="gate__brand"><img src="assets/brand/favicon.svg" alt="" width="24" height="24"><span>JUST CINEMA</span></span>
    <h1 id="gate-title">مين بيتفرج؟</h1>
    <p>اختار بروفايلك عشان نجهزلك عالمك السينمائي</p>
    <div class="gate__grid" id="gate-grid">
      <button class="gate__tile" type="button" data-profile="أدهم">
        <span class="avatar-init">أ</span><strong>أدهم</strong><span>البروفايل الرئيسي</span>
      </button>
      <button class="gate__tile" type="button" data-profile="أطفال">
        <span class="avatar-init" style="background:linear-gradient(140deg,#0ea5e9,#0c4a6e)">ط</span><strong>أطفال</strong><span>محتوى مناسب للأطفال</span>
      </button>
      <button class="gate__tile" type="button" data-profile="ضيف">
        <span class="avatar-init" style="background:linear-gradient(140deg,#f43f5e,#7f1d1d)">ض</span><strong>ضيف</strong><span>بدون سجل</span>
      </button>
      <a class="gate__tile gate__tile--add" href="my-profiles.html">
        <span class="avatar-init"><svg aria-hidden="true" width="22" height="22"><use href="#i-plus"/></svg></span>
        <strong>إنشاء بروفايل</strong><span>حد أقصى 5</span>
      </a>
    </div>
    <div class="gate__actions">
      <a class="btn btn--ghost btn--sm" href="my-profiles.html">إدارة البروفايلات<svg aria-hidden="true"><use href="#i-arrow-left"/></svg></a>
    </div>
    <span class="gate__note">اختيارك بيتحفظ على الجهاز، ومش هنسألك تاني غير لما تبدّل البروفايل.</span>
  </div>
</section>
"""

IDX_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {"@type": "Organization", "@id": f"{SITE}/#organization", "name": "جست سينما",
     "alternateName": ["Just Cinema", "JustCinema"], "url": f"{SITE}/",
     "logo": {"@type": "ImageObject", "@id": f"{SITE}/#logo", "url": f"{SITE}/assets/brand/icon-512.png",
              "width": 512, "height": 512, "caption": "شعار جست سينما"},
     "image": {"@id": f"{SITE}/#logo"}, "description": DESC},
    {"@type": "WebSite", "@id": f"{SITE}/#website", "url": f"{SITE}/", "name": "جست سينما",
     "alternateName": ["Just Cinema", "JustCinema"], "inLanguage": "ar",
     "publisher": {"@id": f"{SITE}/#organization"},
     "potentialAction": {"@type": "SearchAction",
        "target": {"@type": "EntryPoint", "urlTemplate": f"{SITE}/search?q={{search_term_string}}"},
        "query-input": "required name=search_term_string"}},
    {"@type": "CollectionPage", "@id": f"{SITE}/#webpage", "url": f"{SITE}/", "name": TITLE,
     "isPartOf": {"@id": f"{SITE}/#website"}, "inLanguage": "ar",
     "about": {"@id": f"{SITE}/#organization"}, "primaryImageOfPage": {"@id": f"{SITE}/#logo"}}
  ]
}
HERO_HEAD = f'<link rel="preload" as="image" href="{IMG}w1280{m0["backdrop"]}" fetchpriority="high">'

out = TPL
subs = {
    '{{HEAD}}': shell.head(TITLE, DESC, '/', IDX_LD, extra_head=HERO_HEAD),
    '{{SPRITE}}': shell.SPRITE, '{{HEADER}}': shell.header('home'),
    '{{GATE}}': GATE,
    '{{FOOTER}}': shell.footer(), '{{TABS}}': shell.tabs('home'),
    '{{TITLE}}': esc(TITLE), '{{DESC}}': esc(DESC), '{{SITE}}': SITE,
    '{{HERO_PRELOAD}}': f"{IMG}w1280{m0['backdrop']}",
    '{{HERO_SLIDES}}': "\n      ".join(slides),
    '{{HERO_TITLE}}': esc(m0['title']),
    '{{HERO_META}}': hero_meta,
    '{{HERO_DESC}}': esc(m0['overview'] or 'أحدث الإصدارات في مكان واحد، بجودة عالية وبدون إعلانات.'),
    '{{HERO_HREF}}': wh(m0),
    '{{HERO_DOTS}}': dots, '{{HERO_N}}': f"{len(HERO):02d}",
    '{{MOODS}}': mood_chips, '{{RESUME}}': resume_cards,
    '{{RAIL_TOP10}}': RAIL_TOP10, '{{RAIL_NEW}}': RAIL_NEW, '{{RAIL_SERIES}}': RAIL_SERIES,
    '{{RAIL_ARABIC}}': RAIL_ARABIC, '{{RAIL_ANIME}}': RAIL_ANIME, '{{RAIL_POPULAR}}': RAIL_POPULAR,
    '{{STUDIOS}}': studios, '{{LIVE}}': live,
}
for k, v in subs.items():
    out = out.replace(k, v)

catalog_tag = f'<script type="application/json" id="jc-catalog">{CATALOG_JSON}</script>\n'
hero_js = []
for m in HERO:
    kind = "مسلسل" if m['media_type'] == 'tv' else "فيلم"
    hero_js.append({
        'title': m['title'],
        'overview': m['overview'] or '',
        'href': wh(m),
        'meta': (f'<span class="score"><svg aria-hidden="true"><use href="#i-star"/></svg>{m["vote"]:.1f}</span>'
                 f'<i class="dot"></i><span>{m["year"]}</span><i class="dot"></i><span>{kind}</span>'
                 f'<i class="dot"></i><span class="tag">عربي</span>')
    })
hero_tag = '<script>window.__hero=' + json.dumps(hero_js, ensure_ascii=False, separators=(',', ':')) + ';</script>\n'
out = out.replace('<script src="assets/jc.js" defer></script>', catalog_tag + hero_tag + '<script src="assets/jc.js" defer></script>')

pathlib.Path('index.html').write_text(out, encoding='utf-8')
print('index.html', round(len(out.encode())/1024, 1), 'KB; catalog items:', len(catalog))

# =====================================================================
#  Inner pages — same shell, same components, own title/description/OG
# =====================================================================
WM = D['trending'][0]
wm_href = wh(WM)

WATCH_BODY = f"""<main id="main">
<div class="wrap">
  <nav class="crumbs" aria-label="مسار التصفح">
    <a href="index.html">الرئيسية</a><span class="sep">/</span>
    <a href="movies.html">أفلام</a><span class="sep">/</span>
    <span aria-current="page">{esc(WM['title'])}</span>
  </nav>

  <!-- المشغّل: نفس منطق hls.js الموجود عندك بيركّب نفسه جوه #jc-player -->
  <div class="stage" id="jc-player" data-src="" data-type="{WM['media_type']}" data-id="{WM['id']}" data-season="1" data-episode="1">
    <img src="{IMG}w1280{WM['backdrop']}" alt="" width="1280" height="720" fetchpriority="high" decoding="async">
    <div class="stage__overlay">
      <button class="stage__play" type="button" aria-label="تشغيل {esc(WM['title'])}">
        <svg aria-hidden="true"><use href="#i-play"/></svg>
      </button>
      <p class="stage__note">المشغّل بيبدأ من VidFast. لو الشاشة فضيت، جرّب سيرفر تاني من تحت.</p>
    </div>
    <iframe class="stage__frame" id="justcinema-player" title="المشغل"
            allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
            referrerpolicy="no-referrer" allowfullscreen hidden></iframe>
  </div>

  <div class="player-bar" id="player-bar">
    <div class="player-servers" role="group" aria-label="اختيار السيرفر">
      <button class="srv is-on" type="button" data-server="vidfast">VidFast<span class="srv__tag">افتراضي</span></button>
      <button class="srv" type="button" data-server="vidora">Vidora</button>
    </div>
    <button class="btn btn--ghost btn--sm" type="button" id="player-retry" hidden>جرّب VidFast</button>
    <p class="player-status" id="player-status" role="status">VidFast هو الافتراضي — دوس تشغيل.</p>
  </div>

  <div class="watch__grid">
    <div>
      <h1 class="watch__title">{esc(WM['title'])}</h1>
      <div class="watch__meta">
        <span class="score"><svg aria-hidden="true"><use href="#i-star"/></svg>{WM['vote']:.1f}</span>
        <i class="dot"></i><span>{esc(WM['year'])}</span>
        <i class="dot"></i><span>{"مسلسل" if WM['media_type']=='tv' else "فيلم"}</span>
        <i class="dot"></i><span class="tag">عربي</span><span class="tag">أكشن</span>
      </div>
      <p class="watch__desc">{esc(WM['overview'] or 'ملخص العمل يظهر هنا.')}</p>
      <div class="watch__actions">
        <button class="btn btn--primary" type="button"><svg aria-hidden="true"><use href="#i-play"/></svg>شاهد الآن</button>
        <button class="btn btn--ghost" type="button"><svg aria-hidden="true"><use href="#i-plus"/></svg>أضف لقائمتي</button>
        <button class="btn btn--ghost" type="button"><svg aria-hidden="true"><use href="#i-heart"/></svg>المفضلة</button>
        <button class="btn btn--ghost btn--icon" type="button" aria-label="مشاركة"><svg aria-hidden="true"><use href="#i-share"/></svg></button>
      </div>
    </div>
    <aside class="side">
      <div class="side__card">
        <h3>التفاصيل</h3>
        <dl>
          <div class="kv"><dt>السنة</dt><dd>{esc(WM['year'])}</dd></div>
          <div class="kv"><dt>النوع</dt><dd>{"مسلسل" if WM['media_type']=='tv' else "فيلم"}</dd></div>
          <div class="kv"><dt>التقييم</dt><dd>{WM['vote']:.1f} / 10</dd></div>
          <div class="kv"><dt>اللغة</dt><dd>عربي</dd></div>
          <div class="kv"><dt>الجودة</dt><dd>حتى 4K</dd></div>
        </dl>
      </div>
      <div class="side__card">
        <h3>من نفس المكتبة</h3>
        <div class="side__list">
          {"".join(f'<a class="side__item" href="{wh(m)}"><img src="{IMG}w92{m["poster"]}" alt="" width="42" height="60" loading="lazy"><span>{esc(m["title"])}</span></a>' for m in D['topRated'][1:5] if m['poster'])}
        </div>
      </div>
      <div class="side__card owner-only" hidden>
        <h3>مشكلة في التشغيل؟</h3>
        <p style="font-size:.84rem;color:var(--muted);line-height:1.8">بلّغنا وهنراجع العمل في أسرع وقت.</p>
        <a class="btn btn--ghost btn--sm" href="reports.html" style="margin-top:12px">إبلاغ<svg aria-hidden="true"><use href="#i-arrow-left"/></svg></a>
      </div>
    </aside>
  </div>
</div>

{rail([card(m) for m in D['popularTv'][1:13] if m['poster']], 'related', 'أعمال مشابهة', 'اختيارات قريبة من اللي بتشاهده', kicker='اقتراحات')}
</main>"""

WATCH_LD = {
    "@context": "https://schema.org",
    "@graph": [
        {"@type": "Movie", "@id": f"{SITE}/watch#movie", "name": WM['title'],
         "image": f"{IMG}w780{WM['poster']}", "description": WM['overview'] or '',
         "inLanguage": "ar",
         "datePublished": WM['year'],
         "aggregateRating": {"@type": "AggregateRating", "ratingValue": WM['vote'], "bestRating": 10, "ratingCount": 1}},
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "الرئيسية", "item": f"{SITE}/"},
            {"@type": "ListItem", "position": 2, "name": "أفلام", "item": f"{SITE}/movies"},
            {"@type": "ListItem", "position": 3, "name": WM['title'], "item": f"{SITE}/watch"}]}
    ]
}
pathlib.Path('watch.html').write_text(shell.page(
    f"مشاهدة {WM['title']} | جست سينما",
    f"شاهد {WM['title']} ({WM['year']}) على جست سينما بجودة عالية، مع أعمال مشابهة واختيارات على مزاجك.",
    "/watch", WATCH_BODY, active="movies", jsonld=WATCH_LD, catalog=catalog,
    extra_js='<script src="assets/player.js" defer></script>'), encoding='utf-8')

# ---------- cartoon.html ----------
CART = [m for m in (D['anime'] + D['animeTv'] + D['arabic'] + D['comedy']) if m['poster']]
seen_c, cart_items = set(), []
for m in CART:
    k = (m['media_type'], m['id'])
    if k in seen_c: continue
    seen_c.add(k); cart_items.append(m)
CART_BODY = f"""<main id="main">
  <section class="page-hero">
    <div class="wrap">
      <div class="page-hero__kicker">عالم الكرتون</div>
      <h1>كرتون وأنمي مدبلج</h1>
      <p>أفلام ومسلسلات كرتون وأنمي مدبلجة ومترجمة، مرتبة عشان توصل لأي حاجة بسرعة.</p>
      <div class="page-hero__stats" id="cartoon-filters">
        <a class="chip is-on" href="#all" data-filter="all"><svg aria-hidden="true"><use href="#i-spark"/></svg>الكل <b id="cartoon-count">{len(cart_items)}</b></a>
        <a class="chip" href="#movies" data-filter="movie"><svg aria-hidden="true"><use href="#i-film"/></svg>أفلام</a>
        <a class="chip" href="#series" data-filter="tv"><svg aria-hidden="true"><use href="#i-tv"/></svg>مسلسلات</a>
        <a class="chip" href="#anime" data-filter="anime"><svg aria-hidden="true"><use href="#i-spark"/></svg>أنمي</a>
      </div>
    </div>
  </section>
  <section class="sec section-pad">
    <div class="wrap">
      <div class="browse__grid" id="cartoon-grid">
        {"".join(f'<div class="cat-item" data-kind="{m["media_type"]}" data-anime="{"1" if (m in D["anime"] or m in D["animeTv"]) else "0"}">{card(m)}</div>' for m in cart_items[:40])}
      </div>
      <p class="empty" id="cartoon-empty" hidden>مفيش أعمال في القسم ده لسه.</p>
    </div>
  </section>
</main>"""
CART_LD = {"@context": "https://schema.org", "@type": "CollectionPage",
           "name": "كرتون وأنمي مدبلج | جست سينما",
           "description": "أفلام ومسلسلات كرتون وأنمي مدبلجة ومترجمة على جست سينما.",
           "url": f"{SITE}/cartoon", "inLanguage": "ar",
           "mainEntity": {"@type": "ItemList", "numberOfItems": len(cart_items),
                          "itemListElement": [{"@type": "ListItem", "position": i+1, "name": m['title']}
                                              for i, m in enumerate(cart_items[:12])]}}
pathlib.Path('cartoon.html').write_text(shell.page(
    "كرتون وأنمي مدبلج | جست سينما",
    "أفلام ومسلسلات كرتون وأنمي مدبلجة ومترجمة على جست سينما — اختيارات للأطفال والكبار، بجودة عالية وبدون إعلانات.",
    "/cartoon", CART_BODY, active="cartoon", jsonld=CART_LD, catalog=catalog,
    extra_js="""<script>
(function(){
  var grid=document.getElementById('cartoon-grid'); if(!grid) return;
  var items=[].slice.call(grid.querySelectorAll('.cat-item'));
  var chips=[].slice.call(document.querySelectorAll('[data-filter]'));
  var empty=document.getElementById('cartoon-empty'), count=document.getElementById('cartoon-count');
  function apply(f){
    var n=0;
    items.forEach(function(el){
      var kind=el.dataset.kind, anime=el.dataset.anime==='1';
      var show = f==='all' ? true : f==='anime' ? anime : kind===f;
      el.hidden=!show; if(show) n++;
    });
    chips.forEach(function(c){ c.classList.toggle('is-on', c.dataset.filter===f); });
    if(count) count.textContent=n;
    if(empty) empty.hidden = n>0;
  }
  function fromHash(){ var h=(location.hash||'').replace('#',''); return ['movies','series','anime','all'].indexOf(h)>=0?h:'all'; }
  var map={movies:'movie',series:'tv',anime:'anime',all:'all'};
  chips.forEach(function(c){ c.addEventListener('click', function(e){ e.preventDefault(); var k=c.dataset.filter;
    history.replaceState(null,'','#'+(k==='movie'?'movies':k==='tv'?'series':k));
    apply(k); }); });
  addEventListener('hashchange', function(){ apply(map[fromHash()]); });
  apply(map[fromHash()]);
})();
</script>"""), encoding='utf-8')

# ---------- profiles.html ----------
def history_card(m, pct, left):
    kind = "مسلسل" if m['media_type'] == 'tv' else "فيلم"
    href = wh(m)
    return f"""<article class="card">
  <a class="card__link" href="{href}">
    <div class="card__media">
      <img src="{poster(m['poster'])}" alt="" width="342" height="513" loading="lazy" decoding="async">
      <div class="card__play"><span><svg aria-hidden="true"><use href="#i-play"/></svg></span></div>
    </div>
  </a>
  <div class="card__body">
    <div class="card__title"><a href="{href}">{esc(m['title'])}</a></div>
    <div class="card__meta">متبقي {left}<i class="dot"></i>{kind}</div>
    <div class="progress-line"><i style="width:{pct}%"></i></div>
  </div>
</article>"""

HIST = [m for m in D['topRated'] if m['poster']][:12]
FAVS = [m for m in D['arabic'] if m['poster']][:12]
DONE = [m for m in D['popularTv'] if m['poster']][:12]
pcts = [62, 24, 78, 41, 15, 90, 33, 55, 12, 68, 47, 85]

PROF_BODY = f"""<main id="main">
  <div class="wrap">
    <section class="profile-head">
      <span class="avatar-init" aria-hidden="true">أ</span>
      <div>
        <h1>أدهم</h1>
        <div class="m">البروفايل الرئيسي · عضو من 2026</div>
      </div>
      <div class="profile-head__actions">
        <a class="btn btn--ghost btn--sm" href="my-profiles.html">إدارة البروفايلات<svg aria-hidden="true"><use href="#i-arrow-left"/></svg></a>
        <button class="btn btn--brand btn--sm" type="button">تعديل البروفايل</button>
      </div>
    </section>

    <div class="stats">
      <div class="stat"><b>{len(HIST) + len(DONE)}</b><span>عمل بدأته</span></div>
      <div class="stat"><b>37</b><span>ساعة مشاهدة</span></div>
      <div class="stat"><b>{len(FAVS)}</b><span>في المفضلة</span></div>
      <div class="stat"><b>4</b><span>قنوات مباشرة</span></div>
    </div>

    <section class="sec section-pad" id="library" aria-labelledby="lib-h">
      <div class="sec__head">
        <div>
          <div class="sec__kicker">مكتبتي</div>
          <h2 class="sec__title" id="lib-h">كمّل من حيث وقفت</h2>
        </div>
        <div class="seg" role="tablist" aria-label="عرض المكتبة">
          <button type="button" class="is-on" data-seg="history" role="tab" aria-selected="true">سجل المشاهدة</button>
          <button type="button" data-seg="favs" role="tab" aria-selected="false">المفضلة</button>
          <button type="button" data-seg="done" role="tab" aria-selected="false">شاهدته</button>
        </div>
      </div>
      <div class="browse__grid" id="seg-history">{"".join(history_card(m, pcts[i % len(pcts)], f"{10+i*4} دقيقة") for i, m in enumerate(HIST))}</div>
      <div class="browse__grid" id="seg-favs" hidden>{"".join(card(m) for m in FAVS)}</div>
      <div class="browse__grid" id="seg-done" hidden>{"".join(card(m) for m in DONE)}</div>
    </section>
  </div>
</main>"""

PROF_JS = """<script>
(function(){
  const tabs = [...document.querySelectorAll('[data-seg]')];
  const panels = { history: 'seg-history', favs: 'seg-favs', done: 'seg-done' };
  const hashMap = { '#history': 'history', '#favorites': 'favs', '#watched': 'done' };
  const hashOf = { history: '#history', favs: '#favorites', done: '#watched' };
  const show = (key, scroll) => {
    if (!panels[key]) key = 'history';
    tabs.forEach(x => { const on = x.dataset.seg === key; x.classList.toggle('is-on', on); x.setAttribute('aria-selected', on); });
    Object.entries(panels).forEach(([k, id]) => { const el = document.getElementById(id); if (el) el.hidden = k !== key; });
    if (scroll) document.getElementById('library')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  tabs.forEach(b => b.addEventListener('click', () => {
    const key = b.dataset.seg;
    history.replaceState(null, '', hashOf[key] || '#history');
    show(key, false);
  }));
  const fromHash = () => hashMap[location.hash] || 'history';
  addEventListener('hashchange', () => show(fromHash(), true));
  show(fromHash(), false);
})();
</script>
"""
pathlib.Path('profiles.html').write_text(shell.page(
    "سجل المشاهدة والمفضلة | جست سينما",
    "مساحتك على جست سينما: كمّل من حيث وقفت، راجع سجل المشاهدة، وافتح المفضلة في مكان واحد.",
    "/profiles", PROF_BODY, active="me", robots="noindex, follow",
    catalog=catalog, extra_js=PROF_JS), encoding='utf-8')
print('pages written')

# ---------- my-profiles.html ----------
MP_BODY = """<main id="main">
<div class="wrap">
  <section class="page-hero">
    <div class="page-hero__kicker">مساحتك</div>
    <h1>بروفايلاتي</h1>
    <p>كل بروفايل له سجل مشاهدة وترشيحات لوحده — مناسب للبيت كله.</p>
  </section>

  <section class="sec section-pad">
    <div class="tiles">
      <a class="profile-tile" href="profiles.html">
        <span class="avatar-init">أ</span><strong>أدهم</strong><span>البروفايل الرئيسي</span>
      </a>
      <a class="profile-tile" href="profiles.html">
        <span class="avatar-init" style="background:linear-gradient(140deg,#0ea5e9,#0c4a6e)">ط</span><strong>أطفال</strong><span>محتوى مناسب للأطفال</span>
      </a>
      <a class="profile-tile" href="profiles.html">
        <span class="avatar-init" style="background:linear-gradient(140deg,#f43f5e,#7f1d1d)">ض</span><strong>ضيف</strong><span>بدون سجل</span>
      </a>
      <button class="profile-tile" type="button">
        <span class="avatar-init" style="background:rgba(255,255,255,.08);border-style:dashed">
          <svg aria-hidden="true" width="22" height="22"><use href="#i-plus"/></svg>
        </span>
        <strong>إنشاء بروفايل</strong><span>حد أقصى 5 بروفايلات</span>
      </button>
    </div>
  </section>

  <section class="sec section-pad">
    <div class="panel">
      <h2><svg aria-hidden="true" width="17" height="17"><use href="#i-user"/></svg>إدارة البروفايلات</h2>
      <div class="table-wrap">
        <table class="data">
          <thead><tr><th>البروفايل</th><th>النوع</th><th>آخر مشاهدة</th><th>أعمال</th><th></th></tr></thead>
          <tbody>
            <tr><td>أدهم</td><td>بالغ</td><td>اليوم</td><td>24</td><td><a class="btn btn--ghost btn--sm" href="profiles.html">فتح</a></td></tr>
            <tr><td>أطفال</td><td>أطفال</td><td>أمس</td><td>9</td><td><a class="btn btn--ghost btn--sm" href="profiles.html">فتح</a></td></tr>
            <tr><td>ضيف</td><td>ضيف</td><td>—</td><td>0</td><td><a class="btn btn--ghost btn--sm" href="profiles.html">فتح</a></td></tr>
          </tbody>
        </table>
      </div>
    </div>

    <div class="panel" style="margin-top:16px">
      <h2>إعدادات سريعة</h2>
      <div class="grid-2">
        <label class="field">لغة الموقع
          <select><option>العربية</option><option>English</option></select>
        </label>
        <label class="field">الجودة الافتراضية
          <select><option>تلقائي</option><option>1080p</option><option>720p</option><option>480p</option></select>
        </label>
      </div>
    </div>
  </section>
</div>
</main>"""
pathlib.Path('my-profiles.html').write_text(shell.page(
    "البروفايلات | جست سينما",
    "اختار أو أنشئ بروفايل على جست سينما، وكل بروفايل بسجله وترشيحاته.",
    "/my-profiles", MP_BODY, active="me", robots="noindex, follow", catalog=catalog), encoding='utf-8')

# ---------- party.html ----------
PARTY_BODY = f"""<main id="main">
<div class="wrap">
  <section class="page-hero">
    <div class="page-hero__kicker">مع أصحابك</div>
    <h1>مشاهدة جماعية</h1>
    <p>اعمل غرفة، ابعت الكود لأصحابك، واتفرجوا على نفس العمل في نفس اللحظة.</p>
  </section>

  <section class="sec section-pad">
    <div class="room">
      <div>
        <div class="stage" style="max-width:none">
          <img src="{IMG}w1280{HERO[1]['backdrop']}" alt="" width="1280" height="720" loading="lazy" decoding="async">
          <div class="stage__overlay">
            <button class="stage__play" type="button" aria-label="بدء الغرفة"><svg aria-hidden="true"><use href="#i-play"/></svg></button>
            <p class="stage__note">مساحة المشغّل — نفس سكربت التشغيل بيمسك العنصر ده.</p>
          </div>
        </div>
        <div class="panel" style="margin-top:16px">
          <h2>ابدأ غرفة</h2>
          <div class="row-2">
            <label class="field">اسمك في الغرفة<input type="text" value="أدهم"></label>
            <label class="field">كود الغرفة (للانضمام)<input type="text" placeholder="مثال: JC-4821"></label>
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px">
            <button class="btn btn--brand btn--sm" type="button">إنشاء غرفة</button>
            <button class="btn btn--ghost btn--sm" type="button">انضمام بكود</button>
          </div>
        </div>
      </div>
      <aside class="panel">
        <h2>في الغرفة <span class="status status--new">مباشر</span></h2>
        <div class="chat">
          <div><b>أدهم</b>بدأت الغرفة، مستنيين الباقي</div>
          <div><b>سارة</b>داخلة دلوقتي</div>
          <div><b>كريم</b>ثانية واحدة أفتح اللابتوب</div>
        </div>
        <div class="field" style="margin-top:12px">
          <input type="text" placeholder="اكتب رسالة…">
        </div>
      </aside>
    </div>
  </section>
</div>
</main>"""
pathlib.Path('party.html').write_text(shell.page(
    "مشاهدة جماعية | جست سينما",
    "اتفرجوا سوا على جست سينما — غرفة مشاهدة جماعية بتزامن مع أصحابك.",
    "/party", PARTY_BODY, active="home", robots="noindex, follow", catalog=catalog), encoding='utf-8')
print('my-profiles + party ok')

# ---------- reports.html ----------
REP_ROWS = [
    ("مشاهدة فيلم X واقفة عند 40%", "تشغيل", "new", "منذ ساعتين"),
    ("الصوت مش متزامن في مسلسل Y", "جودة", "new", "منذ 5 ساعات"),
    ("بوستر غلط لعمل في سينما عربية", "بيانات", "wait", "أمس"),
    ("قناة مباشرة بتفصل كل شوية", "بث", "done", "أمس"),
    ("الترجمة مش ظاهرة على iOS", "ترجمة", "done", "منذ يومين"),
]
REP_BODY = f"""<main id="main">
<div class="wrap">
  <section class="page-hero">
    <div class="page-hero__kicker">لوحة الأونر</div>
    <h1>سجل البلاغات</h1>
    <p>بلاغات المستخدمين عن التشغيل والجودة والبيانات، مع حالتها وآخر تحديث.</p>
  </section>

  <div class="gate-note"><svg aria-hidden="true" width="16" height="16"><use href="#i-info"/></svg>الصفحة دي للأونر بس — سجّل الدخول بحساب الأونر عشان تشوف البيانات الحقيقية.</div>

  <section class="sec section-pad">
    <div class="kpis" style="margin-bottom:16px">
      <div class="kpi"><b>5</b><span>بلاغات مفتوحة</span></div>
      <div class="kpi"><b>2</b><span>اتحلت النهاردة</span></div>
      <div class="kpi"><b>1.4 س</b><span>متوسط وقت الحل</span></div>
      <div class="kpi"><b>تشغيل</b><span>أكتر نوع بلاغ</span></div>
    </div>

    <div class="panel">
      <h2>آخر البلاغات</h2>
      <div class="table-wrap">
        <table class="data">
          <thead><tr><th>البلاغ</th><th>النوع</th><th>الحالة</th><th>التاريخ</th><th></th></tr></thead>
          <tbody>
            {"".join(f'<tr><td>{r[0]}</td><td>{r[1]}</td><td><span class="status status--{r[2]}">{"جديد" if r[2]=="new" else "قيد المراجعة" if r[2]=="wait" else "اتحل"}</span></td><td>{r[3]}</td><td><button class="btn btn--ghost btn--sm" type="button">فتح</button></td></tr>' for r in REP_ROWS)}
          </tbody>
        </table>
      </div>
    </div>
  </section>
</div>
</main>"""
pathlib.Path('reports.html').write_text(shell.page(
    "سجل البلاغات | جست سينما", "بلاغات المستخدمين عن التشغيل والجودة والبيانات — للأونر فقط.",
    "/reports", REP_BODY, active="home", robots="noindex, nofollow", catalog=catalog), encoding='utf-8')

# ---------- analytics.html ----------
SECTIONS = [("أفلام", 46), ("مسلسلات", 31), ("كرتون وأنمي", 12), ("قنوات مباشرة", 7), ("سينما عربية", 4)]
AN_BODY = f"""<main id="main">
<div class="wrap">
  <section class="page-hero">
    <div class="page-hero__kicker">لوحة الأونر</div>
    <h1>الإحصائيات</h1>
    <p>نظرة سريعة على المشاهدة والزيارات وتوزيع الأقسام.</p>
  </section>

  <div class="gate-note"><svg aria-hidden="true" width="16" height="16"><use href="#i-info"/></svg>الصفحة دي للأونر بس — الأرقام تحت نموذج للشكل، والبيانات الحقيقية بتيجي من Supabase.</div>

  <section class="sec section-pad">
    <div class="kpis">
      <div class="kpi"><b>12,480</b><span>مشاهدة الأسبوع</span></div>
      <div class="kpi"><b>3,214</b><span>زائر</span></div>
      <div class="kpi"><b>6:12</b><span>متوسط الجلسة</span></div>
      <div class="kpi"><b>68%</b><span>موبايل</span></div>
      <div class="kpi"><b>24</b><span>عمل مضافة</span></div>
      <div class="kpi"><b>4</b><span>قنوات مباشرة</span></div>
    </div>

    <div class="grid-2" style="margin-top:16px">
      <div class="panel">
        <h2>المشاهدات حسب القسم</h2>
        <div class="bars">
          {"".join(f'<div class="bar-row"><span>{n}</span><div class="bar"><i style="width:{v}%"></i></div><b>{v}%</b></div>' for n, v in SECTIONS)}
        </div>
      </div>
      <div class="panel">
        <h2>أكثر الأعمال مشاهدة</h2>
        <div class="table-wrap" style="border:0">
          <table class="data" style="min-width:0">
            <thead><tr><th>العمل</th><th>مشاهدات</th></tr></thead>
            <tbody>
              {"".join(f'<tr><td>{esc(m["title"])}</td><td>{1240 - i*137}</td></tr>' for i, m in enumerate(D["trending"][:5]))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </section>
</div>
</main>"""
pathlib.Path('analytics.html').write_text(shell.page(
    "الإحصائيات | جست سينما", "إحصائيات المشاهدة والزيارات وتوزيع الأقسام — للأونر فقط.",
    "/analytics", AN_BODY, active="home", robots="noindex, nofollow", catalog=catalog), encoding='utf-8')

# ---------- admin.html ----------
ADM_BODY = f"""<main id="main">
<div class="wrap">
  <section class="page-hero">
    <div class="page-hero__kicker">لوحة الأونر</div>
    <h1>لوحة التحكم</h1>
    <p>إضافة القنوات، مكتبة الأعمال ومصادرها، الحسابات، ونقاط التقييم.</p>
  </section>

  <div class="gate-note"><svg aria-hidden="true" width="16" height="16"><use href="#i-info"/></svg>الدخول مقصور على الأونر — الشكل ده للعرض، والوظائف بتتربط بنفس دوال Supabase اللي عندك.</div>

  <section class="sec section-pad">
    <div class="grid-2">
      <div class="panel">
        <h2>إضافة قناة بث مباشر</h2>
        <div class="field"><label>اسم القناة<input type="text" placeholder="مثال: قناة الأفلام"></label></div>
        <div class="field" style="margin-top:10px"><label>رابط .m3u8<input type="url" placeholder="https://…/stream.m3u8"></label></div>
        <div class="field" style="margin-top:10px"><label>التصنيف
          <select><option>أفلام</option><option>مسلسلات</option><option>رياضة</option><option>أخبار</option></select></label>
        </div>
        <button class="btn btn--brand btn--sm" type="button" style="margin-top:14px">إضافة القناة</button>
      </div>

      <div class="panel">
        <h2>مكتبة الأعمال</h2>
        <div class="table-wrap">
          <table class="data" style="min-width:0">
            <thead><tr><th>العمل</th><th>المصدر</th><th>الحالة</th></tr></thead>
            <tbody>
              {"".join(f'<tr><td>{esc(m["title"])}</td><td>TMDB</td><td><span class="status status--done">جاهز</span></td></tr>' for m in D["topRated"][:4])}
              <tr><td>عمل مخصص (مكتبة JustCinema)</td><td>رابط خارجي</td><td><span class="status status--wait">مراجعة</span></td></tr>
            </tbody>
          </table>
        </div>
        <button class="btn btn--ghost btn--sm" type="button" style="margin-top:14px">إضافة عمل</button>
      </div>

      <div class="panel">
        <h2>حسابات المستخدمين</h2>
        <div class="table-wrap">
          <table class="data" style="min-width:0">
            <thead><tr><th>الحساب</th><th>الدور</th><th>آخر دخول</th></tr></thead>
            <tbody>
              <tr><td>adham@…</td><td><span class="status status--new">Owner</span></td><td>النهاردة</td></tr>
              <tr><td>user2@…</td><td><span class="status status--wait">مستخدم</span></td><td>أمس</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="panel">
        <h2>نقاط تقييم السيرفرات</h2>
        <div class="bars">
          <div class="bar-row"><span>سيرفر 1</span><div class="bar"><i style="width:92%"></i></div><b>92</b></div>
          <div class="bar-row"><span>سيرفر 2</span><div class="bar"><i style="width:74%"></i></div><b>74</b></div>
          <div class="bar-row"><span>سيرفر 3</span><div class="bar"><i style="width:41%"></i></div><b>41</b></div>
        </div>
      </div>
    </div>
  </section>
</div>
</main>"""
pathlib.Path('admin.html').write_text(shell.page(
    "لوحة التحكم | جست سينما", "لوحة تحكم الموقع: قنوات، مكتبة، حسابات وتقييم سيرفرات — للأونر فقط.",
    "/admin", ADM_BODY, active="home", robots="noindex, nofollow", catalog=catalog), encoding='utf-8')
print('reports + analytics + admin ok')

# =====================================================================
#  Prerendered per-title pages: watch-<id>.html (real title/desc/OG/JSON-LD)
# =====================================================================
def prerender_body(m):
    kind = "مسلسل" if m['media_type'] == 'tv' else "فيلم"
    related = [x for x in D['trending'] + D['topRated'] if x['poster'] and x['id'] != m['id']][:12]
    score = (f'<span class="score"><svg aria-hidden="true"><use href="#i-star"/></svg>{m["vote"]:.1f}</span>'
             if m['vote'] else '')
    return f"""<main id="main">
<div class="wrap">
  <nav class="crumbs" aria-label="مسار التصفح">
    <a href="index.html">الرئيسية</a><span class="sep">/</span>
    <a href="movies.html">{"مسلسلات" if m['media_type']=='tv' else "أفلام"}</a><span class="sep">/</span>
    <span aria-current="page">{esc(m['title'])}</span>
  </nav>

  <!-- المشغّل: نفس منطق hls.js الحالي بيركّب نفسه جوه #jc-player -->
  <div class="stage" id="jc-player" data-type="{m['media_type']}" data-id="{m['id']}" data-season="1" data-episode="1">
    <img src="{IMG}w1280{m['backdrop']}" alt="" width="1280" height="720" fetchpriority="high" decoding="async">
    <div class="stage__overlay">
      <button class="stage__play" type="button" aria-label="تشغيل {esc(m['title'])}">
        <svg aria-hidden="true"><use href="#i-play"/></svg>
      </button>
      <p class="stage__note">المشغّل بيبدأ من VidFast. لو الشاشة فضيت، جرّب سيرفر تاني من تحت.</p>
    </div>
    <iframe class="stage__frame" id="justcinema-player" title="المشغل"
            allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
            referrerpolicy="no-referrer" allowfullscreen hidden></iframe>
  </div>

  <div class="player-bar" id="player-bar">
    <div class="player-servers" role="group" aria-label="اختيار السيرفر">
      <button class="srv is-on" type="button" data-server="vidfast">VidFast<span class="srv__tag">افتراضي</span></button>
      <button class="srv" type="button" data-server="vidora">Vidora</button>
    </div>
    <button class="btn btn--ghost btn--sm" type="button" id="player-retry" hidden>جرّب VidFast</button>
    <p class="player-status" id="player-status" role="status">VidFast هو الافتراضي — دوس تشغيل.</p>
  </div>

  <div class="watch__grid">
    <div>
      <h1 class="watch__title">{esc(m['title'])}</h1>
      <div class="watch__meta">
        {score}<i class="dot"></i><span>{esc(m['year'])}</span><i class="dot"></i><span>{kind}</span>
        <i class="dot"></i><span class="tag">عربي</span>
      </div>
      <p class="watch__desc">{esc(m['overview'] or 'ملخص العمل يظهر هنا.')}</p>
      <div class="watch__actions">
        <button class="btn btn--primary" type="button"><svg aria-hidden="true"><use href="#i-play"/></svg>شاهد الآن</button>
        <button class="btn btn--ghost" type="button"><svg aria-hidden="true"><use href="#i-plus"/></svg>أضف لقائمتي</button>
        <button class="btn btn--ghost" type="button"><svg aria-hidden="true"><use href="#i-heart"/></svg>المفضلة</button>
        <button class="btn btn--ghost btn--icon" type="button" aria-label="مشاركة"><svg aria-hidden="true"><use href="#i-share"/></svg></button>
      </div>
    </div>
    <aside class="side">
      <div class="side__card">
        <h3>التفاصيل</h3>
        <dl>
          <div class="kv"><dt>السنة</dt><dd>{esc(m['year'])}</dd></div>
          <div class="kv"><dt>النوع</dt><dd>{kind}</dd></div>
          <div class="kv"><dt>التقييم</dt><dd>{m['vote']:.1f} / 10</dd></div>
          <div class="kv"><dt>اللغة</dt><dd>عربي</dd></div>
          <div class="kv"><dt>الجودة</dt><dd>حتى 4K</dd></div>
        </dl>
      </div>
      <div class="side__card">
        <h3>من نفس المكتبة</h3>
        <div class="side__list">
          {"".join(f'<a class="side__item" href="{wh(x)}"><img src="{IMG}w92{x["poster"]}" alt="" width="42" height="60" loading="lazy"><span>{esc(x["title"])}</span></a>' for x in related[1:5])}
        </div>
      </div>
      <div class="side__card owner-only" hidden>
        <h3>مشكلة في التشغيل؟</h3>
        <p style="font-size:.84rem;color:var(--muted);line-height:1.8">بلّغنا وهنراجع العمل في أسرع وقت.</p>
        <a class="btn btn--ghost btn--sm" href="reports.html" style="margin-top:12px">إبلاغ<svg aria-hidden="true"><use href="#i-arrow-left"/></svg></a>
      </div>
    </aside>
  </div>
</div>

{rail([card(x) for x in related], 'related', 'أعمال مشابهة', 'اختيارات قريبة من اللي بتشاهده', kicker='اقتراحات')}
</main>"""

def prerender_ld(m):
    kind = "TVSeries" if m['media_type'] == 'tv' else "Movie"
    node = {"@type": kind, "@id": f"{SITE}/watch-{m['id']}.html#work", "name": m['title'],
            "image": f"{IMG}w780{m['poster']}", "description": m['overview'] or '',
            "inLanguage": "ar", "url": f"{SITE}/watch-{m['id']}.html"}
    if m['year']:
        node["datePublished"] = m['year']
    if m['vote']:
        node["aggregateRating"] = {"@type": "AggregateRating", "ratingValue": m['vote'],
                                   "bestRating": 10, "ratingCount": 1}
    return {"@context": "https://schema.org", "@graph": [
        node,
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "الرئيسية", "item": f"{SITE}/"},
            {"@type": "ListItem", "position": 2, "name": "أفلام" if m['media_type'] != 'tv' else "مسلسلات",
             "item": f"{SITE}/{'movies' if m['media_type'] != 'tv' else 'series'}"},
            {"@type": "ListItem", "position": 3, "name": m['title'], "item": f"{SITE}/watch-{m['id']}.html"}]}
    ]}

made = 0
for m in catalog:
    kind = "مسلسل" if m['t'] == 'tv' else "فيلم"
    title = f"مشاهدة {m['n']} ({m['y']}) | جست سينما" if m['y'] else f"مشاهدة {m['n']} | جست سينما"
    desc = f"شاهد {m['n']} على جست سينما بجودة عالية — {kind} {m['y']}، مع أعمال مشابهة واختيارات على مزاجك."
    item = next((x for x in (D['trending'] + D['topRated'] + D['nowplaying'] + D['arabic']
                 + D['anime'] + D['arabicTv'] + D['popularTv'] + D['animeTv'] + D['comedy'] + D['action'] + D['upcoming']
                 + [x for _v in STUDIO_DATA.values() for x in _v])
                 if x['id'] == m['id'] and x['media_type'] == m['t']), None)
    if not item:
        continue
    pathlib.Path(f"watch-{m['id']}.html").write_text(shell.page(
        title, desc, f"/watch-{m['id']}.html", prerender_body(item),
        active="movies" if m['t'] != 'tv' else "series",
        jsonld=prerender_ld(item), catalog=catalog,
        extra_js='<script src="assets/player.js" defer></script>'), encoding='utf-8')
    made += 1
print('prerendered titles:', made)

# =====================================================================
#  Catalog pages — every nav / footer / "عرض الكل" target is a real page
# =====================================================================
def uniq(items):
    seen, out = set(), []
    for m in items:
        k = (m['media_type'], m['id'])
        if k in seen or not m['poster']:
            continue
        seen.add(k); out.append(m)
    return out

MOVIES  = uniq(D['nowplaying'] + D['topRated'] + D['action'])
SERIES  = uniq(D['arabicTv'] + D['popularTv'])
ANIME   = uniq(D['anime'])
ARABIC  = uniq(D['arabic'])
NEW     = uniq(D['nowplaying'])
POPULAR = uniq(D['upcoming'] + D['topRated'])
TOP10   = uniq(D['trending'])[:10]
RELATED = uniq(D['topRated'] + D['trending'])[:24]

def catalog_body(h1, kicker, sub, items, chips=(), top10=False):
    chip_html = "".join(f'<a class="chip{" is-on" if i == 0 else ""}" href="#"><svg aria-hidden="true"><use href="#i-spark"/></svg>{esc(c)}</a>'
                        for i, c in enumerate(chips))
    if top10:
        grid = "".join(topcard(m, i + 1) for i, m in enumerate(items))
        return f"""<main id="main">
  <section class="page-hero"><div class="wrap">
    <div class="page-hero__kicker">{esc(kicker)}</div>
    <h1>{esc(h1)}</h1>
    <p>{esc(sub)}</p>
    <div class="page-hero__stats"><span class="chip is-on">{len(items)} عمل</span>{chip_html}</div>
  </div></section>
  <section class="sec section-pad"><div class="wrap">
    <div class="rail" style="flex-wrap:wrap;overflow:visible;margin:0;padding:0;gap:clamp(12px,1.6vw,20px)">{grid}</div>
  </div></section>
</main>"""
    grid = "".join(card(m) for m in items)
    return f"""<main id="main">
  <section class="page-hero"><div class="wrap">
    <div class="page-hero__kicker">{esc(kicker)}</div>
    <h1>{esc(h1)}</h1>
    <p>{esc(sub)}</p>
    <div class="page-hero__stats"><span class="chip is-on">{len(items)} عمل</span>{chip_html}</div>
  </div></section>
  <section class="sec section-pad"><div class="wrap">
    <div class="browse__grid">{grid}</div>
  </div></section>
</main>"""

CATALOG_PAGES = [
    ("movies.html", "movies", "أفلام", "أفلام", "أحدث الأفلام وأشهرها، مرتبة حسب ما الناس بتتفرج عليه.",
     MOVIES, ("الكل", "أكشن", "كوميدي", "دراما")),
    ("series.html", "series", "مسلسلات", "مسلسلات", "مسلسلات عربية وأجنبية، وحلقات جديدة كل أسبوع.",
     SERIES, ("الكل", "عربي", "أجنبي")),
    ("anime.html", "anime", "كرتون وأنمي", "أنمي", "أنمي وكرتون مدبلج ومترجم، أفلام ومسلسلات.",
     ANIME, ("الكل", "مدبلج", "مترجم")),
    ("arabic.html", "arabic", "سينما عربية", "عربي", "أفلام مصر والعالم العربي، من الكلاسيكي للحديث.",
     ARABIC, ("الكل", "مصر", "خليجي", "لبناني")),
    ("new.html", "new", "أحدث الإضافات", "جديد", "آخر ما انضاف للمكتبة، أول بأول.",
     NEW, ("الكل", "أفلام", "مسلسلات")),
    ("popular.html", "popular", "الأكثر شعبية", "شائع", "اللي الناس بتتفرج عليه أكتر دلوقتي.",
     POPULAR, ("الكل", "أفلام", "مسلسلات")),
    ("related.html", "related", "أعمال مشابهة", "اقتراحات", "اختيارات قريبة من اللي بتشاهده، على مزاجك.",
     RELATED, ("الكل", "نفس التصنيف", "نفس الاستوديو")),
]

for slug, active, h1, kicker, sub, items, chips in CATALOG_PAGES:
    title = f"{h1} | جست سينما"
    desc = f"{sub} على جست سينما — {len(items)} عمل بجودة عالية وبدون إعلانات."
    pathlib.Path(slug).write_text(shell.page(
        title, desc, "/" + slug.replace('.html', ''),
        catalog_body(h1, kicker, sub, items, chips), active=active,
        jsonld={"@context": "https://schema.org", "@type": "CollectionPage",
                "name": title, "description": desc, "url": f"{SITE}/{slug.replace('.html','')}",
                "inLanguage": "ar",
                "mainEntity": {"@type": "ItemList", "numberOfItems": len(items),
                               "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": m['title']}
                                                   for i, m in enumerate(items[:15])]}},
        catalog=catalog), encoding='utf-8')

# top 10 page
pathlib.Path('top10.html').write_text(shell.page(
    "توب 10 في مصر | جست سينما",
    "الأكثر مشاهدة هذا الأسبوع في مصر على جست سينما — توب 10 متجدد.",
    "/top10", catalog_body("توب 10 في مصر", "الأعلى رواجًا",
                           "الأكثر مشاهدة هذا الأسبوع، متجدد كل أسبوع.", TOP10, top10=True),
    active="home",
    jsonld={"@context": "https://schema.org", "@type": "ItemList",
            "name": "توب 10 في مصر — جست سينما", "numberOfItems": len(TOP10),
            "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": m['title'],
                                 "url": f"{SITE}/{wh(m)}"} for i, m in enumerate(TOP10)]},
    catalog=catalog), encoding='utf-8')

# live.html
LIVE_GRID = "".join(f"""<div class="live">
  <a class="live__link" href="live.html?ch={i}">
    <div class="live__media" style="--h:{h}">
      <span class="live__logo">{esc(l)}</span>
      <span class="live__badge"><i class="live__pulse"></i>مباشر</span>
    </div>
  </a>
  <div class="live__name">{esc(n)}</div><div class="live__meta">{esc(s)}</div>
</div>""" for i, (l, n, s, h) in enumerate(CHANNELS))
pathlib.Path('live.html').write_text(shell.page(
    "قنوات مباشرة أونلاين | جست سينما",
    "قنوات أفلام ومسلسلات ورياضة وأخبار مباشرة على جست سينما، تشتغل داخل المتصفح بدون تطبيق.",
    "/live", f"""<main id="main">
  <section class="page-hero"><div class="wrap">
    <div class="page-hero__kicker">بث مباشر</div>
    <h1>قنوات مباشرة</h1>
    <p>شغّل القناة داخل الموقع بدون تطبيق. القنوات بتتحدث من لوحة التحكم.</p>
    <div class="page-hero__stats"><span class="chip is-on">{len(CHANNELS)} قنوات</span>
      <span class="chip"><svg aria-hidden="true"><use href="#i-live"/></svg>مباشر</span></div>
  </div></section>
  <section class="sec section-pad"><div class="wrap">
    <div class="browse__grid" style="grid-template-columns:repeat(auto-fill,minmax(180px,1fr))">{LIVE_GRID}</div>
  </div></section>
</main>""", active="live", catalog=catalog), encoding='utf-8')

# about / privacy / terms
def text_page(slug, active, h1, kicker, blocks):
    body = f"""<main id="main">
  <section class="page-hero"><div class="wrap">
    <div class="page-hero__kicker">{esc(kicker)}</div>
    <h1>{esc(h1)}</h1>
  </div></section>
  <section class="sec section-pad"><div class="wrap">
    <div class="panel">{blocks}</div>
  </div></section>
</main>"""
    return body

ABOUT = """<h2>عن الموقع</h2>
<p style="color:#cfc9da;line-height:1.9">جست سينما مكتبة سينمائية عربية: أفلام ومسلسلات وأنمي وكرتون وقنوات مباشرة، في مكان واحد وبدون إعلانات. الموقع بيجمع بيانات الأعمال من TMDB، وبيخليك تختار بروفايل وتحفظ اللي بتشوفه وتكمّل من حيث وقفت.</p>
<h2 style="margin-top:22px">إزاي بيشتغل</h2>
<ul style="color:#cfc9da;line-height:2;padding-inline-start:20px">
<li>البروفايلات بتخلي كل فرد في البيت له سجله وترشيحاته.</li>
<li>المكتبة بتتحدث من لوحة التحكم، والقنوات بتتضاف من نفس المكان.</li>
<li>مشاهدة جماعية بتخليك تتفرج مع أصحابك على نفس العمل.</li>
</ul>"""
PRIVACY = """<h2>الخصوصية</h2>
<p style="color:#cfc9da;line-height:1.9">الموقع بيحفظ حاجات بسيطة على جهازك: البروفايل المختار، سجل المشاهدة، والمفضلة. الحاجات دي بتفضل على جهازك وبتقدر تمسحها في أي وقت من إعدادات المتصفح.</p>
<h2 style="margin-top:22px">الحساب</h2>
<p style="color:#cfc9da;line-height:1.9">لو سجّلت دخول، الحساب بيتحفظ عند مزود الخدمة اللي بيشغل الدخول، وبيستخدم بس عشان تعرف ترجع لسجلك من أي جهاز.</p>
<h2 style="margin-top:22px">الإعلانات</h2>
<p style="color:#cfc9da;line-height:1.9">الموقع نفسه مش بيعرض إعلانات. بعض سيرفرات التشغيل الخارجية ممكن تعرض إعلانات من عندها، وإحنا بنختار السيرفرات الأنضف.</p>"""
TERMS = """<h2>الشروط</h2>
<p style="color:#cfc9da;line-height:1.9">الموقع بيعرض بيانات الأعمال (أسماء، بوسترات، ملخصات) من TMDB. المحتوى نفسه ملك أصحابه، والموقع مش بيدّعي ملكية أي عمل.</p>
<h2 style="margin-top:22px">الاستخدام</h2>
<ul style="color:#cfc9da;line-height:2;padding-inline-start:20px">
<li>ممنوع استخدام الموقع لأي غرض غير قانوني.</li>
<li>البروفايلات والإعدادات مسؤولية صاحب الحساب.</li>
<li>بنغيّر أو نوقف أي جزء من الخدمة وقت ما نحتاج.</li>
</ul>
<h2 style="margin-top:22px">البلاغات</h2>
<p style="color:#cfc9da;line-height:1.9">لو فيه عمل بيخصك وعايزه يتشال، ابعتلنا وهنراجعه.</p>"""
for slug, active, h1, kicker, blocks, t, d in [
    ("about.html", "home", "عن الموقع", "جست سينما", ABOUT,
     "عن جست سينما | أفلام ومسلسلات وقنوات مباشرة",
     "جست سينما — مكتبة أفلام ومسلسلات وأنمي وقنوات مباشرة، بروفايلات لكل فرد في البيت، وبدون إعلانات."),
    ("privacy.html", "home", "الخصوصية", "قانوني", PRIVACY,
     "الخصوصية | جست سينما",
     "إيه اللي بيتحفظ على جهازك في جست سينما، وإيه اللي بيتحفظ في حسابك، وإزاي تمسحه."),
    ("terms.html", "home", "الشروط", "قانوني", TERMS,
     "الشروط | جست سينما",
     "شروط استخدام جست سينما: المحتوى، الاستخدام، والبلاغات."),
]:
    pathlib.Path(slug).write_text(shell.page(
        t, d, "/" + slug.replace('.html', ''), text_page(slug, active, h1, kicker, blocks),
        active=active, catalog=catalog), encoding='utf-8')

# sitemaps, regenerated every build
def sitemap(name, locs):
    urls = "\n".join(f"  <url><loc>{l}</loc><changefreq>weekly</changefreq><priority>{p}</priority></url>" for l, p in locs)
    pathlib.Path(name).write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + urls + '\n</urlset>\n', encoding='utf-8')

main_locs = [(f"{SITE}/", "1.0")] + [(f"{SITE}/{s.replace('.html','')}", "0.9") for s in
    ["movies.html", "series.html", "arabic.html", "anime.html", "cartoon.html", "live.html",
     "new.html", "popular.html", "top10.html", "about.html", "privacy.html", "terms.html"]]
sitemap('sitemap.xml', main_locs)
watch_locs = [(f"{SITE}/watch-{p.stem.split('-')[1]}.html", "0.7")
              for p in sorted(pathlib.Path('.').glob('watch-*.html'))]
sitemap('sitemap-watch.xml', watch_locs)
print('catalog pages + sitemaps ok; watch urls:', len(watch_locs))


# studio.html — real page, one section per studio from TMDB
studio_sections = ""
for name, items in STUDIO_DATA.items():
    if not items:
        continue
    cards = "".join(card(m) for m in items)
    studio_sections += f"""  <section class="sec section-pad" aria-labelledby="st-{esc(name).replace(' ', '-')}">
    <div class="wrap">
      <div class="sec__head"><div>
        <div class="sec__kicker">استوديو</div>
        <h2 class="sec__title" id="st-{esc(name).replace(' ', '-')}">{esc(name)}</h2>
        <div class="sec__sub">{len(items)} عمل من مكتبة الاستوديو</div>
      </div></div>
      <div class="browse__grid">{cards}</div>
    </div>
  </section>
"""
pathlib.Path('studio.html').write_text(shell.page(
    "تصفح حسب الاستوديو | جست سينما",
    "أفلام A24 ومارفل وDC وبيكسار ونتفليكس وأبل تي في، مرتبة حسب الاستوديو على جست سينما.",
    "/studio", f"""<main id="main">
  <section class="page-hero"><div class="wrap">
    <div class="page-hero__kicker">استوديوهات</div>
    <h1>تصفح حسب الاستوديو</h1>
    <p>اختار الاستوديو وابدأ من مكتبته — من A24 لبيكسار.</p>
  </div></section>
{studio_sections}</main>""", active="movies",
    jsonld={"@context": "https://schema.org", "@type": "CollectionPage", "name": "تصفح حسب الاستوديو | جست سينما",
            "url": f"{SITE}/studio", "inLanguage": "ar"},
    catalog=catalog), encoding='utf-8')
print('studio page ok')
