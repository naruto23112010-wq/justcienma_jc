/* JustCinema VIP helpers.
 *
 * One place that answers "is the account signed in on this browser a VIP?", so
 * the server split, the watch party, the download button and the chat badges
 * all read the same answer from the same table (vip_names, matched by the
 * signed-in account's email, exactly like the server gating does).
 *
 * Nothing here can grant VIP: vip_names is readable by the site and writable
 * only by the admin function's service role.
 */
(function () {
  'use strict';

  var SUPABASE_URL = 'https://mgdsdwtqidkfpugjigrg.supabase.co';
  var SUPABASE_ANON_KEY = 'sb_publishable_sP2q331LHd8CnrcFUetGLw_UTJ6imK0';

  var clientRef = null;
  var statusPromise = null;

  function client() {
    if (clientRef) return clientRef;
    if (window.supabase && typeof window.supabase.createClient === 'function') {
      clientRef = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    }
    return clientRef;
  }

  function norm(value) {
    return String(value == null ? '' : value).trim().toLowerCase();
  }

  /* Every active VIP row. Used for the chat badge, where the reader has to know
     which names are VIP without asking the sender. Same public read the ticker
     and the chip already do. */
  function publicRows() {
    if (!window.fetch) return Promise.resolve([]);
    return fetch(SUPABASE_URL + '/rest/v1/vip_names?select=name,display_name,emoji&active=eq.true', {
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: 'Bearer ' + SUPABASE_ANON_KEY }
    }).then(function (response) {
      return response.ok ? response.json() : [];
    }).then(function (rows) {
      return Array.isArray(rows) ? rows : [];
    }).catch(function () {
      return [];
    });
  }

  /* {vip:boolean, email:string, row:{name,email,display_name,emoji}|null}
     Signed out, offline, or an unreadable table all mean "not VIP". */
  function status() {
    if (statusPromise) return statusPromise;
    statusPromise = (async function () {
      var out = { vip: false, email: '', row: null };
      try {
        var supabase = client();
        if (!supabase) return out;
        var session = await supabase.auth.getUser();
        var user = session && session.data && session.data.user;
        var email = norm(user && user.email);
        out.email = email;
        if (!email) return out;
        var result = await supabase.from('vip_names').select('name,email,display_name,emoji').eq('active', true);
        var rows = result && !result.error && Array.isArray(result.data) ? result.data : [];
        for (var i = 0; i < rows.length; i += 1) {
          if (norm(rows[i] && rows[i].email) === email) {
            out.vip = true;
            out.row = rows[i];
            break;
          }
        }
      } catch (error) {
        /* signed out, offline, blocked: not VIP */
      }
      return out;
    })();
    return statusPromise;
  }

  /* What a VIP should be called on screen: the owner's custom name and emoji
     when they set them, the account name otherwise. */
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
