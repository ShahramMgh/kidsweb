// مدل‌هایی که در Blender ساخته شده‌اند (blender/*.py) و حرکت نرم آن‌ها در مرورگر.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { clock, GLNOISE } from './kit.js';
import { EARTHGLSL, wireEarth } from './earth.js';

const loader = new GLTFLoader(), store = new Map(), busy = new Map();
export function loadModels(names) {
  const pic = names.includes('fern') ? frondMap() : null;
  return Promise.all([pic, ...names.filter(n => !store.has(n)).map(n => {
    if (!busy.has(n)) busy.set(n, loader.loadAsync(new URL(`../models/${n}.glb`, import.meta.url).href).then(g => { store.set(n, g.scene); }).finally(() => busy.delete(n)));
    return busy.get(n);
  })]);
}
const src = n => { const s = store.get(n); if (!s) throw new Error('model not loaded: ' + n); return s; };

/* ---------- جنس‌ها ---------- */
const CELL = 'float cell(vec3 p){vec3 i=floor(p),f=fract(p);float d=9.;for(int a=-1;a<2;a++)for(int b=-1;b<2;b++)for(int c=-1;c<2;c++){vec3 g=vec3(a,b,c);float h=h3(i+g);vec3 o=g+vec3(h,fract(h*57.3),fract(h*113.7))*.8-f;d=min(d,dot(o,o));}return sqrt(d);}';
const SWAY = { leaf: [.035, .010], frond: [.12, .012], tentacle: [.10, .02], plant: [.03, .004], petal: [.03, .004] };
const ROUGH = { hide: .62, fur: .95, gloss: .22, leaf: .7, wing: .6, coral: .72, bark: .9, rock: .88, roof: .7, wall: .85, frond: .7, hair: .5, shirt: .85, skin: .62, coat: .75, bone: .6, tentacle: .4 };
const REAL = { rock: [3, .8, .9], bark: [5, 1.5, 1] }; // جنس‌هایی که بافت Poly Haven می‌گیرند: [لایه، ریزی، شدت]
let frond = null; // برگ بی‌عکس دیده نمی‌شود؛ پس عکسش همراه مدل بار می‌شود
const frondMap = () => frond ||= new Promise(ok => { const t = new THREE.TextureLoader().load(new URL('../tex/fern.webp', import.meta.url).href, ok, undefined, () => ok(t)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; frondTex = t; });
let frondTex = null;
export function skinOf(kind, tint = '#ffffff', o = {}) {
  if (kind === 'frond') { o = { map: (frondMap(), frondTex), alphaTest: .4, ...o }; tint = new THREE.Color(tint).multiplyScalar(2.6); }
  const real = REAL[kind], thin = kind === 'frond' || kind === 'leaf' || kind === 'petal' || kind === 'wing', m = new THREE.MeshStandardMaterial({ color: tint, vertexColors: true, roughness: ROUGH[kind] ?? .75, envMapIntensity: kind === 'gloss' ? 1.5 : .9, side: thin ? THREE.DoubleSide : THREE.FrontSide, ...o }), sw = SWAY[kind];
  m.name = kind;
  m.onBeforeCompile = sh => {
    sh.uniforms.uT = clock; if (real) wireEarth(sh);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;uniform float uT;' + (real ? 'varying vec3 vNo;' : '')).replace('#include <begin_vertex>', `#include <begin_vertex>
      vO=position;${real ? 'vNo=normal;' : ''}${sw ? `vec3 ip=modelMatrix[3].xyz;
      #ifdef USE_INSTANCING
      ip+=instanceMatrix[3].xyz;
      #endif
      float hy=max(0.,position.y),g=.6+.4*sin(uT*.43+ip.x*.35);transformed.xz+=hy*hy*${sw[0].toFixed(3)}*g*vec2(sin(uT*1.25+ip.x*1.3+ip.z*.7),cos(uT*1.05+ip.z*1.4));transformed+=${sw[1].toFixed(3)}*hy*vec3(sin(uT*4.1+position.z*17.+ip.x),sin(uT*3.7+position.x*19.),cos(uT*4.4+position.y*15.));` : ''}`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;uniform float uT;' + GLNOISE + (kind === 'hide' ? CELL : real ? EARTHGLSL : ''))
      .replace('#include <color_fragment>', `#include <color_fragment>
        ${kind === 'hide' ? 'float ce=cell(vO*13.),nf=n3(vO*6.);diffuseColor.rgb*=.80+.20*smoothstep(.75,.25,ce)+.16*nf;' : real ? `vec3 en=earthen(diffuseColor.rgb,vO,${real[1].toFixed(2)},${real[0].toFixed(1)},${real[2].toFixed(2)});` : kind === 'gloss' || kind === 'wing' ? '' : 'float nf=n3(vO*19.);diffuseColor.rgb*=.90+.18*nf;'}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        ${thin ? 'normal*=faceDirection;' : ''}${kind === 'hide' ? 'normal=bumpN(-vViewPosition,normal,-ce*.011+nf*.012,faceDirection);' : kind === 'frond' ? 'normal=normalize(vNormal);' : real ? 'normal=normalize(normal+normalMatrix*en*1.2);' : ''}`)
      .replace('#include <opaque_fragment>', `${kind === 'hide' || kind === 'fur' || kind === 'skin' || kind === 'coat' ? 'float rl=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.);outgoingLight+=diffuseColor.rgb*rl*.55;' : ''}${thin && kind !== 'wing' ? 'outgoingLight+=diffuseColor.rgb*vec3(.10,.12,.03);' : ''}
        float mx=max(max(outgoingLight.r,outgoingLight.g),outgoingLight.b);if(mx>.6)outgoingLight*=(.6+.46*(1.-exp(-(mx-.6)/1.05)))/mx;
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'zr-m-' + kind; return m;
}
const flat = n => { const out = []; src(n).traverse(o => { if (o.isMesh) out.push([o.geometry, o.material.name]); }); return out; };
export const parts = flat;
/* ماکت ساکن؛ tint = { جنس: رنگ یا متریال } */
export function prop(name, tint = {}) {
  const g = new THREE.Group();
  for (const [geo, k] of flat(name)) { const t = tint[k], m = new THREE.Mesh(geo, t?.isMaterial ? t : skinOf(k, t)); m.castShadow = m.receiveShadow = true; g.add(m); }
  return g;
}

/* ---------- جانور استخوان‌دار ---------- */
const V = () => new THREE.Vector3(), a0 = V(), a1 = V(), M0 = new THREE.Matrix4(), M1 = new THREE.Matrix4(), Q0 = new THREE.Quaternion(), { sin, cos, PI, hypot, atan2, max, min, abs } = Math;
const ease = u => u * u * (3 - 2 * u), damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), wrap = a => atan2(sin(a), cos(a)), lim = (v, a, b) => min(b, max(a, v));
export class Beast extends THREE.Group {
  constructor(name, tint = {}) {
    super(); const c = clone(src(name)), info = {}; this.b = {}; this.kind = name; this.mats = {};
    c.traverse(o => { if (o.isBone || (!o.isMesh && o !== c && !o.userData.legs)) this.b[o.name] = o; if (o.userData?.legs || o.userData?.wings || o.userData?.swim) Object.assign(info, o.userData); if (o.isMesh) { const k0 = o.material.name, k = name === 'ichthyo' && k0 === 'hide' ? 'skin' : k0; o.material = this.mats[k] ??= skinOf(k, tint[k]); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; } });
    this.add(c); this.info = info; this.rest = {}; this.updateMatrixWorld = this.updateMatrixWorld.bind(this);
    for (const [k, o] of Object.entries(this.b)) this.rest[k] = o.position.clone();
    const abso = n => { const p = V(); for (let o = this.b[n]; o && this.b[o.name]; o = o.parent) p.add(this.rest[o.name]); return p; };
    const L = info.legs || []; this.legs = [];
    L.forEach((l, i) => ['L', 'R'].forEach((s, k) => {
      const [A, B, C, D] = l.slice(0, 4).map(n => this.b[n + s]), [a, b, c2, d] = l.slice(0, 4).map(n => abso(n + s)), an = (p, q) => atan2(q.y - p.y, q.x - p.x), len = (p, q) => hypot(q.x - p.x, q.y - p.y);
      this.legs.push({ A, B, C, D, a, d, w1: an(a, b), w2: an(b, c2), l1: len(a, b), l2: len(b, c2), mx: c2.x - d.x, my: c2.y - d.y, bend: Math.sign((b.x - a.x) * (c2.y - a.y) - (b.y - a.y) * (c2.x - a.x)) || 1, off: L.length === 1 ? k * .5 : [[0, .5], [.75, .25]][i][k], foot: null, from: V(), swing: false, u: 0 });
    }));
    this.size = this.legs.length ? this.legs[0].a.y : 1; this.phase = Math.random(); this.speed = 0; this.turn = 0; this.look = [0, 0]; this.roar = 0; this.wink = 1 + Math.random() * 3; this.seed = Math.random() * 9; this.last = null;
  }
  blink(dt, wide = 0) { this.wink -= dt; if (this.wink < -.16) this.wink = 1.6 + Math.random() * 3.6; const k = this.wink < 0 ? sin(-this.wink / .16 * PI) : 0, r = .12 + 1.15 * k - .2 * wide; if (this.b.lidL) { this.b.lidL.rotation.x = r; this.b.lidR.rotation.x = -r; } }
  /* ground(x,z) بلندی زمین در مختصات والد است؛ gaze نقطه‌ای در مختصات والد */
  live(dt, t, { ground = () => this.position.y, gaze = null, pace = 1 } = {}) {
    const b = this.b, S = this.scale.x, two = this.legs.length === 2, r = sin(min(1, this.roar * 1.3) * PI / 2), T = t + this.seed; this.roar = max(0, this.roar - dt * .75);
    const p = this.position, ry = this.rotation.y; let v = 0, w = 0;
    if (this.last && dt > 0) { v = hypot(p.x - this.last[0], p.z - this.last[1]) / dt; w = wrap(ry - this.last[2]) / dt; if (v > 30 * S) { v = 0; this.legs.forEach(l => { l.foot = null; }); } }
    this.last = [p.x, p.z, ry]; this.speed = damp(this.speed, v, 6, dt); this.turn = damp(this.turn, w, 4, dt);
    const stride = this.size * S * (two ? 1.15 : .95), go = min(1, this.speed / (stride * .35)); let rate = this.speed / stride;
    this.updateMatrix(); M0.copy(this.matrix).invert();
    if (rate < .5 && this.legs.some(l => l.foot && (l.swing || a0.copy(l.d).setY(0).applyMatrix4(this.matrix).sub(l.foot).setY(0).length() > .12 * this.size * S))) rate = .5; // پاها را جمع کن
    this.phase += dt * rate * pace; const f = this.phase * 2 * PI;
    // تنه، گردن و دم: هر مهره کمی دیرتر از مهرهٔ قبلی حرکت می‌کند
    const bob = go * .035 * this.size, P = b.pelvis; P.position.copy(this.rest.pelvis); P.position.y += bob * cos(f * (two ? 2 : 4)) - bob * .8 + .008 * this.size * sin(T * 1.7) - r * .03 * this.size;
    if (two) P.position.z += go * .05 * this.size * sin(f); P.rotation.set(go * .05 * sin(f), go * .07 * cos(f), (two ? -.03 * go : 0) + r * (two ? .13 : .05) + .008 * sin(T * 1.1));
    if (b.chest) { b.chest.rotation.set(-go * .05 * sin(f), -go * .08 * cos(f) + this.turn * .12, r * .06 + .012 * sin(T * 1.7)); b.chest.scale.setScalar(1 + .012 * sin(T * 1.7)); }
    let yaw = .28 * sin(T * .37) + .16 * sin(T * .83), pit = .07 * sin(T * .61);
    if (gaze) { a0.copy(gaze).applyMatrix4(M0); const n = this.info.neck, h = b[n[n.length - 1]]; let hx = 0, hy = 0; for (let o = h; o && this.b[o.name]; o = o.parent) { hx += this.rest[o.name].x; hy += this.rest[o.name].y; } yaw = yaw * .25 + lim(atan2(-a0.z, a0.x - hx), -1.1, 1.1); pit = lim(atan2(a0.y - hy, hypot(a0.x - hx, a0.z)), -.5, .5) * .8; }
    this.look[0] = damp(this.look[0], yaw * (1 - r * .7) + this.turn * .3, 3.2, dt); this.look[1] = damp(this.look[1], pit + r * (this.info.trunk ? .3 : .32), 4.5, dt);
    const N = this.info.neck, k = 1 / N.length; N.forEach((n, i) => b[n].rotation.set(0, this.look[0] * k + .03 * sin(T * .9 - i * .7), this.look[1] * k + go * .03 * sin(f * (two ? 2 : 4) - 1 - i * .5)));
    (this.info.tail || []).forEach((n, i) => { const q = b[n].rotation, h = this.kind === 'mammoth'; q.y = h ? 0 : (.05 + .03 * i) * sin(T * .9 - i * .75) + go * .10 * sin(f - .8 - i * .7) - lim(this.turn, -1.5, 1.5) * .16; q.z = .025 * sin(T * .7 - i * .6) + r * .05 + go * .02 * sin(f * 2 - i); if (h) q.x = .3 * sin(T * 1.9); });
    if (b.jaw) b.jaw.rotation.z = damp(b.jaw.rotation.z, .05 - r * .52 - .03 * max(0, sin(T * .8)), 14, dt);
    if (b.armL) for (const [s, m] of [['L', 1], ['R', -1]]) { b['arm' + s].rotation.set(0, 0, .12 * sin(T * 1.3 + m) + go * .18 * sin(f + (m > 0 ? 0 : PI)) + r * .5); b['hand' + s].rotation.z = .16 * sin(T * 1.6 + m * 2) + r * .4; }
    if (b.earL) { const e = .16 * max(0, sin(T * 1.1)) + r * .5; b.earL.rotation.y = -e; b.earR.rotation.y = e; }
    if (this.info.trunk) this.info.trunk.forEach((n, i) => { b[n].rotation.set(.13 * sin(T * .8 - i * .6), 0, .10 * sin(T * 1.05 - i * .8) + r * [.75, .75, .55, .4][i]); });
    this.blink(dt, r);
    // پاها: هر پا تا وقتی روی زمین است تکان نمی‌خورد
    const sw = two ? .42 : .3, fx = cos(ry), fz = -sin(ry), T1 = rate > 1e-4 ? 1 / rate : 0; P.updateMatrix(); b.chest?.updateMatrix();
    for (const l of this.legs) {
      const home = a0.copy(l.d).setY(0).applyMatrix4(this.matrix), u = (((this.phase + l.off) % 1) + 1) % 1; if (!l.foot) l.foot = home.clone().setY(ground(home.x, home.z)); const was = l.swing; l.swing = u < sw && rate > 1e-4;
      if (l.swing) {
        if (!was) l.from.copy(l.foot); const q = u / sw, lead = this.speed * (T1 * (1 - sw) * .5 + (sw - u) * T1); home.x += fx * lead; home.z += fz * lead; const e = ease(q); l.foot.x = l.from.x + (home.x - l.from.x) * e; l.foot.z = l.from.z + (home.z - l.from.z) * e; l.foot.y = l.from.y + (ground(home.x, home.z) - l.from.y) * e + sin(PI * q) * this.size * S * (two ? .16 : .11) * (.4 + .6 * go); l.u = sin(PI * q);
      } else l.u = damp(l.u, 0, 12, dt);
      M1.copy(P.matrix); if (l.A.parent === b.chest) M1.multiply(b.chest.matrix); const pz = P.rotation.z + (l.A.parent === b.chest ? b.chest.rotation.z : 0), tgt = a1.copy(l.foot).applyMatrix4(M0); const rel = (tgt.x - l.d.x) / this.size; tgt.y += l.d.y; tgt.applyMatrix4(M1.invert());
      const H = l.A.position, dy = tgt.y - H.y, dz = tgt.z - H.z, side = atan2(-dz, -dy), side0 = atan2(-(l.d.z - l.a.z), l.a.y - l.d.y), X = tgt.x - H.x, Y = -hypot(dy, dz);
      // پاشنه در پایان گام بلند می‌شود
      const tilt = lim(-max(0, -rel) * 1.1 - l.u * .55 * go + max(0, rel) * .25, -.9, .4) - pz * .5, ax = X + l.mx * cos(tilt) - l.my * sin(tilt), ay = Y + l.mx * sin(tilt) + l.my * cos(tilt), D = lim(hypot(ax, ay), abs(l.l1 - l.l2) + .01, (l.l1 + l.l2) * .998), base = atan2(ay, ax), A = Math.acos(lim((l.l1 * l.l1 + D * D - l.l2 * l.l2) / (2 * l.l1 * D), -1, 1)), n1 = base - l.bend * A, kx = l.l1 * cos(n1), ky = l.l1 * sin(n1), n2 = atan2(D * sin(base) - ky, D * cos(base) - kx), th = wrap(n1 - l.w1), sh = wrap(n2 - l.w2);
      l.A.rotation.set(side - side0, 0, th); l.B.rotation.z = wrap(sh - th); l.C.rotation.z = wrap(tilt - sh); l.D.rotation.z = -tilt - pz - l.u * .5 * go;
    }
  }
  flap(ph, amp = 1, lift = .12) { for (const [s, m] of [['L', -1], ['R', 1]]) { const b = this.b; if (b['w1' + s]) { b['w1' + s].rotation.x = m * (lift + amp * .62 * sin(ph)); b['w2' + s].rotation.x = m * (-.08 + amp * .7 * sin(ph - 1.15)); b['w2' + s].rotation.y = -m * amp * .22 * max(0, cos(ph)); } else { b['w' + s].rotation.x = m * (lift + amp * sin(ph)); b['h' + s].rotation.x = m * (lift + amp * .9 * sin(ph - .35)); } } if (this.b.body && this.info.wings) this.b.body.position.y = this.rest.body.y - amp * .09 * sin(ph - .3); }
  swim(ph, amp = 1, turn = 0) { const n = this.info.swim, b = this.b; n.forEach((k, i) => { b[k].rotation.y = amp * (.16 + .16 * i) * sin(ph - i * .95) + turn * .25; }); if (b.head) b.head.rotation.y = -amp * .06 * sin(ph + .6) - turn * .3; for (const [s, m] of [['L', 1], ['R', -1]]) if (b['fin' + s]) b['fin' + s].rotation.set(m * .28 * sin(ph * .45), m * (.25 + .3 * sin(ph * .7 + m)), 0); }
  paddle(ph) { for (const [s, m] of [['L', -1], ['R', 1]]) { const b = this.b, q = sin(ph); b['fA' + s].rotation.set(m * (.12 + .55 * q), m * -.25 * cos(ph), .35 * cos(ph)); b['fB' + s].rotation.set(m * .5 * sin(ph - .9), 0, .2 * cos(ph - .6)); b['hA' + s].rotation.set(m * .14 * sin(ph * .5), 0, .18 * sin(ph * .5 + m)); } this.b.head.rotation.set(0, .18 * sin(ph * .23), .08 * sin(ph - .7)); this.b.body.position.y = -.035 * sin(ph - .3); }
}

/* کودک: نفس می‌کشد، پلک می‌زند، سر می‌چرخاند. رویش به +z است */
export class Child extends THREE.Group {
  constructor(shirt = '#f2b233') { super(); this.k = new Beast('child', { shirt }); this.k.rotation.y = -PI / 2; this.add(this.k); this.t0 = 0; this.cheer = 0; this.wave = 0; this.gazeY = 0; this.up = 0; }
  updateMatrixWorld(f) {
    const t = clock.value, dt = min(.1, t - this.t0); if (dt > 0) {
      this.t0 = t; const b = this.k.b, T = t + this.k.seed, c = this.up = damp(this.up, this.cheer, 7, dt), w = this.wv = damp(this.wv || 0, this.wave, 5, dt); this.k.blink(dt); b.spine.scale.setScalar(1 + .012 * sin(T * 2)); b.hips.rotation.set(.035 * sin(T * .7), 0, 0); b.spine.rotation.set(-.05 * sin(T * .7), .10 * sin(T * .45), c * -.08); b.head.rotation.set(.05 * sin(T * .55 + 1), .35 * sin(T * .31) * sin(T * .17 + 2) + this.gazeY, .05 * sin(T * .8) + c * .18);
      for (const [s, m] of [['L', 1], ['R', -1]]) { const W = s === 'R' ? w : 0, up = max(c, W); b['armA' + s].rotation.set(-m * (.05 + .04 * sin(T * 1.4 + m) + up * 2.35 + W * .22 * sin(t * 9)), 0, .08 * sin(T * .9 + m)); b['armB' + s].rotation.set(-m * (up * .35 + W * .3 * sin(t * 9 - .6)), 0, .22 + .06 * sin(T + m)); }
      b.lAL.rotation.x = -b.hips.rotation.x; b.lAR.rotation.x = -b.hips.rotation.x;
    } super.updateMatrixWorld(f);
  }
}

/* ---------- چیدن انبوه: درخت، گل، سنگ ---------- */
const hash = (x, y) => { const s = sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
/* list = [[x,y,z,s], ...]؛ tint مثل prop. set(f) اندازهٔ هر کدام را تغییر می‌دهد */
export function scatter(name, list, tint = {}, { tilt = .12, vary = ['leaf'], colors } = {}) {
  const g = new THREE.Group(), n = list.length, d = new THREE.Object3D(), c = new THREE.Color();
  const ms = flat(name).map(([geo, k]) => { const m = new THREE.InstancedMesh(geo, skinOf(k, tint[k]), n); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; if (vary.includes(k)) for (let i = 0; i < n; i++) m.setColorAt(i, colors ? c.set(colors[i % colors.length]) : c.setRGB(.84 + .38 * hash(i, 3), .86 + .28 * hash(i, 5), .78 + .32 * hash(i, 9))); g.add(m); return m; });
  g.set = f => { list.forEach((p, i) => { const s = max(.0001, (p[3] ?? 1) * f(i, p)); d.position.set(p[0], p[1], p[2]); d.rotation.set((hash(i, 1) - .5) * tilt, i * 1.7, (hash(i, 2) - .5) * tilt); d.scale.set(s, s * (.88 + .3 * hash(i, 4)), s); d.updateMatrix(); ms.forEach(m => m.setMatrixAt(i, d.matrix)); }); ms.forEach(m => { m.instanceMatrix.needsUpdate = true; }); };
  g.set(() => 1); return g;
}
const KIND = { pine: 'pine', palm: 'palm', round: 'tree' };
export const forest = (list, color = '#3f9b57', kind = 'pine') => scatter(KIND[kind], list, { leaf: color });
export function house(x, y, z, s = 1, wall = '#fff3dc', roof = '#e4572e') { const g = prop('house', { wall, roof }); g.position.set(x, y, z); g.scale.setScalar(s); return g; }
export function child(shirt, x = 0, y = 0, z = 0, s = 1) { const g = new Child(shirt); g.position.set(x, y, z); g.scale.setScalar(s); return g; }
/* سرخس واقعی: list مثل scatter */
export const ferns = (list, tint = '#ffffff') => scatter('fern', list, { frond: tint }, { tilt: .25, vary: ['frond'] });
/* چمن: دسته‌های علف روی زمین h(x,z)؛ ok(x,z,y) جاهای خالی را مشخص می‌کند */
export function lawn(h, { x0 = -4.9, x1 = 4.9, z0 = -3.4, z1 = 3.4, n = 400, color = '#6fae48', size = 1, ok = () => true } = {}) {
  const at = []; for (let i = 0; i < n * 3 && at.length < n; i++) { const x = x0 + (x1 - x0) * hash(i, 11.3), z = z0 + (z1 - z0) * hash(i, 27.9), y = h(x, z), k = hash(Math.floor(x * 1.3) + 40, Math.floor(z * 1.3) + 70); if (k > .3 && ok(x, z, y)) at.push([x, y - .01, z, size * (.55 + .75 * hash(i, 5.1)) * (.6 + .6 * k)]); }
  const g = scatter('grass', at, { leaf: color }, { tilt: .3 }); g.traverse(o => { o.castShadow = false; }); return g;
}
