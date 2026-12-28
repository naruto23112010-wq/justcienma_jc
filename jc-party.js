/* JustCinema watch party room.
 *
 * A VIP room: the player, a shared chat, and a countdown everybody can start at
 * the same moment. Rooms live on a Supabase Realtime channel, so nothing is
 * stored and a room disappears when its last tab closes.
 *
 * What it does not do: it cannot start, pause or seek the video inside the
 * third-party player for anyone else. The countdown is the honest version of
 * "watch together", and the page says so.
 */
(function () {
  'use strict';

  var SUPABASE_URL = 'https://mgdsdwtqidkfpugjigrg.supabase.co';
  var SUPABASE_ANON_KEY = 'sb_publishable_sP2q331LHd8CnrcFUetGLw_UTJ6imK0';

  var SERVERS = ['cinezo', 'vidrift', 'anyembed', 'vidnest', 'vidnext', 'vidora', 'vidzee', 'vidapi', 'vidfast', 'autoembed', 'vidy', 'vidrock'];
  var SERVER_LABELS = {
    cinezo: 'Cinezo', vidrift: 'VidRift', anyembed: 'AnyEmbed', vidnest: 'VidNest',
    vidnext: 'VidNext', vidora: 'Vidora', vidzee: 'VidZee', vidapi: 'VidAPI',
    vidfast: 'VidFast', autoembed: 'AutoEmbed', vidy: 'Vidy', vidrock: 'VidRock'
  };
  var FRAME_ID = 'jcparty-frame';

  function css() {
    return ''
      + '.jcparty{--p-line:rgba(255,255,255,.12);--p-gold:#fbbf24;--p-cyan:#38bdf8;'
      + 'display:grid;gap:12px;margin-top:14px;padding:14px;border:1px solid var(--p-line);'
      + 'border-radius:16px;background:linear-gradient(180deg,rgba(16,26,44,.92),rgba(8,12,22,.94));'
      + "color:#f3f7ff;font-family:system-ui,-apple-system,Tahoma,sans-serif}"
      + '.jcparty *{box-sizing:border-box}'
      + '.jcparty [hidden]{display:none!important}'
      + '.jcparty-head{display:flex;flex-wrap:wrap;align-items:center;gap:10px;justify-content:space-between}'
      + '.jcparty-code{display:inline-flex;align-items:center;gap:6px;font-size:.78rem;color:#c7d5ea}'
      + '.jcparty-code b{font-size:1.05rem;letter-spacing:.14em;color:var(--p-gold);font-weight:900}'
      + '.jcparty-btn{font:inherit;font-weight:800;font-size:.8rem;padding:9px 13px;border-radius:10px;'
      + 'border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.06);color:#f3f7ff;cursor:pointer}'
      + '.jcparty-btn:hover{background:rgba(255,255,255,.12)}'
      + '.jcparty-btn.gold{background:linear-gradient(135deg,#fbbf24,#f59e0b);color:#1a1205;border-color:transparent}'
      + '.jcparty-btn.ghost{background:transparent}'
      + '.jcparty-members{font-size:.75rem;color:#9aabc3}'
      + '.jcparty-grid{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(0,1fr);gap:12px}'
      + '@media(max-width:820px){.jcparty-grid{grid-template-columns:1fr}}'
      + '.jcparty-stage{display:grid;gap:10px;min-width:0}'
      + '.jcparty-title{font-size:.95rem;font-weight:900;line-height:1.35}'
      + '.jcparty-frame{position:relative;width:100%;aspect-ratio:16/9;border-radius:12px;overflow:hidden;'
      + 'background:#04060c;border:1px solid var(--p-line)}'
      + '.jcparty-frame iframe,.jcparty-frame video{width:100%;height:100%;border:0;display:block}'
      + '.jcparty-placeholder{display:grid;place-items:center;height:100%;padding:16px;text-align:center;'
      + 'font-size:.82rem;color:#9aabc3;line-height:1.6}'
      + '.jcparty-servers{display:flex;flex-wrap:wrap;gap:6px}'
      + '.jcparty-servers button{font-size:.72rem;padding:6px 10px;border-radius:8px;border:1px solid rgba(255,255,255,.14);'
      + 'background:rgba(255,255,255,.05);color:#dbe6f5;cursor:pointer;font-weight:700}'
      + '.jcparty-servers button.on{background:rgba(251,191,36,.18);border-color:rgba(251,191,36,.6);color:#fde68a}'
      + '.jcparty-clock{display:flex;flex-wrap:wrap;align-items:center;gap:10px;padding:10px 12px;border-radius:12px;'
      + 'border:1px solid rgba(56,189,248,.32);background:rgba(56,189,248,.08)}'
      + '.jcparty-clock strong{font-size:1.25rem;font-variant-numeric:tabular-nums;color:#bae6fd}'
      + '.jcparty-clock.ready{border-color:rgba(251,191,36,.55);background:rgba(251,191,36,.12)}'
      + '.jcparty-clock.ready strong{color:#fde68a}'
      + '.jcparty-clock span{font-size:.78rem;color:#c7d5ea;line-height:1.5}'
      + '.jcparty-controls{display:flex;flex-wrap:wrap;gap:8px}'
      + '.jcparty-play{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:52px;'
      + 'border:0;border-radius:12px;background:linear-gradient(135deg,#fbbf24,#f59e0b);color:#1a1205;'
      + 'font:inherit;font-size:.95rem;font-weight:950;cursor:pointer}'
      + '.jcparty-play.live{box-shadow:0 0 0 3px rgba(251,191,36,.35);animation:jcpartyPulse 1.6s ease-in-out infinite}'
      + '@keyframes jcpartyPulse{0%,100%{box-shadow:0 0 0 3px rgba(251,191,36,.25)}50%{box-shadow:0 0 0 8px rgba(251,191,36,.12)}}'
      + '.jcparty-note{margin:0;font-size:.72rem;color:#9aabc3;line-height:1.6}'
      + '.jcparty-chat{display:grid;grid-template-rows:auto 1fr auto;gap:8px;min-width:0;'
      + 'border:1px solid var(--p-line);border-radius:12px;padding:10px;background:rgba(4,7,14,.55)}'
      + '.jcparty-chat h3{margin:0;font-size:.82rem;color:#c7d5ea;font-weight:900}'
      + '.jcparty-messages{display:flex;flex-direction:column;gap:7px;overflow-y:auto;min-height:180px;max-height:46vh;'
      + 'padding-inline-end:2px}'
      + '.jcparty-msg{padding:7px 10px;border-radius:11px;background:rgba(255,255,255,.06);font-size:.82rem;'
      + 'line-height:1.55;overflow-wrap:anywhere}'
      + '.jcparty-msg b{color:#93c5fd;font-weight:800}'
      + '.jcparty-msg.sys{background:transparent;color:#8fa3bd;font-size:.74rem;padding:0 2px}'
      + '.jcparty-vip{display:inline-block;margin-inline-start:6px;padding:1px 6px;border-radius:999px;'
      + 'background:linear-gradient(135deg,#fbbf24,#f59e0b);color:#1a1205;font-size:.6rem;font-weight:900;'
      + 'letter-spacing:.4px;vertical-align:middle}'
      + '.jcparty-form{display:flex;gap:7px}'
      + '.jcparty-form input{flex:1 1 auto;min-width:0;font:inherit;font-size:.82rem;padding:10px 12px;border-radius:10px;'
      + 'border:1px solid rgba(255,255,255,.16);background:#070b14;color:#f3f7ff}'
      + '.jcparty-form button{flex:0 0 auto}'
      + '@media(max-width:600px){.jcparty{padding:11px;border-radius:14px}.jcparty-messages{max-height:38vh}'
      + '.jcparty-clock strong{font-size:1.1rem}}'
      + '@media(prefers-reduced-motion:reduce){.jcparty *{transition:none!important;animation:none!important}}';
  }

  function injectStyle() {
    if (document.getElementById('jcparty-style')) return;
    var style = document.createElement('style');
    style.id = 'jcparty-style';
    style.textContent = css();
    (document.head || document.documentElement).appendChild(style);
  }

  function makeCode() {
    var alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    var out = '';
    for (var i = 0; i < 6; i += 1) out += alphabet[Math.floor(Math.random() * alphabet.length)];
    return out;
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function pad(value) { return (value < 10 ? '0' : '') + value; }

  function clockText(ms) {
    var total = Math.max(0, Math.round(ms / 1000));
    var minutes = Math.floor(total / 60);
    var seconds = total % 60;
    return pad(minutes) + ':' + pad(seconds);
  }

  function watchUrl(title) {
    if (!title || !title.id) return '';
    if (title.type === 'custom') return 'watch.html?custom=' + encodeURIComponent(title.id);
    var url = 'watch.html?type=' + (title.type === 'tv' ? 'tv' : 'movie') + '&id=' + encodeURIComponent(title.id);
    if (title.type === 'tv' && title.season && title.episode) {
      url += '&season=' + encodeURIComponent(title.season) + '&episode=' + encodeURIComponent(title.episode);
    }
    return url;
  }

  function mount(options) {
    var opts = options || {};
    var container = typeof opts.container === 'string' ? document.getElementById(opts.container) : opts.container;
    if (!container) return null;
    injectStyle();

    var supabase = (window.JCVip && window.JCVip.client && window.JCVip.client())
      || (window.supabase && window.supabase.createClient
        ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
        : null);
    if (!supabase) {
      container.innerHTML = '<p class="jcparty-note">خدمة الغرف مش متاحة دلوقتي. جرّب تحديث الصفحة.</p>';
      return null;
    }

    var state = {
      code: String(opts.code || '').toUpperCase() || makeCode(),
      host: Boolean(opts.host),
      me: { name: String((opts.me && opts.me.name) || 'ضيف').slice(0, 24), emoji: String((opts.me && opts.me.emoji) || '') },
      title: opts.title && opts.title.id ? opts.title : null,
      server: 'vidnest',
      startAt: 0,
      loadedServer: '',
      vipNames: {},
      members: 1,
      channel: null
    };

    container.innerHTML = ''
      + '<div class="jcparty">'
      + '  <div class="jcparty-head">'
      + '    <span class="jcparty-code">كود الغرفة <b data-code></b></span>'
      + '    <span class="jcparty-members" data-members></span>'
      + '    <button class="jcparty-btn gold" type="button" data-copy>🔗 انسخ رابط الدعوة</button>'
      + '  </div>'
      + '  <div class="jcparty-grid">'
      + '    <div class="jcparty-stage">'
      + '      <div class="jcparty-title" data-title>مستنيين صاحب الغرفة يختار العمل...</div>'
      + '      <div class="jcparty-frame"><div class="jcparty-placeholder" data-placeholder>المشغل هيظهر هنا لما الغرفة تبدأ.</div></div>'
      + '      <div class="jcparty-servers" data-servers hidden></div>'
      + '      <button class="jcparty-play" type="button" data-play>▶ شغّل المشغل</button>'
      + '      <div class="jcparty-clock" data-clock><strong data-clock-value>--:--</strong><span data-clock-copy>لسه مفيش ميعاد بداية.</span></div>'
      + '      <div class="jcparty-controls" data-controls hidden>'
      + '        <button class="jcparty-btn gold" type="button" data-start-30>ابدأ بعد 30 ثانية</button>'
      + '        <button class="jcparty-btn" type="button" data-start-now>ابدأ دلوقتي</button>'
      + '        <button class="jcparty-btn ghost" type="button" data-cancel>إلغاء الميعاد</button>'
      + '      </div>'
      + '      <p class="jcparty-note">الغرفة بتزامن البداية والشات بس. المشغل من طرف تالت، فمحدش يقدر يوقف أو يقدّم الفيديو عند التانيين، وكل واحد بيدوس تشغيل مع العداد.</p>'
      + '    </div>'
      + '    <div class="jcparty-chat">'
      + '      <h3>💬 شات الغرفة</h3>'
      + '      <div class="jcparty-messages" data-messages aria-live="polite"></div>'
      + '      <form class="jcparty-form" data-form><input data-input maxlength="400" placeholder="اكتب رسالة..." autocomplete="off" aria-label="رسالة"><button class="jcparty-btn gold" type="submit">إرسال</button></form>'
      + '    </div>'
      + '  </div>'
      + '</div>';

    var root = container.querySelector('.jcparty');
    var codeEl = root.querySelector('[data-code]');
    var membersEl = root.querySelector('[data-members]');
    var titleEl = root.querySelector('[data-title]');
    var frameWrap = root.querySelector('.jcparty-frame');
    var placeholder = root.querySelector('[data-placeholder]');
    var serversEl = root.querySelector('[data-servers]');
    var clockEl = root.querySelector('[data-clock]');
    var clockValue = root.querySelector('[data-clock-value]');
    var clockCopy = root.querySelector('[data-clock-copy]');
    var controlsEl = root.querySelector('[data-controls]');
    var playEl = root.querySelector('[data-play]');
    var messagesEl = root.querySelector('[data-messages]');
    var form = root.querySelector('[data-form]');
    var input = root.querySelector('[data-input]');

    codeEl.textContent = state.code;

    /* ---- chat ---- */
    function addMessage(kind, name, text) {
      var row = document.createElement('div');
      row.className = 'jcparty-msg' + (kind === 'sys' ? ' sys' : '');
      if (kind === 'sys') {
        row.textContent = text;
      } else {
        var nameEl = document.createElement('b');
        nameEl.textContent = name + ': ';
        row.appendChild(nameEl);
        var vip = state.vipNames[String(name || '').trim().toLowerCase()];
        if (vip) {
          var badge = document.createElement('span');
          badge.className = 'jcparty-vip';
          badge.textContent = 'VIP';
          row.appendChild(badge);
          row.appendChild(document.createTextNode(' '));
        }
        row.appendChild(document.createTextNode(text));
      }
      messagesEl.appendChild(row);
      while (messagesEl.children.length > 120) messagesEl.removeChild(messagesEl.firstChild);
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }

    /* ---- player ---- */
    function loadServer(server) {
      if (!state.title || !state.title.id) return;
      if (!window.JCPlayers || typeof window.JCPlayers.loadPlayer !== 'function') {
        addMessage('sys', '', 'مكتبة المشغلات مش محمّلة.');
        return;
      }
      var frame = document.getElementById(FRAME_ID);
      if (!frame) {
        placeholder.remove();
        frame = document.createElement('iframe');
        frame.id = FRAME_ID;
        frame.title = 'مشغل الغرفة';
        frame.setAttribute('allowfullscreen', 'true');
        frame.setAttribute('referrerpolicy', 'no-referrer');
        frameWrap.appendChild(frame);
      }
      var params = state.title.type === 'tv'
        ? { type: 'tv', id: state.title.id, season: Number(state.title.season || 1), episode: Number(state.title.episode || 1) }
        : { type: 'movie', id: state.title.id };
      state.loadedServer = server;
      window.JCPlayers.loadPlayer(FRAME_ID, server, params);
      Array.prototype.forEach.call(serversEl.querySelectorAll('button'), function (button) {
        button.classList.toggle('on', button.dataset.server === server);
      });
    }

    function renderTitle() {
      if (!state.title || !state.title.id) return;
      var label = state.title.label || ('عمل رقم ' + state.title.id);
      titleEl.textContent = label + (state.title.type === 'tv' && state.title.season
        ? ' • موسم ' + state.title.season + ' حلقة ' + state.title.episode
        : '');
      serversEl.hidden = false;
      serversEl.innerHTML = SERVERS.map(function (server) {
        return '<button type="button" data-server="' + server + '">' + SERVER_LABELS[server] + '</button>';
      }).join('');
      Array.prototype.forEach.call(serversEl.querySelectorAll('button'), function (button) {
        button.addEventListener('click', function () {
          state.server = button.dataset.server;
          loadServer(state.server);
          if (state.host && state.channel) {
            state.channel.send({ type: 'broadcast', event: 'server', payload: { server: state.server } });
          }
        });
      });
      if (placeholder.parentNode) {
        placeholder.innerHTML = 'اضغط "ابدأ دلوقتي" أو استنى العداد يخلص والمشغل هيشتغل لوحده.';
      }
    }

    /* ---- clock ---- */
    function renderClock() {
      if (!state.startAt) {
        clockEl.classList.remove('ready');
        clockValue.textContent = '--:--';
        clockCopy.textContent = state.host ? 'اختار ميعاد بداية يظهر لكل اللي في الغرفة.' : 'صاحب الغرفة لسه ماختارش ميعاد بداية.';
        return;
      }
      var left = state.startAt - Date.now();
      if (left > 0) {
        clockEl.classList.remove('ready');
        clockValue.textContent = clockText(left);
        clockCopy.textContent = 'كلنا هندوس تشغيل مع بعض لما العداد يخلص.';
      } else {
        clockEl.classList.add('ready');
        clockValue.textContent = 'دوس تشغيل';
        clockCopy.textContent = 'العداد خلص. دوس على الزر الدهبي تحت عشان يفتح مشغلك، وبعدها شغّل من جوه المشغل.';
        playEl.classList.add('live');
        playEl.textContent = state.loadedServer ? '↻ افتح المشغل تاني' : '▶ شغّل دلوقتي';
        return;
      }
      playEl.classList.remove('live');
      playEl.textContent = state.loadedServer ? '↻ افتح المشغل تاني' : '▶ شغّل المشغل';
    }

    var ticker = setInterval(function () {
      renderClock();
      var left = state.startAt ? state.startAt - Date.now() : -1;
      if (left > 0) state.firedAt = false;
    }, 250);

    /* ---- channel ---- */
    var channel = supabase.channel('jc-party-' + state.code, {
      config: { broadcast: { self: false }, presence: { key: state.me.name + '-' + Math.random().toString(36).slice(2, 7) } }
    });
    state.channel = channel;

    function shareUrl() {
      var url = new URL(location.href);
      url.search = '';
      url.searchParams.set('room', state.code);
      if (state.title && state.title.id) {
        url.searchParams.set('type', state.title.type === 'custom' ? 'custom' : (state.title.type === 'tv' ? 'tv' : 'movie'));
        url.searchParams.set('id', state.title.id);
        if (state.title.type === 'tv' && state.title.season) {
          url.searchParams.set('season', state.title.season);
          url.searchParams.set('episode', state.title.episode);
        }
        if (state.title.label) url.searchParams.set('label', state.title.label);
      }
      return url.href;
    }

    function announce() {
      if (!state.host || !state.channel) return;
      state.channel.send({
        type: 'broadcast',
        event: 'meta',
        payload: {
          title: state.title,
          server: state.server,
          startAt: state.startAt,
          host: state.me.name
        }
      });
    }

    channel.on('broadcast', { event: 'meta' }, function (message) {
      var payload = (message && message.payload) || {};
      if (payload.title && payload.title.id && !(state.title && state.title.id)) {
        state.title = payload.title;
        renderTitle();
      }
      if (payload.server) state.server = payload.server;
      if (payload.startAt) state.startAt = Number(payload.startAt) || 0;
      renderClock();
    });

    channel.on('broadcast', { event: 'hello' }, function (message) {
      var payload = (message && message.payload) || {};
      if (payload.name) addMessage('sys', '', payload.name + ' دخل الغرفة.');
      announce();
    });

    channel.on('broadcast', { event: 'start' }, function (message) {
      var payload = (message && message.payload) || {};
      state.startAt = Number(payload.startAt) || 0;
      if (payload.server) state.server = payload.server;
      state.firedAt = false;
      renderClock();
    });

    channel.on('broadcast', { event: 'cancel' }, function () {
      state.startAt = 0;
      state.firedAt = false;
      renderClock();
      addMessage('sys', '', 'صاحب الغرفة ألغى ميعاد البداية.');
    });

    channel.on('broadcast', { event: 'server' }, function (message) {
      var payload = (message && message.payload) || {};
      if (payload.server && SERVERS.indexOf(payload.server) >= 0) {
        state.server = payload.server;
        Array.prototype.forEach.call(serversEl.querySelectorAll('button'), function (button) {
          button.classList.toggle('on', button.dataset.server === payload.server);
        });
      }
    });

    channel.on('broadcast', { event: 'chat' }, function (message) {
      var payload = (message && message.payload) || {};
      if (!payload.text) return;
      addMessage('chat', String(payload.name || 'ضيف').slice(0, 24), String(payload.text).slice(0, 400));
    });

    channel.on('presence', { event: 'sync' }, function () {
      var present = channel.presenceState ? channel.presenceState() : {};
      var count = Object.keys(present || {}).length || 1;
      state.members = count;
      membersEl.textContent = count + ' في الغرفة';
    });

    channel.subscribe(function (status) {
      if (status !== 'SUBSCRIBED') return;
      channel.track({ name: state.me.name });
      if (state.host) {
        announce();
        controlsEl.hidden = false;
        addMessage('sys', '', 'الغرفة جاهزة. ابعت رابط الدعوة لأصحابك.');
      } else {
        channel.send({ type: 'broadcast', event: 'hello', payload: { name: state.me.name } });
      }
    });

    /* ---- controls ---- */
    root.querySelector('[data-copy]').addEventListener('click', async function () {
      var link = shareUrl();
      try {
        await navigator.clipboard.writeText(link);
        addMessage('sys', '', 'اتنسخ رابط الدعوة.');
      } catch (error) {
        addMessage('sys', '', 'انسخ الرابط يدويًا: ' + link);
      }
    });

    root.querySelector('[data-start-30]').addEventListener('click', function () {
      state.startAt = Date.now() + 30000;
      state.firedAt = false;
      renderClock();
      channel.send({ type: 'broadcast', event: 'start', payload: { startAt: state.startAt, server: state.server } });
      addMessage('sys', '', 'البداية بعد 30 ثانية.');
    });

    playEl.addEventListener('click', function () {
      if (!state.title || !state.title.id) return;
      loadServer(state.server);
    });

    root.querySelector('[data-start-now]').addEventListener('click', function () {
      state.startAt = Date.now();
      state.firedAt = false;
      renderClock();
      channel.send({ type: 'broadcast', event: 'start', payload: { startAt: state.startAt, server: state.server } });
    });

    root.querySelector('[data-cancel]').addEventListener('click', function () {
      state.startAt = 0;
      state.firedAt = false;
      renderClock();
      channel.send({ type: 'broadcast', event: 'cancel', payload: {} });
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var text = input.value.trim();
      if (!text) return;
      channel.send({ type: 'broadcast', event: 'chat', payload: { name: state.me.name, text: text } });
      addMessage('chat', state.me.name + ' (أنت)', text);
      input.value = '';
    });

    if (state.title && state.title.id) renderTitle();

    /* The room opens paused with the countdown already running: everyone sees
       the same thirty seconds, then each person presses play on their own
       player. Nothing here starts or pauses anyone else's video. */
    if (state.host && !state.startAt) state.startAt = Date.now() + 30000;
    renderClock();
    membersEl.textContent = '1 في الغرفة';

    if (window.JCVip && window.JCVip.publicRows) {
      window.JCVip.publicRows().then(function (rows) {
        (rows || []).forEach(function (row) {
          if (row && row.name) state.vipNames[String(row.name).trim().toLowerCase()] = true;
          if (row && row.display_name) state.vipNames[String(row.display_name).trim().toLowerCase()] = true;
        });
      });
    }

    window.addEventListener('pagehide', function () {
      clearInterval(ticker);
      try { supabase.removeChannel(channel); } catch (error) { /* already gone */ }
    });

    return {
      code: state.code,
      shareUrl: shareUrl,
      destroy: function () {
        clearInterval(ticker);
        try { supabase.removeChannel(channel); } catch (error) { /* already gone */ }
        container.innerHTML = '';
      }
    };
  }

  window.JCParty = { mount: mount, makeCode: makeCode, watchUrl: watchUrl };
})();
