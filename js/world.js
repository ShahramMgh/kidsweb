// دنیای پشت صفحه: یک بوم تمام‌صفحه، آسمانِ هر لایه، نور، درخشش و دوربین.
import { THREE, clock, GLNOISE, clamp, lerp, smooth } from './kit.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { lightMap, lightReady } from './earth.js';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';

export const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
export const MOODS = ['space', 'sky', 'life', 'land', 'sea', 'time', 'deep', 'core', 'studio', 'plan'];

/* ---------- پس‌زمینهٔ زنده؛ مرز دو لایه با اسکرول از صفحه رد می‌شود ---------- */
const SKY = GLNOISE + `
varying vec2 vU;uniform float uT,uE,uAsp;uniform int uA,uB;uniform vec2 uM;
vec3 lin(float r,float g,float b){return pow(vec3(r,g,b),vec3(2.2));}
float n2(vec2 p){return n3(vec3(p,1.7));}
float f2(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n2(p);p=p*2.07+3.1;a*=.5;}return s;}
float motes(vec2 p,float s,vec2 v,float r){p=p*s+v*uT;vec2 i=floor(p),f=fract(p)-.5;float h=h3(vec3(i,s));vec2 o=(vec2(h,fract(h*57.))-.5)*.6;float d=length(f-o),R=r*(.4+fract(h*91.));return smoothstep(R,R*.2,d)*step(.45,fract(h*31.))*(.5+.5*sin(uT*(.6+h)+h*40.));}
vec3 mood(int k,vec2 u,vec2 p){
  if(k==0){vec3 c=mix(lin(.26,.22,.50),lin(.045,.055,.17),smoothstep(-.15,.95,u.y));float a=f2(p*1.5+vec2(uT*.006,0.)),b=f2(p*2.6-a*1.4+4.);
    c+=lin(.62,.36,.80)*pow(a*b*2.4,3.)*.75+lin(.16,.50,.72)*pow(b*(1.-a)*2.1,3.)*.6+lin(.95,.62,.60)*pow(max(0.,1.-length(p-vec2(uAsp*-.45,-.55))),3.)*.35;
    for(int i=0;i<3;i++){float s=float(i)*26.+34.;vec2 q=p*s+uM*float(i+1)*.4,g=floor(q),f=fract(q)-.5;float h=h3(vec3(g,s));if(h>.86){vec2 o=(vec2(fract(h*71.),fract(h*133.))-.5)*.7;float d=length(f-o);c+=mix(vec3(.65,.78,1.),vec3(1.,.86,.68),fract(h*17.))*smoothstep(.11,.0,d)*(.55+.45*sin(uT*(1.+h*2.)+h*90.))*(1.6-float(i)*.35);}}return c;}
  if(k==1){float y=u.y+.03*f2(p*1.3);vec3 c=mix(lin(1.,.84,.74),lin(.64,.84,.96),smoothstep(-.12,.36,y));c=mix(c,lin(.24,.55,.88),smoothstep(.25,1.08,y));vec2 sp=p-vec2(-uAsp*.5,.30);c+=lin(1.,.78,.50)*pow(max(0.,1.-length(sp)*.75),3.)*.6;
    for(int i=0;i<2;i++){float z=float(i);vec2 q=p*vec2(.95+z*.55,2.3+z*1.1)+vec2(uT*(.008+z*.007)+z*7.,z*3.)+uM*(.03+z*.04);float wr=f2(q*1.7+uT*.008)*.9,a=f2(q+wr),l=f2(q+vec2(-.14,.20)+wr);
      float d=smoothstep(.50,.76,a+.06*(1.-u.y));vec3 cl=mix(lin(.76,.84,.98),lin(1.,.98,.96)*1.12,clamp(.62+(a-l)*4.5,0.,1.));c=mix(c,cl,d*(.62+z*.16));}
    return c;}
  if(k==2){vec3 c=mix(lin(.06,.22,.19),lin(.46,.68,.46),smoothstep(-.05,1.2,u.y+.25*f2(p*1.4)));for(int i=0;i<3;i++){float z=float(i),x=p.x*(2.2+z*1.1)+z*5.3+uM.x*.05*(z+1.),w=n2(vec2(x*2.,z*9.)),t=smoothstep(.10+.05*z,.02,abs(fract(x)-.5+(w-.5)*.25+(u.y-.5)*.05))*step(.35,h3(vec3(floor(x),z,3.)));c=mix(c,mix(lin(.30,.52,.40),lin(.07,.20,.18),z*.5),t*(.20+.16*z)*smoothstep(-.1,.5,u.y));}/* تنهٔ درخت‌ها در مه */vec2 q=p-vec2(-uAsp*.42,.95);float an=atan(q.x,-q.y),ry=n2(vec2(an*7.,uT*.05))*n2(vec2(an*17.+3.,uT*.08));c+=lin(.98,.94,.62)*ry*smoothstep(2.1,.1,length(q))*.50;
    c+=lin(.86,.98,.55)*(motes(p,4.,vec2(.03,-.05),.05)*.35+motes(p,9.,vec2(-.05,-.09),.07)*.4)+lin(.2,.6,.4)*motes(p+uM*.05,2.2,vec2(.02,-.02),.22)*.10;return c;}
  if(k==3){vec3 c=mix(lin(1.,.70,.45),lin(.27,.27,.50),smoothstep(-.02,1.,u.y));c=mix(c,lin(.80,.45,.48),smoothstep(.18,.55,u.y)*(1.-smoothstep(.5,1.05,u.y))*.75);{float cl=smoothstep(.52,.75,f2(p*vec2(1.1,4.2)+vec2(uT*.006,2.)));c=mix(c,lin(1.,.74,.58),cl*.35*smoothstep(.2,.7,u.y));}float sd=length(p-vec2(-uAsp*.30,-.12));c+=lin(1.,.66,.28)*(pow(max(0.,1.-sd*.9),4.)*.8);
    for(int i=0;i<3;i++){float z=float(i),y=.34-z*.115+(n2(vec2(p.x*(1.6+z*.8)+z*9.+uM.x*.06*(z+1.),z))-.5)*.24+(f2(vec2(p.x*5.+z*5.,z))-.5)*.08;c=mix(c,mix(lin(.68,.42,.46),lin(.27,.17,.29),z*.5),smoothstep(y+.004,y-.004,u.y)*(.86));}
    return c+lin(1.,.75,.4)*motes(p,8.,vec2(-.12,-.02),.045)*.35;}
  if(k==4){vec3 c=mix(lin(.03,.16,.30),lin(.22,.70,.76),pow(smoothstep(-.1,1.1,u.y),1.35));vec2 q=p-vec2(-.1,1.35);float an=atan(q.x,-q.y),ry=n2(vec2(an*11.+uT*.07,uT*.11))*n2(vec2(an*23.-uT*.05,2.));c+=lin(.45,.92,.96)*ry*smoothstep(.0,1.,u.y+.25)*.42;
    float ca=pow(1.-abs(n2(p*5.+vec2(uT*.13,uT*.1))-n2(p*5.4-vec2(uT*.1,-uT*.12)+7.)),14.);c+=lin(.5,1.,1.)*ca*smoothstep(.55,1.05,u.y)*.22;
    return c+lin(.6,.95,1.)*(motes(p,7.,vec2(.02,-.24),.06)*.3+motes(p,15.,vec2(-.03,-.4),.09)*.22);}
  if(k==5){float w=f2(vec2(p.x*.9,p.y*.6+3.)),y=u.y*6.5+w*2.6+uM.y*.05,i=floor(y),f=fract(y),h=h3(vec3(i,4.,2.));vec3 c=mix(lin(.40,.24,.27),lin(.72,.44,.34),h);c=mix(c,lin(.90,.68,.46),step(.74,fract(h*13.))*.7);c=mix(c,lin(.46,.42,.50),step(.86,fract(h*29.))*.5);c*=.80+.26*smoothstep(0.,.3,f)*smoothstep(1.,.85,f)+.22*(f2(p*vec2(4.,18.))-.5);
    return c*(.52+.58*smoothstep(1.4,.1,length(p-vec2(-.25,.15))))+lin(1.,.80,.55)*pow(max(0.,1.-length(p-vec2(-uAsp*.42,.5))*.8),3.)*.28+lin(1.,.7,.4)*motes(p,9.,vec2(.05,.03),.04)*.18;}
  if(k==6){float w=f2(p*1.6+uT*.012),f=f2(p*2.2+w*2.1+vec2(0.,uT*.02)),v=smoothstep(.055,0.,abs(f-.5));vec3 c=mix(lin(.13,.08,.17),lin(.36,.15,.19),w)*(.8+.4*f2(p*7.));float g=smoothstep(.16,0.,abs(f-.5))*(.35+.65*smoothstep(.9,.0,u.y));
    return c+lin(.95,.32,.12)*g*.16+lin(1.,.62,.28)*v*(.35+.65*smoothstep(.9,0.,u.y))*.26+lin(1.,.5,.15)*motes(p,8.,vec2(.05,-.35),.05)*1.3;}
  if(k==8){/* کارگاه: دیوار تخته‌سوراخ‌دار، چراغ گرم و نورهای محو */float l=length((p-vec2(-uAsp*.24,.44))*vec2(.8,1.));vec3 c=mix(lin(.10,.17,.23),lin(.20,.36,.41),smoothstep(1.15,.0,l));c+=lin(1.,.76,.46)*pow(max(0.,1.-l*.95),2.6)*.42;
    vec2 g=fract(p*15.)-.5;c*=1.-.30*smoothstep(.13,.07,length(g))*smoothstep(-.02,.30,u.y);c=mix(c,lin(.15,.10,.09),smoothstep(.16,-.10,u.y)*.75);
    for(int i=0;i<2;i++){float z=float(i),s=2.6+z*2.4;vec2 q=p*s+uM*.10*(z+1.)+vec2(z*3.7,0.),b=floor(q);float h=h3(vec3(b,s));vec2 o=(vec2(fract(h*57.),fract(h*113.))-.5)*.4;float d=length(fract(q)-.5-o),R=.10+.16*fract(h*31.);c+=mix(lin(1.,.70,.40),lin(.45,.85,.85),fract(h*17.))*smoothstep(R,R-.05,d)*step(.70,h)*.055*(.7+.3*sin(uT*.5+h*30.))*smoothstep(.22,.55,u.y);}
    return c;}
  if(k==9){/* کاغذ نقشهٔ فنی */vec3 c=mix(lin(.05,.17,.40),lin(.12,.34,.66),smoothstep(1.25,.05,length(p-vec2(-.15,.05))));c*=.95+.10*f2(p*6.);vec2 a=abs(fract(p*18.+.5)-.5)/18.,b=abs(fract(p*3.6+.5)-.5)/3.6;float px=.0011;c+=lin(.55,.78,1.)*(smoothstep(px*1.4,0.,min(a.x,a.y))*.10+smoothstep(px*2.,0.,min(b.x,b.y))*.20);return c;}
  vec2 q=p-vec2(0.,-.15);float r=length(q),w=f2(q*2.6+f2(q*1.8-uT*.05)*1.8+uT*.03);vec3 c=mix(lin(1.,.90,.66)*1.45,lin(1.,.42,.07)*1.35,smoothstep(.1,.85,r+(w-.5)*.6));return mix(c,lin(.36,.05,.03),smoothstep(.65,1.35,r+(w-.5)*.5));}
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
  fragmentShader: 'uniform sampler2D tDiffuse;uniform float uT,uV;varying vec2 vU;float r(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}void main(){vec2 d=vU-.5;vec4 c=texture2D(tDiffuse,vU);float lu=dot(c.rgb,vec3(.2126,.7152,.0722));vec3 k=mix(vec3(lu),c.rgb,1.07);k*=mix(vec3(.985,1.,1.05),vec3(1.05,1.01,.95),smoothstep(.02,.55,lu));k=max(k,0.)*1.05+vec3(.0016,.0018,.0034);vec3 q=max(k-.62,0.);k=min(k,.62)+.38*(1.-exp(-q/.38));/* شانهٔ نرم برای هر رنگ: گدازه سرخ می‌ماند و زرد می‌سوزد */c.rgb=mix(k*12.92,1.055*pow(max(k,1e-5),vec3(.41666))-.055,step(.0031308,k));c.rgb*=1.-uV*dot(d,d)*.42;c.rgb+=(r(gl_FragCoord.xy+fract(uT)*61.)-.5)*.012;gl_FragColor=c;}' };


/* سایهٔ تماسی (جایی که اجسام به هم می‌رسند تیره‌تر می‌شود) و محو شدن آرام دورها، از روی بافت عمق */
const FSV = 'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}';
const POS = 'uniform sampler2D tD;uniform mat4 uI;vec3 at(vec2 u){vec4 q=uI*vec4(vec3(u,texture2D(tD,u).r)*2.-1.,1.);return q.xyz/q.w;}';
class Depth extends Pass {
  constructor(cam) {
    super(); this.cam = cam; this.focus = 18; this.soft = 1; this.t = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false });
    this.ao = new FullScreenQuad(new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { tD: { value: null }, uI: { value: new THREE.Matrix4() }, uP: { value: 1 }, uX: { value: new THREE.Vector2() } }, vertexShader: FSV, fragmentShader: POS + `uniform float uP;uniform vec2 uX;varying vec2 vU;
      void main(){float d=texture2D(tD,vU).r;if(d>=.99999){gl_FragColor=vec4(1.);return;}vec3 p=at(vU),r=at(vU+vec2(uX.x,0.))-p,l=p-at(vU-vec2(uX.x,0.)),t=at(vU+vec2(0.,uX.y))-p,b=p-at(vU-vec2(0.,uX.y));
      vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(t.z)<abs(b.z)?t:b));float R=min(.16,.5*uP*.85/-p.z),g=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832,s=0.;
      for(int i=0;i<12;i++){float f=(float(i)+.5)/12.,a=g+float(i)*2.39996;vec2 o=vec2(cos(a)*uX.x/uX.y,sin(a))*R*sqrt(f)*f;vec3 q=at(vU+o)-p;float dd=dot(q,q);s+=max(0.,dot(n,q)-.02+p.z*.0008)/(dd+.02)*smoothstep(1.1,.2,dd);}
      gl_FragColor=vec4(clamp(1.-s*.17,0.,1.));}` }));
    this.mix = new FullScreenQuad(new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { tC: { value: null }, tD: { value: null }, tA: { value: this.t.texture }, uI: { value: new THREE.Matrix4() }, uX: { value: new THREE.Vector2() }, uF: { value: 18 }, uS: { value: 1 } }, vertexShader: FSV, fragmentShader: POS + `uniform sampler2D tC,tA;uniform vec2 uX;uniform float uF,uS;varying vec2 vU;
      void main(){vec4 c=texture2D(tC,vU);float d=texture2D(tD,vU).r;if(d>=.99999){gl_FragColor=c;return;}float z=-at(vU).z,k=clamp(abs(z-uF)/uF*1.7-.30,0.,1.)*3.2*uS;
      if(k>.35){float w=1.;for(int i=0;i<10;i++){float a=float(i)*2.39996,r=sqrt((float(i)+.7)/10.);vec2 o=vU+vec2(cos(a),sin(a))*r*k*uX;float q=step(texture2D(tD,o).r,.99999);c+=texture2D(tC,o)*q;w+=q;}c/=w;}
      float s=0.,W=0.;for(int x=-1;x<3;x++)for(int y=-1;y<3;y++){vec2 o=vU+(vec2(x,y)-.5)*uX*2.;float e=1./(.05+abs(-at(o).z-z));s+=texture2D(tA,o).r*e;W+=e;}
      float a=s/W;gl_FragColor=vec4(c.rgb*mix(vec3(.30,.26,.42),vec3(1.),a),c.a);}` }));
  }
  setSize(w, h) { this.t.setSize(Math.ceil(w / 2), Math.ceil(h / 2)); this.ao.material.uniforms.uX.value.set(2 / w, 2 / h); this.mix.material.uniforms.uX.value.set(1 / w, 1 / h); }
  render(gl, write, read) {
    const A = this.ao.material.uniforms, M = this.mix.material.uniforms; A.tD.value = M.tD.value = read.depthTexture; M.tC.value = read.texture; A.uI.value.copy(this.cam.projectionMatrixInverse); M.uI.value.copy(this.cam.projectionMatrixInverse); A.uP.value = this.cam.projectionMatrix.elements[5]; M.uF.value = this.focus; M.uS.value = this.soft;
    gl.setRenderTarget(this.t); this.ao.render(gl); gl.setRenderTarget(write); this.mix.render(gl);
  }
}

/* نور هر لایه: [آسمان، افق، زمین، رنگ خورشید، شدت، نور پشت] */
const LIGHT = [['#27306b', '#5b5296', '#241c46', '#fff0da', 3.0, '#a9b8ff'], ['#6fa8e6', '#ffe0c8', '#c0a99b', '#ffe6c4', 3.0, '#bcd9ff'], ['#a9d9a0', '#f4f0c0', '#3d6a4c', '#fff0c2', 2.9, '#c9ffd9'], ['#8a8cd0', '#ffc49a', '#9a6a62', '#ffd9a8', 3.1, '#b6a8ff'],
  ['#8fe0ea', '#79c4d4', '#1f5a78', '#e9fff6', 2.7, '#8fe6ff'], ['#c9a0a0', '#ffd6a6', '#96664e', '#ffdcab', 3.1, '#d8b6ff'], ['#5a4a7c', '#e08a62', '#8a3a30', '#ffd8b4', 2.9, '#ff9c78'], ['#ffb066', '#ffd59a', '#b04a20', '#ffe0b0', 3, '#ff9c78'],
  ['#7fa6b4', '#ffd2a0', '#6b4a38', '#ffe2b8', 3.2, '#9fe0e6'], ['#9cc4ff', '#cfe2ff', '#2a5aa0', '#f4f8ff', 2.9, '#a8ccff']];

export function makeWorld(host) {
  let gl; try { gl = new THREE.WebGLRenderer({ powerPreference: 'high-performance' }); } catch (e) { console.warn(e); return null; }
  const small = matchMedia('(max-width:760px)').matches, scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 160);
  gl.domElement.className = 'gl'; host.append(gl.domElement);
  gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.localClippingEnabled = true; gl.toneMapping = THREE.NoToneMapping;
  const pm = new THREE.PMREMGenerator(gl), envs = [], dome = new THREE.Scene(), D = { a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, c: { value: new THREE.Color() }, s: { value: new THREE.Color() } };
  dome.add(new THREE.Mesh(new THREE.SphereGeometry(10, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: D, vertexShader: 'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 a,b,c,s;varying vec3 vP;void main(){vec3 d=normalize(vP);vec3 k=d.y>0.?mix(b,a,smoothstep(0.,.75,d.y)):mix(b*.8,c,smoothstep(0.,.35,-d.y));k*=1.15;k+=s*(smoothstep(.80,.97,dot(d,normalize(vec3(-.5,.75,.6))))*9.+smoothstep(.90,.98,dot(d,normalize(vec3(.85,.35,-.3))))*3.);gl_FragColor=vec4(k,1.);}' })));
  const envOf = k => { if (!envs[k]) { const L = LIGHT[k]; D.a.value.set(L[0]); D.b.value.set(L[1]); D.c.value.set(L[2]); D.s.value.set(L[3]); const c = i => new THREE.Color(L[i]), lum = c => .2126 * c.r + .7152 * c.g + .0722 * c.b, real = lightMap(k, (lum(c(0)) * .55 + lum(c(1)) * .45) * 1.15 + .12, c(2)); envs[k] = real ? pm.fromEquirectangular(real).texture : pm.fromScene(dome, .03).texture; real?.dispose(); } return envs[k]; };
  lightReady.then(() => { envs.length = 0; if (mood >= 0) scene.environment = envOf(mood); });
  const hemi = new THREE.HemisphereLight('#dcecff', '#b98a6c', .8), key = new THREE.DirectionalLight('#ffe6bf', 3.3), rimL = new THREE.DirectionalLight('#9cc8ff', 1.5);
  rimL.position.set(7, 5, -9); key.castShadow = true; key.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048); key.shadow.bias = -.0005; key.shadow.normalBias = .035; Object.assign(key.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 44 });
  scene.add(hemi, key, key.target, rimL);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { uT: clock, uE: { value: 2 }, uAsp: { value: 1 }, uA: { value: 0 }, uB: { value: 0 }, uM: { value: new THREE.Vector2() } }, vertexShader: 'varying vec2 vU;void main(){vU=position.xy*.5+.5;gl_Position=vec4(position.xy,1.,1.);}', fragmentShader: SKY }));
  sky.frustumCulled = false; sky.renderOrder = -1e4; scene.add(sky);
  const depthy = new Depth(cam), rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: small ? 2 : 4, depthTexture: new THREE.DepthTexture(4, 4) });
  const comp = new EffectComposer(gl, rt), bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), .50, .85, 1.25), fin = new ShaderPass(FINISH);
  const full = bloom.setSize.bind(bloom); bloom.setSize = (a, b) => full(a / 2, b / 2); // درخشش نرم است؛ نصف وضوح کافی است
  comp.addPass(new RenderPass(scene, cam)); comp.addPass(depthy); comp.addPass(bloom); comp.addPass(fin);
  let W = 1, H = 1, dpr = Math.min(devicePixelRatio, small ? 1.4 : 1.3), slow = 0;
  const w = { gl, scene, cam, sky: sky.material.uniforms, comp, bloom, key, depth: depthy, ox: 0, oy: 0 }; let mood = -1, sun = 3;
  w.mood = k => { if (k === mood) return; mood = k; const L = LIGHT[k]; scene.environment = envOf(k); hemi.color.set(L[0]).lerp(new THREE.Color('#ffffff'), .45); hemi.groundColor.set(L[2]); key.color.set(L[3]); rimL.color.set(L[5]); sun = L[4]; };
  w.mood(0);
  w.room = () => [innerWidth, innerHeight]; // اندازهٔ جایی که بوم در آن نشسته: تمام صفحه یا پنجرهٔ کتاب
  w.size = (a = w.room()[0], b = w.room()[1], r = dpr) => { W = a; H = b; gl.setPixelRatio(r); gl.setSize(W, H, false); comp.setPixelRatio(r); comp.setSize(W, H); cam.aspect = W / H; w.sky.uAsp.value = W / H; w.view(); };
  // جابه‌جایی قاب بر حسب پیکسل: ماکت با متن کنار صفحه تداخل نمی‌کند و همراه صفحه اسکرول می‌شود
  w.view = (ox = w.ox, oy = w.oy) => { w.ox = ox; w.oy = oy; cam.setViewOffset(W, H, ox, oy, W, H); };
  w.light = (def = {}, dim = 0) => {
    const sp = def.space, f = 1 - dim * .8; hemi.intensity = (sp ? Math.min(1.1, (def.ambient ?? .8) * .55) : .75) * (1 - dim * .5); scene.environmentIntensity = (sp ? .10 : .62) * (1 - dim * .6); rimL.intensity = (sp ? .15 : 1.7) * f; key.intensity = (sp ? 3.6 : sun) * f;
  };
  w.aim = (x, y, z, tx) => { key.target.position.set(tx, 0, 0); key.position.set(x + tx, y, z); };
  w.render = dt => {
    clock.value += dt; comp.render(dt);
    // اگر دستگاه کند است، وضوح را کم‌کم پایین بیاور
    if (dt > .042) slow++; else if (dt > .024 && dt < .0315) slow += .5; // قفل ۳۰ قاب را کندی حساب نکن
     else slow = Math.max(0, slow - .5); if (slow > 50 && dpr > .9) { dpr = Math.max(.9, dpr * .82); slow = 0; if (dpr < 1) depthy.soft = 0; w.size(); }
  };
  w.lookupDpr = () => dpr;
  return w;
}
