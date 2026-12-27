
(() => {
  const SUPABASE_URL = 'https://mgdsdwtqidkfpugjigrg.supabase.co';
  const SUPABASE_ANON_KEY = 'sb_publishable_sP2q331LHd8CnrcFUetGLw_UTJ6imK0';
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
    return (location.pathname || '').toLowerCase().includes('watch')
      ? 'watch'
      : 'home';
  }

  async function postRow(table, payload, upsert = false) {
    const url = upsert
      ? `${SUPABASE_URL}/rest/v1/${table}?on_conflict=session_id`
      : `${SUPABASE_URL}/rest/v1/${table}`;

    try {
      let bearer = SUPABASE_ANON_KEY;
      try {
        const { data } = authClient ? await authClient.auth.getSession() : { data: { session: null } };
        bearer = data?.session?.access_token || SUPABASE_ANON_KEY;
      } catch {}
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          ...baseHeaders,
          Authorization: `Bearer ${bearer}`,
          Prefer: upsert
            ? 'resolution=merge-duplicates,return=minimal'
            : 'return=minimal'
        },
        body: JSON.stringify(payload),
        keepalive: true
      });

      // fetch() resolves for HTTP errors too; surface rejected analytics writes.
      if (!response.ok) {
        const detail = await response.text().catch(() => '');
        console.warn(`JCAnalytics [${table}] rejected:`, response.status, detail);
      }
    } catch (err) {
      console.warn(`JCAnalytics [${table}] failed:`, err);
    }
  }

  // One Supabase client for the whole page. A second createClient() on the same
  // project makes GoTrue log "Multiple GoTrueClient instances" and splits the
  // session, so pages share this one through window.__jcSupabaseClient.
  let authClient = null;
  try {
    if (window.__jcSupabaseClient) {
      authClient = window.__jcSupabaseClient;
    } else if (window.supabase?.createClient) {
      authClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
      window.__jcSupabaseClient = authClient;
    }
  } catch (error) {
    console.warn('JCAnalytics auth client unavailable:', error);
  }

  async function heartbeat(force = false) {
    const now = Date.now();
    if (!force && now - lastHeartbeatAt < 5000) return;
    lastHeartbeatAt = now;

    try {
      const { data } = authClient
        ? await authClient.auth.getSession()
        : { data: { session: null } };
      const token = data?.session?.access_token || SUPABASE_ANON_KEY;
      const response = await fetch(`${SUPABASE_URL}/functions/v1/jc-live-presence`, {
        method: 'POST',
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          action: 'heartbeat',
          sessionId,
          section: currentSection
        }),
        keepalive: true
      });
      if (!response.ok) {
        const detail = await response.text();
        console.warn('JCAnalytics live presence rejected:', response.status, detail);
      }
    } catch (err) {
      console.warn('JCAnalytics live presence failed:', err);
    }
  }

  async function trackView(section = currentSection) {
    currentSection = String(section || 'home');
    let userId = null;
    try {
      const { data } = authClient ? await authClient.auth.getSession() : { data: { session: null } };
      userId = data?.session?.user?.id || null;
    } catch {}
    let sourceDomain = null;
    try { sourceDomain = document.referrer ? new URL(document.referrer).hostname.slice(0, 180) : null; } catch {}
    await postRow('jc_events', {
      session_id: sessionId,
      user_id: userId,
      section: currentSection,
      path: (location.pathname || '/').slice(0, 500),
      event_type: 'page_view',
      source_domain: sourceDomain,
      referrer: sourceDomain,
      metadata: { title: String(document.title || '').slice(0, 180) },
      created_at: new Date().toISOString()
    });

    await heartbeat(true);
  }

  // VidAPI
  const VIDAPI_BASE_URL = 'https://vidapi.ru';

  function generateVidApiUrl({ type, id, season, episode }) {
    if (!id) throw new Error('معرف العمل مطلوب');

    if (type === 'movie') {
      const url = new URL(`/embed/movie/${encodeURIComponent(id)}`, VIDAPI_BASE_URL);
      url.searchParams.set("ds_lang", "ar");
      return url.toString();
    }

    if (type === 'tv') {
      const url = new URL(`/embed/tv/${encodeURIComponent(id)}/${Number(season || 1)}/${Number(episode || 1)}`, VIDAPI_BASE_URL);
      url.searchParams.set("ds_lang", "ar");
      return url.toString();
    }

    throw new Error('نوع العمل غير مدعوم');
  }

  // Vidora uses TMDB IDs for movies and TV episodes.
  const VIDORA_BASE_URL = 'https://vidora.ac';

  function generateVidoraUrl({ type, id, season, episode }) {
    if (!id) throw new Error('معرف العمل مطلوب');
    const url = type === 'tv'
      ? new URL(`/tv/${encodeURIComponent(id)}/${Number(season || 1)}/${Number(episode || 1)}`, VIDORA_BASE_URL)
      : new URL(`/movie/${encodeURIComponent(id)}`, VIDORA_BASE_URL);

    url.searchParams.set('primaryColor', '8b5cf6');
    url.searchParams.set('secondaryColor', '24133f');
    url.searchParams.set('iconColor', 'ffffff');
    url.searchParams.set('title', 'true');
    url.searchParams.set('poster', 'true');
    url.searchParams.set('autoplay', 'false');
    url.searchParams.set('nextbutton', 'true');
    return url.toString();
  }

  // AutoEmbed
  const AUTOEMBED_BASE_URL = 'https://autoembed.sbs/embed';

  function generateAutoEmbedUrl({ type, id, season, episode }) {
    if (!id) throw new Error('معرف العمل مطلوب');
    const safeId = encodeURIComponent(id);
    if (type === 'tv') {
      return `${AUTOEMBED_BASE_URL}/tv/${safeId}/${Number(season || 1)}/${Number(episode || 1)}/`;
    }
    return `${AUTOEMBED_BASE_URL}/movie/${safeId}/`;
  }

  // VidFast
  const VIDFAST_BASE_URL = 'https://player.vidfast.vc';

  function generateVidFastUrl({ type, id, season, episode }) {
    if (!id) throw new Error('معرف العمل مطلوب');

    const contentType = type === 'tv' ? 'tv' : 'movie';
    let path = `/${contentType}/${encodeURIComponent(id)}`;

    if (type === 'tv') {
      path += `/${Number(season || 1)}/${Number(episode || 1)}`;
    }

    const url = new URL(path, VIDFAST_BASE_URL);
    url.searchParams.set('autoPlay', 'true');
    url.searchParams.set('hideServer', 'true');
    url.searchParams.set('title', 'false');

    return url.toString();
  }


  // VidRift: documented TMDB iframe routes.
  function generateVidRiftUrl({ type, id, season, episode }) {
    if (!id) throw new Error('معرف العمل مطلوب');
    const path = type === 'tv'
      ? `/embed/tv/${encodeURIComponent(id)}/${Number(season || 1)}/${Number(episode || 1)}`
      : `/embed/movie/${encodeURIComponent(id)}`;
    const url = new URL(path, 'https://embed.vidrift.net');
    url.searchParams.set('brandColor', '#0ea5e9');
    url.searchParams.set('title', 'JustCinema');
    url.searchParams.set('autoplay', '0');
    return url.toString();
  }

  // Vidy: documented TMDB iframe routes.
  function generateVidyUrl({ type, id, season, episode }) {
    if (!id) throw new Error('معرف العمل مطلوب');
    const path = type === 'tv'
      ? `/tv/${encodeURIComponent(id)}/${Number(season || 1)}/${Number(episode || 1)}`
      : `/movie/${encodeURIComponent(id)}`;
    const url = new URL(path, 'https://vidy.st');
    url.searchParams.set('color', '0EA5E9');
    url.searchParams.set('autoplay', 'false');
    return url.toString();
  }

  // Cinezo: documented TMDB routes under /embed.
  const CINEZO_BASE_URL = 'https://player.cinezo.live';

  function generateCinezoUrl({ type, id, season, episode }) {
    if (!id) throw new Error('معرف العمل مطلوب');
    const path = type === 'tv'
      ? `/embed/tv/${encodeURIComponent(id)}/${Number(season || 1)}/${Number(episode || 1)}`
      : `/embed/movie/${encodeURIComponent(id)}`;
    return new URL(path, CINEZO_BASE_URL).toString();
  }

  // AnyEmbed: TMDB ids only, the same route shape as Cinezo.
  const ANYEMBED_BASE_URL = 'https://anyembed.xyz/embed';

  function generateAnyEmbedUrl({ type, id, season, episode }) {
    if (!id) throw new Error('معرف العمل مطلوب');
    const path = type === 'tv'
      ? `/tmdb-tv/${encodeURIComponent(id)}/${Number(season || 1)}/${Number(episode || 1)}`
      : `/tmdb-movie/${encodeURIComponent(id)}`;
    return `${ANYEMBED_BASE_URL}${path}`;
  }

  // VidNest: TMDB ids only. It buffers first and starts after one click.
  const VIDNEST_BASE_URL = 'https://vidnest.pro';

  function generateVidNestUrl({ type, id, season, episode }) {
    if (!id) throw new Error('معرف العمل مطلوب');
    const path = type === 'tv'
      ? `/tv/${encodeURIComponent(id)}/${Number(season || 1)}/${Number(episode || 1)}`
      : `/movie/${encodeURIComponent(id)}`;
    return `${VIDNEST_BASE_URL}${path}`;
  }

  // VidNext: TMDB ids only. It is slow to start (30-50s before the first frame).
  const VIDNEXT_BASE_URL = 'https://vidnext.pro';

  function generateVidNextUrl({ type, id, season, episode }) {
    if (!id) throw new Error('معرف العمل مطلوب');
    const path = type === 'tv'
      ? `/tv/${encodeURIComponent(id)}/${Number(season || 1)}/${Number(episode || 1)}`
      : `/movie/${encodeURIComponent(id)}`;
    return `${VIDNEXT_BASE_URL}${path}`;
  }


  // VidZee: TMDB ids only, no sandbox (it refuses to run sandboxed), ad list. Slow to start (9-33s) and sometimes needs a retry.
  const VIDZEE_BASE_URL = 'https://player.vidzee.wtf/embed';

  function generateVidZeeUrl({ type, id, season, episode }) {
    if (!id) throw new Error('معرف العمل مطلوب');
    const path = type === 'tv'
      ? `/tv/${encodeURIComponent(id)}/${Number(season || 1)}/${Number(episode || 1)}`
      : `/movie/${encodeURIComponent(id)}`;
    return `${VIDZEE_BASE_URL}${path}`;
  }

  // VidRock: TMDB ids only, no sandbox (it refuses to run sandboxed), ads-box server.
  const VIDROCK_BASE_URL = 'https://vidrock.net';

  function generateVidRockUrl({ type, id, season, episode }) {
    if (!id) throw new Error('معرف العمل مطلوب');
    const path = type === 'tv'
      ? `/tv/${encodeURIComponent(id)}/${Number(season || 1)}/${Number(episode || 1)}`
      : `/movie/${encodeURIComponent(id)}`;
    return `${VIDROCK_BASE_URL}${path}`;
  }

  // Every provider runs inside the same sandbox. Scripts, same-origin, presentation
  // and forms stay allowed so the player can play; popups and top-window
  // navigation are left out on purpose, so a provider cannot open a tab or
  // redirect this page (that is how AutoEmbed used to open a gambling tab).
  // The frames are cross-origin, so they cannot drop the attribute themselves.
  // Exactly the four flags a player needs. allow-popups and allow-top-navigation
  // are left out on purpose: they are what let a provider open a tab or navigate
  // the top window. They must stay out.
  const PLAYER_SANDBOX = 'allow-scripts allow-same-origin allow-presentation allow-forms';
  // Only the clean list is sandboxed. Everything else refuses a sandbox and is
  // loaded with { sandbox: false }.
  const SANDBOXED_PROVIDERS = ['vidnext', 'vidnest', 'anyembed'];

  const PLAYER_ALLOW = {
    cinezo: 'fullscreen; autoplay',
    anyembed: 'autoplay; fullscreen; picture-in-picture',
    vidnest: 'autoplay; fullscreen; picture-in-picture',
    vidnext: 'autoplay; fullscreen; picture-in-picture',
    vidzee: 'autoplay; fullscreen; picture-in-picture',
    vidrock: 'autoplay; fullscreen; picture-in-picture',
    vidy: 'encrypted-media; autoplay *; fullscreen *',
    vidrift: 'autoplay; fullscreen; picture-in-picture',
    vidora: 'autoplay; fullscreen; picture-in-picture',
    autoembed: 'autoplay; fullscreen; picture-in-picture',
    vidfast: 'autoplay; fullscreen; picture-in-picture',
    vidapi: 'autoplay; fullscreen; picture-in-picture'
  };

  // Every provider gets a normal origin referrer. Sending no referrer at all
  // made some providers' stream requests look like hotlink attempts and come
  // back as "media not found".
  const PLAYER_REFERRER = {
    cinezo: 'strict-origin-when-cross-origin',
    vidrift: 'strict-origin-when-cross-origin',
    vidy: 'strict-origin-when-cross-origin',
    vidnest: 'strict-origin-when-cross-origin',
    vidnext: 'strict-origin-when-cross-origin',
    vidzee: 'strict-origin-when-cross-origin',
    vidora: 'strict-origin-when-cross-origin',
    anyembed: 'strict-origin-when-cross-origin',
    vidapi: 'strict-origin-when-cross-origin',
    vidfast: 'strict-origin-when-cross-origin',
    autoembed: 'strict-origin-when-cross-origin',
    vidrock: 'strict-origin-when-cross-origin'
  };

  const PLAYER_BUILDERS = {
    cinezo: generateCinezoUrl,
    anyembed: generateAnyEmbedUrl,
    vidnest: generateVidNestUrl,
    vidnext: generateVidNextUrl,
    vidzee: generateVidZeeUrl,
    vidrock: generateVidRockUrl,
    vidrift: generateVidRiftUrl,
    vidy: generateVidyUrl,
    vidfast: generateVidFastUrl,
    vidora: generateVidoraUrl,
    autoembed: generateAutoEmbedUrl,
    vidapi: generateVidApiUrl
  };

  function loadPlayer(iframeId, provider, params, options) {
    const iframe = document.getElementById(iframeId);
    if (!iframe) return false;

    try {
      const build = PLAYER_BUILDERS[provider] || generateVidApiUrl;
      const url = build(params);

      // Attributes go on before src, so the very first load already has the right
      // guard. The ad list is the unguarded one: those providers refuse a sandbox.
      if (options && options.sandbox === false) iframe.removeAttribute('sandbox');
      else iframe.setAttribute('sandbox', PLAYER_SANDBOX);
      iframe.setAttribute('allowfullscreen', 'true');
      iframe.setAttribute('allow', PLAYER_ALLOW[provider] || PLAYER_ALLOW.vidapi);
      iframe.setAttribute('referrerpolicy', PLAYER_REFERRER[provider] || 'strict-origin-when-cross-origin');

      iframe.src = url;
      return true;
    } catch (error) {
      console.error('Player error:', error);
      return false;
    }
  }

  window.JCAnalytics = {
    sessionId,
    trackView,
    heartbeat
  };

  window.JCPlayers = {
    generateVidApiUrl,
    generateVidRiftUrl,
    generateVidyUrl,
    generateVidFastUrl,
    generateVidoraUrl,
    generateAutoEmbedUrl,
    generateCinezoUrl,
    generateAnyEmbedUrl,
    generateVidNestUrl,
    generateVidNextUrl,
    generateVidZeeUrl,
    generateVidRockUrl,

    PLAYER_SANDBOX,
    SANDBOXED_PROVIDERS,
    loadPlayer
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
