// دنیای پشت صفحه: یک بوم تمام‌صفحه، آسمانِ هر لایه، نور، درخشش و دوربین.
import { THREE, clock, GLNOISE, clamp, lerp, smooth } from './kit.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
export const MOODS = ['space', 'sky', 'life', 'land', 'sea', 'time', 'deep', 'core'];

/* ---------- پس‌زمینهٔ زنده؛ مرز دو لایه با اسکرول از صفحه رد می‌شود ---------- */
const SKY = GLNOISE + `
varying vec2 vU;uniform float uT,uE,uAsp;uniform int uA,uB;uniform vec2 uM;
vec3 lin(float r,float g,float b){return pow(vec3(r,g,b),vec3(2.2));}
float n2(vec2 p){return n3(vec3(p,1.7));}
float f2(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n2(p);p=p*2.07+3.1;a*=.5;}return s;}
float motes(vec2 p,float s,vec2 v,float r){p=p*s+v*uT;vec2 i=floor(p),f=fract(p)-.5;float h=h3(vec3(i,s));vec2 o=(vec2(h,fract(h*57.))-.5)*.6;float d=length(f-o),R=r*(.4+fract(h*91.));return smoothstep(R,R*.2,d)*step(.45,fract(h*31.))*(.5+.5*sin(uT*(.6+h)+h*40.));}
vec3 mood(int k,vec2 u,vec2 p){
  if(k==0){vec3 c=mix(lin(.10,.11,.32),lin(.018,.022,.075),smoothstep(-.1,1.1,u.y));float a=f2(p*1.5+vec2(uT*.006,0.)),b=f2(p*2.6-a*1.4+4.);
    c+=lin(.36,.20,.72)*pow(a*b*2.4,3.)*.9+lin(.05,.42,.58)*pow(b*(1.-a)*2.1,3.)*.6;
    for(int i=0;i<3;i++){float s=float(i)*26.+34.;vec2 q=p*s+uM*float(i+1)*.4,g=floor(q),f=fract(q)-.5;float h=h3(vec3(g,s));if(h>.86){vec2 o=(vec2(fract(h*71.),fract(h*133.))-.5)*.7;float d=length(f-o);c+=mix(vec3(.65,.78,1.),vec3(1.,.86,.68),fract(h*17.))*smoothstep(.11,.0,d)*(.55+.45*sin(uT*(1.+h*2.)+h*90.))*(1.6-float(i)*.35);}}return c;}
  if(k==1){vec3 c=mix(lin(.50,.80,.97),lin(.05,.27,.70),smoothstep(-.1,1.,u.y));vec2 q=p*vec2(1.15,2.1)+vec2(uT*.018,0.)+uM*.05;float a=f2(q+f2(q*1.7+uT*.01)*.9),l=f2(q+vec2(-.12,.16)+f2(q*1.7+uT*.01)*.9);
    float d=smoothstep(.49,.72,a+.08*(1.-u.y));c=mix(c,mix(lin(.58,.74,.93),lin(1.,.99,.97),clamp(.6+(a-l)*5.,0.,1.)),d*.8);return c+lin(1.,.82,.52)*pow(max(0.,1.-length(p-vec2(-uAsp*.5,.62))*.85),3.)*.55;}
  if(k==2){vec3 c=mix(lin(.018,.10,.085),lin(.09,.34,.24),smoothstep(-.1,1.15,u.y+.25*f2(p*1.4)));vec2 q=p-vec2(-uAsp*.42,.95);float an=atan(q.x,-q.y),ry=n2(vec2(an*7.,uT*.05))*n2(vec2(an*17.+3.,uT*.08));c+=lin(.80,.92,.48)*ry*smoothstep(2.1,.1,length(q))*.34;
    c+=lin(.86,.98,.55)*(motes(p,4.,vec2(.03,-.05),.05)*.35+motes(p,9.,vec2(-.05,-.09),.07)*.4)+lin(.2,.6,.4)*motes(p+uM*.05,2.2,vec2(.02,-.02),.22)*.10;return c;}
  if(k==3){vec3 c=mix(lin(.86,.44,.22),lin(.12,.09,.24),smoothstep(-.05,.95,u.y));c=mix(c,lin(.42,.16,.30),smoothstep(.25,.7,u.y)*(1.-smoothstep(.6,1.05,u.y))*.7);float sd=length(p-vec2(-uAsp*.30,-.12));c+=lin(1.,.66,.28)*(pow(max(0.,1.-sd*.9),4.)*.8);
    for(int i=0;i<3;i++){float z=float(i),y=.34-z*.115+(n2(vec2(p.x*(1.6+z*.8)+z*9.+uM.x*.06*(z+1.),z))-.5)*.24+(f2(vec2(p.x*5.+z*5.,z))-.5)*.08;c=mix(c,mix(lin(.50,.22,.26),lin(.115,.06,.12),z*.5),smoothstep(y+.004,y-.004,u.y)*(.86));}
    return c+lin(1.,.75,.4)*motes(p,8.,vec2(-.12,-.02),.045)*.35;}
  if(k==4){vec3 c=mix(lin(.004,.05,.12),lin(.035,.44,.58),pow(smoothstep(-.1,1.1,u.y),1.6));vec2 q=p-vec2(-.1,1.35);float an=atan(q.x,-q.y),ry=n2(vec2(an*11.+uT*.07,uT*.11))*n2(vec2(an*23.-uT*.05,2.));c+=lin(.45,.92,.96)*ry*smoothstep(.0,1.,u.y+.25)*.30;
    float ca=pow(1.-abs(n2(p*5.+vec2(uT*.13,uT*.1))-n2(p*5.4-vec2(uT*.1,-uT*.12)+7.)),14.);c+=lin(.5,1.,1.)*ca*smoothstep(.55,1.05,u.y)*.22;
    return c+lin(.6,.95,1.)*(motes(p,7.,vec2(.02,-.24),.06)*.3+motes(p,15.,vec2(-.03,-.4),.09)*.22);}
  if(k==5){float w=f2(vec2(p.x*.9,p.y*.6+3.)),y=u.y*6.5+w*2.6+uM.y*.05,i=floor(y),f=fract(y),h=h3(vec3(i,4.,2.));vec3 c=mix(lin(.17,.085,.08),lin(.47,.21,.13),h);c=mix(c,lin(.62,.38,.22),step(.78,fract(h*13.))*.6);c*=.72+.35*smoothstep(0.,.25,f)*smoothstep(1.,.9,f)+.34*(f2(p*vec2(5.,26.))-.5);
    return c*(.45+.55*smoothstep(1.3,.1,length(p-vec2(-.15,0.))))+lin(1.,.7,.4)*motes(p,9.,vec2(.05,.03),.04)*.18;}
  if(k==6){float w=f2(p*1.6+uT*.012),f=f2(p*2.2+w*2.1+vec2(0.,uT*.02)),v=smoothstep(.055,0.,abs(f-.5));vec3 c=mix(lin(.055,.025,.045),lin(.20,.065,.075),w)*(.7+.6*f2(p*9.));float g=smoothstep(.16,0.,abs(f-.5))*(.35+.65*smoothstep(.9,.0,u.y));
    return c+lin(.95,.22,.05)*g*.42+lin(1.,.62,.2)*v*(.35+.65*smoothstep(.9,0.,u.y))*.9+lin(1.,.5,.15)*motes(p,8.,vec2(.05,-.35),.05)*1.3;}
  vec2 q=p-vec2(0.,-.15);float r=length(q),w=f2(q*2.6+f2(q*1.8-uT*.05)*1.8+uT*.03);vec3 c=mix(lin(1.,.86,.46)*1.9,lin(1.,.42,.07)*1.35,smoothstep(.1,.85,r+(w-.5)*.6));return mix(c,lin(.36,.05,.03),smoothstep(.65,1.35,r+(w-.5)*.5));}
float rim(int k,float x){
  if(k==1)return (f2(vec2(x*2.2+uT*.02,uT*.03))-.5)*.34;
  if(k==2)return (n2(vec2(x*1.2,3.))-.5)*.16-abs(sin(x*11.+n2(vec2(x*3.,2.))*5.))*.045-abs(sin(x*31.+n2(vec2(x*9.,5.))*6.))*.014;
  if(k==3)return (n2(vec2(x*1.9,8.))-.5)*.30+(f2(vec2(x*7.,2.))-.5)*.07;
  if(k==4)return sin(x*7.+uT*.9)*.011+sin(x*13.-uT*1.3)*.006+(n2(vec2(x*2.,uT*.3))-.5)*.05;
  if(k==5)return (n2(vec2(x*1.4,5.))-.5)*.16+(n2(vec2(x*9.,2.))-.5)*.02;
  if(k==6)return abs(fract(x*2.3+n2(vec2(x*3.,1.)))-.5)*.16+(f2(vec2(x*9.,4.))-.5)*.08;
  return -.55*x*x*.5+(n2(vec2(x*3.,uT*.2))-.5)*.05;}
void main(){vec2 u=vU,p=(u-.5)*vec2(uAsp,1.);if(uA==uB||uE<-.5||uE>1.5){gl_FragColor=vec4(mood(uE>1.5?uB:uA,u,p),1.);return;}
  float e=uE+rim(uB,p.x),w=uB==1?.10:uB==7?.05:.0016;float m=smoothstep(e+w,e-w,u.y);vec3 c;
  if(m<=0.)c=mood(uA,u,p);else if(m>=1.)c=mood(uB,u,p);else c=mix(mood(uA,u,p),mood(uB,u,p),m);
  float dn=e-u.y;if(uB==4)c+=lin(.75,.98,1.)*(smoothstep(.012,0.,abs(dn))*.8+smoothstep(.10,0.,dn)*step(0.,dn)*.22);
  if(uB==6)c+=lin(1.,.42,.08)*(smoothstep(.007,0.,abs(dn))*2.2+smoothstep(.09,0.,abs(dn))*.35);
  if(uB==5||uB==3||uB==2)c*=1.-.45*smoothstep(.14,0.,dn)*step(0.,dn);
  gl_FragColor=vec4(c,1.);}`;

const FINISH = { uniforms: { tDiffuse: { value: null }, uT: clock, uV: { value: 1 } }, vertexShader: 'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader: 'uniform sampler2D tDiffuse;uniform float uT,uV;varying vec2 vU;float r(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}void main(){vec2 d=vU-.5;vec4 c=texture2D(tDiffuse,vU);vec3 k=c.rgb*1.04,q=max(k-.62,0.);k=min(k,.62)+.38*(1.-exp(-q/.38));/* شانهٔ نرم برای هر رنگ: گدازه سرخ می‌ماند و زرد می‌سوزد */c.rgb=mix(k*12.92,1.055*pow(max(k,1e-5),vec3(.41666))-.055,step(.0031308,k));c.rgb*=1.-uV*dot(d,d)*.62;c.rgb+=(r(gl_FragCoord.xy+fract(uT)*61.)-.5)*.028;gl_FragColor=c;}' };

export function makeWorld(host) {
  let gl; try { gl = new THREE.WebGLRenderer({ powerPreference: 'high-performance' }); } catch (e) { console.warn(e); return null; }
  const small = matchMedia('(max-width:760px)').matches, scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 160);
  gl.domElement.className = 'gl'; host.append(gl.domElement);
  gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.localClippingEnabled = true; gl.toneMapping = THREE.NoToneMapping;
  const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
  const hemi = new THREE.HemisphereLight('#dcecff', '#b98a6c', .8), key = new THREE.DirectionalLight('#ffe6bf', 3.3), rimL = new THREE.DirectionalLight('#9cc8ff', 1.5);
  rimL.position.set(7, 5, -9); key.castShadow = true; key.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048); key.shadow.bias = -.0005; key.shadow.normalBias = .035; Object.assign(key.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 44 });
  scene.add(hemi, key, key.target, rimL);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { uT: clock, uE: { value: 2 }, uAsp: { value: 1 }, uA: { value: 0 }, uB: { value: 0 }, uM: { value: new THREE.Vector2() } }, vertexShader: 'varying vec2 vU;void main(){vU=position.xy*.5+.5;gl_Position=vec4(position.xy,1.,1.);}', fragmentShader: SKY }));
  sky.frustumCulled = false; sky.renderOrder = -1e4; scene.add(sky);
  const comp = new EffectComposer(gl, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: small ? 2 : 4 })), bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), .55, .75, 1.55), fin = new ShaderPass(FINISH);
  const full = bloom.setSize.bind(bloom); bloom.setSize = (a, b) => full(a / 2, b / 2); // درخشش نرم است؛ نصف وضوح کافی است
  comp.addPass(new RenderPass(scene, cam)); comp.addPass(bloom); comp.addPass(fin);
  let W = 1, H = 1, dpr = Math.min(devicePixelRatio, small ? 1.4 : 1.3), slow = 0;
  const w = { gl, scene, cam, sky: sky.material.uniforms, comp, bloom, key, ox: 0, oy: 0 };
  w.size = (a = innerWidth, b = innerHeight, r = dpr) => { W = a; H = b; gl.setPixelRatio(r); gl.setSize(W, H, false); comp.setPixelRatio(r); comp.setSize(W, H); cam.aspect = W / H; w.sky.uAsp.value = W / H; w.view(); };
  // جابه‌جایی قاب بر حسب پیکسل: ماکت با متن کنار صفحه تداخل نمی‌کند و همراه صفحه اسکرول می‌شود
  w.view = (ox = w.ox, oy = w.oy) => { w.ox = ox; w.oy = oy; cam.setViewOffset(W, H, ox, oy, W, H); };
  w.light = (def = {}, dim = 0) => {
    const sp = def.space, f = 1 - dim * .8; hemi.intensity = (sp ? Math.min(1.1, (def.ambient ?? .8) * .55) : .75) * (1 - dim * .5); scene.environmentIntensity = (sp ? .10 : .42) * (1 - dim * .6); rimL.intensity = (sp ? .15 : 1.5) * f; key.intensity = (sp ? 3.6 : 3.0) * f; key.color.set(sp ? '#fff3df' : '#ffe6bf');
  };
  w.aim = (x, y, z, tx) => { key.target.position.set(tx, 0, 0); key.position.set(x + tx, y, z); };
  w.render = dt => {
    clock.value += dt; comp.render(dt);
    // اگر دستگاه کند است، وضوح را کم‌کم پایین بیاور
    if (dt > .042) slow++; else if (dt > .024 && dt < .0315) slow += .5; // قفل ۳۰ قاب را کندی حساب نکن
     else slow = Math.max(0, slow - .5); if (slow > 50 && dpr > .9) { dpr = Math.max(.9, dpr * .82); slow = 0; w.size(); }
  };
  w.lookupDpr = () => dpr;
  return w;
}
