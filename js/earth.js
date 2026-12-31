// بافت طبیعی Poly Haven (CC0): چمن، ماسه، برف، سنگ، خاک، پوست درخت و گِل ترک‌خورده.
// رنگ هر بافت نسبت به میانگین خودش ذخیره شده؛ پس رنگ صحنه همان می‌ماند و فقط دانه و ناهمواری واقعی می‌گیرد.
import * as THREE from 'three';

const N = 7, SMALL = matchMedia('(max-width:760px)').matches, Z = SMALL ? 256 : 512;
const blank = v => { const t = new THREE.DataArrayTexture(new Uint8Array(4 * N).map((_, i) => v[i % 4]), 1, 1, N); t.needsUpdate = true; return t; };
/* تا وقتی تصویرها نرسیده‌اند، بافت خنثی است و چیزی عوض نمی‌شود */
export const EARTH = { uEc: { value: blank([165, 165, 165, 255]) }, uEn: { value: blank([128, 128, 128, 255]) } };
const image = f => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = new URL(`../tex/${f}`, import.meta.url).href; });
const pixels = (i, w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0, w, h); return x.getImageData(0, 0, w, h).data; };
export const earthReady = Promise.all([['earth.webp', 'uEc'], ['earth-n.webp', 'uEn']].map(async ([f, u]) => {
  const d = pixels(await image(f), Z, Z * N), t = new THREE.DataArrayTexture(new Uint8Array(d.buffer), Z, Z, N);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; EARTH[u].value = t;
})).catch(e => { console.warn(e); });

/* لایه از روی رنگ انتخاب می‌شود: سبز ← چمن، زرد روشن ← ماسه، سفید ← برف، قهوه‌ای تیره ← خاک، بقیهٔ خاکی‌ها ← سنگ */
export const EARTHGLSL = `
uniform mediump sampler2DArray uEc,uEn;uniform mat3 normalMatrix;varying vec3 vNo;
void earthAt(float l,float w,vec2 a,vec2 b,vec2 ax,vec2 ay,vec2 bx,vec2 by,float t,inout vec3 c,inout vec3 n,vec3 N){
  vec3 q=vec3(0.),p=vec3(0.);
  if(t>.02){q+=t*textureGrad(uEc,vec3(a,l),ax,ay).rgb;vec2 g=textureGrad(uEn,vec3(a,l),ax,ay).rg*2.-1.;p+=t*vec3(g.x,0.,g.y);}
  if(t<.98){q+=(1.-t)*textureGrad(uEc,vec3(b,l),bx,by).rgb;vec2 g=textureGrad(uEn,vec3(b,l),bx,by).rg*2.-1.;p+=(1.-t)*vec3(g.x*abs(N.z),g.y,g.x*abs(N.x));}
  c+=w*pow(q,vec3(2.2))*2.6;n+=w*p;}
vec3 earthen(inout vec3 col,vec3 P,float s,float only,float amount){
  vec3 N=normalize(vNo);float t=smoothstep(.35,.75,abs(N.y));vec2 a=P.xz*s,b=vec2(P.x+P.z,P.y)*s,ax=dFdx(a),ay=dFdy(a),bx=dFdx(b),by=dFdy(b);
  float w[5];float mx=max(col.r,max(col.g,col.b))+1e-4,mn=min(col.r,min(col.g,col.b)),sat=(mx-mn)/mx;
  if(only>=0.){vec3 c=vec3(0.),n=vec3(0.);earthAt(only,1.,a,b,ax,ay,bx,by,t,c,n,N);col*=mix(vec3(1.),c,amount);return n*amount;}
  float warm=smoothstep(-.02,.06,(col.r-col.b)/mx),grey=smoothstep(.22,.10,sat);
  w[0]=smoothstep(.04,.16,(col.g-max(col.r,col.b))/mx)*smoothstep(.2,.7,N.y);w[2]=smoothstep(.50,.72,mn);
  float e=max(warm,grey)*(1.-w[0])*(1.-w[2])*smoothstep(.95,.8,sat*step(.5,mx));w[1]=e*smoothstep(.30,.52,mx)*smoothstep(.2,.34,sat);w[4]=e*smoothstep(.20,.10,mx)*warm*(1.-grey);w[3]=max(0.,e-w[1]-w[4]);
  float sum=w[0]+w[1]+w[2]+w[3]+w[4];vec3 c=vec3(max(0.,1.-sum)),n=vec3(0.);for(int i=0;i<5;i++)if(w[i]>.06)earthAt(float(i),w[i],a,b,ax,ay,bx,by,t,c,n,N);else c+=w[i];
  col*=mix(vec3(1.),c,amount);return n*amount;}`;
export const wireEarth = sh => { sh.uniforms.uEc = EARTH.uEc; sh.uniforms.uEn = EARTH.uEn; };

/* نور محیط: پنج عکس ۳۶۰ درجهٔ Poly Haven که خورشیدشان رو به نور اصلی صحنه چرخیده است */
const ROW = { 1: 0, 2: 1, 3: 2, 5: 3, 8: 4 }; let strip = null;
export const lightReady = image('light.webp').then(i => { strip = pixels(i, 256, 640); }).catch(e => { console.warn(e); });
/* mean: میانگین روشنی‌ای که صحنه برای آن تنظیم شده؛ ground: رنگ بازتاب زمین برای نیمهٔ پایین */
export function lightMap(k, mean, ground) {
  if (!strip || !(k in ROW)) return null; const o = ROW[k] * 128 * 256 * 4, f = new Float32Array(256 * 128 * 4); let s = 0, W = 0;
  for (let y = 0; y < 128; y++) { const w = Math.cos((y + .5) / 128 * Math.PI - Math.PI / 2), g = Math.min(1, Math.max(0, (y - 64) / 14)) * .75; for (let x = 0; x < 256; x++) { const i = ((127 - y) * 256 + x) * 4, j = o + (y * 256 + x) * 4; for (let c = 0; c < 3; c++) { f[i + c] = 2 ** (strip[j + c] / 255 * 5) - 1; if (y < 64) s += f[i + c] * w; } if (y < 64) W += 3 * w; f[i + 3] = 1; f[i + 3] = g; } }
  const q = mean / (s / W); for (let i = 0; i < f.length; i += 4) { const g = f[i + 3], G = [ground.r, ground.g, ground.b]; for (let c = 0; c < 3; c++) f[i + c] = Math.min(30, f[i + c] * q) * (1 - g) + G[c] * g; f[i + 3] = 1; }
  const t = new THREE.DataTexture(f, 256, 128, THREE.RGBAFormat, THREE.FloatType); t.mapping = THREE.EquirectangularReflectionMapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = THREE.RepeatWrapping; t.needsUpdate = true; return t;
}
