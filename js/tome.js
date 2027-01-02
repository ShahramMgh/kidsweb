// کتاب: صفحه‌ها را نگه می‌دارد، اندازه می‌کند و ورق می‌زند. کتاب فارسی از راست باز می‌شود؛ برگ بعدی از چپ به راست می‌آید.
import { fa } from './kit.js';

const $ = id => document.getElementById(id), N = 7, LAG = .42, clamp = v => Math.min(1, Math.max(0, v)), ease = u => u < .5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2;
const ARROW = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;

export function makeTome({ calm, go, shown, sound, filled }) {
  const box = $('tome'), host = $('pages'), leaf = $('leaf'), root = document.documentElement; let list = [], at = -1, side = 0, busy = 0, wantSide = 0, single = false, w = 0, h = 0;
  const pg = (s, d) => `<section class="pg ${d ? 'l' : 'r'} ${s.tone || ''} ${s.kind || ''} ${s.look || ''}"${s.css ? ` style="${s.css}"` : ''} data-of="${s.id}" hidden><div class="ink">${(d ? s.l : s.r) || ''}</div>${s.bare ? '' : '<footer><button class="turn back" type="button"></button><span></span><button class="turn on" type="button"></button></footer>'}</section>`;
  /* هر گشودگی دو صفحه دارد: r راست و l چپ */
  function build(spreads) {
    const keep = list[at]?.id; list = spreads; host.innerHTML = list.map(s => pg(s, 0) + pg(s, 1)).join(''); [...host.children].forEach((e, i) => { const s = list[i >> 1]; s[i & 1 ? 'L' : 'R'] = e; number(e, i); });
    at = keep ? Math.max(0, list.findIndex(s => s.id === keep)) : -1; if (at >= 0) place();
  }
  function number(e, i) {
    const f = e.querySelector('footer'); if (!f) return; const [b, n, o] = f.children; n.textContent = fa(i - 1); b.innerHTML = `${ARROW('M9.500 5.500L16 12L9.500 18.500')}<span>صفحهٔ قبل</span>`; o.innerHTML = `<span>ورق بزن</span>${ARROW('M14.500 5.500L8 12L14.500 18.500')}`; o.disabled = i === list.length * 2 - 1;
    b.onclick = () => turn(-1); o.onclick = () => turn(1);
  }
  /* یک صفحهٔ دیگر جای صفحهٔ موجود، بدون ساختن دوبارهٔ بقیه */
  const swap = (id, r, l) => { const s = list.find(x => x.id === id); s.r = r; s.l = l; s.R.firstElementChild.innerHTML = r; s.L.firstElementChild.innerHTML = l; };
  function size() {
    const W = innerWidth, H = innerHeight; single = W < 900 || W < H * 1.05; const top = single ? 62 : 70, bh = Math.min(H - top - (single ? 12 : 26), 980), bw = single ? Math.min(W - 34, 640) : Math.min(W - 164, bh * 1.86, 1660);
    w = single ? bw : bw / 2; h = bh; const x = single ? (W - bw) / 2 - 7 : (W - bw) / 2, y = top + Math.max(0, (H - top - bh - (single ? 12 : 26)) / 2);
    for (const [k, v] of Object.entries({ x, y, w: bw, h: bh, pw: w })) root.style.setProperty('--b' + k, v.toFixed(1) + 'px'); document.body.classList.toggle('single', single); if (at >= 0) place();
  }
  /* صفحه‌های پدیده‌ها تا نزدیک نشدن به آن‌ها ساخته نمی‌شوند */
  const fill = s => { if (!s?.make) return; const p = s.make(); s.make = null; s.R.firstElementChild.innerHTML = s.r = p.r; s.L.firstElementChild.innerHTML = s.l = p.l; filled?.(s); };
  const face = (i, s) => i < 0 || !list[i] ? null : s ? list[i].L : list[i].R;
  function place() {
    for (const k of [at - 1, at, at + 1]) fill(list[k]); if (!at) side = single ? 1 : 0; // جلد همیشه صفحهٔ چپ است
    list.forEach((s, i) => { s.R.hidden = i !== at || (single && side === 1); s.L.hidden = i !== at || (single && side === 0); });
    box.classList.toggle('shut', at === 0); box.style.setProperty('--read', (at / Math.max(1, list.length - 1)).toFixed(3)); const s = list[at]; document.body.dataset.tone = s.tone || 'cover';
    for (const e of [s.R, s.L]) if (!e.hidden) requestAnimationFrame(() => e.classList.add('seen'));
    for (const k of [at - 1, at, at + 1]) for (const e of [face(k, 0), face(k, 1)]) e?.querySelectorAll('img[loading=lazy]').forEach(i => { i.loading = 'eager'; });
  }
  const copy = (e, still) => { const c = document.createElement('div'); if (!e) { c.className = 'pg r blank'; return c; } const k = e.cloneNode(true); k.hidden = false; k.inert = true; k.classList.add('seen', 'copy-of'); k.querySelectorAll('[id]').forEach(x => x.removeAttribute('id')); k.querySelectorAll('canvas').forEach(x => x.remove()); if (still) { const q = k.querySelector('.living,.porthole'); if (q) { still.className = 'still'; q.append(still); } } k.querySelectorAll('img').forEach(i => { i.loading = 'eager'; i.decoding = 'sync'; }); return k; };
  /* برگ از هفت نوار پشت سر هم ساخته می‌شود تا موقع ورق خوردن خم شود */
  function flip(front, back, dir, still) {
    if (calm) return Promise.resolve(); leaf.innerHTML = ''; const sw = w / N, strips = [], F = copy(front, dir > 0 ? still : null), K = copy(back, dir < 0 ? still : null); let into = leaf;
    for (let i = 0; i < N; i++) {
      const s = document.createElement('div'); s.className = 'strip'; s.style.cssText = `width:${sw}px;right:${i ? sw : 0}px`;
      for (const [k, el] of [['f', F], ['k', K]]) { const a = document.createElement('div'); a.className = 'face ' + k; const c = i === N - 1 ? el : el.cloneNode(true); c.style.cssText = `width:${w}px;left:${k === 'f' ? 'auto' : -i * sw + 'px'};right:${k === 'f' ? -i * sw + 'px' : 'auto'}`; if (still) { const a0 = el.querySelector('.still'), b0 = c.querySelector('.still'); if (a0 && b0 && a0 !== b0) b0.getContext('2d').drawImage(a0, 0, 0); } a.append(c, document.createElement('i')); s.append(a); }
      into.append(s); into = s; strips.push(s);
    }
    leaf.hidden = false; const id = ++busy, D = 980; sound?.();
    return new Promise(done => { let t0 = 0; const step = now => {
      if (id !== busy) return done(false); t0 ||= now; const u = clamp((now - t0) / D); let was = 0;
      strips.forEach((s, i) => { let a = 180 * ease(clamp(u * (1 + LAG) - LAG * (1 - i / (N - 1)))); if (dir < 0) a = 180 - a; s.style.transform = `rotateY(${(a - was).toFixed(2)}deg)`; const lit = Math.sin(a * Math.PI / 180); s.children[0].lastChild.style.opacity = (lit * .34).toFixed(3); s.children[1].lastChild.style.opacity = (lit * .22).toFixed(3); was = a; });
      if (u < 1) requestAnimationFrame(step); else done(true); }; requestAnimationFrame(step); setTimeout(() => done(id === busy), D + 900); });
  }
  const end = () => { leaf.hidden = true; leaf.innerHTML = ''; host.classList.remove('under'); box.classList.remove('turning'); };
  /* رفتن به گشودگی دیگر؛ still تصویر لحظه‌ای ماکت زنده است */
  async function show(id, { cut, still } = {}) {
    const i = list.findIndex(s => s.id === id); if (i < 0) return; const s2 = !single ? 0 : i ? wantSide : 1; wantSide = 0; if (i === at && s2 === side) return; fill(list[i]); const from = at, fs = side, dir = i > from || (i === from && s2 > fs) ? 1 : -1;
    if (cut || calm || from < 0) { busy++; end(); at = i; side = s2; place(); shown(list[at], side); return; }
    box.classList.add('turning'); const a = single ? face(from, fs) : dir > 0 ? list[from].L : list[i].L, b = single ? null : dir > 0 ? list[i].R : list[from].R; at = i; side = s2;
    const front = single && dir < 0 ? face(i, s2) : a, run = flip(front, b, dir, still); place();
    if (!single) { // زیر برگ: یک سو صفحهٔ تازه است و سوی دیگر هنوز صفحهٔ قبلی
      const old = dir > 0 ? list[from].R : list[from].L, now = dir > 0 ? list[i].R : list[i].L; if (from !== i) { now.hidden = true; old.hidden = false; }
      const ok = await run; if (ok) { end(); place(); shown(list[at], side); }
    } else { if (dir < 0) { face(i, s2).hidden = true; face(from, fs).hidden = false; } const ok = await run; if (ok) { end(); place(); shown(list[at], side); } }
  }
  function turn(d) { if (box.classList.contains('turning')) return; if (single && side + d >= 0 && side + d < 2 && !(at === 0)) { wantSide = side + d; show(list[at].id, { still: go.still?.() }); return; } const n = list[at + d]; if (!n) return; wantSide = single && d < 0 && at - 1 > 0 ? 1 : 0; go(n.id); }
  /* کشیدن انگشت روی کاغذ هم ورق می‌زند */
  let x0 = null; box.addEventListener('pointerdown', e => { x0 = e.pointerType === 'mouse' || e.target.closest('.living,.picks,input') ? null : [e.clientX, e.clientY]; }); addEventListener('pointerup', e => { if (!x0) return; const dx = e.clientX - x0[0], dy = e.clientY - x0[1]; x0 = null; if (Math.abs(dx) > 54 && Math.abs(dx) > Math.abs(dy) * 1.6) turn(dx > 0 ? 1 : -1); }); addEventListener('pointercancel', () => { x0 = null; });
  addEventListener('resize', size); size();
  return { build, swap, show, turn, size, get at() { return at; }, get cur() { return list[at]; }, get side() { return side; }, get single() { return single; }, get turning() { return box.classList.contains('turning'); }, get list() { return list; }, page: id => list.findIndex(s => s.id === id) * 2 - 1, seek: s => { wantSide = s; } };
}

/* گرد طلایی: موقع ورق خوردن از لای کتاب بیرون می‌ریزد */
export function makeDust(calm) {
  const cv = $('dust'), x = cv.getContext('2d'); let P = [];
  return { burst(px, py, sx, sy, n = 34) { if (calm) return; if (cv.width !== innerWidth || cv.height !== innerHeight) { cv.width = innerWidth; cv.height = innerHeight; } for (let i = 0; i < n; i++) P.push({ x: px + (Math.random() - .5) * sx, y: py + (Math.random() - .5) * sy, a: (Math.random() - .5) * 90, b: -30 - Math.random() * 90, t: -Math.random() * .5, l: 1.1 + Math.random() * 1.4, r: 1 + Math.random() * 2.6, f: Math.random() * 6 }); },
    frame(dt) { if (!P.length) return; x.clearRect(0, 0, cv.width, cv.height); P = P.filter(p => (p.t += dt) < p.l); x.globalCompositeOperation = 'lighter'; for (const p of P) { if (p.t < 0) continue; const k = p.t / p.l; p.x += (p.a + Math.sin(p.t * 5 + p.f) * 24) * dt; p.y += p.b * dt; p.b += 26 * dt; const o = Math.sin(k * Math.PI) * (.6 + .4 * Math.sin(p.t * 16 + p.f)), g = x.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4); g.addColorStop(0, `rgba(255,236,170,${o})`); g.addColorStop(.3, `rgba(255,196,84,${o * .5})`); g.addColorStop(1, 'rgba(255,170,40,0)'); x.fillStyle = g; x.fillRect(p.x - p.r * 4, p.y - p.r * 4, p.r * 8, p.r * 8); } } };
}
