/* Live presence: one row per open tab, refreshed while the page stays open.
   Loaded on every public page so the owner's "online now" count matches who is really on the site. */
(() => {
  const SUPABASE_URL = 'https://mgdsdwtqidkfpugjigrg.supabase.co';
  const SUPABASE_ANON_KEY = 'sb_publishable_sP2q331LHd8CnrcFUetGLw_UTJ6imK0';
  const SESSION_KEY = 'jc_analytics_sid_v1';
  const AUTH_KEY = 'sb-mgdsdwtqidkfpugjigrg-auth-token';
  const BEAT_MS = 20000;

  const PATH_SECTIONS = [
    ['watch', 'watch'],
    ['cartoon', 'cartoons'],
    ['party', 'party'],
    ['profiles', 'profiles'],
    ['reports', 'reports'],
    ['admin', 'admin'],
    ['analytics', 'analytics']
  ];

  function sectionFromPath() {
    const path = (location.pathname || '/').toLowerCase();
    for (const [needle, key] of PATH_SECTIONS) {
      if (path.includes(needle)) return key;
    }
    return 'home';
  }

  function sessionId() {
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

  // Read the saved sign-in straight from storage so pages without supabase-js still report an account.
  function storedToken() {
    try {
      const raw = localStorage.getItem(AUTH_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      const session = parsed?.currentSession || parsed;
      const token = session?.access_token;
      if (!token) return null;
      const expiresAt = Number(session?.expires_at || 0) * 1000;
      if (expiresAt && expiresAt - Date.now() < 60000) return null;
      return token;
    } catch {
      return null;
    }
  }

  const currentSessionId = sessionId();
  let lastBeatAt = 0;

  function post(token, section) {
    return fetch(`${SUPABASE_URL}/functions/v1/jc-live-presence`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ action: 'heartbeat', sessionId: currentSessionId, section }),
      keepalive: true
    });
  }

  async function beat(force = false) {
    const now = Date.now();
    if (!force && now - lastBeatAt < 5000) return;
    lastBeatAt = now;
    const section = sectionFromPath();
    try {
      const token = storedToken();
      let response = await post(token || SUPABASE_ANON_KEY, section);
      // A stale or revoked sign-in must never hide the visitor: retry once as a guest.
      if (!response.ok && token) response = await post(SUPABASE_ANON_KEY, section);
      if (!response.ok) console.warn('JCPresence heartbeat rejected:', response.status);
    } catch (error) {
      console.warn('JCPresence heartbeat failed:', error);
    }
  }

  window.JCPresence = { sessionId: currentSessionId, section: sectionFromPath, beat };

  beat(true);
  // Kept running while the tab is hidden; the browser slows the timer down, which the 3-minute window allows for.
  setInterval(() => beat(), BEAT_MS);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') beat(true);
  });
  window.addEventListener('focus', () => beat());
  window.addEventListener('pageshow', (event) => { if (event.persisted) beat(true); });
})();
