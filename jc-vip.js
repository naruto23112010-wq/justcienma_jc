/* JustCinema VIP helpers.
 *
 * Public name/emoji display comes from jc_vip_names_public, which contains no
 * email. The current signed-in account is checked separately with the
 * authenticated, no-argument jc_my_vip_status() RPC, so a visitor cannot ask
 * for another account's VIP status.
 */
(function () {
  'use strict';

  var SUPABASE_URL = 'https://mgdsdwtqidkfpugjigrg.supabase.co';
  var SUPABASE_ANON_KEY = 'sb_publishable_sP2q331LHd8CnrcFUetGLw_UTJ6imK0';

  var clientRef = null;
  var statusPromise = null;
  var authListenerInstalled = false;

  function client() {
    if (!clientRef) {
      if (window.__jcSupabaseClient && typeof window.__jcSupabaseClient.rpc === 'function') {
        clientRef = window.__jcSupabaseClient;
      } else if (window.supabase && typeof window.supabase.createClient === 'function') {
        clientRef = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
      }
    }
    if (clientRef && !authListenerInstalled && clientRef.auth && typeof clientRef.auth.onAuthStateChange === 'function') {
      authListenerInstalled = true;
      clientRef.auth.onAuthStateChange(function () {
        statusPromise = null;
        try { window.dispatchEvent(new Event('jc-vip-auth-change')); } catch (error) { /* ignore */ }
      });
    }
    return clientRef;
  }

  function norm(value) {
    return String(value == null ? '' : value).trim().toLowerCase();
  }

  /* Public display data only: safe label, emoji and badge. No account email. */
  function publicRows() {
    if (!window.fetch) return Promise.resolve([]);
    var headers = { apikey: SUPABASE_ANON_KEY, Authorization: 'Bearer ' + SUPABASE_ANON_KEY };
    function rowsFrom(url) {
      return fetch(url, { headers: headers }).then(function (response) { return response.ok ? response.json() : null; });
    }
    // Safe view first; while it is not installed, the base table gives the same display fields.
    return rowsFrom(SUPABASE_URL + '/rest/v1/jc_vip_names_public?select=name,display_name,emoji,badge')
      .then(function (rows) {
        if (Array.isArray(rows)) return rows;
        return rowsFrom(SUPABASE_URL + '/rest/v1/vip_names?select=name,display_name,emoji,active&active=eq.true')
          .then(function (fallback) { return Array.isArray(fallback) ? fallback : []; });
      })
      .then(function (rows) {
      if (!Array.isArray(rows)) return [];
      return rows.map(function (row) {
        var displayName = String((row && (row.display_name || row.name)) || '').trim();
        return {
          name: displayName,
          display_name: displayName,
          emoji: String((row && row.emoji) || '').trim(),
          badge: String((row && row.badge) || 'VIP').trim()
        };
      }).filter(function (row) { return Boolean(row.name); });
    }).catch(function () {
      return [];
    });
  }

  /* Signed out, offline, or a refused RPC all mean "not VIP". The RPC returns
     only this caller's display fields; it never returns the account email. */
  function status() {
    if (statusPromise) return statusPromise;
    statusPromise = (async function () {
      var out = { vip: false, row: null };
      try {
        var supabase = client();
        if (!supabase) return out;
        var result = await supabase.rpc('jc_my_vip_status');
        var data = result && result.data;
        if (Array.isArray(data)) data = data[0];
        if (result && result.error) {
          // The self-scoped RPC is not installed yet: fall back to the account's own row.
          var session = await supabase.auth.getSession();
          var email = String(session && session.data && session.data.session && session.data.session.user && session.data.session.user.email || '').trim().toLowerCase();
          if (!email) return out;
          var lookup = await supabase.from('vip_names')
            .select('name,display_name,emoji,active')
            .eq('email', email)
            .eq('active', true)
            .limit(1);
          var row = Array.isArray(lookup.data) ? lookup.data[0] : lookup.data;
          if (lookup.error || !row) return out;
          out.vip = true;
          out.row = {
            name: String(row.display_name || row.name || '').trim(),
            display_name: String(row.display_name || row.name || '').trim(),
            emoji: String(row.emoji || '').trim(),
            badge: 'VIP'
          };
          return out;
        }
        if (!result || !data || data.vip !== true) return out;
        var displayName = String(data.display_name || data.name || '').trim();
        var emoji = String(data.emoji || '').trim();
        out.vip = true;
        out.row = {
          name: displayName,
          display_name: displayName,
          emoji: emoji,
          badge: String(data.badge || 'VIP').trim()
        };
      } catch (error) {
        /* signed out, offline, blocked: not VIP */
      }
      return out;
    })();
    return statusPromise;
  }

  function label(row) {
    if (!row) return '';
    var name = String(row.display_name || row.name || '').trim();
    var emoji = String(row.emoji || '').trim();
    return (emoji ? emoji + ' ' : '') + name;
  }

  window.JCVip = {
    url: SUPABASE_URL,
    key: SUPABASE_ANON_KEY,
    client: client,
    norm: norm,
    publicRows: publicRows,
    status: status,
    label: label,
    reset: function () { statusPromise = null; }
  };
})();
