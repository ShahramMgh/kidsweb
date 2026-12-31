// پیوندها: خوشهٔ حباب‌ها در هر لایه، و نقشهٔ بزرگی که همهٔ پدیده‌ها را به هم وصل می‌کند
import { BANDS } from './catalog.js';
import { LINKS, kin } from './links.js';

const hash = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h / 4294967296; };
const mix = (a, b, t) => a + (b - a) * t;

/* دایره‌ها را کنار هم می‌چیند تا روی هم نیفتند */
function pack(N, W, H, rounds, pad) {
  for (let k = 0; k < rounds; k++) {
    for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) { const a = N[i], b = N[j], dx = b.x - a.x || .01, dy = b.y - a.y || .01, d = Math.hypot(dx, dy), m = a.r + b.r + pad; if (d < m) { const q = (m - d) / d * .5; a.x -= dx * q; a.y -= dy * q; b.x += dx * q; b.y += dy * q; } }
    for (const n of N) { n.x = Math.max(n.r + 2, Math.min(W - n.r - 2, n.x)); n.y = Math.max(n.r + 2, Math.min(H - n.r - 2, n.y)); }
  }
}
export function bubbles(box, calm) {
  const el = [...box.querySelectorAll('.bub')], svg = box.querySelector('svg'), ids = el.map(e => e.dataset.id), pairs = LINKS.filter(l => ids.includes(l[0]) && ids.includes(l[1])); let N = [], last = 0;
  const lay = () => {
    const W = box.clientWidth; if (!W || W === last) return; last = W; const small = W < 620, s = small ? .60 : Math.min(1.12, W / 1250);
    N = ids.map((id, i) => ({ r: (76 + 40 * hash(id) + Math.min(5, kin(id).length) * 5) * s, id, i })); const area = N.reduce((a, n) => a + Math.PI * (n.r + 9) ** 2, 0), H = Math.max(small ? 380 : 440, area / .74 / W), cols = Math.max(2, Math.round(Math.sqrt(N.length * W / H)));
    N.forEach((n, i) => { const row = Math.floor(i / cols); n.x = W - ((i % cols) + .5 + (row % 2 ? .3 : -.1)) * W / cols; n.y = (row + .5) * H / Math.ceil(N.length / cols); }); pack(N, W, H, 260, small ? 8 : 16);
    box.style.height = H + 'px'; N.forEach((n, i) => { el[i].style.cssText = `left:${(n.x - n.r).toFixed(1)}px;top:${(n.y - n.r).toFixed(1)}px;width:${(n.r * 2).toFixed(1)}px;--f:${(7 + hash(n.id + 'f') * 6).toFixed(1)}s;--w:${(-hash(n.id + 'w') * 9).toFixed(1)}s;--fs:${Math.max(13.5, n.r * .185).toFixed(1)}px`; });
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.innerHTML = pairs.map(([a, b]) => { const p = N[ids.indexOf(a)], q = N[ids.indexOf(b)]; return `<line x1="${p.x | 0}" y1="${p.y | 0}" x2="${q.x | 0}" y2="${q.y | 0}" data-a="${a}" data-b="${b}"/>`; }).join('');
  };
  new ResizeObserver(lay).observe(box); lay();
  const hot = id => { box.classList.toggle('hot', !!id); const near = id ? kin(id).map(k => k[0]) : []; el.forEach(e => e.classList.toggle('on', e.dataset.id === id || near.includes(e.dataset.id))); svg.querySelectorAll('line').forEach(l => l.classList.toggle('on', l.dataset.a === id || l.dataset.b === id)); };
  box.addEventListener('pointerover', e => { const b = e.target.closest('.bub'); if (e.pointerType === 'mouse') hot(b?.dataset.id); }); box.addEventListener('pointerleave', () => hot()); box.addEventListener('focusin', e => hot(e.target.closest('.bub')?.dataset.id)); box.addEventListener('focusout', () => hot());
}

const TINT = { space: ['#141638', '#2a2463'], sky: ['#2f6fb4', '#7fb8dd'], life: ['#1d5a48', '#3d8a62'], land: ['#7a4a6a', '#c77a5c'], sea: ['#0f4f78', '#1b7f97'], time: ['#7a4038', '#a8684a'], deep: ['#3a1a34', '#a03a1c'] };
export function makeMap(cv, info, { calm, bell }) {
  const x = cv.getContext('2d'), RW = 2100, RH = 560, N = [], by = {}; let W = 1, H = 1, dpr = 1, s = .5, ox = 0, oy = 0, to = null, sel = null, hov = null, raf = 0, T = 0, on = false, fit = .3;
  BANDS.forEach((b, k) => [...b.live.map(l => [...l, 1]), ...b.items.map(l => [...l, 0])].forEach(([id, name, text, live], i, L) => { const n = { id, name, text, live, k, band: b, r: live ? 70 : 42 + Math.min(6, kin(id).length) * 2.5, x: RW * (.06 + .88 * ((i * .618 + hash(id) * .3) % 1)), y: RH * (k + .2 + .6 * hash(id + 'y')), hx: 0, a: 1 }; N.push(n); by[id] = n; }));
  const E = LINKS.map(([a, b, t]) => ({ a: by[a], b: by[b], t })); let ready = false;
  const settle = () => { for (let k = 0; k < 220; k++) { const q = 1 - k / 220; for (const e of E) { const dx = e.b.x - e.a.x, dy = e.b.y - e.a.y, d = Math.hypot(dx, dy) || 1, f = (d - 240) / d * .02 * q; e.a.x += dx * f; e.b.x -= dx * f; if (e.a.k === e.b.k) { e.a.y += dy * f; e.b.y -= dy * f; } } for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) { const a = N[i], b = N[j]; if (Math.abs(a.k - b.k) > 1) continue; const dx = b.x - a.x || .1, dy = b.y - a.y || .1, d = Math.hypot(dx, dy), m = a.r + b.r + 44; if (d < m) { const f = (m - d) / d * .5; a.x -= dx * f; a.y -= dy * f; b.x += dx * f; b.y += dy * f; } } for (const n of N) { n.x = Math.max(n.r + 20, Math.min(RW - n.r - 20, n.x)); n.y = Math.max(RH * n.k + n.r + 34, Math.min(RH * (n.k + 1) - n.r - 44, n.y)); } } ready = true; };
  const load = n => { if (n.img !== undefined) return; n.img = null; const im = new Image(); im.decoding = 'async'; im.onload = () => { const c = document.createElement('canvas'), z = n.live ? 260 : 190; c.width = c.height = z; const g = c.getContext('2d'), m = Math.min(im.width, im.height); g.beginPath(); g.arc(z / 2, z / 2, z / 2, 0, 7); g.clip(); g.drawImage(im, (im.width - m) / 2, (im.height - m) / 2, m, m, 0, 0, z, z); n.img = c; ask(); }; im.src = n.live ? `thumbs/${n.id}.webp` : `cards/${n.id}.webp`; };
  const ask = () => { if (on && !raf) raf = requestAnimationFrame(draw); };
  const side = () => W > 820 && sel ? 400 : 0; // جای برگهٔ توضیح
  const clampView = () => { const pw = W - side(); s = Math.max(fit * .9, Math.min(2.2, s)); const lim = (o, size, view) => size * s < view ? (view - size * s) / 2 : Math.min(140, Math.max(view - size * s - 160, o)); ox = lim(ox, RW, pw); oy = lim(oy, RH * BANDS.length, H); };
  const go = (n, z) => { const zz = z ?? Math.max(s, W > 820 ? .85 : .55), pw = W - side(), ph = W > 820 ? H : H * .5; to = { s: zz, ox: pw / 2 - n.x * zz, oy: ph / 2 - n.y * zz + (W > 820 ? 0 : 50) }; if (calm) { s = to.s; ox = to.ox; oy = to.oy; to = null; } ask(); };
  function draw(now) {
    raf = 0; if (!on) return; const dt = Math.min(.05, (now - T) / 1000 || .016); T = now; let busy = false;
    if (to) { const k = 1 - Math.exp(-dt * 5); s = mix(s, to.s, k); ox = mix(ox, to.ox, k); oy = mix(oy, to.oy, k); if (Math.abs(ox - to.ox) + Math.abs(oy - to.oy) < .6 && Math.abs(s - to.s) < .001) to = null; else busy = true; } 
    x.setTransform(dpr, 0, 0, dpr, 0, 0); BANDS.forEach((b, k) => { const y0 = oy + RH * k * s, y1 = y0 + RH * s, top = k ? y0 - 1 : 0, bot = k === BANDS.length - 1 ? Math.max(H, y1) : y1; if (bot < -40 || top > H + 40) return; const g = x.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, TINT[b.id][0]); g.addColorStop(1, TINT[b.id][1]); x.fillStyle = g; x.beginPath(); x.moveTo(0, bot + 1); x.lineTo(0, top); if (k) for (let i = 0; i < W + 14; i += 14) { const u = (i - ox) / s / 100; x.lineTo(i, y0 + (Math.sin(u * 1.3 + k * 2) * 13 + Math.sin(u * .53 + k) * 20) * s); } else x.lineTo(W, top); x.lineTo(W + 14, bot + 40); x.lineTo(0, bot + 40); x.fill(); });
    const f = sel || hov, near = f ? new Set(kin(f.id).map(q => q[0])) : null, X = n => ox + n.x * s, Y = n => oy + n.y * s; x.lineCap = 'round';
    for (const e of E) { const lit = f && (e.a === f || e.b === f), ax = X(e.a), ay = Y(e.a), bx = X(e.b), by_ = Y(e.b); if (Math.max(ax, bx) < 0 || Math.min(ax, bx) > W || Math.max(ay, by_) < 0 || Math.min(ay, by_) > H) continue; x.strokeStyle = lit ? '#ffe0a3' : f ? 'rgba(255,255,255,.07)' : 'rgba(255,255,255,.26)'; x.lineWidth = lit ? 3 : 1.4; const mx = (ax + bx) / 2 + (by_ - ay) * .14, my = (ay + by_) / 2 - (bx - ax) * .14; x.beginPath(); x.moveTo(ax, ay); x.quadraticCurveTo(mx, my, bx, by_); x.stroke(); if (lit && !calm) { const u = now / 2600 % 1, v = e.a === f ? u : 1 - u, w = 1 - v; x.fillStyle = '#fff'; x.beginPath(); x.arc(w * w * ax + 2 * w * v * mx + v * v * bx, w * w * ay + 2 * w * v * my + v * v * by_, 4, 0, 7); x.fill(); busy = true; } }
    x.direction = 'rtl';
    if (s > .3) { x.textAlign = 'right'; x.textBaseline = 'alphabetic'; BANDS.forEach((b, k) => { const y = oy + RH * k * s; if (y > H || y + RH * s < 200) return; const fs = Math.max(17, 40 * s); x.font = `600 ${fs}px "Playpen Sans Arabic",Vazirmatn,sans-serif`; x.fillStyle = f ? 'rgba(255,255,255,.3)' : 'rgba(255,255,255,.85)'; x.fillText(b.name, W - side() - 26, Math.max(W > 820 ? 150 : 170, Math.min(y + RH * s - 18, y + 62 * s + 14))); }); }
    x.textAlign = 'center'; x.textBaseline = 'top';
    for (const n of N) { const px = X(n), py = Y(n), r = n.r * s * (n === f ? 1.12 : 1); if (px < -r || px > W + r || py < -r - 30 || py > H + r) continue; load(n); const goal = !f || n === f || near.has(n.id) ? 1 : .22; if (Math.abs(goal - n.a) > .01) { n.a = calm ? goal : mix(n.a, goal, 1 - Math.exp(-dt * 9)); busy = true; } x.globalAlpha = n.a; x.fillStyle = 'rgba(255,255,255,.16)'; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); if (n.img) x.drawImage(n.img, px - r, py - r, r * 2, r * 2); x.lineWidth = n === f ? 4 : n.live ? 3 : 1.5; x.strokeStyle = n === f ? '#ffe0a3' : n.live ? '#fff' : 'rgba(255,255,255,.55)'; x.beginPath(); x.arc(px, py, r, 0, 7); x.stroke();
      if (s > .42 || n.live || (f && goal === 1)) { const fs = Math.max(12, Math.min(19, (n.live ? 25 : 21) * s)); x.font = `700 ${fs}px Vazirmatn,Tahoma,sans-serif`; x.lineJoin = 'round'; x.lineWidth = 4; x.strokeStyle = 'rgba(10,10,30,.55)'; x.strokeText(n.name, px, py + r + 5); x.fillStyle = '#fff'; x.fillText(n.name, px, py + r + 5); } x.globalAlpha = 1; }
    if (busy) ask();
  }
  function show(n, fly = true) {
    sel = n; info.hidden = !n; if (!n) { ask(); return; } bell(2 + n.k); info.className = n.band.id; info.innerHTML = `<button class="round" type="button" aria-label="بستن"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6L18 18M18 6L6 18"/></svg></button><img src="${n.live ? 'thumbs' : 'cards'}/${n.id}.webp" alt="" width="640" height="440"><h2></h2><p></p><a class="btn" href="#${n.id}">${n.live ? 'وارد سفر شو' : 'کامل ببین'}</a><ul class="kins">${kin(n.id).map(([k]) => `<li><button type="button" data-go="${k}"><img src="${by[k].live ? 'thumbs' : 'cards'}/${k}.webp" alt="" width="72" height="72"><span><b></b></span></button></li>`).join('')}</ul>`;
    info.querySelector('h2').textContent = n.name; info.querySelector('p').textContent = n.text; info.querySelectorAll('.kins span').forEach((e, i) => { const [k, t] = kin(n.id)[i]; e.firstChild.textContent = by[k].name; e.append(t); }); info.scrollTop = 0; if (fly) go(n);
  }
  info.onclick = e => { if (e.target.closest('.round')) show(null); const g = e.target.closest('[data-go]'); if (g) show(by[g.dataset.go]); };
  const hit = (px, py) => { let best = null, d = 1e9; for (const n of N) { const q = Math.hypot(ox + n.x * s - px, oy + n.y * s - py) - n.r * s; if (q < 10 && q < d) { d = q; best = n; } } return best; };
  const zoom = (k, px = (W - side()) / 2, py = H / 2) => { const z = Math.max(fit * .9, Math.min(2.2, s * k)), q = z / s; ox = px - (px - ox) * q; oy = py - (py - oy) * q; s = z; to = null; clampView(); ask(); };
  const pts = new Map(); let moved = 0, pinch = 0;
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); moved = pts.size > 1 ? 99 : 0; pinch = 0; to = null; });
  cv.addEventListener('pointermove', e => { const p = pts.get(e.pointerId); if (!p) { const n = hit(e.clientX, e.clientY); cv.style.cursor = n ? 'pointer' : 'grab'; if (n !== hov) { hov = n; ask(); } return; } const dx = e.clientX - p[0], dy = e.clientY - p[1]; pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 1) { ox += dx; oy += dy; moved += Math.abs(dx) + Math.abs(dy); clampView(); ask(); } else { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) zoom(d / pinch, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); pinch = d; } });
  for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, e => { if (pts.size === 1 && moved < 8 && t === 'pointerup') { const n = hit(e.clientX, e.clientY); show(n && n !== sel ? n : null); } pts.delete(e.pointerId); pinch = 0; });
  cv.addEventListener('wheel', e => { e.preventDefault(); if (e.ctrlKey || e.metaKey) zoom(Math.exp(-e.deltaY * .01), e.clientX, e.clientY); else if (Math.abs(e.deltaY) >= 100 && !e.deltaX && !e.shiftKey && Number.isInteger(e.deltaY)) zoom(Math.exp(-e.deltaY * .0018), e.clientX, e.clientY); else { ox -= e.deltaX; oy -= e.deltaY; to = null; clampView(); ask(); } }, { passive: false });
  const size = () => { dpr = Math.min(2, devicePixelRatio); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; fit = Math.min(W / RW, .62); clampView(); ask(); }; addEventListener('resize', () => { if (on) size(); });
  return { zoom, show: id => show(by[id] || null), get sel() { return sel?.id; }, nodes: N,
    open(id) { const first = !ready; if (first) settle(); on = true; size(); if (first) { s = W > 820 ? fit : .46; ox = W > 820 ? 0 : (W - RW * s) / 2; oy = W > 820 ? 60 : 130; clampView(); document.fonts?.ready.then(ask); } if (id) show(by[id]); ask(); }, close() { on = false; if (raf) cancelAnimationFrame(raf); raf = 0; } };
}
