# باتش واحد: مفتاح TMDB ورا السيرفر

**بسطر واحد:** المفتاح بيتنقل من جافاسكريبت المتصفح لمتغير بيئة على Vercel، والموقع بيطلب `/api/tmdb?path=…` بدل `api.themoviedb.org` — نفس النتيجة، والمفتاح مش ظاهر لأي حد يفتح Inspect.

**مش مطبّق.** الملف هنا في `patches/` مش في `api/`، وسكربتك الحالي شغال زي ما هو.

## الخطوات
1. انسخ `patches/api/tmdb.js` لـ `api/tmdb.js`.
2. في Vercel: Settings → Environment Variables → `TMDB_KEY` = المفتاح، وبعدين امسح المفتاح من `index.html` و`watch.html` واعمل redeploy.
3. في الكود، بدّل الثابتين:

```diff
- const API_KEY = '6610f3cb9a6526be075db072322f7f9d';
- const B = 'https://api.themoviedb.org/3';
+ const B = '/api/tmdb';
```

وبعدها أي `fetch(`${B}/movie/now_playing?api_key=${API_KEY}…`)` يبقى `fetch(`${B}?path=movie/now_playing&region=EG`)`.

## اللي بيتغير فعليًا
- المفتاح مبقاش في الـ HTML (كان في `index.html:658` و`watch.html:377`).
- الطلبات بقت من نفس دومينك، فمفيش CORS ولا rate-limit مشترك مع زوار تانيين بيستخدموا نفس المفتاح.
- الكاش بقى على حافة Vercel (30 دقيقة)، فالموقع بيفتح أسرع.
- اللي بيقع: أي كود بيبني رابط TMDB مباشرة في المتصفح. لازم يعدي على `/api/tmdb`.
