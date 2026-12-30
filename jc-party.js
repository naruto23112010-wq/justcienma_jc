/* JustCinema watch party room.
 *
 * A room behaves like a live stream: it has one clock, the film starts once for
 * everybody, and a person who joins halfway drops in at the point the room has
 * reached. The clock lives in the room code itself, so a room keeps its time
 * even when every tab is closed and someone opens the link an hour later.
 *
 * The limit, said plainly on the page: the video plays inside a third-party
 * player we do not control, so we cannot seek it. Everyone who is in the room
 * when it starts loads the same server at the same second and stays together.
 * A late joiner gets the room's exact position on screen and one instruction:
 * drag the player's own slider to that point. Nothing is faked as synced when
 * it is not.
 */
(function () {
  'use strict';

  var SUPABASE_URL = 'https://mgdsdwtqidkfpugjigrg.supabase.co';
  var SUPABASE_ANON_KEY = 'sb_publishable_sP2q331LHd8CnrcFUetGLw_UTJ6imK0';

  /* Keep in step with watch.html: the free tier keeps exactly these four
     servers (two clean, two that may open popups) and a VIP gets all twelve. */
  var FREE_SERVERS = ['vidfast', 'vidnext', 'vidapi', 'vidy'];
  var VIP_SERVERS = ['cinezo', 'vidrift', 'anyembed', 'vidnest', 'vidnext', 'vidora', 'vidzee', 'vidapi', 'vidfast', 'autoembed', 'vidy', 'vidrock'];
  var SERVER_LABELS = {
    cinezo: 'Cinezo', vidrift: 'VidRift', anyembed: 'AnyEmbed', vidnest: 'VidNest',
    vidnext: 'VidNext', vidora: 'Vidora', vidzee: 'VidZee', vidapi: 'VidAPI',
    vidfast: 'VidFast', autoembed: 'AutoEmbed', vidy: 'Vidy', vidrock: 'VidRock'
  };
  var FRAME_ID = 'jcparty-frame';
  var COUNTDOWN_MS = 30000;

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
      + '.jcparty-code b{font-size:1.05rem;letter-spacing:.08em;color:var(--p-gold);font-weight:900;direction:ltr}'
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
      + '.jcparty-clock.live{border-color:rgba(251,191,36,.55);background:rgba(251,191,36,.12)}'
      + '.jcparty-clock.live strong{color:#fde68a}'
      + '.jcparty-clock span{font-size:.78rem;color:#c7d5ea;line-height:1.5}'
      + '.jcparty-controls{display:flex;flex-wrap:wrap;gap:8px}'
      + '.jcparty-pick{display:flex;flex-direction:column;gap:8px;align-items:flex-start;margin:10px 0;padding:12px 14px;'
      + 'border:1px solid rgba(255,209,102,.38);border-radius:14px;background:rgba(255,209,102,.08)}'
      + '.jcparty-pick[hidden]{display:none}'
      + '.jcparty-pick span{font-weight:800;font-size:.86rem}'
      + '.jcparty-pick small{font-size:.74rem;opacity:.75;line-height:1.6}'
      + '.jcparty-note{margin:0;font-size:.72rem;color:#9aabc3;line-height:1.6}'
      + '.jcparty-chat{display:grid;grid-template-rows:auto auto 1fr auto auto;gap:8px;min-width:0;'
      + 'border:1px solid var(--p-line);border-radius:12px;padding:10px;background:rgba(4,7,14,.55);transition:border-color .2s}'
      + '.jcparty-chat h3{margin:0;font-size:.82rem;color:#c7d5ea;font-weight:900;display:flex;align-items:center;gap:8px;flex-wrap:wrap}'
      + '.jcparty-chat h3{grid-row:1}.jcparty-flag{grid-row:2}.jcparty-messages{grid-row:3}'
      + '.jcparty-form{grid-row:4}.jcparty-hint{grid-row:5}'
      + '.jcparty-chat.alert{border-color:rgba(251,191,36,.65);box-shadow:0 0 0 2px rgba(251,191,36,.18)}'
      + '.jcparty-unread{display:inline-flex;align-items:center;gap:4px;padding:1px 8px;border-radius:999px;'
      + 'background:linear-gradient(135deg,#fbbf24,#f59e0b);color:#1a1205;font-size:.62rem;font-weight:900}'
      + '.jcparty-msg.mention{background:linear-gradient(180deg,rgba(251,191,36,.18),rgba(251,191,36,.05));'
      + 'border:1px solid rgba(251,191,36,.55);box-shadow:inset 0 0 0 1px rgba(251,191,36,.12)}'
      + '.jcparty-msg.mention b{color:#fde68a}'
      + '.jcparty-announce{display:inline-flex;align-items:center;gap:5px;margin-bottom:5px;padding:2px 8px;'
      + 'border-radius:999px;background:linear-gradient(135deg,#fbbf24,#f59e0b);color:#1a1205;font-size:.65rem;font-weight:900}'
      + '.jcparty-tags{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px}'
      + '.jcparty-tag{padding:1px 8px;border-radius:999px;background:rgba(147,197,253,.16);'
      + 'border:1px solid rgba(147,197,253,.42);color:#c7e2fd;font-size:.7rem;font-weight:800}'
      + '.jcparty-tag.me{background:linear-gradient(135deg,#38bdf8,#0ea5e9);border-color:transparent;color:#04111f;'
      + 'box-shadow:0 0 0 2px rgba(56,189,248,.3)}'
      + '.jcparty-flag{margin:0;padding:8px 10px;border-radius:10px;border:1px dashed rgba(251,191,36,.7);'
      + 'background:rgba(251,191,36,.12);color:#fde68a;font-size:.74rem;line-height:1.6;display:flex;gap:8px;align-items:flex-start}'
      + '.jcparty-flag button{margin-inline-start:auto;border:0;background:transparent;color:#fde68a;font:inherit;font-size:.95rem;cursor:pointer}'
      + '.jcparty-hint{margin:0;font-size:.68rem;color:#8fa3bd;line-height:1.55}'
      + '.jcparty-notify{font:inherit;font-size:.68rem;font-weight:800;padding:4px 8px;border-radius:8px;'
      + 'border:1px solid rgba(251,191,36,.5);background:rgba(251,191,36,.12);color:#fde68a;cursor:pointer}'
      + '.jcparty-toast{position:fixed;top:14px;left:50%;transform:translateX(-50%);z-index:2147483000;'
      + 'max-width:min(92vw,420px);padding:10px 14px;border-radius:12px;border:1px solid rgba(251,191,36,.6);'
      + 'background:linear-gradient(135deg,#fbbf24,#f59e0b);color:#1a1205;font:inherit;font-size:.82rem;font-weight:900;'
      + 'box-shadow:0 14px 40px rgba(0,0,0,.45);cursor:pointer;text-align:start}'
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

  /* A room code carries the room's own start time: four random characters and
     the film's start as base36 seconds. That is what lets a room keep running
     with nobody watching, and what tells a late joiner where the room is. */
  function makeCode(startAt) {
    var alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    var out = '';
    for (var i = 0; i < 4; i += 1) out += alphabet[Math.floor(Math.random() * alphabet.length)];
    // No film, no clock: a room without a chosen title must not carry a start
    // time, or it sits in a "started but nothing plays" state forever.
    var start = Math.floor(Number(startAt) || 0);
    if (!start) return out;
    return out + '-' + Math.floor(start / 1000).toString(36).toUpperCase();
  }

  function parseCode(code) {
    var text = String(code || '').trim().toUpperCase();
    var parts = text.split('-');
    if (parts.length < 2) return { code: text, startAt: 0 };
    var seconds = parseInt(parts[1], 36);
    return {
      code: text,
      startAt: isFinite(seconds) && seconds > 1000000000 ? seconds * 1000 : 0
    };
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function pad(value) { return (value < 10 ? '0' : '') + value; }

  function clockText(ms) {
    var total = Math.max(0, Math.round(ms / 1000));
    var hours = Math.floor(total / 3600);
    var minutes = Math.floor((total % 3600) / 60);
    var seconds = total % 60;
    return (hours ? hours + ':' : '') + (hours ? pad(minutes) : minutes) + ':' + pad(seconds);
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

    var parsed = parseCode(opts.code);
    var state = {
      code: parsed.code || makeCode(),
      host: Boolean(opts.host),
      me: { name: String((opts.me && opts.me.name) || 'ضيف').slice(0, 24), key: '', uid: '', signedIn: false },
      title: opts.title && opts.title.id ? opts.title : null,
      server: opts.server || 'vidnest',
      startAt: parsed.startAt,
      loadedServer: '',
      vipNames: {},
      members: 1,
      channel: null,
      joinedAt: Date.now()
    };

    var servers = (opts.vip === false ? FREE_SERVERS : VIP_SERVERS).slice();
    if (servers.indexOf(state.server) < 0) state.server = servers[0];
    // One presence key per open tab, kept here so a room mention can name this
    // tab and no other.
    state.me.key = state.me.name + '-' + Math.random().toString(36).slice(2, 7);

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
      + '      <div class="jcparty-frame"><div class="jcparty-placeholder" data-placeholder>المشغل هيشتغل لوحده لما الغرفة تبدأ.</div></div>'
      + '      <div class="jcparty-pick" data-pick hidden><span>الغرفة محتاجة عمل قبل ما تبدأ.</span>'
      + '        <a class="jcparty-btn gold" data-pick-link href="cartoon.html">🎬 اختار العمل من المكتبة</a>'
      + '        <small>افتح العمل من المكتبة، وبعدها اضغط «مشاهدة جماعية» في صفحة المشاهدة، وهتتعمل غرفة جديدة بالعمل ده.</small></div>'
      + '      <div class="jcparty-servers" data-servers hidden></div>'
      + '      <div class="jcparty-clock" data-clock><strong data-clock-value>--:--</strong><span data-clock-copy>لسه مفيش ميعاد بداية.</span></div>'
      + '      <div class="jcparty-controls" data-controls hidden>'
      + '        <button class="jcparty-btn" type="button" data-reload>↻ أعد تحميل المشغل</button>'
      + '      </div>'
      + '      <p class="jcparty-note">الغرفة ليها ساعة واحدة: الفيلم بيمشي مرة واحدة والكل بيتفرج على نفس النقطة. المشغل من طرف تالت، فمش بنقدر نقدّم أو نوقف الفيديو عند حد، ولو دخلت متأخر هنقولك الغرفة عند إيه وتحرّك الشريط جوه المشغل للنقطة دي.</p>'
      + '    </div>'
      + '    <div class="jcparty-chat" data-chat>'
      + '      <h3>💬 شات الغرفة <span class="jcparty-unread" data-unread hidden></span><button class="jcparty-notify" type="button" data-notify hidden>🔔 فعّل تنبيهات الغرفة</button></h3>'
      + '      <div class="jcparty-flag" data-flag hidden></div>'
      + '      <div class="jcparty-messages" data-messages aria-live="polite"></div>'
      + '      <form class="jcparty-form" data-form><input data-input maxlength="400" placeholder="اكتب رسالة..." autocomplete="off" aria-label="رسالة"><button class="jcparty-btn gold" type="submit">إرسال</button></form>'
      + '      <p class="jcparty-hint" data-hint></p>'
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
    var messagesEl = root.querySelector('[data-messages]');
    var form = root.querySelector('[data-form]');
    var input = root.querySelector('[data-input]');
    var chatEl = root.querySelector('[data-chat]');
    var unreadEl = root.querySelector('[data-unread]');
    var flagEl = root.querySelector('[data-flag]');
    var hintEl = root.querySelector('[data-hint]');
    var notifyBtn = root.querySelector('[data-notify]');

    codeEl.textContent = state.code;

    function addMessage(kind, name, text) {
      var row = document.createElement('div');
      row.className = 'jcparty-msg' + (kind === 'sys' ? ' sys' : '');
      if (kind === 'sys') {
        row.textContent = text;
      } else {
        var nameEl = document.createElement('b');
        nameEl.textContent = name + ': ';
        row.appendChild(nameEl);
        if (state.vipNames[String(name || '').trim().toLowerCase()]) {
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

    /* ---- منشن الكل: how a room mention is decided, sent and shown ----
     * A room has no stored member table; who is in it is exactly who Supabase
     * Realtime presence says is connected, and only those tabs can be flagged.
     * A mention carries the presence keys of the members present at send time,
     * and a tab lights up only when its own key is in that list, so nobody
     * outside the room can be pulled in.
     *
     * Who may start one: a member with an identity in the room, meaning a
     * signed-in account or a viewing profile (the site only creates profiles for
     * accounts). A bare visitor watching with no profile and no account can
     * still talk in the room, but cannot fire a room-wide mention.
     */
    var MENTION_RE = /^(?:منشن\s*الكل|@all)(?:$|[\s،,:.!?؟\-–—])/i;
    var MENTION_COOLDOWN_MS = 20000;
    var lastMentionAt = 0;

    function isMentionAll(text) {
      return MENTION_RE.test(String(text == null ? '' : text).trim());
    }

    function sessionUserId() {
      return new Promise(function (resolve) {
        var auth = supabase && supabase.auth;
        if (!auth || typeof auth.getSession !== 'function') { resolve(''); return; }
        var settled = false;
        function done(value) { if (!settled) { settled = true; resolve(value); } }
        // A hanging auth call must never block sending a message.
        setTimeout(function () { done(''); }, 4000);
        try {
          auth.getSession().then(function (result) {
            var session = result && result.data && result.data.session;
            var user = session && session.user;
            var expiresAt = Number((session && session.expires_at) || 0) * 1000;
            if (!user || !user.id) { done(''); return; }
            if (expiresAt && expiresAt - Date.now() < 60000) { done(''); return; }
            done(String(user.id));
          }).catch(function () { done(''); });
        } catch (error) { done(''); }
      });
    }

    function trackMeta() {
      return {
        name: state.me.name,
        uid: state.me.uid || '',
        signedIn: Boolean(state.me.signedIn),
        identified: canMention()
      };
    }

    /* The anonymous name party.html falls back to when no profile is chosen. */
    function identityName() {
      var name = String(state.me.name || '').trim();
      return name && name !== 'ضيف' ? name : '';
    }

    function canMention() {
      return Boolean(state.me.signedIn || identityName());
    }

    function applyIdentity(uid) {
      var next = String(uid || '');
      if (next === state.me.uid) return;
      state.me.uid = next;
      state.me.signedIn = Boolean(next);
      if (state.channel) { try { state.channel.track(trackMeta()); } catch (error) { /* channel gone */ } }
      renderHint();
    }

    /* Members present right now who have an identity, one entry per person so a
       second tab of the same member is one name with two keys. */
    function mentionTargets() {
      var present = (state.channel && state.channel.presenceState) ? state.channel.presenceState() : {};
      var byKey = {};
      var list = [];
      Object.keys(present || {}).forEach(function (key) {
        var metas = present[key] || [];
        for (var i = 0; i < metas.length; i += 1) {
          var meta = metas[i] || {};
          if (meta.identified !== true) continue;
          var uid = String(meta.uid || '');
          var id = uid ? 'u:' + uid : 'k:' + key;
          if (!byKey[id]) {
            byKey[id] = { uid: uid, name: String(meta.name || 'عضو').slice(0, 24), keys: [] };
            list.push(byKey[id]);
          }
          if (byKey[id].keys.indexOf(key) < 0) byKey[id].keys.push(key);
        }
      });
      return list;
    }

    function atBottom() {
      return messagesEl.scrollHeight - messagesEl.scrollTop - messagesEl.clientHeight < 60;
    }

    function renderHint() {
      if (!hintEl) return;
      hintEl.textContent = canMention()
        ? 'اكتب «منشن الكل» أو @all في أول الرسالة عشان تنبّه كل اللي في الغرفة.'
        : 'المنشن للكل محتاج بروفايل أو حساب. اختار بروفايلك أو سجّل دخولك عشان تقدر تنبّه الغرفة كلها.';
    }

    var unreadCount = 0;
    function bumpUnread() {
      unreadCount += 1;
      if (unreadEl) { unreadEl.hidden = false; unreadEl.textContent = '📣 ' + unreadCount + ' منشن'; }
      if (chatEl) chatEl.classList.add('alert');
    }

    function clearUnread() {
      unreadCount = 0;
      if (unreadEl) unreadEl.hidden = true;
      if (chatEl) chatEl.classList.remove('alert');
    }

    var baseTitle = document.title;
    function flashTitle(on) {
      document.title = on && document.hidden ? '📣 منشن جديد • ' + baseTitle : baseTitle;
    }

    function desktopNotify(payload) {
      try {
        if (typeof Notification === 'undefined' || Notification.permission !== 'granted' || !document.hidden) return;
        new Notification('منشن الكل في غرفة ' + state.code, {
          body: String(payload.name || 'عضو') + ': ' + String(payload.text || '').slice(0, 120),
          tag: 'jcparty-' + state.code
        });
      } catch (error) { /* notifications unavailable */ }
    }

    var toastTimer = null;
    function toast(text, onClick) {
      var el = root.querySelector('[data-toast]');
      if (!el) {
        el = document.createElement('button');
        el.type = 'button';
        el.className = 'jcparty-toast';
        el.setAttribute('data-toast', '');
        root.appendChild(el);
      }
      el.textContent = text;
      el.hidden = false;
      el.onclick = function () { el.hidden = true; if (onClick) onClick(); };
      clearTimeout(toastTimer);
      toastTimer = setTimeout(function () { el.hidden = true; }, 9000);
    }

    /* A mention that lands while the tab is in the background is kept for this
       room on this device, so it is still flagged the next time the room opens.
       The chat itself stores nothing, so this is the only "flagged on next open". */
    var FLAG_KEY = 'jc_party_mention_v1:' + state.code;

    function saveFlag(payload) {
      try {
        localStorage.setItem(FLAG_KEY, JSON.stringify({
          at: Date.now(),
          from: String(payload.name || 'عضو').slice(0, 24),
          text: String(payload.text || '').slice(0, 140)
        }));
      } catch (error) { /* storage blocked */ }
    }

    function readFlag() {
      try {
        var raw = localStorage.getItem(FLAG_KEY);
        var parsed = raw ? JSON.parse(raw) : null;
        return parsed && parsed.at ? parsed : null;
      } catch (error) { return null; }
    }

    function clearFlag() {
      try { localStorage.removeItem(FLAG_KEY); } catch (error) { /* storage blocked */ }
    }

    function showFlag() {
      var entry = readFlag();
      if (!entry || !flagEl) return;
      flagEl.innerHTML = '';
      var text = document.createElement('span');
      var when = '';
      try { when = new Date(entry.at).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }); } catch (error) { when = ''; }
      text.textContent = '📣 كان في منشن ليك في الغرفة' + (when ? ' الساعة ' + when : '') +
        ' من ' + entry.from + ': ' + String(entry.text || '').slice(0, 120);
      var dismiss = document.createElement('button');
      dismiss.type = 'button';
      dismiss.textContent = '✕';
      dismiss.setAttribute('aria-label', 'إغلاق');
      dismiss.addEventListener('click', function () { clearFlag(); flagEl.hidden = true; });
      flagEl.appendChild(text);
      flagEl.appendChild(dismiss);
      flagEl.hidden = false;
    }

    function renderChat(payload, mine) {
      var text = String(payload.text || '').slice(0, 400);
      if (!text) return;
      // A mention only counts when it carries members and says who sent it.
      var mention = (payload.mention && Array.isArray(payload.mention.keys) && payload.mention.keys.length && payload.mention.by)
        ? payload.mention : null;
      var stick = mine || atBottom();
      var row = document.createElement('div');
      row.className = 'jcparty-msg' + (mention ? ' mention' : '');
      if (mention) {
        var chip = document.createElement('span');
        chip.className = 'jcparty-announce';
        chip.textContent = '📣 منشن الكل';
        row.appendChild(chip);
        row.appendChild(document.createElement('br'));
      }
      var sender = String(payload.name || 'ضيف').slice(0, 24);
      var nameEl = document.createElement('b');
      nameEl.textContent = sender + (mine ? ' (أنت)' : '') + ': ';
      row.appendChild(nameEl);
      if (state.vipNames[sender.trim().toLowerCase()]) {
        var badge = document.createElement('span');
        badge.className = 'jcparty-vip';
        badge.textContent = 'VIP';
        row.appendChild(badge);
        row.appendChild(document.createTextNode(' '));
      }
      row.appendChild(document.createTextNode(text));
      if (mention) {
        var tags = document.createElement('div');
        tags.className = 'jcparty-tags';
        (mention.people || []).forEach(function (person) {
          var tag = document.createElement('span');
          var isMe = Array.isArray(person.keys) && person.keys.indexOf(state.me.key) >= 0;
          tag.className = 'jcparty-tag' + (isMe ? ' me' : '');
          tag.textContent = '@' + String(person.name || 'عضو');
          tags.appendChild(tag);
        });
        row.appendChild(tags);
      }
      messagesEl.appendChild(row);
      while (messagesEl.children.length > 120) messagesEl.removeChild(messagesEl.firstChild);
      if (stick) messagesEl.scrollTop = messagesEl.scrollHeight;

      if (!mention || mine) return;
      if (mention.keys.indexOf(state.me.key) < 0) return;
      // From here the current member is one of the people mentioned.
      desktopNotify(payload);
      if (document.hidden) {
        saveFlag(payload);
        flashTitle(true);
        bumpUnread();
        return;
      }
      if (!stick) bumpUnread();
      toast('📣 ' + sender + ' عمل منشن للكل في الشات', function () {
        try { row.scrollIntoView({ block: 'center' }); } catch (error) { messagesEl.scrollTop = messagesEl.scrollHeight; }
        clearUnread();
      });
    }

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) return;
      flashTitle(false);
      if (readFlag() && flagEl && flagEl.hidden) showFlag();
      if (atBottom()) clearUnread();
    });

    messagesEl.addEventListener('scroll', function () {
      if (atBottom()) clearUnread();
    });

    if (notifyBtn) {
      if (typeof Notification === 'undefined' || Notification.permission !== 'default') {
        notifyBtn.hidden = true;
      } else {
        notifyBtn.hidden = false;
        notifyBtn.addEventListener('click', function () {
          try {
            Notification.requestPermission().then(function () { notifyBtn.hidden = true; }).catch(function () { notifyBtn.hidden = true; });
          } catch (error) { notifyBtn.hidden = true; }
        });
      }
    }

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
        frame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-presentation allow-forms');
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

    function renderServers() {
      if (!state.title || !state.title.id) return;
      serversEl.hidden = false;
      serversEl.innerHTML = servers.map(function (server) {
        return '<button type="button" data-server="' + server + '">' + (SERVER_LABELS[server] || server) + '</button>';
      }).join('');
      Array.prototype.forEach.call(serversEl.querySelectorAll('button'), function (button) {
        button.classList.toggle('on', button.dataset.server === state.server);
        button.addEventListener('click', function () {
          state.server = button.dataset.server;
          loadServer(state.server);
          if (state.channel) {
            state.channel.send({ type: 'broadcast', event: 'server', payload: { server: state.server } });
          }
        });
      });
    }

    function renderTitle() {
      if (!state.title || !state.title.id) {
        var pick = container.querySelector('[data-pick]');
        if (pick) pick.hidden = !state.host;
        if (state.host) {
          var link = container.querySelector('[data-pick-link]');
          if (link) link.href = 'cartoon.html';
        }
        renderClock();
        return;
      }
      var pickBox = container.querySelector('[data-pick]');
      if (pickBox) pickBox.hidden = true;
      var label = state.title.label || ('عمل رقم ' + state.title.id);
      titleEl.textContent = label + (state.title.type === 'tv' && state.title.season
        ? ' • موسم ' + state.title.season + ' حلقة ' + state.title.episode
        : '');
      renderServers();
      if (placeholder.parentNode) placeholder.textContent = 'المشغل هيشتغل لوحده لما الغرفة تبدأ.';
    }

    /* Before the start it counts down; after it, it shows where the room is. */
    function renderClock() {
      // No film means no clock at all. The room waits for the host instead of
      // counting down to a start that cannot happen.
      if (!state.title || !state.title.id) {
        clockEl.classList.remove('live');
        clockValue.textContent = '—';
        clockCopy.textContent = 'الغرفة مش هتبدأ غير لما صاحب الغرفة يختار العمل.';
        return;
      }
      if (!state.startAt) {
        clockEl.classList.remove('live');
        clockValue.textContent = '--:--';
        clockCopy.textContent = 'العمل اتحدد، والميعاد لسه مش متظبط. صاحب الغرفة هيبدأ الغرفة.';
        return;
      }
      var left = state.startAt - Date.now();
      if (left > 0) {
        clockEl.classList.remove('live');
        clockValue.textContent = clockText(left);
        clockCopy.textContent = 'الغرفة هتبدأ بعد ' + Math.ceil(left / 1000) + ' ثانية. المشغل هيفتح لوحده عند الجميع في نفس اللحظة.';
        return;
      }
      clockEl.classList.add('live');
      clockValue.textContent = clockText(-left);
      if (state.loadedServer) {
        clockCopy.textContent = 'الغرفة عند ' + clockText(-left) + '. كلنا على نفس النقطة، ولو الفيديو عندك اتأخر حرّك الشريط للنقطة دي.';
      } else {
        clockCopy.textContent = 'الغرفة بدأت من ' + clockText(-left) + '. بنفتح لك نفس السيرفر على النقطة دي.';
      }
    }

    var ticker = setInterval(function () {
      renderClock();
      if (!state.startAt || !state.title || !state.title.id) return;
      var left = state.startAt - Date.now();
      if (left <= 0 && !state.loadedServer && !state.loading) {
        state.loading = true;
        loadServer(state.server);
      }
    }, 250);

    var channel = supabase.channel('jc-party-' + state.code, {
      config: { broadcast: { self: false }, presence: { key: state.me.key } }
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
      if (!state.channel) return;
      state.channel.send({
        type: 'broadcast',
        event: 'meta',
        payload: { title: state.title, server: state.server, startAt: state.startAt }
      });
    }

    channel.on('broadcast', { event: 'meta' }, function (message) {
      var payload = (message && message.payload) || {};
      if (payload.title && payload.title.id && !(state.title && state.title.id)) {
        state.title = payload.title;
        renderTitle();
      }
      if (payload.server && servers.indexOf(payload.server) >= 0) state.server = payload.server;
      // The code carries the start, so a late joiner keeps the room's clock.
      if (!state.startAt && payload.startAt) state.startAt = Number(payload.startAt) || 0;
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
      if (payload.server && servers.indexOf(payload.server) >= 0) state.server = payload.server;
      state.loadedServer = '';
      state.loading = false;
      renderClock();
    });

    channel.on('broadcast', { event: 'server' }, function (message) {
      var payload = (message && message.payload) || {};
      if (payload.server && servers.indexOf(payload.server) >= 0) {
        state.server = payload.server;
        Array.prototype.forEach.call(serversEl.querySelectorAll('button'), function (button) {
          button.classList.toggle('on', button.dataset.server === payload.server);
        });
      }
    });

    channel.on('broadcast', { event: 'chat' }, function (message) {
      var payload = (message && message.payload) || {};
      if (!payload.text) return;
      renderChat(payload, false);
    });

    channel.on('presence', { event: 'sync' }, function () {
      var present = channel.presenceState ? channel.presenceState() : {};
      var count = Object.keys(present || {}).length || 1;
      membersEl.textContent = count + ' في الغرفة';
    });

    channel.subscribe(function (status) {
      if (status !== 'SUBSCRIBED') return;
      channel.track(trackMeta());
      announce();
      if (state.host) {
        controlsEl.hidden = false;
        addMessage('sys', '', 'الغرفة جاهزة وعداد البداية شغال. ابعت رابط الدعوة لأصحابك.');
      } else {
        channel.send({ type: 'broadcast', event: 'hello', payload: { name: state.me.name } });
        addMessage('sys', '', 'انت في غرفة صاحبها VIP. الشات شغال، والمشغل هيفتح لوحده على نقطة الغرفة.');
      }
    });

    root.querySelector('[data-copy]').addEventListener('click', async function () {
      var link = shareUrl();
      try {
        await navigator.clipboard.writeText(link);
        addMessage('sys', '', 'اتنسخ رابط الدعوة.');
      } catch (error) {
        addMessage('sys', '', 'انسخ الرابط يدويًا: ' + link);
      }
    });

    root.querySelector('[data-reload]').addEventListener('click', function () {
      loadServer(state.server);
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var text = input.value.trim();
      if (!text) return;
      input.value = '';
      if (!isMentionAll(text)) { sendChat(text); return; }
      // Who is a member can change at any moment, so the mention is built from
      // presence at send time, after re-reading the signed-in state.
      sessionUserId().then(function (uid) {
        applyIdentity(uid);
        sendChat(text);
      });
    });

    function sendChat(text) {
      var payload = { name: state.me.name, text: String(text).slice(0, 400), at: Date.now(), from: state.me.uid || '' };
      if (isMentionAll(payload.text)) {
        if (!canMention()) {
          addMessage('sys', '', 'المنشن للكل محتاج بروفايل أو حساب، والرسالة اتبعتت عادي من غير منشن.');
        } else if (Date.now() - lastMentionAt < MENTION_COOLDOWN_MS) {
          addMessage('sys', '', 'استنى شوية قبل منشن تاني للكل، والرسالة اتبعتت عادي من غير منشن.');
        } else {
          var targets = mentionTargets();
          var keys = [];
          targets.forEach(function (person) {
            person.keys.forEach(function (key) { if (keys.indexOf(key) < 0) keys.push(key); });
          });
          if (keys.length) {
            lastMentionAt = Date.now();
            payload.mention = {
              keys: keys,
              people: targets.map(function (person) {
                return { uid: person.uid, name: person.name, keys: person.keys };
              }),
              by: { uid: state.me.uid || '', name: state.me.name }
            };
          } else {
            addMessage('sys', '', 'مفيش أعضاء في الغرفة دلوقتي، فالرسالة اتبعتت من غير منشن.');
          }
        }
      }
      channel.send({ type: 'broadcast', event: 'chat', payload: payload });
      renderChat(payload, true);
    }

    // Always render the title block: with no film it is what shows the host the
    // way to pick one.
    renderTitle();
    if (!state.title || !state.title.id) {
      if (placeholder) placeholder.textContent = state.host
        ? 'اختار العمل الأول، وبعدها الغرفة هتفتح المشغل عندك وعند كل اللي معاك.'
        : 'المشغل هيفتح لوحده أول ما صاحب الغرفة يختار العمل ويبدأ.';
    }
    renderClock();
    membersEl.textContent = '1 في الغرفة';
    renderHint();
    showFlag();
    sessionUserId().then(applyIdentity);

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

  window.JCParty = {
    mount: mount,
    makeCode: makeCode,
    parseCode: parseCode,
    watchUrl: watchUrl,
    countdownMs: COUNTDOWN_MS
  };
})();
