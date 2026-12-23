// Build your own robot: a real 3D robot made from parts the child chooses. Loaded only when the page is opened.
import * as T from './lib/three.module.min.js';
import { RoomEnvironment } from './lib/room.js';

const $ = id => document.getElementById(id), B = window.botz, S = B.S, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const V = (x, y, z) => new T.Vector3(x, y, z), P = Math.PI;

/* ---------- what a child can choose: [name, what this part does] ---------- */
const ACC = [['Red', '#d9000d'], ['Yellow', '#ffae00'], ['Blue', '#0f62d6'], ['Green', '#12984a'], ['Purple', '#7a3ce0'], ['Orange', '#ff6a13']];
const BOD = [['White', '#f6f7fb'], ['Sky', '#9fd4ff'], ['Pink', '#ffb3cf'], ['Mint', '#a9ecc7'], ['Gold', '#f1c453'], ['Night', '#33417a']];
const PARTS = {
  c: ['Colour', ACC], b: ['Body', BOD],
  f: ['Face', [['Smile'], ['Big eyes'], ['Wink'], ['Stars'], ['Hearts']]],
  t: ['Head', [['Antenna', 'hears messages'], ['Two antennas', 'hears from far away'], ['Propeller', 'feels the wind'], ['Lamp', 'sees in the dark'], ['Study cap', 'loves to learn']]],
  a: ['Arms', [['Hands', 'waves and helps'], ['Grippers', 'picks things up'], ['Magnets', 'lifts metal things'], ['Brushes', 'paints pictures']]],
  l: ['Legs', [['Feet', 'walks'], ['Wheels', 'drives fast'], ['Tracks', 'climbs over stones'], ['Rocket', 'flies'], ['Spring', 'jumps high']]],
  h: ['Chest', [['Button', 'starts with one touch'], ['Heart', 'cares for people'], ['Star', 'never gives up'], ['Solar panel', 'takes power from the sun'], ['Screen', 'shows numbers']]]
};
const KEYS = Object.keys(PARTS), clean = o => { const r = { n: String(o?.n || '').slice(0, 20) }; KEYS.forEach(k => { const v = Math.trunc(+o?.[k]); r[k] = v >= 0 && v < PARTS[k][1].length ? v : 0; }); return r; };
let me = clean(S.bot), tab = 'c';
const word = k => PARTS[k][1][me[k]][1], nameOf = () => me.n.trim() || 'My robot';
const story = () => `${nameOf()} ${word('l')}, ${word('a')} and ${word('t')}. It ${word('h')}.`;

/* ---------- 3D ---------- */
let R; try { R = new T.WebGLRenderer({ canvas: $('rbC'), antialias: true, alpha: true, preserveDrawingBuffer: false }); } catch (e) { R = null; }
if (!R) { $('rbNo').hidden = false; $('rbUi').hidden = true; throw new Error('no 3D on this device'); }
R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = .93;
const scene = new T.Scene(), pm = new T.PMREMGenerator(R); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .72;
const key = new T.DirectionalLight('#fff6e8', 1.9); key.position.set(-4, 7, 7); scene.add(key); const rim = new T.DirectionalLight('#9db8ff', 1.3); rim.position.set(5, 4, -5); scene.add(rim);
const cam = new T.PerspectiveCamera(27, 1, .1, 60);
const mat = (c, o = {}) => new T.MeshPhysicalMaterial({ color: c, roughness: .28, clearcoat: .7, clearcoatRoughness: .2, ...o });
const mW = mat('#fff'), mA = mat('#fff', { roughness: .22 }), mD = mat('#1b2550', { roughness: .4, clearcoat: .2 }), mG = mat('#04060f', { roughness: .08, clearcoat: 1 }), mE = new T.MeshBasicMaterial({ color: '#8fe3ff', toneMapped: false }), mY = mat('#ffc60a', { emissive: '#ff9d00', emissiveIntensity: .45 }), mS = mat('#c9d2e6', { metalness: .85, roughness: .25 }), mK = mat('#12151f', { roughness: .75, clearcoat: 0 }), mFire = new T.MeshBasicMaterial({ color: '#ffb01f', toneMapped: false }), mGlow = mat('#ffe27a', { emissive: '#ffcf33', emissiveIntensity: 1.2 });
const mesh = (g, m, p, x, y, z) => { const o = new T.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); p.add(o); return o; };
const unit = new T.SphereGeometry(1, 48, 32), ball = (p, m, x, y, z, a, b = a, c = a) => { const o = mesh(unit, m, p, x, y, z); o.scale.set(a, b, c); return o; };
const cyl = (p, m, x, y, z, r, h, r2 = r) => mesh(new T.CylinderGeometry(r2, r, h, 40), m, p, x, y, z);
const tube = (p, m, pts, r, n = 28) => { const c = new T.CatmullRomCurve3(pts), o = mesh(new T.TubeGeometry(c, n, r, 14), m, p); for (const e of [pts[0], pts[pts.length - 1]]) ball(p, m, e.x, e.y, e.z, r); return o; };
const pad = (p, m, w, h, d, x, y, z, r = .06) => { const s = new T.Shape(), a = w / 2 - r, b = h / 2 - r; s.absarc(a, b, r, 0, P / 2); s.absarc(-a, b, r, P / 2, P); s.absarc(-a, -b, r, P, P * 1.5); s.absarc(a, -b, r, P * 1.5, P * 2); const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: .015, bevelThickness: .015, bevelSegments: 3, curveSegments: 10 }); g.translate(0, 0, -d / 2); return mesh(g, m, p, x, y, z); };
const cut = (p, m, kind, size, d) => {
  const s = new T.Shape(), N = 60;
  for (let i = 0; i <= N; i++) { const a = i / N * 2 * P; let x, y; if (kind === 'heart') { x = 16 * Math.sin(a) ** 3 / 17; y = (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a) + 2) / 17; } else break; i ? s.lineTo(x * size, y * size) : s.moveTo(x * size, y * size); }
  if (kind === 'star') for (let i = 0; i <= 10; i++) { const a = i / 10 * 2 * P + P / 2, r = (i % 2 ? .48 : 1) * size; i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
  const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: size * .08, bevelThickness: size * .08, bevelSegments: 3, curveSegments: 6 }); g.translate(0, 0, -d / 2); return mesh(g, m, p);
};
const on = (x, y) => .2 + .72 * Math.sqrt(Math.max(.01, 1 - (x / .8) ** 2 - ((y + .02) / .6) ** 2)) + .012;   // a point on the face glass

const bot = new T.Group(), torso = new T.Group(), head = new T.Group(), base = new T.Group(), chest = new T.Group(), top = new T.Group(), arms = [new T.Group(), new T.Group()], hands = [new T.Group(), new T.Group()], eyes = [new T.Group(), new T.Group()];
scene.add(bot); bot.add(torso, base); torso.add(head, chest, ...arms); head.position.y = 2.02; head.add(top, ...eyes);
{
  const fine = new T.SphereGeometry(1, 160, 110); for (const [m, y, z, a, b, c] of [[mW, 0, 0, .98, .8, .86], [mG, -.02, .2, .8, .6, .72]]) mesh(fine, m, head, 0, y, z).scale.set(a, b, c);
  for (const x of [-1, 1]) { const a = cyl(head, mA, x * .97, 0, 0, .27, .2), b = cyl(head, mW, x * 1.07, 0, 0, .15, .13); a.rotation.z = b.rotation.z = P / 2; }
  tube(head, mE, [[-.13, -.2], [-.07, -.27], [0, -.29], [.07, -.27], [.13, -.2]].map(p => V(p[0], p[1], on(...p))), .026);
  ball(torso, mW, 0, .82, 0, .66, .68, .56); cyl(torso, mD, 0, 1.36, 0, .24, .16);
  arms.forEach((g, i) => { const s = i ? 1 : -1; g.position.set(s * .56, 1.08, 0); ball(g, mA, 0, 0, 0, .17); tube(g, mD, [V(0, 0, 0), V(s * .3, -.23, .1), V(s * .36, -.53, .3)], .115); hands[i].position.set(s * .36, -.53, .3); g.add(hands[i]); });
}
const sh = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 6, 64, 64, 62); g.addColorStop(0, '#000a'); g.addColorStop(.5, '#0004'); g.addColorStop(1, '#0000'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); const o = new T.Mesh(new T.PlaneGeometry(3.4, 2.6), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false })); o.rotation.x = -P / 2; o.position.y = .005; scene.add(o); return o; })();
let spin = null, flame = null, coil = null, rolls = [], lift = 0;
const empty = g => { g.traverse(o => { if (o.isMesh && o.geometry !== unit) o.geometry.dispose(); }); g.clear(); };

function face(k) {
  eyes.forEach((g, i) => {
    empty(g); const x = i ? .31 : -.31, kind = k === 2 ? (i ? 0 : 1) : k; g.position.set(x, .08, on(x, .08));
    const q = (dx, dy) => V(dx, dy, on(x + dx, .08 + dy) - g.position.z);
    if (kind === 0) tube(g, mE, [q(-.13, -.06), q(-.07, .05), q(0, .085), q(.07, .05), q(.13, -.06)], .036);
    else if (kind === 1) { ball(g, mE, 0, 0, 0, .105, .15, .03); }
    else { const m = cut(g, mE, kind === 3 ? 'star' : 'heart', .15, .02); m.rotation.y = x * 1.15; m.rotation.x = -.1; }
  });
}
function hat(k) {
  empty(top); spin = null;
  if (k === 0) { cyl(top, mD, 0, .88, 0, .05, .34); ball(top, mA, 0, 1.12, 0, .15); }
  if (k === 1) for (const s of [-1, 1]) { tube(top, mD, [V(s * .3, .72, 0), V(s * .42, .95, 0), V(s * .62, 1.12, 0)], .045); ball(top, mA, s * .65, 1.16, 0, .13); }
  if (k === 2) { cyl(top, mD, 0, .9, 0, .05, .34); spin = new T.Group(); spin.position.y = 1.08; top.add(spin); for (let i = 0; i < 3; i++) { const h = new T.Group(); h.rotation.y = i * 2 * P / 3; const b = ball(h, mA, .4, 0, 0, .4, .035, .13); b.rotation.x = .35; spin.add(h); } ball(spin, mY, 0, .02, 0, .1); }
  if (k === 3) { cyl(top, mD, 0, .8, 0, .2, .12, .17); cyl(top, mS, 0, .88, 0, .15, .06); ball(top, mGlow, 0, 1.08, 0, .2, .23, .2); }
  if (k === 4) { cyl(top, mD, 0, .74, 0, .52, .22, .5); const b = pad(top, mD, 1.25, 1.25, .05, 0, .89, 0, .05); b.rotation.set(-P / 2, 0, P / 4); ball(top, mA, 0, .94, 0, .06); tube(top, mA, [V(0, .94, 0), V(.35, .94, .35), V(.44, .9, .44), V(.46, .62, .46)], .022); ball(top, mA, .46, .56, .46, .05, .1, .05); }
}
function arm(k) {
  hands.forEach((g, i) => {
    empty(g); const s = i ? 1 : -1; g.rotation.set(-.5, 0, s * .12);
    if (k === 0) { ball(g, mW, 0, 0, 0, .19); return; }
    cyl(g, mA, 0, 0, 0, .14, .12);
    if (k === 1) for (const t of [-1, 1]) tube(g, mS, [V(t * .05, -.05, 0), V(t * .2, -.16, 0), V(t * .18, -.34, 0), V(t * .06, -.44, 0)], .05);
    if (k === 2) { const m = mesh(new T.TorusGeometry(.17, .07, 16, 30, P), mA, g, 0, -.24, 0); m.scale.y = 1; for (const t of [-1, 1]) { cyl(g, mA, t * .17, -.29, 0, .07, .1); cyl(g, mS, t * .17, -.39, 0, .07, .1); } }
    if (k === 3) { cyl(g, mat('#c98a45'), 0, -.2, 0, .045, .32); cyl(g, mS, 0, -.38, 0, .07, .1); const b = ball(g, i ? mY : mA, 0, -.5, 0, .085, .15, .06); b.name = 'tip'; }
  });
}
function legs(k) {
  empty(base); rolls = []; flame = coil = null; lift = [0, .3, .3, .75, .62][k]; torso.position.y = lift;
  if (k === 0) for (const x of [-.3, .3]) { cyl(base, mD, x, .24, 0, .15, .3); ball(base, mA, x, .1, .1, .24, .15, .34); }
  if (k === 1) { pad(base, mD, .84, .2, .5, 0, .42, 0); for (const x of [-.56, .56]) { const w = new T.Group(); w.position.set(x, .4, 0); base.add(w); const t = cyl(w, mK, 0, 0, 0, .4, .2), h = cyl(w, mA, 0, 0, 0, .24, .24), c = cyl(w, mW, 0, 0, 0, .09, .28); t.rotation.z = h.rotation.z = c.rotation.z = P / 2; for (let i = 0; i < 5; i++) ball(w, mW, Math.sign(x) * .12, Math.cos(i * P / 2.5) * .165, Math.sin(i * P / 2.5) * .165, .03); rolls.push(w); } }
  if (k === 2) { pad(base, mD, .7, .2, .6, 0, .42, 0); for (const x of [-.5, .5]) { const g = pad(base, mK, 1.24, .5, .22, x, .27, 0, .245); g.rotation.y = P / 2; for (const z of [-.36, 0, .36]) { const w = new T.Group(); w.position.set(x, .27, z); base.add(w); for (const [m, r, h] of [[mA, .16, .28], [mW, .06, .32]]) cyl(w, m, 0, 0, 0, r, h).rotation.z = P / 2; ball(w, mW, Math.sign(x) * .145, .1, 0, .025); rolls.push(w); } } }
  if (k === 3) { cyl(base, mA, 0, .86, 0, .42, .22, .5); cyl(base, mS, 0, .68, 0, .34, .16, .28); flame = new T.Group(); flame.position.y = .6; base.add(flame); const a = mesh(new T.ConeGeometry(.26, .55, 32), mFire, flame, 0, -.27, 0); a.rotation.x = P; const b = mesh(new T.ConeGeometry(.14, .34, 32), mE, flame, 0, -.17, 0); b.rotation.x = P; for (const x of [-1, 1]) { const f = ball(base, mA, x * .52, .72, 0, .1, .26, .2); f.rotation.z = x * .45; } }
  if (k === 4) { cyl(base, mD, 0, .78, 0, .3, .1); coil = new T.Group(); base.add(coil); const pts = []; for (let i = 0; i <= 90; i++) { const a = i / 90 * 4 * 2 * P; pts.push(V(Math.cos(a) * .24, .14 + i / 90 * .6, Math.sin(a) * .24)); } tube(coil, mS, pts, .045, 220); cyl(base, mA, 0, .06, 0, .46, .12, .4); }
}
function badge(k) {
  empty(chest); chest.position.set(0, .95, .53); chest.rotation.x = -.14;
  if (k === 0) { mesh(new T.TorusGeometry(.2, .035, 16, 60), mY, chest, 0, 0, 0); ball(chest, mA, 0, 0, -.03, .13, .13, .08); }
  if (k === 1) cut(chest, mA, 'heart', .2, .06).position.z = .02;
  if (k === 2) cut(chest, mA, 'star', .25, .06).position.z = .02;
  if (k === 3) { pad(chest, mS, .56, .4, .05, 0, -.02, 0, .04); for (let i = 0; i < 6; i++) pad(chest, mat('#133a9c', { roughness: .15 }), .15, .15, .03, (i % 3 - 1) * .172, i < 3 ? .066 : -.106, .035, .012); }
  if (k === 4) { pad(chest, mD, .54, .4, .06, 0, -.02, 0, .06); [.1, .2, .15, .26].forEach((h, i) => pad(chest, i % 2 ? mY : mE, .07, h, .02, (i - 1.5) * .11, -.15 + h / 2, .045, .01)); }
}
const dress = () => { mA.color.set(ACC[me.c][1]); mW.color.set(BOD[me.b][1]); face(me.f); hat(me.t); arm(me.a); legs(me.l); badge(me.h); };

/* ---------- moving ---------- */
let yaw = -.35, vel = 0, drag = null, act = '', t0 = 0, blinkAt = 2, live = false, prev = 0;
const LONG = { hi: 2.4, dance: 4, go: 3.2 };
function pose(t) {
  const u = act ? t - t0 : 0; if (act && u > LONG[act]) act = ''; const k = act ? Math.min(1, u * 5, (LONG[act] - u) * 5) : 0, s = Math.sin;
  let x = 0, y = (calm ? 0 : .02 * s(t * 2)), rz = 0, ry = yaw, aL = -.05, aR = .05, hx = 0, hz = .03 * s(t * 1.3), sq = 1;
  if (me.l === 3) y += .1 + (calm ? 0 : .06 * s(t * 2.4));
  if (act === 'hi') { aR = 1.55 + .28 * s(u * 13); hz = .13 * k; }
  if (act === 'dance') { aL = -(.8 + .7 * s(u * 9)); aR = .8 + .7 * s(u * 9 + P); rz = .11 * s(u * 9); hz = -.17 * s(u * 9); y += .13 * Math.abs(s(u * 9)); if (u > 2.4) ry += k * s(Math.min(1, (u - 2.4) / 1.2) * P / 2) * 2 * P; }
  if (act === 'go') { const w = u / LONG.go * 2 * P; if (me.l === 3) { x = .4 * s(w); y += .42 * (1 - Math.cos(w)) / 2; rz = -.22 * Math.cos(w) * k; aL = -1.1; aR = 1.1; } else if (me.l === 4) { const j = Math.abs(s(u * 4.9)); y += .55 * j; sq = 1 + .32 * (j - .5); aL = -1.2 * j; aR = 1.2 * j; } else { x = .5 * s(w); ry += Math.cos(w) * .7 * k; y += me.l === 0 ? .11 * Math.abs(s(u * 10)) : me.l === 2 ? .025 * Math.abs(s(u * 24)) : 0; rz = me.l === 0 ? .06 * s(u * 10) : 0; } }
  const mixv = (a, b) => a + (b - a) * k;
  bot.position.set(mixv(0, x), y, 0); bot.rotation.set(0, ry, mixv(0, rz)); head.rotation.set(hx, .14 * s(t * .7) * (act ? 0 : 1), hz); arms[0].rotation.z = act ? mixv(-.05, aL) : -.05 - .04 * s(t * 2); arms[1].rotation.z = act ? mixv(.05, aR) : .05 + .04 * s(t * 2);
  if (coil) { coil.scale.y = act === 'go' ? sq : 1; torso.position.y = lift + (coil.scale.y - 1) * .6; } if (spin) spin.rotation.y = t * (act ? 22 : 7); if (flame) flame.scale.set(1, (act === 'go' ? 1.5 : 1) + .16 * s(t * 31), 1);
  rolls.forEach(w => { w.rotation.x = act === 'go' ? s(u / LONG.go * 2 * P) * 9 : 0; });
  if (t > blinkAt) { const b = t - blinkAt; eyes.forEach(e => { e.scale.y = b < .13 ? .12 : 1; }); if (b > .13) blinkAt = t + 1.8 + Math.random() * 3; }
  const h = Math.max(.35, 1 - y * .45); sh.position.x = bot.position.x; sh.scale.setScalar(h); sh.material.opacity = h;
}
let eye = null;   // camera eases to fit short and tall robots
const fit = (w, h, room = .62) => { const tall = 3.3 + lift, need = Math.max(tall + room * 2, 3.5 * h / w); return [tall / 2 - (room > .5 ? .22 : 0), need / (2 * Math.tan(13.5 * P / 180)) + .9]; };
const frame = (c, w, h, k = 1) => { const f = fit(w, h); eye = eye && k < 1 ? eye.map((v, i) => v + (f[i] - v) * k) : f; c.aspect = w / h; c.position.set(0, eye[0] + .7, eye[1]); c.lookAt(0, eye[0], 0); c.updateProjectionMatrix(); };
let cw = 0, ch = 0;
function size() { const r = $('rbC').parentElement.getBoundingClientRect(), w = Math.round(r.width), h = Math.round(r.height); if (!w || !h) return; cw = w; ch = h; R.setPixelRatio(Math.min(2, devicePixelRatio || 1)); R.setSize(w, h, false); frame(cam, w, h); }
const visible = () => !$('v-build').hidden && !document.hidden && !$('rbD').open;
function tick(ms) {
  if (!visible()) { live = false; return; } requestAnimationFrame(tick); const t = ms / 1000, dt = Math.min(.1, t - prev); prev = t; if (!drag) { yaw += vel * dt; vel *= Math.pow(.05, dt); if (Math.abs(vel) < .05 && !act) yaw += ((Math.round(yaw / (2 * P)) * 2 * P - .25) - yaw) * Math.min(1, dt * .8); }
  pose(t); frame(cam, cw, ch, Math.min(1, dt * 5)); R.render(scene, cam);
}
const wake = () => { if (!live && visible()) { live = true; size(); requestAnimationFrame(tick); } };
const C = $('rbC'); C.onpointerdown = e => { drag = { x: e.clientX, y0: yaw, m: 0 }; vel = 0; C.setPointerCapture(e.pointerId); };
C.onpointermove = e => { if (!drag) return; const n = drag.y0 + (e.clientX - drag.x) * .011; vel = (n - yaw) * 30; drag.m = Math.max(drag.m, Math.abs(e.clientX - drag.x)); yaw = n; };
C.onpointerup = C.onpointercancel = e => { if (drag && drag.m < 6 && e.type === 'pointerup') play('hi'); drag = null; };
let ac; const beep = l => { try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); l.forEach(([f, t, d]) => { const o = ac.createOscillator(), g = ac.createGain(), a = ac.currentTime + t; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(.13, a + .015); g.gain.exponentialRampToValueAtTime(.001, a + d); o.connect(g).connect(ac.destination); o.start(a); o.stop(a + d + .02); }); } catch (e) {} };
const TUNE = { hi: [[660, 0, .14], [880, .13, .22]], dance: [523, 659, 784, 659, 587, 698, 880, 698, 659, 784, 1047].map((f, i) => [f, i * .32, .24]), go: [[330, 0, .2], [440, .16, .2], [554, .32, .2], [660, .48, .35]] };
const play = a => { act = a; t0 = performance.now() / 1000; beep(TUNE[a]); wake(); };

/* ---------- pictures ---------- */
function snap(w, h, c, bg) {   // one still picture of the robot, standing nicely
  const x = new T.PerspectiveCamera(27, w / h, .1, 60), ow = cw, oh = ch, a0 = act, y0 = yaw, s0 = sh.visible; c(x); act = ''; yaw = -.3; eyes.forEach(e => { e.scale.y = 1; }); const b0 = blinkAt; blinkAt = 1e9; pose(0); if (!bg) sh.visible = false;
  R.setPixelRatio(1); R.setSize(w, h, false); R.render(scene, x); const k = document.createElement('canvas'); k.width = w; k.height = h; k.getContext('2d').drawImage(R.domElement, 0, 0);
  sh.visible = s0; act = a0; yaw = y0; blinkAt = b0; cw = ow; ch = oh; if (cw) size(); return k;
}
const LOOK = { f: [0, 2.03, 4.7], t: [0, 2.85, 5.2], a: [.75, .85, 4.3], l: [0, .5, 5], h: [0, .95, 3.6] };
function thumbs() {
  const keep = { ...me }, k = tab, out = PARTS[k][1].map((_, i) => { me = { ...keep, [k]: i }; dress(); return snap(168, 168, c => { const [x, y, d] = LOOK[k], up = k === 'l' || k === 'f' || k === 't' ? 0 : lift; const hy = k === 'l' ? .5 : y + (k === 'l' ? 0 : lift); c.position.set(x + (k === 'a' ? .6 : 0), hy + .25, d); c.lookAt(x, hy, 0); c.updateProjectionMatrix(); }, false).toDataURL('image/webp', .85); });
  me = keep; dress(); return out;
}
async function card() {
  const W = 1080, H = 1350, k = document.createElement('canvas'); k.width = W; k.height = H; const x = k.getContext('2d'), dark = ['#5c0007', '#7a4a00', '#062a66', '#04401f', '#2e1267', '#7a2c00'][me.c];
  await Promise.all([document.fonts.load("800 90px 'Red Hat Display'"), document.fonts.load("500 38px 'Red Hat Text'")]).catch(() => {});
  const g = x.createRadialGradient(W / 2, 560, 60, W / 2, 620, 900); g.addColorStop(0, ACC[me.c][1]); g.addColorStop(1, dark); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.drawImage(snap(1000, 900, c => { const f = fit(1000, 900, .12); c.position.set(0, f[0] + .6, f[1]); c.lookAt(0, f[0], 0); c.updateProjectionMatrix(); }, true), 40, 60);
  x.fillStyle = '#fff'; x.textAlign = 'center'; let s = 104; do { x.font = `800 ${s}px 'Red Hat Display',sans-serif`; s -= 4; } while (x.measureText(nameOf()).width > 960 && s > 40); x.fillText(nameOf(), W / 2, 1040);
  x.font = "500 36px 'Red Hat Text',sans-serif"; const words = `${word('l')}, ${word('a')} and ${word('t')}`.replace(/^./, c => c.toUpperCase()).split(' '); let line = '', y = 1100; for (const w of words) { if (x.measureText(line + w).width > 940) { x.fillText(line.trim(), W / 2, y); y += 46; line = ''; } line += w + ' '; } x.fillText(line.trim(), W / 2, y);
  if (S.school) { let f = 30; do { x.font = `700 ${f}px 'Red Hat Text',sans-serif`; f--; } while (x.measureText('Made at ' + S.school).width > 940 && f > 16); x.fillText('Made at ' + S.school, W / 2, y + 52); }
  const L = document.querySelector('header img'); x.fillStyle = '#fff'; x.beginPath(); x.roundRect(W / 2 - 150, 1222, 300, 100, 26); x.fill(); x.drawImage(L, W / 2 - 122, 1234, 244, 244 * 163 / 520);
  return k;
}

/* ---------- the page ---------- */
const opt = i => ({ c: ACC, b: BOD })[tab]?.[i];
function draw(focus) {
  $('rbT').innerHTML = KEYS.map(k => `<button role="tab" data-k="${k}" aria-selected="${k === tab}">${PARTS[k][0]}</button>`).join('');
  const L = PARTS[tab][1], th = opt(0) ? null : thumbs(); if (opt(0)) dress();
  $('rbO').innerHTML = L.map((o, i) => `<button data-i="${i}" aria-pressed="${i === me[tab]}">${th ? `<img src="${th[i]}" alt="" width="84" height="84">` : `<i style="background:${o[1]}"></i>`}<span>${o[0]}</span></button>`).join('');
  if (focus) $('rbO').querySelector('[aria-pressed=true]').focus({ preventScroll: true }); told();
}
const told = () => { $('rbS').textContent = story(); $('rbQ').textContent = `Ask Amma and Appa: what should ${nameOf()} help with at home?`; };
const keep = () => { S.bot = { ...me }; B.save(); };
$('rbT').onclick = e => { const b = e.target.closest('[data-k]'); if (b) { tab = b.dataset.k; draw(); $('rbT').querySelector('[aria-selected=true]').focus({ preventScroll: true }); } };
$('rbT').onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); tab = KEYS[(KEYS.indexOf(tab) + d + KEYS.length) % KEYS.length]; draw(); $('rbT').querySelector('[aria-selected=true]').focus(); };
$('rbO').onclick = e => { const b = e.target.closest('[data-i]'); if (!b) return; me[tab] = +b.dataset.i; keep(); dress(); [...$('rbO').children].forEach((x, i) => x.setAttribute('aria-pressed', i === me[tab])); told(); beep([[520 + me[tab] * 70, 0, .12]]); if (tab === 'l') play('go'); else if (tab === 'a') play('hi'); wake(); };
$('rbR').onclick = () => { KEYS.forEach(k => { me[k] = Math.floor(Math.random() * PARTS[k][1].length); }); keep(); draw(); play('dance'); };
document.querySelectorAll('[data-act]').forEach(b => { b.onclick = () => play(b.dataset.act); });
$('rbN').value = me.n; $('rbN').oninput = e => { me.n = e.target.value.slice(0, 20); keep(); told(); };

const shelf = () => { try { const a = JSON.parse(localStorage.getItem('botz-robots') || '[]'); return Array.isArray(a) ? a.filter(x => x && typeof x.i === 'string' && x.i.startsWith('data:image/')).slice(0, 6) : []; } catch (e) { return []; } };
const put = a => { try { localStorage.setItem('botz-robots', JSON.stringify(a)); return true; } catch (e) { return false; } };
function drawShelf() { const a = shelf(); $('rbM').hidden = !a.length; $('rbL').replaceChildren(...a.map((r, i) => { const d = document.createElement('div'), o = document.createElement('button'), m = new Image(), s = document.createElement('span'), x = document.createElement('button'); m.src = r.i; m.alt = ''; s.textContent = r.n || 'My robot'; o.append(m, s); o.onclick = () => { me = clean(r); $('rbN').value = me.n; keep(); draw(); $('rbUi').scrollIntoView({ block: 'start' }); play('hi'); }; x.className = 'x'; x.textContent = 'Delete'; x.setAttribute('aria-label', 'Delete ' + s.textContent); x.onclick = () => { const b = shelf(); b.splice(i, 1); put(b); drawShelf(); B.mini(); }; d.append(o, x); return d; })); }

const free = !window.claude;   // on our own website the phone's own Share and Save work
let blob, url, dl; if (free) { $('rbW').hidden = false; $('rbW').textContent = 'Share or save'; } window.claude?.use?.('downloads').then(d => { dl = d; $('rbW').hidden = !d; }).catch(() => {});
$('rbK').onclick = async () => {
  $('rbK').disabled = true;
  try {
    const i = snap(260, 300, c => { const f = fit(260, 300, .1); c.position.set(0, f[0] + .5, f[1]); c.lookAt(0, f[0], 0); c.updateProjectionMatrix(); }, false).toDataURL('image/webp', .85), a = shelf().filter(r => (r.n || '') !== me.n || !me.n); a.unshift({ ...me, i }); put(a.slice(0, 6)); drawShelf(); B.mini();
    const k = await card(); blob = await new Promise(r => k.toBlob(r, 'image/jpeg', .92)); if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(blob); $('rbI').src = url; $('rbI').alt = `Picture of ${nameOf()}`; $('rbE').textContent = ''; $('rbD').showModal(); beep([[523, 0, .15], [659, .13, .15], [784, .26, .15], [1047, .39, .4]]);
  } finally { $('rbK').disabled = false; }
};
$('rbW').onclick = async () => {
  const name = `${nameOf().replace(/[^\p{L}\p{N} _-]/gu, '').trim() || 'My robot'}.jpg`;
  if (free) {
    const f = new File([blob], name, { type: 'image/jpeg' });
    if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    const a = document.createElement('a'); a.href = url; a.download = name; a.click(); $('rbE').textContent = 'Saved in your downloads.'; return;
  }
  try { await dl.save({ filename: name, data: blob }); $('rbE').textContent = 'Saved on this device.'; } catch (e) { $('rbE').textContent = 'Not saved. Press and hold the picture, or right-click it, to save.'; } };
$('rbX').onclick = () => $('rbD').close(); $('rbD').onclose = wake; $('rbD').onclick = e => { if (e.target === $('rbD')) $('rbD').close(); };

addEventListener('resize', () => { if (visible()) size(); }); document.addEventListener('visibilitychange', wake); addEventListener('hashchange', () => setTimeout(wake, 30));
new ResizeObserver(() => { if (visible()) size(); }).observe(C.parentElement);
size(); draw(); drawShelf(); $('rbUi').classList.add('on'); wake(); if (!calm) setTimeout(() => { if (!act) play0(); }, 500);
function play0() { act = 'hi'; t0 = performance.now() / 1000; }   // first hello, without sound
window.__build = { set: o => { me = clean(o); draw(); }, snap, card };
