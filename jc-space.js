/* JustCinema — VIP space store.
 *
 * One document per profile holds the VIP extras that need to survive a device
 * change: the watchlists (with their name, cover and privacy), the profile
 * card shape, and the viewing calendar.
 *
 * Where it lives, in order:
 *   1. Supabase table jc_profile_space (one jsonb row per profile), when the
 *      visitor is signed in and the table has been created.
 *   2. localStorage, always, as an instant cache and as the whole store for a
 *      visitor who is signed out or while the table is still missing.
 *
 * When the cloud is reachable and the local copy is the newer one, the local
 * document is pushed up once, so anything built on the device is not lost the
 * day the table appears.
 */
(function () {
  'use strict';

  var TABLE = 'jc_profile_space';
  var LOCAL_PREFIX = 'jc_space_v1_';
  var LIST_KEY = 'jc_profiles_list_v1';
  var ACTIVE_KEY = 'ac_active_profile_v1';

  var clientRef = null;
  var cloudState = 'unknown'; /* 'unknown' | 'ready' | 'off' */
  var profileIdCache = null;
  var saveTimer = null;
  var pendingDoc = null;
  var pendingResolve = [];

  function client() {
    if (clientRef) return clientRef;
    if (window.JCVip && typeof window.JCVip.client === 'function') {
      clientRef = window.JCVip.client();
    }
    if (!clientRef && window.__jcSupabaseClient && typeof window.__jcSupabaseClient.from === 'function') {
      clientRef = window.__jcSupabaseClient;
    }
    if (!clientRef && window.supabase && typeof window.supabase.createClient === 'function') {
      var url = (window.JCVip && window.JCVip.url) || 'https://mgdsdwtqidkfpugjigrg.supabase.co';
      var key = (window.JCVip && window.JCVip.key) || 'sb_publishable_sP2q331LHd8CnrcFUetGLw_UTJ6imK0';
      clientRef = window.supabase.createClient(url, key);
    }
    return clientRef;
  }

  function readJson(key) {
    try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) { return null; }
  }

  function isKidsName(name) {
    var n = String(name || '').trim().toLowerCase();
    return n === 'kids' || n === 'اطفال' || n === 'الاطفال';
  }

  function profileName() {
    var active = readJson(ACTIVE_KEY);
    if (active && active.name && !isKidsName(active.name)) return String(active.name);
    var list = readJson(LIST_KEY);
    if (Array.isArray(list)) {
      var grown = list.filter(function (p) { return p && p.name && !isKidsName(p.name) && !p.isKids; });
      if (grown.length) return String(grown[0].name);
    }
    return 'Adham';
  }

  function activeProfile() {
    var active = readJson(ACTIVE_KEY);
    if (active && active.name) return active;
    var list = readJson(LIST_KEY);
    if (Array.isArray(list) && list.length) return list[0];
    return null;
  }

  function blank() {
    return { lists: [], card: {}, calendar: [], appearance: {}, updatedAt: 0 };
  }

  function normalise(raw) {
    var doc = blank();
    if (!raw || typeof raw !== 'object') return doc;
    if (Array.isArray(raw.lists)) {
      doc.lists = raw.lists.filter(function (l) { return l && l.id; }).map(function (l) {
        return {
          id: String(l.id),
          name: String(l.name || 'قايمة').slice(0, 40),
          cover: String(l.cover || ''),
          private: Boolean(l.private),
          createdAt: Number(l.createdAt || 0),
          items: Array.isArray(l.items) ? l.items.filter(function (i) { return i && i.id != null; }).map(function (i) {
            return {
              id: i.id,
              media_type: i.media_type === 'tv' ? 'tv' : 'movie',
              title: String(i.title || i.name || ''),
              poster_path: String(i.poster_path || ''),
              vote_average: Number(i.vote_average || 0),
              addedAt: Number(i.addedAt || 0)
            };
          }) : []
        };
      });
    }
    if (raw.card && typeof raw.card === 'object') doc.card = raw.card;
    if (raw.appearance && typeof raw.appearance === 'object') {
      var theme = String(raw.appearance.theme || '');
      var frameId = String(raw.appearance.frameId || '');
      // The store can also set a bought title and a home background; they ride
      // in the same appearance document, so they must survive a save/load.
      var title = String(raw.appearance.title || '');
      var homeBg = String(raw.appearance.homeBg || '');
      // A cover behind the profile card, the title pinned to the home page and
      // the animation on a bought animated frame ride in the same document.
      var banner = String(raw.appearance.banner || '');
      var pinnedTitle = String(raw.appearance.pinnedTitle || '');
      var frameAnim = String(raw.appearance.frameAnim || '');
      doc.appearance = {
        theme: /^[a-z0-9_-]{1,40}$/.test(theme) ? theme : '',
        frameId: /^[a-z0-9_-]{1,40}$/.test(frameId) ? frameId : '',
        title: /^[a-z0-9_-]{1,40}$/.test(title) ? title : '',
        homeBg: /^[a-z0-9_-]{1,40}$/.test(homeBg) ? homeBg : '',
        banner: /^[a-z0-9_-]{1,40}$/.test(banner) ? banner : '',
        pinnedTitle: /^[a-z0-9_-]{1,40}$/.test(pinnedTitle) ? pinnedTitle : '',
        frameAnim: /^[a-z0-9_-]{1,40}$/.test(frameAnim) ? frameAnim : ''
      };
    }
    if (Array.isArray(raw.calendar)) {
      doc.calendar = raw.calendar.filter(function (e) { return e && e.id && e.at; }).map(function (e) {
        return {
          id: String(e.id),
          title: String(e.title || '').slice(0, 80),
          at: String(e.at),
          note: String(e.note || '').slice(0, 140)
        };
      });
    }
    doc.updatedAt = Number(raw.updatedAt || 0);
    return doc;
  }

  function localKey() { return LOCAL_PREFIX + profileName(); }

  function readLocal() {
    return normalise(readJson(localKey()));
  }

  function writeLocal(doc) {
    try { localStorage.setItem(localKey(), JSON.stringify(doc)); } catch (e) { /* full or blocked */ }
  }

  /* The profile row id is what the cloud row hangs off. A profile made on this
     device before signing in has no id yet, so it is looked up by name once. */
  function resolveProfileId(supabase) {
    if (profileIdCache) return Promise.resolve(profileIdCache);
    var active = activeProfile();
    if (active && active.id) {
      profileIdCache = String(active.id);
      return Promise.resolve(profileIdCache);
    }
    var name = profileName();
    return supabase.from('profiles').select('id,name').then(function (res) {
      var rows = (res && res.data) || [];
      var match = rows.filter(function (r) { return String(r.name || '').trim().toLowerCase() === name.trim().toLowerCase(); })[0];
      if (!match) return null;
      profileIdCache = String(match.id);
      try {
        var list = readJson(LIST_KEY);
        if (Array.isArray(list)) {
          list = list.map(function (p) { return (p && p.name === name) ? Object.assign({}, p, { id: match.id }) : p; });
          localStorage.setItem(LIST_KEY, JSON.stringify(list));
        }
        var act = readJson(ACTIVE_KEY);
        if (act && act.name === name) localStorage.setItem(ACTIVE_KEY, JSON.stringify(Object.assign({}, act, { id: match.id })));
      } catch (e) { /* ignore */ }
      return profileIdCache;
    }).catch(function () { return null; });
  }

  function sessionUser(supabase) {
    return supabase.auth.getSession().then(function (res) {
      var session = res && res.data && res.data.session;
      return session && session.user ? session.user : null;
    }).catch(function () { return null; });
  }

  /* A cold load can ask for the session before the client has restored it from
     storage. Answering "no session" then would show an empty page to a VIP who
     does have lists, so wait briefly for the sign-in to land. */
  function settledUser(supabase) {
    return sessionUser(supabase).then(function (user) {
      if (user) return user;
      return new Promise(function (resolve) {
        var finished = false;
        var timer = null;
        var subscription = null;
        function finish(found) {
          if (finished) return;
          finished = true;
          if (timer) clearTimeout(timer);
          try {
            if (subscription && typeof subscription.unsubscribe === 'function') subscription.unsubscribe();
          } catch (e) { /* ignore */ }
          resolve(found);
        }
        timer = setTimeout(function () { finish(null); }, 1500);
        try {
          var listening = supabase.auth.onAuthStateChange(function (event, session) {
            if (session && session.user) finish(session.user);
          });
          subscription = listening && listening.data ? listening.data.subscription : null;
        } catch (e) { finish(null); }
      });
    });
  }

  function cloudRead() {
    var supabase = client();
    if (!supabase) return Promise.resolve({ state: 'off', doc: null, user: null });
    return settledUser(supabase).then(function (user) {
      if (!user) return { state: 'off', doc: null, user: null, signedOut: true };
      return resolveProfileId(supabase).then(function (profileId) {
        if (!profileId) return { state: 'off', doc: null, user: user };
        return supabase.from(TABLE).select('data,updated_at').eq('profile_id', profileId).limit(1).then(function (res) {
          if (res && res.error) {
            cloudState = 'off';
            return { state: 'off', doc: null, user: user, error: res.error };
          }
          cloudState = 'ready';
          var row = (res && res.data && res.data[0]) || null;
          return { state: 'ready', doc: row ? normalise(row.data) : null, user: user, profileId: profileId };
        });
      });
    }).catch(function () { return { state: 'off', doc: null, user: null }; });
  }

  function cloudWrite(doc, user, profileId) {
    var supabase = client();
    if (!supabase || !user || !profileId) return Promise.resolve(false);
    var payload = {
      profile_id: profileId,
      user_id: user.id,
      data: { lists: doc.lists, card: doc.card, calendar: doc.calendar, appearance: doc.appearance || {}, updatedAt: doc.updatedAt },
      updated_at: new Date().toISOString()
    };
    return supabase.from(TABLE).upsert(payload, { onConflict: 'profile_id' }).then(function (res) {
      if (res && res.error) { cloudState = 'off'; return false; }
      cloudState = 'ready';
      return true;
    }).catch(function () { return false; });
  }

  /* Load: cloud wins when it is newer, otherwise the local copy is pushed up. */
  function load() {
    var local = readLocal();
    return cloudRead().then(function (res) {
      if (res.state !== 'ready') return { doc: local, cloud: false, signedOut: Boolean(res.signedOut) };
      var cloud = res.doc;
      if (!cloud || (!cloud.updatedAt && !cloud.lists.length && !cloud.calendar.length && !Object.keys(cloud.card || {}).length && !Object.keys(cloud.appearance || {}).length)) {
        if (local.updatedAt) cloudWrite(local, res.user, res.profileId);
        return { doc: local, cloud: true };
      }
      if (local.updatedAt > cloud.updatedAt) {
        cloudWrite(local, res.user, res.profileId);
        return { doc: local, cloud: true };
      }
      writeLocal(cloud);
      return { doc: cloud, cloud: true };
    });
  }

  /* Save: local first (instant, survives a dead network), cloud right after. */
  function save(doc) {
    var next = normalise(doc);
    next.updatedAt = Date.now();
    writeLocal(next);
    pendingDoc = next;
    return new Promise(function (resolve) {
      pendingResolve.push(resolve);
      if (saveTimer) clearTimeout(saveTimer);
      saveTimer = setTimeout(flush, 400);
    });
  }

  function flush() {
    saveTimer = null;
    var doc = pendingDoc;
    var waiting = pendingResolve;
    pendingDoc = null;
    pendingResolve = [];
    if (!doc) { waiting.forEach(function (fn) { fn(false); }); return; }
    var supabase = client();
    if (!supabase) { waiting.forEach(function (fn) { fn(false); }); return; }
    sessionUser(supabase).then(function (user) {
      if (!user) { waiting.forEach(function (fn) { fn(false); }); return; }
      return resolveProfileId(supabase).then(function (profileId) {
        return cloudWrite(doc, user, profileId).then(function (ok) {
          waiting.forEach(function (fn) { fn(ok); });
        });
      });
    }).catch(function () { waiting.forEach(function (fn) { fn(false); }); });
  }

  /* A quick flush when the page is being left, so a save is not lost to the
     debounce window. */
  window.addEventListener('pagehide', function () {
    if (saveTimer && pendingDoc) {
      var doc = pendingDoc;
      var supabase = client();
      if (supabase) {
        sessionUser(supabase).then(function (user) {
          if (!user) return;
          return resolveProfileId(supabase).then(function (profileId) { return cloudWrite(doc, user, profileId); });
        });
      }
    }
  });

  /* VIP is whatever the account's own row says. window.JC_VIP_CHECK is the
     shared check jc-vip-chip.js publishes; a page that does not load that
     script still has to answer the same question, so the account RPC is the
     fallback. Reading a missing check as "not VIP" turned a VIP away. */
  function isVip() {
    if (!cachedVip()) return freshVip();
    /* the cached row only counts while somebody is signed in on this device */
    var supabase = client();
    return sessionUser(supabase).then(function (user) {
      return user ? true : freshVip();
    });
  }

  function freshVip() {
    if (typeof window.JC_VIP_CHECK === 'function') {
      return Promise.resolve(window.JC_VIP_CHECK())
        .then(function (row) { return Boolean(row); })
        .catch(function () { return accountIsVip(); });
    }
    return accountIsVip();
  }

  /* A VIP who has been here before is answered from the row the shared check
     cached last time, so the page does not sit on a spinner while the account
     call travels. The fresh answer still lands and is what the store uses. */
  function cachedVip() {
    try {
      if (typeof window.JC_VIP_CACHED !== 'function') return false;
      if (!window.JC_VIP_CACHED()) return false;
      return Boolean(client());
    } catch (e) { return false; }
  }

  function accountIsVip() {
    if (window.JCVip && typeof window.JCVip.status === 'function') {
      return Promise.resolve(window.JCVip.status())
        .then(function (status) { return Boolean(status && status.vip); })
        .catch(function () { return false; });
    }
    return Promise.resolve(false);
  }

  window.JCVipSpace = {
    load: load,
    save: save,
    flush: flush,
    isVip: isVip,
    profileName: profileName,
    activeProfile: activeProfile,
    readLocal: readLocal,
    blank: blank,
    state: function () { return cloudState; },
    newId: function () {
      if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
      return 'id-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    },
    /* Upload a cover image into the avatar bucket under the signed-in account. */
    uploadCover: function (file) {
      var supabase = client();
      if (!supabase || !file) return Promise.resolve(null);
      return sessionUser(supabase).then(function (user) {
        if (!user) return null;
        return shrinkImage(file).then(function (blob) {
          if (!blob) return null;
          var ext = blob.type === 'image/png' ? 'png' : 'jpg';
          var path = user.id + '/lists/' + (Date.now().toString(36)) + '.' + ext;
          return supabase.storage.from('jc-profile-avatars').upload(path, blob, { contentType: blob.type, upsert: false })
            .then(function (res) {
              if (res && res.error) return null;
              return path;
            });
        });
      }).catch(function () { return null; });
    },
    coverUrl: function (path) {
      var supabase = client();
      if (!supabase || !path || /^https?:/i.test(path)) return Promise.resolve(path || '');
      return supabase.storage.from('jc-profile-avatars').createSignedUrl(path, 604800)
        .then(function (res) { return (res && res.data && res.data.signedUrl) || ''; })
        .catch(function () { return ''; });
    }
  };

  /* A cover is a thumbnail, not a photo library: shrink it before upload so a
     5 MB phone picture does not become a 5 MB page asset. */
  function shrinkImage(file) {
    return new Promise(function (resolve) {
      if (!/^image\//.test(file.type)) { resolve(null); return; }
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        var max = 720;
        var w = img.naturalWidth || max;
        var h = img.naturalHeight || max;
        var scale = Math.min(1, max / Math.max(w, h));
        var canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(w * scale));
        canvas.height = Math.max(1, Math.round(h * scale));
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);
        if (canvas.toBlob) canvas.toBlob(function (blob) { resolve(blob); }, 'image/jpeg', 0.82);
        else resolve(null);
      };
      img.onerror = function () { URL.revokeObjectURL(url); resolve(null); };
      img.src = url;
    });
  }
})();
