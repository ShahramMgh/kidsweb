// کتاب اطلس: نقشهٔ گشودگی‌ها را می‌خواند و ترتیب، شمارهٔ صفحه و نمایه را می‌سازد
import one from './plan1.js'; import two from './plan2.js'; import live from '../pages/live.js';
import { PAGE } from '../pages/index.js'; import { BANDS } from '../catalog.js'; import { ATLAS } from '../atlas.js'; import { THEME } from './themes.js'; import { JOURNAL } from './journal.js'; import { D3 } from './d3.js';
const KEY = { '?': 'ask', '=': 'short', '*': 'wow', '>': 'see', '+': 'more' };
{ let p; for (const l of live.split('\n')) { const k = l[0], t = l.slice(2).trim(); if (!t) continue; if (k === '#') p = PAGE[t] = { how: [] }; else if (k === '-') { const i = t.indexOf(': '); p.how.push([t.slice(0, i).replace('!', ''), t.slice(i + 2)]); } else p[KEY[k]] = t; } }
export { PAGE, BANDS };
export const NAMES = Object.fromEntries(BANDS.flatMap(b => [...b.live, ...b.items].map(([id, n]) => [id, n])));
const cut = (s, c) => s.split(c).map(x => x.trim());
export const SPREADS = (one + two).split(/^@ /m).slice(1).map(t => { const [head, ...rest] = t.trim().split('\n'), [id, band, title, layout, col, ids] = cut(head, ' | '), [bg, ink, acc] = col.split(' '), s = { id, band, title, layout, bg, ink, acc, topics: cut(ids, ','), lead: {} };
  for (const l of rest) { const k = l[0], v = l.slice(2).trim(); if ('abc'.includes(k)) s.lead[k] = v; else if (k === '!') s.num = cut(v, ' | '); else if (k === '%') { const [type, name, rows = ''] = cut(v, ' | '); s.fig = { type: type.trim(), name, rows: rows && cut(rows, ' / ').map(r => cut(r, '؛')) }; } }
  s.theme = THEME[id]; return s; });
/* صفحه‌های هر موضوع: صفحهٔ عکس و نام، صفحهٔ آغاز، بعد هر پدیده یک صفحهٔ کامل. اگر تعداد فرد باشد نمودار صفحهٔ خودش را می‌گیرد */
const ROWS = { 'origin-life': ['ladder-', '۴٫۵ میلیارد سال از بالا به پایین', [['زمین شکل گرفت', 0, '۴٫۵۴ میلیارد سال پیش'], ['قدیمی‌ترین استروماتولیت‌ها', 1.04, 'حدود ۳٫۵ میلیارد'], ['اکسیژن در هوا زیاد شد', 2.14, 'حدود ۲٫۴ میلیارد'], ['سلول‌های هسته‌دار', 2.84, 'حدود ۱٫۷ میلیارد'], ['نخستین جانوران', 3.94, 'حدود ۶۰۰ میلیون'], ['امروز', 4.54, 'گونهٔ ما فقط ۳۰۰ هزار سال دارد']]], currents: ['map', 'آب گرم و آب سرد کجا می‌روند؟'], pollination: ['guests', 'هر مهمان چه گلی می‌پسندد؟'] };
for (const s of SPREADS) {
  if (s.layout === 'own') { const A = ATLAS[s.id], [type, name, rows] = ROWS[s.id]; s.lead = A.lead; s.num = [A.num || '', A.num ? A.fact[1] : `<b>${A.fact[0]}</b> ${A.fact[1]}`]; s.fig = { type, name, rows }; s.see = A.try; const l = [...A.cards, A.wide].filter(Boolean); s.pages = [{ t: 'photo' }, { t: 'intro' }, { t: 'fig' }, { t: 'stories', l: l.slice(0, 1), n: 1 }, { t: 'stories', l: l.slice(1, 3), n: 2 }, { t: 'stories', l: l.slice(3, 5), n: 4 }, { t: 'journal', j: s.id }, { t: 'journal', j: s.id + '-2' }]; continue; }
  s.see = PAGE[s.topics[0]].see;
  /* سبک مجله: هر پدیده دو صفحه، و در پایان موضوع یک گشودگی نمودار سه‌بعدی */
  if (D3[s.id]) { s.pages = [{ t: 'photo' }, { t: 'intro' }, ...s.topics.flatMap(id => [{ t: 'topic', id, j: 1 }, { t: 'journal', j: id }]), { t: 'd3', k: 0 }, { t: 'd3', k: 1 }]; continue; }
  const odd = s.topics.length % 2; s.pages = [{ t: 'photo' }, { t: odd ? 'intro' : 'introfig' }, ...odd ? [{ t: 'fig' }] : [], ...s.topics.map((id, i) => ({ t: 'topic', id }))];
}
/* ترتیب کتاب: برش زمین، فهرست، هفت فصل، نمایه و منبع عکس‌ها. هر گشودگی دو صفحه است */
export const BOOK = [{ kind: 'slice' }, { kind: 'contents' }, ...BANDS.flatMap(b => [{ kind: 'open', band: b }, ...SPREADS.filter(s => s.band === b.id).flatMap(s => Array.from({ length: s.pages.length / 2 }, (_, i) => ({ kind: 'spread', s, i, band: b, two: s.pages.slice(i * 2, i * 2 + 2) })))]), { kind: 'index' }, { kind: 'credits', part: 0 }, { kind: 'credits', part: 1 }];
export const PLACE = {};
BOOK.forEach((x, i) => { x.page = i * 2 + 2; if (x.s && !x.i) x.s.page = x.page; x.two?.forEach((p, k) => { if (p.id) PLACE[p.id] = x.page + k; else if (p.t === 'photo' && x.s.layout === 'own') PLACE[x.s.id] = x.page; }); });
