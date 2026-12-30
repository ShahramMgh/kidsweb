import { THREE, fa, clamp, lerp, smooth, audio, tone, loadModels } from './kit.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { makeWorld, calm } from './world.js';
import { cutGlobe } from './globe.js';
import { BANDS, LIVE, TOTAL } from './catalog.js';
import { art } from './art.js';

const $ = id => document.getElementById(id), B = document.body;
const store = { get: () => { try { return JSON.parse(localStorage.getItem('zir-o-ru') || '[]'); } catch { return []; } }, add: id => { try { localStorage.setItem('zir-o-ru', JSON.stringify([...new Set([...store.get(), id])])); } catch { /* بدون حافظه هم کار می‌کند */ } } };
const ITEMS = BANDS.flatMap(b => b.items.map(([id, name, a, text]) => ({ id, name, art: a, text, band: b })));
const phone = () => innerWidth <= 820;

/* قاب نمایش هر ماکت در صفحهٔ اول: گام، جای دوربین، نقطهٔ نگاه */
const VIEW = { moon: [2, [3.6, 5, 14.5], [3.6, 0, 0]], seasons: [1, [3, 10, 20], [0, -.3, .4]], 'solar-eclipse': [1, [1.5, 5.5, 19], [2.6, 0, 0]],
  water: [5, [4, 5.4, 15], [0, 1.2, 0]], tornado: [3, [5.5, 3.4, 14.5], [0, 2, 0]], warming: [0, [5, 5.4, 15.5], [0, 1.2, 0]], lightning: [2, [3, 4.6, 18], [0, 3.1, 0]], rainbow: [2, [13.5, 5, 8], [0, 1.6, 0]],
  germination: [4, [3, 2.8, 15], [0, .3, 0]], metamorphosis: [4, [2.4, 3.2, 12.5], [0, 1.1, 0]],
  volcano: [2, [8.5, 4.6, 12.5], [0, 1.1, 0]], earthquake: [3, [6.5, 6.4, 11.5], [0, -.2, 0]], flood: [1, [5.5, 6, 12.5], [0, 0, 0]], geyser: [3, [8.5, 5, 12.5], [0, .7, 0]], glacier: [1, [-1.5, 6.4, 19], [0, 2, -2]],
  tsunami: [3, [1.5, 5, 16.5], [-.8, -.3, 0]], 'coral-reef': [2, [2.5, 3.6, 16.5], [0, -.5, 0]], 'island-birth': [3, [2, 3.6, 17.5], [-.4, -1.5, 0]],
  dinosaurs: [2, null, null], eras: [5, [0, 1.6, 9.5], [0, 0, 0]], fossil: [3, [3.4, 2.6, 12.5], [0, .1, 0]], 'ice-age': [1, [1, 4.6, 18], [0, .9, 0]],
  tectonics: [3, [2, 3.8, 17.5], [0, -1.3, 0]], caves: [4, [-2, 2, 14], [0, -.4, 0]] };

/* ---------- ساخت صفحه ---------- */
const ARROW = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
$('total').textContent = fa(TOTAL);
$('bands').innerHTML = BANDS.map(b => `<section class="band ${b.id}" id="${b.id}">
  <div class="stage" data-stage="${b.id}">
    <header class="band-head"><h2>${b.name}</h2><p>${b.intro}</p></header>
    <div class="feature"><h3><span></span></h3><p class="hook"></p><div class="acts"><a class="btn">وارد شو</a><span class="found-it"></span></div></div>
    <ul class="picks">${b.live.map(([id, name]) => `<li><button type="button" data-pick="${id}" aria-label="${name}"><img src="thumbs/${id}.webp" alt="" loading="lazy" width="640" height="440"></button></li>`).join('')}</ul>
  </div>
  <div class="shelf"><div class="shelf-head"><h3>باز هم در ${b.id === 'time' ? 'دل زمان' : b.name}</h3><button class="round" type="button" data-roll="1" aria-label="کارت‌های قبلی">${ARROW('M9.500 5.500L16 12L9.500 18.500')}</button><button class="round" type="button" data-roll="-1" aria-label="کارت‌های بعدی">${ARROW('M14.500 5.500L8 12L14.500 18.500')}</button></div>
  <ul class="track">${b.items.map(([id, name, a]) => `<li><a class="tile" href="#${id}">${art(a).replace('<svg', '<svg preserveAspectRatio="xMidYMid slice"')}<b>${name}</b></a></li>`).join('')}</ul></div></section>`).join('');
const stages = BANDS.map(b => ({ band: b, el: document.querySelector(`[data-stage="${b.id}"]`), i: 0, yaw: 0, vy: 0 }));
function pick(st, i, instant) {
  st.i = (i + st.band.live.length) % st.band.live.length; const [id, name, hook] = st.band.live[st.i], f = st.el.querySelector('.feature');
  f.querySelector('h3 span').textContent = name; f.querySelector('.hook').textContent = hook; f.querySelector('.btn').href = '#' + id; f.querySelector('.found-it').textContent = store.get().includes(id) ? 'کشف کردم!' : '';
  st.el.querySelectorAll('.picks button').forEach((b, k) => b.setAttribute('aria-current', k === st.i)); st.yaw = st.vy = 0;
  if (!instant) { f.classList.remove('swap'); void f.offsetWidth; f.classList.add('swap'); }
}
stages.forEach(st => {
  pick(st, 0, true); st.el.querySelectorAll('.picks button').forEach((b, k) => { b.onclick = () => pick(st, k); });
  let x0 = null; // کشیدن روی صحنه ماکت را می‌چرخاند
  st.el.addEventListener('pointerdown', e => { if (e.target.closest('.feature,.picks')) return; x0 = e.clientX; st.el.setPointerCapture(e.pointerId); });
  st.el.addEventListener('pointermove', e => { if (x0 === null) return; st.vy = (e.clientX - x0) * -.0065; st.yaw += st.vy; x0 = e.clientX; });
  for (const n of ['pointerup', 'pointercancel']) st.el.addEventListener(n, () => { x0 = null; });
});
document.querySelectorAll('[data-roll]').forEach(b => { b.onclick = () => { const t = b.closest('.shelf').querySelector('.track'); t.scrollBy({ left: +b.dataset.roll * t.clientWidth * .7, behavior: calm ? 'auto' : 'smooth' }); }; });
// کارت‌ها زیر نشانگر کج می‌شوند و نور می‌گیرند
if (matchMedia('(hover:hover)').matches && !calm) document.querySelectorAll('.tile').forEach(t => {
  t.addEventListener('pointermove', e => { const r = t.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; t.style.cssText = `--ry:${(x - .5) * 22}deg;--rx:${(.5 - y) * 18}deg;--mx:${x * 100}%;--my:${y * 100}%`; });
  t.addEventListener('pointerleave', () => { t.style.cssText = ''; });
});
// نورپردازی برجستهٔ کارت‌ها فقط وقتی نزدیک دید باشند
const lit = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('lit', e.isIntersecting)), { rootMargin: '200px' });
document.querySelectorAll('.tile').forEach(t => lit.observe(t));

$('gauge').innerHTML = '<i></i>' + BANDS.map((b, i) => `<a href="#${b.id}" style="top:${i / BANDS.length * 100}%"><span dir="rtl">${b.name}، ${b.depth}</span></a>`).join('') + '<a href="#core" style="top:100%"><span dir="rtl">هستهٔ زمین</span></a>';
function marks() {
  const n = store.get().filter(id => LIVE.some(l => l.id === id)).length;
  $('tally').textContent = n ? `${fa(n)} کشف از ${fa(LIVE.length)}` : ''; stages.forEach(st => pick(st, st.i, true));
  $('progress').textContent = n ? `تا حالا ${fa(n)} سفر از ${fa(LIVE.length)} سفر سه‌بعدی را کامل کرده‌ای.` : `${fa(LIVE.length)} سفر سه‌بعدی داری. پرسش پایان هر سفر را درست جواب بده تا نشانش را بگیری.`;
}

/* ---------- فهرست و جست‌وجو ---------- */
const norm = s => s.replace(/[\u200c\s]/g, '').replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/آ/g, 'ا').replace(/ط/g, 'ت').replace(/ٔ/g, '');
function find() {
  const q = norm($('q').value);
  $('found').innerHTML = BANDS.map(b => {
    const li = [...b.live.map(([id, name]) => [id, name, `<img src="thumbs/${id}.webp" alt="" loading="lazy">`, 1]), ...b.items.map(([id, name, a]) => [id, name, art(a)])].filter(i => !q || norm(i[1]).includes(q));
    return li.length ? `<section class="${b.id}"><h3>${b.name}</h3><ul>${li.map(([id, name, pic, d]) => `<li><a href="#${id}"${d ? ' class="is3d"' : ''}>${pic}${name}</a></li>`).join('')}</ul></section>` : '';
  }).join('') || '<p class="none">چیزی با این نام پیدا نشد. نام کوتاه‌تری بنویس، مثل «باران».</p>';
}
const openFind = () => { $('q').value = ''; find(); $('finder').showModal(); $('q').focus(); };
$('openFind').onclick = openFind; $('q').oninput = find; $('findClose').onclick = () => $('finder').close();
$('found').onclick = e => { if (e.target.closest('a')) $('finder').close(); };
$('random').onclick = () => { const all = [...LIVE, ...ITEMS]; location.hash = all[Math.floor(Math.random() * all.length)].id; };

/* ---------- خواندن متن با صدای فارسی دستگاه، اگر وجود داشته باشد ---------- */
let voice = null; const findVoice = () => { voice = self.speechSynthesis?.getVoices().find(v => /^fa/i.test(v.lang)) || null; document.querySelectorAll('.say').forEach(b => { b.hidden = !voice; }); };
findVoice(); self.speechSynthesis?.addEventListener?.('voiceschanged', findVoice);
const say = t => { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.voice = voice; u.lang = voice.lang; u.rate = .92; speechSynthesis.speak(u); };
const hush = () => self.speechSynthesis?.cancel();

/* ---------- کارت پدیده ---------- */
let cur = null; const quiet = h => { history.replaceState(null, '', '#' + h); };
function openCard(i) { cur = i; $('card').className = i.band.id; $('cardArt').className = 'lit'; $('cardArt').innerHTML = art(i.art).replace('<svg', '<svg preserveAspectRatio="xMidYMid slice"'); $('cardName').textContent = i.name; $('cardText').textContent = i.text; if (!$('card').open) $('card').showModal(); }
const turn = d => { hush(); const n = ITEMS[(ITEMS.indexOf(cur) + d + ITEMS.length) % ITEMS.length]; quiet(n.id); openCard(n); };
$('cardNext').onclick = () => turn(1); $('cardPrev').onclick = () => turn(-1); $('cardSay').onclick = () => say(cur.name + '. ' + cur.text); $('cardClose').onclick = () => $('card').close();
$('card').addEventListener('click', e => { if (e.target === $('card')) $('card').close(); });
$('card').addEventListener('close', () => { hush(); if (ITEMS.some(i => '#' + i.id === location.hash)) quiet(cur.band.id); });

/* ---------- صحنه‌ها: یکی روی بوم، چندتا آماده در حافظه ---------- */
const world = makeWorld($('world')); if (!world) B.classList.add('nogl');
const cam = world?.cam, ctl = world && new OrbitControls(cam, world.gl.domElement);
if (ctl) { ctl.enableDamping = true; ctl.enablePan = false; ctl.minPolarAngle = .25; ctl.maxPolarAngle = 1.85; ctl.minDistance = 3; ctl.maxDistance = 60; ctl.enabled = false; }
const kept = new Map(), loading = new Map(), COMMON = ['tree', 'pine', 'palm', 'house', 'child', 'grass']; // مدل‌هایی که بیشتر صحنه‌ها لازم دارند
const wipe = root => root.traverse(o => { o.geometry?.dispose(); if (o.material) [].concat(o.material).forEach(m => m.dispose()); o.dispose?.(); });
function fetchScene(id) {
  if (kept.has(id)) { const k = kept.get(id); kept.delete(id); kept.set(id, k); return Promise.resolve(k); }
  if (!loading.has(id)) loading.set(id, import(`./scenes/${id}.js`).then(m => loadModels([...COMMON, ...(m.needs || [])]).then(() => m)).then(m => {
    const def = m.default(), s = { val: def.range?.min ?? 0, step: 0, steps: def.steps, time: 0, motion: calm ? 0 : 1, dim: 0 }, k = { id, def, s, target: null };
    kept.set(id, k); loading.delete(id);
    for (const [old, o] of kept) if (kept.size > 4 && old !== id && o !== on && o !== P) { kept.delete(old); wipe(o.def.g); }
    return k;
  }).catch(e => { loading.delete(id); throw e; }));
  return loading.get(id);
}
let on = null, vis = 0; // on: صحنهٔ روی بوم، vis: پیدایی آن
function stageScene(id, dt) {
  if (on && on.id !== id) { vis = Math.max(0, vis - dt * 4.5); if (vis <= 0) { world.scene.remove(on.def.g); on = null; } }
  if (!on && id) {
    if (kept.has(id)) { on = kept.get(id); vis = 0; world.scene.add(on.def.g); if (!P) { const v = VIEW[id][0], st = on.def.steps[v]; on.s.step = v; on.s.time = 0; on.s.dim = 0; on.target = st.val ?? null; } }
    else if (!loading.has(id)) setTimeout(() => fetchScene(id).catch(e => { console.warn(e); }), 60);
  }
  if (on && on.id === id) vis = calm ? 1 : Math.min(1, vis + dt * 1.05);
  if (on) { const k = 1 - (1 - vis) ** 4; on.def.g.scale.setScalar(Math.max(.001, k)); on.def.g.position.y = (1 - k) * -1.2; }
  return on;
}
function advance(k, dt, t) { const { def, s } = k; s.time += dt; if (k.target !== null) { s.val += (k.target - s.val) * (1 - Math.exp(-dt * 1.7)); if (Math.abs(k.target - s.val) < .02) s.val = k.target; } def.update(dt, t, s); }

/* ---------- پخش‌کنندهٔ گام‌به‌گام ---------- */
let P = null, tw = null; const slider = $('slider');
const far = () => { const a = phone() ? innerWidth / innerHeight : innerWidth * .7 / innerHeight; return 1.34 * clamp(1.42 / a, phone() ? 1.7 : 1.06, 3.4); };
async function play(info) {
  hush(); const fresh = !B.classList.contains('playing'); B.classList.add('playing'); $('home').inert = $('top').inert = true; tw = null;
  const box = $('player'); box.className = info.band.id; box.hidden = false; $('sceneName').textContent = info.name; $('labels').innerHTML = $('copy').innerHTML = ''; document.querySelector('.fail')?.remove();
  const st = stages.find(s => s.band === info.band), i = st.band.live.findIndex(l => l[0] === info.id); if (st.i !== i) pick(st, i, true);
  P = { id: info.id, info }; const want = P, k = await fetchScene(info.id); if (P !== want) return;
  k.info = info; P = k; k.quiz = false; const { def } = k; audio.live = true;
  if (!world) box.insertAdjacentHTML('beforeend', '<p class="fail">این دستگاه نمی‌تواند تصویر سه‌بعدی بسازد. متن سفر را بخوان یا با مرورگر دیگری امتحان کن.</p>');
  $('sliderBox').hidden = !def.range; $('action').hidden = !def.action || def.action.only !== undefined; $('inset').hidden = !def.inset;
  if (def.range) { const r = def.range; slider.min = r.min; slider.max = r.max; slider.step = r.step || 1; $('sliderBox').querySelector('label').textContent = r.label; const [a, b] = $('sliderBox').querySelectorAll('.ends span'); a.textContent = r.low; b.textContent = r.high; }
  $('dots').innerHTML = def.steps.map((_, n) => `<li><button type="button" aria-label="گام ${fa(n + 1)}"></button></li>`).join(''); $('dots').querySelectorAll('button').forEach((b, n) => { b.onclick = () => go(n); });
  $('hint').textContent = def.hint || 'ماکت را بگیر و بچرخان'; $('hint').style.opacity = 1; setTimeout(() => { $('hint').style.opacity = 0; }, 5000);
  if (ctl) { ctl.enabled = true; world.gl.domElement.style.touchAction = 'none'; }
  go(0, !fresh);
}
function go(i, cut) {
  const { def, s } = P, st = def.steps[i]; hush(); s.step = i; s.time = 0; s.dim = 0; P.quiz = false; $('player').classList.remove('quiz'); P.target = st.val ?? null;
  if (world) { const look = new THREE.Vector3(...st.look), pos = new THREE.Vector3(...st.cam).sub(look).multiplyScalar(far()).add(look); tw = { p0: cam.position.clone(), l0: ctl.target.clone(), p1: pos, l1: look, u: 0 }; if (cut) { tw.p0 = pos.clone().multiplyScalar(1.5); tw.l0 = look.clone(); } if (calm) tw.u = 1; }
  $('copy').innerHTML = '<h2></h2><p></p><button class="say" type="button">برایم بخوان</button>'; const [h, p, b] = $('copy').children; h.textContent = st.t; p.textContent = st.d; b.hidden = !voice; b.onclick = () => say(st.t + '. ' + st.d); $('copy').scrollTop = 0;
  $('labels').innerHTML = (st.labels || []).map(() => '<span></span>').join(''); [...$('labels').children].forEach((e, k) => { e.textContent = st.labels[k][3]; e.style.opacity = 0; });
  dots(); $('prev').disabled = i === 0; $('next').textContent = i === def.steps.length - 1 ? 'یک سؤال!' : 'بعدی'; if (def.action?.only !== undefined) $('action').hidden = def.action.only !== i;
}
function dots() { $('dots').querySelectorAll('button').forEach((b, k) => { b.classList.toggle('past', k < P.s.step || P.quiz); b.toggleAttribute('aria-current', k === P.s.step && !P.quiz); }); }
function quiz() {
  P.quiz = true; $('player').classList.add('quiz'); dots(); hush(); const q = P.def.quiz, order = q.a.map((_, i) => i), r = P.id.length % 3; order.push(...order.splice(0, r)); $('labels').innerHTML = '';
  $('copy').innerHTML = '<h2></h2><div class="answers"></div><p></p>'; const [h, box, why] = $('copy').children; h.textContent = q.q; $('next').textContent = 'سفر بعدی'; $('prev').disabled = false;
  order.forEach(i => { const b = document.createElement('button'); b.type = 'button'; b.textContent = q.a[i]; b.onclick = () => { if (i) { b.className = 'no'; tone(220, 160, .25); why.textContent = 'نه، این نیست. یک بار دیگر فکر کن.'; } else { b.className = 'ok'; [523, 659, 784].forEach((f, k) => setTimeout(() => tone(f, f * 1.01, .3), k * 120)); why.textContent = 'آفرین! ' + q.why; store.add(P.id); marks(); box.querySelectorAll('button').forEach(x => { x.disabled = true; }); } why.scrollIntoView({ block: 'nearest' }); }; box.append(b); });
}
$('next').onclick = () => { if (!P?.def) return; if (P.quiz) location.hash = LIVE[(LIVE.findIndex(l => l.id === P.id) + 1) % LIVE.length].id; else if (P.s.step < P.def.steps.length - 1) go(P.s.step + 1); else quiz(); };
$('prev').onclick = () => { if (P?.def) go(P.quiz ? P.s.step : Math.max(0, P.s.step - 1)); };
$('action').onclick = () => { P.target = null; P.def.action.run(P.s); };
slider.addEventListener('input', () => { P.target = null; P.s.val = +slider.value; });
$('close').onclick = e => { e.preventDefault(); if (P) location.hash = P.info.band.id; };
$('sound').onclick = () => { audio.on = !audio.on; $('sound').setAttribute('aria-pressed', audio.on); };
addEventListener('keydown', e => {
  if (e.target.matches('input') || $('card').open || $('finder').open) return;
  if (P) { if (e.key === 'ArrowLeft') $('next').click(); else if (e.key === 'ArrowRight') $('prev').click(); else if (e.key === 'Escape') location.hash = P.info.band.id; }
  else if (e.key === '/') { e.preventDefault(); openFind(); } else if (/^Arrow(Left|Right)$/.test(e.key) && zone?.band) pick(zone, zone.i + (e.key === 'ArrowLeft' ? 1 : -1));
});
function stop() { if (!P) return; hush(); audio.live = false; P = null; tw = null; $('labels').innerHTML = ''; $('player').hidden = true; $('home').inert = $('top').inert = false; B.classList.remove('playing'); if (ctl) { ctl.enabled = false; world.gl.domElement.style.touchAction = 'pan-y'; } if (on) { const st = on.def.steps[VIEW[on.id][0]]; on.s.step = VIEW[on.id][0]; on.s.time = 0; on.target = st.val ?? null; } }

/* لمس اجسام داخل صحنه */
const ray = new THREE.Raycaster(), pt = new THREE.Vector2(); let down = null, digging = false;
function hitAt(e) { pt.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); ray.setFromCamera(pt, cam); return ray.intersectObject(P.def.g, true).find(h => { for (let o = h.object; o; o = o.parent) if (!o.visible) return false; return true; })?.object; }
if (world) {
  const c = world.gl.domElement; c.style.touchAction = 'pan-y';
  c.addEventListener('pointerdown', e => { if (!P) return; tw = null; if (!P.def?.tap) return; down = [e.clientX, e.clientY]; if (P.def.drag && P.s.step === P.def.action?.only) { const o = hitAt(e); if (o?.userData.cube) { digging = true; ctl.enabled = false; P.def.tap(o); } } }, true);
  c.addEventListener('pointermove', e => { if (digging && P?.def) { const o = hitAt(e); if (o) P.def.tap(o); } });
  addEventListener('pointerup', e => { if (digging) { digging = false; ctl.enabled = !!P; } else if (down && P?.def?.tap && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 6) { const o = hitAt(e); if (o) P.def.tap(o); } down = null; });
}

/* ---------- حلقهٔ اصلی ---------- */
const secs = [...document.querySelectorAll('.band'), $('core')], v = new THREE.Vector3(), look = new THREE.Vector3(), mouse = new THREE.Vector2(), mt = new THREE.Vector2(), ictx = $('inset').getContext('2d');
let hero = null, zone = null, zoneT = 0, T = 0, last = 0, born = 0, accent = '';
addEventListener('pointermove', e => mt.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2));
if (world) { hero = cutGlobe(2); hero.visible = false; world.scene.add(hero); addEventListener('resize', () => world.size()); world.size(); }
const ease = u => u < .5 ? 4 * u ** 3 : 1 - (2 - 2 * u) ** 3 / 2;
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; if (document.hidden) return; T += dt; born += dt;
  const W = innerWidth, H = innerHeight, tops = secs.map(s => s.getBoundingClientRect().top);
  // کدام لایه، و کدام مرز در دید است
  let at = 0; tops.forEach((y, i) => { if (y < H * .5) at = i; });
  const total = document.documentElement.scrollHeight - H; let g = 0; for (let i = 0; i < secs.length; i++) { const a = tops[i], b = tops[i + 1] ?? a + total; if (a <= H * .5) g = i + clamp((H * .5 - a) / (b - a)); }
  $('gauge').firstChild.style.top = clamp(g / BANDS.length) * 100 + '%'; B.classList.toggle('past-hero', scrollY > H * .6);
  const id = secs[at].id; if (accent !== id) { accent = id; $('gauge').className = 'gauge ' + id; }
  if (!world) return;
  mouse.lerp(mt, 1 - Math.exp(-dt * 3)); const sky = world.sky; sky.uM.value.copy(calm ? v.set(0, 0, 0) : mouse);
  if (P) { const m = BANDS.indexOf(P.info.band); sky.uA.value = sky.uB.value = m; sky.uE.value = -2; if (P.def) runPlayer(dt, W, H); else { stageScene(P.id, dt); } }
  else {
    let e = -9; tops.forEach((y, i) => { if (i && Math.abs(y / H - .5) < Math.abs(e - .5)) e = y / H, sky.uA.value = i - 1, sky.uB.value = i; });
    sky.uE.value = e < -.45 ? 2 : e > 1.45 ? -2 : 1 - e; if (e < -.45 || e > 1.45) sky.uA.value = sky.uB.value = at;
    runHome(dt, W, H);
  }
  world.render(dt);
}
function runHome(dt, W, H) {
  let best = null, area = H * .22; const hr = $('atlas').getBoundingClientRect(), hv = Math.min(hr.bottom, H) - Math.max(0, hr.top);
  stages.forEach(st => { const r = st.el.getBoundingClientRect(), a = Math.min(r.bottom, H) - Math.max(0, r.top); st.top = r.top; if (a > area) { area = a; best = st; } });
  const showHero = hv > 0 && hv > (best ? area : 0) * .8; if (best !== zone) { zone = best; zoneT = 0; } zoneT += dt; hero.visible = showHero;
  if (showHero) {
    if (on) { world.scene.remove(on.def.g); on = null; vis = 0; }
    const p = clamp(-hr.top / H, 0, 1.4), o = calm ? 1.5 : 1.52 * ease(clamp((born - 1.1) / 2.8)); hero.globe.rotation.y = -2.95 + .16 * Math.sin(T * .12) + mouse.x * .06; hero.open(o); hero.core.scale.setScalar(1 + .03 * Math.sin(T * 2));
    const ph = phone(), d = (ph ? 15.5 : 9.6) * (1 - p * .42) * (calm ? 1 : 1 + .5 * (1 - ease(clamp(born / 2.4)))), az = .42 + mouse.x * .10 + p * .35, el = .30 - mouse.y * .06 - p * .1;
    cam.position.set(Math.sin(az) * Math.cos(el) * d, Math.sin(el) * d, Math.cos(az) * Math.cos(el) * d); cam.lookAt(0, 0, 0); world.light({ space: true, ambient: .55 }); world.aim(-7, 5, 8, 0); world.view(ph ? 0 : W * (.21 - p * .16), ph ? H * .20 : 0); return;
  }
  const st = zone, id2 = st ? st.band.live[st.i][0] : null; if (!st || (zoneT < .12 && !on)) { if (!st && on) { world.scene.remove(on.def.g); on = null; vis = 0; } return; }
  let own = on && stages.find(s => s.band.live.some(l => l[0] === on.id)); // ماکت در بخش خودش می‌ماند تا محو شود
  if (own && own !== st && Math.abs(own.top) > H * .95) { world.scene.remove(on.def.g); on = null; vis = 0; }
  const k = stageScene(id2, dt); if (!k) return; own = stages.find(s => s.band.live.some(l => l[0] === k.id)) || st; advance(k, dt, T);
  let [, c, l] = VIEW[k.id]; if (!c) { const s = k.def.steps[VIEW[k.id][0]]; c = s.cam; l = s.look; c = c.map((x, i) => l[i] + (x - l[i]) * 1.35); }
  st.vy *= Math.exp(-dt * 3); st.yaw += st.vy * dt * 14; st.yaw *= Math.exp(-dt * .12); const ph = phone(), asp = W / H, M = 1.14 * Math.max(ph ? 1 / .47 : 1 / .80, 1.3 / (asp * (ph ? 1 : .64)));
  look.set(...l); v.set(...c).sub(look).multiplyScalar(M); const e = 1 - (1 - vis) ** 3, a = st.yaw + (calm ? 0 : .16 * Math.sin(T * .28)) + mouse.x * .10 + (1 - e) * 1.1, x = v.x * Math.cos(a) + v.z * Math.sin(a), z = -v.x * Math.sin(a) + v.z * Math.cos(a); v.set(x, v.y * (1 - mouse.y * .10), z);
  cam.position.copy(v).add(look); cam.lookAt(look); ctl.target.copy(look); lights(k); world.view(ph ? 0 : W * .165, -own.top + (ph ? H * .16 : H * .012));
}
function lights(k) { const { def, s } = k, sf = def.sunFrom || [-6, 11, 8]; world.light(def, def.space ? 0 : s.dim || 0); world.aim(sf[0], sf[1], sf[2], def.space ? 0 : ctl.target.x); }
function runPlayer(dt, W, H) {
  hero.visible = false; const k = stageScene(P.id, dt); if (!k) return; const { def, s } = P; advance(P, dt, T); if (on !== P) return;
  if (tw) { tw.u = Math.min(1, tw.u + dt / 1.9); const u = ease(tw.u); cam.position.lerpVectors(tw.p0, tw.p1, u); ctl.target.lerpVectors(tw.l0, tw.l1, u); if (tw.u >= 1) tw = null; }
  const ox = phone() ? 0 : W * .145, oy = phone() ? H * (P.quiz ? .24 : .19) : H * .012, q = 1 - Math.exp(-dt * 4); world.view(lerp(world.ox, ox, q), lerp(world.oy, oy, q)); ctl.update(); lights(P); cam.updateMatrixWorld();
  const L = def.steps[s.step].labels || [];
  let above = [];
  [...$('labels').children].forEach((e, i) => { v.set(L[i][0], L[i][1], L[i][2]).project(cam); const ew = e.offsetWidth / 2 + 8, x = clamp((v.x + 1) / 2 * W, ew, W - ew), y0 = clamp((1 - v.y) / 2 * H, 110, H - 60); let y = y0; for (const a of above) if (Math.abs(a[0] - x) < a[2] + ew && Math.abs(a[1] - y) < 40) y = a[1] - 42; above.push([x, y, ew]); e.style.transform = `translate(${x}px,${y}px) translate(-50%,calc(-100% - 26px))`; e.style.opacity = tw || v.z > 1 || (phone() && y > H * .56) || (!phone() && x > W * .69) ? 0 : 1; });
  if (def.range) { if (document.activeElement !== slider || P.target !== null) slider.value = s.val; const r = def.range; slider.style.setProperty('--p', (s.val - r.min) / (r.max - r.min) * 100 + '%'); const o = r.fmt(s.val), out = $('sliderBox').querySelector('output'); if (out.textContent !== o) { out.textContent = o; slider.setAttribute('aria-valuetext', o); } }
  if (def.action) { const n = def.action.name ? def.action.name(s) : def.action.label; if ($('action').textContent !== n) $('action').textContent = n; }
  const r = def.readout?.(s); $('readout').hidden = !r; if (r) { $('readout').children[0].textContent = r[0]; if ($('readout').children[1].textContent !== r[1]) $('readout').children[1].textContent = r[1]; }
  if (def.inset) def.inset(ictx, 280, s);
}

/* ---------- مسیرها ---------- */
let booted = false;
function route() {
  const id = decodeURIComponent(location.hash.slice(1)), live = LIVE.find(l => l.id === id), item = ITEMS.find(i => i.id === id), how = { behavior: 'instant' };
  if ($('finder').open) $('finder').close();
  if (live) { if ($('card').open) $('card').close(); $(live.band.id).scrollIntoView(how); play(live); return; }
  if (P) { const b = P.info.band.id; stop(); if (id === b || id === 'atlas') { quiet(b); $(b).scrollIntoView(how); return; } }
  if (item) { if (!booted) $(item.band.id).scrollIntoView(how); openCard(item); return; } if ($('card').open) $('card').close();
  const el = $(id); if (el?.matches('.band,.hero,.corezone')) el.scrollIntoView(booted ? undefined : how);
}
marks(); addEventListener('hashchange', route); route(); booted = true; B.classList.remove('intro'); requestAnimationFrame(frame);

/* برای آزمایش و ساخت تصویرهای کوچک: صحنه را بدون مکث جلو می‌برد */
self.studio = {
  skip: sec => { const k = P || on; for (let i = 0; i < sec * 30; i++) { T += 1 / 30; advance(k, 1 / 30, T); } vis = 1; if (tw) { cam.position.copy(tw.p1); ctl.target.copy(tw.l1); tw = null; } },
  // یک قاب از صحنه با آسمان همان لایه؛ برای تصویر کوچک انتخابگر
  shot: async (id, w, h, step, sec = 5) => {
    const k = await fetchScene(id), V = VIEW[id], st = k.def.steps[step ?? V[0]], m = BANDS.findIndex(b => b.live.some(l => l[0] === id)); if (!st) return null;
    const hide = [...world.scene.children].filter(o => o === hero || o === on?.def.g); hide.forEach(o => { o.visible = false; });
    world.scene.add(k.def.g); k.def.g.visible = true; k.def.g.scale.setScalar(1); k.def.g.position.y = 0; k.s.step = step ?? V[0]; k.s.time = 0; k.target = st.val ?? null; for (let i = 0; i < sec * 30; i++) { T += 1 / 30; advance(k, 1 / 30, T); }
    let [, c, l] = step === undefined && V[1] ? V : [0, st.cam, st.look]; const f = step === undefined ? 1.05 : 1.2; look.set(...l); cam.position.set(...c).sub(look).multiplyScalar(f).add(look); ctl.target.copy(look); world.ox = world.oy = 0; world.size(w, h, 1); cam.lookAt(look); lights(k);
    world.sky.uA.value = world.sky.uB.value = m; world.sky.uE.value = -2; world.render(0); const url = world.gl.domElement.toDataURL('image/webp', .84); world.scene.remove(k.def.g); hide.forEach(o => { o.visible = true; }); world.size(); return url;
  },
  go: i => go(i), get state() { return P; }, get on() { return on; }, stages, pick, world, VIEW, BANDS,
};
