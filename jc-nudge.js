/* JustCinema subscription nudge.
 *
 * A small prompt that offers the VIP subscription every few visits, never more.
 * Rules, all of them on purpose:
 *   - counts one visit per tab session: reloads and clicks around the same tab count once,
 *     while a fresh visit (a new tab, or the site reopened later) counts again
 *   - shows on every Nth visit, N = NUDGE_EVERY below (3 by default)
 *   - never for an account that is already subscribed
 *   - never twice in the same session, and a dismissal keeps it away for that visit
 *   - never on the party room, and never on the watch page while something is playing
 *
 * To make it more or less often, change NUDGE_EVERY and nothing else.
 */
(function () {
  'use strict';

  var NUDGE_EVERY = 3;

  var SUPABASE_URL = 'https://mgdsdwtqidkfpugjigrg.supabase.co';
  var SUPABASE_ANON_KEY = 'sb_publishable_sP2q331LHd8CnrcFUetGLw_UTJ6imK0';
  var AUTH_KEY = 'sb-mgdsdwtqidkfpugjigrg-auth-token';
  var VISITS_KEY = 'jc_visit_count_v1';
  var SESSION_COUNTED = 'jc_visit_counted_v1';
  var SESSION_SHOWN = 'jc_nudge_shown_v1';

  function path() { return (location.pathname || '').toLowerCase(); }

  function storedSession() {
    try {
      var raw = localStorage.getItem(AUTH_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      var session = parsed && (parsed.currentSession || parsed);
      if (!session || !session.access_token) return null;
      var expiresAt = Number(session.expires_at || 0) * 1000;
      if (expiresAt && expiresAt - Date.now() < 60000) return null;
      return session;
    } catch (error) { return null; }
  }

  function countVisit() {
    try {
      if (sessionStorage.getItem(SESSION_COUNTED)) return Number(localStorage.getItem(VISITS_KEY) || 0);
      sessionStorage.setItem(SESSION_COUNTED, '1');
      var next = Number(localStorage.getItem(VISITS_KEY) || 0) + 1;
      localStorage.setItem(VISITS_KEY, String(next));
      return next;
    } catch (error) { return 0; }
  }

  function alreadyShown() {
    try { return sessionStorage.getItem(SESSION_SHOWN) === '1'; } catch (error) { return true; }
  }

  function markShown() {
    try { sessionStorage.setItem(SESSION_SHOWN, '1'); } catch (error) { /* ignore */ }
  }

  function css() {
    return ''
      + '.jc-nudge{position:fixed;inset-inline:10px;bottom:12px;z-index:2147482000;max-width:430px;margin:0 auto;'
      + 'padding:12px 13px;border-radius:16px;border:1px solid rgba(255,209,102,.45);'
      + 'background:linear-gradient(150deg,rgba(35,25,64,.98),rgba(12,10,24,.99));'
      + 'box-shadow:0 18px 44px rgba(0,0,0,.5);color:#f5f3ff;font-size:.84rem;line-height:1.6;'
      + 'display:flex;gap:10px;align-items:flex-start;animation:jcNudgeIn .35s ease both}'
      + '@keyframes jcNudgeIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}'
      + '.jc-nudge .jc-nudge-text{min-width:0}'
      + '.jc-nudge b{display:block;font-size:.9rem;margin-bottom:3px}'
      + '.jc-nudge small{display:block;color:#b9b3cf;font-size:.76rem}'
      + '.jc-nudge .jc-nudge-actions{display:flex;gap:8px;margin-top:9px}'
      + '.jc-nudge a.jc-nudge-go{padding:8px 12px;border-radius:10px;text-decoration:none;color:#fff;font-weight:800;'
      + 'font-size:.8rem;background:linear-gradient(135deg,#8b5cf6,#38bdf8)}'
      + '.jc-nudge button.jc-nudge-later{background:transparent;border:1px solid rgba(255,255,255,.2);color:#d9d4ea;'
      + 'padding:8px 10px;border-radius:10px;font:inherit;font-size:.78rem;cursor:pointer}'
      + '.jc-nudge button.jc-nudge-close{background:transparent;border:0;color:#b9b3cf;font-size:1rem;line-height:1;'
      + 'cursor:pointer;padding:2px 4px}'
      + '@media (max-width:400px){.jc-nudge{inset-inline:8px;bottom:8px;padding:11px}}';
  }

  function dismiss(node) {
    markShown();
    if (node && node.parentNode) node.parentNode.removeChild(node);
  }

  function show() {
    var style = document.createElement('style');
    style.textContent = css();
    (document.head || document.documentElement).appendChild(style);

    var box = document.createElement('div');
    box.className = 'jc-nudge';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', 'اشتراك VIP');
    box.innerHTML = ''
      + '<div class="jc-nudge-text">'
      + '  <b>⭐ جرّب VIP</b>'
      + '  <small>بدون إعلانات، السيرفرات كلها، ونقط تتحول لشهر مجاني أو كاش باك.</small>'
      + '  <div class="jc-nudge-actions">'
      + '    <a class="jc-nudge-go" href="subscribe.html">اشترك من هنا</a>'
      + '    <button type="button" class="jc-nudge-later">مش دلوقتي</button>'
      + '  </div>'
      + '</div>'
      + '<button type="button" class="jc-nudge-close" aria-label="إغلاق">✕</button>';
    document.body.appendChild(box);

    Array.prototype.slice.call(box.querySelectorAll('.jc-nudge-later, .jc-nudge-close')).forEach(function (btn) {
      btn.addEventListener('click', function () { dismiss(box); });
    });
  }

  function isPlaying() {
    var media = document.querySelectorAll('video, audio');
    for (var i = 0; i < media.length; i += 1) {
      if (media[i] && !media[i].paused && !media[i].ended) return true;
    }
    return false;
  }

  function allowedHere() {
    if (path().indexOf('party') !== -1) return false;
    if (path().indexOf('watch') !== -1 && isPlaying()) return false;
    return true;
  }

  function gateOpen() {
    var gate = document.getElementById('jc-profile-gate');
    return Boolean(gate && gate.classList.contains('is-open'));
  }

  // The profile chooser sits above everything; wait for it to close instead of
  // sliding the prompt in behind it.
  function whenGateCloses(fn) {
    var tries = 0;
    var timer = setInterval(function () {
      tries += 1;
      if (!gateOpen()) { clearInterval(timer); fn(); return; }
      if (tries > 60) clearInterval(timer);
    }, 1000);
  }

  var visitNumber = 0;

  function maybeShow() {
    if (alreadyShown()) return;
    if (gateOpen()) { whenGateCloses(maybeShow); return; }
    if (!visitNumber || visitNumber % NUDGE_EVERY !== 0) return;
    if (!allowedHere()) return;

    var session = storedSession();
    if (!session) { show(); return; }

    fetch(SUPABASE_URL + '/rest/v1/rpc/jc_my_vip_status', {
      method: 'POST',
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: 'Bearer ' + session.access_token, 'Content-Type': 'application/json' },
      body: '{}'
    }).then(function (response) { return response.ok ? response.json() : null; })
      .then(function (data) {
        if (data && data.vip === true) return; // already subscribed: never nudge
        if (!allowedHere()) return;            // the player may have started while we checked
        show();
      })
      .catch(function () { /* a failed check means no prompt, never a broken page */ });
  }

  function boot() {
    // Count the visit immediately: the profile chooser may stay open a while,
    // and the count belongs to the visit, not to the moment the prompt is allowed.
    visitNumber = countVisit();
    // Let the page settle first; the prompt is the last thing a visitor should notice.
    setTimeout(maybeShow, 2500);
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible' && !alreadyShown()) maybeShow();
    });
  }

  window.JCNudge = { visits: function () { try { return Number(localStorage.getItem(VISITS_KEY) || 0); } catch (e) { return 0; } } };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
