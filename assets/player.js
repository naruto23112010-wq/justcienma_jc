/* Just Cinema — self-contained player URLs (VidFast default, Vidora fallback).
   Same contract the old analytics.js exposed: window.JCPlayers.loadPlayer(iframeId, provider, params).
   Only the two servers that actually respond are here. */
(function () {
  'use strict';
  var VIDFAST = 'https://player.vidfast.vc';
  var VIDORA = 'https://vidora.ac';

  function paramsFrom(el) {
    var d = el ? el.dataset : {};
    return {
      type: d.type === 'tv' ? 'tv' : 'movie',
      id: d.id || '',
      season: d.season || 1,
      episode: d.episode || 1
    };
  }

  function vidfastUrl(p) {
    if (!p.id) throw new Error('missing id');
    var path = '/' + (p.type === 'tv' ? 'tv' : 'movie') + '/' + encodeURIComponent(p.id);
    if (p.type === 'tv') path += '/' + Number(p.season || 1) + '/' + Number(p.episode || 1);
    var u = new URL(path, VIDFAST);
    u.searchParams.set('autoPlay', 'true');
    u.searchParams.set('hideServer', 'true');
    u.searchParams.set('title', 'false');
    return u.toString();
  }

  function vidoraUrl(p) {
    if (!p.id) throw new Error('missing id');
    var path = p.type === 'tv'
      ? '/tv/' + encodeURIComponent(p.id) + '/' + Number(p.season || 1) + '/' + Number(p.episode || 1)
      : '/movie/' + encodeURIComponent(p.id);
    var u = new URL(path, VIDORA);
    u.searchParams.set('primaryColor', '8b5cf6');
    u.searchParams.set('secondaryColor', '24133f');
    u.searchParams.set('iconColor', 'ffffff');
    u.searchParams.set('title', 'true');
    u.searchParams.set('poster', 'true');
    u.searchParams.set('autoplay', 'true');
    u.searchParams.set('nextbutton', 'true');
    return u.toString();
  }

  function loadPlayer(iframeId, provider, params) {
    var iframe = document.getElementById(iframeId);
    if (!iframe) return false;
    try {
      var p = params && params.id ? params : paramsFrom(document.getElementById('jc-player'));
      iframe.src = provider === 'vidora' ? vidoraUrl(p) : vidfastUrl(p);
      iframe.setAttribute('allowfullscreen', 'true');
      iframe.setAttribute('allow', 'autoplay; fullscreen; picture-in-picture; encrypted-media');
      return true;
    } catch (e) {
      console.error('player error', e);
      return false;
    }
  }

  window.JCPlayers = { loadPlayer: loadPlayer, vidfastUrl: vidfastUrl, vidoraUrl: vidoraUrl };
})();
