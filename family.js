// Botz family games. The phone starts the game; the family plays it. Words live in family-data.js.
{
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const F = { level: 0, best: {}, book: [], nights: 0, lang: 0, card: 0, lab: 0 };
try { const o = JSON.parse(localStorage.getItem('botz-family') || 'null'); if (o) for (const k in F) if (k in o) F[k] = o[k]; } catch (e) {}
if (!Array.isArray(F.book)) F.book = []; if (!F.best || typeof F.best !== 'object') F.best = {};
const save = () => { try { localStorage.setItem('botz-family', JSON.stringify(F)); } catch (e) {} };
const game = id => FAMILY.find(f => f.id === id);
let night = 0, now = null, timer = 0, stop = () => {};
const NIGHT = ['rescue', 'human', 'know'];

let ac;
function tone(l) { try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); l.forEach(([f, t, d]) => { const o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime + t; o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(.16, n); g.gain.exponentialRampToValueAtTime(.001, n + d); o.connect(g).connect(ac.destination); o.start(n); o.stop(n + d); }); } catch (e) {} }
const chime = () => tone([[523, 0, .5], [659, .18, .5], [784, .36, .9]]);

/* ---------- list of games and memory book ---------- */
function drawHub() {
  $('faL').innerHTML = FAMILY.map(f => `<button data-f="${f.id}"><img src="img/${f.cover}.webp" alt="" width="900" height="900" loading="lazy"><span class="cap"><b>${esc(f.n)}</b><span>${esc(f.line)}</span><i>${esc(f.time)}${f.down ? ', phone down' : ''}</i></span></button>`).join('');
  $('faB').innerHTML = F.book.map((m, i) => `<div><span><b>${esc(m.t)}</b><br><span class="sm">${esc(m.g)}, ${esc(m.d)}</span></span><button class="l" data-del="${i}" aria-label="Delete this memory">Delete</button></div>`).join('') || '<p>Your first memory will appear here after you play together.</p>';
  $('faN').textContent = F.nights ? `${F.nights} family ${F.nights === 1 ? 'night' : 'nights'} played on this phone.` : '';
}
function open(id) { stop(); clearInterval(timer); now = id; $('fg').className = 'fg ' + id; ({ rescue, human, know, lab })[id](); }
function screen(html) { $('fgB').innerHTML = html; scrollTo(0, 0); }
function leave() { stop(); clearInterval(timer); now = null; }
const progress = () => $('fgN').textContent = night ? `Family night: game ${night} of 3` : game(now).n;

/* ---------- phone down: a dark, quiet screen with one clock ---------- */
function phoneDown(min, title, lines, done) {
  let end = Date.now() + min * 60000, over = 0; clearInterval(timer);
  screen(`<div class="down"><img src="img/sleep.webp" alt="Two robots asleep beside a phone" width="900" height="900"><div><h1>Put the phone down</h1><p>${esc(title)}</p><b id="dn" role="timer"></b><ul>${lines.map(l => `<li>${esc(l)}</li>`).join('')}</ul><div class="row"><button class="y" id="dnX">We are done</button></div></div></div>`);
  const paint = () => { const s = Math.max(0, Math.round((end - Date.now()) / 1000)); $('dn').textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); if (!s && !over) { over = 1; chime(); $('dn').textContent = 'Time!'; clearInterval(timer); } };
  paint(); timer = setInterval(paint, 500); $('dnX').onclick = () => { clearInterval(timer); done(); };
}

/* ---------- after every game: talk, then keep one memory ---------- */
function finish(title, note) {
  const q = TALK[Math.floor(Math.random() * TALK.length)]; chime();
  screen(`<div class="after"><img src="img/family.webp" alt="A robot family" width="1000" height="1000"><div><h1>${esc(title)}</h1><p>${esc(note)}</p><h2>Now look at each other and ask</h2><p class="ask">${esc(q)}</p><label for="mem">Keep one memory (you can skip this)<input id="mem" type="text" maxlength="90" placeholder="Appa bumped into the sofa twice!" autocomplete="off"></label><div class="row"><button class="r" id="afN">${night && night < 3 ? 'Save and play the next game' : night ? 'Save and finish the night' : 'Save and close'}</button></div></div></div>`);
  $('afN').onclick = () => {
    const t = $('mem').value.trim(); if (t) { F.book.unshift({ t, g: game(now).n, d: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long' }) }); F.book = F.book.slice(0, 60); }
    save(); if (night && night < 3) { night++; open(NIGHT[night - 1]); progress(); } else if (night) goodNight(); else { leave(); drawHub(); location.hash = 'games'; }
  };
}
function goodNight() {
  F.nights++; night = 0; save(); drawHub(); $('fgN').textContent = 'Family night';
  screen(`<div class="down"><img src="img/sleep.webp" alt="Two robots asleep beside a phone" width="900" height="900"><div><h1>That is all for tonight</h1><p>You gave each other your time. The robots are going to sleep now, and the phone can sleep too.</p><p class="ask">Before bed, tell each other one thing you are thankful for.</p><div class="row"><button class="y" data-go="games">Good night</button></div></div></div>`);
}

/* ---------- game 1: two-hand rescue ---------- */
const BW = 360, BH = 520, LX = 34, RX = 326, R = 17;
function physics(g, dt) {
  const sp = 105; for (const k of ['l', 'r']) { g[k] = Math.max(70, Math.min(BH - 40, g[k] - g['v' + k] * sp * dt)); }
  if (Math.abs(g.l - g.r) > 120) { const m = (g.l + g.r) / 2, s = Math.sign(g.l - g.r) * 60; g.l = m + s; g.r = m - s; }
  const sl = (g.r - g.l) / (RX - LX); g.bv += 520 * sl * dt; g.bv *= Math.exp(-.75 * dt); g.x += g.bv * dt; g.spin += g.bv * dt / R;
  if (g.x < LX + 20) { g.x = LX + 20; g.bv *= -.3; } if (g.x > RX - 20) { g.x = RX - 20; g.bv *= -.3; }
  g.y = g.l + sl * (g.x - LX) - R - 5;
  if (g.L.h.some(h => Math.hypot(h[0] - g.x, h[1] - g.y) < 20)) return 'fall';
  const d = g.L.d[g.got]; if (d && Math.hypot(d[0] - g.x, d[1] - g.y) < 24) { g.got++; return g.got === g.L.d.length ? 'win' : 'dock'; } return '';
}
const fresh = L => ({ L, l: BH - 60, r: BH - 60, vl: 0, vr: 0, x: BW / 2, y: BH - 82, bv: 0, spin: 0, got: 0 });
function rescue() {
  let g = fresh(RESCUE[F.level] || RESCUE[0]), falls = 0, raf = 0, last = 0, state = 'play', drop = null; const img = new Image(); img.src = 'img/headsp.webp';
  screen(`<div class="duo"><div class="tw"><h1>Two-hand rescue</h1><p>Carry the little robot up to the yellow light. Keep it away from the dark holes.</p><ol><li><b>Child</b> holds the left buttons</li><li><b>Grown-up</b> holds the right buttons</li><li>Talk all the time: “Up!”, “Wait!”, “Down a little!”</li></ol><div class="lvl" id="rL"></div><p class="msg" id="rM" role="status"></p></div>
  <div class="rig"><div class="hand"><span>Child</span><button data-h="l1" aria-label="Left side up"><svg viewBox="0 0 24 24"><path d="M12 5l9 13H3z"/></svg></button><button data-h="l-1" aria-label="Left side down"><svg viewBox="0 0 24 24"><path d="M12 19L3 6h18z"/></svg></button></div><canvas id="rC" width="720" height="1040" aria-label="A bar with a robot head rolling on it"></canvas><div class="hand"><span>Grown-up</span><button data-h="r1" aria-label="Right side up"><svg viewBox="0 0 24 24"><path d="M12 5l9 13H3z"/></svg></button><button data-h="r-1" aria-label="Right side down"><svg viewBox="0 0 24 24"><path d="M12 19L3 6h18z"/></svg></button></div></div></div>`);
  const c = $('rC'), x = c.getContext('2d'); progress();
  const levels = () => { $('rL').innerHTML = RESCUE.map((l, i) => `<button data-v="${i}" aria-pressed="${i === F.level}">${i + 1}</button>`).join(''); $('rM').textContent = RESCUE[F.level].t; };
  $('rL').onclick = e => { const b = e.target.closest('button'); if (b) { F.level = +b.dataset.v; save(); g = fresh(RESCUE[F.level]); state = 'play'; levels(); } };
  const hold = {}; const set = (h, on) => { const s = h[0]; hold[h] = on; g['v' + s] = (hold[s + '1'] ? 1 : 0) - (hold[s + '-1'] ? 1 : 0); };
  $('fgB').querySelectorAll('[data-h]').forEach(b => { b.onpointerdown = e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (_) {} b.classList.add('on'); set(b.dataset.h, 1); }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => { b.classList.remove('on'); set(b.dataset.h, 0); }; b.oncontextmenu = e => e.preventDefault(); });
  const K = { w: 'l1', s: 'l-1', ArrowUp: 'r1', ArrowDown: 'r-1' }, kd = e => { const k = K[e.key]; if (k && !$('v-family').hidden) { e.preventDefault(); set(k, 1); } }, ku = e => { const k = K[e.key]; if (k) set(k, 0); };
  addEventListener('keydown', kd); addEventListener('keyup', ku);
  const circle = (a, b, r, f) => { x.beginPath(); x.arc(a, b, r, 0, 7); x.fillStyle = f; x.fill(); };
  function draw(t) {
    x.setTransform(2, 0, 0, 2, 0, 0); const bg = x.createLinearGradient(0, 0, 0, BH); bg.addColorStop(0, '#1c3a9c'); bg.addColorStop(1, '#0b1a4a'); x.fillStyle = bg; x.fillRect(0, 0, BW, BH);
    x.fillStyle = '#ffffff10'; for (let i = 0; i < 9; i++) for (let j = 0; j < 13; j++) { x.beginPath(); x.arc(20 + i * 40, 20 + j * 40, 1.6, 0, 7); x.fill(); }
    x.fillStyle = '#0a1640'; x.fillRect(LX - 7, 40, 14, BH - 60); x.fillRect(RX - 7, 40, 14, BH - 60);
    g.L.d.forEach((d, i) => { const done = i < g.got, on = i === g.got, p = on && !calm ? 3 * Math.sin(t / 260) : 0; if (on) { const h = x.createRadialGradient(d[0], d[1], 8, d[0], d[1], 62); h.addColorStop(0, '#ffc60a88'); h.addColorStop(1, '#ffc60a00'); circle(d[0], d[1], 62, h); } x.lineWidth = 6; x.strokeStyle = done ? '#57d08a' : on ? '#ffc60a' : '#8a7430'; x.beginPath(); x.arc(d[0], d[1], 27 + p, 0, 7); x.stroke(); });
    g.L.h.forEach(h => { circle(h[0], h[1] + 2, 24, '#5c78d8'); circle(h[0], h[1], 23, '#050b22'); });
    x.lineCap = 'round'; x.lineWidth = 13; x.strokeStyle = '#6b0008'; x.beginPath(); x.moveTo(LX, g.l + 3); x.lineTo(RX, g.r + 3); x.stroke(); x.lineWidth = 11; x.strokeStyle = '#e5121f'; x.beginPath(); x.moveTo(LX, g.l); x.lineTo(RX, g.r); x.stroke(); x.lineWidth = 3; x.strokeStyle = '#ff8b90'; x.beginPath(); x.moveTo(LX + 4, g.l - 3); x.lineTo(RX - 4, g.r - 3); x.stroke();
    for (const [a, b] of [[LX, g.l], [RX, g.r]]) { circle(a, b, 14, '#ffc60a'); circle(a, b, 6, '#0b1a4a'); }
    x.save(); let s = 1; if (drop) { s = Math.max(0, 1 - drop.t * 2.2); x.translate(drop.x, drop.y); } else x.translate(g.x, g.y); x.rotate(Math.max(-.6, Math.min(.6, g.bv / 260))); x.scale(s, s); if (img.complete && img.naturalWidth) x.drawImage(img, -27, -31, 54, 54); else circle(0, 0, R, '#fff'); x.restore();
  }
  function frame(t) {
    raf = requestAnimationFrame(frame); const dt = Math.min(.033, (t - (last || t)) / 1000); last = t;
    if (drop) { drop.t += dt; if (drop.t > .7) { drop = null; g = fresh(g.L); for (const h in hold) hold[h] = 0; } }
    else if (state === 'play') {
      const r = physics(g, dt);
      if (r === 'fall') { falls++; const h = g.L.h.find(h => Math.hypot(h[0] - g.x, h[1] - g.y) < 20); drop = { x: h[0], y: h[1], t: 0 }; tone([[220, 0, .15], [150, .12, .3]]); $('rM').textContent = falls % 3 ? 'Into the hole! Take a breath and try again, together.' : 'Go slowly. Let one person give the orders.'; }
      if (r === 'dock') { tone([[660, 0, .15], [880, .12, .2]]); $('rM').textContent = 'First light! Now go to the next one.'; }
      if (r === 'win') { window.botzCheer?.(); state = 'won'; tone([[523, 0, .15], [659, .13, .15], [784, .26, .15], [1047, .39, .5]]); const was = F.level; F.level = Math.min(RESCUE.length - 1, was + 1); save(); setTimeout(() => { if (now === 'rescue') finish('You rescued the robot together!', falls ? `You fell ${falls} ${falls === 1 ? 'time' : 'times'} and did not give up.` : 'Not one fall. What a team!'); }, 700); }
    }
    draw(t);
  }
  levels(); raf = requestAnimationFrame(frame);
  stop = () => { cancelAnimationFrame(raf); removeEventListener('keydown', kd); removeEventListener('keyup', ku); stop = () => {}; };
}

/* ---------- game 2: human robot ---------- */
function human() {
  const pick = () => { const m = HUMAN[F.card % HUMAN.length];
    screen(`<div class="card2"><img src="img/human.webp" alt="A robot with a red blindfold follows a small robot" width="900" height="900"><div><h1>Human robot</h1><p>The grown-up is the robot. The robot closes its eyes and does only what the child says.</p><h2>${esc(m[0])}</h2><p>${esc(m[1])}</p><p class="sm">You need: ${esc(m[2])}</p><ul class="safe"><li>Clear the floor first. Stay away from stairs, glass, water and the stove.</li><li>One person walks beside the robot and says “Stop!” if needed.</li></ul><div class="row"><button class="r" id="huG">We are ready</button><button class="l" id="huN">Another mission</button></div></div></div>`); progress();
    $('huN').onclick = () => { F.card = (F.card + 1) % HUMAN.length; save(); pick(); };
    $('huG').onclick = () => phoneDown(3, m[0], ['Say one step at a time: “Two steps forward. Stop.”', 'The robot does exactly what you say, even if it is wrong.', 'Something went wrong? Do not get angry. Fix the step.'], () => { F.card = (F.card + 1) % HUMAN.length; save(); swap(m); }); };
  const swap = m => {
    screen(`<div class="card2"><img src="img/family.webp" alt="A robot family" width="1000" height="1000"><div><h1>Now change places</h1><p>The child becomes the robot, and the grown-up gives the steps. Play the same mission: ${esc(m[0].toLowerCase())}.</p><p>Listen to how the grown-up gives orders. Is it easy to be clear?</p><div class="row"><button class="r" id="huS">Start the second round</button><button class="l" id="huE">We are finished</button></div></div></div>`);
    $('huS').onclick = () => phoneDown(3, 'Child is the robot: ' + m[0], ['One step at a time.', 'The robot must not guess.', 'Laugh a lot, and stay safe.'], end); $('huE').onclick = end; };
  const end = () => finish('Good coding, family!', 'You gave steps, found mistakes and fixed them. That is what a robot engineer does.');
  pick();
}

/* ---------- game 3: do you know me ---------- */
function know() {
  let i = 0, same = 0, secret = -1; const LN = ['English', 'ಕನ್ನಡ', 'தமிழ்', 'हिन्दी'], LC = ['en', 'kn', 'ta', 'hi'];
  const who = w => w ? 'grown-up' : 'child', bar = () => `<div class="bond" role="img" aria-label="Bond battery ${i} of ${KNOW.length}"><span>Bond battery</span><i><b style="width:${i / KNOW.length * 100}%"></b></i></div>`;
  const lang = () => `<div class="row lg">${LN.map((l, k) => `<button data-l="${k}" aria-pressed="${k === F.lang}">${l}</button>`).join('')}</div>`;
  const wrap = h => { screen(`<div class="kn">${bar()}${h}</div>`); progress(); };
  function ask(guess) {
    const Q = KNOW[i], me = guess ? 1 - Q.who : Q.who;
    wrap(`${lang()}<p class="turn">${guess ? `Now the <b>${who(me)}</b> holds the phone. Guess the answer.` : `Give the phone to the <b>${who(me)}</b>. Answer in secret.`}</p><h1 lang="${LC[F.lang]}">${esc(Q.q[F.lang])}</h1><div class="an">${Q.a.map((a, k) => `<button data-k="${k}" lang="${LC[F.lang]}">${esc(a[F.lang])}</button>`).join('')}</div>`);
    $('fgB').onclick = e => { const l = e.target.closest('[data-l]'), k = e.target.closest('[data-k]'); if (l) { F.lang = +l.dataset.l; save(); ask(guess); } else if (k) { $('fgB').onclick = null; if (guess) show(+k.dataset.k); else { secret = +k.dataset.k; pass(); } } };
  }
  function pass() { const Q = KNOW[i]; wrap(`<div class="pass"><h1>Pass the phone</h1><p>Your answer is hidden. Now the ${who(1 - Q.who)} will guess.</p><div class="row"><button class="r" id="knP">I have the phone</button></div></div>`); $('knP').onclick = () => ask(true); }
  function show(k) {
    const Q = KNOW[i], ok = k === secret; if (ok) { same++; tone([[523, 0, .2], [784, .12, .4]]); } i++;
    wrap(`${lang()}<h1>${ok ? 'You know me well!' : 'Now you know something new'}</h1><div class="cmp"><div><span>The answer</span><b lang="${LC[F.lang]}">${esc(Q.a[secret][F.lang])}</b></div><div><span>The guess</span><b lang="${LC[F.lang]}">${esc(Q.a[k][F.lang])}</b></div></div><p class="ask" lang="${LC[F.lang]}">${esc(Q.s[F.lang])}</p><p class="sm">Put the phone on the table while you talk. The battery charges when you share, not when you are right.</p><div class="row"><button class="r" id="knN">${i < KNOW.length ? 'We talked. Next one' : 'We talked. Finish'}</button></div>`);
    $('fgB').onclick = e => { const l = e.target.closest('[data-l]'); if (l) { F.lang = +l.dataset.l; save(); i--; if (ok) same--; show(k); } else if (e.target.id === 'knN') { $('fgB').onclick = null; i < KNOW.length ? ask(false) : finish('The bond battery is full!', `You guessed ${same} of ${KNOW.length}, and heard ${KNOW.length} stories.`); } };
  }
  ask(false); stop = () => { $('fgB').onclick = null; stop = () => {}; };
}

/* ---------- game 4: kitchen table lab ---------- */
function lab() {
  const m = HOMELAB[F.lab % HOMELAB.length], best = F.best[m.n];
  screen(`<div class="card2"><img src="img/lab.webp" alt="Two robots test a paper bridge with coins" width="900" height="900"><div><h1>Kitchen table lab</h1><div class="row lg" id="laT">${HOMELAB.map((h, i) => `<button data-i="${i}" aria-pressed="${h === m}">${esc(h.n)}</button>`).join('')}</div><h2>${esc(m.goal)}</h2><p>You need: ${esc(m.use)}.</p><div class="cmp"><div><span>Child</span><b>${esc(m.kid)}</b></div><div><span>Grown-up</span><b>${esc(m.big)}</b></div></div><p>${best ? `Your family record: <b>${best} ${m.unit}</b>. Can you beat it?` : 'No record yet. Set the first one!'}</p><p class="sm">A grown-up does all the cutting. Keep coins and balloons away from very small children.</p><div class="row"><button class="r" id="laG">Start building</button></div></div></div>`); progress();
  $('laT').onclick = e => { const b = e.target.closest('button'); if (b) { F.lab = +b.dataset.i; save(); lab(); } };
  $('laG').onclick = () => phoneDown(10, m.goal, ['Child: ' + m.kid.toLowerCase() + '.', 'Grown-up: ' + m.big.toLowerCase() + '.', 'Try three times. Change only one thing each time.'], () => {
    screen(`<div class="card2"><img src="img/lab.webp" alt="" width="900" height="900"><div><h1>How did it go?</h1><label for="laV">Your best result, in ${m.unit}<input id="laV" type="number" min="0" max="9999" inputmode="numeric"></label><h2>Why it works</h2><p>${esc(m.why)}</p><div class="row"><button class="r" id="laS">Save our result</button></div></div></div>`);
    $('laS').onclick = () => { const v = Math.round(+$('laV').value), old = F.best[m.n] || 0, rec = v > old && v < 1e4; if (rec) F.best[m.n] = v; save(); finish(rec && old ? 'New family record!' : 'Well built, family!', v > 0 ? `${m.n}: ${v} ${m.unit}.${old && !rec ? ` Your record is still ${old}.` : ''}` : 'You built and tested together.'); }; });
}

/* ---------- buttons ---------- */
$('faL').onclick = e => { const b = e.target.closest('[data-f]'); if (b) { night = 0; now = b.dataset.f; location.hash = 'family'; } };
$('faS').onclick = () => { night = 1; now = NIGHT[0]; location.hash = 'family'; };
$('faB').onclick = e => { const b = e.target.closest('[data-del]'); if (b) { F.book.splice(+b.dataset.del, 1); save(); drawHub(); } };
const route = () => { if (location.hash === '#family') { if (!now) now = 'rescue'; open(now); progress(); } else if (now) { leave(); night = 0; drawHub(); } };
addEventListener('hashchange', route); drawHub(); if (location.hash === '#family') route();
window.__family = { fresh, physics, RESCUE };
}
