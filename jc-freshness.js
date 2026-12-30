/* JustCinema — an open tab picks up a new deploy.
 *
 * A phone browser can keep a tab alive for days, running the JavaScript it
 * loaded back then. Nothing in the HTTP headers can reach that tab, so this
 * asks the server for the current build stamp: the first answer of a tab's
 * life becomes its baseline, and if a later answer differs the tab reloads
 * once onto the new code.
 */
(function () {
  'use strict';
  var KEY = 'jc_build_seen';
  var CHECK_EVERY = 5 * 60 * 1000;

  function stamp() {
    return fetch('version.json?cb=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (json) { return json && json.v ? String(json.v) : ''; })
      .catch(function () { return ''; });
  }
  function remember(value) {
    try { sessionStorage.setItem(KEY, value); } catch (e) { /* private mode */ }
  }
  function seen() {
    try { return sessionStorage.getItem(KEY); } catch (e) { return null; }
  }

  // the first answer of this tab becomes the baseline, so a reload cannot loop
  stamp().then(function (value) { if (value) remember(value); });

  function check() {
    if (document.visibilityState === 'hidden') return;
    stamp().then(function (value) {
      var base = seen();
      if (value && base && value !== base) {
        remember(value);
        window.location.reload();
      } else if (value && !base) {
        remember(value);
      }
    });
  }

  setInterval(check, CHECK_EVERY);
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) setTimeout(check, 1200);
  });
})();
