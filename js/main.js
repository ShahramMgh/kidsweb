import { THREE, fa, clamp, lerp, smooth, audio, tone, loadModels } from './kit.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { makeWorld, calm, MOODS } from './world.js';
import { cutGlobe } from './globe.js';
import { BANDS, LIVE, TOTAL } from './catalog.js';
import { PROLOGUE, TALES, EPILOGUE, TOLD } from './story.js';
import { makeNam } from './nam.js';
import { hum } from './hum.js';
import { build } from './crafts/index.js';
import { DEEP } from './deep.js';
import { kin } from './links.js';
import { makeMap, bubbles } from './map.js';
import { MAKES, WORKSHOP, makeFor, about, thumb, shelves, wire } from './workshop.js';
import { memo, store, seen, place } from './memory.js';
import { norm, rank, like } from './words.js';
import { openBook, wireBook, advice } from './book.js';

const $ = id => document.getElementById(id), B = document.body;
/* متن قصه کلمه‌به‌کلمه پدیدار می‌شود، مثل کسی که آرام تعریف می‌کند */
const tell = (el, text, wait = 0) => { el.replaceChildren(...text.split(' ').flatMap((w, i) => { const e = document.createElement('span'); e.className = 'w'; e.textContent = w; e.style.setProperty('--d', (wait + i * .075).toFixed(2) + 's'); return i ? [' ', e] : [e]; })); return wait + text.split(' ').length * .075; };
const picture = (id, alt = '') => `<img src="cards/${id}.webp" width="640" height="640" alt="${alt}" loading="lazy" decoding="async">`;
const ITEMS = BANDS.flatMap(b => b.items.map(([id, name, text]) => ({ id, name, text, band: b })));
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
$('total').textContent = fa(TOTAL); $('prologue').textContent = PROLOGUE; $('endT').textContent = EPILOGUE[0]; $('endP').textContent = EPILOGUE[1];
$('bands').innerHTML = BANDS.map(b => `<section class="band ${b.id}" id="${b.id}">
  <div class="tale"><i class="spot" data-nam></i><h2></h2><p></p><button class="round down" type="button" aria-label="ادامه">${ARROW('M5.500 9.500L12 16L18.500 9.500')}</button></div>
  <div class="stage" data-stage="${b.id}">
    <header class="band-head"><h3>${b.name}</h3><p>${b.intro}</p><i class="spot" data-nam></i></header>
    <div class="feature"><h3><span></span></h3><p class="hook"></p><div class="acts"><a class="btn">وارد شو</a><span class="found-it"></span></div></div>
    <ul class="picks">${b.live.map(([id, name]) => `<li><button type="button" data-pick="${id}" aria-label="${name}"><img src="thumbs/${id}.webp" alt="" loading="lazy" width="640" height="440"></button></li>`).join('')}</ul>
  </div>
  <div class="shelf"><div class="shelf-head"><h3>${b.id === 'time' ? 'دل زمان' : b.name}، تکه به تکه</h3><a class="btn soft" href="#map">همه را روی نقشه ببین</a></div>
  <div class="cluster"><svg aria-hidden="true" preserveAspectRatio="none"></svg>${b.items.map(([id, name]) => `<a class="bub" data-id="${id}" href="#${id}">${picture(id)}<b>${name}</b></a>`).join('')}</div><button class="btn soft rest" type="button" hidden></button></div></section>`).join('');
const heard = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('seen'); heard.unobserve(e.target); } }), { threshold: .45 });
document.querySelectorAll('.tale').forEach(t => { const [a, b] = TALES[t.parentElement.id], w = tell(t.querySelector('h2'), a); tell(t.querySelector('p'), b, w + .35); heard.observe(t); t.querySelector('.down').onclick = () => t.nextElementSibling.scrollIntoView(); });
const stages = BANDS.map(b => ({ band: b, el: document.querySelector(`[data-stage="${b.id}"]`), i: 0, yaw: 0, vy: 0 }));
function pick(st, i, instant) {
  st.i = (i + st.band.live.length) % st.band.live.length; const [id, name, hook] = st.band.live[st.i], f = st.el.querySelector('.feature');
  f.querySelector('h3 span').textContent = name; f.querySelector('.hook').textContent = hook; f.querySelector('.btn').href = '#' + id; f.querySelector('.found-it').textContent = seen.list().includes(id) ? store.get().includes(id) ? 'این سفر را کامل کرده‌ای' : 'این را دیده‌ای' : '';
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
document.querySelectorAll('.cluster').forEach(c => bubbles(c, calm));

let map = null; $('gauge').innerHTML = '<i></i>' + BANDS.map((b, i) => `<a href="#${b.id}" style="top:${i / BANDS.length * 100}%"><span dir="rtl">${b.name}، ${b.depth}</span></a>`).join('') + '<a href="#core" style="top:100%"><span dir="rtl">هستهٔ زمین</span></a>';
$('layer').querySelector('ul').innerHTML = BANDS.map(b => `<li><a href="#${b.id}"><b>${b.name}</b> ${b.depth}</a></li>`).join('') + '<li><a href="#core"><b>هستهٔ زمین</b></a></li>';
$('layer').onclick = e => { if (e.target.closest('a')) $('layer').open = false; };
/* دکمهٔ آغاز: قصهٔ نیمه‌کاره را از همان فصل ادامه می‌دهد؛ اگر تمام شده، سفر ندیدهٔ بعدی را پیشنهاد می‌کند */
let resume = false, madeN = -1;
function marks() {
  const got = new Set(seen.list()), n = LIVE.filter(l => got.has(l.id)).length, last = LIVE.find(l => l.id === memo('zir-last')), i = LIVE.indexOf(last);
  const half = last && !got.has(last.id), next = half ? last : last && [...LIVE.slice(i + 1), ...LIVE.slice(0, i)].find(l => !got.has(l.id));
  $('tally').textContent = got.size ? fa(got.size) : ''; $('book2').setAttribute('aria-label', got.size ? `دفتر سفر، ${fa(got.size)} تمبر` : 'دفتر سفر'); stages.forEach(st => pick(st, st.i, true));
  if (last) { $('begin').textContent = half ? 'ادامهٔ قصه: ' + last.name : next ? 'سفر بعدی: ' + next.name : 'دفتر سفرت را ببین'; $('begin').href = '#' + (next?.id || 'book'); }
  document.querySelectorAll('.bub').forEach(e => e.classList.toggle('been', got.has(e.dataset.id))); map?.seen(got);
  const made = store.get().filter(k => k.startsWith('make-')); if (made.length !== madeN) { madeN = made.length; shelves(made); }
  $('progress').textContent = got.size ? `تا حالا ${fa(got.size)} پدیده از ${fa(TOTAL)} پدیده را دیده‌ای و ${fa(n)} سفر از ${fa(LIVE.length)} سفر سه‌بعدی را رفته‌ای.` : `${fa(LIVE.length)} سفر سه‌بعدی اینجاست. هر کدام را که خواستی، هر وقت که خواستی.`;
}

/* ---------- فهرست و جست‌وجو ---------- */
const SHOWN = [...LIVE.map(l => ({ ...l, text: l.hook, d3: 1 })), ...ITEMS], tile = i => `<li><a href="#${i.id}"${i.d3 ? ' class="is3d"' : ''}><img src="${i.d3 ? 'thumbs' : 'cards'}/${i.id}.webp" alt="" loading="lazy">${i.name}${seen.now.has(i.id) ? '<i>دیده‌ای</i>' : ''}</a></li>`;
function find() {
  const q = norm($('q').value), hits = (l, f) => q ? l.map(i => [f(i), i]).filter(h => h[0]).sort((a, b) => b[0] - a[0]).map(h => h[1]) : l; seen.now = new Set(seen.list());
  const got = hits(SHOWN, i => rank(q, i.id, i.name, i.text)), top = q ? Math.max(0, ...got.map(i => rank(q, i.id, i.name))) : 0, crafts = hits(MAKES, m => rank(q, '', m.name));
  const bands = BANDS.map(b => [b, got.filter(i => i.band === b)]).filter(x => x[1].length); if (top > 1) bands.sort((x, y) => rank(q, y[1][0].id, y[1][0].name) - rank(q, x[1][0].id, x[1][0].name));
  const near = got.length || crafts.length ? [] : SHOWN.map(i => [like(q, i.id, i.name), i]).sort((a, b) => b[0] - a[0]).slice(0, 6).filter(x => x[0] > .24).map(x => x[1]), sug = near.length ? near : ['lightning', 'dinosaurs', 'volcano', 'rainbow', 'coral-reef', 'snowflake'].map(id => SHOWN.find(i => i.id === id));
  $('found').innerHTML = bands.map(([b, l]) => `<section class="${b.id}"><h3>${b.name}</h3><ul>${l.map(tile).join('')}</ul></section>`).join('') + (crafts.length ? `<section class="workshop"><h3>کاردستی</h3><ul>${crafts.map(m => `<li><a href="#${m.id}" class="is3d"><img src="${thumb(m)}" alt="" loading="lazy">${m.name}</a></li>`).join('')}</ul></section>` : '')
    || `<p class="none">${near.length ? 'این را پیدا نکردم. شاید یکی از این‌ها را می‌خواستی:' : 'این را پیدا نکردم. یکی از این‌ها را ببین:'}</p><ul class="maybe">${sug.map(i => `<li><a href="#${i.id}"><img src="${i.d3 ? 'thumbs' : 'cards'}/${i.id}.webp" alt=""><b>${i.name}</b></a></li>`).join('')}</ul>`;
  $('foundN').textContent = q ? got.length + crafts.length ? `${fa(got.length + crafts.length)} چیز پیدا شد` : 'چیزی پیدا نشد' : '';
}
const openFind = () => { $('q').value = ''; find(); $('finder').showModal(); $('q').focus(); };
$('openFind').onclick = openFind; $('mapAsList').onclick = () => { const on = map.list(); $('mapAsList').setAttribute('aria-pressed', on); $('mapAsList').textContent = on ? 'به شکل نقشه' : 'به شکل فهرست'; }; $('q').oninput = find; $('findClose').onclick = () => $('finder').close();
$('found').onclick = e => { if (e.target.closest('a')) $('finder').close(); };
$('random').onclick = () => { const all = [...LIVE, ...ITEMS]; location.hash = all[Math.floor(Math.random() * all.length)].id; };

/* ---------- خواندن متن با صدای فارسی دستگاه، اگر وجود داشته باشد ---------- */
let voice = null; const findVoice = () => { voice = self.speechSynthesis?.getVoices().find(v => /^fa/i.test(v.lang)) || null; document.querySelectorAll('.say').forEach(b => { b.hidden = !voice; }); $('noVoice').hidden = !!voice; };
findVoice(); self.speechSynthesis?.addEventListener?.('voiceschanged', findVoice);
const say = t => { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.voice = voice; u.lang = voice.lang; u.rate = .92; speechSynthesis.speak(u); };
const hush = () => self.speechSynthesis?.cancel();

/* ---------- کارت پدیده ---------- */
let cur = null; const quiet = h => { history.replaceState(history.state, '', '#' + h); };
/* هر جا که از داخل سایت باز شود، عمقش را یادداشت می‌کند تا دکمهٔ بستن به همان جای قبلی برگردد */
const depth = () => history.state?.d || 0, note = d => { if (history.state?.d === undefined) history.replaceState({ d }, '', location.href); };
let film = null, filmP = null; // پخش‌کنندهٔ انیمیشن فقط وقتی اولین کارت باز شود بار می‌شود
const roll = i => { if (!world) return; (filmP ||= import('./film/index.js').then(m => { film = m.makeFilm($('cardArt')); })).then(() => { if ($('card').open && cur === i) film?.open(i.id, i.band.id); }).catch(e => { filmP = null; console.warn(e); }); };
function openCard(i) { cur = i; seen.add(i.id); marks(); film?.close(); $('card').className = i.band.id; $('cardArt').innerHTML = picture(i.id, i.name).replace('lazy', 'eager'); $('cardName').textContent = i.name; $('cardText').textContent = i.text; $('cardKin').innerHTML = kinList(i.id); $('card').querySelector('.card-copy').scrollTop = 0; if (!$('card').open) $('card').showModal(); opened = true; roll(i); }
const turn = d => { hush(); const n = ITEMS[(ITEMS.indexOf(cur) + d + ITEMS.length) % ITEMS.length]; quiet(n.id); openCard(n); };
$('cardNext').onclick = () => turn(1); $('cardPrev').onclick = () => turn(-1); $('cardSay').onclick = () => say(cur.name + '. ' + cur.text); const shutCard = () => { if ($('card').open) $('card').close(); closed(); }; $('cardClose').onclick = () => shutCard();
$('card').addEventListener('click', e => { if (e.target === $('card')) shutCard(); });
let opened = false; $('card').addEventListener('close', () => closed()); // هم با دکمه، هم با کلید Escape
function closed() { if (!opened) return; opened = false; hush(); film?.close(); marks(); if (!$('book').hidden) openBook(); if (!ITEMS.some(i => '#' + i.id === location.hash)) return; const d = depth() - (P ? P.depth : 0); if (depth() && d > 0) { closing = true; history.go(-d); } else quiet(P ? P.id : !$('map').hidden ? 'map' : !$('book').hidden ? 'book' : cur.band.id); }

/* ---------- صحنه‌ها: یکی روی بوم، چندتا آماده در حافظه ---------- */
const world = makeWorld($('world')); if (!world) B.classList.add('nogl');
const cam = world?.cam, ctl = world && new OrbitControls(cam, world.gl.domElement);
if (ctl) { ctl.enableDamping = true; ctl.enablePan = false; ctl.minPolarAngle = .25; ctl.maxPolarAngle = 1.85; ctl.minDistance = 3; ctl.maxDistance = 60; ctl.enabled = false; }
const kept = new Map(), loading = new Map(), COMMON = ['tree', 'pine', 'palm', 'house', 'child', 'grass']; // مدل‌هایی که بیشتر صحنه‌ها لازم دارند
const wipe = root => root.traverse(o => { o.geometry?.dispose(); if (o.material) [].concat(o.material).forEach(m => m.dispose()); o.dispose?.(); });
function fetchScene(id) {
  if (kept.has(id)) { const k = kept.get(id); kept.delete(id); kept.set(id, k); return Promise.resolve(k); }
  if (!loading.has(id)) loading.set(id, (id.startsWith('make-') ? Promise.resolve({ default: () => build(MAKES.find(m => m.id === id).craft) }) : import(`./scenes/${id}.js`).then(m => loadModels([...COMMON, ...(m.needs || [])]).then(() => m))).then(m => {
    const def = m.default(), s = { val: def.range?.min ?? 0, step: 0, steps: def.steps, time: 0, motion: calm ? 0 : 1, dim: 0 }, k = { id, def, s, target: null };
    kept.set(id, k); loading.delete(id);
    for (const [old, o] of kept) if (kept.size > 4 && old !== id && o !== on && o !== P) { kept.delete(old); wipe(o.def.g); }
    return k;
  }).catch(e => { loading.delete(id); throw e; }));
  return loading.get(id);
}
let on = null, vis = 0, free = false; // on: صحنهٔ روی بوم، vis: پیدایی آن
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

/* ---------- پخش‌کننده: قصه، آزمایشگاه، بیشتر بدان ---------- */
let P = null, tw = null, auto = false, playT = 0, pinOn = -1; const slider = $('slider');
const far = () => { const a = phone() ? innerWidth / innerHeight : innerWidth * .68 / (innerHeight * .9); return 1.42 * clamp(1.42 / a, phone() ? 1.7 : 1.06, 3.4); };
const NAMES = Object.fromEntries([...LIVE, ...ITEMS].map(i => [i.id, i])), pic = id => LIVE.some(l => l.id === id) ? `thumbs/${id}.webp` : `cards/${id}.webp`;
const words = t => t.split(' ').length, MODES = { story: ['قصه', 'ساخت'], lab: ['آزمایشگاه', 'نقشه'], know: ['بیشتر بدان', 'چرا؟'] };
const kinList = id => kin(id).map(([k, t]) => `<li><a href="#${k}"><img src="${pic(k)}" alt="" loading="lazy" width="72" height="72"><span><b>${NAMES[k].name}</b>${t}</span></a></li>`).join('');
let opener = null; const shut = v => { for (const n of ['home', 'top', 'room', 'map', 'book', 'gauge', 'layer']) $(n).inert = v; };
const pages = new Map(); // صفحه‌ای که هر سفر در آن رها شده؛ برای دکمهٔ برگشت مرورگر
const turnTo = p => { if (!p) return false; const c = P.info.craft; if (p.page === 'step') go(p.step, true); else if (p.page === 'lab') lab(); else if (p.page === 'know') know(); else if (p.page === 'end') finish(); else if (p.page === 'quiz') quiz(); else if (c && p.page === 'kit') kit(); else return false; P.was = p.was; return true; };
async function play(info, back) {
  hush(); const fresh = !B.classList.contains('playing'); B.classList.add('playing'); shut(true); if (fresh) opener = document.activeElement; tw = null; setAuto(false);
  const box = $('player'); box.className = info.band.id; box.hidden = false; $('sceneName').textContent = info.name; $('labels').innerHTML = $('copy').innerHTML = $('dots').innerHTML = ''; document.querySelector('.fail')?.remove();
  const st = stages.find(s => s.band === info.band), i = st?.band.live.findIndex(l => l[0] === info.id); if (st && st.i !== i) pick(st, i, true);
  P = { id: info.id, info, pins: [], depth: depth() }; const want = P, k = await fetchScene(info.id); if (P !== want) return;
  k.info = info; P = k; k.page = 'cover'; k.depth = depth(); k.was = undefined; k.pins = []; k.s.ex = 0; const { def } = k, craft = info.craft; audio.live = true; if (!craft) memo('zir-last', info.id); marks(); if (memo('zir-sound') !== 'off') hum.wake(); showSound();
  if (!world) box.insertAdjacentHTML('beforeend', '<p class="fail">این دستگاه نمی‌تواند تصویر سه‌بعدی بسازد. متن سفر را بخوان یا با مرورگر دیگری امتحان کن.</p>');
  $('sliderBox').hidden = !def.range; $('action').hidden = !def.action || def.action.only !== undefined; $('inset').hidden = !def.inset;
  if (def.range) { const r = def.range; slider.min = r.min; slider.max = r.max; slider.step = r.step || 1; $('sliderBox').querySelector('label').textContent = r.label; const [a, b] = $('sliderBox').querySelectorAll('.ends span'); a.textContent = r.low; b.textContent = r.high; }
  $('modes').querySelectorAll('button').forEach(b => { b.textContent = MODES[b.dataset.mode][craft ? 1 : 0]; });
  $('dots').className = craft ? 'plain' : ''; $('dots').innerHTML = def.steps.map((s, n) => `<li><button type="button"><i></i>${craft ? `<em>${fa(n + 1)}</em>` : `<img src="thumbs/steps/${info.id}-${n}.webp" alt="" width="320" height="200" decoding="async">`}<b></b></button></li>`).join('');
  $('dots').querySelectorAll('button').forEach((b, n) => { b.lastChild.textContent = def.steps[n].t; b.onclick = () => go(n); });
  $('hint').textContent = def.hint || 'ماکت را بگیر و بچرخان؛ روی نقطه‌ها بزن'; $('hint').style.opacity = 1; setTimeout(() => { $('hint').style.opacity = 0; }, 6000);
  if (ctl) { ctl.enabled = true; world.gl.domElement.style.touchAction = 'none'; }
  const from = resume && !craft && place.get(info.id); resume = false;
  if (!(back && turnTo(pages.get(info.id)))) { if (from) { go(from); setAuto(true); } else cover(!fresh); }
  if (document.activeElement === B || !document.activeElement) heading();
}
/* صفحه‌خوان و صفحه‌کلید از عنوان صفحهٔ تازه شروع می‌کنند */
const heading = (box = $('copy')) => { const h = box.querySelector('h1,h2,.told'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } };
const PAGES = ['cover', 'kit', 'step', 'lab', 'quiz', 'know', 'plan', 'end'];
const paint = page => { P.page = page; pinOn = -1; P.s.ex = page === 'plan' ? 1 : 0; const c = $('player').classList; for (const n of PAGES) c.toggle(n, n === page); setPins([]); $('copy').scrollTop = 0; const m = page === 'lab' || page === 'quiz' || page === 'plan' ? 'lab' : page === 'know' || (page === 'end' && P.info.craft) ? 'know' : 'story'; $('modes').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === m)); if (page !== 'step') setAuto(false); if ($('copy').contains(document.activeElement)) queueMicrotask(() => heading()); };
function fly(st, k, cut) { const look = new THREE.Vector3(...st.look), pos = new THREE.Vector3(...st.cam).sub(look).multiplyScalar(far() * k).add(look); glide(pos, look, cut); }
function glide(pos, look, cut) { free = false; tw = { p0: cam.position.clone(), l0: ctl.target.clone(), p1: pos, l1: look, u: 0 }; if (cut) { tw.p0 = pos.clone().sub(look).multiplyScalar(1.35).add(look); tw.l0 = look.clone(); } if (calm) tw.u = 1; }
function voiceBtn(text) { const b = document.createElement('button'); b.className = 'say'; b.type = 'button'; b.textContent = 'برایم بخوان'; b.hidden = !voice; b.onclick = () => say(text); $('copy').append(b); }
/* نقطه‌های روی ماکت: با لمس، دوربین نزدیک می‌شود و معنی‌اش را می‌گوید */
function setPins(list) {
  P.pins = list; $('labels').innerHTML = list.map(p => `<button type="button" class="${p.text ? 'more' : ''}"${p.text ? ' aria-expanded="false"' : ' tabindex="-1"'}><b></b>${p.text ? '<span></span>' : ''}</button>`).join('');
  [...$('labels').children].forEach((e, i) => { e.firstChild.textContent = list[i].name; if (list[i].text) { e.lastChild.textContent = list[i].text; e.onclick = () => openPin(i); } e.style.opacity = 0; });
}
function openPin(i) {
  const was = pinOn; pinOn = i === was ? -1 : i; setAuto(false); [...$('labels').children].forEach((e, k) => { if (P.pins[k].text) e.setAttribute('aria-expanded', k === pinOn); e.classList.toggle('dim', pinOn >= 0 && k !== pinOn); });
  if (pinOn < 0) { if (was >= 0 && world && !free) fly(P.def.steps[P.s.step], P.page === 'plan' ? 1.5 : 1); return; }
  hum.bell(3 + i); if (!world) return; const look = P.pins[i].at(new THREE.Vector3()).clone(), d = cam.position.clone().sub(ctl.target); glide(look.clone().addScaledVector(d, .64), look);
}
const stepPins = i => (P.def.steps[i].labels || []).map(l => ({ name: l[3], text: DEEP[P.id]?.terms?.[l[3]], at: v => v.set(l[0], l[1], l[2]) }));
/* پخش خودکار: هر فصل به اندازهٔ خواندنش می‌ماند */
function setAuto(v) { auto = v; playT = 0; $('play').setAttribute('aria-pressed', v); $('play').setAttribute('aria-label', v ? 'مکث' : 'پخش خودکار'); if (!v) $('dots').style.setProperty('--t', 0); }
$('play').onclick = () => { if (!P?.def) return; if (auto) { setAuto(false); hush(); return; } const again = P.page !== 'step'; if (again) go(0); setAuto(true); if (voice && audio.on) say(P.def.steps[P.s.step].d); };
const told = () => P.info.craft ? [P.info.craft.told, P.info.craft.why] : TOLD[P.id];
const nav = (next, prev = true, more) => { $('next').textContent = next; $('prev').disabled = !prev; $('more').hidden = !more; if (more) $('more').textContent = more; dots(); };
function cover(cut) {
  const c = P.info.craft, { s, def } = P, st = def.steps[c ? def.last : 0], D = DEEP[P.id]; hush(); s.dim = 0; paint('cover');
  if (c) { s.step = def.last; s.time = 60; } else { s.step = 0; s.time = 0; P.target = st.val ?? null; } if (world) fly(st, 1.14, cut);
  $('copy').innerHTML = '<h2></h2><p class="fact"></p><p class="told"></p>'; const [h, f, p] = $('copy').children; h.textContent = P.info.name; f.textContent = c ? about(c) : `${fa(def.steps.length)} فصل${D?.do ? `، ${fa(D.do.length)} مأموریت` : ''}`; const t = told()[0]; tell(p, t, .5); voiceBtn(t);
  const at = c ? 0 : place.get(P.id); c ? nav('چه لازم داریم؟', false, c.lv === 5 ? 'نقشه را ببین' : '') : at ? nav(`ادامه از فصل ${fa(at + 1)}`, false, 'از اول پخش کن') : nav('پخش کن', false, 'خودم ورق می‌زنم');
}
/* وسایل لازم؛ کودک هر کدام را که پیدا کرد علامت می‌زند */
function kit() {
  const c = P.info.craft; hush(); paint('kit'); $('copy').innerHTML = `<h2>${c.lv === 5 ? 'فهرست قطعه‌ها' : 'اول این‌ها را پیدا کن'}</h2><div class="needs">${c.needs.map(() => '<label><input type="checkbox"><span></span></label>').join('')}</div>${c.adult ? '<p class="adult"><b>با کمک بزرگ‌تر</b> <span></span></p>' : ''}`;
  $('copy').querySelectorAll('.needs span').forEach((e, i) => { e.textContent = c.needs[i]; }); if (c.adult) $('copy').querySelector('.adult span').textContent = c.adult; $('copy').querySelectorAll('.needs input').forEach(i => { i.onchange = () => { if (i.checked) hum.bell(2); }; });
  voiceBtn(c.needs.join('، ') + '. ' + (c.adult || '')); nav('همه را دارم، بسازیم');
}
/* نقشهٔ کار: ماکت از هم باز می‌شود و نام قطعه‌ها کنارشان می‌آید */
function plan() {
  const c = P.info.craft, { s, def } = P, st = def.steps[def.last]; hush(); s.step = def.last; s.time = 60; paint('plan'); const up = ([x, y, z]) => [x, y + .8, z]; if (world) fly({ cam: up(st.cam), look: up(st.look) }, 1.5);
  $('copy').innerHTML = `<h2>از هم بازش کن</h2><p></p>${c.learn ? '<ul class="learn"></ul>' : ''}`; $('copy').children[1].textContent = 'هر قطعه سر جای خودش شناور است. بچرخان و ببین چه چیزی به چه چیزی وصل می‌شود.'; if (c.learn) c.learn.forEach(t => { const li = document.createElement('li'); li.textContent = t; $('copy').querySelector('.learn').append(li); });
  setPins(def.parts.map(p => ({ name: p.name, at: v => p.at(v) }))); nav('ساختن را شروع کن');
}
/* آزمایشگاه: لغزنده دست کودک است، مأموریت دارد و نقطه روی نمودار راه می‌رود */
const startOf = (D, r) => { // جایی از لغزنده که هیچ مأموریتی در آن انجام‌شده نیست و از همه‌شان دور است
  const N = 60, at = i => r.min + (r.max - r.min) * i / N, hit = (v, n) => D.do.some(j => j[1](v, {}, n, { max: v })), n = Array.from({ length: N + 1 }, (_, i) => i).every(i => hit(at(i), 1)) ? 0 : 1, bad = Array.from({ length: N + 1 }, (_, i) => i).filter(i => hit(at(i), n));
  let best = N / 2, top = -1; for (let i = 0; i <= N; i++) { const s = Math.min(N * .16, ...bad.map(b => Math.abs(b - i))) - Math.abs(i - N / 2) * .02; if (s > top) { top = s; best = i; } } const q = r.step || 1; return +(Math.round(at(best) / q) * q).toFixed(3);
};
function lab() {
  const D = DEEP[P.id], { s, def } = P; hush(); s.step = D.lab; s.time = 0; s.dim = 0; paint('lab'); P.target = def.range ? startOf(D, def.range) : null; if (world) fly(def.steps[D.lab], 1.05);
  P.n = 0; P.job = 0; P.hold = 0; P.trace = { max: -1e9 }; if (def.action) $('action').hidden = def.action.only !== undefined && def.action.only !== D.lab;
  $('copy').innerHTML = `<h2>حالا نوبت توست</h2><ol class="jobs">${D.do.map(() => '<li><b></b><p></p></li>').join('')}</ol>${D.graph ? '<figure class="graph"><figcaption></figcaption><svg viewBox="0 0 320 132" role="img"><path class="area"/><path class="curve"/><line y1="0" y2="112"/><circle r="8"/></svg><span></span><span></span></figure>' : ''}`;
  $('copy').querySelectorAll('.jobs li').forEach((li, i) => { li.firstChild.textContent = D.do[i][0]; li.classList.toggle('now', !i); });
  if (D.graph) { const [t, f, lo, hi] = D.graph, r = def.range, F = $('copy').querySelector('.graph'), at = i => { const v = r.min + (r.max - r.min) * i / 80; return `${(320 - i * 4).toFixed(1)} ${(110 - clamp(f(v)) * 98).toFixed(1)}`; }, d = 'M' + Array.from({ length: 81 }, (_, i) => at(i)).join('L'); F.querySelector('.curve').setAttribute('d', d); F.querySelector('.area').setAttribute('d', d + 'L0 112L320 112Z'); F.querySelector('figcaption').textContent = t; F.querySelector('svg').setAttribute('aria-label', `${t} نسبت به ${r.label}، شکل تقریبی`); const [a, b] = F.querySelectorAll('span'); a.textContent = hi; b.textContent = lo; }
  setPins(stepPins(D.lab)); nav('یک سؤال کوچک'); $('sliderBox').classList.remove('nudge'); void $('sliderBox').offsetWidth; $('sliderBox').classList.add('nudge');
}
function labTick(dt) {
  const D = DEEP[P.id], { s, def } = P, g = $('copy').querySelector('.graph'); if (P.target === null) P.trace.max = Math.max(P.trace.max, s.val);
  if (g) { const r = def.range, x = 320 - (s.val - r.min) / (r.max - r.min) * 320, y = 110 - clamp(D.graph[1](s.val)) * 98, c = g.querySelector('circle'), l = g.querySelector('line'); c.setAttribute('cx', x); c.setAttribute('cy', y); l.setAttribute('x1', x); l.setAttribute('x2', x); }
  const j = D.do[P.job]; if (!j || P.target !== null) return; P.hold = j[1](s.val, s, P.n, P.trace) ? P.hold + dt : 0; if (P.hold < .55) return;
  const li = $('copy').querySelectorAll('.jobs li'), e = li[P.job]; e.className = 'done'; e.lastChild.textContent = j[2]; P.job++; P.hold = 0; P.n = 0; P.trace.max = s.val; li[P.job]?.classList.add('now'); nam?.poke(); const up = P.job; [0, 2, 4].forEach((k, i) => setTimeout(() => hum.bell(k + up), i * 150)); if (P.job === D.do.length) { nam?.cheer(); store.add('lab-' + P.id); }
}
/* بیشتر بدان: عددها، راه دانستن، و پیوندها با پدیده‌های دیگر */
function know() {
  const D = DEEP[P.id], c = makeFor(P.id)[0]; hush(); paint('know'); if (world) fly(P.def.steps[P.s.step], 1.25);
  $('copy').innerHTML = `<h2></h2><dl class="nums">${D.facts.map(() => '<div><dt></dt><dd></dd></div>').join('')}</dl><h3>دانشمندان از کجا می‌دانند؟</h3><p></p><h3>خودت ببین</h3><p></p><h3>به چه چیزهایی وصل است؟</h3><ul class="kins">${kinList(P.id)}</ul>${c ? `<a class="kin" href="#${c.id}"><img src="${thumb(c)}" alt=""><span>خودت بسازش:<b>${c.name}</b></span></a>` : ''}`;
  const q = $('copy'); q.firstChild.textContent = P.info.name + ' در چند عدد'; q.querySelectorAll('.nums div').forEach((e, i) => { e.firstChild.textContent = D.facts[i][0]; e.lastChild.textContent = D.facts[i][1]; }); const [a, b] = q.querySelectorAll(':scope>p'); a.textContent = D.how; b.textContent = D.where; nav('برگرد به قصه', true);
}
/* صفحهٔ پایان: قصه بسته می‌شود و راه سفر بعدی را نشان می‌دهد */
function finish() {
  if (!P.info.craft) { seen.add(P.id); place.set(P.id, 0); marks(); } paint('end'); hush(); const c = P.info.craft, last = P.def.steps.length - 1, st = P.def.steps[last]; if (world) fly(st, 1.2); $('copy').innerHTML = '<p class="told big"></p>'; tell($('copy').firstChild, told()[1], .3); voiceBtn(told()[1]);
  if (c) return finishMake(c); const kn = makeFor(P.id)[0]; if (kn) $('copy').insertAdjacentHTML('beforeend', `<a class="kin" href="#${kn.id}"><img src="${thumb(kn)}" alt=""><span>خودت بسازش:<b>${kn.name}</b></span></a>`);
  const n = LIVE[LIVE.findIndex(l => l.id === P.id) + 1]; P.next = !n ? 'core' : n.band === P.info.band ? n.id : n.band.id; nav(!n ? 'پایان قصه' : n.band === P.info.band ? 'بعدی: ' + n.name : 'بریم به ' + n.band.name, true, 'کمی تماشا کنیم'); $('copy').insertAdjacentHTML('beforeend', `<a class="kin stampin" href="#book"><img src="${pic(P.id)}" alt=""><span>تمبر این سفر رفت توی:<b>دفتر سفرت</b></span></a>`); nam?.cheer(); hum.bell(5);
}
function finishMake(c) {
  P.s.step = P.def.last; P.s.time = 60; const see = NAMES[c.see], i = MAKES.findIndex(m => m.id === P.id), n = MAKES[(i + 1) % MAKES.length], done = store.get().includes(P.id);
  $('copy').firstChild.classList.remove('big'); $('copy').insertAdjacentHTML('afterbegin', '<h2>چرا این‌طور می‌شود؟</h2>'); if (see) $('copy').insertAdjacentHTML('beforeend', `<a class="kin" href="#${see.id}"><img src="${pic(see.id)}" alt=""><span>در طبیعت ببین:<b>${see.name}</b></span></a>`);
  const b = document.createElement('button'); b.type = 'button'; b.className = 'btn did'; b.textContent = done ? 'این را ساخته‌ای' : 'من ساختمش!'; b.disabled = done; b.onclick = () => { store.add(P.id); marks(); b.textContent = 'آفرین به دست‌هایت!'; b.disabled = true; nam?.cheer(); [0, 2, 4, 6].forEach((k, j) => setTimeout(() => hum.bell(k), j * 160)); }; $('copy').append(b);
  P.next = n.id; nav('بعدی: ' + n.name, true, 'کمی تماشا کنیم'); hum.bell(5);
}
function go(i, cut) {
  if (!P.info.craft) place.set(P.id, i);
  const { def, s } = P, st = def.steps[i], c = P.info.craft, was = auto; hush(); s.step = i; s.time = 0; s.dim = 0; paint('step'); auto = was; playT = 0; P.target = st.val ?? null; if (world) fly(st, 1, cut);
  P.dur = Math.max(c ? def.ends[i] + 3.5 : 0, words(st.t + ' ' + st.d) * .4 + 4);
  $('copy').innerHTML = '<p class="fact"></p><h2></h2><p></p><button class="say" type="button">برایم بخوان</button>'; const [f, h, p, b] = $('copy').children; f.textContent = `${c ? 'گام' : 'فصل'} ${fa(i + 1)} از ${fa(def.steps.length)}`; h.textContent = st.t; p.textContent = st.d; b.hidden = !voice; b.onclick = () => say(st.t + '. ' + st.d); if (auto && voice && audio.on) say(st.d);
  setPins(stepPins(i)); if (def.action?.only !== undefined) $('action').hidden = def.action.only !== i;
  nav(c ? i === def.last ? 'تمام شد!' : 'گام بعدی' : i === def.steps.length - 1 ? 'برویم آزمایشگاه' : 'بعد چه شد؟'); const li = $('dots').children[i], ul = $('dots'); if (ul.scrollWidth > ul.clientWidth) ul.scrollTo({ left: li.offsetLeft - ul.clientWidth / 2 + li.offsetWidth / 2, behavior: calm ? 'auto' : 'smooth' });
}
function dots() { $('dots').querySelectorAll('button').forEach((b, k) => { b.classList.toggle('past', ['lab', 'quiz', 'end'].includes(P.page) || (P.page === 'step' && k < P.s.step)); b.toggleAttribute('aria-current', P.page === 'step' && k === P.s.step); }); }
function quiz() {
  paint('quiz'); hush(); const q = P.def.quiz, order = q.a.map((_, i) => i), r = P.id.length % 3; order.push(...order.splice(0, r));
  $('copy').innerHTML = '<h2></h2><div class="answers"></div><p></p>'; const [h, box, why] = $('copy').children; h.textContent = q.q; nav('ادامهٔ قصه');
  order.forEach(i => { const b = document.createElement('button'); b.type = 'button'; b.textContent = q.a[i]; b.onclick = () => { if (i) { b.className = 'no'; tone(330, 294, .5, .05); why.textContent = 'این یکی نه. عجله‌ای نیست، دوباره نگاه کن.'; } else { b.className = 'ok'; [523, 659, 784].forEach((f, k) => setTimeout(() => tone(f, f * 1.002, .9, .07), k * 170)); nam?.poke(); why.textContent = 'آفرین! ' + q.why; store.add(P.id); marks(); box.querySelectorAll('button').forEach(x => { x.disabled = true; }); } why.scrollIntoView({ block: 'nearest' }); }; box.append(b); });
}
$('modes').onclick = e => { const m = e.target.closest('button')?.dataset.mode; if (!m || !P?.def) return; const c = P.info.craft; hum.bell(1); if (m === 'story') P.page === 'cover' ? 0 : c ? kit() : go(P.was ?? 0); else { if (P.page === 'step') P.was = P.s.step; m === 'lab' ? c ? plan() : lab() : c ? finish() : know(); } };
$('next').onclick = () => { if (!P?.def) return; const c = P.info.craft, n = P.def.steps.length - 1; switch (P.page) { case 'end': location.hash = P.next; break; case 'quiz': finish(); break; case 'lab': quiz(); break; case 'plan': kit(); break; case 'know': go(P.was ?? 0); break; case 'cover': if (c) kit(); else { const at = place.get(P.id); go(at); setAuto(true); if (voice && audio.on) say(P.def.steps[at].d); } break; case 'kit': go(0); break; default: P.s.step < n ? go(P.s.step + 1) : c ? finish() : lab(); } };
$('prev').onclick = () => { if (!P?.def) return; const c = P.info.craft, n = P.def.steps.length - 1; switch (P.page) { case 'cover': break; case 'end': c ? go(n) : quiz(); break; case 'plan': case 'kit': cover(); break; case 'know': go(P.was ?? 0); break; case 'quiz': lab(); break; case 'lab': go(n); break; default: P.s.step ? go(P.s.step - 1) : c ? kit() : cover(); } };
$('more').onclick = () => { if (P?.page !== 'cover') watch(true); else if (P.info.craft) plan(); else { const at = place.get(P.id); go(0); if (at) setAuto(true); } };
$('action').onclick = () => { P.target = null; P.n = (P.n || 0) + 1; setAuto(false); P.def.action.run(P.s); };
slider.addEventListener('input', () => { P.target = null; setAuto(false); P.s.val = +slider.value; });
$('close').onclick = e => { e.preventDefault(); if (P) leave(); };
const leave = () => { if (depth()) history.go(-depth()); else { history.pushState({ d: 0 }, '', '#' + P.info.band.id); route(); } };
/* صدا: پیش از نخستین لمس خاموش است، بعد نرم بالا می‌آید و انتخاب کاربر می‌ماند */
const showSound = () => ['sound', 'sound2'].forEach(i => { $(i).setAttribute('aria-pressed', hum.playing); });
$('sound').onclick = $('sound2').onclick = () => { if (!hum.awake) { audio.on = true; hum.wake(); } else { audio.on = !audio.on; hum.sync(); } memo('zir-sound', audio.on ? 'on' : 'off'); showSound(); };
if (memo('zir-sound') === 'off') audio.on = false; showSound();
$('begin').addEventListener('click', () => { resume = true; if (memo('zir-sound') !== 'off') hum.wake(); showSound(); });
/* فقط تماشا: همهٔ نوشته‌ها کنار می‌روند و دوربین آهسته دور ماکت می‌گردد */
const watching = () => $('player').classList.contains('watching');
function watch(v) { $('player').classList.toggle('watching', v); $('watch').setAttribute('aria-pressed', v); $('watch').setAttribute('aria-label', v ? 'برگشت به قصه' : 'فقط تماشا'); $('panel').inert = $('dock').inert = v; if (ctl) { ctl.autoRotate = v && !calm; ctl.autoRotateSpeed = .55; } }
$('watch').onclick = () => watch(!watching());
addEventListener('keydown', e => {
  if ($('card').open && !e.target.matches('input') && !$('finder').open) { if (e.key === 'ArrowLeft') turn(1); else if (e.key === 'ArrowRight') turn(-1); else if (e.key === ' ' && film?.busy && !e.target.closest('button,a')) { e.preventDefault(); film.toggle(); } return; }
  if (e.target.matches('input:not([type=checkbox])') || $('card').open || $('finder').open) return;
  if (P) { if (e.key === ' ' && !e.target.closest('button,a,input')) { e.preventDefault(); $('play').click(); } else if (e.key === 'ArrowLeft') $('next').click(); else if (e.key === 'ArrowRight') $('prev').click(); else if (e.key === 'Escape') watching() ? watch(false) : leave(); }
  else if (e.key === '/') { e.preventDefault(); openFind(); } else if (/^Arrow(Left|Right)$/.test(e.key) && zone?.band) pick(zone, zone.i + (e.key === 'ArrowLeft' ? 1 : -1));
});
const keep = () => { if (P?.def) pages.set(P.id, { page: P.page, step: P.s.step, was: P.was }); };
function stop() { if (!P) return; keep(); hush(); watch(false); audio.live = false; P = null; tw = null; $('labels').innerHTML = ''; $('player').hidden = true; shut(false); setAuto(false); B.classList.remove('playing'); if (ctl) { ctl.enabled = false; world.gl.domElement.style.touchAction = 'pan-y'; } if (on && !VIEW[on.id]) { world.scene.remove(on.def.g); on = null; vis = 0; } else if (on) { const st = on.def.steps[VIEW[on.id][0]]; on.s.step = VIEW[on.id][0]; on.s.time = 0; on.target = st.val ?? null; } }

/* لمس اجسام داخل صحنه */
const ray = new THREE.Raycaster(), pt = new THREE.Vector2(); let down = null, digging = false;
function hitAt(e) { pt.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); ray.setFromCamera(pt, cam); return ray.intersectObject(P.def.g, true).find(h => { for (let o = h.object; o; o = o.parent) if (!o.visible) return false; return true; })?.object; }
if (world) {
  const c = world.gl.domElement; c.style.touchAction = 'pan-y';
  c.addEventListener('pointerdown', e => { if (!P) return; tw = null; free = true; setAuto(false); if (pinOn >= 0) openPin(pinOn); if (!P.def?.tap) return; down = [e.clientX, e.clientY]; if (P.def.drag && P.s.step === P.def.action?.only) { const o = hitAt(e); if (o?.userData.cube) { digging = true; ctl.enabled = false; P.def.tap(o); } } }, true);
  c.addEventListener('pointermove', e => { if (digging && P?.def) { const o = hitAt(e); if (o) P.def.tap(o); } });
  addEventListener('pointerup', e => { if (digging) { digging = false; ctl.enabled = !!P; } else if (down && P?.def?.tap && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 6) { const o = hitAt(e); if (o) P.def.tap(o); } down = null; });
}

/* ---------- حلقهٔ اصلی ---------- */
const secs = [...document.querySelectorAll('.band'), $('core')], v = new THREE.Vector3(), look = new THREE.Vector3(), mouse = new THREE.Vector2(), mt = new THREE.Vector2(), ictx = $('inset').getContext('2d');
const nam = makeNam(calm), spots = [...document.querySelectorAll('#home [data-nam]')]; if (nam) nam.el.onclick = () => { nam.poke(); hum.bell(Math.floor(Math.random() * 7)); };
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
  const id = secs[at].id; if (accent !== id) { accent = id; $('gauge').className = 'gauge ' + id; $('gauge').querySelectorAll('a').forEach((a, k) => a.toggleAttribute('aria-current', k === at)); $('layer').className = id; $('layer').querySelector('summary b').textContent = at < BANDS.length ? BANDS[at].name : 'هستهٔ زمین'; $('layer').open = false; }
  const room = !$('room').hidden, booked = !$('book').hidden, charted = !$('map').hidden, here = P ? P.info.band.tone || P.info.band.id : room ? WORKSHOP.tone : id; hum.at(here);
  if (nam) { let sp = null; if (P) sp = watching() ? null : $('namSpot').getBoundingClientRect(); else if (charted) sp = null; else if (booked) sp = $('bookSpot').getBoundingClientRect(); else if (room) sp = $('roomSpot').getBoundingClientRect(); else { let d = 1e9; for (const e of spots) { const r = e.getBoundingClientRect(), q = Math.abs(r.top + r.height / 2 - H * .42); if (q < d) { d = q; sp = r; } } } nam.frame(dt, sp, here, (mt.x + 1) / 2 * W, (1 - mt.y) / 2 * H); }
  if (!world || film?.busy || ((room || charted || booked) && !P)) return; const sm = P?.info.craft ? MOODS.indexOf(P.page === 'plan' ? 'plan' : 'studio') : Math.max(0, BANDS.findIndex(b => b.id === here)); world.mood(sm);
  mouse.lerp(mt, 1 - Math.exp(-dt * 3)); const sky = world.sky; sky.uM.value.copy(calm ? v.set(0, 0, 0) : mouse);
  if (P) { sky.uA.value = sky.uB.value = sm; sky.uE.value = -2; if (P.def) runPlayer(dt, W, H); else { stageScene(P.id, dt); } }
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
    cam.position.set(Math.sin(az) * Math.cos(el) * d, Math.sin(el) * d, Math.cos(az) * Math.cos(el) * d); cam.lookAt(0, 0, 0); world.light({ space: true, ambient: .55 }); world.aim(-7, 5, 8, 0); world.depth.focus = d; world.view(ph ? 0 : W * (.21 - p * .16), ph ? H * .20 : 0); return;
  }
  const st = zone, id2 = st ? st.band.live[st.i][0] : null; if (!st || (zoneT < .12 && !on)) { if (!st && on) { world.scene.remove(on.def.g); on = null; vis = 0; } return; }
  let own = on && stages.find(s => s.band.live.some(l => l[0] === on.id)); // ماکت در بخش خودش می‌ماند تا محو شود
  if (own && own !== st && Math.abs(own.top) > H * .95) { world.scene.remove(on.def.g); on = null; vis = 0; }
  const k = stageScene(id2, dt); if (!k) return; own = stages.find(s => s.band.live.some(l => l[0] === k.id)) || st; advance(k, dt, T);
  let [, c, l] = VIEW[k.id]; if (!c) { const s = k.def.steps[VIEW[k.id][0]]; c = s.cam; l = s.look; c = c.map((x, i) => l[i] + (x - l[i]) * 1.35); }
  st.vy *= Math.exp(-dt * 3); st.yaw += st.vy * dt * 14; st.yaw *= Math.exp(-dt * .12); const ph = phone(), asp = W / H, M = 1.14 * Math.max(ph ? 1 / .47 : 1 / .80, 1.3 / (asp * (ph ? 1 : .64)));
  look.set(...l); v.set(...c).sub(look).multiplyScalar(M); const e = 1 - (1 - vis) ** 3, a = st.yaw + (calm ? 0 : .16 * Math.sin(T * .28)) + mouse.x * .10 + (1 - e) * 1.1, x = v.x * Math.cos(a) + v.z * Math.sin(a), z = -v.x * Math.sin(a) + v.z * Math.cos(a); v.set(x, v.y * (1 - mouse.y * .10), z);
  cam.position.copy(v).add(look); cam.lookAt(look); ctl.target.copy(look); world.depth.focus = cam.position.distanceTo(look); lights(k); world.view(ph ? 0 : W * .165, -own.top + (ph ? H * .16 : H * .012));
}
function lights(k) { const { def, s } = k, sf = def.sunFrom || [-6, 11, 8]; world.light(def, def.space ? 0 : s.dim || 0); world.aim(sf[0], sf[1], sf[2], def.space ? 0 : ctl.target.x); }
let snap = false;
function runPlayer(dt, W, H) {
  hero.visible = false; const k = stageScene(P.id, dt); if (!k) return; const { def, s } = P; advance(P, dt, T); if (on !== P) return;
  if (tw) { tw.u = Math.min(1, tw.u + dt / 2.7); const u = ease(tw.u); cam.position.lerpVectors(tw.p0, tw.p1, u); ctl.target.lerpVectors(tw.l0, tw.l1, u); if (tw.u >= 1) tw = null; }
  else if (!free && !calm && !watching()) { const a = Math.cos(T * .3) * .028 * dt; v.copy(cam.position).sub(ctl.target).applyAxisAngle(cam.up, a); cam.position.copy(ctl.target).add(v); } // نفس کشیدن آرام دوربین
  const wa = watching(), ox = phone() || wa ? 0 : W * (P.page === 'know' ? .22 : .145), oy = wa ? 0 : phone() ? H * ({ quiz: .24, lab: .27, know: .3 }[P.page] || .20) : H * .045, q = snap ? 1 : 1 - Math.exp(-dt * 2.4); snap = false; world.depth.focus = cam.position.distanceTo(ctl.target);
  if (wa) { v.set(-ctl.target.x * (1 - Math.exp(-dt * .8)), 0, 0); if (!def.space) { ctl.target.add(v); cam.position.add(v); } } world.view(lerp(world.ox, ox, q), lerp(world.oy, oy, q)); ctl.update(); lights(P); cam.updateMatrixWorld();
  if (auto && P.page === 'step') { playT += dt; $('dots').style.setProperty('--t', clamp(playT / P.dur)); if (playT > P.dur && !self.speechSynthesis?.speaking) $('next').click(); } if (P.page === 'lab') labTick(dt);
  const above = [], narrow = phone(), top = narrow ? 118 : 116;
  [...$('labels').children].forEach((e, i) => { const p = P.pins[i], open = i === pinOn; p.at(v); v.project(cam); const ew = e.offsetWidth / 2 + 8, eh = e.offsetHeight + 8, x = clamp((v.x + 1) / 2 * W, ew, W - ew), y0 = clamp((1 - v.y) / 2 * H, top + eh, H - 60); let y = y0; for (const a of above) if (Math.abs(a[0] - x) < a[2] + ew && Math.abs(a[1] - y) < 42) y = a[1] - 44; above.push([x, y, ew]); e.style.transform = `translate(${x}px,${y}px) translate(-50%,calc(-100% - 26px))`; const off = v.z > 1 || (!open && (tw || (narrow && y > H * .56) || (!narrow && x > W * .7))); e.style.opacity = off ? 0 : 1; e.style.pointerEvents = off ? 'none' : ''; });
  if (def.range) { if (document.activeElement !== slider || P.target !== null) slider.value = s.val; const r = def.range; slider.style.setProperty('--p', (s.val - r.min) / (r.max - r.min) * 100 + '%'); const o = r.fmt(s.val), out = $('sliderBox').querySelector('output'); if (out.textContent !== o) { out.textContent = o; slider.setAttribute('aria-valuetext', o); } }
  if (def.action) { const n = def.action.name ? def.action.name(s) : def.action.label; if ($('action').textContent !== n) $('action').textContent = n; }
  const r = def.readout?.(s); $('readout').hidden = !r; if (r) { $('readout').children[0].textContent = r[0]; if ($('readout').children[1].textContent !== r[1]) $('readout').children[1].textContent = r[1]; }
  if (def.inset) def.inset(ictx, 280, s);
}

/* ---------- مسیرها ---------- */
map = makeMap($('mapC'), $('mapInfo'), { calm, bell: k => hum.bell(k) }); $('map').querySelectorAll('[data-zoom]').forEach(b => { b.onclick = () => map.zoom(+b.dataset.zoom); });
let booted = false; const stageOf = id => stages.find(s => s.band.id === id).el;
let level = 0, closing = false; // عمق جایی که پیش از این بودیم
function route() {
  const id = decodeURIComponent(location.hash.slice(1)), live = LIVE.find(l => l.id === id), item = ITEMS.find(i => i.id === id), make = MAKES.find(m => m.id === id), how = { behavior: 'instant' }, card = $('card').open || closing; closing = false;
  const back = history.state?.d !== undefined, base = ['', 'atlas', 'core', 'map', 'workshop', 'book', ...BANDS.map(b => b.id)].includes(id); note(!booted || base ? 0 : level + 1); level = depth();
  if ($('finder').open) $('finder').close();
  if (item && P) { openCard(item); return; } // کارت روی همان سفر باز می‌شود
  if ((live || make) && P?.id === id) { shutCard(); P.depth = depth(); return; }
  const was = !!P, came = P?.info.band.id;
  const show = (n, on) => { if ($(n).hidden !== on) return false; $(n).hidden = !on; return on; };
  const under = n => !!item && !$(n).hidden; // زیر کارت، نقشه یا دفتر همان‌جا می‌ماند
  const bookOn = id === 'book' || under('book'), mapOn = id === 'map' || under('map'), roomOn = !!make || id === 'workshop';
  const fresh = [show('room', roomOn), show('book', bookOn), show('map', mapOn)]; if (fresh[2]) map.open(); else if (!mapOn) map.close(); B.classList.toggle('in-room', roomOn || mapOn || bookOn);
  if (!item) shutCard(); if (make || live) { if (live) stageOf(live.band.id).scrollIntoView(how); keep(); play(make || live, back); return; }
  if (P) stop(); if (id === 'book') openBook();
  if (['map', 'workshop', 'book'].includes(id)) { if (was && opener?.isConnected) opener.focus({ preventScroll: true }); else if (booted && fresh.some(Boolean)) heading($({ workshop: 'room' }[id] || id)); return; }
  if (item) { if (!booted) $(item.band.id).scrollIntoView(how); openCard(item); return; }
  if (was && $(came)?.matches('.band')) { stageOf(came).scrollIntoView(how); (opener?.isConnected && opener.offsetParent && $(came).contains(opener) ? opener : stageOf(came).querySelector('.btn')).focus({ preventScroll: true }); return; }
  const el = $(id); if (!card && el?.matches('.band,.hero,.corezone')) el.scrollIntoView(booted ? undefined : how);
}
wire(() => store.get().filter(i => i.startsWith('make-'))); wireBook(); marks(); addEventListener('hashchange', route); route(); booted = true; B.classList.remove('intro'); requestAnimationFrame(frame);

/* برای آزمایش و ساخت تصویرهای کوچک: صحنه را بدون مکث جلو می‌برد */
self.studio = {
  skip: sec => { const k = P || on; for (let i = 0; i < sec * 30; i++) { T += 1 / 30; advance(k, 1 / 30, T); } vis = 1; snap = true; if (tw) { cam.position.copy(tw.p1); ctl.target.copy(tw.l1); tw = null; } },
  // یک قاب از صحنه با آسمان همان لایه؛ برای تصویر کوچک انتخابگر
  shot: async (id, w, h, step, sec = 5) => {
    const E = await import('./earth.js'); await Promise.all([E.earthReady, E.lightReady]); if (MAKES?.some?.(m => m.id === id) || id.startsWith('make')) await (await import('./crafts/bench.js')).woodReady;
    const k = await fetchScene(id), V = VIEW[id] || [k.def.last], st = k.def.steps[step ?? V[0]], m = VIEW[id] ? BANDS.findIndex(b => b.live.some(l => l[0] === id)) : MOODS.indexOf('studio'); if (!st) return null;
    const hide = [...world.scene.children].filter(o => o === hero || o === on?.def.g); hide.forEach(o => { o.visible = false; });
    world.scene.add(k.def.g); k.def.g.visible = true; k.def.g.scale.setScalar(1); k.def.g.position.y = 0; k.s.step = step ?? V[0]; k.s.time = 0; k.target = st.val ?? null; for (let i = 0; i < sec * 30; i++) { T += 1 / 30; advance(k, 1 / 30, T); }
    let [, c, l] = step === undefined && V[1] ? V : [0, st.cam, st.look]; const f = step === undefined ? 1.05 : 1.2; look.set(...l); cam.position.set(...c).sub(look).multiplyScalar(f).add(look);
    if (!VIEW[id] && step === undefined) { // کاردستی: قاب را به اندازهٔ خود کار ببند
      const b = new THREE.Box3(), o = new THREE.Box3(); k.def.g.updateMatrixWorld(true); k.def.g.children.slice(k.def.desk).forEach(x => { if (x.visible && !x.isInstancedMesh) x.traverseVisible(y => { if (y.isMesh) { o.setFromObject(y); if (o.max.y < (k.def.craft?.lv === 5 ? 8.6 : 5.9)) b.union(o); } }); }); const z = b.getSize(new THREE.Vector3()), d = cam.position.clone().sub(look).normalize(); b.getCenter(look); cam.position.copy(look).addScaledVector(d, Math.max(1.5, z.y * .5 + z.z * .5 * Math.abs(d.y), Math.hypot(z.x, z.z * .4) * .5 * h / w) / Math.tan(Math.PI / 12) * 1.18 + z.z * .35);
    }
    ctl.target.copy(look); world.ox = world.oy = 0; world.size(w, h, 1); cam.lookAt(look); lights(k);
    world.sky.uA.value = world.sky.uB.value = m; world.sky.uE.value = -2; world.mood(m); world.depth.focus = cam.position.distanceTo(look); world.render(0); const url = world.gl.domElement.toDataURL('image/webp', .84); world.scene.remove(k.def.g); hide.forEach(o => { o.visible = true; }); world.size(); return url;
  },
  lab: () => lab(), startOf, advice, know: () => know(), plan: () => plan(), pin: i => openPin(i), DEEP, go: i => go(i), cover: () => cover(), quiz: () => quiz(), finish: () => finish(), watch: v => watch(v), hum, nam, map, get state() { return P; }, get on() { return on; }, stages, pick, world, VIEW, BANDS, MAKES, WORKSHOP,
};
