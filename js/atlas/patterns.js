// نقش‌های سادهٔ پس‌زمینه. هر نقش با بذر ثابت روی یک صفحهٔ ۲۱۰ در ۲۹۷ کشیده می‌شود و وسط صفحه، پشت نوشته، کم‌رنگ‌تر است
const rnd = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const W = 210, H = 297, f = n => +n.toFixed(1), A = (x, y) => { const d = Math.min(x, W - x, y * .9, (H - y) * .8); return (d < 4 ? .3 : d < 22 ? .24 : d < 40 ? .1 : .05); };
const o = (x, y) => `opacity="${A(x, y)}"`;
/* موتیف‌ها را با فاصلهٔ مناسب پخش می‌کند */
const scatter = (r, gap, draw) => { const p = []; for (let i = 0, t = 0; t < 1400 && i < 90; t++) { const x = r() * (W + 10) - 5, y = r() * (H + 10) - 5; if (p.every(([a, b]) => Math.hypot(a - x, b - y) > gap)) { p.push([x, y]); i++; } } return p.map(([x, y]) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(r() * 360)}) scale(${f(.7 + r() * .7)})" ${o(x, y)}>${draw(r)}</g>`).join(''); };
const flat = (r, gap, draw) => scatter(r, gap, draw).replace(/ rotate\([^)]*\)/g, '');
/* خط‌های افقی؛ نزدیک بالا و پایین پررنگ‌تر */
const lines = (n, fn) => Array.from({ length: n }, (_, i) => { const y0 = (i + .5) * H / n, a = y0 > 268 ? .28 : y0 > 252 ? .12 : y0 < 22 ? .16 : .055; let d = ''; for (let x = -4; x <= 214; x += 3) d += `${d ? 'L' : 'M'}${x} ${f(fn(x, y0, i))}`; return `<path d="${d}" opacity="${a}"/>`; }).join('');
const circ = (cx, cy, n, step, wob = 0, r) => Array.from({ length: n }, (_, i) => { const R = (i + 1) * step * (1 + (wob ? r() * .05 : 0)); if (!wob) return `<circle cx="${cx}" cy="${cy}" r="${f(R)}" opacity="${Math.max(.06, .3 - i * .028).toFixed(2)}"/>`; let d = ''; for (let a = 0; a <= 360; a += 6) { const t = a * Math.PI / 180, q = R * (1 + wob * (Math.sin(t * 3 + 1) + .6 * Math.sin(t * 5 + 2))); d += `${d ? 'L' : 'M'}${f(cx + q * Math.cos(t))} ${f(cy + q * Math.sin(t))}`; } return `<path d="${d}Z" opacity="${Math.max(.06, .3 - i * .018).toFixed(2)}"/>`; }).join('');
const poly = (n, R, rot = 0) => Array.from({ length: n }, (_, i) => `${i ? 'L' : 'M'}${f(R * Math.cos(rot + i * 2 * Math.PI / n))} ${f(R * Math.sin(rot + i * 2 * Math.PI / n))}`).join('') + 'Z';
const LEAF = '<path d="M0 13C-8 6-7-6 0-13 7-6 8 6 0 13ZM0 18V-9M0 7L-4 3M0 7L4 3M0 1L-4-3M0 1L4-3"/>';
const P = {
  stars: (r, s) => scatter(r, 13, q => q() < .25 ? '<path class="f" d="M0-4L.8-.8 4 0 .8.8 0 4-.8.8-4 0-.8-.8Z"/>' : `<circle class="f" r="${f(.4 + q() * .7)}"/>`),
  orbits: (r, s) => `${circ(s ? 0 : W, H, 9, 17)}${[[2, 200], [4, 250], [6, 305]].map(([i, a]) => { const R = (i + 1) * 17, t = (s ? a + 95 : a) * Math.PI / 180; return `<circle class="f" cx="${f((s ? 0 : W) + R * Math.cos(t))}" cy="${f(H + R * Math.sin(t))}" r="${1.2 + i * .35}" opacity=".16"/>`; }).join('')}${P.stars(r)}`,
  field: (r, s) => [0, 1, 2, 3, 4, 5, 6].map(i => `<path d="M${s ? 0 : W} ${H - 12}C${s ? 30 + i * 22 : W - 30 - i * 22} ${H - 30 - i * 34} ${s ? 60 + i * 34 : W - 60 - i * 34} ${H - 20 - i * 16} ${s ? 40 + i * 30 : W - 40 - i * 30} ${H + 4}" opacity="${f(.3 - i * .03) || .1}"/>`).join('') + P.stars(r),
  waves: () => lines(34, (x, y, i) => y + (1.2 + y / 160) * Math.sin(x / 9 + i * 1.3)),
  drops: r => flat(r, 24, () => '<path d="M0-7C4-1 5 1 5 4A5 5 0 0 1-5 4C-5 1-4-1 0-7Z"/>'),
  clouds: r => flat(r, 40, () => '<path d="M-14 6A6 6 0 0 1-12-5 9 9 0 0 1 4-8 7 7 0 0 1 14-2 5 5 0 0 1 13 6Z"/>'),
  flakes: r => scatter(r, 27, () => `<path d="${[0, 60, 120, 180, 240, 300].map(a => { const t = a * Math.PI / 180, p = (R, d = 0) => `${f(R * Math.cos(t + d))} ${f(R * Math.sin(t + d))}`; return `M0 0L${p(8)}M${p(4.5)}L${p(7, .42)}M${p(4.5)}L${p(7, -.42)}`; }).join('')}"/>`),
  bolts: r => flat(r, 38, () => '<path d="M3-13L-5 2H1L-3 13 7-3H1Z"/>'),
  wind: () => lines(15, (x, y, i) => y + 4 * Math.sin(x / 32 + i * .7) + 2.5 * Math.sin(x / 13 + i)),
  spiral: (r, s) => { let d = '', e = ''; for (let a = 0; a < 2200; a += 9) { const t = a * Math.PI / 180, R = 3 + a * .052; d += `${d ? 'L' : 'M'}${f((s ? 20 : 190) + R * Math.cos(t))} ${f(262 + R * .8 * Math.sin(t))}`; } return `<path d="${d}" opacity=".17"/>`; },
  dunes: () => lines(20, (x, y, i) => y + (5 + y / 50) * Math.sin(x / 46 + i * .42) - 3 * Math.abs(Math.sin(x / 52 + i * .3))),
  arcs: (r, s) => ['#d6486a', '#ee8a3c', '#e8c33a', '#5bab62', '#4a92cf', '#7a62b8'].map((c, i) => `<circle cx="${s ? 0 : W}" cy="${H + 6}" r="${96 - i * 7}" style="stroke:${c};stroke-width:5" opacity=".1"/>`).join(''),
  puffs: r => scatter(r, 34, () => `<path d="M0 14V0${[-64, -42, -20, 0, 20, 42, 64].map(a => { const t = (a - 90) * Math.PI / 180; return `M0 0L${f(9 * Math.cos(t))} ${f(9 * Math.sin(t))}`; }).join('')}"/><path class="f" d="M0 19C-1.500 17-1 15 0 14 1 15 1.500 17 0 19Z"/>`),
  rings: (r, s) => circ(s ? 12 : 198, 280, 17, 7.4, .025, r),
  flowers: r => scatter(r, 34, () => `${[0, 72, 144, 216, 288].map(a => `<path d="M0-2C-4-6-3-11 0-12 3-11 4-6 0-2Z" transform="rotate(${a})"/>`).join('')}<circle class="f" r="1.600"/>`),
  leaves: r => scatter(r, 33, () => LEAF),
  hex: r => { let g = ''; const R = 13; for (let j = 0; j < 17; j++) for (let i = 0; i < 11; i++) { const x = i * R * 1.732 + (j % 2) * R * .866, y = j * R * 1.5; if (A(x, y) > .1 || r() < .3) g += `<path transform="translate(${f(x)} ${f(y)})" d="${poly(6, R * .94, Math.PI / 6)}" ${o(x, y)}/>`; } return g; },
  seismic: r => lines(9, (x, y, i) => { const c = 60 + (i * 53) % 110, a = Math.exp(-Math.pow((x - c) / 26, 2)) * 11; return y + a * Math.sin(x * 1.9 + i) * (.5 + .5 * Math.sin(x * .7)); }),
  contour: (r, s) => circ(s ? 30 : 180, 300, 15, 11, .07, r) + circ(s ? 205 : 5, 6, 6, 8, .08, r),
  bubbles: r => scatter(r, 20, q => `<circle r="${f(2 + q() * 5)}"/><path d="M-1.500-1.500A2 2 0 0 1 0-2"/>`),
  coral: r => scatter(r, 42, () => '<path d="M0 15V4M0 6C-7 4-8-2-8-9M0 4C7 2 8-3 8-10M0 4V-13M-7.500-3C-11-5-12-7-12-11M7.500-4C11-5 13-8 13-12M0-5C-3-7-4-9-4-13"/>'),
  strata: () => lines(17, (x, y, i) => y + 3 * Math.sin(x / 40 + i * .25) + 1.3 * Math.sin(x / 15 + i)).replace(/<path/g, (m, k) => m),
  plates: r => { const n = 6, m = 8, p = Array.from({ length: m + 1 }, (_, j) => Array.from({ length: n + 1 }, (_, i) => [i * W / n + (r() - .5) * 24, j * H / m + (r() - .5) * 24])); let g = ''; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const [x, y] = p[j][i]; for (const q of [p[j][i + 1], p[j + 1]?.[i]]) if (q && r() < .85) g += `<path d="M${f(x)} ${f(y)}L${f((x + q[0]) / 2 + r() * 5)} ${f((y + q[1]) / 2 + r() * 5)}L${f(q[0])} ${f(q[1])}" ${o((x + q[0]) / 2, (y + q[1]) / 2)}/>`; } return g; },
  prints: r => scatter(r, 37, () => '<path class="f" d="M0 9C-4 8-4 4-3 1L-8-7C-8-9-6-9-5-8L-1.500-2 -1.500-11C-1-14 1-14 1.500-11L1.500-2 5-8C6-9 8-9 8-7L3 1C4 4 4 8 0 9Z" opacity=".7"/>'),
  shells: r => scatter(r, 37, () => { let d = ''; for (let a = 0; a <= 1080; a += 20) { const t = a * Math.PI / 180, R = .8 * Math.exp(a / 430); d += `${d ? 'L' : 'M'}${f(R * Math.cos(t))} ${f(R * Math.sin(t))}`; } return `<path d="${d}"/>`; }),
  heat: () => Array.from({ length: 15 }, (_, i) => { const x0 = i * 15, a = i < 2 || i > 12 ? .26 : .08; let d = ''; for (let y = 300; y > 0; y -= 4) d += `${d ? 'L' : 'M'}${f(x0 + 4 * Math.sin(y / 17 + i))} ${y}`; return `<path d="${d}" opacity="${a}"/>`; }).join(''),
  crystals: r => scatter(r, 33, () => '<path d="M-5 12L-7-4 0-13 7-4 5 12ZM-7-4L-1-1 7-4M-1-1L0 12M0-13L-1-1"/>'),
  drips: r => Array.from({ length: 24 }, (_, i) => { const x = i * 9 + r() * 4, h = 8 + r() * 26, m = x > 40 && x < 170 ? .13 : .24; return `<path d="M${f(x - 4)}-1C${f(x - 1.5)} ${f(h * .5)} ${f(x - .6)} ${f(h * .8)} ${f(x)} ${f(h)}C${f(x + .6)} ${f(h * .8)} ${f(x + 1.5)} ${f(h * .5)} ${f(x + 4)}-1" opacity="${m}"/><path d="M${f(x - 4)} 298C${f(x - 1.5)} ${f(298 - h * .35)} ${f(x)} ${f(298 - h * .6)} ${f(x)} ${f(298 - h * .6)}S${f(x + 1.5)} ${f(298 - h * .35)} ${f(x + 4)} 298" opacity="${m}"/>`; }).join(''),
};
export const pattern = (k, seed, left) => `<svg class="pat" viewBox="0 0 210 297" aria-hidden="true">${(P[k] || P.waves)(rnd(seed * 97 + 13), left)}</svg>`;
