(() => {
  const SUPABASE_URL = 'https://mgdsdwtqidkfpugjigrg.supabase.co';
  const SUPABASE_ANON_KEY = 'sb_publishable_sP2q331LHd8CnrcFUglwETJ6imK0';
  const SESSION_KEY = 'jc_analytics_sid_v1';

  const headers = {
    apikey: SUPABASE_ANON_KEY,
    Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
    'Content-Type': 'application/json',
    Prefer: 'resolution=merge-duplicates,return=minimal'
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
        headers: upsert ? headers : { ...headers, Prefer: 'return=minimal' },
        body: JSON.stringify(payload),
        keepalive: true
      });
    } catch (err) {
      console.warn(`JCAnalytics [${table}] failed:`, err);
    }
  }

  async function trackView(section = currentSection) {
    currentSection = String(section || 'home');
    await postRow('jc_events', {
      session_id: sessionId,
      section: currentSection,
      created_at: new Date().toISOString()
    });
    await heartbeat();
  }

  async function heartbeat() {
    const profile = (() => {
      try { return JSON.parse(localStorage.getItem('ac_active_profile_v1') || 'null'); }
      catch { return null; }
    })();

    await postRow('jc_presence', {
      session_id: sessionId,
      section: currentSection,
      last_seen: new Date().toISOString()
    }, true);

    if (profile?.name) {
      sessionStorage.setItem('jc_last_profile_seen', profile.name);
    }
  }

  window.JCAnalytics = {
    sessionId,
    trackView,
    heartbeat
  };

  currentSection = detectInitialSection();
  trackView(currentSection);

  setInterval(() => {
    if (document.visibilityState === 'visible') heartbeat();
  }, 20000);

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') heartbeat();
  });
})();
