// تصویرهای کوچک گرد برای هر پدیده. هر تصویر از چند تکهٔ ساده ساخته می‌شود: «نام:ورودی‌ها»
const P = (d, f, o = '') => `<path d="${d}" fill="${f}" ${o}/>`;
const L = (d, c, w = 2, o = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o}/>`;
const O = (x, y, r, f, ry) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${ry ?? r}" fill="${f}"/>`;
const at = (x, y, s, body, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${body}</g>`;
const M = {
  bg: c => `<rect width="64" height="64" fill="${c}"/>`,
  ground: (y, c) => P(`M0 ${y}Q16 ${y - 3} 32 ${y}T64 ${y}V64H0Z`, c),
  flat: (y, c, y2 = 64) => `<rect y="${y}" width="64" height="${y2 - y}" fill="${c}"/>`,
  sun: (x, y, r, c = '#ffc928') => Array.from({ length: 10 }, (_, i) => { const a = i * .628; return L(`M${x + Math.cos(a) * r * 1.3} ${y + Math.sin(a) * r * 1.3}L${x + Math.cos(a) * r * 1.6} ${y + Math.sin(a) * r * 1.6}`, c, r * .22); }).join('') + O(x, y, r, c),
  ball: (x, y, r, c, ry) => O(x, y, r, c, ry),
  moon: (x, y, r, c = '#f7f1dd') => P(`M${x} ${y - r}A${r} ${r} 0 1 0 ${x + r} ${y + r * .2}A${r * .8} ${r * .8} 0 0 1 ${x} ${y - r}Z`, c),
  stars: n => Array.from({ length: n }, (_, i) => O(5 + (i * 23.7) % 56, 4 + (i * 17.3) % 40, i % 3 ? .7 : 1.2, '#fff')).join(''),
  cloud: (x, y, s = 1, c = '#fff') => at(x, y, s, O(0, 0, 8, c) + O(9, 2, 6, c) + O(-9, 2, 6, c) + `<rect x="-14" y="1" width="28" height="7" rx="3.5" fill="${c}"/>`),
  drop: (x, y, s = 1, c = '#2f9fe0') => at(x, y, s, P('M0-8C4-2 6 1 6 4A6 6 0 0 1-6 4C-6 1-4-2 0-8Z', c)),
  rain: (x, y, n = 5, c = '#2f86d0') => Array.from({ length: n }, (_, i) => L(`M${x + i * 6} ${y + (i % 2) * 5}l-2 6`, c, 2)).join(''),
  flake: (x, y, s = 1, c = '#fff') => at(x, y, s, [0, 60, 120].map(a => `<g transform="rotate(${a})">${L('M0-8V8M-3-6L0-3L3-6M-3 6L0 3L3 6', c, 1.6)}</g>`).join('')),
  bolt: (x, y, s = 1, c = '#ffe14a') => at(x, y, s, P('M2-12L-7 2H-1L-3 13L7-3H1Z', c)),
  mt: (x, y, s = 1, c = '#8c7a78', cap = '') => at(x, y, s, P('M-18 14L0-14L18 14Z', c) + (cap ? P('M0-14L-6.500-4L-3-6L0-3L3-6L6.500-4Z', cap) : '')),
  wave: (y, c, a = 4) => P(`M0 ${y}q8-${a * 2} 16 0t16 0t16 0t16 0V64H0Z`, c),
  curl: (x, y, s = 1, c = '#2f9fe0') => at(x, y, s, P('M-20 16C-14-14 6-20 14-8C17-2 12 4 7 1C10-3 4-6 1-1C-3 7 6 14 20 16Z', c)),
  tree: (x, y, s = 1, c = '#3f9b57') => at(x, y, s, `<rect x="-1.500" y="2" width="3" height="8" fill="#7a4a2c"/>` + O(0, -3, 7, c)),
  pine: (x, y, s = 1, c = '#2f8a50') => at(x, y, s, `<rect x="-1.500" y="5" width="3" height="6" fill="#7a4a2c"/>` + P('M0-12L7 0H-7ZM0-6L8 7H-8Z', c)),
  leaf: (x, y, s = 1, c = '#4fa84a', r = 0) => at(x, y, s, P('M0-10C9-5 8 6 0 10C-8 6-9-5 0-10Z', c) + L('M0-6V12M0 0l4-3M0 0l-4-3M0 5l4-3M0 5l-4-3', '#ffffff88', 1), r),
  flame: (x, y, s = 1) => at(x, y, s, P('M0-13C3-6 9-3 8 4C7 10-7 10-8 4C-9-1-4-4 0-13Z', '#ff6a1f') + P('M0-3C2 1 4 3 3 6C2 9-2 9-3 6C-4 3-1 1 0-3Z', '#ffd23e')),
  arrow: (x, y, r = 0, c = '#fff', s = 1) => at(x, y, s, L('M-9 0H8M3-5L8 0L3 5', c, 3), r),
  spiral: (x, y, s = 1, c = '#fff', w = 3) => at(x, y, s, L('M0 0C3-3 7 1 4 5C0 10-9 7-9-1C-9-10 5-14 12-6C18 1 15 13 6 17', c, w)),
  rock: (x, y, s = 1, c = '#8a6f66') => at(x, y, s, P('M-9 5L-6-4L1-7L8-3L9 5L3 8H-5Z', c) + P('M-6-4L1-7L0 0Z', '#ffffff33')),
  gem: (x, y, s = 1, c = '#a77be0', r = 0) => at(x, y, s, P('M0-13L5-7V8L0 12L-5 8V-7Z', c) + P('M0-13L5-7L0-3L-5-7Z', '#ffffff77') + P('M0-3L5-7V8L0 12Z', '#00000022'), r),
  fish: (x, y, s = 1, c = '#f58a2a') => at(x, y, s, P('M-9 0C-4-7 5-7 9 0C5 7-4 7-9 0Z', c) + P('M-7 0L-14-5V5Z', c) + O(5, -1.5, 1.2, '#20130c')),
  bird: (x, y, s = 1, c = '#2f3b6b') => at(x, y, s, L('M-9-3Q-4-6 0 0Q4-6 9-3', c, 2.4)),
  rings: (x, y, r, ...c) => c.map((k, i) => O(x, y, r * (1 - i / c.length), k)).join(''),
  bow: (x, y, r) => ['#e5484d', '#f58a2a', '#ffd23e', '#4fb04c', '#2f86d0', '#7b4fc9'].map((c, i) => L(`M${x - r + i * 3} ${y}A${r - i * 3} ${r - i * 3} 0 0 1 ${x + r - i * 3} ${y}`, c, 3.2, 'style="stroke-linecap:butt"')).join(''),
  layers: (y, ...c) => c.map((k, i) => P(`M0 ${y + i * (64 - y) / c.length}q16-5 32 0t32 0V64H0Z`, k)).join(''),
  globe: (x, y, r) => O(x, y, r, '#2389c6') + P(`M${x - r * .7} ${y - r * .5}q${r * .5}-${r * .4} ${r * .8} 0q0 ${r * .5}-${r * .4} ${r * .5}t-${r * .5}-${r * .1}Z`, '#6fb64b') + P(`M${x + r * .1} ${y + r * .2}q${r * .5}-${r * .2} ${r * .6} ${r * .1}q-${r * .2} ${r * .5}-${r * .5} ${r * .4}Z`, '#6fb64b'),
  flower: (x, y, s = 1, c = '#ff7fa6') => at(x, y, s, L('M0 4V20', '#4fa84a', 2.5) + [0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-6" rx="3.600" ry="5" fill="${c}" transform="rotate(${a})"/>`).join('') + O(0, 0, 3, '#ffd23e')),
  bee: (x, y, s = 1) => at(x, y, s, O(-2, -5, 4, '#ffffffcc', 3) + O(3, -5, 4, '#ffffffcc', 3) + O(0, 0, 7, '#ffc928', 4.5) + L('M-2-4V4M2-4V4', '#20130c', 2)),
  butterfly: (x, y, s = 1, c = '#f58a2a') => at(x, y, s, P('M0 0C-4-12-15-11-13-3C-12 2-5 2 0 0C-7 2-11 8-7 11C-3 13 0 6 0 0C0 6 3 13 7 11C11 8 7 2 0 0C5 2 12 2 13-3C15-11 4-12 0 0Z', c) + L('M0-4V8', '#20130c', 2)),
  shroom: (x, y, s = 1, c = '#e5484d') => at(x, y, s, `<rect x="-3" y="0" width="6" height="11" rx="2.500" fill="#fff3dc"/>` + P('M-11 1C-11-13 11-13 11 1Z', c) + O(-4, -4, 1.8, '#fff') + O(3, -6, 1.6, '#fff') + O(6, -1, 1.4, '#fff')),
  shell: (x, y, s = 1, c = '#c8854a') => at(x, y, s, O(0, 0, 14, c) + L('M0 0C3-3 6 1 3 4C0 7-6 5-6-1C-6-8 4-10 9-4C13 1 11 9 4 12', '#fff3dc', 2.2)),
  bone: (x, y, s = 1, r = 0, c = '#fff3dc') => at(x, y, s, L('M-9 0H9', c, 4) + O(-10, -2.500, 3, c) + O(-10, 2.500, 3, c) + O(10, -2.500, 3, c) + O(10, 2.500, 3, c), r),
  paw: (x, y, s = 1, c = '#6b4a35', r = 0) => at(x, y, s, P('M0 6L-9-8L-4-4L0-12L4-4L9-8Z', c), r),
  coral: (x, y, s = 1, c = '#ff6f7d') => at(x, y, s, L('M0 14V0M0 6L-8-2V-9M0 2L7-5V-11M0 0L-1-10M-8-2L-12-5M7-5L12-7', c, 4)),
  mammoth: (x, y, s = 1, c = '#8a5a3c') => at(x, y, s, P('M-14 12V-2C-14-10-4-10 0-7C2-13 12-12 12-4C13 3 13 9 10 12L8 11C10 7 9 4 7 3L6 12H1V6H-7V12Z', c) + L('M8 2Q15 5 15-2', '#fff3dc', 2.2) + O(7, -5, 1.1, '#20130c')),
  person: (x, y, s = 1, c = '#5b3a29') => at(x, y, s, O(0, -9, 3.5, c) + P('M-4-4H4L3 5V13H.5V6H-.5V13H-3V5Z', c)),
  line: (c, w, ...d) => L(d.join(','), c, w),
  p: (c, ...d) => P(d.join(','), c),
};
export function art(spec) {
  return `<svg viewBox="0 0 64 64" aria-hidden="true">${spec.split(' ; ').map(t => { const i = t.indexOf(':'), k = i < 0 ? t : t.slice(0, i), a = i < 0 ? [] : t.slice(i + 1).split(',').map(v => v !== '' && !isNaN(v) ? +v : v); if (!M[k]) { console.warn('art?', k, spec); return ''; } return `<g>${M[k](...a)}</g>`; }).join('')}</svg>`;
}
