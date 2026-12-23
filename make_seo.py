# -*- coding: utf-8 -*-
import html, json, shell

PAGES = [
 ("index.html", "/", "جست سينما | أفلام ومسلسلات وقنوات مباشرة",
  "جست سينما — مكتبة أفلام ومسلسلات عربية وأجنبية وأنمي وكرتون وقنوات مباشرة في مكان واحد. توب 10 أسبوعي، ترشيحات على مزاجك، وتكملة من حيث وقفت.",
  "index, follow, max-image-preview:large"),
 ("movies.html", "/movies", "أفلام أونلاين — أحدث الأفلام | جست سينما",
  "أحدث الأفلام العربية والأجنبية على جست سينما، مرتبة بالأكثر شعبية والأعلى تقييمًا، بجودة عالية وبدون إعلانات.",
  "index, follow, max-image-preview:large"),
 ("series.html", "/series", "مسلسلات أونلاين — حلقات جديدة كل أسبوع | جست سينما",
  "مسلسلات عربية وأجنبية على جست سينما مع حلقات جديدة كل أسبوع، وتكملة من حيث وقفت على أي بروفايل.",
  "index, follow, max-image-preview:large"),
 ("cartoon.html", "/cartoon", "كرتون وأنمي مدبلج | جست سينما",
  "أفلام ومسلسلات كرتون وأنمي مدبلجة ومترجمة على جست سينما — اختيارات للأطفال والكبار، بجودة عالية وبدون إعلانات.",
  "index, follow, max-image-preview:large"),
 ("arabic.html", "/arabic", "سينما عربية — أفلام مصر والعالم العربي | جست سينما",
  "أفلام عربية حديثة وكلاسيكية على جست سينما: سينما مصر ولبنان والخليج، مرتبة بالأكثر مشاهدة.",
  "index, follow, max-image-preview:large"),
 ("live.html", "/live", "قنوات مباشرة أونلاين | جست سينما",
  "قنوات أفلام ومسلسلات ورياضة وأخبار مباشرة على جست سينما، تشتغل داخل المتصفح بدون تطبيق.",
  "index, follow, max-image-preview:large"),
 ("search.html", "/search", "ابحث في مكتبة جست سينما",
  "ابحث عن فيلم أو مسلسل أو أنمي في مكتبة جست سينما.",
  "noindex, follow"),
 ("watch.html", "/watch", "مشاهدة الأفلام والمسلسلات | جست سينما",
  "شاهد الأفلام والمسلسلات على جست سينما بجودة عالية، مع أعمال مشابهة واختيارات على مزاجك.",
  "index, follow, max-image-preview:large"),
 ("profiles.html", "/profiles", "سجل المشاهدة والمفضلة | جست سينما",
  "مساحتك على جست سينما: كمّل من حيث وقفت، راجع سجل المشاهدة، وافتح المفضلة في مكان واحد.",
  "noindex, follow"),
 ("my-profiles.html", "/my-profiles", "البروفايلات | جست سينما",
  "اختار أو أنشئ بروفايل على جست سينما، وكل بروفايل بسجله وترشيحاته.",
  "noindex, follow"),
 ("party.html", "/party", "مشاهدة جماعية | جست سينما",
  "اتفرجوا سوا على جست سينما — غرفة مشاهدة جماعية بتزامن مع أصحابك.",
  "noindex, follow"),
 ("admin.html", "/admin", "لوحة الأونر | جست سينما", "لوحة تحكم الموقع.", "noindex, nofollow"),
 ("analytics.html", "/analytics", "الإحصائيات | جست سينما", "إحصائيات الموقع.", "noindex, nofollow"),
 ("reports.html", "/reports", "سجل البلاغات | جست سينما", "بلاغات المستخدمين.", "noindex, nofollow"),
]

def block(slug, path, title, desc, robots):
    return f"""<!-- {slug} -->
<title>{html.escape(title)}</title>
<meta name="description" content="{html.escape(desc)}">
<link rel="canonical" href="{shell.SITE}{path}">
<meta name="robots" content="{robots}">
<meta name="theme-color" content="#060509">
<meta property="og:type" content="website">
<meta property="og:site_name" content="جست سينما">
<meta property="og:locale" content="ar_EG">
<meta property="og:title" content="{html.escape(title)}">
<meta property="og:description" content="{html.escape(desc)}">
<meta property="og:url" content="{shell.SITE}{path}">
<meta property="og:image" content="{shell.SITE}/assets/brand/og-image.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{html.escape(title)}">
<meta name="twitter:description" content="{html.escape(desc)}">
<meta name="twitter:image" content="{shell.SITE}/assets/brand/og-image.png">
<link rel="icon" href="/assets/brand/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/assets/brand/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="/assets/brand/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">"""

rows = "\n".join(
 f"<tr><td><code>{s}</code></td><td><code>{p}</code></td><td>{html.escape(t)}</td><td>{r}</td></tr>"
 for s, p, t, d, r in PAGES)

blocks = "\n\n".join(
 f"<h3>{s}</h3>\n<pre><code>{html.escape(block(s, p, t, d, r))}</code></pre>"
 for s, p, t, d, r in PAGES[:9])

LD_ORG = json.dumps({
  "@context": "https://schema.org",
  "@graph": [
    {"@type": "Organization", "@id": f"{shell.SITE}/#organization", "name": "جست سينما",
     "alternateName": ["Just Cinema", "JustCinema"], "url": f"{shell.SITE}/",
     "logo": {"@type": "ImageObject", "@id": f"{shell.SITE}/#logo",
              "url": f"{shell.SITE}/assets/brand/icon-512.png", "width": 512, "height": 512,
              "caption": "شعار جست سينما"},
     "image": {"@id": f"{shell.SITE}/#logo"}},
    {"@type": "WebSite", "@id": f"{shell.SITE}/#website", "url": f"{shell.SITE}/", "name": "جست سينما",
     "inLanguage": "ar", "publisher": {"@id": f"{shell.SITE}/#organization"},
     "potentialAction": {"@type": "SearchAction",
        "target": {"@type": "EntryPoint", "urlTemplate": f"{shell.SITE}/search?q={{search_term_string}}"},
        "query-input": "required name=search_term_string"}}
  ]}, ensure_ascii=False, indent=2)

HTML = f"""<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>طبقة الهوية والـ SEO — جست سينما</title>
<style>
:root{{--ink:#060509;--panel:#100d18;--line:rgba(255,255,255,.1);--text:#f7f5fb;--muted:#a49db2;--brand:#8b5cf6}}
*{{box-sizing:border-box}}
body{{margin:0;background:var(--ink);color:var(--text);font-family:system-ui,"Segoe UI",Tahoma,sans-serif;line-height:1.75}}
.wrap{{max-width:1000px;margin:0 auto;padding:48px 22px 90px}}
h1{{font-size:2rem;line-height:1.3;margin:0 0 10px}}
h2{{font-size:1.25rem;margin:44px 0 12px;padding-top:18px;border-top:1px solid var(--line)}}
h3{{font-size:.95rem;color:#c4b5fd;margin:26px 0 8px;font-family:ui-monospace,monospace}}
p,li{{color:#d7d2e2}}
.lead{{color:var(--muted);margin-bottom:26px}}
table{{width:100%;border-collapse:collapse;font-size:.86rem;margin:14px 0}}
th,td{{text-align:right;padding:9px 10px;border-bottom:1px solid var(--line);vertical-align:top}}
th{{color:var(--muted);font-weight:600;font-size:.78rem}}
code{{font-family:ui-monospace,SFMono-Regular,monospace;font-size:.82em}}
pre{{background:#0c0a13;border:1px solid var(--line);border-radius:12px;padding:16px;overflow:auto;direction:ltr;text-align:left}}
pre code{{font-size:.78rem;line-height:1.65;color:#cfc9dd}}
.note{{border-inline-start:3px solid var(--brand);background:rgba(139,92,246,.1);padding:14px 16px;border-radius:0 12px 12px 0;margin:18px 0}}
ul{{padding-inline-start:20px}}
</style></head><body><div class="wrap">
<h1>طبقة الهوية والـ SEO</h1>
<p class="lead">لكل صفحة عنوان ووصف وOG خاص بيها، ونفس البراند في كل مكان. الملفات (أيقونات، manifest، robots، sitemap) موجودة جوه المجلد ومربوطة من كل صفحة.</p>

<h2>1. جدول الصفحات</h2>
<table>
<thead><tr><th>الملف</th><th>المسار المقترح</th><th>العنوان</th><th>robots</th></tr></thead>
<tbody>
{rows}
</tbody></table>
<div class="note">صفحات الحساب والأدمن <code>noindex</code> عن قصد: مش عايزين جوجل يفهرس سجل مشاهدة حد أو لوحة تحكم.</div>

<h2>2. البلوك الجاهز للنسخ (لكل صفحة)</h2>
<p>حط البلوك ده مكان الوسوم القديمة في أول <code>&lt;head&gt;</code>. نفس الترتيب مستخدم في الصفحات اللي بنيتها، فلو نسخت من <code>index.html</code> أو <code>watch.html</code> هتلاقيه جاهز.</p>
{blocks}

<h2>3. JSON-LD الأساسي (كل الصفحات)</h2>
<p>Organization + WebSite + SearchAction. ده اللي بيخلي جوجل يفهم إن عندك موقع باسم ثابت، ويديك صندوق بحث في نتائج البحث.</p>
<pre><code>{html.escape('<script type="application/ld+json">' + chr(10) + LD_ORG + chr(10) + '</script>')}</code></pre>

<h2>4. عنوان صفحة العمل (watch.html) — الديناميكي</h2>
<p>حاليًا كل الصفحات بتشترك في عنوان واحد لأن الفيلم بييجي من <code>?id=</code>. الحل الكامل هو مسار لكل عمل (<code>/watch/&lt;slug&gt;-&lt;id&gt;</code>) مع prerender. لحد ما نوصل لكده، ده أصغر حل:</p>
<pre><code>{html.escape('''// بعد ما بيانات العمل توصل من TMDB
const name = movie.title || movie.name;
document.title = `مشاهدة ${name} | جست سينما`;
const set = (sel, val) => { const el = document.querySelector(sel); if (el) el.setAttribute('content', val); };
const desc = `شاهد ${name} على جست سينما بجودة عالية — ${movie.overview?.slice(0, 120) || ''}`;
set('meta[name="description"]', desc);
set('meta[property="og:title"]', document.title);
set('meta[property="og:description"]', desc);
set('meta[property="og:image"]', `https://image.tmdb.org/t/p/w780${movie.backdrop_path || movie.poster_path}`);
set('meta[name="twitter:title"]', document.title);
set('meta[name="twitter:description"]', desc);
set('link[rel="canonical"]', `${location.origin}/watch/${movie.id}`);''' )}</code></pre>
<div class="note">التحذير المهم: جوجل بيقرأ الـ HTML الأول، مش الجافاسكريبت، فالتعديل ده بيحسّن شكل اللينك على واتساب/فيسبوك وتويتر، لكنه مش بديل عن صفحة لكل فيلم. أول تحسين حقيقي في الظهور = مسار لكل عمل + prerender.</div>

<h2>5. الملفات اللي لازم تترفع على الجذر</h2>
<ul>
<li><code>/site.webmanifest</code> — موجود ومربوط من كل صفحة (الاسم، الأيقونات، theme-color، اختصارات).</li>
<li><code>/assets/brand/</code> — favicon.svg، favicon-16/32.png، apple-touch-icon.png، icon-192/512.png، icon-maskable-512.png، og-image.png (1200×630).</li>
<li><code>/robots.txt</code> و <code>/sitemap.xml</code> — موجودين، وعدّل الدومين لو اتغيّر.</li>
</ul>

<h2>6. اللي بعده</h2>
<ul>
<li>غيّر <code>{{SITE}}</code> في كل الملفات للدومين النهائي لو مش هتفضل على vercel.</li>
<li>Vercel: فعّل rewrites من <code>/movies</code> لـ <code>/movies.html</code> عشان المسارات تبقى نضيفة في اللينكات.</li>
<li>سجّل الموقع في Google Search Console وارفع <code>sitemap.xml</code>.</li>
<li>صفحة لكل عمل: prerender وقت البناء (Vercel build step) بيولّد HTML لكل فيلم من TMDB.</li>
</ul>
</div></body></html>"""
open('seo/head-snippets.html','w',encoding='utf-8').write(HTML)
print('seo doc', round(len(HTML)/1024,1),'KB')
