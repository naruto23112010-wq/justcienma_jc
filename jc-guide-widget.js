(() => {
  "use strict";

  if (document.getElementById("jc-guide-launcher")) return;

  const style = document.createElement("style");
  style.id = "jc-guide-widget-styles";
  style.textContent = `
    #jc-guide-launcher {
      position: static !important;
      z-index: auto !important;
      display: inline-flex !important;
      align-items: center;
      gap: 8px;
      padding: 8px 11px;
      border: 1px solid rgba(103,232,249,.48);
      border-radius: 999px;
      background: linear-gradient(125deg,#172554,#0e7490);
      color: #ecfeff;
      font: 800 .84rem system-ui,sans-serif;
      box-shadow: none;
      cursor: pointer;
      transition: transform .18s, filter .18s;
    }
    #jc-guide-launcher:hover,
    #jc-guide-launcher:focus-visible,
    #jc-guide-gate-launcher:hover,
    #jc-guide-gate-launcher:focus-visible {
      transform: translateY(-2px);
      filter: brightness(1.12);
      outline: 2px solid rgba(103,232,249,.6);
      outline-offset: 3px;
    }
    #jc-guide-gate-launcher {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      margin: 14px auto 18px;
      padding: 10px 16px;
      border: 1px solid rgba(103,232,249,.48);
      border-radius: 999px;
      background: linear-gradient(125deg,#172554,#0e7490);
      color: #ecfeff;
      font: 800 .84rem system-ui,sans-serif;
      box-shadow: 0 10px 30px rgba(0,0,0,.28);
      cursor: pointer;
    }
    #jc-guide-dialog {
      width: min(900px,calc(100% - 28px));
      max-width: 900px;
      max-height: calc(100dvh - 28px);
      margin: auto;
      padding: 0;
      overflow: hidden;
      border: 1px solid rgba(103,232,249,.28);
      border-radius: 20px;
      background: #080d1b;
      color: #f0f9ff;
      box-shadow: 0 24px 80px rgba(0,0,0,.65);
    }
    #jc-guide-dialog::backdrop {
      background: rgba(2,6,23,.80);
      backdrop-filter: blur(5px);
    }
    #jc-guide-dialog .jc-guide-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 14px 16px;
      border-bottom: 1px solid rgba(148,163,184,.18);
    }
    #jc-guide-dialog .jc-guide-head strong { font-size: 1rem; }
    #jc-guide-dialog .jc-guide-close {
      border: 1px solid rgba(148,163,184,.25);
      border-radius: 10px;
      padding: 7px 11px;
      background: #172033;
      color: #fff;
      cursor: pointer;
    }
    #jc-guide-dialog video {
      display: block;
      width: 100%;
      max-height: 72vh;
      aspect-ratio: 16/9;
      object-fit: contain;
      background: #000;
    }
    #jc-guide-dialog .jc-guide-error {
      display: none;
      margin: 0;
      padding: 14px 16px;
      color: #fecaca;
      font-size: .9rem;
    }
    @media (max-width: 620px) {
      #jc-guide-dialog { border-radius: 14px; }
      #jc-guide-dialog .jc-guide-head { padding: 11px 12px; }
      #jc-guide-dialog video { max-height: 68vh; }
    }
  `;
  document.head.append(style);

  const launcher = document.createElement("button");
  launcher.id = "jc-guide-launcher";
  launcher.type = "button";
  launcher.textContent = "🎬 شرح الموقع";
  launcher.setAttribute("aria-haspopup", "dialog");
  launcher.setAttribute("aria-controls", "jc-guide-dialog");

  // Keep a separate guide entry on the first profile-selection screen.
  const gateLauncher = document.createElement("button");
  gateLauncher.id = "jc-guide-gate-launcher";
  gateLauncher.type = "button";
  gateLauncher.className = "jc-guide-gate-launcher";
  gateLauncher.textContent = "🎬 شرح الموقع";
  gateLauncher.setAttribute("aria-haspopup", "dialog");
  gateLauncher.setAttribute("aria-controls", "jc-guide-dialog");

  const dialog = document.createElement("dialog");
  dialog.id = "jc-guide-dialog";
  dialog.setAttribute("aria-labelledby", "jc-guide-dialog-title");

  const header = document.createElement("div");
  header.className = "jc-guide-head";

  const title = document.createElement("strong");
  title.id = "jc-guide-dialog-title";
  title.textContent = "دليل Just Cinema — شرح الموقع";

  const close = document.createElement("button");
  close.className = "jc-guide-close";
  close.type = "button";
  close.textContent = "✕ إغلاق";
  close.setAttribute("aria-label", "إغلاق فيديو الشرح");

  const video = document.createElement("video");
  video.controls = true;
  video.playsInline = true;
  video.preload = "none";
  video.setAttribute("aria-label", "فيديو شرح موقع Just Cinema");

  const source = document.createElement("source");
  source.src = "/assets/just-cinema-guide-full.mp4";
  source.type = "video/mp4";
  video.append(source);

  const error = document.createElement("p");
  error.className = "jc-guide-error";
  error.setAttribute("role", "status");
  error.textContent = "تعذر تحميل فيديو الشرح حاليًا. حدّث الصفحة وحاول مرة تانية.";

  header.append(title, close);
  dialog.append(header, video, error);
  const accountButton = document.querySelector("#account-btn, [data-account-btn]");
  const actions = accountButton?.parentElement || document.querySelector(".top-actions");
  if (actions) {
    if (accountButton && accountButton.parentElement === actions) {
      actions.insertBefore(accountButton, actions.firstChild);
      actions.insertBefore(launcher, accountButton.nextSibling);
    } else {
      actions.prepend(launcher);
    }
  } else {
    launcher.style.position = "fixed";
    launcher.style.left = "18px";
    launcher.style.bottom = "18px";
    launcher.style.zIndex = "2147483001";
    document.body.append(launcher);
  }
  const profileGate = document.querySelector("#jc-profile-gate .gate-shell");
  const profileGrid = profileGate?.querySelector(".gate-grid");
  if (profileGate) {
    if (profileGrid) profileGate.insertBefore(gateLauncher, profileGrid);
    else profileGate.append(gateLauncher);
  }
  document.body.append(dialog);

  const closeGuide = () => {
    if (dialog.open) dialog.close();
    else dialog.removeAttribute("open");
    video.pause();
    try { video.currentTime = 0; } catch {}
  };

  const openGuide = () => {
    if (typeof dialog.showModal === "function") {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
    video.load();
  };

  launcher.addEventListener("click", openGuide);
  gateLauncher.addEventListener("click", openGuide);

  /* launcher click is shared by the header and profile gate */
  const unusedLegacyClick = () => {
    if (typeof dialog.showModal === "function") {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
    video.load();
  });

  close.addEventListener("click", closeGuide);
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) closeGuide();
  });
  dialog.addEventListener("close", () => {
    video.pause();
    try { video.currentTime = 0; } catch {}
  });
  video.addEventListener("error", () => {
    error.style.display = "block";
  });
  video.addEventListener("loadeddata", () => {
    error.style.display = "none";
  });
})();