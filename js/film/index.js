// پخش‌کنندهٔ انیمیشن کارت‌ها: صحنهٔ هر پدیده را می‌سازد، پخش می‌کند، نگه می‌دارد و با لغزنده عقب و جلو می‌برد.
import { THREE, clamp, loadModels } from '../kit.js';
import { makeWorld, calm, MOODS } from '../world.js';
import { SPEC } from './specs.js';
import { build, idle } from './toys.js';
import { SKY } from './sky.js';
import { LIFE } from './life.js';
import { LAND } from './land.js';
import { SEA } from './sea.js';
import { TIME } from './time.js';
import { DEEP } from './deep.js';

export const FILMS = { ...SKY, ...LIFE, ...LAND, ...SEA, ...TIME, ...DEEP };
const NEED = { tree: 'tree', pine: 'pine', rock: 'rock', bird: 'bird', flower: 'flower', butterfly: 'butterfly', coral: 'coral_branch', mammoth: 'mammoth', ground: 'grass' };
const specOf = id => { const f = FILMS[id]; return [f?.s || SPEC[id], f?.x].filter(Boolean).join(' ; '); };
const needs = spec => [...new Set(spec.split(' ; ').flatMap(t => { const [k, a = ''] = t.trim().split(':'); return k === 'm' ? [a.split(',')[0]] : k === 'fish' ? [/#(?!f58a2a)/.test(a) ? 'tang' : 'clownfish'] : NEED[k] ? [NEED[k]] : []; }))];
const LOW = .38; // قاب کمی پایین‌تر را می‌بیند تا نوار پخش روی صحنه نیفتد
const ICON = { play: '<path d="M8 5L19 12L8 19Z"/>', pause: '<path d="M8 5V19M16 5V19"/>' };

export function makeFilm() {
  const box = document.createElement('div'); box.className = 'film'; const w = makeWorld(box); if (!w) return null;
  const bar = document.createElement('div'); bar.className = 'film-bar'; bar.innerHTML = '<p class="film-cap"></p><div><button class="round" type="button"></button><input type="range" min="0" max="1000" value="0" aria-label="جای انیمیشن"></div>';
  const cap = bar.querySelector('p'), btn = bar.querySelector('button'), bin = bar.querySelector('input'); box.append(bar);
  w.depth.soft = 0; w.scene.children.find(o => o.renderOrder === -1e4).visible = false; Object.assign(w.key.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5 }); w.key.shadow.camera.updateProjectionMatrix();
  const back = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShaderMaterial({ uniforms: { c: { value: new THREE.Color() } }, vertexShader: 'varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 c;varying vec2 v;void main(){float d=length(v-vec2(-.6,.8));gl_FragColor=vec4(c*mix(1.12,.74,smoothstep(.3,5.4,d))+c*.18*smoothstep(3.2,0.,d),1.);}' })); back.position.z = -1.1; w.scene.add(back);
  let cur = null, film = null, t = 0, on = false, play = !calm, last = 0, tick = 0, wanted = '', drag = null, yaw = 0, pit = 0, vy = 0, sizeKey = '', loop = 0;
  const icon = () => { btn.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${play ? ICON.pause : ICON.play}</svg>`; btn.setAttribute('aria-label', play ? 'نگه داشتن انیمیشن' : 'پخش انیمیشن'); }; icon();
  btn.onclick = () => { play = !play; icon(); }; bin.oninput = () => { t = bin.value / 1000; bin.style.setProperty('--p', t * 100 + '%'); play = false; icon(); };
  const cv = w.gl.domElement; cv.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); }); cv.addEventListener('pointermove', e => { if (!drag) return; yaw = clamp(yaw - (e.clientX - drag[0]) * .006, -.75, .75); pit = clamp(pit + (e.clientY - drag[1]) * .004, -.3, .4); drag = [e.clientX, e.clientY]; }); for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => { drag = null; });
  const clear = () => { if (!cur) return; w.scene.remove(cur.g); cur.g.traverse(o => { if (o.isMesh) { if (o.geometry.userData.own) o.geometry.dispose(); [o.material].flat().forEach(m => m.dispose()); if (o.isInstancedMesh) o.dispose(); } }); cur = null; };
  function set(u, dt = 0) { // صحنه در لحظهٔ u
    const D = film?.d || 10; cur.all.forEach((q, i) => { q.rest(); idle(q, u, D, dt, i); }); film?.f?.(cur.o, u, D); cur.all.forEach(q => { if (q.inst && !q.told) q.visible = false; });
    const c = film?.c; if (c) { const i = Math.min(c.length - 1, Math.floor(u * c.length)); if (cap.dataset.i !== cur.id + i) { cap.dataset.i = cur.id + i; cap.textContent = c[i]; cap.style.animation = 'none'; void cap.offsetWidth; cap.style.animation = ''; bin.setAttribute('aria-valuetext', `${c[i]} (بخش ${(i + 1).toLocaleString('fa-IR')} از ${c.length.toLocaleString('fa-IR')})`); } } else { cap.textContent = ''; bin.removeAttribute('aria-valuetext'); }
  }
  function look(dt) {
    if (!drag) { const k = Math.exp(-dt * 1.6); yaw *= k; pit *= k; } const a = w.cam.aspect, h = a > 1 ? Math.max(3.25 / a, 3.05) : 3.25, d = 21, y = yaw + (calm ? 0 : .07 * Math.sin(tick * .35)), p = pit + (calm ? 0 : .025 * Math.sin(tick * .27)); w.cam.fov = 2 * Math.atan(h / d) * 180 / Math.PI; w.cam.near = 12; w.cam.far = 45; w.cam.updateProjectionMatrix(); w.cam.position.set(Math.sin(y) * Math.cos(p) * d, Math.sin(p) * d - LOW, .7 + Math.cos(y) * Math.cos(p) * d); w.cam.lookAt(0, -LOW, .7); w.depth.focus = d;
  }
  const size = () => { const r = box.getBoundingClientRect(), k = `${Math.round(box.clientWidth)}x${Math.round(box.clientHeight)}`; if (!box.clientWidth || k === sizeKey) return; sizeKey = k; w.size(box.clientWidth, box.clientHeight); };
  function frame(now) { if (!on) return; loop = requestAnimationFrame(frame); const dt = clamp((now - last) / 1000 || 0, 0, .05); last = now; if (!cur || document.hidden) return; size(); tick += dt; if (play) t = (t + dt / (film?.d || 10)) % 1; set(t, dt); if (document.activeElement !== bin || play) { bin.value = Math.round(t * 1000); bin.style.setProperty('--p', t * 100 + '%'); } look(dt); w.render(dt); box.classList.add('ready'); }
  function mount(id, band) { clear(); film = FILMS[id]; const b = build(specOf(id), band); cur = { ...b, id }; w.scene.add(b.g); back.material.uniforms.c.value.set(b.bg); const dark = back.material.uniforms.c.value.getHSL({}).l < .12; w.mood(MOODS.indexOf(dark ? 'space' : film?.mood || 'sky')); w.light(film?.sun ? { space: true, ambient: .16 } : {}, dark ? .12 : 0); w.scene.environmentIntensity = film?.sun ? .035 : .62; if (film?.sun) { w.key.intensity = 5; w.scene.children.filter(o => o.isDirectionalLight && o !== w.key).forEach(o => { o.intensity = 0; }); } const [x, y, z] = film?.sun || [-4.5, 6.5, 8]; w.aim(x, y, z, 0); w.key.color.set('#eaf2ff'); w.bloom.strength = dark ? .26 : .2; cur.all.forEach(q => { q.still = film?.still?.includes(q.name); }); }
  return {
    el: box, w, FILMS,
    async open(id, band, host) { wanted = id; box.classList.remove('ready'); host.append(box); try { await loadModels(needs(specOf(id))); } catch (e) { console.warn(e); return; } if (wanted !== id) return; mount(id, band); yaw = pit = 0; t = calm ? .45 : 0; play = !calm; icon(); last = performance.now(); on = true; cancelAnimationFrame(loop); loop = requestAnimationFrame(frame); },
    close() { wanted = ''; on = false; cancelAnimationFrame(loop); clear(); box.remove(); box.classList.remove('ready'); },
    toggle() { btn.click(); },
    get busy() { return on; },
    /* برای بررسی: میانگین زمان ساخت یک فریم، به میلی‌ثانیه */
    async cost(id, band, W, H, n = 8) { on = false; document.body.append(box); await loadModels(needs(specOf(id))); mount(id, band); w.size(W, H); const g = w.gl.getContext(), px = new Uint8Array(4), one = i => { set(i / n, .016); look(.016); w.render(.016); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); }; one(0); one(1); const t0 = performance.now(); for (let i = 0; i < n; i++) one(i); const ms = (performance.now() - t0) / n; sizeKey = ''; clear(); box.remove(); return ms; },
    /* برای بررسی: چند لحظه از یک یا چند انیمیشن کنار هم */
    async sheet(list, times = [.1, .3, .5, .7, .9], px = 200) { const c = document.createElement('canvas'), x = c.getContext('2d'); on = false; c.width = px * times.length; c.height = px * list.length; document.body.append(box); for (let j = 0; j < list.length; j++) { const [id, band] = list[j]; await loadModels(needs(specOf(id))); mount(id, band); w.size(px, px, 1); for (let i = 0; i < times.length; i++) { for (let k = 5; k > 0; k--) set(times[i] - k * .004, .04); set(times[i], .016); look(1); w.render(0); x.drawImage(cv, i * px, j * px); } } sizeKey = ''; clear(); box.remove(); return c.toDataURL('image/jpeg', .85); },
  };
}
