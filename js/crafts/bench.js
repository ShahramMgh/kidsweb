// میز کارگاه: زبان کوچکی برای نوشتن کاردستی‌ها. هر گام خط زمانی خودش را دارد و همیشه می‌شود از نو دیدش.
import { THREE, mat, mesh, group, ball, clamp, smooth, glow, reseed, rnd } from '../kit.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export { THREE, mat, mesh, group, ball, clamp, smooth, glow, rnd };
export const { sin, cos, PI } = Math, TAU = PI * 2;
const V = (a, b, c) => new THREE.Vector3(a, b, c), D2 = THREE.DoubleSide;

/* ---------- جنس‌ها ---------- */
export const paper = (c, o = {}) => mat(c, { side: D2, roughness: .86, ...o });
export const clear = (c = '#d8f1f7', opacity = .26) => { const m = new THREE.MeshStandardMaterial({ color: c, transparent: true, opacity: opacity * .62, roughness: .1, side: D2, depthWrite: false, envMapIntensity: .8 }); m.userData.glass = 1; return m; };
export const liquid = (c, opacity = .9) => new THREE.MeshStandardMaterial({ color: c, transparent: true, opacity, roughness: .16, envMapIntensity: .55 });
const M = m => m?.isMaterial ? m : paper(m || '#fff');

/* ---------- شکل‌های آماده؛ یک واحد حدود ۵ سانتی‌متر ---------- */
export const at = (o, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; };
export const sheet = (w, d, c, th = .035) => mesh(new RoundedBoxGeometry(w, th, d, 2, Math.min(.015, th / 2.1)), M(c));
export const brick = (w, h, d, c, r = .05) => mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), M(c));
export const disc = (r, c, h = .05, n = 48) => mesh(new THREE.CylinderGeometry(r, r, h, n), M(c));
export const rod = (l, r, c, n = 14) => mesh(new THREE.CylinderGeometry(r, r, l, n), M(c));
export const spin = (pts, c, n = 56) => mesh(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), n), M(c));
export const tube = (r, h, c, t = .05) => spin([[r, 0], [r, h], [r - t, h], [r - t, 0], [r, 0]], c);
export const cup = (r0, r1, h, c, t = .05) => spin([[0, 0], [r0, 0], [r1, h], [r1 - t, h], [r0 - t, t], [0, t]], c);
export const funnel = (r, h, c, open = true) => mesh(new THREE.ConeGeometry(r, h, 48, 1, open), M(c));
export const dome = (r, c, a = PI / 2) => mesh(new THREE.SphereGeometry(r, 48, 24, 0, TAU, 0, a), M(c));
export const plate = (r, c) => spin([[0, .03], [r * .68, .03], [r * .8, .12], [r, .2], [r, .23], [r * .79, .16], [r * .67, .07], [0, .07]], c);
export const hoop = (r, t, c) => mesh(new THREE.TorusGeometry(r, t, 12, 56), M(c));
export const bottle = (c = clear(), r = .72, h = 3) => spin([[0, 0], [r * .9, 0], [r, .1], [r, h * .62], [r * .85, h * .74], [r * .36, h * .9], [r * .34, h], [r * .3, h]], c);
export const jar = (r = 1, h = 2.2, c = clear()) => spin([[0, .02], [r * .94, .02], [r, .1], [r, h * .86], [r * .88, h * .93], [r * .88, h], [r * .83, h]], c);
export const fill = (r, h, c, y = .06) => { const m = mesh(new THREE.CylinderGeometry(r, r, h, 48), liquid(c)); m.geometry.translate(0, h / 2, 0); m.position.y = y; return m; };
export const line = (pts, r, c, closed = false) => { const cv = new THREE.CatmullRomCurve3(pts.map(p => V(...p)), closed, 'centripetal'); return mesh(new THREE.TubeGeometry(cv, Math.max(16, pts.length * 10), r, 10, closed), M(c)); };
export const rope = (pts, r, c) => { const m = M(c), g = group(line(pts, r, m)); for (const p of [pts[0], pts.at(-1)]) g.add(ball(r, m, ...p, 1)); return g; };
export const blob = (r, c, sx = 1, sy = 1, sz = 1) => { const b = ball(r, M(c), 0, 0, 0); b.geometry.scale(sx, sy, sz); b.geometry.computeVertexNormals(); return b; };
export const card = (pts, c, th = .035) => { const s = pts instanceof THREE.Shape ? pts : new THREE.Shape(pts.map(p => new THREE.Vector2(...p))), g = new THREE.ExtrudeGeometry(s, { depth: th, bevelEnabled: false, curveSegments: 24 }); g.translate(0, 0, -th / 2); return mesh(g, M(c)); };
export const flat = o => { o.geometry.rotateX(-PI / 2); return o; }; // کاغذ ایستاده را روی میز می‌خواباند
export const ngon = (r, n, a0 = PI / 2, r2) => Array.from({ length: r2 ? n * 2 : n }, (_, i) => { const k = r2 ? n * 2 : n, a = a0 + i / k * TAU, q = r2 && i % 2 ? r2 : r; return [cos(a) * q, sin(a) * q]; });
export const leafPts = (l, w) => { const a = []; for (let i = 0; i <= 14; i++) a.push([sin(i / 14 * PI) ** .85 * w, i / 14 * l]); for (let i = 13; i > 0; i--) a.push([-(sin(i / 14 * PI) ** .85) * w, i / 14 * l]); return a; };
export const heartPts = s => Array.from({ length: 40 }, (_, i) => { const a = i / 40 * TAU; return [16 * sin(a) ** 3 * s / 16, (13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a)) * s / 16]; });
/* خط شکسته با گوشه‌های تیز */
export const poly = (P, n = 9) => P.slice(1).flatMap((q, i) => Array.from({ length: n }, (_, j) => P[i].map((v, m) => v + (q[m] - v) * j / n))).concat([P.at(-1)]);
export const eye = (r = .12, white = true) => { const g = group(); if (white) g.add(blob(r, '#ffffff', 1, 1, .45)); const p = blob(r * (white ? .55 : 1), '#1c2233', 1, 1, .5); p.position.z = white ? r * .32 : 0; const h = blob(r * .16, glow('#ffffff')); h.position.set(-r * .16, r * .2, white ? r * .58 : r * .45); g.add(p, h); return g; };
export const smile = (w = .3, r = .025, c = '#1c2233') => line([[-w / 2, 0, 0], [-w / 4, -w * .22, 0], [0, -w * .3, 0], [w / 4, -w * .22, 0], [w / 2, 0, 0]], r, c);
export const many = (n, f) => Array.from({ length: n }, (_, i) => f(i, i / n * TAU));

/* ---------- ابزارها ---------- */
const TOOLS = {
  scissors() { const g = group(), st = mat('#dfe6ee', { roughness: .25, metalness: .6 }); for (const s of [-1, 1]) { const b = group(), bl = card([[0, 0], [.09, .02], [.03, .95], [0, 1]], st, .03), h = hoop(.19, .05, '#ff7a59'), n = brick(.09, .4, .06, '#ff7a59'); bl.scale.x = s; h.position.set(s * .22, -.52, 0); h.scale.y = 1.3; n.position.set(s * .08, -.18, 0); n.rotation.z = s * .4; b.add(bl, h, n); g.add(b); g['b' + s] = b; } g.bend = t => { const a = .16 + .14 * sin(t * 9); g.b1.rotation.z = -a; g['b-1'].rotation.z = a; }; const w = group(g); g.rotation.set(0, 0, -PI / 2); g.scale.setScalar(.85); w.bend = g.bend; w.lift = .1; return w; },
  pencil() { const g = group(), b = rod(1.3, .075, '#ffc24d', 6), t = funnel(.075, .2, '#f1d2a8', false), l = funnel(.026, .07, '#3a3f55', false), e = rod(.14, .078, '#ff8f9c'); b.position.y = .86; t.rotation.x = l.rotation.x = PI; t.position.y = .11; l.position.y = .035; e.position.y = 1.56; g.add(b, t, l, e); g.rotation.set(.35, 0, -.5); const w = group(g); w.lift = 0; return w; },
  glue() { const g = group(), b = rod(.75, .19, '#4db6d8'), t = rod(.18, .14, '#ffffff'), r = rod(.12, .21, '#2f8fb4'); b.position.y = .6; t.position.y = .16; r.position.y = .28; g.add(b, t, r); g.rotation.z = -.3; const w = group(g); w.lift = 0; return w; },
  brush() { const g = group(), h = rod(1.3, .045, '#c98d5a'), f = rod(.2, .06, mat('#dfe6ee', { roughness: .3, metalness: .5 })), t = blob(.085, '#ff8f5a', 1, 2, 1); h.position.y = 1.05; f.position.y = .36; t.position.y = .16; g.add(h, f, t); g.rotation.set(.3, 0, -.5); const w = group(g); w.tip = t; w.lift = 0; return w; },
};

/* ---------- تای کاغذ: چندضلعی‌ها واقعاً از روی خط تا بریده و برگردانده می‌شوند ---------- */
const Z = .007;
class Fold {
  constructor(k, { w = 4, h = w, front = '#ff8a5c', back = '#fffaf0', diamond = false }) {
    this.k = k; this.g = group(); this.g.rotation.x = -PI / 2; this.g.position.y = .02; this.ops = []; this.C = [new THREE.Color(front), new THREE.Color(back)]; this.m = paper('#ffffff', { vertexColors: true });
    let p = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]]; if (diamond) { const r = w / Math.SQRT2; p = [[0, -r], [r, 0], [0, r], [-r, 0]]; }
    this.L = [{ p, up: false }]; this.push(this.L, [], null); // روی رنگی پایین است
  }
  sheetOf(L, all = L) {
    const pos = [], col = [], nor = [], e = []; for (const l of L) { const z = (all.indexOf(l) + 1) * Z, P = l.p; for (const s of [1, -1]) { const c = this.C[(s > 0) === l.up ? 0 : 1]; for (let i = 1; i < P.length - 1; i++) for (const q of s > 0 ? [P[0], P[i], P[i + 1]] : [P[0], P[i + 1], P[i]]) { pos.push(q[0], q[1], z + s * .001); nor.push(0, 0, s); col.push(c.r, c.g, c.b); } } P.forEach((q, i) => { const r = P[(i + 1) % P.length]; for (const s of [1, -1]) e.push(q[0], q[1], z + s * .0025, r[0], r[1], z + s * .0025); }); }
    const g = group(); if (!L.length) return g; const b = new THREE.BufferGeometry(); for (const [n, a] of [['position', pos], ['normal', nor], ['color', col]]) b.setAttribute(n, new THREE.Float32BufferAttribute(a, 3)); const m = new THREE.Mesh(b, this.m); m.castShadow = m.receiveShadow = true; const lb = new THREE.BufferGeometry(); lb.setAttribute('position', new THREE.Float32BufferAttribute(e, 3)); g.add(m, new THREE.LineSegments(lb, new THREE.LineBasicMaterial({ color: '#3b2f4a', transparent: true, opacity: .38 }))); return g;
  }
  push(still, move, set, o = {}) { const A = this.sheetOf(still, this.L), B = this.sheetOf(move, this.L), G = group(A, B); B.matrixAutoUpdate = false; if (o.crease) G.add(o.crease); G.visible = false; this.g.add(G); this.ops.push({ G, B, set, crease: o.crease, tr: set ? this.k.time(o) : { step: -9, at: 0, d: 1 } }); return this; }
  split(a, b, mv) { // نیم‌صفحه‌ای که mv در آن است حرکت می‌کند
    if ((b[0] - a[0]) * (mv[1] - a[1]) - (b[1] - a[1]) * (mv[0] - a[0]) < 0) [a, b] = [b, a];
    const s = q => ((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0])) / Math.hypot(b[0] - a[0], b[1] - a[1]), half = (P, sg) => { const out = []; P.forEach((q, i) => { const r = P[(i + 1) % P.length], u = s(q) * sg, v = s(r) * sg; if (u >= -1e-6) out.push(q); if ((u > 1e-6 && v < -1e-6) || (u < -1e-6 && v > 1e-6)) { const t = u / (u - v); out.push([q[0] + (r[0] - q[0]) * t, q[1] + (r[1] - q[1]) * t]); } }); return out; }, area = P => Math.abs(P.reduce((x, q, i) => { const r = P[(i + 1) % P.length]; return x + q[0] * r[1] - r[0] * q[1]; }, 0)) / 2;
    return { a, b, s, cut: P => [half(P, 1), half(P, -1)].map(x => x.length > 2 && area(x) > 1e-4 ? x : null) };
  }
  /* تا از روی خط a-b. n: چند لایهٔ رویی، under: به پشت، deg: زاویهٔ پایانی */
  fold(a, b, mv, { n = 99, under = false, deg = 180, ...o } = {}) {
    const c = this.split(a, b, mv), still = [], move = [], out = []; let left = n;
    for (const l of [...this.L].reverse()) { const [x, y] = c.cut(l.p); if (x && left > 0) { left--; if (y) { const q = { p: y, up: l.up }; still.unshift(q); out.unshift(q); } const q = { p: x, up: l.up }; move.unshift(q); out.unshift(q); } else { still.unshift(l); out.unshift(l); } }
    this.L = out; const dx = c.b[0] - c.a[0], dy = c.b[1] - c.a[1], len = Math.hypot(dx, dy), ax = V(dx / len, dy / len, 0), h = under ? 0 : (out.length + 1) * Z, T = new THREE.Matrix4(), R = new THREE.Matrix4(), cr = [], pts = [];
    for (const l of move) l.p.forEach((q, i) => { const r = l.p[(i + 1) % l.p.length]; if (Math.abs(c.s(q)) < 1e-4) pts.push((q[0] - c.a[0]) * ax.x + (q[1] - c.a[1]) * ax.y); }); const lo = Math.min(...pts), hi = Math.max(...pts);
    const crease = group(), cm = new THREE.MeshBasicMaterial({ color: '#2f6bff' }), N = Math.max(3, Math.round((hi - lo) / .24)); for (let i = 0; i < N; i++) { const t = lo + (i + .5) / N * (hi - lo), m = new THREE.Mesh(new THREE.BoxGeometry((hi - lo) / N * .55, .035, .01), cm); m.position.set(c.a[0] + ax.x * t, c.a[1] + ax.y * t, h + .012); m.rotation.z = Math.atan2(dy, dx); crease.add(m); }
    this.push(still, move, (B, u) => { R.makeRotationAxis(ax, (under ? -1 : 1) * deg / 180 * PI * u); T.makeTranslation(c.a[0], c.a[1], h); B.matrix.copy(T).multiply(R).multiply(new THREE.Matrix4().makeTranslation(-c.a[0], -c.a[1], -h)); B.matrixWorldNeedsUpdate = true; }, { d: 1.5, ...o, crease });
    if (deg === 180) { const nx = -ax.y, ny = ax.x, ref = move.map(l => ({ p: l.p.map(q => { const k = 2 * c.s(q); return [q[0] - nx * k, q[1] - ny * k]; }).reverse(), up: !l.up })).reverse(); this.L = under ? [...ref, ...still] : [...still, ...ref]; }
    return this;
  }
  bring(p, q, o) { const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], d = [-(q[1] - p[1]), q[0] - p[0]]; return this.fold([m[0] - d[0], m[1] - d[1]], [m[0] + d[0], m[1] + d[1]], p, o); }
  flip(o) { const all = this.L, H = (all.length + 1) * Z / 2; this.push([], all, (B, u) => { B.matrix.makeTranslation(0, 0, H + sin(u * PI) * .9).multiply(new THREE.Matrix4().makeRotationY(PI * u)).multiply(new THREE.Matrix4().makeTranslation(0, 0, -H)); }, { d: 1.3, ...o }); this.L = all.map(l => ({ p: l.p.map(q => [-q[0], q[1]]).reverse(), up: !l.up })).reverse(); return this; }
  turn(deg, o) { const a = deg / 180 * PI, all = this.L; this.push([], all, (B, u) => { B.matrix.makeRotationZ(a * u); }, { d: 1.1, ...o }); this.L = all.map(l => ({ ...l, p: l.p.map(q => [q[0] * cos(a) - q[1] * sin(a), q[0] * sin(a) + q[1] * cos(a)]) })); return this; }
  /* باز کردن و پهن کردن کاغذ به شکل تازه */
  become(L, o) { const old = this.L; this.push([], old, (B, u) => { const v = Math.min(1, u * 2); B.matrix.makeScale(1 - v * .75, 1, 1); B.visible = u < .5; }, { d: .8, ...o }); this.L = L; this.push([], L, (B, u) => { B.matrix.makeScale(.25 + .75 * u, 1, 1); }, { d: .8 }); return this; }
  tick(U) { let i = 0; this.ops.forEach((o, k) => { if (k && U(o.tr) > 0) i = k; }); const nx = this.ops[i + 1]; this.ops.forEach((o, k) => { o.G.visible = k === i; if (k === i && o.set) { const u = U(o.tr); o.set(o.B, u); if (o.crease) o.crease.visible = u < .5; } }); return nx; }
}

/* ---------- میز کار: چوب واقعی (wood_table_001 از Poly Haven)، و رویش زیرانداز برش یا کاغذ نقشه ---------- */
const tex = {}, paint = (key, w, h, f) => { if (!tex[key]) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = tex[key] = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; } return tex[key]; };
const grid = (x, step, major, a, b) => { for (let i = 0; i <= 960 / step; i++) { x.strokeStyle = i % major ? a : b; x.lineWidth = i % major ? 1.5 : 2.5; x.beginPath(); x.moveTo(32 + i * step, 32); x.lineTo(32 + i * step, 736); if (i * step <= 704) { x.moveTo(32, 32 + i * step); x.lineTo(992, 32 + i * step); } x.stroke(); } };
function wood(x, w, h) { let q = 7; const R = () => (q = q * 16807 % 2147483647) / 2147483647; for (let p = 0; p < 6; p++) { const y = p * h / 6, l = 24 + R() * 7; x.fillStyle = `hsl(${20 + R() * 5} 36% ${l}%)`; x.fillRect(0, y, w, h / 6); for (let i = 0; i < 46; i++) { const yy = y + R() * h / 6, am = R() * 7; x.strokeStyle = `hsla(${16 + R() * 10} 44% ${R() > .5 ? l + 8 : l - 8}% / .28)`; x.lineWidth = .6 + R() * 1.9; x.beginPath(); for (let u = 0; u <= w; u += 32) x.lineTo(u, Math.max(y, Math.min(y + h / 6, yy + sin(u * .006 + i) * am))); x.stroke(); } x.fillStyle = 'rgba(12,5,2,.75)'; x.fillRect(0, y, w, 2.5); } x.globalCompositeOperation = 'destination-in'; const g = x.createRadialGradient(w / 2, h / 2, w * .20, w / 2, h / 2, w * .5); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }
const edge = (x, w, h) => { x.globalCompositeOperation = 'destination-in'; const g = x.createRadialGradient(w / 2, h / 2, w * .20, w / 2, h / 2, w * .5); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'source-over'; };
/* تا رسیدن عکس چوب، چوبِ نقاشی‌شده دیده می‌شود */
export const woodReady = new Promise(ok => { const i = new Image(); i.onload = () => { const t = paint('wood', 1536, 1536, wood), c = t.image, x = c.getContext('2d'); x.clearRect(0, 0, 1536, 1536); for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) { x.save(); x.translate(a * 512 + 256, b * 512 + 256); x.scale(a % 2 ? -1 : 1, b % 2 ? -1 : 1); x.drawImage(i, -256, -256, 512, 512); x.restore(); } x.globalCompositeOperation = 'screen'; x.fillStyle = 'rgb(34,34,30)'; x.fillRect(0, 0, 1536, 1536); edge(x, 1536, 1536); t.needsUpdate = true; ok(); }; i.onerror = () => ok(); i.src = new URL('../../tex/wood.webp', import.meta.url).href; });
function blueprint(x) { x.fillStyle = '#1f5aa8'; x.fillRect(0, 0, 1024, 768); grid(x, 24, 5, 'rgba(255,255,255,.10)', 'rgba(255,255,255,.26)'); x.strokeStyle = 'rgba(255,255,255,.8)'; x.lineWidth = 4; x.strokeRect(32, 32, 960, 704); x.fillStyle = '#1f5aa8'; x.fillRect(752, 616, 240, 120); x.strokeRect(752, 616, 240, 120); x.lineWidth = 2; for (const y of [656, 696]) { x.beginPath(); x.moveTo(752, y); x.lineTo(992, y); x.stroke(); } x.beginPath(); x.moveTo(872, 656); x.lineTo(872, 736); x.stroke(); x.setLineDash([16, 8, 4, 8]); x.strokeStyle = 'rgba(255,255,255,.4)'; for (const r of [120, 230]) { x.beginPath(); x.arc(512, 384, r, 0, 7); x.stroke(); } x.beginPath(); x.moveTo(70, 384); x.lineTo(954, 384); x.moveTo(512, 60); x.lineTo(512, 708); x.stroke(); x.setLineDash([]); }
function desk(pro) {
  const f = new THREE.Mesh(new THREE.PlaneGeometry(34, 34), new THREE.MeshStandardMaterial({ map: paint('wood', 1536, 1536, wood), transparent: true, roughness: .62 })); f.rotation.x = -PI / 2; f.position.y = pro ? -.03 : -.17; f.receiveShadow = true; f.renderOrder = -5;
  const m = pro ? paint('blue', 1024, 768, blueprint) : paint('mat', 1024, 768, x => { x.fillStyle = '#23696b'; x.fillRect(0, 0, 1024, 768); grid(x, 30, 4, 'rgba(255,255,255,.07)', 'rgba(255,255,255,.22)'); });
  const top = new THREE.Mesh(new THREE.PlaneGeometry(pro ? 11.6 : 9.2, pro ? 8.7 : 6.9), new THREE.MeshStandardMaterial({ map: m, roughness: pro ? .95 : .8 })); top.rotation.x = -PI / 2; top.position.y = pro ? -.004 : .001; top.receiveShadow = true; if (pro) return group(f, top); const b = brick(9.4, .16, 7.1, '#174547', .07); b.position.y = -.081; return group(f, b, top);
}

/* ---------- سازنده ---------- */
export function build(def) {
  reseed(11); const pro = def.lv === 5, g = group(desk(pro)), parts = [], steps = [], tracks = new Map(), fx = [], folds = [], loops = [], dims = []; let n = -1, cur = 0, last = 0, cam = [1.6, 5.4, 9.4], look = [0, 1, 0];
  const ends = [], snap = o => [...o.position.toArray(), o.rotation.x, o.rotation.y, o.rotation.z, ...o.scale.toArray()], put = (o, a) => { o.position.set(a[0], a[1], a[2]); o.rotation.set(a[3], a[4], a[5]); o.scale.set(a[6], a[7], a[8]); };
  const add = o => { if (!o.parent) g.add(o); return o; };
  const k = {
    g,
    time({ d = 1, w, gap = .12 } = {}) { const a = w ? last : cur; last = a; cur = Math.max(cur, a + d + gap); ends[n] = cur; return { step: n, at: a, d }; },
    step(t, d, o = {}) { n++; cur = last = 0; ends[n] = 0; if (o.cam) cam = o.cam; if (o.look) look = o.look; steps.push({ t, d, cam, look, labels: [] }); return k; },
    /* خط اندازه، مثل نقشه‌های فنی */
    dim(a, b, text) { const A = V(...a), Bv = V(...b), L = A.distanceTo(Bv), m = new THREE.MeshBasicMaterial({ color: '#ffffff' }), o = group(), d = Bv.clone().sub(A).normalize(), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d), bar = new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, L, 6), m); bar.position.y = L / 2; o.add(bar); for (const [y, r] of [[.1, PI], [L - .1, 0]]) { const c = new THREE.Mesh(new THREE.ConeGeometry(.07, .2, 10), m); c.position.y = y; c.rotation.x = r; o.add(c); } o.position.copy(A); o.quaternion.copy(q); g.add(o); dims.push([n, o]); steps[n].labels.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, text]); return k; },
    /* نام قطعه برای نقشهٔ بازشده */
    name(o, text) { parts.push({ o, name: text }); return o; },
    tag(text, x, y, z = 0) { steps[n].labels.push([x, y, z, text]); return k; },
    wait(s) { cur += s; return k; },
    in(o, { from = [0, 1.8, 0], spin: r = [0, 0, 0], ...t } = {}) { if (t.name) k.name(o, t.name); add(o); const b = snap(o), a = b.slice(); for (let i = 0; i < 3; i++) { a[i] += from[i]; a[3 + i] += r[i]; } tracks.set(o, [...(tracks.get(o) || []), { ...k.time(t), a, b, show: 1 }]); return o; },
    all(list, o = {}) { list.forEach((x, i) => { k.in(x, { d: .7, gap: -.7 + (o.each ?? .16), ...o }); }); cur += .7; ends[n] = cur; return list; },
    to(o, { p, r, s }, t) { const a = snap(o); if (p) o.position.set(...p.map((v, i) => v ?? a[i])); if (r) o.rotation.set(...r.map((v, i) => v ?? a[3 + i])); if (s) Array.isArray(s) ? o.scale.set(...s) : o.scale.setScalar(s); add(o); tracks.set(o, [...(tracks.get(o) || []), { ...k.time(t), a, b: snap(o) }]); return o; },
    /* رشد کردن از هیچ */
    grow(o, t) { add(o); const b = snap(o), a = b.slice(); a[6] = a[7] = a[8] = .01; tracks.set(o, [...(tracks.get(o) || []), { ...k.time({ d: 2, ...t }), a, b, show: 1 }]); return o; },
    out(o, { from = [0, 1.6, 0], ...t } = {}) { const a = snap(o), b = a.slice(); for (let i = 0; i < 3; i++) b[i] += from[i]; tracks.set(o, [...(tracks.get(o) || []), { ...k.time({ d: .8, ...t }), a, b, show: -1 }]); return o; },
    run(f, t) { fx.push({ ...k.time(t), f }); return k; },
    loop(f) { loops.push([n, f]); return k; },
    paper(o) { const p = new Fold(k, o); folds.push(p); return p; },
    tool(name, pts, { on = g, trail, r = .03, keep = false, closed = false, ...t } = {}) {
      const T = TOOLS[name](), cv = new THREE.CatmullRomCurve3(pts.map(p => V(...p)), closed, 'centripetal'), L = cv.getLength(), tr = k.time({ d: clamp(L * .42, 1, 3), ...t }), P = V(), Q = V(); on.add(T); T.visible = false; let ln, total, dash;
      if (trail) { const geo = new THREE.TubeGeometry(cv, 90, r, 8, closed); total = geo.index.count; ln = mesh(geo, trail, 0, 0, 0, false); on.add(ln); ln.visible = false; }
      if (name === 'scissors') { dash = group(); const N = Math.round(L / .2), dm = new THREE.MeshBasicMaterial({ color: '#ffffff' }); for (let i = 0; i < N; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.028, 8, 6), dm); m.position.copy(cv.getPointAt((i + .5) / N)); dash.add(m); } on.add(dash); }
      if (T.tip && trail) T.tip.material = M(trail);
      fx.push({ ...tr, f(u, t, live) { T.visible = live && u > 0 && u < 1; if (T.visible) { cv.getPointAt(u, P); T.position.copy(P); T.position.y += T.lift * 1; if (name === 'scissors') { cv.getTangentAt(Math.min(.999, u), Q); T.rotation.y = Math.atan2(-Q.z, Q.x); if (Math.abs(Q.y) > .7) { T.rotation.set(0, 0, Q.y > 0 ? PI / 2 : -PI / 2); } T.bend(t); } } if (ln) { ln.visible = u > .003 && (keep || (live && (name !== 'brush' || u < 1))); ln.geometry.setDrawRange(0, Math.floor(total / 6 * u) * 6); } if (dash) dash.visible = live && u > 0 && u < 1; } }); return ln || k;
    },
    cut(pts, o) { return k.tool('scissors', pts, { trail: '#4a3b44', r: .013, ...o }); }, draw(pts, c = '#2b3150', o) { return k.tool('pencil', pts, { trail: c, r: .022, keep: true, ...o }); }, paint(pts, c, o) { return k.tool('brush', pts, { trail: c, r: .05, keep: true, ...o }); }, glue(pts, o) { return k.tool('glue', pts, { trail: '#ffffff', r: .035, ...o }); },
    /* ریختن: دانه‌ها یا قطره‌ها از بالا */
    pour(a, b, c, { count = 46, size = .06, spread = .12, d = 2, ...t } = {}) { const im = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), M(c), count), X = new THREE.Matrix4(), rs = many(count, () => [rnd(-1, 1), rnd(-1, 1), rnd(.6, 1.2)]); im.frustumCulled = false; g.add(im); fx.push({ ...k.time({ d, ...t }), f(u, tm, live) { im.visible = live && u > 0 && u < 1; if (!im.visible) return; for (let i = 0; i < count; i++) { const v = (u * 1.35 - i / count) / .35, q = clamp(v), s = v > 0 && v < 1 ? size * rs[i][2] : 0; X.makeScale(s, s * 1.2, s); X.setPosition(a[0] + (b[0] - a[0]) * q + rs[i][0] * spread, a[1] + (b[1] - a[1]) * q * q, a[2] + (b[2] - a[2]) * q + rs[i][1] * spread); im.setMatrixAt(i, X); } im.instanceMatrix.needsUpdate = true; } }); return k; },
    /* بالا آمدن آب یا هر چیز پرشونده */
    rise(o, t) { add(o); const y = o.scale.y; k.run(u => { o.visible = u > .01; o.scale.y = Math.max(.001, y * u); }, { d: 2, ...t }); return o; },
  };
  def.make(k); g.traverse(o => { if (o.material?.userData?.glass) { o.renderOrder = 3; o.castShadow = false; } }); const N = steps.length; let ex = 0, base = null; const box = new THREE.Box3(), all = new THREE.Box3(), C = V();
  // نمای بازشده: هر قطعه از مرکز کار دور می‌شود، بالایی‌ها بیشتر
  const spread = () => { base = []; g.updateMatrixWorld(true); const list = [...tracks.keys()].filter(o => { for (let p = o.parent; p && p !== g; p = p.parent) if (tracks.has(p)) return false; return o.visible; }); for (const o of list) { box.setFromObject(o); if (!box.isEmpty()) { base.push([o, box.getCenter(V())]); all.union(box); } } all.getCenter(C); const H = all.max.y - all.min.y; for (const b of base) { const c = b[1], d = V((c.x - C.x) * .85, (c.y - all.min.y) * Math.min(.75, 1.9 / H) + .1, (c.z - C.z) * .95); if (Math.hypot(d.x, d.z) < .25 && d.y < .25 * H) d.y -= .05; b[2] = d; } };
  const turn = new THREE.Quaternion(), off = V();
  for (const p of parts) p.at = v => { box.setFromObject(p.o); return box.isEmpty() ? v.set(0, 0, 0) : box.getCenter(v); };
  return { g, steps, craft: def, last: N - 1, desk: 1, ends, parts, sunFrom: [-5, 11, 7], action: { label: 'دوباره نشانم بده', run: s => { s.time = 0; } },
    update(dt, t, s) {
      const U = x => { if (s.step > x.step) return 1; if (s.step < x.step) return 0; if (!s.motion) return 1; const v = clamp((s.time - .7 - x.at) / x.d); return v * v * (3 - 2 * v); };
      for (const [o, L] of tracks) { let st = L[0].a, vis = L[0].show !== 1, pop = 1; for (const x of L) { const u = U(x); if (u <= 0) break; st = u >= 1 ? x.b : x.a.map((v, i) => v + (x.b[i] - v) * u); if (x.show === 1) { vis = true; pop = Math.min(1, u * 3.5); } if (x.show === -1) { pop = 1 - u; vis = u < 1; } } put(o, st); if (pop < 1) o.scale.multiplyScalar(Math.max(.001, pop)); o.visible = vis; }
      for (const x of fx) x.f(U(x), t, s.step === x.step); folds.forEach(f => f.tick(U)); for (const [i, f] of loops) f(dt, t, s.step > i || (s.step === i && s.time > ends[i] * .8 + .7) && !s.ex, s);
      for (const [i, o] of dims) o.visible = s.step === i && !s.ex && s.time > 1.2; if (s.ex && !base) spread(); ex += ((s.ex || 0) - ex) * (1 - Math.exp(-dt * 2.6)); if (ex > .002 && base) for (const [o, , d] of base) { o.parent.getWorldQuaternion(turn).invert(); o.position.add(off.copy(d).multiplyScalar(ex).applyQuaternion(turn)); }
    } };
}
