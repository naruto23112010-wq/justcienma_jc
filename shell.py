# -*- coding: utf-8 -*-
"""Shared shell: <head>, header, footer, tab bar, icon sprite. One source of truth."""
import html, json

SITE = "https://justcienmajc.vercel.app"
BRAND_AR, BRAND_EN = "جست سينما", "Just Cinema"

def esc(s): return html.escape(str(s or ""), quote=True)

SPRITE = """<svg width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute">
  <symbol id="i-play" viewBox="0 0 24 24"><path fill="currentColor" d="M8 5.14v13.72a1 1 0 0 0 1.52.85l11-6.86a1 1 0 0 0 0-1.7l-11-6.86A1 1 0 0 0 8 5.14z"/></symbol>
  <symbol id="i-star" viewBox="0 0 24 24"><path fill="currentColor" d="m12 17.27 6.18 3.73-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></symbol>
  <symbol id="i-plus" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></symbol>
  <symbol id="i-info" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.6v.1"/></symbol>
  <symbol id="i-search" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/></symbol>
  <symbol id="i-chev-left" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m14 6-6 6 6 6"/></symbol>
  <symbol id="i-chev-right" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m10 6 6 6-6 6"/></symbol>
  <symbol id="i-arrow-left" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5m0 0 6-6m-6 6 6 6"/></symbol>
  <symbol id="i-spark" viewBox="0 0 24 24"><path fill="currentColor" d="M12 2.5l1.9 5.6 5.6 1.9-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.9z"/></symbol>
  <symbol id="i-home" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/></symbol>
  <symbol id="i-film" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M8 4v16M16 4v16M3 9.5h5M3 14.5h5M16 9.5h5M16 14.5h5"/></symbol>
  <symbol id="i-tv" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="2.5" y="7" width="19" height="12.5" rx="2.5"/><path d="m8 3 4 4 4-4"/></symbol>
  <symbol id="i-bookmark" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M6 3.5h12a1 1 0 0 1 1 1V21l-7-4.4L5 21V4.5a1 1 0 0 1 1-1z"/></symbol>
  <symbol id="i-user" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20.5c1.4-3.6 4.2-5.4 7.5-5.4s6.1 1.8 7.5 5.4"/></symbol>
  <symbol id="i-live" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="2.6" fill="currentColor" stroke="none"/><path d="M7.8 7.8a6 6 0 0 0 0 8.4M16.2 7.8a6 6 0 0 1 0 8.4M4.9 4.9a10 10 0 0 0 0 14.2M19.1 4.9a10 10 0 0 1 0 14.2"/></symbol>
  <symbol id="i-close" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m6 6 12 12M18 6 6 18"/></symbol>
  <symbol id="i-share" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5"/><path d="M5 14v5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-5"/></symbol>
  <symbol id="i-clock" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3 2"/></symbol>
  <symbol id="i-heart" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M12 20s-7.5-4.6-7.5-9.4A4.1 4.1 0 0 1 12 7.6a4.1 4.1 0 0 1 7.5 3C19.5 15.4 12 20 12 20z"/></symbol>
  <symbol id="i-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7"/></symbol>
</svg>"""

NAV = [("index.html", "الرئيسية", "home"), ("movies.html", "أفلام", "movies"),
       ("series.html", "مسلسلات", "series"), ("cartoon.html", "كرتون وأنمي", "cartoon"),
       ("arabic.html", "عربي", "arabic"), ("live.html", "قنوات مباشرة", "live")]

CUR = ' aria-current="page"'

def header(active="home"):
    links = "\n".join(
        '<a href="%s"%s>%s</a>' % (h, CUR if k == active else "", esc(t))
        for h, t, k in NAV)
    return f"""<header class="hdr" id="hdr">
  <a class="brand" href="index.html" aria-label="{BRAND_AR} — الرئيسية">
    <img class="brand__mark" src="assets/brand/favicon.svg" alt="" width="32" height="32">
    <span class="brand__name"><span class="brand__latin">JUST CINEMA</span><span class="brand__ar">{BRAND_AR}</span></span>
  </a>
  <nav class="nav" aria-label="التنقل الرئيسي">
    {links}
  </nav>
  <div class="hdr__tools">
    <button class="searchbtn" type="button" data-search-open aria-label="بحث">
      <svg aria-hidden="true" width="17" height="17"><use href="#i-search"/></svg><span>بحث</span><kbd>/</kbd>
    </button>
    <a class="iconbtn" href="my-profiles.html" data-gate-open aria-label="تبديل البروفايل">
      <svg aria-hidden="true" width="18" height="18"><use href="#i-user"/></svg>
    </a>
    <a class="btn btn--brand btn--sm hdr__login" href="my-profiles.html">تسجيل الدخول</a>
  </div>
</header>"""

def footer():
    return f"""<footer class="ftr">
  <div class="wrap">
    <div class="ftr__top">
      <div class="ftr__brand">
        <a class="brand" href="index.html">
          <img class="brand__mark" src="assets/brand/favicon.svg" alt="" width="32" height="32">
          <span class="brand__name"><span class="brand__latin">JUST CINEMA</span><span class="brand__ar">{BRAND_AR}</span></span>
        </a>
        <p class="ftr__tag">مكتبة سينمائية عربية وأجنبية، أنمي وكرتون، وقنوات مباشرة — في مكان واحد، بدون إعلانات.</p>
      </div>
      <div class="ftr__col">
        <h3>تصفح</h3>
        <a href="movies.html">أفلام</a>
        <a href="series.html">مسلسلات</a>
        <a href="arabic.html">أفلام عربية</a>
        <a href="cartoon.html">كرتون وأنمي</a>
        <a href="live.html">قنوات مباشرة</a>
      </div>
      <div class="ftr__col">
        <h3>حسابي</h3>
        <a href="my-profiles.html">البروفايلات</a>
        <a href="profiles.html#history">سجل المشاهدة</a>
        <a href="profiles.html#favorites">المفضلة</a>
        <a href="party.html">مشاهدة جماعية</a>
      </div>
      <div class="ftr__col">
        <h3>الموقع</h3>
        <a href="about.html">عن الموقع</a>
        <a href="privacy.html">الخصوصية</a>
        <a href="terms.html">الشروط</a>
        <a href="reports.html">الإبلاغ عن مشكلة</a>
      </div>
    </div>
    <div class="ftr__bottom">
      <span>© 2026 {BRAND_AR}. كل الحقوق محفوظة.</span>
      <div class="ftr__lang" aria-label="اللغة">
        <button class="lang-pill is-on" type="button">العربية</button>
        <button class="lang-pill" type="button">English</button>
      </div>
    </div>
  </div>
</footer>"""

def tabs(active="home"):
    items = [("index.html", "الرئيسية", "i-home", "home"), ("", "بحث", "i-search", "search"),
             ("movies.html", "أفلام", "i-film", "movies"), ("live.html", "مباشر", "i-live", "live"),
             ("my-profiles.html", "مساحتي", "i-user", "me")]
    out = []
    for href, label, icon, key in items:
        cls = "tab is-on" if key == active else "tab"
        inner = f'<svg aria-hidden="true"><use href="#{icon}"/></svg>{label}'
        if href:
            out.append(f'<a class="{cls}" href="{href}">{inner}</a>')
        else:
            out.append(f'<button class="{cls}" type="button" data-search-open>{inner}</button>')
    return f'<nav class="tabs" aria-label="التنقل السريع">\n  ' + "\n  ".join(out) + "\n</nav>"

def head(title, desc, path="/", jsonld=None, og_image="assets/brand/og-image.png",
         robots="index, follow, max-image-preview:large", extra_head=""):
    url = SITE + path
    ld = json.dumps(jsonld, ensure_ascii=False, indent=2) if jsonld else ""
    ld_tag = f'\n<script type="application/ld+json">\n{ld}\n</script>' if ld else ""
    return f"""<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<link rel="canonical" href="{url}">
<meta name="robots" content="{robots}">
<meta name="theme-color" content="#060509">
<meta name="color-scheme" content="dark">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="{BRAND_AR}">

<meta property="og:type" content="website">
<meta property="og:site_name" content="{BRAND_AR}">
<meta property="og:locale" content="ar_EG">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{SITE}/{og_image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{esc(title)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{esc(title)}">
<meta name="twitter:description" content="{esc(desc)}">
<meta name="twitter:image" content="{SITE}/{og_image}">

<link rel="icon" href="assets/brand/favicon.svg" type="image/svg+xml">
<link rel="icon" href="assets/brand/favicon-32.png" sizes="32x32" type="image/png">
<link rel="icon" href="assets/brand/favicon-16.png" sizes="16x16" type="image/png">
<link rel="apple-touch-icon" href="assets/brand/apple-touch-icon.png">
<link rel="manifest" href="site.webmanifest">
<link rel="preload" href="assets/fonts/ibmplex-arabic-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/fonts/ibmplex-arabic-700.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/jc.css">{extra_head}{ld_tag}"""

SEARCH_OVERLAY = """<div class="search" id="search" role="dialog" aria-modal="true" aria-labelledby="search-label">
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
</div>"""

def page(title, desc, path, body, active="home", jsonld=None, robots="index, follow, max-image-preview:large",
         extra_head="", extra_js="", catalog=None):
    catalog_tag = ""
    if catalog:
        catalog_tag = ('<script type="application/json" id="jc-catalog">'
                       + json.dumps(catalog, ensure_ascii=False, separators=(',', ':')) + '</script>\n')
    return f"""<!doctype html>
<html lang="ar" dir="rtl">
<head>
{head(title, desc, path, jsonld, robots=robots, extra_head=extra_head)}
</head>
<body>
<a class="skip" href="#main">تخطي إلى المحتوى</a>
{SPRITE}
{header(active)}

{body}

{footer()}
{tabs(active)}
{SEARCH_OVERLAY}
{catalog_tag}{extra_js}<script src="assets/jc.js" defer></script>
</body>
</html>
"""
