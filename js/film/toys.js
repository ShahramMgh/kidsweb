// اسباب صحنه: همان واژه‌های blender/cards.txt را در مرورگر می‌سازد، ولی هر تکه جداست و می‌تواند حرکت کند.
// صفحهٔ تصویر ۶۴×۶۴ است (x به راست، y به پایین). هر چرخهٔ انیمیشن تابعی از t بین ۰ و ۱ است.
import { THREE, mat, earthMat, glow, waterMat, noise, clamp, lerp, smooth, prop, Beast, scatter, halo } from '../kit.js';
import { Child } from '../models.js';
import { makeGlobe, moonBall, sunBall } from '../globe.js';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';

const U = .1, EL = 24 * Math.PI / 180, TE = Math.tan(EL), PI2 = Math.PI * 2, { sin, cos, PI, hypot, max, min, abs, round } = Math;
const X = x => (x - 32) * U, Y = y => (32 - y) * U;
export const fr = v => v - Math.floor(v), sn = (t, n = 1, ph = 0) => sin(PI2 * (n * t + ph)), rv = (i, k = 0) => fr(sin(i * 127.1 + k * 311.7 + 3.3) * 43758.5453);
export const go = (t, a, b) => smooth(a, b, t) * (1 - smooth(.95, 1, t)); // پیش می‌رود و آخر چرخه نرم به اول برمی‌گردد
export const hump = (t, a, b, c, d) => smooth(a, b, t) * (1 - smooth(c, d, t));

/* ---------- جنس‌ها ---------- */
const WATER = '#1b86b8 #2f9fe0 #3aa7e0 #4bb7e8 #2f86c4 #0a6f9b #1b6f9f #2f9fdc #0a4467 #3f9fb0 #4bc0c9 #123a6b'.split(' '), HOT = '#ff6a1f #ffa02e #ffd23e #ffc23d #ffe27a #ff8a2a #ea5b28 #ffb84a #fff3b0 #ff6a2e'.split(' '), ICE = '#e8f6ff #a9dcf0 #e8f3ff #a9cfe6 #8fb8d6 #cfeffa #8fd3ec'.split(' ');
function paint(c, kind, band) {
  if (c.length === 4) c = '#' + [...c.slice(1)].map(k => k + k).join(''); let al = 1; if (c.length === 9) { al = parseInt(c.slice(7), 16) / 255; c = c.slice(0, 7); }
  kind ||= HOT.includes(c) && (band === 'deep' || band === 'space') ? 'glow' : WATER.includes(c) ? 'water' : ICE.includes(c) ? 'ice' : 'clay'; if (kind === 'hot') kind = 'glow';
  const o = al < 1 ? { transparent: true, opacity: al * .85, depthWrite: false } : {}; let m;
  if (kind === 'glow') m = glow(c, o); else if (kind === 'water') m = waterMat({ color: c, ...o });
  else if (kind === 'crystal') m = new THREE.MeshPhysicalMaterial({ color: c, roughness: .06, clearcoat: 1, emissive: c, emissiveIntensity: .3, transparent: true, opacity: .9, flatShading: true, envMapIntensity: 1.8 });
  else if (kind.startsWith('earth')) m = earthMat(c, { layer: kind[5] ? +kind[5] : undefined, scale: .5, ...o });
  else m = mat(c, { roughness: kind === 'gloss' ? .22 : kind === 'ice' ? .16 : .78, envMapIntensity: kind === 'gloss' || kind === 'ice' ? 1.4 : 1, ...o });
  if (al < 1 && band === 'space') { m.emissive?.set(c); if (m.emissive) m.emissiveIntensity = .7; }
  return m;
}

/* ---------- مسیر SVG ---------- */
export function trace(d) {
  const tk = d.match(/[A-Za-z]|-?\d*\.?\d+(?:e-?\d+)?/g); let i = 0, x = 0, y = 0, cur = null, cmd = '', lc = null, lq = null; const out = [], num = () => parseFloat(tk[i++]);
  while (i < tk.length) {
    if (/[A-Za-z]/.test(tk[i])) cmd = tk[i++]; const C = cmd.toUpperCase(), r = cmd !== C, bx = r ? x : 0, by = r ? y : 0, p = [x, y];
    if (C === 'M') { x = bx + num(); y = by + num(); cur = { p: [[x, y]], z: false }; out.push(cur); cmd = r ? 'l' : 'L'; lc = lq = null; continue; }
    if (C === 'Z') { cur.z = true; [x, y] = cur.p[0]; lc = lq = null; continue; }
    if (cur.z) { cur = { p: [[x, y]], z: false }; out.push(cur); }
    if (C === 'L') { x = bx + num(); y = by + num(); cur.p.push([x, y]); lc = lq = null; } else if (C === 'H') { x = bx + num(); cur.p.push([x, y]); lc = lq = null; } else if (C === 'V') { y = by + num(); cur.p.push([x, y]); lc = lq = null; }
    else if (C === 'C' || C === 'S') { const a = C === 'C' ? [bx + num(), by + num()] : lc ? [2 * p[0] - lc[0], 2 * p[1] - lc[1]] : p, b = [bx + num(), by + num()], e = [bx + num(), by + num()]; for (let k = 1; k < 17; k++) { const t = k / 16, u = 1 - t; cur.p.push([0, 1].map(j => u ** 3 * p[j] + 3 * u * u * t * a[j] + 3 * u * t * t * b[j] + t ** 3 * e[j])); } lc = b; lq = null; [x, y] = e; }
    else if (C === 'Q' || C === 'T') { const a = C === 'Q' ? [bx + num(), by + num()] : lq ? [2 * p[0] - lq[0], 2 * p[1] - lq[1]] : p, e = [bx + num(), by + num()]; for (let k = 1; k < 13; k++) { const t = k / 12, u = 1 - t; cur.p.push([0, 1].map(j => u * u * p[j] + 2 * u * t * a[j] + t * t * e[j])); } lq = a; lc = null; [x, y] = e; }
    else if (C === 'A') {
      let rx = num(), ry = num(); num(); const la = num(), sw = num(), e = [bx + num(), by + num()], q = [(p[0] - e[0]) / 2, (p[1] - e[1]) / 2], k = max(1, (q[0] / rx) ** 2 + (q[1] / ry) ** 2) ** .5; rx *= k; ry *= k;
      const f = max(0, (rx * ry) ** 2 - (rx * q[1]) ** 2 - (ry * q[0]) ** 2) / max(1e-9, (rx * q[1]) ** 2 + (ry * q[0]) ** 2), s = (la === sw ? -1 : 1) * f ** .5, c1 = [s * rx * q[1] / ry, -s * ry * q[0] / rx], c = [c1[0] + (p[0] + e[0]) / 2, c1[1] + (p[1] + e[1]) / 2], a0 = Math.atan2((q[1] - c1[1]) / ry, (q[0] - c1[0]) / rx); let da = Math.atan2((-q[1] - c1[1]) / ry, (-q[0] - c1[0]) / rx) - a0; if (sw && da < 0) da += PI2; if (!sw && da > 0) da -= PI2;
      for (let n = 1; n < 33; n++) { const t = a0 + da * n / 32; cur.p.push([c[0] + rx * cos(t), c[1] + ry * sin(t)]); } [x, y] = e; lc = lq = null;
    }
  }
  return out;
}
const xf = (ps, x, y, s = 1, r = 0) => { const c = cos(r * PI / 180), n = sin(r * PI / 180); return ps.map(({ p, z }) => ({ z, p: p.map(([a, b]) => [x + s * (a * c - b * n), y + s * (a * n + b * c)]) })); };
const oval = (x, y, rx, ry = rx, n = 64) => [{ z: true, p: Array.from({ length: n }, (_, i) => [x + rx * cos(i / n * PI2), y + ry * sin(i / n * PI2)]) }];

/* ---------- یک تکه از صحنه ---------- */
const v3 = new THREE.Vector3(), dm = new THREE.Object3D(), cA = new THREE.Color();
export class Toy extends THREE.Group {
  constructor(kind) { super(); this.kind = kind; this.lines = []; this.own = []; this.cx = 32; this.cy = 32; }
  seal(x, y) { // محور چرخش و بزرگ شدن = وسط تکه
    const b = new THREE.Box3().setFromObject(this), z = b.isEmpty() ? 0 : (b.min.z + b.max.z) / 2; if (x === undefined) { x = b.isEmpty() ? 32 : 32 + (b.min.x + b.max.x) / 2 / U; y = b.isEmpty() ? 32 : 32 - (b.min.y + b.max.y) / 2 / U; }
    this.cx = x; this.cy = y; const inn = new THREE.Group(); inn.add(...this.children); inn.position.set(-X(x), -Y(y), -z); this.add(inn); this.home = new THREE.Vector3(X(x), Y(y), z); this.position.copy(this.home);
    this.mats = []; this.traverse(o => { if (o.isMesh) for (const m of [o.material].flat()) if (!this.mats.includes(m)) { this.mats.push(m); m.userData.c = m.color?.clone(); m.userData.o = m.opacity; } }); return this;
  }
  rest() { this.position.copy(this.home); this.rotation.set(0, 0, 0); this.scale.setScalar(1); this.visible = true; if (this.dirty) { this.dirty = false; this.op(1); this.dirty = false; } if (this.dyed) { this.dyed = false; for (const m of this.mats) m.color?.copy(m.userData.c); } if (this.trim) { this.cut(1); this.trim = false; } }
  mv(dx = 0, dy = 0, dz = 0) { this.position.x += dx * U; this.position.y -= dy * U; this.position.z += dz; return this; }
  sc(s, sy = s, px, py) { s = max(s, .0001); sy = max(sy, .0001); if (px !== undefined) { this.position.x += (px - this.cx) * U * (1 - s); this.position.y -= (py - this.cy) * U * (1 - sy); } this.scale.x *= s; this.scale.y *= sy; this.scale.z *= min(s, sy) === s || s > .3 ? s : sy; if (s < .012 || sy < .012) this.visible = false; return this; }
  rot(d, px, py) { const a = -d * PI / 180; if (px !== undefined) { const x = (this.cx - px) * U * this.scale.x, y = (py - this.cy) * U * this.scale.y; this.position.x += x * cos(a) - y * sin(a) - x; this.position.y += x * sin(a) + y * cos(a) - y; } this.rotation.z += a; return this; }
  pos(x, y, dz = 0) { return this.mv(x - this.cx, y - this.cy, dz); }
  /* لایه یا حلقهٔ شمارهٔ i از یک تکهٔ چندلایه */
  part(i, s = 1, dy = 0) { const m = this.children[0].children[i]; m.visible = s > .01; m.scale.set(max(s, .001), max(s, .001), 1); m.position.x = X(this.cx) * (1 - s); m.position.y = Y(this.cy) * (1 - s) - dy * U; return this; }
  walk(d) { const p = this.pet, a = p.rotation.y, k = d * U / this.out.scale.x; p.position.set(Math.cos(a) * k, 0, -Math.sin(a) * k); return this; }
  beam(k) { if (this.lamp) this.lamp.intensity *= k; return this; }
  spin(d) { this.rotation.y += d * PI / 180; return this; }
  op(a) { a = clamp(a); if (a < .015) { this.visible = false; return this; } if (a < 1 || this.soft) { if (!this.soft) { this.soft = true; for (const m of this.mats) if (!m.transparent) { m.transparent = true; m.needsUpdate = true; } } for (const m of this.mats) m.opacity = m.userData.o * a; this.dirty = true; } return this; }
  dye(c, k = 1) { if (k > 0) { this.dyed = true; for (const m of this.mats) if (m.color) { cA.set(c); if (m.isMeshBasicMaterial) cA.multiplyScalar(1.35); m.color.copy(m.userData.c).lerp(cA, clamp(k)); } } return this; }
  /* خط: فقط تکهٔ a تا b کشیده می‌شود؛ at(u) نقطه‌ای روی خط است */
  cut(b, a = 0) { this.trim = true; for (const L of this.lines) { const n = L.seg, i0 = round(clamp(a) * n), i1 = round(clamp(b) * n), on = i1 > i0; L.mesh.visible = on; L.mesh.geometry.setDrawRange(i0 * L.per, (i1 - i0) * L.per); if (L.caps) { L.caps[0].visible = L.caps[1].visible = on; L.caps[0].position.set(...this.world(L, i0 / n)); L.caps[1].position.set(...this.world(L, i1 / n)); } } return this; }
  world(L, u) { const f = clamp(u) * (L.q.length - 1), i = min(L.q.length - 2, Math.floor(f)), k = f - i, a = L.q[i], b = L.q[i + 1]; return [0, 1, 2].map(j => lerp(a[j], b[j], k)); }
  at(u, j = 0) { const p = this.world(this.lines[j], u); return [32 + p[0] / U, 32 - p[1] / U, p[2]]; }
  /* نقطه‌ها: f(i, i/n) => [x, y, اندازه, جلو آمدن, چرخش] */
  each(f) { const m = this.inst, n = m.count; for (let i = 0; i < n; i++) { const q = f(i, i / n, n), s = q ? max(q[2] ?? 1, .0001) : .0001; if (q) dm.position.set(X(q[0]), Y(q[1]), this.z0 + (q[3] || 0)); dm.rotation.set(0, 0, -(q?.[4] || 0) * PI / 180); dm.scale.setScalar(s); dm.updateMatrix(); m.setMatrixAt(i, dm.matrix); } m.instanceMatrix.needsUpdate = true; this.told = true; return this; }
  /* مهره‌هایی که روی یک خط راه می‌روند */
  along(line, t, n = 1, j = 0, dz = .12, s = 1) { return this.each((i, u) => { const k = fr(t * n + u), p = line.at(k, j); return [p[0], p[1], s * min(1, 5 * k, 5 * (1 - k)), p[2] - this.z0 + dz]; }); }
}

/* ---------- سازنده ---------- */
export function build(spec, band) {
  const R = 72, H = new Float32Array(R * R), laid = new Uint8Array(R * R), g = new THREE.Group(), o = {}, all = [], grow = []; let floor = null, T = null, bg = '#7cc8ee', lights = [];
  const G = i => (i + .5) * 64 / R, ix = v => clamp(Math.floor(v * R / 64), 0, R - 1), at = (x, y) => H[ix(y) * R + ix(x)];
  const front = (x, y, r = 0) => { if (!r) return at(x, y); let m = -1, q = max(r, 1) ** 2; for (let j = 0; j < R; j++) for (let i = 0; i < R; i++) if ((G(i) - x) ** 2 + (G(j) - y) ** 2 <= q) m = max(m, H[j * R + i]); return m < 0 ? at(x, y) : m; };
  const cells = f => { for (let j = 0; j < R; j++) for (let i = 0; i < R; i++) f(G(i), G(j), j * R + i); }, lift = (ok, z) => cells((x, y, k) => { if (ok(x, y)) H[k] = max(H[k], z); });
  const inside = (p, x, y) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, b] = p[i], [e, f] = p[j]; if ((b > y) !== (f > y) && x < (e - a) * (y - b) / ((f - b) || 1e-9) + a) c = !c; } return c; };
  const wrap = y => floor[1] + (y - floor[0]) * U / TE, put = (geo, m, x = 0, y = 0, z = 0) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.castShadow = !m.isMeshBasicMaterial && !(m.transparent && m.opacity < .6); q.receiveShadow = true; geo.userData.own = true; T.add(q); return q; };
  const pal = {}, tint = (c, k = '') => pal[c + k] ||= paint(c, k, band);

  /* تکه‌های پهن خاکی و سنگی بافت طبیعی می‌گیرند؛ آب، یخ و چیزهای نورانی نه */
  const land = (c, l = '') => c.length > 7 || WATER.includes(c) || HOT.includes(c) || ICE.includes(c) ? '' : 'earth' + l;
  function slab(ps, c, th = .34, { z = null, bev = .055, kind = '', lay = null } = {}) {
    if (!kind) { let a = 99, b = -99; for (const { p } of ps) for (const q of p) { a = min(a, q[0]); b = max(b, q[0]); } if (b - a > 30) kind = land(c); }
    const up = kind.startsWith('up'), mask = new Uint8Array(R * R); let top = 0, miny = 99; for (const { p } of ps) for (const q of p) miny = min(miny, q[1]);
    cells((x, y, k) => { for (const { p } of ps) if (inside(p, x, y)) mask[k] ^= 1; if (mask[k]) top = max(top, H[k]); }); lay ??= !!floor && miny > floor[0] - 3 && !up; z ??= top + (th > .2 ? .10 : th * .6); if (lay) { th = .05; bev = .02; }
    const shapes = ps.filter(s => s.p.length > 2).map(({ p }) => { const q = p.filter((a, i) => !i || hypot(a[0] - p[i - 1][0], a[1] - p[i - 1][1]) > 1e-3); if (hypot(q[0][0] - q.at(-1)[0], q[0][1] - q.at(-1)[1]) < 1e-3) q.pop(); return new THREE.Shape(q.map(([a, b]) => new THREE.Vector2(X(a), lay ? (Y(b) - Y(floor[0])) / sin(EL) : Y(b)))); });
    const depth = max(.02, th - 2 * bev), geo = toCreasedNormals(new THREE.ExtrudeGeometry(shapes, { depth, bevelThickness: bev, bevelSize: bev, bevelOffset: -bev * .8, bevelSegments: 3, curveSegments: 1 }), .75), m = put(geo, tint(c, kind.replace('up', '')));
    if (lay) { m.rotation.x = EL - PI / 2; m.position.set(0, Y(floor[0]), floor[1] + .14); mask.forEach((v, k) => { if (v) laid[k] = 1; }); } else { m.position.z = z - th / 2 - depth / 2; mask.forEach((v, k) => { if (v) H[k] = max(H[k], z); }); }
    return z;
  }
  function tube(ps, c, w, kind = '', hug = true, z = null) {
    for (const { p, z: cyc } of ps) {
      const pts = cyc ? [...p, p[0]] : p, L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const n = max(2, Math.floor(L.at(-1) / 1.1)), q = [], r = max(.35, w / 2) * U; let j = 0;
      for (let i = 0; i <= n; i++) { const d = L.at(-1) * i / n; while (j < L.length - 2 && L[j + 1] < d) j++; const k = (d - L[j]) / ((L[j + 1] - L[j]) || 1); q.push([lerp(pts[j][0], pts[j + 1][0], k), lerp(pts[j][1], pts[j + 1][1], k)]); }
      let zz; const low = min(...q.map(a => a[1]));
      if (floor && low > floor[0] - 3 && hug) zz = q.map(a => wrap(max(a[1], floor[0])) + r * .3); else if (hug && z === null) { zz = q.map(a => at(a[0], a[1]) + r * .7); for (let s = 0; s < 4; s++) zz = zz.map((v, i) => { let a = 0; for (let e = -2; e < 3; e++) a += zz[clamp(i + e, 0, n)]; return max(v, a / 5); }); } else zz = q.map(() => (z ?? front(32, 32, 30)) + r);
      const w3 = q.map((a, i) => [X(a[0]), Y(a[1]), zz[i]]), seg = n * 2, m = put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(w3.map(a => new THREE.Vector3(...a)), false, 'centripetal'), seg, r, 9), tint(c, kind)), cap = new THREE.SphereGeometry(r, 14, 10);
      T.lines.push({ mesh: m, q: w3, seg, per: 9 * 6, caps: cyc ? null : [put(cap, m.material, ...w3[0]), put(cap, m.material, ...w3.at(-1))] }); q.forEach((a, i) => { const k = ix(a[1]) * R + ix(a[0]); H[k] = max(H[k], zz[i]); });
    }
  }
  const sphere = (x, y, z, r, c, kind = '', m) => { const q = put(new THREE.SphereGeometry(1, 40, 26), m || tint(c, kind), x, y, z); Array.isArray(r) ? q.scale.set(...r) : q.scale.setScalar(r); return q; };
  function dome(x, y, rx, ry, c, kind = '', flat = 0) {
    rx *= U; ry *= U; const d = min(rx, ry) * (flat || (max(rx, ry) < 1 ? 1 : .62)), r = min(rx, ry) / U, z = floor && y > floor[0] && max(rx, ry) < 1 ? wrap(y + ry / U * .8) : front(x, y, r * .55) + (max(rx, ry) < 1.2 ? d * .55 : .05);
    const q = sphere(X(x), Y(y), z, [rx, ry, d], c, kind); cells((a, b, k) => { const e = 1 - ((a - x) * U / rx) ** 2 - ((b - y) * U / ry) ** 2; if (e > 0) H[k] = max(H[k], z + d * e ** .5); }); return q;
  }
  function lathe(x, y, z, pr, c, kind = '', flat = 1, seg = 36, roll = 0) {
    let p = pr.map(a => new THREE.Vector2(...a)); const sharp = kind === 'crystal'; if (!sharp && p.length > 3) p = new THREE.SplineCurve(p).getPoints(p.length * 6).map(a => a.setX(max(0, a.x))); if (p[0].y > p.at(-1).y) p.reverse();
    const m = put(new THREE.LatheGeometry(p, sharp ? 6 : seg), tint(c, kind), x, y, z); m.scale.z = flat; if (sharp) m.rotation.set(.15, .3, -roll * PI / 180); const R0 = max(...pr.map(a => a[0])) / U, ys = pr.map(a => a[1]), lo = min(...ys), hi = max(...ys);
    lift((a, b) => abs(X(a) - x) < R0 * U * .8 && Y(b) - y < hi && Y(b) - y > lo, z + R0 * U * .8 * flat); return m;
  }
  const RIG = ['bird', 'butterfly', 'clownfish', 'tang', 'ichthyo', 'turtle', 'mammoth', 'coelo', 'trex', 'caterpillar', 'ptero', 'stego', 'trike', 'brachio'];
  function model(name, x, y, s, turn = 0, col = {}, { base = true, tilt = EL, roll = 0 } = {}) {
    const kid = name === 'child' ? new Child(col.shirt) : null, rig = RIG.includes(name) ? new Beast(name, col) : null, b = kid || rig || prop(name, col), out = new THREE.Group(), box = new THREE.Box3(); out.rotation.set(tilt, 0, roll * PI / 180, 'ZXY'); out.scale.setScalar(s); b.rotation.y = turn * PI / 180 + (kid ? PI / 2 : 0); out.add(b); out.updateMatrixWorld(true);
    b.traverse(q => { if (q.isMesh) { const P = q.geometry.attributes.position, M = kid ? new THREE.Matrix4().multiplyMatrices(out.matrixWorld, new THREE.Matrix4().makeRotationY(turn * PI / 180)) : b.matrixWorld; for (let i = 0; i < P.count; i += 3) box.expandByPoint(v3.fromBufferAttribute(P, i).applyMatrix4(M)); } });
    const half = (box.max.z - box.min.z) / 2, off = base ? [0, 0, 0] : [0, 1, 2].map(i => -(box.min.getComponent(i) + box.max.getComponent(i)) / 2), z = floor && base && y >= floor[0] - 1 ? wrap(y) : front(x, y - (base ? 6 : 0), 4) + half * (base ? .5 : .8);
    out.position.set(X(x) + off[0], Y(y) + off[1], z + off[2]); T.add(out); T.pet = kid || rig; T.out = out; T.name = name; lift((a, e) => X(a) > out.position.x + box.min.x && X(a) < out.position.x + box.max.x && Y(e) > out.position.y + box.min.y && Y(e) < out.position.y + box.max.y, z + off[2] + box.max.z * .6);
  }
  const bank = (x, y, z, c, e, r) => { const l = lights.length < 2 ? new THREE.PointLight(c, e, 9, 1.6) : null; if (l) { l.position.set(x, y, z); lights.push(l); T.add(l); T.lamp = l; l.userData.e = e; } };

  const S = {
    ground(y, c, layer = '') {
      const z = front(32, y, 6) + .1, n = 90, D = (64 - y + 12) * U / sin(EL), geo = new THREE.PlaneGeometry(1, 1, n, 45), P = geo.attributes.position; floor = [y, z];
      for (let j = 0, k = 0; j <= 45; j++) for (let i = 0; i <= n; i++, k++) { const a = (i / n - .5) * 12, d = D * j / 45, h = .055 * noise(a * .8 + y, d * .8 + 5); P.setXYZ(k, a, Y(y) + h * cos(EL) - d * sin(EL), z + d * cos(EL) + h * sin(EL)); } geo.computeVertexNormals(); const m = tint(c, land(c, layer)); m.side = THREE.DoubleSide; put(geo, m);
      const w = put(new THREE.PlaneGeometry(12, 3), tint(c, land(c, layer)), 0, Y(y) - 1.45, z - .03); w.receiveShadow = false; cells((a, b, k) => { if (b > y) H[k] = max(H[k], z + (b - y) * U / TE); }); const q = new THREE.Color(c); if (q.g > q.r * 1.25 && q.g > q.b * 1.5) grow.push([y, c, z, T]);
    },
    flat(y, c, y2 = 64) { const b = y2 >= 64 ? y2 + 20 : y2; slab([{ z: true, p: [[-30, y], [94, y], [94, b], [-30, b]] }], c, .5, { lay: false }); },
    layers(y, ...c) { c.forEach((k, i) => slab(trace(`M-32 ${y + i * (64 - y) / c.length}q8 -5 16 0${'t16 0'.repeat(7)}V90H-32Z`), k, .5, { lay: false })); },
    sun(x, y, r, c = '#ffc928') { const z = front(x, y, r) + .15; sphere(X(x), Y(y), z, [r * U, r * U, r * U * .8], c, 'glow'); const rays = new THREE.Group(), keep = T; T = Object.assign(new THREE.Group(), { lines: [] }); for (let i = 0; i < 12; i++) { const a = i * PI / 6; tube([{ z: false, p: [1.35, i % 2 ? 1.7 : 1.55].map(k => [32 + cos(a) * r * k, 32 + sin(a) * r * k]) }], c, r * .2, 'glow', false, 0); } rays.add(...T.children); T = keep; rays.position.set(X(x), Y(y), z - .1); T.add(rays); T.rays = rays; const h = halo(r * U * 4.5, '#ffd58a', .35); h.position.set(X(x), Y(y), z - .1); T.add(h); bank(X(x), Y(y), z + 1.2, '#ffcf7a', 2.2 * r / 8); },
    ball(x, y, r, c, ry) { dome(x, y, r, ry || r, c, c === '#20130c' ? 'gloss' : ''); },
    moon(x, y, r, c = '#f7f1dd') { slab(trace(`M${x} ${y - r}A${r} ${r} 0 1 0 ${x + r} ${y + r * .2}A${r * .8} ${r * .8} 0 0 1 ${x} ${y - r}Z`), c, .5, { kind: 'upglow', bev: .16 }); },
    stars(n) { const m = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), tint('#fff3d6', 'glow'), n * 5); m.geometry.userData.own = true; T.add(m); T.inst = m; T.z0 = -.35; T.twinkle = n; },
    dots(n, r, c, z, ry, kind = '') { const geo = new THREE.SphereGeometry(r * U, r > 1.2 ? 26 : 16, r > 1.2 ? 18 : 10); if (ry) geo.scale(1, ry / r, 1); const m = new THREE.InstancedMesh(geo, tint(c, kind), n); geo.userData.own = true; m.castShadow = kind !== 'glow'; m.frustumCulled = false; T.add(m); T.inst = m; T.z0 = z ?? front(32, 32, 40) + .3; },
    cloud(x, y, s = 1, c = '#fff') { const z = front(x, y, 9 * s) + .45 * s; for (const [a, b, d, r] of [[0, 0, 0, 8], [9, 2, .1, 6], [-9, 2, .1, 6], [4.5, -3, -.2, 5.5], [-5, -2.5, -.15, 5.5], [4, 4, .4, 5], [-4, 4, .4, 5], [13, 4.5, 0, 3.8], [-13, 4.5, 0, 3.8], [0, 4.5, .5, 4.6], [9, 5, .3, 3.8], [-9, 5, .3, 3.8]]) sphere(X(x + a * s), Y(y + b * s), z + d * s, [r * s * U, r * s * U * .92, r * s * U * .9], c, 'clay'); lift((a, b) => hypot((a - x) / 1.7, b - y - 1) < 9 * s, z + .7 * s); },
    drop(x, y, s = 1, c = '#2f9fe0') { lathe(X(x), Y(y), front(x, y, 4 * s) + .3 * s, [[0, -8], [.7, -6.4], [2.2, -3.2], [4.4, 0], [5.9, 3], [6, 5], [5, 8], [2.8, 9.7], [0, 10.2]].map(([a, b]) => [a * s * U, -b * s * U]), c, 'water'); },
    rain(x, y, n = 5, c = '#2f86d0') { const geo = new THREE.CapsuleGeometry(.075, .5, 4, 8); geo.rotateZ(-.32); geo.userData.own = true; const m = new THREE.InstancedMesh(geo, tint(c, 'gloss'), n * 3); m.frustumCulled = false; T.add(m); T.inst = m; T.z0 = max(.3, front(32, 32, 30) * .5); T.rain = [x, y, n]; },
    flake(x, y, s = 1, c = '#fff') { const z = front(x, y, 7 * s), k = c === '#fff' ? 'ice' : ''; for (let a = 0; a < 6; a++) tube(xf(trace('M0 0V-9M-3 -7.5L0 -4.5L3 -7.5M-2 -4L0 -2L2 -4'), x, y, s, a * 60), c, 1.3 * s, k, false, z); sphere(X(x), Y(y), z + .06 * s, .13 * s, c, k); },
    bolt(x, y, s = 1, c = '#ffe14a') { slab(xf(trace('M2-12L-7 2H-1L-3 13L7-3H1Z'), x, y, s), c, .4, { kind: 'upglow' }); },
    mt(x, y, s = 1, c = '#8c7a78', cap = '') {
      const n = 46, wx = 19 * s * U, hh = 28 * s * U, by = y + 14 * s, z0 = floor && by >= floor[0] ? wrap(by) : front(x, y, 8 * s), geo = new THREE.PlaneGeometry(1, 1, n, n), P = geo.attributes.position, col = [], rk = new THREE.Color(c), sno = new THREE.Color(cap || c), q = new THREE.Color();
      for (let j = 0, k = 0; j <= n; j++) for (let i = 0; i <= n; i++, k++) { const a = (i / n - .5) * 2, d = (j / n - .5) * 2, r = hypot(a, d), nx = a * 3 + x * .13, nz = d * 3 + s * 7, ridge = 1 - abs(noise(nx, nz)), h = max(0, 1 - r) ** 1.12 * (.80 + .36 * ridge) + (r < 1 ? .03 * noise(nx * 4, nz * 4) : 0); P.setXYZ(k, a * wx, h * hh, d * wx * .75); q.copy(rk).multiplyScalar(.8 + .3 * abs(noise(nx * 3, nz * 3))); if (cap && h > .58 + .12 * noise(nx * 2, nz * 2)) q.copy(sno); col.push(q.r, q.g, q.b); }
      geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals(); const m = mat('#ffffff', { vertexColors: true, side: THREE.DoubleSide }), o2 = put(geo, m, X(x), Y(by), z0); o2.rotation.x = EL * .7; lift((a, b) => inside([[x - 15 * s, by], [x, y - 13 * s], [x + 15 * s, by]], a, b), z0 + .5 * s);
    },
    wave(y, c, a = 4) { slab(trace(`M-80 ${y}q8-${a * 2} 16 0${'t16 0'.repeat(14)}V90H-80Z`), c, .5, { lay: false }); T.sea = 1; },
    curl(x, y, s = 1, c = '#2f9fe0') { slab(xf(trace('M-20 16C-14-14 6-20 14-8C17-2 12 4 7 1C10-3 4-6 1-1C-3 7 6 14 20 16Z'), x, y, s), c, .9, { bev: .2 }); },
    tree(x, y, s = 1, c = '#3f9b57') { model('tree', x, y + 10 * s, 1.95 * s, x * 37, { leaf: c }); }, pine(x, y, s = 1, c = '#2f8a50') { model('pine', x, y + 11 * s, 2.25 * s, x * 23, { leaf: c }); },
    leaf(x, y, s = 1, c = '#4fa84a', r = 0) { slab(xf(trace('M0-10C9-5 8 6 0 10C-8 6-9-5 0-10Z'), x, y, s, r), c, .22, { kind: 'up', bev: .09 }); tube(xf(trace('M0-7V13M0 0l4-3M0 0l-4-3M0 5l4-3M0 5l-4-3'), x, y, s, r), '#d5ecc0', .8 * s ** .5, 'clay'); },
    flame(x, y, s = 1) { for (const [b, c, k] of [[0, '#ff6a1f', 1], [3, '#ffd23e', .55]]) lathe(X(x), Y(y + b * s), front(x, y, 4 * s) + .1 + (k < 1 ? .1 * s : 0), [[0, -13], [1.2, -10], [3.2, -6], [5.8, -1], [7.4, 4], [6, 8.5], [3, 10.5], [0, 11]].map(([q, h]) => [q * s * U * k, -h * s * U * k]), c, 'glow', k === 1 ? .55 : .9); },
    arrow(x, y, r = 0, c = '#fff', s = 1) { slab(xf(trace('M-9 -2H2V-6L10 0L2 6V2H-9Z'), x, y, s, r), c, .3, { kind: 'upgloss', bev: .08 }); T.dir = r * PI / 180; },
    spiral(x, y, s = 1, c = '#fff', w = 3) { for (let q = 0; q < 2; q++) tube([{ z: false, p: Array.from({ length: 70 }, (_, i) => { const t = .3 + .7 * i / 69, a = t * 9.5 + q * PI, r = 17 * s * t ** 1.6; return [x + r * cos(a), y + r * sin(a)]; }) }], c, w * 1.25, c === '#fff' ? 'clay' : '', true); },
    rock(x, y, s = 1, c = '#8a6f66') { model('rock', x, y, .82 * s, x * 41 + y, { rock: c }, { base: false }); },
    gem(x, y, s = 1, c = '#a77be0', r = 0) { lathe(X(x), Y(y), front(x, y, 5 * s) + .3 * s, [[0, -13], [5, -7], [5, 8], [0, 12]].map(([a, b]) => [a * s * U, -b * s * U]), c, 'crystal', 1, 6, r); },
    fish(x, y, s = 1, c = '#f58a2a') { model(c === '#f58a2a' ? 'clownfish' : 'tang', x, y, 2.05 * s, -18, c === '#f58a2a' ? {} : { gloss: c, skin: c }, { base: false, tilt: .12 }); },
    bird(x, y, s = 1, c = '#5f7fd0') { model('bird', x, y, .92 * s, 32, { coat: c }, { base: false, tilt: .35, roll: 8 }); },
    rings(x, y, r, ...c) { const z = front(x, y, r * .6); c.forEach((k, i) => slab(oval(x, y, r * (1 - i / c.length)), k, .3, { z: z + .16 + .11 * i, kind: HOT.includes(k) && band === 'deep' ? 'uphot' : 'up', bev: .06 })); },
    globe(x, y, r) { const q = makeGlobe(r * U); q.traverse(m => { if (m.isMesh) m.geometry.userData.own = true; }); const z = front(x, y, r * .6) + r * U * .6; q.position.set(X(x), Y(y), z); T.add(q); T.earth = q; T.w0 = [X(x), Y(y), z]; cells((a, b, k) => { const e = 1 - ((a - x) ** 2 + (b - y) ** 2) / r / r; if (e > 0) H[k] = max(H[k], z + r * U * e ** .5); }); },
    moonball(x, y, r) { const z = front(x, y, r * .6) + r * U * .6, q = moonBall(r * U, X(x), Y(y), z); q.geometry.userData.own = true; T.add(q); T.earth = q; lift((a, b) => hypot(a - x, b - y) < r, z + r * U * .7); },
    sunball(x, y, r) { const z = front(x, y, r * .6) + r * U * .3, q = sunBall(r * U, X(x), Y(y), z); q.geometry.userData.own = true; T.add(q); T.earth = q; bank(X(x), Y(y), z + r * U + .6, '#ffcf7a', 3); lift((a, b) => hypot(a - x, b - y) < r, z + r * U * .7); },
    flower(x, y, s = 1, c = '#ff7fa6') { model('flower', x, y + 21 * s, 3.7 * s, x * 9, { petal: c }, { tilt: .55 }); },
    bee(x, y, s = 1) { const z = front(x, y, 6 * s) + .55 * s, f = s * U; sphere(X(x), Y(y), z, [7 * f, 4.8 * f, 4.8 * f], '#ffc928', 'clay'); for (const q of [-3.4, -.2, 3]) { const m = put(new THREE.TorusGeometry(4.8 * (1 - (q / 7) ** 2) ** .5 * f, .75 * f, 12, 40), tint('#20130c', 'gloss'), X(x) + q * f, Y(y), z); m.rotation.y = PI / 2; } sphere(X(x) + 7.2 * f, Y(y) + .4 * f, z, 3 * f, '#2a1c12', 'clay'); sphere(X(x) + 8.6 * f, Y(y) + f, z + 2 * f, .9 * f, '#ffffff', 'gloss'); T.wings = [-2, 2].map(a => { const w = sphere(X(x) + a * f, Y(y) + 6.4 * f, z + .5 * f, [2.6 * f, 4.6 * f, .5 * f], '#ffffffbb', 'ice'); return w; }); },
    butterfly(x, y, s = 1) { model('butterfly', x, y, 1.2 * s, 0, {}, { base: false, tilt: 1.15, roll: 70 }); },
    shroom(x, y, s = 1, c = '#e5484d') { const f = s * U, z = floor && y + 11 * s > floor[0] ? wrap(y + 11 * s) : front(x, y + 5 * s, 5 * s) + .35 * s; lathe(X(x), Y(y), z, [[0, -11.5 * f], [3.4 * f, -11 * f], [2.7 * f, -6 * f], [2.4 * f, -f], [2.6 * f, f]], '#fff3dc', 'clay'); lathe(X(x), Y(y), z, [[0, 8.6], [4, 7.9], [8, 5], [10.6, .8], [10.8, -.9], [9, -1.2], [2.6, .2]].map(a => a.map(b => b * f)), c, 'gloss').material.side = THREE.DoubleSide; for (const [a, b, r] of [[-.5, .55, 1.7], [.45, .75, 1.5], [.1, .15, 1.9], [.95, .2, 1.3], [-1.1, .15, 1.2]]) sphere(X(x) + sin(a) * cos(b) * 10 * f, Y(y) + (.6 + 8 * sin(b)) * f, z + cos(a) * cos(b) * 10 * f, r * f, '#ffffff', 'clay'); },
    shell(x, y, s = 1, c = '#c8854a') { const z = front(x, y, 8 * s) + .3 * s, n = 220, sg = 18, V = [], F = []; for (let i = 0; i < n; i++) { const t = i / (n - 1), a = t * PI2 * 3.1, r = 13 * s * U * Math.exp(2.9 * (t - 1)), w = r * .52 * (1 + .05 * sin(a * 11)); for (let j = 0; j < sg; j++) { const b = j / sg * PI2; V.push(r * .62 * cos(a) + w * cos(b) * cos(a), r * .62 * sin(a) + w * cos(b) * sin(a), w * sin(b)); if (i < n - 1) { const k = i * sg + j, l = i * sg + (j + 1) % sg; F.push(k, k + sg, l, l, k + sg, l + sg); } } } const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); geo.setIndex(F); geo.computeVertexNormals(); const m = tint(c, 'gloss'); m.side = THREE.DoubleSide; put(geo, m, X(x), Y(y), z); lift((a, b) => hypot(a - x, b - y) < 12 * s, z + .3 * s); },
    paw(x, y, s = 1, c = '#6b4a35', r = 0) { const low = floor && y > floor[0], k = low ? { bev: .04, lay: true } : { bev: .04, kind: 'up' }; for (const [a, l] of [[-32, 13], [0, 16], [32, 13]]) slab(xf(trace(`M-2.6 4C-3.6 -2 -2 -${l - 4} 0 -${l}C2 -${l - 4} 3.6 -2 2.6 4C1 6 -1 6 -2.6 4Z`), x, y, s, r + a), c, .1, k); slab(oval(x, y + 1, 4.5 * s), c, .1, k); },
    coral(x, y, s = 1, c = '#ff6f7d') { model('coral_branch', x, y + 14 * s, 1.75 * s, x * 7, { coral: c }); }, mammoth(x, y, s = 1) { model('mammoth', x, y + 12 * s, .66 * s, 28); },
    line(c, w, d) { tube(trace(d), c, w); }, p(c, d) { slab(trace(d), c); }, up(c, d) { slab(trace(d), c, .34, { lay: false, kind: 'up' }); }, hue(c, d) { slab(trace(d), c, .3, { lay: false, kind: 'upglow' }); },
    m(name, x, y, s = 1, turn = 0, base = 1, ...t) { const col = {}; for (const q of t) { const [a, b] = String(q).split('='); if (b?.startsWith('#')) col[a] = b; } model(name, x, y, s, turn, col, { base: !!base }); },
    trail(x0, y0, x1, y1, w, c) { const L = hypot(x1 - x0, y1 - y0) * U, r = w * U, geo = new THREE.LatheGeometry(new THREE.SplineCurve([[0, L * 1.05], [r * .55, L * 1.03], [r, L * .97], [r * .8, L * .75], [r * .4, L * .4], [.004, 0]].map(a => new THREE.Vector2(...a))).getPoints(40).map(a => a.setX(max(0, a.x))).reverse(), 24), m = put(geo, tint(c, 'glow'), X(x0), Y(y0), .25); m.rotation.z = Math.atan2(Y(y1) - Y(y0), x1 * U - x0 * U) - PI / 2; lift((a, b) => hypot(a - x1, b - y1) < w, .3); T.vec = [x1 - x0, y1 - y0]; },
    lamp(x, y, c = '#ffb060', e = 60) { bank(X(x), Y(y), front(x, y, 4) + 1, c, e * .07); },
  };
  const PIV = { ground: 0, flat: 0, layers: 0, line: 0, p: 0, up: 0, hue: 0, wave: 0, stars: 0, dots: 0, rain: 0, trail: 0 };
  for (const tok of spec.split(' ; ')) {
    const s = tok.trim(), i = s.indexOf(':'), k = i < 0 ? s : s.slice(0, i), rest = i < 0 ? '' : s.slice(i + 1); if (k === 'bg') { bg = rest; continue; }
    const cutAt = n => { const a = []; let r = rest; while (n--) { const j = r.indexOf(','); a.push(r.slice(0, j)); r = r.slice(j + 1); } return [...a, r]; };
    const a = k === 'line' ? cutAt(2).map((q, j) => j === 1 ? +q : q) : ['p', 'up', 'hue'].includes(k) ? cutAt(1) : rest.split(',').map(q => q === '' ? undefined : /^-?\d*\.?\d+$/.test(q) ? +q : q);
    T = new Toy(k); S[k](...a); const me = T; k === 'm' ? me.seal(a[1], a[2]) : ['line', 'p', 'up', 'hue', 'trail'].includes(k) ? me.seal() : k in PIV ? me.seal(32, 32) : me.seal(a[0], a[1]); Object.keys(pal).forEach(q => delete pal[q]); g.add(me); (o[k] ||= []).push(me); all.push(me);
  }
  // چمن روی زمین‌های سبز
  for (const [y, c, z, tok] of grow) { const list = []; for (let i = 0; i < 400 && list.length < 64; i++) { const x = rv(i, 1) * 64, b = y + 2 + rv(i, 2) * (62 - y), k = ix(b) * R + ix(x); if (abs(H[k] - (z + (G(ix(b)) - y) * U / TE)) < .02 && !laid[k]) { v3.set(X(x), Y(b), wrapAt(y, z, b)).applyAxisAngle(new THREE.Vector3(1, 0, 0), -EL); list.push([v3.x, v3.y, v3.z, 1.3 + rv(i, 3)]); } } if (list.length) { const q = scatter('grass', list, { leaf: c }, { tilt: .3 }); q.rotation.x = EL; q.traverse(e => { e.castShadow = false; }); tok.children[0].add(q); q.traverse(e => { if (e.isMesh) { tok.mats.push(e.material); e.material.userData.c = e.material.color.clone(); e.material.userData.o = 1; } }); } }
  while (lights.length < 2) { const l = new THREE.PointLight('#fff', 0, 9, 1.6); g.add(l); lights.push(l); }
  return { g, o, all, bg };
}
const wrapAt = (y0, z0, y) => z0 + (y - y0) * U / TE;

/* نقطه‌ای روی خط شکستهٔ نرم */
export const road = (P, u) => { const f = clamp(u) * (P.length - 1), i = min(P.length - 2, Math.floor(f)), k = f - i, a = P[max(0, i - 1)], b = P[i], c = P[i + 1], d = P[min(P.length - 1, i + 2)]; return [0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * k + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * k * k + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * k ** 3)); };

/* حرکت همیشگی هر تکه، حتی اگر داستان کارت چیزی برایش نگفته باشد. D = طول چرخه به ثانیه */
export function idle(q, t, D, dt, i) {
  const n = hz => max(1, round(hz * D)), ph = rv(i, 7), k = q.kind;
  if (q.inst && !q.twinkle && !q.rain) q.told = false;
  if (q.twinkle) q.each((j, u) => [1 + rv(j, 1) * 62, 1 + rv(j, 2) * 62, (.018 + .03 * rv(j, 3)) * (.65 + .5 * sn(t, n(.25 + .3 * rv(j, 5)), rv(j, 4)))]);
  else if (q.rain) fall(q, t, n(1.5));
  else if (q.sea) q.mv(-32 * fr(t * n(.09) + ph * .3), .5 * sn(t, n(.2), ph));
  else if (k === 'cloud') q.mv(.8 * sn(t, n(.1), ph), .35 * sn(t, n(.2), ph + .2)); else if (k === 'flame') q.sc(1 + .05 * sn(t, n(2.3), ph), 1 + .09 * sn(t, n(1.7), ph + .3) + .05 * sn(t, n(3.1), ph), q.cx, q.cy + 11);
  else if (k === 'bee') { q.mv(0, .6 * sn(t, n(.8))); } else if (q.earth) q.earth.rotation.y = -2.2 + PI2 * t;
  if (q.rays) q.rays.rotation.z = PI2 * t / 3; if (q.lamp) q.lamp.intensity = q.lamp.userData.e * (1 + .12 * sn(t, n(2.2), ph));
  if (q.wings) q.wings.forEach((w, j) => { w.rotation.z = (j ? -.35 : .45) + .4 * sn(t, n(7), j * .5); });
  const p = q.pet; if (!p || q.still) return; const T = t * D, a = PI2 * n(1.25) * t + ph * 6;
  if (q.name === 'bird' || q.name === 'ptero') p.flap(a, .8); else if (q.name === 'butterfly') p.flap(a, .75, .35); else if (q.name === 'clownfish' || q.name === 'tang') p.swim(a, 1); else if (q.name === 'ichthyo') p.swim(PI2 * n(.7) * t, .9); else if (q.name === 'turtle') p.paddle(PI2 * n(.35) * t);
  else if (q.name === 'caterpillar') Object.values(p.b).forEach((b, j) => { b.rotation.z = .16 * sn(t, n(.5), -j * .14) * (j ? 1 : 0); }); else if (p.legs?.length) p.live(dt, T, {});
}
export function fall(q, t, n, len = 26) { const [x, y, c] = q.rain; q.each((j) => { const u = fr(t * n + rv(j, 1)), col = j % c, r = floor3(j / c); return [x + col * 6 + rv(j, 2) * 4 - u * len * .33 + 3, y - 4 + r * 3 + u * len, min(1, 6 * u, 6 * (1 - u)) * (1 - r * .15), rv(j, 3) * .7]; }); }
const floor3 = Math.floor;
