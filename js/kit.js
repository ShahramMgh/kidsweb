// جعبه‌ابزار ساخت ماکت‌های سه‌بعدی: زمین برش‌خورده، ذره‌ها، جریان‌ها، ابر، درخت، خانه و بدن جانوران.
import * as THREE from 'three';
import { EARTHGLSL, wireEarth } from './earth.js';
export { THREE };
export { loadModels, prop, scatter, ferns, lawn, forest, house, child, Beast, skinOf } from './models.js'; // مدل‌های Blender

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const fa = (n, d = 0) => Number(n).toLocaleString('fa-IR', { maximumFractionDigits: d, minimumFractionDigits: d, useGrouping: Math.abs(n) >= 10000 });

let seed = 7;
export const reseed = (s = 7) => { seed = s; };
export const rnd = (a = 1, b) => {
  seed = (seed * 16807) % 2147483647;
  const r = seed / 2147483647;
  return b === undefined ? r * a : a + r * (b - a);
};
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export const noise = (x, y) => { // خروجی بین ۱- و ۱
  const xi = Math.floor(x), yi = Math.floor(y), u = x - xi, v = y - yi;
  const a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  return 2 * lerp(lerp(hash(xi, yi), hash(xi + 1, yi), a), lerp(hash(xi, yi + 1), hash(xi + 1, yi + 1), a), b) - 1;
};

/* ساعت مشترک همهٔ شیدرها */
export const clock = { value: 0 };
export const GLNOISE = `
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm3(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n3(p);p=p*2.03+7.1;a*=.5;}return s;}
float fb2(vec3 p){return n3(p)*.55+n3(p*2.1+7.1)*.28+n3(p*4.3+3.)*.14;}
vec3 bumpN(vec3 pos,vec3 n,float h,float face){vec3 sx=dFdx(pos),sy=dFdy(pos),r1=cross(sy,n),r2=cross(n,sx);float d=dot(sx,r1)*face;vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(d)*n-g+1e-9);}`;

/* جنس‌ها: «clay» دانهٔ ریز و سایه‌روشن دست‌ساز دارد و «water» موج و بازتاب */
const dress = (m, kind, layer = -1, scale = .42) => {
  const E = kind === 'earth'; // زمین: بافت و ناهمواری واقعی
  m.onBeforeCompile = sh => {
    sh.uniforms.uT = clock; if (E) wireEarth(sh);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;' + (E ? 'varying vec3 vNo;' : '')).replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;' + (E ? 'vNo=normal;' : ''));
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;uniform float uT;' + GLNOISE + (E ? EARTHGLSL : ''))
      .replace('#include <color_fragment>', `#include <color_fragment>
        ${E ? `vec3 en=earthen(diffuseColor.rgb,vO,${scale.toFixed(3)},${layer.toFixed(1)},.92);` : kind === 'water' ? 'diffuseColor.a=diffuseColor.a*.85+.16;' : (kind === 'soft' || kind === 'mist') ? 'diffuseColor.rgb*=.97+.06*n3(vO*5.);' : 'float gr=n3(vO*7.)*.6+n3(vO*23.)*.4;diffuseColor.rgb*=.86+.28*gr;'}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        ${kind === 'water' ? 'float hh=n3(vec3(vO.x*2.6+uT*.35,vO.y*2.,vO.z*2.6-uT*.25))*.05+n3(vec3(vO.x*7.-uT*.5,vO.y*6.,vO.z*7.+uT*.4))*.014;' : E ? 'float hh=n3(vO*6.)*.012;' : (kind === 'soft' || kind === 'mist') ? 'float hh=n3(vO*4.)*.03;' : 'float hh=n3(vO*9.)*.011+n3(vO*31.)*.004;'}
        normal=bumpN(-vViewPosition,normal,hh,faceDirection);${E ? 'normal=normalize(normal+normalMatrix*en*1.15*faceDirection);' : ''}`)
      .replace('#include <opaque_fragment>', kind === 'water' ? `float fr=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.);diffuseColor.a=mix(diffuseColor.a,min(1.,diffuseColor.a+.35),fr);outgoingLight+=fr*vec3(.10,.22,.28);
        #include <opaque_fragment>` : `${kind === 'mist' ? 'diffuseColor.a*=1.25*smoothstep(.05,.85,abs(dot(normal,normalize(vViewPosition))));' : ''}
        float mx=max(max(outgoingLight.r,outgoingLight.g),outgoingLight.b);if(mx>.6)outgoingLight*=(.6+.46*(1.-exp(-(mx-.6)/1.05)))/mx; // برف نمی‌سوزد
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'zr-' + kind + layer + scale;
  return m;
};
export const mat = (color, o = {}) => o.metalness > .5 ? new THREE.MeshStandardMaterial({ color, ...o }) : dress(new THREE.MeshStandardMaterial({ color, roughness: .78, ...o }), o.roughness === 1 ? (o.transparent ? 'mist' : 'soft') : 'clay');
/* زمین و سنگ؛ layer (۰ تا ۶) بافت را ثابت می‌کند، وگرنه از روی رنگ انتخاب می‌شود */
export const earthMat = (color, { layer, scale, ...o } = {}) => dress(new THREE.MeshStandardMaterial({ color, roughness: .92, ...o }), 'earth', layer, scale);
export const waterMat = o => dress(new THREE.MeshStandardMaterial({ color: '#fff', ...o, roughness: .12, metalness: .05, envMapIntensity: 1.6 }), 'water');
// نورانی‌ها: وسطشان داغ‌تر از لبه است و رنگ‌های گرم مثل گدازه می‌جوشند
export const glow = (color, o = {}) => {
  const m = new THREE.MeshBasicMaterial({ color, ...o }); m.color.multiplyScalar(1.35);
  m.onBeforeCompile = sh => {
    sh.uniforms.uT = clock;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO,vNg,vVg;').replace('#include <project_vertex>', `#include <project_vertex>
      vO=position;vec3 ng=normal;
      #ifdef USE_INSTANCING
      ng=mat3(instanceMatrix)*ng;
      #endif
      vNg=normalMatrix*ng;vVg=-mvPosition.xyz;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vO,vNg,vVg;uniform float uT;' + GLNOISE).replace('#include <color_fragment>', `#include <color_fragment>
      float nl=length(vNg),nv=nl>1e-5?abs(dot(vNg/nl,normalize(vVg))):1.;diffuseColor.rgb*=mix(.72,1.18,nv);
      vec3 gc=diffuseColor.rgb;float hot=smoothstep(1.4,2.6,gc.r/max(gc.g,.02))*smoothstep(1.3,2.,gc.g/max(gc.b,.01))*step(.45,gc.r);
      if(hot>0.){float f=fbm3(vO*1.5+vec3(0.,-uT*.35,0.)+fbm3(vO*1.2)*1.4);diffuseColor.rgb=mix(gc,gc*mix(1.1,2.9,smoothstep(.3,.66,f))*(.7+.6*nv),hot);}`);
  };
  m.customProgramCacheKey = () => 'zr-glow'; return m;
};

export function mesh(geo, material, x = 0, y = 0, z = 0, shadow = true) {
  const m = new THREE.Mesh(geo, typeof material === 'object' ? material : mat(material));
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = shadow;
  return m;
}
export const ball = (r, material, x, y, z, d = 2) => mesh(new THREE.IcosahedronGeometry(r, r < .1 ? Math.max(1, d) : d + 3), material, x, y, z);
export const box = (w, h, d, material, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), material, x, y, z);
export const cyl = (r1, r2, h, material, x, y, z, n = 14) => mesh(new THREE.CylinderGeometry(r1, r2, h, n), material, x, y, z);
export const cone = (r, h, material, x, y, z, n = 10) => mesh(new THREE.ConeGeometry(r, h, n), material, x, y, z);
export function group(...kids) { const g = new THREE.Group(); if (kids.length) g.add(...kids); return g; }

/* بلوک زمین: سطح بالا از تابع h(x,z) و دیواره‌ها با لایه‌های سنگ.
   layers: [[رنگ, سهم ارتفاع ۰ تا ۱ یا تابع(x,z,h)=>y], ...] از بالا به پایین */
export function terrain({ x0 = -5, x1 = 5, z0 = -3.5, z1 = 3.5, nx: ax = 50, nz: az = 36, h, color, base = -3,
  layers = [['#8a5a3a', 1]], wiggle = .08, warp, vary = .09, material = {} }) {
  const wet = !!material.transparent, fine = wet ? 1 : 2, nx = ax * fine, nz = az * fine;
  const top = new THREE.BufferGeometry(), wall = new THREE.BufferGeometry();
  const segs = 2 * (nx + nz), nt = (nx + 1) * (nz + 1), nw = segs * layers.length * 6;
  for (const [g, n] of [[top, nt], [wall, nw]]) for (const k of ['position', 'normal', 'color']) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  const ix = [], W = nx + 1;
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * W + i, b = a + W; if ((i + j) % 2) ix.push(a, b, a + 1, a + 1, b, b + 1); else ix.push(a, b, b + 1, a, b + 1, a + 1); }
  top.setIndex(ix);
  const g = group(), m = wet ? waterMat({ vertexColors: true, ...material }) : earthMat(0xffffff, { vertexColors: true, ...material });
  const mt = new THREE.Mesh(top, m), mw = new THREE.Mesh(wall, m);
  mt.receiveShadow = mw.receiveShadow = true; mt.castShadow = !wet; mw.castShadow = false;
  mt.frustumCulled = mw.frustumCulled = false;
  g.add(mt, mw);
  const c = new THREE.Color(), v = new THREE.Vector3();
  const H = new Float32Array(nt);
  const X = i => lerp(x0, x1, i / nx), Z = j => lerp(z0, z1, j / nz);
  const edge = [];
  for (let i = 0; i < nx; i++) edge.push([i, nz, i + 1, nz]);
  for (let j = nz; j > 0; j--) edge.push([nx, j, nx, j - 1]);
  for (let i = nx; i > 0; i--) edge.push([i, 0, i - 1, 0]);
  for (let j = 0; j < nz; j++) edge.push([0, j, 0, j + 1]);
  const layerCols = layers.map(l => new THREE.Color(l[0]));
  g.userData.layerColors = layerCols;
  function put(a, k, x, y, z) {
    if (warp) { v.set(x, y, z); warp(v); a[k] = v.x; a[k + 1] = v.y; a[k + 2] = v.z; } else { a[k] = x; a[k + 1] = y; a[k + 2] = z; }
  }
  g.refresh = () => {
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) H[j * W + i] = Math.max(base + .001, h(X(i), Z(j)));
    const at = (i, j) => H[j * W + i];
    let p = top.attributes.position.array, q = top.attributes.color.array, k = 0;
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++, k += 3) {
      const x = X(i), z = Z(j), y = H[j * W + i];
      const slope = (Math.abs(at(Math.min(nx, i + 1), j) - at(Math.max(0, i - 1), j)) + Math.abs(at(i, Math.min(nz, j + 1)) - at(i, Math.max(0, j - 1)))) / 2 * fine;
      c.set(color(x, z, y, slope)); const s = 1 + vary * .5 * noise(x * 2.3 + 5, z * 2.3);
      q[k] = c.r * s; q[k + 1] = c.g * s; q[k + 2] = c.b * s; put(p, k, x, y, z);
    }
    top.attributes.position.needsUpdate = top.attributes.color.needsUpdate = true;
    p = wall.attributes.position.array; q = wall.attributes.color.array; k = 0;
    const ly = (n, x, z, y) => {
      if (n >= layers.length) return base;
      const f = layers[n][1];
      const r = typeof f === 'function' ? f(x, z, y) : n === 0 ? y : base + (y - base) * f + wiggle * noise(x * .9 + n * 7, z * .9 + n * 3);
      return clamp(r, base, y);
    };
    for (const [i1, j1, i2, j2] of edge) {
      const xa = X(i1), za = Z(j1), xb = X(i2), zb = Z(j2), ya = at(i1, j1), yb = at(i2, j2);
      let ta = ya, tb = yb;
      for (let n = 0; n < layers.length; n++) {
        const ba = Math.min(ta, ly(n + 1, xa, za, ya)), bb = Math.min(tb, ly(n + 1, xb, zb, yb)), L = layerCols[n];
        // پایین هر لایه کمی تیره‌تر است تا دیواره عمق بگیرد
        for (let m = 0; m < 6; m++) { const s = m === 0 || m === 1 || m === 3 ? .8 : 1.06; q[k + m * 3] = L.r * s; q[k + m * 3 + 1] = L.g * s; q[k + m * 3 + 2] = L.b * s; }
        put(p, k, xa, ba, za); put(p, k + 3, xb, bb, zb); put(p, k + 6, xb, tb, zb);
        put(p, k + 9, xa, ba, za); put(p, k + 12, xb, tb, zb); put(p, k + 15, xa, ta, za);
        k += 18; ta = ba; tb = bb;
      }
    }
    wall.attributes.position.needsUpdate = wall.attributes.color.needsUpdate = true;
    top.computeVertexNormals(); wall.computeVertexNormals();
  };
  g.refresh();
  return g;
}

/* میله یا پرتو بین دو نقطه */
export function beam(a, b, r, material) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), m = mesh(new THREE.CylinderGeometry(r, r, A.distanceTo(B), 8), material, 0, 0, 0, false);
  m.position.copy(A).add(B).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.sub(A).normalize());
  return m;
}

/* دود، بخار و غبار: پف‌های نرم و نورخورده به جای گوی سفت */
const puffGeo = new THREE.PlaneGeometry(2, 2);
function puffs(src) {
  const color = src.color.clone(), m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uC: { value: color }, uO: { value: 1 }, uT: clock, uE: { value: src.emissive.clone().multiplyScalar(src.emissiveIntensity) } },
    vertexShader: `varying vec2 vU;varying vec3 vC;varying float vS;varying vec3 vL;void main(){vec4 c=instanceMatrix*vec4(0.,0.,0.,1.);float s=length(instanceMatrix[0].xyz);vS=fract(float(gl_InstanceID)*.618);vU=position.xy;vC=vec3(1.);
      #ifdef USE_INSTANCING_COLOR
      vC=instanceColor;
      #endif
      vL=normalize((viewMatrix*vec4(-.45,.8,.45,0.)).xyz);vec4 q=modelViewMatrix*c;q.xy+=position.xy*s*1.75;q.z+=s*.5;gl_Position=projectionMatrix*q;}`,
    fragmentShader: GLNOISE + `uniform vec3 uC,uE;uniform float uO,uT;varying vec2 vU;varying vec3 vC,vL;varying float vS;void main(){float r=length(vU);if(r>1.)discard;float n=fbm3(vec3(vU*1.5+vS*40.,uT*.22+vS*9.));float a=smoothstep(.92,.2,r+(n-.5)*1.1);vec3 N=normalize(vec3(vU+(n-.5)*.7,sqrt(max(0.,1.-r*r))+.25));float l=.62+.55*max(0.,dot(N,vL))+(n-.5)*.22;gl_FragColor=vec4(uC*vC*l+uE,a*uO);}` });
  m.color = color; m.emissive = m.uniforms.uE.value; m.opacity = src.opacity; return m;
}

/* انبوه ذره‌ها: init(p,first) و step(p,dt,t). هر ذره x,y,z,s (اندازه) و sy (کشیدگی) دارد */
export function swarm({ n, geo, color = 0xffffff, size = .08, material, init, step, shadow = false }) {
  const soft = !geo && material?.roughness === 1;
  const m = new THREE.InstancedMesh(soft ? puffGeo.clone() : geo || new THREE.IcosahedronGeometry(1, 2), soft ? puffs(material) : material || mat(color), n);
  if (soft) { shadow = false; m.onBeforeRender = () => { m.material.uniforms.uO.value = m.material.opacity; }; }
  m.frustumCulled = false; m.castShadow = shadow;
  const ps = Array.from({ length: n }, (_, i) => ({ i, x: 0, y: 0, z: 0, s: 1, sy: 1, r: 0 }));
  const M = new THREE.Matrix4(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), E = new THREE.Euler(), c = new THREE.Color();
  ps.forEach(p => init(p, true));
  m.ps = ps;
  m.tick = (dt, t = 0) => {
    for (const p of ps) {
      step(p, dt, t);
      const s = Math.max(0, p.s) * size;
      if (p.r || p.rz) Q.setFromEuler(E.set(p.r, p.r * .7, p.rz || 0)); else Q.identity();
      M.compose(P.set(p.x, p.y, p.z), Q, S.set(s, s * p.sy, s));
      m.setMatrixAt(p.i, M);
      if (p.c !== undefined) { if (!m.instanceColor) m.material.color.setScalar(m.material.isMeshBasicMaterial ? 1.35 : 1); m.setColorAt(p.i, c.set(p.c)); }
    }
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  };
  m.tick(0);
  return m;
}

// قطرهٔ نوری: سرِ گرد رو به جلو و دنبالهٔ باریک
const cometGeo = new THREE.LatheGeometry(Array.from({ length: 19 }, (_, i) => { const u = i / 18; return new THREE.Vector2(u < .72 ? .5 * Math.pow(u / .72, 1.35) : .5 * Math.sqrt(Math.max(0, 1 - ((u - .72) / .28) ** 2)), -1.7 + u * 2.5); }), 12);

/* خورشید: گوی گرم با هالهٔ نرم و پرتوهای آهسته */
const haloGeo = new THREE.PlaneGeometry(2, 2);
export function halo(r, color = '#ffc56b', power = 1) {
  const m = new THREE.Mesh(haloGeo.clone(), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: clock, uC: { value: new THREE.Color(color) }, uP: { value: power } },
    vertexShader: 'varying vec2 vU;void main(){vU=position.xy;float s=length(modelMatrix[0].xyz);vec4 q=modelViewMatrix*vec4(0.,0.,0.,1.);q.xy+=position.xy*s;gl_Position=projectionMatrix*q;}',
    fragmentShader: GLNOISE + 'uniform vec3 uC;uniform float uT,uP;varying vec2 vU;void main(){float r=length(vU);if(r>1.)discard;float a=atan(vU.y,vU.x),e=1.-r,s=n3(vec3(cos(a)*3.2,sin(a)*3.2,uT*.12))*n3(vec3(cos(a)*7.,sin(a)*7.,uT*.09+4.));float g=pow(e,4.6)*2.6+pow(e,1.8)*.16+s*pow(e,2.4)*.8;gl_FragColor=vec4(uC*g*uP,1.);}' }));
  m.scale.setScalar(r); m.renderOrder = 5; m.frustumCulled = false; m.raycast = () => {}; return m;
}
export function sunny(r, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), new THREE.ShaderMaterial({ uniforms: { uT: clock }, vertexShader: 'varying vec3 vP,vN,vV;void main(){vP=position;vec4 q=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-q.xyz);gl_Position=projectionMatrix*q;}',
    fragmentShader: GLNOISE + `uniform float uT;varying vec3 vP,vN,vV;void main(){float e=clamp(dot(normalize(vN),normalize(vV)),0.,1.),f=fbm3(vP*${(2.2 / r).toFixed(2)}+uT*.07);vec3 c=mix(vec3(1.,.72,.32),vec3(1.,.90,.62),smoothstep(0.,.9,e+(f-.5)*.5));gl_FragColor=vec4(c*mix(1.7,2.3,e),1.);}` }));
  m.position.set(x, y, z); m.add(halo(r * 4.2)); return m;
}

/* پیکان‌هایی که روی یک مسیر حرکت می‌کنند. amount بین ۰ و ۱ */
export function flow(points, { n = 12, color = '#fff', size = .1, speed = .2, closed = false, geo, basic = true } = {}) {
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)), closed);
  const g = geo || cometGeo.clone();
  const m = new THREE.InstancedMesh(g, basic ? glow(color) : mat(color), n);
  m.frustumCulled = false;
  const M = new THREE.Matrix4(), P = new THREE.Vector3(), T = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  let u0 = 0, a = 0;
  m.tick = (dt, amount = 1) => {
    u0 += dt * speed; a += (amount - a) * Math.min(1, dt * 4);
    m.visible = a > .01;
    if (!m.visible) return;
    for (let i = 0; i < n; i++) {
      const u = (i / n + u0) % 1;
      curve.getPointAt(u, P); curve.getTangentAt(u, T); Q.setFromUnitVectors(up, T);
      const s = size * 1.5 * a * (closed ? 1 : Math.pow(Math.sin(Math.PI * u), .5));
      m.setMatrixAt(i, M.compose(P, Q, S.set(s, s, s)));
    }
    m.instanceMatrix.needsUpdate = true;
  };
  m.tick(0, 0);
  return m;
}

export function cloud(s = 1, color = '#ffffff') {
  const g = group(), m = mat(color, { roughness: 1 });
  for (const [x, y, z, r] of [[0, .12, 0, .62], [.6, 0, .1, .47], [-.63, -.02, .05, .5], [.25, .02, .38, .42], [-.3, 0, -.35, .42], [1.05, -.1, 0, .3], [-1.08, -.1, 0, .32], [.32, .38, -.05, .4], [-.34, .3, .1, .38], [.8, -.12, .28, .28], [-.75, -.12, .3, .3]])
    g.add(mesh(new THREE.IcosahedronGeometry(r, 4), m, x, y, z, false));
  g.children.forEach(k => { k.castShadow = true; k.scale.y = .86; });
  g.scale.setScalar(s); g.userData.m = m;
  return g;
}

/* بدنهٔ نرم در صفحهٔ xy: points = [[x,y,r,rz?], ...] با شکم روشن‌تر */
export function loft(points, color, belly, { radial = 12, seg = 5 } = {}) {
  const cv = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(p[0], p[1], 0)), false, 'centripetal');
  const n = (points.length - 1) * seg, pos = [], col = [], idx = [], P = new THREE.Vector3(), T = new THREE.Vector3();
  const A = new THREE.Color(color), B = new THREE.Color(belly || color);
  for (let i = 0; i <= n; i++) {
    const u = i / n, f = u * (points.length - 1), k = Math.min(points.length - 2, Math.floor(f)), w = smooth(0, 1, f - k);
    cv.getPoint(u, P); cv.getTangent(u, T);
    const r = lerp(points[k][2], points[k + 1][2], w), rz = lerp(points[k][3] ?? points[k][2], points[k + 1][3] ?? points[k + 1][2], w);
    for (let j = 0; j < radial; j++) {
      const a = j / radial * Math.PI * 2, c = Math.cos(a) * r, s = Math.sin(a) * rz;
      pos.push(P.x - T.y * c, P.y + T.x * c, s);
      const q = Math.cos(a) < -.45 ? B : A; col.push(q.r, q.g, q.b);
    }
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < radial; j++) {
    const a = i * radial + j, b = i * radial + (j + 1) % radial, c = a + radial, d = b + radial;
    idx.push(a, b, c, b, d, c);
  }
  for (const [ring, x] of [[0, 0], [n, points.length - 1]]) { // درپوش دو سر
    const o = pos.length / 3; pos.push(points[x][0], points[x][1], 0); col.push(A.r, A.g, A.b);
    for (let j = 0; j < radial; j++) { const a = ring * radial + j, b = ring * radial + (j + 1) % radial; ring ? idx.push(o, a, b) : idx.push(o, b, a); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeVertexNormals();
  return mesh(g, mat(0xffffff, { vertexColors: true, side: THREE.DoubleSide }));
}

/* نوار گدازه یا رود که کم‌کم دراز می‌شود */
export function stream(points, r, material, flat = .45) {
  const c = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
  const geo = new THREE.TubeGeometry(c, 60, r, 7), m = mesh(geo, material, 0, 0, 0, false), total = geo.index.count;
  m.grow = u => { m.visible = u > .01; geo.setDrawRange(0, Math.floor(total / 6 * clamp(u)) * 6); };
  m.userData.flat = flat; m.grow(0);
  return m;
}

/* صداهای ساده که در خود مرورگر ساخته می‌شوند */
let ac; export const audio = { on: true, live: false }; // live فقط هنگام سفر روشن است
export const context = () => { try { ac = ac || new AudioContext(); ac.resume(); return ac; } catch { return null; } };
const ctx = () => audio.on && audio.live ? context() : null;
export function rumble(sec = 2, vol = .35, freq = 110) {
  const a = ctx(); if (!a) return;
  const b = a.createBuffer(1, a.sampleRate * sec, a.sampleRate), d = b.getChannelData(0); let l = 0;
  for (let i = 0; i < d.length; i++) { l = l * .97 + (Math.random() * 2 - 1) * .3; d[i] = l * Math.sin(Math.PI * i / d.length); }
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  s.buffer = b; f.type = 'lowpass'; f.frequency.value = freq; g.gain.value = vol * 3; s.connect(f).connect(g).connect(a.destination); s.start();
}
export function tone(from, to, sec = .25, vol = .12, type = 'sine') {
  const a = ctx(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain(), t = a.currentTime;
  o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + sec);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + sec * .15); g.gain.exponentialRampToValueAtTime(.0001, t + sec);
  o.connect(g).connect(a.destination); o.start(); o.stop(t + sec);
}
