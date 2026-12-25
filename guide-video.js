(() => {
  if (document.getElementById('jc-guide-launcher')) return;
  const launcher = document.createElement('button');
  launcher.id = 'jc-guide-launcher';
  launcher.type = 'button';
  launcher.textContent = '🎬 شرح الموقع';
  launcher.setAttribute('aria-haspopup', 'dialog');
  launcher.setAttribute('aria-controls', 'jc-guide-dialog');

  const dialog = document.createElement('dialog');
  dialog.id = 'jc-guide-dialog';
  dialog.setAttribute('aria-labelledby', 'jc-guide-dialog-title');

  const header = document.createElement('div');
  header.className = 'jc-guide-head';
  const title = document.createElement('strong');
  title.id = 'jc-guide-dialog-title';
  title.textContent = 'دليل Just Cinema — شرح الموقع';
  const close = document.createElement('button');
  close.className = 'jc-guide-close';
  close.type = 'button';
  close.textContent = '✕ إغلاق';
  close.setAttribute('aria-label', 'إغلاق الفيديو');
  header.append(title, close);

  const video = document.createElement('video');
  video.controls = true;
  video.playsInline = true;
  video.preload = 'none';
  video.setAttribute('aria-label', 'فيديو شرح موقع Just Cinema');
  const source = document.createElement('source');
  source.src = '/assets/just-cinema-guide-full.mp4';
  source.type = 'video/mp4';
  video.append(source);

  dialog.append(header, video);
  document.body.append(launcher, dialog);

  const closeGuide = () => {
    if (dialog.open) dialog.close();
    video.pause();
    video.currentTime = 0;
  };
  launcher.addEventListener('click', () => {
    if (!dialog.open) dialog.showModal();
  });
  close.addEventListener('click', closeGuide);
  dialog.addEventListener('click', event => {
    if (event.target === dialog) closeGuide();
  });
  dialog.addEventListener('close', () => {
    video.pause();
    video.currentTime = 0;
  });
})();
