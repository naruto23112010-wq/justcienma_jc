(() => {
  "use strict";
  if (window.__jcBackgroundMusicInitialized) return;
  window.__jcBackgroundMusicInitialized = true;

  const MUTE_KEY = "jc_background_music_muted_v1";
  const PLAYING_KEY = "jc_background_music_was_playing_v1";
  const isWatchPage = /(?:^|\/)watch\.html$/i.test(location.pathname);
  const readMuted = () => {
    try { return localStorage.getItem(MUTE_KEY) === "1"; } catch { return false; }
  };
  const writeMuted = value => {
    try { localStorage.setItem(MUTE_KEY, value ? "1" : "0"); } catch {}
  };
  const readWasPlaying = () => {
    try { return sessionStorage.getItem(PLAYING_KEY) === "1"; } catch { return false; }
  };
  const writeWasPlaying = value => {
    try { sessionStorage.setItem(PLAYING_KEY, value ? "1" : "0"); } catch {}
  };

  const audio = new Audio("/assets/site-background.mp3");
  audio.loop = true;
  audio.preload = "auto";
  audio.volume = 0.30;
  audio.setAttribute("aria-hidden", "true");

  let muted = readMuted();
  let waitingForGesture = false;

  const button = document.createElement("button");
  button.id = "jc-music-control";
  button.type = "button";
  button.setAttribute("aria-label", "تشغيل موسيقى الموقع");
  button.setAttribute("aria-pressed", "false");
  button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5Z"/><path class="jc-music-wave" d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg><span class="jc-music-label" aria-hidden="true"></span>';
  document.body.appendChild(button);

  const icon = button.querySelector("svg");
  const label = button.querySelector(".jc-music-label");
  const render = () => {
    const active = !muted && !isWatchPage && !audio.paused;
    icon.innerHTML = active
      ? '<path d="M11 5 6 9H3v6h3l5 4V5Z"/><path class="jc-music-wave" d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>'
      : '<path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="m16 9 5 6m0-6-5 6"/>';
    button.setAttribute("aria-pressed", String(active));
    const message = isWatchPage
      ? "الموسيقى متوقفة أثناء المشاهدة؛ اضغط لتفعيلها بعد الخروج"
      : (active ? "كتم موسيقى الموقع" : "تشغيل موسيقى الموقع");
    button.setAttribute("aria-label", message);
    button.title = message;
    label.textContent = isWatchPage ? "متوقفة أثناء المشاهدة" : (active ? "كتم الموسيقى" : "تشغيل الموسيقى");
  };

  const start = async () => {
    if (muted || isWatchPage) return false;
    if (!audio.paused) return true;
    try {
      await audio.play();
      waitingForGesture = false;
      writeWasPlaying(true);
      render();
      return true;
    } catch {
      waitingForGesture = true;
      render();
      return false;
    }
  };

  button.addEventListener("click", async () => {
    if (isWatchPage) {
      muted = false;
      writeMuted(false);
      writeWasPlaying(true);
    } else if (muted || audio.paused) {
      muted = false;
      writeMuted(false);
      await start();
    } else {
      muted = true;
      writeMuted(true);
      audio.pause();
      writeWasPlaying(false);
    }
    render();
  });

  const resumeAfterGesture = event => {
    // Let the music button handle its own click. Otherwise pointerdown can
    // start playback immediately before the click handler toggles it back off.
    if (event.target instanceof Element && event.target.closest("#jc-music-control")) return;
    if (!muted && !isWatchPage && audio.paused) start();
  };
  ["pointerdown", "keydown", "touchstart"].forEach(eventName => {
    window.addEventListener(eventName, resumeAfterGesture, { passive: true });
  });

  if (isWatchPage) {
    audio.pause();
    render();
  } else {
    if (!muted && readWasPlaying()) start();
    render();
  }

  window.addEventListener("pagehide", () => {
    if (!isWatchPage && !muted) writeWasPlaying(!audio.paused || waitingForGesture);
  });
  window.addEventListener("pageshow", () => {
    if (!isWatchPage && !muted && readWasPlaying()) start();
  });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && !isWatchPage && !muted && audio.paused && readWasPlaying()) start();
  });
  audio.addEventListener("play", render);
  audio.addEventListener("pause", render);
  audio.addEventListener("error", () => {
    button.title = "تعذر تحميل موسيقى الموقع";
    label.textContent = "تعذر تحميل الموسيقى";
  });
})();
