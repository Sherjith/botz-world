// Install button: Android and Chrome use the browser's own window, iPhone shows the steps.
{
  const $ = id => document.getElementById(id), B = $('inB'), D = $('inD'); let ask = null;
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), android = /Android/.test(navigator.userAgent);
  if (matchMedia('(display-mode:standalone)').matches || navigator.standalone) B.hidden = true;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; });
  addEventListener('appinstalled', () => { B.hidden = true; });
  const steps = ios ? ['Open this page in Safari.', 'Touch the Share button (a square with an arrow going up).', 'Touch Add to Home Screen, then Add.'] : android ? ['Open this page in Chrome.', 'Touch the three dots at the top right.', 'Touch Install app or Add to Home screen.'] : ['Open this page in Chrome or Edge.', 'Click the install icon at the right end of the address bar.', 'On a phone, open the same link and touch Install app.'];
  B.onclick = async () => { if (ask) { const a = ask; ask = null; a.prompt(); return; } $('inL').replaceChildren(...steps.map(t => { const l = document.createElement('li'); l.textContent = t; return l; })); D.showModal(); };
  $('inX').onclick = () => D.close();
  if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
