// Botz World demo: screens and buttons. Words and numbers live in data.js.
{
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

// What this phone remembers. Nothing is sent anywhere.
const S = { grade: 3, plan: 3, weeks: 38, mins: 40, size: 400, badges: {}, quiz: {}, inv: { h: 0, s: 'soil', a: 'light', g: 6 }, mine: [], role: '', school: '', bot: null, demo: null, board: 'cbse' };
const load = o => { if (o && typeof o === 'object') for (const k in S) if (k in o) S[k] = o[k]; };
const save = () => { try { localStorage.setItem('botz-demo', JSON.stringify(S)); } catch (e) {} };

/* ---------- moving between screens ---------- */
const VIEWS = ['start', 'today', 'learn', 'plan', 'school', 'invent', 'play', 'games', 'family', 'build', 'demo', 'login'];
function show() {
  let v = location.hash.slice(1); if (!VIEWS.includes(v)) v = 'start';
  VIEWS.forEach(x => { $('v-' + x).hidden = x !== v; });
  document.querySelectorAll('nav a').forEach(a => { const on = a.hash === '#' + ({ family: 'games', play: 'games', invent: 'learn', build: 'learn' }[v] || v); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
  if (v === 'build') import('./build.js').catch(() => { if (!$('rbUi').classList.contains('on')) { $('rbNo').hidden = false; $('rbUi').hidden = true; } });
  if (v === 'invent' || v === 'learn') mini();
  if (v === 'demo') drawDemo();
  scrollTo(0, 0);
}
// The child's newest robot: it cheers wins and stands on the invent page
function mini() {
  let i = ''; try { i = JSON.parse(localStorage.getItem('botz-robots') || '[]')[0]?.i || ''; } catch (e) {}
  if (!/^data:image\/(webp|png);base64,[\w+/=]+$/.test(i)) i = '';
  $('yay').classList.toggle('own', !!i); $('yay').style.backgroundImage = i ? `url(${i})` : '';
  document.querySelectorAll('.myb').forEach(m => { m.hidden = !i; if (i) m.src = i; }); $('ivB').querySelector('button').textContent = i ? 'Change my robot' : 'Build how it looks';
}
window.botz = { S, save, mini };
const go = v => { if (location.hash === '#' + v) show(); else location.hash = v; };
document.addEventListener('click', e => {
  const b = e.target.closest('[data-go],[data-plan],[data-role]'); if (!b) return;
  if (b.dataset.plan) { S.plan = +b.dataset.plan; save(); drawUnits(); go('plan'); }
  else go(b.dataset.go);
});

/* ---------- today ---------- */
let day = new Date().getDay() - 1; if (day < 0 || day > 4) day = 0;
function drawToday() {
  $('days').innerHTML = WEEK.map((d, i) => `<button data-d="${i}" aria-pressed="${i === day}">${d[0]}</button>`).join('');
  $('slots').innerHTML = [1, 2].map(n => {
    const g = WEEK[day][n], L = LESSONS[g], u = PLAN[g].units[L ? L.unit : 0];
    return `<div class="slot"><img class="cov" src="img/${COVER[g]}.webp" alt=""><div class="b"><h3>Grade ${g}: ${esc(L ? L.title : u[1])}</h3><p>${esc(L ? L.goal : u[2] + '.')}</p><div class="two"><div><b>Session ${2 * n - 1}</b>Learn and build</div><div><b>Session ${2 * n}</b>Code and test</div></div></div></div>`;
  }).join('');
}
$('days').onclick = e => { const b = e.target.closest('button'); if (b) { day = +b.dataset.d; drawToday(); drawDay(); } };
// The teacher's day around the four sessions
function drawDay() {
  const d = WEEK[day], c = 'Learn and build, then code and test';
  $('dyP').textContent = `${d[0]}: Grade ${d[1]} and Grade ${d[2]}.`;
  $('dy').innerHTML = [['Morning', 'Our teacher arrives', 'Lab ready, batteries and safety check done', '20 min', ''], ['Sessions 1 and 2', `Grade ${d[1]} class, two sessions`, c, '80 min', 'c'], ['Sessions 3 and 4', `Grade ${d[2]} class, two sessions`, c, '80 min', 'c'], ['Any session you give', 'Coaching time', 'Extra help, student inventions and competition teams', 'You choose', 'k'], ['After classes', 'Prepare for tomorrow', 'Care for the robots and plan the next classes', '45 min', ''], ['End of the day', 'Daily report', 'Classes held and what students learned', '15 min', '']].map(x => `<li class="${x[4]}"><time>${x[0]}</time><span><b>${x[1]}</b>${x[2]}</span><span>${x[3]}</span></li>`).join('');
}
let outG = 3;
function drawOut() {
  const L = LESSONS[outG]; $('tries').innerHTML = Object.keys(LESSONS).map(g => `<button data-g="${g}" aria-pressed="${+g === outG}">Grade ${g}</button>`).join('');
  $('ouT').textContent = L.title; $('ouG').textContent = L.goal;
  $('ouL').innerHTML = [0, 4].map(a => `<div><h3>${a ? 'Second session' : 'First session'}</h3>${L.out.slice(a, a + 4).map(x => `<div class="ro" style="flex:${x[0]}"><b>${esc(x[1])}</b><span>${x[0]} min</span></div>`).join('')}</div>`).join('');
}
$('tries').onclick = e => { const b = e.target.closest('button'); if (b) { outG = +b.dataset.g; drawOut(); } };

/* ---------- practice robot ---------- */
const DX = [1, 0, -1, 0], DY = [0, 1, 0, -1], C = 100;
let bot = { x: 0, y: 0, a: 0 }, blocks = [], running = 0;
const cell = (x, y) => (GAMES[S.grade].map[y] || '')[x] || '#';
const find = ch => { const m = GAMES[S.grade].map; for (let y = 0; y < m.length; y++) { const x = m[y].indexOf(ch); if (x >= 0) return [x, y]; } };
const wall = () => cell(bot.x + DX[bot.a & 3], bot.y + DY[bot.a & 3]) === '#';
const home = () => cell(bot.x, bot.y) === 'G';
function put() { $('bot').style.transform = `translate(${bot.x * C + 50}px,${bot.y * C + 50}px) rotate(${bot.a * 90}deg)`; }
function drawMap() {
  let s = '<rect width="600" height="500" fill="#c9ccd6"/>';
  for (let y = 0; y < 5; y++) for (let x = 0; x < 6; x++) {
    const X = x * C, Y = y * C, c = cell(x, y), k = (x * 7 + y * 5) % 4;
    s += `<rect x="${X + 3}" y="${Y + 3}" width="94" height="94" rx="12" fill="${(x + y) % 2 ? '#d9dbe3' : '#e2e4ea'}"/><circle cx="${X + 24 + k * 14}" cy="${Y + 74 - k * 12}" r="${5 + k * 2}" fill="#c6c9d4"/>`;
    if (c === '#') s += `<path d="M${X + 14} ${Y + 82}L${X + 24} ${Y + 40}L${X + 52} ${Y + 18}L${X + 80} ${Y + 42}L${X + 88} ${Y + 82}Z" fill="#6d7690"/><path d="M${X + 52} ${Y + 18}L${X + 80} ${Y + 42}L${X + 88} ${Y + 82}L${X + 58} ${Y + 82}Z" fill="#4d5674"/><path d="M${X + 24} ${Y + 40}L${X + 52} ${Y + 18}L${X + 46} ${Y + 48}Z" fill="#8e96ad"/>`;
    if (c === 'S') s += `<circle cx="${X + 50}" cy="${Y + 50}" r="40" fill="none" stroke="#0b1d51" stroke-width="4" stroke-dasharray="10 8"/>`;
    if (c === 'G') s += `<circle cx="${X + 50}" cy="${Y + 50}" r="44" fill="#ffc60a"/><path d="M${X + 20} ${Y + 68}a30 30 0 0 1 60 0z" fill="#fff" stroke="#0b1d51" stroke-width="4"/><rect x="${X + 42}" y="${Y + 50}" width="16" height="18" rx="3" fill="#0b1d51"/><path d="M${X + 50} ${Y + 38}V${Y + 14}L${X + 72} ${Y + 21}L${X + 50} ${Y + 28}" fill="#d9000d" stroke="#0b1d51" stroke-width="3"/>`;
  }
  s += `<g id="bot" style="transition:transform ${calm ? 0 : .32}s linear"><rect x="-32" y="-36" width="24" height="12" rx="5" fill="#101a3a"/><rect x="8" y="-36" width="24" height="12" rx="5" fill="#101a3a"/><rect x="-32" y="24" width="24" height="12" rx="5" fill="#101a3a"/><rect x="8" y="24" width="24" height="12" rx="5" fill="#101a3a"/><rect x="-36" y="-27" width="72" height="54" rx="14" fill="#d9000d"/><path d="M4 -27h18a14 14 0 0 1 14 14v26a14 14 0 0 1-14 14H4z" fill="#ff3b45"/><rect x="-24" y="-15" width="26" height="30" rx="6" fill="#fff"/><circle cx="24" cy="-12" r="8" fill="#fff"/><circle cx="24" cy="12" r="8" fill="#fff"/><circle cx="26" cy="-12" r="4" fill="#0b1d51"/><circle cx="26" cy="12" r="4" fill="#0b1d51"/></g>`;
  $('map').innerHTML = s; put();
}
const say = t => { $('msg').textContent = t; };
function toStart() { running++; const [x, y] = find('S'); bot = { x, y, a: GAMES[S.grade].dir }; put(); $('go').disabled = false; }
const NAMES = { F: 'Forward', L: 'Turn left', R: 'Turn right' };
function drawCtl() {
  const g = S.grade;
  $('ctl').innerHTML = g === 3 ? `<div style="display:grid;gap:12px"><div class="row">${Object.keys(NAMES).map(k => `<button class="y" data-b="${k}">${NAMES[k]}</button>`).join('')}</div><div class="prog" id="prog"></div><p class="sm">Tap a block in the list to remove it.</p></div>`
    : g === 6 ? `<div style="display:grid;gap:14px"><label for="r1">If a rock or edge is ahead<select id="r1"><option value="">Choose</option><option value="F">Forward</option><option value="L">Turn left</option><option value="R">Turn right</option></select></label><label for="r2">Else<select id="r2"><option value="">Choose</option><option value="F">Forward</option><option value="L">Turn left</option><option value="R">Turn right</option></select></label><p class="sm">Did the robot learn, or did you write the rule?</p></div>`
    : `<div style="display:grid;gap:8px"><label for="py">Python</label><textarea id="py" spellcheck="false" autocapitalize="off"></textarea><p class="sm">You can use forward(), left(), right(), for, while not at_goal(), if wall_ahead() and else.</p></div>`;
  if (g === 9) $('py').value = GAMES[9].code;
  if (g === 3) drawProg();
}
function drawProg() { $('prog').innerHTML = blocks.map((b, i) => `<button data-x="${i}" aria-label="Remove ${NAMES[b]}">${NAMES[b]}</button>`).join('') || '<span class="sm" style="align-self:center">Your steps appear here</span>'; }
$('ctl').onclick = e => { const b = e.target.closest('[data-b]'), x = e.target.closest('[data-x]'); if (b && blocks.length < 20) blocks.push(b.dataset.b); else if (x) blocks.splice(+x.dataset.x, 1); else return; toStart(); say(''); drawProg(); };

// A very small Python reader: only the commands named on the screen.
function parse(src) {
  const lines = src.replace(/\t/g, '    ').split('\n').map((t, i) => ({ n: i + 1, d: t.match(/^ */)[0].length, t: t.replace(/#.*/, '').trim() })).filter(l => l.t);
  let p = 0; const bad = (l, m) => { throw new Error(`Line ${l.n}: ${m}`); };
  const block = d => {
    const out = [];
    while (p < lines.length && lines[p].d >= d) {
      const l = lines[p]; if (l.d > d) bad(l, 'too many spaces at the start.'); p++;
      let m;
      const body = () => { if (p >= lines.length || lines[p].d <= d) bad(l, 'add an indented step below this line.'); return block(lines[p].d); };
      if (m = l.t.match(/^(forward|left|right)\(\s*(\d*)\s*\)$/)) { if (m[1] !== 'forward' && m[2]) bad(l, `write ${m[1]}() with empty brackets.`); out.push({ k: m[1][0].toUpperCase(), n: m[2] ? +m[2] : 1 }); }
      else if (m = l.t.match(/^for \w+ in range\(\s*(\d+)\s*\):$/)) out.push({ k: 'for', n: +m[1], b: body() });
      else if (/^while not at_goal\(\):$/.test(l.t)) out.push({ k: 'while', b: body() });
      else if (m = l.t.match(/^if (not )?wall_ahead\(\):$/)) { const o = { k: 'if', not: !!m[1], b: body(), e: [] }; if (p < lines.length && lines[p].d === d && lines[p].t === 'else:') { p++; const le = lines[p - 1]; if (p >= lines.length || lines[p].d <= d) bad(le, 'add an indented step below else.'); o.e = block(lines[p].d); } out.push(o); }
      else if (/^(for|while|if|else)/.test(l.t) && !l.t.endsWith(':')) bad(l, 'end this line with a colon.');
      else bad(l, 'the robot does not know this command.');
    }
    return out;
  };
  const r = block(lines.length ? lines[0].d : 0); if (p < lines.length) bad(lines[p], 'check the spaces at the start.'); if (!r.length) throw new Error('Write at least one command.'); return r;
}
function* walk(prog) {
  for (const s of prog) {
    if (home()) return;
    if (s.k === 'for') for (let i = 0; i < s.n; i++) { yield 0; yield* walk(s.b); }
    else if (s.k === 'while') while (!home()) { yield 0; yield* walk(s.b); }
    else if (s.k === 'if') { yield 0; yield* walk(wall() !== s.not ? s.b : s.e); }
    else for (let i = 0; i < s.n; i++) yield s.k;
  }
}
$('go').onclick = () => {
  let prog; const one = k => ({ k, n: 1 });
  if (S.grade === 3) { if (!blocks.length) return say('Add a block first.'); prog = blocks.map(one); }
  else if (S.grade === 6) { const a = $('r1').value, b = $('r2').value; if (!a || !b) return say('Choose both parts of the rule.'); prog = [{ k: 'while', b: [{ k: 'if', not: false, b: [one(a)], e: [one(b)] }] }]; }
  else { try { prog = parse($('py').value); } catch (e) { return say(e.message); } }
  toStart(); const me = running, it = walk(prog); let n = 0, idle = 0; $('go').disabled = true; say('Driving…');
  const next = () => {
    if (me !== running) return;
    let r = it.next(); while (!r.done && !r.value && idle++ < 500) r = it.next();
    const end = t => { $('go').disabled = false; say(t); };
    if (home()) { S.badges[S.grade] = 1; save(); window.botzCheer?.(); drawBadges(); return end('You made it! Badge won: ' + GAMES[S.grade].badge + '.'); }
    if (r.done) return end('The robot stopped before the base. Which step is missing?');
    if (++n > 80 || idle > 500) return end('The robot is going round and round. Change the rule.');
    if (r.value === 'F') { if (wall()) return end('Bump! The way is blocked. Fix that step.'); bot.x += DX[bot.a & 3]; bot.y += DY[bot.a & 3]; }
    else bot.a += r.value === 'R' ? 1 : -1;
    put(); setTimeout(next, calm ? 60 : 340);
  };
  setTimeout(next, 200);
};
$('rs').onclick = () => { blocks = []; toStart(); drawCtl(); say(''); };
$('hint').onclick = () => say({ 3: 'Start with Forward three times. Then turn left.', 6: 'Go forward when the way is free. At a rock, always turn to the same side.', 9: 'Count the stairs to the base. How many times must the loop run?' }[S.grade]);
function setGame() {
  const g = GAMES[S.grade]; blocks = []; $('gT').textContent = g.t; $('gH').textContent = g.how;
  $('gG').innerHTML = Object.keys(GAMES).map(k => `<button data-g="${k}" aria-pressed="${+k === S.grade}">Grade ${k}</button>`).join('');
  drawMap(); toStart(); drawCtl(); say('');
}
$('gG').onclick = e => { const b = e.target.closest('button'); if (b) { S.grade = +b.dataset.g; save(); setGame(); drawQuiz(); drawBadges(); } };

/* ---------- quiz, badges, certificate ---------- */
function drawQuiz() {
  const Q = LESSONS[S.grade].quiz, a = S.quiz[S.grade] || [], i = a.length, last = a[i - 1];
  const score = a.filter((x, n) => x === Q[n][2]).length;
  $('qS').textContent = `Grade ${S.grade}: ${LESSONS[S.grade].title}`;
  let h = '';
  if (i) { const q = Q[i - 1]; h += `<h3>${esc(q[0])}</h3>` + q[1].map((o, n) => `<button disabled class="${n === q[2] ? 'good' : n === last ? 'bad' : ''}">${esc(o)}</button>`).join('') + `<p><b>${last === q[2] ? 'Correct.' : 'Not yet.'}</b> ${esc(q[3])}</p>`; }
  if (i < Q.length) { h += (i ? '<div style="height:10px"></div>' : '') + `<h3>${i + 1} of ${Q.length}. ${esc(Q[i][0])}</h3>` + Q[i][1].map((o, n) => `<button data-a="${n}">${esc(o)}</button>`).join(''); }
  else h += `<h3>Your score: ${score} of ${Q.length}</h3><div class="row"><button data-again style="background:var(--navy);color:#fff;font-weight:700">Try again</button></div>`;
  $('quiz').innerHTML = h; drawBadges();
}
$('quiz').onclick = e => { const b = e.target.closest('[data-a]'); if (b) (S.quiz[S.grade] ||= []).push(+b.dataset.a); else if (e.target.closest('[data-again]')) S.quiz[S.grade] = []; else return; save(); drawQuiz(); };
const quizDone = g => (S.quiz[g] || []).length === LESSONS[g].quiz.length;
function drawBadges() {
  const all = Object.keys(GAMES).flatMap(g => [[GAMES[g].badge, S.badges[g], '#d9000d'], [`Grade ${g} quiz`, quizDone(g), '#0b1d51']]);
  $('bad').innerHTML = all.map(b => `<div class="${b[1] ? '' : 'off'}"><svg viewBox="0 0 100 100" style="display:block;margin:0 auto 4px" aria-hidden="true"><path d="M34 56L24 96l16-8 10 10 10-10 16 8-10-40z" fill="#ffc60a"/><circle cx="50" cy="42" r="36" fill="${b[2]}"/><circle cx="50" cy="42" r="28" fill="none" stroke="#fff" stroke-width="2.5"/><path d="M${b[1] ? '37 43l9 9 18-19' : '36 42h28v18H36zM41 42v-8a9 9 0 0118 0v8'}" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>${esc(b[0])}${b[1] ? '' : '<br><span class="sm" style="font-weight:500">Not won yet</span>'}</div>`).join('');
  const ok = S.badges[S.grade] && quizDone(S.grade);
  $('ceT').textContent = ok ? LESSONS[S.grade].title : 'Win the badge and finish the quiz';
  $('ceD').textContent = ok ? `Grade ${S.grade}, ${new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}. Sample certificate.` : 'Your sample certificate fills in here.';
}

/* ---------- invent ---------- */
const chips = (id, list, on) => { $(id).innerHTML = list.map(([k, t]) => `<button data-v="${k}" aria-pressed="${String(k) === String(on)}">${esc(t)}</button>`).join(''); };
function drawInvent() {
  const v = S.inv, H = HELP[v.h], s = SENSE[v.s], a = ACT[v.a];
  chips('iH', HELP.map((h, i) => [i, h[0]]), v.h); chips('iS', Object.keys(SENSE).map(k => [k, SENSE[k][0]]), v.s); chips('iA', Object.keys(ACT).map(k => [k, ACT[k][0]]), v.a);
  $('iP').innerHTML = `<p class="big1">When ${esc(s[1])}, my robot ${esc(a[1])}, to ${esc(H[1])}.</p>` + `<div class="ph" style="grid-template-columns:minmax(0,1fr)"><div><b>Parts: a ${esc(s[2])} and a ${esc(a[3])}</b><br><span class="sm">Your Botz teacher helps you build it in the lab.</span></div></div>` + `<pre>forever:\n  if ${esc(s[1])}:\n    robot ${esc(a[1])}\n  else:\n    robot ${esc(a[2])}</pre>`;
  $('iL').innerHTML = S.mine.map((m, i) => `<div><span><b>${esc(m.n)}</b><br>${esc(m.t)}</span><button class="l" data-del="${i}" aria-label="Delete ${esc(m.n)}">Delete</button></div>`).join('') || '<p>Nothing saved yet. Design a robot above, give it a name and save it.</p>';
}
const pick = (id, f) => { $(id).onclick = e => { const b = e.target.closest('button'); if (!b) return; f(b.dataset.v); $('iM').textContent = ''; save(); drawInvent(); $(id).querySelector('[aria-pressed=true]').focus(); }; };
pick('iH', v => { S.inv.h = +v; S.inv.s = HELP[v][2]; S.inv.a = HELP[v][3]; });
pick('iS', v => { S.inv.s = v; }); pick('iA', v => { S.inv.a = v; }); 
$('iR').onclick = () => { const r = a => a[Math.floor(Math.random() * a.length)], old = JSON.stringify(S.inv); let n = 0; do { S.inv = { ...S.inv, h: Math.floor(Math.random() * HELP.length), s: r(Object.keys(SENSE)), a: r(Object.keys(ACT)) }; } while (JSON.stringify(S.inv) === old && ++n < 200); $('iM').textContent = ''; save(); drawInvent(); };
$('iK').onclick = () => { const n = $('iN').value.trim(); if (!n) { $('iM').textContent = 'Give your invention a name first.'; $('iN').focus(); return; } const v = S.inv; S.mine.unshift({ n, t: `When ${SENSE[v.s][1]}, my robot ${ACT[v.a][1]}, to ${HELP[v.h][1]}.` }); S.mine = S.mine.slice(0, 30); $('iN').value = ''; $('iM').textContent = 'Saved below in My inventions.'; save(); drawInvent(); };
$('iL').onclick = e => { const b = e.target.closest('[data-del]'); if (b) { S.mine.splice(+b.dataset.del, 1); save(); drawInvent(); } };

/* ---------- year plan ---------- */
const num = (v, a, b, d) => { v = Math.round(+v); return v >= a && v <= b ? v : d; };
const visits = g => WEEK.filter(d => d[1] === g || d[2] === g).length;
const hours = g => visits(g) * 2 * S.mins * S.weeks / 60;
function drawHours() {
  drawYear();
  const max = Math.max(110, hours(6)), want = g => g < 6 ? 50 : 100;
  $('hrs').innerHTML = [3, 4, 5, 6, 7, 8, 9].map(g => `<div><span>Grade ${g}</span><i><b class="${visits(g) > 1 ? 'n' : ''}" style="width:${hours(g) / max * 100}%">${Math.round(hours(g))} hours</b></i></div>`).join('');
  const ok = [3, 4, 5, 6, 7, 8].every(g => hours(g) >= want(g) - .5);
  const cb = S.board === 'cbse'; $('hC').hidden = !cb;
  $('hN').textContent = !cb ? `This timetable gives ${Math.round(hours(3))} hours a year to Grades 3, 4, 5 and 9, and ${Math.round(hours(6))} hours to Grades 6, 7 and 8.` + (S.board === 'icse' ? ' ICSE does not publish hours for Grades 3 to 8, so the school can choose.' : ' Set the weeks and minutes your school can give.') : ok ? 'This timetable reaches the hours CBSE suggests for Classes 3 to 8.' : `This gives ${Math.round(hours(3))} hours for Grades 3–5 and ${Math.round(hours(6))} for Grades 6–8. Add weeks or minutes to reach 50 and 100.`;
}
const field = (id, key, a, b, draw) => { $(id).value = S[key]; $(id).oninput = e => { S[key] = num(e.target.value, a, b, S[key]); save(); draw(); }; $(id).onchange = e => { e.target.value = S[key]; }; };
const seg = g => g < 6 ? 0 : g < 9 ? 1 : 2;
function drawBoard() {
  $('opB').textContent = BOARDS[S.board].n;
  const B = BOARDS[S.board], st = B.state, btn = (k, n, on) => `<button data-v="${k}" aria-pressed="${on}">${n}</button>`;
  for (const p of ['bd', 'hb']) {
    $(p + 'P').innerHTML = btn('cbse', 'CBSE', S.board === 'cbse') + btn('icse', 'ICSE', S.board === 'icse') + btn('ka', 'State board', !!st);
    $(p + 'S').hidden = !st; $(p + 'S').innerHTML = Object.keys(BOARDS).filter(k => BOARDS[k].state).map(k => btn(k, BOARDS[k].n, k === S.board)).join('');
    $(p + 'I').innerHTML = B.st.map((x, i) => `<div><span>${['Grades 3 to 5', 'Grades 6 to 8', 'Grade 9'][i]}</span><b>${esc(x[0])}</b>${esc(x[1])}</div>`).join(''); $(p + 'N').textContent = B.note;
  }
}
['bdP', 'bdS', 'hbP', 'hbS'].forEach(id => { $(id).onclick = e => { const b = e.target.closest('button'); if (!b) return; if (!(id[2] === 'P' && b.dataset.v === 'ka' && BOARDS[S.board].state)) S.board = b.dataset.v; save(); drawBoard(); drawHours(); drawUnits(); $(id).querySelector('[aria-pressed=true]').focus({ preventScroll: true }); }; });

// Classes, sessions and hours in one year, for one class in each grade
function drawYear() {
  const G = [3, 4, 5, 6, 7, 8, 9], ses = g => visits(g) * 2 * S.weeks, tot = f => G.reduce((a, g) => a + f(g), 0), h = g => Math.round(hours(g));
  const T = `<thead><tr><th>Grade</th><th>Classes a week</th><th>Classes a year</th><th>Sessions a year</th><th>Hours a year</th></tr></thead><tbody>${G.map(g => `<tr><td>${g}</td><td>${visits(g)}</td><td>${visits(g) * S.weeks}</td><td>${ses(g)}</td><td>${h(g)}</td></tr>`).join('')}</tbody><tfoot><tr><td>All</td><td>${tot(visits)}</td><td>${tot(visits) * S.weeks}</td><td>${tot(ses)}</td><td>${Math.round(tot(hours))}</td></tr></tfoot>`;
  $('opC').textContent = tot(visits) * S.weeks + ' classes'; $('ytH').innerHTML = T; $('ytP').innerHTML = T;
  $('b4').innerHTML = [[S.mins, 'minutes in one session'], [4, 'sessions every school day'], [tot(ses), 'sessions in a year'], [Math.round(tot(hours)), 'hours of teaching in a year']].map(x => `<div><b>${x[0]}</b>${x[1]}</div>`).join('');
}
function drawUnits() {
  const g = S.plan, P = PLAN[g]; $('pT').textContent = `Grade ${g}: ${P.skill}`;
  $('pG').innerHTML = Object.keys(PLAN).map(k => `<button data-g="${k}" aria-pressed="${+k === g}">Grade ${k}</button>`).join('');
  $('units').innerHTML = P.units.map((u, i) => `<article><time>Weeks ${u[0]}</time><div><h3>${esc(u[1])}</h3><p>${esc(u[2])}</p></div><p class="sm">${S.board === 'cbse' ? (g < 9 ? 'CBSE link: ' : '') + esc(u[3]) : esc((g < 9 ? u[3] : NINE[i]) + '. ' + BOARDS[S.board].n + ': ' + BOARDS[S.board].fit[seg(g)])}</p></article>`).join('');
}
$('pG').onclick = e => { const b = e.target.closest('button'); if (b) { S.plan = +b.dataset.g; save(); drawUnits(); } };

/* ---------- school (sample data) ---------- */
const due = g => WEEKS_DONE * visits(+g), full = g => 38 * visits(+g);
const sum = o => Object.values(o).reduce((a, b) => a + b, 0), gs = Object.keys(SCHOOL);
const totalDue = gs.reduce((a, g) => a + due(g), 0), onPlan = Math.round(sum(SCHOOL) / totalDue * 100), teachH = Math.round(sum(SCHOOL) * 80 / 60);
const okKits = STOCK.reduce((a, s) => a + s[2], 0), allKits = STOCK.reduce((a, s) => a + s[1], 0);
function drawSchool() {
  $('sT').textContent = `${onPlan}% of classes due so far are done`;
  $('big').innerHTML = [[teachH, 'hours taught'], [sum(SCHOOL), 'double classes held'], [`${okKits}/${allKits}`, 'robot sets ready'], [INVENTIONS, 'student inventions']].map(x => `<div><b>${x[0]}</b>${x[1]}</div>`).join('');
  $('bars').innerHTML = gs.map(g => `<div class="bar"><span>Grade ${g}</span><i><b style="width:${SCHOOL[g] / full(g) * 100}%"></b><u style="left:${due(g) / full(g) * 100}%"></u></i><span>${SCHOOL[g]} of ${due(g)}</span></div>`).join('');
  $('skl').innerHTML = SKILLS.map(s => `<div class="bar"><span>${s[0]}</span><i><b style="width:${s[1]}%"></b></i><span>${s[1]}%</span></div>`).join('');
  $('wrk').innerHTML = STUDENT_WORK.map(w => `<li><b>${esc(w[1])}</b>${esc(w[2])}<br><span class="sm">${esc(w[0])}</span></li>`).join('');
  $('stk').innerHTML = STOCK.map(s => `<div><b>${esc(s[0])}</b><span>${s[2]} of ${s[1]} ready</span><span class="sm">${esc(s[3])}</span></div>`).join('');
}
const copy = async (t, out) => { try { await navigator.clipboard.writeText(t); out.textContent = 'Copied. Now paste it where you like.'; } catch (e) { out.textContent = 'Copy did not work on this device.'; } };
$('rep').onclick = () => copy(`Botz World robotics report (sample data)\n${S.school ? S.school + '\n' : ''}Week ${WEEKS_DONE} of 38\n${onPlan}% of classes due so far are done: ${sum(SCHOOL)} double classes, ${teachH} hours.\n${gs.map(g => `Grade ${g}: ${SCHOOL[g]} of ${due(g)} classes`).join('\n')}\nRobots ready: ${okKits} of ${allKits}\nStudent inventions this term: ${INVENTIONS}`, $('repM'));

/* ---------- the school's own name (stays on this device) ---------- */
function drawName() {
  const n = String(S.school || '').trim().slice(0, 60); S.school = n;
  $('hi').hidden = !n; $('hi').textContent = n ? `Welcome, ${n}` : '';
  document.querySelectorAll('.scs').forEach(x => { x.hidden = !n; x.textContent = n; });
  $('scN').value = n; $('scX').hidden = !n;
}
$('scF').onsubmit = e => { e.preventDefault(); S.school = $('scN').value; $('scN').blur(); save(); drawName(); scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); if (S.school) window.botzCheer?.(); };
$('scX').onclick = () => { S.school = ''; save(); drawName(); $('scN').focus(); };

/* ---------- book a free demo ----------
   DEMO_PHONE: Botz World's WhatsApp number with country code, digits only (for example 919800000000).
   While it is empty, WhatsApp asks the school to choose the contact who shared this app. */
const DEMO_PHONE = '919538632597';
const DM = { s: 'dmS', a: 'dmA', n: 'dmN', b: 'dmB', p: 'dmP', r: 'dmR1', o: 'dmO1', t: 'dmT', d: 'dmD', h: 'dmH' };
const other = () => { const y = $('dmR1').value === 'Other'; $('dmOL').hidden = !y; $('dmO1').required = y; };
function drawDemo() {
  const d = S.demo && typeof S.demo === 'object' ? S.demo : {};
  for (const k in DM) if (d[k] != null) $(DM[k]).value = String(d[k]);
  other();
  if (!$('dmS').value && S.school) $('dmS').value = S.school;
  const n = new Date(); $('dmD').min = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`;
  if ($('dmD').value && $('dmD').value < $('dmD').min) $('dmD').value = '';
}
const demoStep = done => { $('dmF').hidden = done; $('dmR').hidden = !done; $('dmO').textContent = ''; };
$('dmF').oninput = () => { other(); S.demo = {}; for (const k in DM) S.demo[k] = $(DM[k]).value; save(); };
$('dmF').onsubmit = e => {
  e.preventDefault(); const v = k => $(DM[k]).value.trim().replace(/[ \t]+/g, ' ');
  if (!v('s') || !v('a') || !v('p') || !v('r') || (v('r') === 'Other' && !v('o')) || v('t').replace(/\D/g, '').length < 10) { $(!v('s') ? 'dmS' : !v('a') ? 'dmA' : !v('p') ? 'dmP' : !v('r') ? 'dmR1' : v('r') === 'Other' && !v('o') ? 'dmO1' : 'dmT').focus(); return; }
  const day = v('d') ? new Date(v('d') + 'T12:00').toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : 'Any day';
  const m = `Free demo class request for Botz World\n\nSchool: ${v('s')}\nAddress: ${v('a')}\nStudents: ${v('n')}\nBoard: ${v('b')}\nContact person: ${v('p')}\nPosition: ${v('r') === 'Other' ? v('o') : v('r')}\nPhone: ${v('t')}\nBest day: ${day}\nBest time: ${v('h')}`;
  $('dmM').textContent = m; $('dmW').href = `https://wa.me/${DEMO_PHONE}?text=${encodeURIComponent(m)}`;
  $('dmI').textContent = DEMO_PHONE ? 'Touch the green button. WhatsApp opens a chat with Botz World (95386 32597) with these details ready. Then press send.' : 'Touch the green button. In WhatsApp, choose the Botz World person who shared this app with you, then press send.';
  demoStep(true); scrollTo(0, 0); $('dmR').focus({ preventScroll: true });
};
$('dmC').onclick = () => copy($('dmM').textContent, $('dmO'));
$('dmE').onclick = () => { demoStep(false); $('dmS').focus(); };
$('dmX').onclick = () => { S.demo = null; save(); $('dmF').reset(); drawDemo(); demoStep(false); $('dmS').focus(); };

/* ---------- how many teachers ---------- */
function drawTeam() {
  const n = S.size, t = Math.max(1, Math.ceil(n / 400)), c = Math.ceil(n / 40);
  $('tmN').textContent = t; $('opT').textContent = t === 1 ? '1 teacher' : t + ' teachers'; $('tmT').textContent = t === 1 ? 'Botz teacher in your school' : 'Botz teachers in your school';
  $('tmC').textContent = `${n} students make about ${c} classes of 40. Each class gets one double session a week. One teacher can take ten such classes: four sessions a day, five days a week.`;
}

/* ---------- start ---------- */
function boot(d) {
  try { load(JSON.parse(localStorage.getItem('botz-demo') || 'null')); } catch (e) {}
  load(d); if (!GAMES[S.grade]) S.grade = 3; if (!PLAN[S.plan]) S.plan = 3; if (!BOARDS[S.board]) S.board = 'cbse'; 
  field('wk', 'weeks', 20, 44, drawHours); field('mn', 'mins', 30, 60, drawHours);
  field('tmS', 'size', 40, 6000, drawTeam);
  if (!Array.isArray(S.mine)) S.mine = []; if (!S.inv || !HELP[S.inv.h] || !SENSE[S.inv.s] || !ACT[S.inv.a]) S.inv = { h: 0, s: 'soil', a: 'light', g: 6 };
  drawToday(); setGame(); drawQuiz(); drawBoard(); drawHours(); drawUnits(); drawSchool(); drawTeam(); drawName(); mini(); drawOut(); drawDay(); drawInvent(); show();
}
addEventListener('hashchange', show);
const hot = window.claude?.hot; hot?.snapshot?.(() => S);
hot?.ready ? hot.ready(boot) : boot(hot?.data ?? {});
}
