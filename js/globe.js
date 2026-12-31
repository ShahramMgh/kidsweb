// کرهٔ زمین با خط ساحلی دقیق و شیدر: قاره‌ها، دریا، ابر، یخ و گدازه. قاره‌ها می‌توانند تا پانگه‌آ عقب بروند.
import { THREE, halo, glow, group, mesh, lerp, clock, GLNOISE } from './kit.js';

const rad = Math.PI / 180;
export const ll = (lat, lon, r = 1) => new THREE.Vector3(Math.cos(lat * rad) * Math.cos(lon * rad) * r, Math.sin(lat * rad) * r, -Math.cos(lat * rad) * Math.sin(lon * rad) * r);
// چرخش هر صفحه از جای امروز به جای آن در پانگه‌آ (آفریقا ثابت است؛ تقریبی)
const rot = (lat, lon, deg) => new THREE.Quaternion().setFromAxisAngle(ll(lat, lon).normalize(), deg * rad);
const move = (a, b, spin) => rot(b[0], b[1], spin).multiply(new THREE.Quaternion().setFromUnitVectors(ll(...a), ll(...b)));
const NA = rot(67.6, -14, 75);
const PANGAEA = [new THREE.Quaternion(), rot(44, -30.6, 57), NA, NA.clone().multiply(rot(88.5, 27.7, -38)),
  move([20, 78], [-33, 50], 40), move([-25, 134], [-58, 98], 40), move([-85, 60], [-62, 38], 20), new THREE.Quaternion()];

// نقشه: قرمز = فاصله تا ساحل، سبز = شمارهٔ صفحهٔ قاره‌ای
let map; const getMap = () => { if (!map) { map = new THREE.TextureLoader().load(new URL('../img/earth.png', import.meta.url).href); map.colorSpace = THREE.NoColorSpace; map.generateMipmaps = false; map.minFilter = map.magFilter = THREE.LinearFilter; map.wrapS = THREE.RepeatWrapping; } return map; };

const HEAD = GLNOISE + `
uniform sampler2D uMap;uniform vec4 uQ[8];uniform float uT,uDrift,uReal,uMolten,uIce,uGreen,uCloud,uCut;uniform float uYaw;varying vec3 vP;
vec2 uvOf(vec3 v){return vec2(atan(-v.z,v.x)/6.2831853+.5,asin(clamp(v.y,-1.,1.))/3.1415927+.5);}
vec3 qr(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
float land(vec3 p){
  if(uReal<.5)return (fbm3(p*2.1+3.)-.62+uReal*.35)*3.;
  if(uDrift<.002)return texture2D(uMap,uvOf(p)).r*2.-1.;
  float d=-1.;for(int k=0;k<8;k++){vec3 v=qr(uQ[k],p);vec2 u=uvOf(v);int id=int(texelFetch(uMap,ivec2(u*vec2(2048.,1024.)),0).g*255./28.+.5);if(id==k+1)d=max(d,texture2D(uMap,u).r*2.-1.);}
  return d;}
vec3 lin(float r,float g,float b){return pow(vec3(r,g,b),vec3(2.2));}
vec3 gEm;float gH,gRough;`;
const BODY = `
  vec3 p=normalize(vP);float ang=0.;
  if(uCut>0.){float c=cos(uYaw),s=sin(uYaw);ang=atan(p.x*c+p.z*s,-p.x*s+p.z*c)-.7853982;if(abs(ang)<uCut*.5)discard;}
  float d=land(p),lat=abs(p.y),w=max(fwidth(d),.012),L=smoothstep(-w,w,d-.004);
  float n1=fbm3(p*4.+2.),n2=fb2(p*13.),n3a=fb2(p*38.);
  float dry=smoothstep(.13,.32,lat+(n1-.5)*.22)*(1.-smoothstep(.5,.66,lat+(n1-.5)*.25));
  vec3 green=mix(lin(.10,.30,.13),lin(.36,.52,.20),n2),sand=mix(lin(.78,.60,.36),lin(.92,.78,.52),n2),rock=mix(lin(.42,.30,.24),lin(.62,.48,.38),n2);
  vec3 ground=mix(rock,sand,n1);
  ground=mix(ground,mix(green,sand,clamp(dry*(.55+n1*.8),0.,1.)),uGreen);
  ground=mix(ground,lin(.40,.44,.32),uGreen*smoothstep(.72,.9,lat));
  float ridge=pow(1.-abs(fbm3(p*7.+4.)*2.-1.),3.)*smoothstep(.1,.6,d);
  ground=mix(ground,rock*1.1,ridge*.55);ground*=.72+.56*n3a;
  float shelf=smoothstep(-.42,0.,d);
  vec3 sea=mix(lin(.02,.13,.36),lin(.05,.52,.66),shelf*shelf*shelf);sea=mix(sea,lin(.05,.30,.52),n1*.35);
  if(uGreen<.5)sea=mix(sea,lin(.10,.42,.42),1.-uGreen*2.);
  vec3 col=mix(sea,ground,L);
  float capE=mix(1.02,-.08,uIce)-(L*.06)+(n2-.5)*.09;float antarctic=step(p.y,0.)*.045*L;
  float ice=smoothstep(capE-antarctic-.012,capE-antarctic+.012,lat+.03);
  col=mix(col,lin(.90,.95,1.)*(.82+.3*n3a),ice);
  gH=L*(.010+ridge*.045+n3a*.012)+ice*.014;gRough=mix(.32+.2*n2,.92,max(L,ice));
  vec3 cp=p+vec3(uT*.006,0.,uT*.004);float cw=fbm3(cp*3.2+fb2(cp*2.+uT*.01)*1.7);
  float cloudy=smoothstep(.52,.74,cw+.08*sin(p.y*9.+cw*5.))*uCloud;
  col=mix(col,vec3(.92),cloudy*.9);gRough=mix(gRough,1.,cloudy);gH=mix(gH,.05*cw,cloudy);
  gEm=vec3(0.);
  if(uMolten>0.){float f=fbm3(p*4.+vec3(0.,uT*.03,0.)+fb2(p*6.)*1.3);float vein=smoothstep(.11,0.,abs(f-.5));vein=max(vein,smoothstep(.62,.74,f));float M=smoothstep(0.,.8,uMolten*1.5+(n1-.5)*.6);
    col=mix(col,mix(lin(.16,.07,.06),lin(.32,.14,.10),n2),M);gEm=mix(lin(.95,.22,.03),lin(1.,.72,.22),vein*vein)*vein*2.2*M;gH+=M*(1.-vein)*.03;}
  diffuseColor.rgb=col;`;

const AIR = { vertexShader: 'varying vec3 vN,vV;void main(){vec4 q=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-q.xyz);gl_Position=projectionMatrix*q;}',
  fragmentShader: 'uniform vec3 uC;uniform float uA;varying vec3 vN,vV;void main(){float f=dot(normalize(vN),normalize(vV));float a=pow(clamp(-f*2.0,0.,1.),3.6);gl_FragColor=vec4(uC*a*uA,a);}' };

/* state = {drift ۰ امروز تا ۱ پانگه‌آ، real ۰ خشکی خیالی تا ۱ واقعی، molten، ice، green، clouds} */
export function makeGlobe(R = 1) {
  const U = { uMap: { value: getMap() }, uQ: { value: PANGAEA.map(() => new THREE.Vector4(0, 0, 0, 1)) }, uT: clock, uDrift: { value: 0 }, uReal: { value: 1 }, uMolten: { value: 0 }, uIce: { value: .0 }, uGreen: { value: 1 }, uCloud: { value: .8 }, uCut: { value: 0 }, uYaw: { value: 0 } };
  const m = new THREE.MeshStandardMaterial({ color: '#fff', roughness: .8 });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + HEAD).replace('#include <color_fragment>', BODY)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=gRough;').replace('#include <normal_fragment_maps>', 'normal=bumpN(-vViewPosition,normal,gH*' + R.toFixed(2) + ',faceDirection);')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance=gEm;');
  };
  m.customProgramCacheKey = () => 'zr-globe' + R;
  const g = mesh(new THREE.SphereGeometry(1, 128, 80), m); g.scale.setScalar(R); g.U = U;
  const air = new THREE.Mesh(new THREE.SphereGeometry(1.13, 64, 40), new THREE.ShaderMaterial({ ...AIR, uniforms: { uC: { value: new THREE.Color('#4aa8ff') }, uA: { value: .8 } }, side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  g.add(air); g.air = air; g.under = air;
  const I = new THREE.Quaternion(), q = new THREE.Quaternion();
  g.paint = ({ drift = 0, real = 1, molten = 0, ice = 0, green = 1, clouds } = {}) => {
    U.uDrift.value = drift; U.uReal.value = real; U.uMolten.value = molten; U.uIce.value = ice; U.uGreen.value = green; U.uCloud.value = clouds ?? .8 * (1 - molten);
    PANGAEA.forEach((k, i) => { q.copy(I).slerp(k, drift).invert(); U.uQ.value[i].set(q.x, q.y, q.z, q.w); });
    air.material.uniforms.uC.value.set('#4aa8ff').lerp(new THREE.Color('#ff6a2a'), molten);
  };
  return g;
}

/* ماه با دهانه‌ها و دریاهای تیره */
export function moonBall(r, x = 0, y = 0, z = 0) {
  const m = new THREE.MeshStandardMaterial({ color: '#d8d4d0', roughness: .95 });
  m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;' + GLNOISE + 'float crat(vec3 p,float s){vec3 q=p*s,i=floor(q),f=fract(q);float h=0.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 g=vec3(x,y,z),o=vec3(h3(i+g),h3(i+g+3.1),h3(i+g+7.7));float R=.12+.3*h3(i+g+1.3),d=length(g+o-f)/R;h+=d<1.35?(smoothstep(1.35,1.,d)*.5-smoothstep(1.,.55,d)*1.1)*R:0.;}return h;}')
      .replace('#include <color_fragment>', 'vec3 p=normalize(vP);float cr=crat(p,3.)+crat(p,7.)*.5+crat(p,15.)*.25,mare=smoothstep(.5,.62,fbm3(p*1.7+4.));diffuseColor.rgb*=mix(1.,.55,mare)*(.8+.4*fbm3(p*9.))*(1.+cr*.6);')
      .replace('#include <normal_fragment_maps>', `normal=bumpN(-vViewPosition,normal,(cr*.16+fbm3(p*22.)*.02)*${r.toFixed(2)},faceDirection);`);
  };
  m.customProgramCacheKey = () => 'zr-moon' + r;
  return mesh(new THREE.SphereGeometry(r, 64, 48), m, x, y, z);
}
/* خورشید با سطح جوشان */
export function sunBall(r, x = 0, y = 0, z = 0) {
  const m = new THREE.ShaderMaterial({ uniforms: { uT: clock }, vertexShader: 'varying vec3 vP,vN,vV;void main(){vP=normalize(position);vec4 q=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-q.xyz);gl_Position=projectionMatrix*q;}',
    fragmentShader: GLNOISE + 'uniform float uT;varying vec3 vP,vN,vV;void main(){float f=fbm3(vP*5.+vec3(uT*.08)+fbm3(vP*3.-uT*.05)*1.6),e=pow(clamp(dot(normalize(vN),vV),0.,1.),.55);vec3 c=mix(vec3(1.,.40,.10),vec3(1.,.80,.42),smoothstep(.25,.72,f))*mix(.95,1.75,e);gl_FragColor=vec4(c,1.);}' });
  const o = mesh(new THREE.SphereGeometry(r, 64, 48), m, x, y, z, false); o.add(halo(r * 3.4, '#ff9a4a', .8)); return o;
}

/* کرهٔ صفحهٔ اول: پوسته باز می‌شود و گوشته و هسته پیدا می‌شوند. open(زاویه) */
export function cutGlobe(R = 2) {
  const globe = makeGlobe(R), g = group(globe); globe.castShadow = globe.receiveShadow = false;
  const face = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uT: clock, uS: { value: 1 } },
    vertexShader: 'varying vec3 vO;void main(){vO=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: GLNOISE + `uniform float uT,uS;varying vec3 vO;vec3 lin(float r,float g,float b){return pow(vec3(r,g,b),vec3(2.2));}
      void main(){float r=length(vO.xy),a=atan(vO.y,vO.x);vec3 q=vec3(vO.xy*3.,uS*7.);
      float w=fbm3(q*1.2+vec3(0.,0.,uT*.05)),f=fbm3(q*2.2+w*2.4+vec3(cos(a),sin(a),0.)*-uT*.04),x=r+(w-.5)*.018;
      vec3 crust=mix(lin(.26,.17,.14),lin(.48,.33,.25),n3(vO*40.)),up=mix(lin(.55,.12,.07),lin(.86,.30,.12),f),low=mix(lin(.78,.20,.06),lin(1.,.48,.14),f),outer=mix(lin(1.,.50,.10),lin(1.,.80,.32),f)*1.35,inner=lin(1.,.93,.70)*2.1;
      vec3 c=crust;c=mix(up,c,smoothstep(.962,.968,x));c=mix(low,c,smoothstep(.80,.815,x));c=mix(outer,c,smoothstep(.545,.56,x));c=mix(inner,c,smoothstep(.19,.215,x));
      float vein=smoothstep(.06,0.,abs(f-.52))*step(.56,r)*step(r,.95);c+=lin(1.,.5,.12)*vein*.5;
      c*=mix(.62,1.,uS)*(.75+.5*smoothstep(1.,.3,r));gl_FragColor=vec4(c,1.);}` });
  const faces = [0, 1].map(i => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 96, -Math.PI / 2, Math.PI), face.clone()); m.material.uniforms.uT = clock; m.material.uniforms.uS.value = i ? 1 : .55; m.scale.setScalar(R * 1.001); g.add(m); return m; });
  const core = mesh(new THREE.SphereGeometry(.2 * R, 48, 32), glow('#ffe9a8')); core.material.color.multiplyScalar(1.7); core.castShadow = false; g.add(core); g.core = core; g.globe = globe;
  g.open = a => { globe.U.uCut.value = a; globe.U.uYaw.value = globe.rotation.y; faces.forEach((m, i) => { m.visible = a > .001; m.rotation.y = Math.PI / 4 + (i ? 1 : -1) * a / 2 - Math.PI / 2; }); core.visible = a > .02; };
  g.open(0); return g;
}
export { lerp };
