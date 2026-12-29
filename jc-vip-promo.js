/* ==========================================================================
   JustCinema — VIP promo card
   --------------------------------------------------------------------------
   A card in the site's own style that sums up what VIP gives and points the
   visitor at Vodafone Cash. It is deliberately not shown on every visit:
   localStorage counts the visits, and it appears on every third visit only.
   A VIP never sees it.

   EDIT THE TWO LINKS AND THE THREE NUMBERS BELOW. Nothing else needs to change.
   ========================================================================== */

const JC_VIP_PROMO_CONFIG = {
  VODAFONE_URL: "https://vf.eg/vfcash?pid=mt&qrId=Qaesyf", // تحويل فودافون كاش
  SUBSCRIBE_URL: "subscribe.html", // صفحة الخطط
  STORAGE_KEY: "jc_vip_promo_v1", // { visits, shownAtVisit }
  EVERY_N_VISITS: 3, // يظهر كل ٣ زيارات
  DELAY_MS: 2600
};

/* ========================================================================== */

(() => {
  "use strict";

  const CONFIG = JC_VIP_PROMO_CONFIG;
  const ROOT_ID = "jc-vip-promo";
  const STYLE_ID = "jc-vip-promo-styles";
  if (typeof document === "undefined" || !CONFIG) return;

  /* --- counting visits ---------------------------------------------------- */

  function readState() {
    try {
      const raw = window.localStorage.getItem(CONFIG.STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      if (parsed && typeof parsed === "object") {
        return {
          visits: Number(parsed.visits) || 0,
          shownAtVisit: Number(parsed.shownAtVisit) || 0
        };
      }
    } catch (_) {
      /* private mode or bad json: fall through to a fresh state */
    }
    return { visits: 0, shownAtVisit: 0 };
  }

  function writeState(state) {
    try {
      window.localStorage.setItem(CONFIG.STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch (_) {
      return false;
    }
  }

  const state = readState();
  state.visits += 1;
  writeState(state);

  function dueNow() {
    if (state.visits % CONFIG.EVERY_N_VISITS !== 0) return false;
    return state.shownAtVisit !== state.visits;
  }

  /* --- styles ------------------------------------------------------------- */

  const ICON_CROWN =
    '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M3 8.2l4.1 3.1L12 5l4.9 6.3L21 8.2 19 19H5L3 8.2z"/></svg>';
  const ICON_CASH =
    '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M2 6.5h20v11H2v-11zm10 2.2a2.8 2.8 0 100 5.6 2.8 2.8 0 000-5.6zM4.5 9h1.8v1.8H4.5V9zm13.2 4.2h1.8V15h-1.8v-1.8z"/></svg>';

  const CSS = `
    #${ROOT_ID} {
      position: fixed;
      left: 50%;
      bottom: calc(var(--jc-vp-bottom, 16px) + env(safe-area-inset-bottom, 0px));
      transform: translate(-50%, 14px);
      z-index: 92;
      box-sizing: border-box;
      width: min(420px, calc(100vw - 20px));
      max-height: calc(100dvh - var(--jc-vp-bottom, 16px) - 16px);
      overflow: auto;
      -webkit-overflow-scrolling: touch;
      padding: 15px 15px 12px;
      border: 1px solid rgba(255, 209, 102, .42);
      border-radius: 18px;
      background:
        radial-gradient(ellipse at 12% 0%, rgba(255, 209, 102, .20), transparent 62%),
        linear-gradient(152deg, #14100a 0%, #1d1509 55%, #120e08 100%);
      color: #fdf6e3;
      font-family: system-ui, -apple-system, "Segoe UI", Tahoma, sans-serif;
      text-align: right;
      direction: rtl;
      box-shadow: 0 18px 44px rgba(0, 0, 0, .62), inset 0 1px 0 rgba(255, 255, 255, .07);
      opacity: 0;
      transition: opacity .22s ease, transform .22s ease;
      pointer-events: auto;
    }
    #${ROOT_ID}[data-state="shown"] { opacity: 1; transform: translate(-50%, 0); }
    #${ROOT_ID}[data-state="hidden"] { pointer-events: none; }
    #${ROOT_ID} .jc-vp-close {
      position: absolute; top: 8px; left: 8px;
      width: 30px; height: 30px; display: grid; place-items: center;
      padding: 0; border: 0; border-radius: 50%;
      background: rgba(255, 255, 255, .07); color: rgba(253, 246, 227, .82);
      font: 700 15px/1 system-ui, sans-serif; cursor: pointer;
    }
    #${ROOT_ID} .jc-vp-close:hover, #${ROOT_ID} .jc-vp-close:focus-visible {
      background: rgba(255, 255, 255, .16); color: #fff; outline: none;
    }
    #${ROOT_ID} .jc-vp-kicker {
      display: inline-flex; align-items: center; gap: 6px;
      margin: 0 0 6px; padding: 3px 9px 3px 8px; border-radius: 999px;
      border: 1px solid rgba(255, 209, 102, .5);
      background: rgba(255, 209, 102, .13);
      color: #ffd166; font-size: .68rem; font-weight: 900; letter-spacing: .04em;
    }
    #${ROOT_ID} .jc-vp-kicker svg { width: 14px; height: 14px; }
    #${ROOT_ID} .jc-vp-title {
      margin: 0 0 8px; color: #fff; font-size: 1.06rem; font-weight: 900; line-height: 1.4;
    }
    #${ROOT_ID} .jc-vp-list {
      margin: 0 0 11px; padding: 0; list-style: none;
      display: grid; gap: 5px;
    }
    #${ROOT_ID} .jc-vp-list li {
      display: flex; align-items: flex-start; gap: 7px;
      color: rgba(253, 246, 227, .82); font-size: .8rem; font-weight: 600; line-height: 1.5;
    }
    #${ROOT_ID} .jc-vp-list li::before {
      content: "✓"; color: #4ade80; font-weight: 900; flex: 0 0 auto; line-height: 1.5;
    }
    #${ROOT_ID} .jc-vp-price {
      margin: 0 0 11px; color: #ffd166; font-size: .78rem; font-weight: 800;
    }
    #${ROOT_ID} .jc-vp-actions { display: grid; gap: 7px; }
    #${ROOT_ID} .jc-vp-btn {
      display: flex; align-items: center; justify-content: center; gap: 7px;
      min-height: 43px; padding: 10px 12px; border-radius: 12px;
      font-size: .84rem; font-weight: 900; text-decoration: none; line-height: 1.2;
      transition: filter .18s, transform .18s;
    }
    #${ROOT_ID} .jc-vp-btn svg { width: 17px; height: 17px; flex: 0 0 auto; }
    #${ROOT_ID} .jc-vp-btn:hover, #${ROOT_ID} .jc-vp-btn:focus-visible {
      filter: brightness(1.1); transform: translateY(-1px); outline: none;
    }
    #${ROOT_ID} .jc-vp-cash {
      border: 1px solid rgba(255, 209, 102, .8);
      background: linear-gradient(135deg, #ffd166, #e0a92e);
      color: #2a1b00;
    }
    #${ROOT_ID} .jc-vp-plans {
      border: 1px solid rgba(255, 255, 255, .18);
      background: rgba(255, 255, 255, .06);
      color: #fdf6e3;
    }
    #${ROOT_ID} .jc-vp-later {
      display: block; width: 100%; margin: 8px 0 0; padding: 4px 0;
      border: 0; background: none; color: rgba(253, 246, 227, .5);
      font: 700 .72rem system-ui, sans-serif; cursor: pointer;
    }
    #${ROOT_ID} .jc-vp-later:hover, #${ROOT_ID} .jc-vp-later:focus-visible { color: #fff; outline: none; }
    @media (min-width: 430px) { #${ROOT_ID} .jc-vp-actions { grid-template-columns: 1fr 1fr; } }
    @media (max-width: 380px) {
      #${ROOT_ID} { padding: 13px 12px 10px; }
      #${ROOT_ID} .jc-vp-title { font-size: 1rem; }
      #${ROOT_ID} .jc-vp-list li { font-size: .77rem; }
    }
    @media (prefers-reduced-motion: reduce) {
      #${ROOT_ID} { transition: none; transform: translate(-50%, 0); }
    }
  `;

  /* --- helpers ------------------------------------------------------------ */

  function isVisible(el) {
    if (!el) return false;
    const rect = el.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) return false;
    const style = window.getComputedStyle(el);
    return style.display !== "none" && style.visibility !== "hidden" && style.opacity !== "0";
  }

  function profileGateOpen() {
    const gate = document.getElementById("jc-profile-gate");
    return !!(gate && gate.classList.contains("is-open") && isVisible(gate));
  }

  // The follow-us card has its own slot; never show both at once.
  function socialCardUp() {
    const el = document.getElementById("jc-social-prompt");
    return !!(el && el.getAttribute("data-state") === "shown" && isVisible(el));
  }

  function bottomOffset() {
    let offset = 16;
    [".jc-floating-nav", "#jc-ai-launch", ".jc-ai-launch-fallback", "#jc-music-control", ".jc-back-top"]
      .forEach((selector) => {
        const el = document.querySelector(selector);
        if (!isVisible(el)) return;
        const rect = el.getBoundingClientRect();
        offset = Math.max(offset, Math.round(window.innerHeight - rect.top) + 12);
      });
    return offset;
  }

  /* --- the card ----------------------------------------------------------- */

  const BENEFITS = [
    "بدون إعلانات خالص",
    "كل السيرفرات وأعلى جودة متاحة",
    "مشاهدة جماعية مع أصحابك",
    "نقط بتتحول لشهر مجاني أو كاش باك",
    "شارة VIP على بروفايلك"
  ];

  function build() {
    if (document.getElementById(ROOT_ID)) return null;

    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = CSS;
    document.head.appendChild(style);

    const root = document.createElement("aside");
    root.id = ROOT_ID;
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-label", "اشتراك VIP في JustCinema");
    root.setAttribute("data-state", "hidden");

    const close = document.createElement("button");
    close.type = "button";
    close.className = "jc-vp-close";
    close.setAttribute("aria-label", "إغلاق");
    close.textContent = "✕";

    const kicker = document.createElement("p");
    kicker.className = "jc-vp-kicker";
    kicker.innerHTML = ICON_CROWN + "<span>عضوية VIP</span>";

    const title = document.createElement("h2");
    title.className = "jc-vp-title";
    title.textContent = "افتح كل حاجة في JustCinema";

    const list = document.createElement("ul");
    list.className = "jc-vp-list";
    BENEFITS.forEach((text) => {
      const li = document.createElement("li");
      li.textContent = text;
      list.appendChild(li);
    });

    const price = document.createElement("p");
    price.className = "jc-vp-price";
    price.textContent = "يبدأ من ٢٠ ج.م للشهر — وتحوّل بفودافون كاش في ثانية.";

    const actions = document.createElement("div");
    actions.className = "jc-vp-actions";

    const cash = document.createElement("a");
    cash.className = "jc-vp-btn jc-vp-cash";
    cash.href = CONFIG.VODAFONE_URL;
    cash.target = "_blank";
    cash.rel = "noopener";
    cash.innerHTML = ICON_CASH + "<span>تحويل فودافون كاش</span>";

    const plans = document.createElement("a");
    plans.className = "jc-vp-btn jc-vp-plans";
    plans.href = CONFIG.SUBSCRIBE_URL;
    plans.innerHTML = ICON_CROWN + "<span>شوف الخطط</span>";

    const later = document.createElement("button");
    later.type = "button";
    later.className = "jc-vp-later";
    later.textContent = "مش دلوقتي";

    actions.append(cash, plans);
    root.append(close, kicker, title, list, price, actions, later);
    document.body.appendChild(root);
    return { root, close, later };
  }

  let parts = null;

  function hide() {
    if (!parts) return;
    parts.root.setAttribute("data-state", "hidden");
    window.setTimeout(() => {
      if (parts && parts.root.getAttribute("data-state") === "hidden") parts.root.remove();
      parts = null;
    }, 260);
  }

  function markShown() {
    state.shownAtVisit = state.visits;
    writeState(state);
  }

  function show() {
    if (!dueNow()) return;
    parts = build();
    if (!parts) return;
    // the card sits in the bottom slot above the dock; its z-index keeps it in
    // front of the follow-us card when that one is also up
    parts.root.style.setProperty("--jc-vp-bottom", bottomOffset() + "px");
    parts.close.addEventListener("click", hide);
    parts.later.addEventListener("click", hide);
    // clicking through to Vodafone or the plans page also counts as "seen"
    parts.root.querySelectorAll("a").forEach((a) => a.addEventListener("click", hide));
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") hide();
    });
    requestAnimationFrame(() => {
      if (parts) parts.root.setAttribute("data-state", "shown");
    });
    markShown();
  }

  function isVip() {
    if (typeof window.JC_VIP_CHECK === "function") {
      return Promise.resolve(window.JC_VIP_CHECK()).catch(() => false);
    }
    return Promise.resolve(false);
  }

  // The profile picker or the follow-us card can be up when the delay ends;
  // wait for a clear screen instead of giving up for the whole visit.
  let tries = 0;
  const MAX_TRIES = 15;

  function attempt() {
    if (!document.getElementById(ROOT_ID) && profileGateOpen()) {
      tries += 1;
      if (tries <= MAX_TRIES) window.setTimeout(attempt, 4000);
      return;
    }
    isVip().then((vip) => {
      if (vip) return;
      show();
    });
  }

  function start() {
    if (!dueNow()) return;
    window.setTimeout(attempt, CONFIG.DELAY_MS);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }

  window.JC_VIP_PROMO = { show, hide, config: CONFIG };
})();
