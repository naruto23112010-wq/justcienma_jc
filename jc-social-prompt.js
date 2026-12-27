/* ==========================================================================
   JustCinema — one-time "follow us" prompt
   --------------------------------------------------------------------------
   Shows once per visitor (Telegram groups + TikTok), then never again once
   they act on it or close it. The saved value in localStorage is the only
   source of truth: if it exists, the prompt is not rendered at all.

   EDIT THE THREE LINKS BELOW. Nothing else in this file needs to change.
   ========================================================================== */

const JC_SOCIAL_PROMPT_CONFIG = {
  TELEGRAM_GROUP_URL: "https://t.me/avengersdoomsday_byadham", // جروب أفنجرز دوومزداي
  TELEGRAM_CHAT_URL: "https://t.me/jc_chat_byadham", // جروب شات JustCinema
  TIKTOK_URL: "https://www.tiktok.com/@just_adham_11", // تيك توك
  STORAGE_KEY: "jc_social_follow_prompt_v1",
  DELAY_MS: 1400
};

/* ========================================================================== */

(() => {
  "use strict";

  const CONFIG = JC_SOCIAL_PROMPT_CONFIG;
  const ROOT_ID = "jc-social-prompt";
  const STYLE_ID = "jc-social-prompt-styles";

  if (typeof document === "undefined" || !CONFIG) return;

  /* --- persistence: localStorage is the only source of truth -------------- */

  function isDone() {
    try {
      return !!window.localStorage.getItem(CONFIG.STORAGE_KEY);
    } catch (_) {
      return false;
    }
  }

  function markDone(how) {
    try {
      window.localStorage.setItem(
        CONFIG.STORAGE_KEY,
        JSON.stringify({ done: true, how: how, at: new Date().toISOString() })
      );
    } catch (_) {
      /* storage blocked (private mode): the prompt still hides for this visit */
    }
  }

  /* --- styles ------------------------------------------------------------ */

  const ICON_TELEGRAM =
    '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></svg>';

  const ICON_TIKTOK =
    '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/></svg>';

  const CSS = `
    #${ROOT_ID} {
      position: fixed;
      left: 50%;
      bottom: calc(var(--jc-sp-bottom, 16px) + env(safe-area-inset-bottom, 0px));
      transform: translate(-50%, 12px);
      z-index: 90;
      box-sizing: border-box;
      width: min(420px, calc(100vw - 20px));
      max-height: calc(100dvh - var(--jc-sp-bottom, 16px) - 16px);
      overflow: auto;
      -webkit-overflow-scrolling: touch;
      padding: 13px 14px 11px;
      border: 1px solid rgba(56, 189, 248, .32);
      border-radius: 18px;
      background:
        radial-gradient(ellipse at 10% 0%, rgba(14, 165, 233, .22), transparent 62%),
        linear-gradient(152deg, #0a1528 0%, #0e1d36 100%);
      color: #f0f9ff;
      font-family: system-ui, -apple-system, "Segoe UI", Tahoma, sans-serif;
      text-align: right;
      direction: rtl;
      box-shadow: 0 18px 44px rgba(0, 0, 0, .58), inset 0 1px 0 rgba(255, 255, 255, .07);
      opacity: 0;
      transition: opacity .22s ease, transform .22s ease;
      pointer-events: auto;
    }
    #${ROOT_ID}[data-state="shown"] {
      opacity: 1;
      transform: translate(-50%, 0);
    }
    #${ROOT_ID}[data-state="hidden"] {
      pointer-events: none;
    }
    #${ROOT_ID} .jc-sp-close {
      position: absolute;
      top: 6px;
      left: 6px;
      width: 30px;
      height: 30px;
      display: grid;
      place-items: center;
      padding: 0;
      border: 0;
      border-radius: 50%;
      background: rgba(255, 255, 255, .07);
      color: rgba(240, 249, 255, .82);
      font: 700 15px/1 system-ui, sans-serif;
      cursor: pointer;
    }
    #${ROOT_ID} .jc-sp-close:hover,
    #${ROOT_ID} .jc-sp-close:focus-visible {
      background: rgba(255, 255, 255, .16);
      color: #fff;
      outline: none;
    }
    #${ROOT_ID} .jc-sp-kicker {
      margin: 0 0 3px;
      color: #7dd3fc;
      font-size: .66rem;
      font-weight: 800;
      letter-spacing: .06em;
    }
    #${ROOT_ID} .jc-sp-title {
      margin: 0 0 4px;
      color: #fff;
      font-size: 1.02rem;
      font-weight: 900;
      line-height: 1.35;
    }
    #${ROOT_ID} .jc-sp-copy {
      margin: 0 0 10px;
      color: rgba(240, 249, 255, .76);
      font-size: .78rem;
      font-weight: 600;
      line-height: 1.6;
    }
    #${ROOT_ID} .jc-sp-actions {
      display: grid;
      grid-template-columns: 1fr;
      gap: 7px;
    }
    #${ROOT_ID} .jc-sp-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 7px;
      min-height: 41px;
      padding: 9px 11px;
      border-radius: 12px;
      color: #fff;
      font-size: .82rem;
      font-weight: 800;
      text-decoration: none;
      line-height: 1.2;
      transition: filter .18s, transform .18s;
    }
    #${ROOT_ID} .jc-sp-btn svg {
      width: 17px;
      height: 17px;
      flex: 0 0 auto;
    }
    #${ROOT_ID} .jc-sp-btn:hover,
    #${ROOT_ID} .jc-sp-btn:focus-visible {
      filter: brightness(1.12);
      transform: translateY(-1px);
      outline: none;
    }
    #${ROOT_ID} .jc-sp-tg {
      border: 1px solid rgba(56, 189, 248, .55);
      background: linear-gradient(135deg, #0ea5e9, #0369a1);
    }
    #${ROOT_ID} .jc-sp-tt {
      border: 1px solid rgba(254, 44, 85, .55);
      background: linear-gradient(135deg, #1f2937, #111827);
    }
    #${ROOT_ID} .jc-sp-tt svg { color: #fe2c55; }
    #${ROOT_ID} .jc-sp-later {
      display: block;
      width: 100%;
      margin: 8px 0 0;
      padding: 4px 0;
      border: 0;
      background: none;
      color: rgba(240, 249, 255, .55);
      font: 700 .72rem system-ui, sans-serif;
      cursor: pointer;
    }
    #${ROOT_ID} .jc-sp-later:hover,
    #${ROOT_ID} .jc-sp-later:focus-visible { color: #e0f2fe; outline: none; }
    @media (min-width: 430px) {
      #${ROOT_ID} .jc-sp-actions { grid-template-columns: 1fr 1fr; }
      #${ROOT_ID} .jc-sp-actions .jc-sp-tt { grid-column: 1 / -1; }
    }
    @media (prefers-reduced-motion: reduce) {
      #${ROOT_ID} { transition: none; transform: translate(-50%, 0); }
    }
  `;

  /* --- helpers ----------------------------------------------------------- */

  function isVisible(el) {
    if (!el) return false;
    const rect = el.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) return false;
    const style = window.getComputedStyle(el);
    return style.display !== "none" && style.visibility !== "hidden" && style.opacity !== "0";
  }

  // The site's own full-screen profile picker: never compete with it.
  function profileGateOpen() {
    return isVisible(document.getElementById("jc-profile-gate"));
  }

  function playingVideo() {
    const videos = document.querySelectorAll("video");
    for (const video of videos) {
      if (!video.paused && !video.ended && video.readyState > 2) return video;
    }
    return null;
  }

  // The card must never sit on top of a player or an active video.
  function overlapsMedia(el) {
    const card = el.getBoundingClientRect();
    if (!card.width || !card.height) return false;
    const targets = Array.from(document.querySelectorAll("iframe"));
    const playing = playingVideo();
    if (playing) targets.push(playing);
    for (const media of targets) {
      const rect = media.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) continue;
      const separated =
        rect.bottom <= card.top ||
        rect.top >= card.bottom ||
        rect.right <= card.left ||
        rect.left >= card.right;
      if (!separated) return true;
    }
    return false;
  }

  // Sit above the site's floating dock and the assistant button.
  function bottomOffset() {
    let offset = 16;
    [
      ".jc-floating-nav",
      "#jc-ai-launch",
      ".jc-ai-launch-fallback",
      "#jc-music-control",
      ".jc-back-top"
    ].forEach((selector) => {
      const el = document.querySelector(selector);
      if (!isVisible(el)) return;
      const rect = el.getBoundingClientRect();
      offset = Math.max(offset, Math.round(window.innerHeight - rect.top) + 12);
    });
    return offset;
  }

  /* --- the prompt -------------------------------------------------------- */

  let root = null;
  let retryBound = false;

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = CSS;
    document.head.appendChild(style);
  }

  function build() {
    const el = document.createElement("div");
    el.id = ROOT_ID;
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "false");
    el.setAttribute("aria-labelledby", ROOT_ID + "-title");
    el.setAttribute("dir", "rtl");
    el.dataset.state = "hidden";
    el.innerHTML = `
      <button type="button" class="jc-sp-close" aria-label="إغلاق">&times;</button>
      <p class="jc-sp-kicker">JustCinema</p>
      <h2 class="jc-sp-title" id="${ROOT_ID}-title">خليك متابع معانا</h2>
      <p class="jc-sp-copy">اختار أي واحدة وهتلاقي كل جديد أول بأول.</p>
      <div class="jc-sp-actions">
        <a class="jc-sp-btn jc-sp-tg" href="${CONFIG.TELEGRAM_GROUP_URL}" target="_blank" rel="noopener noreferrer" data-jc-social="telegram-group">${ICON_TELEGRAM}<span>جروب أفنجرز دوومزداي</span></a>
        <a class="jc-sp-btn jc-sp-tg" href="${CONFIG.TELEGRAM_CHAT_URL}" target="_blank" rel="noopener noreferrer" data-jc-social="telegram-chat">${ICON_TELEGRAM}<span>جروب شات JustCinema</span></a>
        <a class="jc-sp-btn jc-sp-tt" href="${CONFIG.TIKTOK_URL}" target="_blank" rel="noopener noreferrer" data-jc-social="tiktok">${ICON_TIKTOK}<span>تابعنا على تيك توك</span></a>
      </div>
      <button type="button" class="jc-sp-later">مش دلوقتي</button>
    `;

    el.addEventListener("click", (event) => {
      const action = event.target.closest("[data-jc-social]");
      if (action) {
        // Any of the three counts as done; the link opens in its own tab.
        markDone(action.dataset.jcSocial);
        hide();
        return;
      }
      if (event.target.closest(".jc-sp-close, .jc-sp-later")) {
        markDone("closed");
        hide();
      }
    });

    return el;
  }

  function hide() {
    if (!root) return;
    const el = root;
    root = null;
    el.dataset.state = "hidden";
    window.setTimeout(() => {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 260);
  }

  function syncOffset(el) {
    const offset = bottomOffset() + "px";
    if (el.style.getPropertyValue("--jc-sp-bottom") !== offset) {
      el.style.setProperty("--jc-sp-bottom", offset);
    }
  }

  function reveal(el) {
    syncOffset(el);
    if (overlapsMedia(el)) {
      el.parentNode && el.parentNode.removeChild(el);
      if (root === el) root = null;
      bindRetry();
      return;
    }
    window.requestAnimationFrame(() => {
      if (root === el) el.dataset.state = "shown";
    });
    // Other deferred scripts (dock, assistant launcher) can land after this one.
    window.setTimeout(() => { if (root === el) syncOffset(el); }, 900);
    window.setTimeout(() => { if (root === el) syncOffset(el); }, 2400);
  }

  // Re-check on the events that can change the layout under the card.
  function bindRetry() {
    if (retryBound) return;
    retryBound = true;
    let queued = false;
    const schedule = () => {
      if (queued) return;
      queued = true;
      window.requestAnimationFrame(() => {
        queued = false;
        if (isDone()) return;
        if (!root) { tryShow(); return; }
        // Already on screen: step aside while a player or a playing video is under it.
        root.dataset.state = overlapsMedia(root) ? "hidden" : "shown";
      });
    };
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("orientationchange", schedule);
    document.addEventListener("play", schedule, true);
    document.addEventListener("pause", schedule, true);
    document.addEventListener("ended", schedule, true);
  }

  function tryShow() {
    if (root || isDone()) return;
    if (profileGateOpen()) return;
    if (playingVideo()) {
      bindRetry();
      return;
    }
    injectStyles();
    const el = build();
    document.body.appendChild(el);
    root = el;
    reveal(el);
  }

  function watchProfileGate() {
    const gate = document.getElementById("jc-profile-gate");
    if (!gate || typeof MutationObserver === "undefined") return;
    const observer = new MutationObserver(() => {
      if (!isDone() && !root && !profileGateOpen()) {
        observer.disconnect();
        window.setTimeout(tryShow, 600);
      }
    });
    observer.observe(gate, { attributes: true, attributeFilter: ["style", "class", "hidden"] });
  }

  function start() {
    if (isDone()) return; // already acted on: nothing is ever rendered
    watchProfileGate();
    bindRetry();
    window.setTimeout(tryShow, CONFIG.DELAY_MS);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})();
