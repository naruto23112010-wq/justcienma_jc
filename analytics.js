(() => {
  const SUPABASE_URL = 'https://mgdsdwtqidkfpugjigrg.supabase.co';
  const SUPABASE_ANON_KEY = 'sb_publishable_sP2q331LHd8CnrcFUglwETJ6imK0';
  const SESSION_KEY = 'jc_analytics_sid_v1';

  const baseHeaders = {
    apikey: SUPABASE_ANON_KEY,
    Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
    'Content-Type': 'application/json'
  };

  function getSessionId() {
    try {
      let sid = sessionStorage.getItem(SESSION_KEY);
      if (!sid) {
        sid = 's_' + Math.random().toString(36).slice(2, 10) + '_' + Date.now().toString(36);
        sessionStorage.setItem(SESSION_KEY, sid);
      }
      return sid;
    } catch {
      return 's_guest_' + Date.now().toString(36);
    }
  }

  const sessionId = getSessionId();
  let currentSection = 'home';
  let lastHeartbeatAt = 0;

  function detectInitialSection() {
    const path = (location.pathname || '').toLowerCase();
    if (path.includes('watch')) return 'watch';
    return 'home';
  }

  async function postRow(table, payload, upsert = false) {
    const url = upsert
      ? `${SUPABASE_URL}/rest/v1/${table}?on_conflict=session_id`
      : `${SUPABASE_URL}/rest/v1/${table}`;

    try {
      await fetch(url, {
        method: 'POST',
        headers: {
          ...baseHeaders,
          Prefer: upsert ? 'resolution=merge-duplicates,return=minimal' : 'return=minimal'
        },
        body: JSON.stringify(payload),
        keepalive: true
      });
    } catch (err) {
      console.warn(`JCAnalytics [${table}] failed:`, err);
    }
  }

  async function heartbeat(force = false) {
    const now = Date.now();
    if (!force && now - lastHeartbeatAt < 5000) return;
    lastHeartbeatAt = now;

    const profile = (() => {
      try { return JSON.parse(localStorage.getItem('ac_active_profile_v1') || 'null'); }
      catch { return null; }
    })();

    await postRow('jc_presence', {
      session_id: sessionId,
      section: currentSection,
      last_seen: new Date(now).toISOString()
    }, true);

    if (profile?.name) {
      sessionStorage.setItem('jc_last_profile_seen', profile.name);
    }
  }

  async function trackView(section = currentSection) {
    currentSection = String(section || 'home');
    await postRow('jc_events', {
      session_id: sessionId,
      section: currentSection,
      created_at: new Date().toISOString()
    });
    await heartbeat(true);
  }

  window.JCAnalytics = {
    sessionId,
    trackView,
    heartbeat
  };

  currentSection = detectInitialSection();
  heartbeat(true);

  setInterval(() => {
    if (document.visibilityState === 'visible') heartbeat();
  }, 20000);

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') heartbeat();
  });
})();
// إعداد الرابط الأساسي لخدمة VidAPI (تأكد من الدومين الذي تستخدمه في حسابك)
const VIDAPI_BASE_URL = "https://vidapi.ru";

/**
 * دالة ديناميكية لتوليد رابط iframe لخدمة VidAPI
 * تدعم الأفلام والمسلسلات ومعرفات IMDb (مثل tt1234567) أو TMDB (أرقام)
 *
 * @param {Object} params
 * @param {"movie"|"tv"} params.type - نوع المحتوى: فيلم أو مسلسل
 * @param {string|number} params.id - معرف IMDb أو TMDB
 * @param {number} [params.season] - رقم الموسم (مطلوب للمسلسلات)
 * @param {number} [params.episode] - رقم الحلقة (مطلوب للمسلسلات)
 * @param {Object} [params.options] - خيارات إضافية للمشغل (اختياري)
 * @returns {string} رابط الـ embed الجاهز للاستخدام في iframe
 */
function generateVidApiUrl({ type, id, season, episode, options = {} }) {
  if (!id) {
    throw new Error("المعرف (id) مطلوب لتوليد الرابط.");
  }

  let path = "";
  if (type === "movie") {
    path = `/embed/movie/${encodeURIComponent(id)}`;
  } else if (type === "tv") {
    if (!season || !episode) {
      throw new Error("رقم الموسم (season) ورقم الحلقة (episode) مطلوبان للمسلسلات.");
    }
    path = `/embed/tv/${encodeURIComponent(id)}/${Number(season)}/${Number(episode)}`;
  } else {
    throw new Error('نوع المحتوى غير مدعوم. استخدم "movie" أو "tv".');
  }

  const url = new URL(path, VIDAPI_BASE_URL);

  // إضافة خيارات المشغل الاختيارية مثل autoplay أو color أو start
  Object.entries(options).forEach(([key, value]) =&gt; {
    if (value !== undefined &amp;&amp; value !== null &amp;&amp; value !== "") {
      url.searchParams.set(key, String(value));
    }
  });

  return url.toString();
}

/**
 * تحديث عنصر iframe في الصفحة مباشرةً لموقع JustCinema
 *
 * @param {string} iframeId - قيمة الـ id لعنصر الـ iframe في HTML
 * @param {Object} params - نفس معاملات دالة generateVidApiUrl
 */
function loadVidApiPlayer(iframeId, params) {
  const iframe = document.getElementById(iframeId);
  if (!iframe) {
    console.error(`لم يتم العثور على عنصر iframe بالمعرف: ${iframeId}`);
    return;
  }

  try {
    const embedUrl = generateVidApiUrl(params);
    iframe.src = embedUrl;
    iframe.setAttribute("allowfullscreen", "true");
    iframe.setAttribute("allow", "autoplay; fullscreen; picture-in-picture");
  } catch (err) {
    console.error("خطأ في تحميل المشغل:", err.message);
  }
}

// أمثلة استخدام:
// 1. تشغيل فيلم بمعرف IMDb
loadVidApiPlayer("justcinema-player", {
  type: "movie",
  id: "tt0133093",
  options: { autoplay: 1 }
});

// 2. تشغيل مسلسل (الموسم 1، الحلقة 1) بمعرف TMDB
loadVidApiPlayer("justcinema-player", {
  type: "tv",
  id: 1396,
  season: 1,
  episode: 1
});
