/* JustCinema shared watchlist.
 *
 * A profile's saved list packed into the link itself. Nothing is uploaded: the
 * list travels in the URL, so sharing works without an account, a table or a
 * server, and the person who opens the link sees exactly what was shared.
 *
 * The payload is compressed when the browser supports it, so a normal list
 * stays well inside what a chat app will carry.
 */
(function () {
  'use strict';

  var MAX_ITEMS = 60;
  var MAX_TITLE = 90;

  function toBase64Url(bytes) {
    var binary = '';
    for (var i = 0; i < bytes.length; i += 1) binary += String.fromCharCode(bytes[i]);
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function fromBase64Url(text) {
    var padded = String(text || '').replace(/-/g, '+').replace(/_/g, '/');
    while (padded.length % 4) padded += '=';
    var binary = atob(padded);
    var bytes = new Uint8Array(binary.length);
    for (var i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
    return bytes;
  }

  function encodeUtf8(text) { return new TextEncoder().encode(text); }
  function decodeUtf8(bytes) { return new TextDecoder().decode(bytes); }

  async function deflate(text) {
    if (typeof CompressionStream !== 'function') return null;
    try {
      var stream = new Blob([encodeUtf8(text)]).stream().pipeThrough(new CompressionStream('deflate-raw'));
      var buffer = await new Response(stream).arrayBuffer();
      return new Uint8Array(buffer);
    } catch (error) {
      return null;
    }
  }

  async function inflate(bytes) {
    if (typeof DecompressionStream !== 'function') return null;
    try {
      var stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
      var buffer = await new Response(stream).arrayBuffer();
      return decodeUtf8(new Uint8Array(buffer));
    } catch (error) {
      return null;
    }
  }

  function compact(items) {
    var list = Array.isArray(items) ? items : [];
    return list
      .filter(function (item) { return item && item.id != null && String(item.id).trim(); })
      .slice(0, MAX_ITEMS)
      .map(function (item) {
        var type = String(item.media_type || 'movie');
        var short = type === 'tv' ? 't' : (type === 'custom' ? 'c' : 'm');
        var title = String(item.title || item.name || '').slice(0, MAX_TITLE);
        var poster = String(item.poster_path || '');
        var vote = Number(item.vote_average || 0);
        var row = { t: short, i: item.id, n: title };
        if (poster) row.p = poster;
        if (vote > 0) row.v = Math.round(vote * 10) / 10;
        if (item.year) row.y = item.year;
        return row;
      });
  }

  function expand(rows) {
    return (Array.isArray(rows) ? rows : []).map(function (row) {
      var type = row.t === 't' ? 'tv' : (row.t === 'c' ? 'custom' : 'movie');
      return {
        id: row.i,
        media_type: type,
        title: String(row.n || ''),
        poster_path: String(row.p || ''),
        vote_average: Number(row.v || 0),
        year: row.y || null
      };
    });
  }

  async function encode(items) {
    var json = JSON.stringify(compact(items));
    var packed = await deflate(json);
    if (packed && packed.length) return 'Z' + toBase64Url(packed);
    return 'J' + toBase64Url(encodeUtf8(json));
  }

  async function decode(token) {
    var text = String(token || '').trim();
    if (!text) return [];
    var head = text.charAt(0);
    var body = text.slice(1);
    var json = '';
    if (head === 'Z') {
      json = await inflate(fromBase64Url(body));
    } else if (head === 'J') {
      json = decodeUtf8(fromBase64Url(body));
    } else {
      json = decodeUtf8(fromBase64Url(text));
    }
    if (!json) throw new Error('الرابط مش مقروء');
    var rows = JSON.parse(json);
    if (!Array.isArray(rows)) throw new Error('الرابط مش قايمة');
    return expand(rows);
  }

  function link(items, base) {
    var here = base || (location.origin + location.pathname);
    var dir = here.replace(/[^/]*$/, '');
    return encode(items).then(function (token) {
      return dir + 'shared-list.html?d=' + token;
    });
  }

  window.JCSharedList = { encode: encode, decode: decode, link: link, compact: compact, expand: expand };
})();
