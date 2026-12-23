// Botz City: drive or code a robot to the right answers. Works for any subject.
{
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const W = 5, H = 6, DIR = { U: [0, -1, -90], R: [1, 0, 0], D: [0, 1, 90], L: [-1, 0, 180] };
const DN = { U: 'Up', R: 'Right', D: 'Down', L: 'Left' };
const G = { sub: 'maths', band: 0, mode: 'drive', bot: 'car', sound: true, stars: {}, chips: {}, own: [] };
try { const o = JSON.parse(localStorage.getItem('botz-city') || 'null'); if (o) for (const k in G) if (k in o) G[k] = o[k]; } catch (e) {}
if (!SUBJECTS[G.sub]) G.sub = 'maths'; if (!Array.isArray(G.own)) G.own = [];
const save = () => { try { localStorage.setItem('botz-city', JSON.stringify(G)); } catch (e) {} };
const starSum = () => Object.values(G.stars).reduce((a, b) => a + b, 0);
const key = (s, b, i) => `${s}-${b}-${i}`;

/* ---------- sound ---------- */
let ac;
function tone(list) {
  if (!G.sound) return;
  try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); list.forEach(([f, t, d]) => { const o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime + t; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.14, n); g.gain.exponentialRampToValueAtTime(.001, n + d); o.connect(g).connect(ac.destination); o.start(n); o.stop(n + d); }); } catch (e) {}
}
const SND = { step: () => tone([[260, 0, .06]]), good: () => tone([[523, 0, .12], [784, .09, .2]]), bad: () => tone([[190, 0, .16], [140, .12, .22]]), win: () => tone([[523, 0, .15], [659, .13, .15], [784, .26, .15], [1047, .39, .4]]) };

/* ---------- robots, seen from above, facing right ---------- */
function robot(kind, c = '#d9000d') {
  const eyes = (x, y) => `<circle cx="${x}" cy="${-y}" r="7" fill="#fff"/><circle cx="${x}" cy="${y}" r="7" fill="#fff"/><circle cx="${x + 2}" cy="${-y}" r="3.5" fill="#0b1d51"/><circle cx="${x + 2}" cy="${y}" r="3.5" fill="#0b1d51"/>`;
  const wheel = [[-30, -35], [8, -35], [-30, 24], [8, 24]].map(p => `<rect x="${p[0]}" y="${p[1]}" width="23" height="11" rx="5" fill="#101a3a"/>`).join('');
  if (kind === 'dog') return [[-26, -32], [14, -32], [-26, 19], [14, 19]].map(p => `<rect x="${p[0]}" y="${p[1]}" width="14" height="13" rx="6" fill="#101a3a"/>`).join('') + `<path d="M-30 0h-10" stroke="#101a3a" stroke-width="6" stroke-linecap="round"/><rect x="-31" y="-21" width="56" height="42" rx="12" fill="${c === '#d9000d' ? '#f0a400' : c}"/><path d="M-20 -10h30M-20 0h30M-20 10h30" stroke="#0003" stroke-width="4" stroke-linecap="round"/><rect x="16" y="-16" width="25" height="32" rx="9" fill="${c === '#d9000d' ? '#ffc60a' : c}"/>${eyes(31, 8)}`;
  if (kind === 'arm') return wheel + `<rect x="-34" y="-26" width="60" height="52" rx="10" fill="#7d869e"/><rect x="-34" y="-26" width="60" height="22" rx="10" fill="#a3abbf"/><circle cx="-8" r="15" fill="${c}"/><path d="M-8 0H26" stroke="#101a3a" stroke-width="10" stroke-linecap="round"/><path d="M42 -12L28 -8V8L42 12" fill="none" stroke="#f07a00" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
  return wheel + `<rect x="-35" y="-26" width="70" height="52" rx="14" fill="${c}"/><path d="M4 -26h17a14 14 0 0 1 14 14v24a14 14 0 0 1-14 14H4z" fill="#ffffff38"/><rect x="-24" y="-14" width="24" height="28" rx="6" fill="#fff"/>${eyes(23, 12)}`;
}

/* ---------- the city ---------- */
const TOWERS = [[6, 96, 40], [52, 150, 44], [102, 118, 40], [148, 172, 46], [200, 84, 40]];
function district(s) {
  let n = 0, lit = 0; for (let b = 0; b < 2; b++) for (let i = 0; i < 4; i++) { const k = key(s, b, i); lit += (G.stars[k] || 0) + (G.chips[k] ? 1 : 0); }
  const order = []; let body = '';
  TOWERS.forEach(([x, h, w], t) => {
    body += `<rect x="${x}" y="${190 - h}" width="${w}" height="${h}" fill="${t % 2 ? '#2a4391' : '#21377d'}"/><rect x="${x + w - 9}" y="${190 - h}" width="9" height="${h}" fill="#0003"/>`;
    for (let y = 190 - h + 12; y < 176; y += 22) for (let c = 0; c < 2; c++) order.push([x + 6 + c * 13, y, (y * 7 + x * 3 + c * 11) % 37]);
  });
  order.sort((a, b) => a[2] - b[2]).forEach(o => { body += `<rect x="${o[0]}" y="${o[1]}" width="8" height="12" rx="1" fill="${n++ < lit / 32 * order.length ? '#ffc60a' : '#0b1d51'}"/>`; });
  return `<svg viewBox="0 0 246 190" aria-hidden="true">${body}</svg><b>${SUBJECTS[s]}</b><span>${lit} of 32 lights</span>`;
}
const starRow = n => `<svg class="st3" viewBox="0 0 66 20" role="img" aria-label="${n} of 3 stars">${[0, 1, 2].map(i => `<path transform="translate(${i * 22 + 10} 10)" d="M0-9L2.6-3 9-2.6 4.2 1.7 5.7 8 0 4.6-5.7 8-4.2 1.7-9-2.6-2.6-3z" fill="${i < n ? '#ffc60a' : 'none'}" stroke="${i < n ? '#b57f00' : '#8b95ae'}" stroke-width="1.4"/>`).join('')}</svg>`;
function drawCity() {
  $('cyD').innerHTML = Object.keys(SUBJECTS).map(s => `<button data-s="${s}" aria-pressed="${s === G.sub}">${district(s)}</button>`).join('');
  $('cyB').innerHTML = ['Grades 3–5', 'Grades 6–9'].map((t, i) => `<button data-b="${i}" aria-pressed="${i === G.band}">${t}</button>`).join('');
  $('cyM').innerHTML = MISSIONS[G.sub][G.band].map((m, i) => { const k = key(G.sub, G.band, i); return `<button data-m="${i}"><b>${esc(m[0])}</b><span>${starRow(G.stars[k] || 0)}${G.chips[k] ? '<i>Coded</i>' : ''}</span></button>`; }).join('');
  const t = starSum();
  $('cyG').innerHTML = BOTS.map(b => `<button data-r="${b[0]}" aria-pressed="${G.bot === b[0]}" ${t < b[2] ? 'disabled' : ''}><svg viewBox="-50 -45 100 90" aria-hidden="true">${robot(b[0])}</svg><b>${b[1]}</b><span>${t < b[2] ? `Opens at ${b[2]} stars` : G.bot === b[0] ? 'Your robot' : 'Choose'}</span></button>`).join('');
  $('cyT').textContent = `${t} of 96 stars won`;
  $('owL').innerHTML = G.own.map((m, i) => `<div><span><b>${esc(m[0])}</b><br><span class="sm">${m[1] ? 'In order: ' : 'Pick all: '}${esc(m[2].join(', '))}</span></span><span class="row"><button data-own="${i}">Play</button><button class="l" data-od="${i}" aria-label="Delete ${esc(m[0])}">Delete</button></span></div>`).join('');
}

/* ---------- making a board that can always be solved ---------- */
const at = (x, y) => y * W + x;
function path(a, b, bad) { const q = [a], d = { [a]: 0 }; while (q.length) { const c = q.shift(); if (c === b) return d[c]; const x = c % W, y = (c - x) / W; for (const k in DIR) { const X = x + DIR[k][0], Y = y + DIR[k][1], n = at(X, Y); if (X < 0 || Y < 0 || X >= W || Y >= H || n in d || (bad.has(n) && n !== b)) continue; d[n] = d[c] + 1; q.push(n); } } return Infinity; }
const perms = a => a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p]));
function board(m, duel, hard) {
  for (let t = 0; t < 4000; t++) {
    const s1 = duel ? at(0, 5) : at(2, 5), s2 = at(4, 0), free = [...Array(W * H).keys()].filter(c => c !== s1 && (!duel || c !== s2));
    for (let i = free.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [free[i], free[j]] = [free[j], free[i]]; }
    const items = [...m[2].map((l, i) => ({ l, ok: 1, i })), ...m[3].map(l => ({ l, ok: 0 }))].map(o => ({ ...o, c: free.pop() }));
    const walls = free.splice(0, items.length > 8 ? 2 : 3), good = items.filter(i => i.ok), base = [...walls, ...items.filter(i => !i.ok).map(i => i.c)];
    const len = s => { if (m[1]) { let p = s, n = 0; good.forEach((g, i) => { n += path(p, g.c, new Set([...base, ...good.slice(i + 1).map(x => x.c)])); p = g.c; }); return n; } const D = {}, bad = new Set(base), dist = (a, b) => D[a + '_' + b] ??= path(a, b, bad); return Math.min(...perms(good.map(g => g.c)).map(p => { let q = s, n = 0; for (const c of p) { n += dist(q, c); q = c; } return n; })); };
    const par = len(s1); if (!isFinite(par) || (duel && !isFinite(len(s2)))) continue;
    const rows = [1, 2, 3, 4].filter(r => !walls.some(w => Math.floor(w / W) === r)), drones = hard && !duel && rows.length ? [{ x: 0, y: rows[Math.floor(Math.random() * rows.length)], d: 1, z: 0 }] : [];
    return { items, walls, par, drones, s1, s2 };
  }
  return null;
}

/* ---------- playing ---------- */
let R = null, timer = 0;
const cur = () => R.bots[R.turn];
function start(m, id, duel) {
  clearTimeout(timer);
  const b = board(m, duel, !duel && id && +id.slice(-1) >= 2); if (!b) return false;
  const old = duel && R && R.duel ? R : null;
  R = { m, id, duel, ...b, got: [], hearts: 3, miss: 0, moves: 0, over: false, busy: false, q: [], turn: 0, left: 4, round: old && old.next ? old.round + 1 : 1, pts: old && old.next ? old.pts : [0, 0], list: old && old.next ? old.list : null,
    bots: [{ x: b.s1 % W, y: Math.floor(b.s1 / W), a: duel ? 0 : -90, c: '#d9000d' }, { x: b.s2 % W, y: Math.floor(b.s2 / W), a: 180, c: '#1660d8' }].slice(0, duel ? 2 : 1) };
  $('cy').hidden = true; $('gm').hidden = false; $('res').hidden = true;
  $('gQ').textContent = m[0]; $('gK').textContent = m[1] ? 'Pick them in the right order.' : `Pick all ${m[2].length} right ones, in any order.`;
  $('gSay').textContent = duel ? 'Red starts. Each team has 4 moves in a turn.' : G.mode === 'code' ? 'Plan the moves first. Then press Run.' : R.drones.length ? 'Watch the drone. It moves when you move.' : 'Use the arrows, swipe, or tap the next square.';
  $('gMode').hidden = duel; drawBoard(); panel(); scrollTo(0, 0); return true;
}
const label = l => { const w = String(l).length > 10 || / /.test(l) && String(l).length > 7 ? (l.includes(' = ') ? [l.split(' = ')[0], '= ' + l.split(' = ')[1]] : String(l).split(' ')) : [l], n = Math.max(...w.map(x => String(x).length)), f = Math.min(30, Math.round(158 / Math.max(n, 3.5))); return w.map((x, i) => `<text x="50" y="${50 + f * .35 + (i - (w.length - 1) / 2) * f * 1.05}" text-anchor="middle" font-size="${f}">${esc(x)}</text>`).join(''); };
function drawBoard() {
  let s = '<rect width="500" height="600" fill="#1b2f70"/>';
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) s += `<rect x="${x * 100 + 4}" y="${y * 100 + 4}" width="92" height="92" rx="12" fill="#3a539f"/>`;
  R.walls.forEach(c => { const x = c % W * 100, y = Math.floor(c / W) * 100; s += `<rect x="${x + 12}" y="${y + 10}" width="76" height="80" rx="6" fill="#0b1636"/><rect x="${x + 12}" y="${y + 10}" width="76" height="50" rx="6" fill="#56607f"/>${[0, 1, 2].map(i => `<rect x="${x + 22 + i * 22}" y="${y + 66}" width="12" height="14" rx="2" fill="#ffc60a"/>`).join('')}`; });
  R.items.forEach((o, i) => { s += `<g class="it" id="it${i}" transform="translate(${o.c % W * 100} ${Math.floor(o.c / W) * 100})"><rect x="7" y="9" width="86" height="86" rx="14" fill="#0b1636"/><rect x="7" y="5" width="86" height="86" rx="14" fill="#fff"/>${label(o.l)}</g>`; });
  R.drones.forEach((d, i) => { s += `<g id="dr${i}" class="mv"><circle r="30" fill="#0b163688"/><path d="M-22 -22L22 22M22 -22L-22 22" stroke="#101a3a" stroke-width="7" stroke-linecap="round"/>${[[-24, -24], [24, -24], [-24, 24], [24, 24]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="13" fill="#c9d2ee"/>`).join('')}<circle r="15" fill="#d9000d"/><circle r="6" fill="#fff"/></g>`; });
  R.bots.forEach((b, i) => { s += `<g id="bt${i}" class="mv">${robot(G.bot, R.duel ? b.c : '#d9000d')}</g>`; });
  $('bd').innerHTML = s;
  // Shrink a long word until it fits inside its tile.
  document.querySelectorAll('#bd .it').forEach(g => { const t = [...g.querySelectorAll('text')], w = Math.max(...t.map(e => e.getComputedTextLength())); if (w > 74) t.forEach(e => e.setAttribute('font-size', e.getAttribute('font-size') * 74 / w)); });
  place();
}
function place() {
  R.bots.forEach((b, i) => { const e = $('bt' + i); e.style.transform = `translate(${b.x * 100 + 50}px,${b.y * 100 + 50}px) rotate(${b.a}deg)`; e.style.opacity = R.duel && i !== R.turn ? .55 : 1; });
  R.drones.forEach((d, i) => { const e = $('dr' + i); e.style.transform = `translate(${d.x * 100 + 50}px,${d.y * 100 + 50}px)`; e.style.opacity = d.z ? .3 : 1; });
}
function panel() {
  const code = !R.duel && G.mode === 'code';
  $('gHud').innerHTML = R.duel ? `<span style="color:#ffb3b8">Red <b>${R.pts[0]}</b></span><span style="color:#a9c8ff">Blue <b>${R.pts[1]}</b></span><span>${R.turn ? 'Blue' : 'Red'}: ${R.left} moves</span><span>Round ${R.round} of 3</span>`
    : `<span role="img" aria-label="${R.hearts} of 3 batteries">${[0, 1, 2].map(i => `<svg viewBox="0 0 34 18" width="34" height="18"><rect x="1" y="1" width="28" height="16" rx="4" fill="none" stroke="#fff" stroke-width="2"/><rect x="30" y="6" width="3" height="6" fill="#fff"/>${i < R.hearts ? '<rect x="4" y="4" width="22" height="10" rx="2" fill="#ffc60a"/>' : ''}</svg>`).join(' ')}</span><span>Moves <b>${R.moves}</b></span>`;
  $('gGot').innerHTML = R.m[2].map((_, i) => `<span class="${R.got[i] ? 'on' : ''}">${R.got[i] ? esc(R.got[i]) : R.m[1] ? i + 1 : '?'}</span>`).join('');
  $('gMode').innerHTML = [['drive', 'Drive'], ['code', 'Code first']].map(x => `<button data-mode="${x[0]}" aria-pressed="${G.mode === x[0]}">${x[1]}</button>`).join('');
  $('gCode').hidden = !code;
  $('gProg').innerHTML = R.q.map((d, i) => `<button data-q="${i}" class="${i === R.pc ? 'now' : ''}" aria-label="Remove ${DN[d]}">${DN[d]}</button>`).join('') || '<span class="sm">Tap the arrows to write your code</span>';
  $('gRun').disabled = R.busy || !R.q.length;
}
function flash(t) { $('gSay').textContent = t; }
function hurt() { R.hearts--; R.miss++; SND.bad(); const e = $('bd'); if (!calm && e.animate) e.animate([{ transform: 'translateX(-7px)' }, { transform: 'translateX(7px)' }, { transform: 'none' }], 180); }
function swap() { R.turn = 1 - R.turn; R.left = 4; }
// Returns true when the move went well, false when the robot was stopped.
function move(k) {
  if (!R || R.over) return false;
  const b = cur(), [dx, dy, a] = DIR[k], x = b.x + dx, y = b.y + dy, c = at(x, y); b.a += ((a - b.a) % 360 + 540) % 360 - 180;
  const other = R.duel && R.bots[1 - R.turn];
  if (x < 0 || y < 0 || x >= W || y >= H || R.walls.includes(c) || (other && other.x === x && other.y === y)) { flash('The way is blocked.'); place(); return false; }
  const n = R.items.findIndex(o => o.c === c && !o.gone), o = R.items[n]; let fine = true;
  if (o && !(o.ok && (!R.m[1] || o.l === R.m[2][R.got.length]))) {
    if (!o.ok) { o.gone = 1; $('it' + n).classList.add('no'); flash(`“${o.l}” does not belong here.`); } else flash(`Too early for “${o.l}”. What comes first?`);
    if (R.duel) { SND.bad(); swap(); } else hurt(); fine = false;
  } else {
    const ox = b.x, oy = b.y; b.x = x; b.y = y; R.moves++; if (R.duel) R.left--;
    if (o) { o.gone = 1; R.got.push(o.l); $('it' + n).classList.add('yes'); SND.good(); flash(`Yes! ${o.l}`); if (R.duel) R.pts[R.turn]++; } else SND.step();
    if (R.got.length < R.m[2].length) R.drones.forEach(d => {
      const px = d.x; if (d.x + d.d < 0 || d.x + d.d >= W) d.d *= -1; d.x += d.d;
      if (d.z) { d.z--; return; }
      if (d.y === b.y && (d.x === b.x || (oy === b.y && px === b.x && d.x === ox))) { d.z = 3; hurt(); flash('The drone hit you! Watch how it moves.'); fine = false; }
    });
    if (R.duel && R.left <= 0) swap();
  }
  place(); panel();
  if (R.got.length === R.m[2].length) finish(true); else if (R.hearts <= 0) finish(false);
  return fine;
}
function finish(win) {
  R.over = true; R.busy = false; let h = '';
  if (R.duel) {
    const last = R.round >= 3 || !R.list; const [r, b] = R.pts; SND.win();
    h = `<h2>${last ? (r === b ? 'It is a draw!' : (r > b ? 'Red' : 'Blue') + ' team wins!') : `Round ${R.round} is over`}</h2><p class="pts">Red ${r}, Blue ${b}</p><p>${esc(R.m[4])}</p><div class="row">${last ? '<button class="r" data-a="duel">Play again</button>' : '<button class="r" data-a="next">Next round</button>'}<button class="l" data-a="city">Back to city</button></div>`;
  } else if (win) { window.botzCheer?.();
    const n = R.miss === 0 && R.moves <= R.par + 6 ? 3 : R.miss <= 1 ? 2 : 1; SND.win();
    if (R.id) { G.stars[R.id] = Math.max(G.stars[R.id] || 0, n); if (G.mode === 'code') G.chips[R.id] = 1; save(); }
    h = `<h2>${n === 3 ? 'Perfect run!' : 'Mission done!'}</h2><div class="bigst">${starRow(n)}</div><p>${esc(R.m[4])}</p><p class="sm">${n === 3 ? (G.mode === 'code' ? 'You wrote code that works. Super!' : 'Now try the same mission with “Code first”.') : `You took ${R.moves} moves. The shortest way is ${R.par}. No mistakes and a short way win 3 stars.`}</p><div class="row">${R.id ? '<button class="r" data-a="more">Next mission</button>' : ''}<button class="l" data-a="again">Play again</button><button class="l" data-a="city">Back to city</button></div>`;
  } else h = `<h2>Battery empty</h2><p>Look at the question once more. Every try has a new map.</p><div class="row"><button class="r" data-a="again">Try again</button><button class="l" data-a="city">Back to city</button></div>`;
  const me = R; timer = setTimeout(() => { if (R !== me) return; $('res').innerHTML = `<div>${h}</div>`; $('res').hidden = false; $('res').querySelector('button').focus({ preventScroll: true }); }, calm ? 0 : 450);
}
function press(k) {
  if (!R || R.over || R.busy) return;
  if (!R.duel && G.mode === 'code') { if (R.q.length < 24) R.q.push(k); panel(); } else move(k);
}
function run() {
  if (!R || R.busy || !R.q.length) return; const me = R; R.busy = true; R.pc = 0; panel();
  const next = () => {
    if (R !== me) return; const stop = t => { R.busy = false; R.q = []; R.pc = -1; panel(); if (t) flash(t); };
    if (R.pc >= R.q.length) return stop('Code finished. Write the next part.');
    const ok = move(R.q[R.pc]); if (R.over) return; if (!ok) return stop(''); R.pc++; panel(); timer = setTimeout(next, calm ? 80 : 300);
  };
  timer = setTimeout(next, 200);
}
function city() { clearTimeout(timer); R = null; $('gm').hidden = true; $('cy').hidden = false; drawCity(); scrollTo(0, 0); }
function play(i) { start(MISSIONS[G.sub][G.band][i], key(G.sub, G.band, i), false); }
function duel(next) {
  let list = next && R && R.list; if (!list) list = [...MISSIONS[G.sub][G.band]].sort(() => Math.random() - .5).slice(0, 3);
  if (next) R.next = 1; else R = null; const n = next ? R.round : 0; start(list[n], null, true); R.list = list; panel();
}

/* ---------- buttons ---------- */
$('cyD').onclick = e => { const b = e.target.closest('button'); if (b) { G.sub = b.dataset.s; save(); drawCity(); $('cyD').querySelector('[aria-pressed=true]').focus(); } };
$('cyB').onclick = e => { const b = e.target.closest('button'); if (b) { G.band = +b.dataset.b; save(); drawCity(); } };
$('cyM').onclick = e => { const b = e.target.closest('button'); if (b) play(+b.dataset.m); };
$('cyG').onclick = e => { const b = e.target.closest('button'); if (b) { G.bot = b.dataset.r; save(); drawCity(); } };
$('cyP').onclick = () => { const l = MISSIONS[G.sub][G.band], i = l.findIndex((_, i) => (G.stars[key(G.sub, G.band, i)] || 0) < 3); play(i < 0 ? 0 : i); };
$('cyU').onclick = () => duel(false);
$('gBack').onclick = city;
const paintSound = () => { $('gSnd').textContent = G.sound ? 'Sound on' : 'Sound off'; $('gSnd').setAttribute('aria-pressed', G.sound); };
$('gSnd').onclick = () => { G.sound = !G.sound; save(); paintSound(); };
$('gMode').onclick = e => { const b = e.target.closest('button'); if (b && b.dataset.mode !== G.mode) { G.mode = b.dataset.mode; save(); start(R.m, R.id, false); } };
$('pad').onclick = e => { const b = e.target.closest('button'); if (b) press(b.dataset.k); };
$('gRun').onclick = run;
$('gClr').onclick = () => { if (!R.busy) { R.q = []; panel(); } };
$('gProg').onclick = e => { const b = e.target.closest('button'); if (b && !R.busy) { R.q.splice(+b.dataset.q, 1); panel(); } };
$('res').onclick = e => { const a = e.target.closest('button')?.dataset.a; if (a === 'city') city(); else if (a === 'again') start(R.m, R.id, false); else if (a === 'next') duel(true); else if (a === 'duel') duel(false); else if (a === 'more') { const i = +R.id.slice(-1); if (i < 3) play(i + 1); else city(); } };
let touch = null;
const keyOf = (dx, dy) => Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : (dy > 0 ? 'D' : 'U');
$('bd').onpointerdown = e => { touch = [e.clientX, e.clientY]; };
$('bd').onpointerup = e => {
  if (!touch || !R) return; const dx = e.clientX - touch[0], dy = e.clientY - touch[1]; touch = null;
  if (Math.hypot(dx, dy) > 24) return press(keyOf(dx, dy));
  if (!R.duel && G.mode === 'code') return;
  const r = $('bd').getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * W), y = Math.floor((e.clientY - r.top) / r.height * H), b = cur();
  if (Math.abs(x - b.x) + Math.abs(y - b.y) === 1) press(keyOf(x - b.x, y - b.y));
};
$('bd').onpointercancel = () => { touch = null; };
addEventListener('keydown', e => {
  const k = { ArrowUp: 'U', ArrowDown: 'D', ArrowLeft: 'L', ArrowRight: 'R' }[e.key];
  if (!k || !R || $('v-play').hidden || $('gm').hidden || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; e.preventDefault(); press(k);
});
addEventListener('hashchange', () => { if (location.hash !== '#play' && R) { clearTimeout(timer); R.busy = false; R.q = []; panel(); } });

/* ---------- teacher's own mission ---------- */
const words = v => [...new Set(v.split(/[,\n]/).map(x => x.trim()).filter(Boolean))];
$('owF').onsubmit = e => {
  e.preventDefault(); const q = $('owQ').value.trim(), a = words($('owA').value), b = words($('owW').value).filter(x => !a.includes(x)), o = $('owO').value === '1' ? 1 : 0;
  const bad = !q ? 'Write the question first.' : a.length < 3 || a.length > 6 ? 'Write 3 to 6 right answers, with commas between them.' : b.length > 5 ? 'Write 5 wrong answers or fewer.' : !o && !b.length ? 'Add at least one wrong answer.' : [...a, ...b].find(x => x.length > 18) ? 'Keep each answer under 18 letters.' : '';
  $('owM').textContent = bad; if (bad) return;
  G.own.unshift([q, o, a, b, $('owY').value.trim() || `Answer: ${a.join(', ')}.`]); G.own = G.own.slice(0, 30); save(); $('owF').reset(); $('owM').textContent = 'Saved on this device. Press Play to try it.'; drawCity();
};
$('owL').onclick = e => { const p = e.target.closest('[data-own]'), d = e.target.closest('[data-od]'); if (p) start(G.own[+p.dataset.own], null, false); else if (d) { G.own.splice(+d.dataset.od, 1); save(); drawCity(); } };
if (!BOTS.some(b => b[0] === G.bot)) G.bot = 'car';
paintSound(); drawCity();
}
