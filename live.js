// Living robots on the first page, the film window, and the robot that cheers a win.
{
const $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const hero = $('hero'), cv = $('live'), c = cv.getContext('2d'), X = 432, Y = 0, N = 17, MID = 8;   // 17 head turns, 8 wave steps
const wait = ms => new Promise(r => setTimeout(r, ms)), rnd = (a, b) => a + Math.random() * (b - a);
const pic = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
let base, turn = [], shut = [], wave = [], at = MID, aim = MID, seen = true, last = 0, nextLook = 0, nextBlink = 0, waving = false;
const paint = f => { c.drawImage(base, 0, 0, 1200, 800); if (f) c.drawImage(f, X, Y); };
const awake = () => seen && !document.hidden && !$('v-start').hidden && !$('film').open;

async function loop() {
  for (;;) {
    await wait(42); if (!awake()) { await wait(200); continue; }
    const now = performance.now();
    if (waving) {
      while (at !== MID) { at += Math.sign(MID - at); paint(turn[at]); await wait(34); }
      for (let i = 0; i < 24; i++) { paint(wave[i % 8]); await wait(75); }
      waving = false; paint(turn[MID]); nextLook = performance.now() + 1500; continue;
    }
    if (now - last > 3500 && now > nextLook) { aim = Math.random() < .3 ? MID : Math.round(rnd(1, 7)) * 2; nextLook = now + rnd(1600, 3600); }
    if (at !== aim) { at += Math.sign(aim - at); paint(turn[at]); }
    else if (now > nextBlink && at % 2 === 0) { paint(shut[at / 2]); await wait(130); paint(turn[at]); nextBlink = now + (Math.random() < .2 ? 260 : rnd(1800, 4600)); }
  }
}
const look = e => {
  if (!base) return; const r = cv.getBoundingClientRect(); if (e.clientY > r.bottom + 60) return;
  const k = (e.clientX - (r.left + r.width * .66)) / Math.max(160, r.width * .55); last = performance.now();
  aim = Math.max(0, Math.min(8, Math.round(4 + k * 4))) * 2;
};
async function start() {
  try {
    const all = (p, n) => Promise.all(Array.from({ length: n }, (_, i) => pic(`img/live/${p}${i}.webp`)));
    [base, turn, shut, wave] = await Promise.all([pic('img/live/base.webp'), all('t', N), all('c', 9), all('w', 8)]);
  } catch (e) { base = null; return; }
  paint(turn[MID]); cv.classList.add('on'); waving = true; nextBlink = performance.now() + 2500;
  addEventListener('pointermove', look, { passive: true }); addEventListener('pointerdown', look, { passive: true });
  cv.onclick = () => { waving = true; };
  new IntersectionObserver(x => { seen = x[0].isIntersecting; }).observe(hero); loop();
}
if (!calm) (document.readyState === 'complete' ? start() : addEventListener('load', start));

// Film
const D = $('film'), V = $('fmV');
$('fmO').onclick = $('fmP').onclick = () => { if (!V.src) V.src = 'film.mp4'; D.showModal(); V.currentTime = 0; V.play().catch(() => {}); };
$('fmX').onclick = () => D.close(); D.onclose = () => V.pause(); D.onclick = e => { if (e.target === D) D.close(); };

// Cheer
let tm; window.botzCheer = () => { const y = $('yay'); y.hidden = false; y.classList.remove('on'); void y.offsetWidth; y.classList.add('on'); clearTimeout(tm); tm = setTimeout(() => { y.classList.remove('on'); tm = setTimeout(() => { y.hidden = true; }, 500); }, 3200); };
}
