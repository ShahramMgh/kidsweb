// نم‌نم: قطرهٔ راوی. بوم کوچک خودش را دارد و نرم به سمت جایی می‌رود که صفحه برایش در نظر گرفته است.
import { THREE, clamp, lerp } from './kit.js';

const TINT = { space: ['#dff1ff', '#8fb6ff'], sky: ['#e2f7ff', '#5cb4f2'], life: ['#e6fff2', '#4fc9b0'], land: ['#fff0e2', '#6db1ea'], sea: ['#d8fffb', '#2fb3cf'], time: ['#fff1da', '#68b6d8'], deep: ['#ffe6d2', '#5f9fe0'], core: ['#fff6dc', '#ff9f5c'] };
const SIZE = 320; // اندازهٔ بوم بر حسب پیکسل صفحه

export function makeNam(calm) {
  const cv = document.createElement('canvas'); cv.id = 'nam'; cv.setAttribute('aria-hidden', 'true'); let gl;
  try { gl = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true }); } catch { return null; }
  document.body.append(cv); gl.setPixelRatio(Math.min(devicePixelRatio, 1.5)); gl.setSize(SIZE, SIZE); gl.toneMapping = THREE.NoToneMapping;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, .1, 30); cam.position.set(0, .3, 8.6); cam.lookAt(0, .3, 0);
  const U = { uT: { value: 0 }, uA: { value: new THREE.Color('#e2f7ff') }, uB: { value: new THREE.Color('#5cb4f2') }, uW: { value: new THREE.Vector2() } };
  // نیم‌رخ قطره: پایین گرد، نوک باریک و کمی خمیده
  const N = 80, raw = Array.from({ length: N + 1 }, (_, i) => { const t = i / N * Math.PI; return [Math.sin(t) * Math.cos(t / 2) ** 1.15, -Math.cos(t) + .62 * ((1 - Math.cos(t)) / 2) ** 2.4]; }), wide = Math.max(...raw.map(r => r[0]));
  const pts = raw.map(([x, y]) => new THREE.Vector2(Math.max(0, x / wide), y)), onSkin = (x, y, out = 0) => { const i = Math.max(1, pts.findIndex(q => q.y >= y)), A = pts[i - 1], B = pts[i], r = lerp(A.x, B.x, (y - A.y) / (B.y - A.y)); return [x, y, Math.sqrt(Math.max(0, r * r - x * x)) + out]; };
  const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 72), new THREE.ShaderMaterial({ transparent: true, uniforms: U,
    vertexShader: `uniform float uT;uniform vec2 uW;varying vec3 vN,vV,vP;void main(){vec3 p=position;float t=smoothstep(.2,1.7,p.y);p.x+=t*t*(.16+uW.x);p.z+=t*t*uW.y;float w=1.+.018*sin(uT*2.1+p.y*3.)+.012*sin(uT*3.3+atan(p.z,p.x)*2.);p.xz*=w;vP=p;vec4 q=modelViewMatrix*vec4(p,1.);vN=normalize(normalMatrix*normal);vV=normalize(-q.xyz);gl_Position=projectionMatrix*q;}`,
    fragmentShader: `uniform vec3 uA,uB;uniform float uT;varying vec3 vN,vV,vP;void main(){vec3 n=normalize(vN),v=normalize(vV),l=normalize(vec3(-.5,.75,.55));float f=pow(1.-max(dot(n,v),0.),2.2);vec3 r=refract(-v,n,.75);
      vec3 c=mix(uB*.62,uB,smoothstep(-.6,.5,r.y+.2));c=mix(c,uA,smoothstep(-.1,-1.05,vP.y+n.x*.35)*.62); /* نور از بالا می‌آید و ته قطره جمع می‌شود */
      c+=uA*pow(max(0.,dot(normalize(vec3(.45,-.72,.45)),n)),5.)*.35;c=mix(c,uA,f*.75);
      float h=max(dot(reflect(-l,n),v),0.);c+=vec3(1.)*(smoothstep(.93,.965,h)*.85+pow(h,14.)*.28);
      float b=0.;for(int i=0;i<4;i++){float k=float(i);vec3 o=vec3(sin(k*2.4)*.45,mod(uT*(.10+k*.03)+k*.6,1.9)-1.,cos(k*3.1)*.3+.4);float d=length(vP-o)/(.05+.02*k);b+=smoothstep(1.,.8,d)*(1.-smoothstep(.75,.3,d)*.7);}c+=uA*b*.3;
      gl_FragColor=vec4(pow(c,vec3(.4545)),mix(.86,1.,f));}` }));
  const ink = new THREE.MeshBasicMaterial({ color: '#12264a' }), white = new THREE.MeshBasicMaterial({ color: '#ffffff' }), pink = new THREE.MeshBasicMaterial({ color: '#ff8f9c', transparent: true, opacity: .38, depthWrite: false });
  const me = new THREE.Group(), face = new THREE.Group(), eyes = []; me.add(body, face); scene.add(me);
  for (const s of [-1, 1]) {
    const e = new THREE.Group(), pupil = new THREE.Mesh(new THREE.SphereGeometry(.125, 24, 16), ink), a = new THREE.Mesh(new THREE.SphereGeometry(.044, 12, 8), white), b = new THREE.Mesh(new THREE.SphereGeometry(.022, 10, 8), white);
    pupil.scale.set(1, 1.22, .5); a.position.set(-.04, .06, .07); b.position.set(.045, -.055, .07); e.add(pupil, a, b); e.position.set(...onSkin(s * .31, -.22, -.015)); e.rotation.y = s * .3; eyes.push(e);
    const ch = new THREE.Mesh(new THREE.CircleGeometry(.13, 24), pink); ch.position.set(...onSkin(s * .54, -.47, .03)); ch.rotation.y = s * .58; ch.scale.y = .66; face.add(e, ch);
  }
  const smile = new THREE.Mesh(new THREE.TorusGeometry(.12, .021, 8, 24, Math.PI * .8), ink); smile.rotation.z = Math.PI * 1.1; smile.position.set(...onSkin(0, -.40, .01)); face.add(smile);

  const p = { x: innerWidth * .5, y: -200, vx: 0, vy: 0, s: 0 }, look = new THREE.Vector2(), A = new THREE.Color(), B = new THREE.Color(); let T = 0, blink = 2, jump = 0, spin = 0, joy = 0, wasOn = false;
  return {
    el: cv, poke() { jump = 1; spin = 1; joy = 1; }, cheer() { jump = 1; joy = 1; },
    // spot = مستطیل جای قطره روی صفحه؛ اگر نباشد پنهان می‌شود
    frame(dt, spot, band, mx, my) {
      T += dt; const want = spot ? spot.height : 0, ty = spot ? spot.top + spot.height / 2 + (calm ? 0 : Math.sin(T * .9) * spot.height * .05) : p.y, tx = spot ? spot.left + spot.width / 2 + (calm ? 0 : Math.sin(T * .53) * spot.height * .04) : p.x;
      if (!wasOn && spot) { p.x = tx; p.y = calm ? ty : ty - innerHeight * .35; p.vx = p.vy = 0; } wasOn = !!spot && p.s > .5 || p.s > 2;
      const K = calm ? 400 : 26, D = calm ? 40 : 8.4; p.vx += ((tx - p.x) * K - p.vx * D) * dt; p.vy += ((ty - p.y) * K - p.vy * D) * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.s += (want - p.s) * (1 - Math.exp(-dt * 4.5));
      const on = p.s > 2 && p.y > -p.s && p.y < innerHeight + p.s; cv.style.visibility = on ? 'visible' : 'hidden'; if (!on) return;
      jump = Math.max(0, jump - dt * 1.5); spin = Math.max(0, spin - dt * 1.1); joy = Math.max(0, joy - dt * .4); const hop = Math.sin(jump * Math.PI), k = p.s / SIZE * 1.34;
      cv.style.transform = `translate3d(${p.x - SIZE / 2}px,${p.y - SIZE / 2 - hop * p.s * .35}px,0) scale(${k.toFixed(4)})`;
      const [a, b] = TINT[band] || TINT.sky, q = 1 - Math.exp(-dt * 1.4); U.uA.value.lerp(A.set(a), q); U.uB.value.lerp(B.set(b), q); U.uT.value = T;
      const lean = clamp(p.vx / 900, -.5, .5), stretch = clamp(Math.abs(p.vy) / 1600, 0, .22) + hop * .10; U.uW.value.set(-lean * .9 + (calm ? 0 : Math.sin(T * 1.1) * .035), 0);
      look.x = lerp(look.x, clamp((mx - p.x) / innerWidth * 1.8, -1, 1), 1 - Math.exp(-dt * 4)); look.y = lerp(look.y, clamp((my - p.y) / innerHeight * 1.8, -1, 1), 1 - Math.exp(-dt * 4));
      const br = calm ? 0 : Math.sin(T * 1.25) * .018; me.scale.set(1 - stretch * .5 + br, 1 + stretch - br, 1 - stretch * .5 + br); me.rotation.set(look.y * .16, look.x * .34 + (spin > 0 ? (1 - (1 - spin) ** 3) * -6.283 : 0), -lean * .5);
      blink -= dt; if (blink < -.16) blink = 2.2 + Math.random() * 3.4; const lid = blink < 0 ? Math.abs(blink + .08) / .08 : 1; eyes.forEach(e => { e.scale.y = Math.max(.08, lid * (1 - joy * .45)); }); smile.scale.setScalar(1 + joy * .55);
      gl.render(scene, cam);
    },
  };
}
