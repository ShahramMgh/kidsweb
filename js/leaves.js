// متن و چیدمان صفحه‌های کتاب: جلد، فهرست، هفت فصل، پایان قصه، کارگاه و دفتر سفر
import { fa } from './kit.js';
import { BANDS, LIVE, TOTAL } from './catalog.js';
import { PROLOGUE, TALES, EPILOGUE } from './story.js';
import { MAKES, thumb } from './workshop.js';
import { LEVELS, KINDS } from './crafts/index.js';
import { memo, store, seen } from './memory.js';
import { advice, album, NAME, pic } from './book.js';

const NTH = ['اول', 'دوم', 'سوم', 'چهارم', 'پنجم', 'ششم', 'هفتم'], SHORT = { sky: 'آسمان', land: 'خشکی', sea: 'دریا', deep: 'زیر زمین' };
export const short = b => SHORT[b.id] || b.name;
const CHECK = '<i class="tick" aria-hidden="true"></i>', half = l => [l.slice(0, Math.ceil(l.length / 2)), l.slice(Math.ceil(l.length / 2))];
/* چیدمان شبکه از روی تعداد: همهٔ عکس‌های یک صفحه هم‌اندازه‌اند و تا پایین صفحه را پر می‌کنند */
const grid = n => n <= 4 ? [2, 2] : n <= 6 ? [2, 3] : n <= 9 ? [3, 3] : [3, 4];
const photos = (list, n, more = '') => { const [c, r] = grid(n); return `<ul class="photos" style="--c:${c};--r:${r}">${list.join('')}${more}</ul>`; };
const photo = ([id, name]) => `<li><a data-id="${id}" href="#${id}"><img src="cards/${id}.webp" alt="" loading="lazy" decoding="async"><b>${name}</b>${CHECK}</a></li>`;
const craft = m => `<li><a data-id="${m.id}" href="#${m.id}"><img src="${thumb(m)}" alt="" loading="lazy" decoding="async"><b>${m.name}</b><span>${fa(m.craft.min)} دقیقه${m.craft.adult ? '، با بزرگ‌تر' : ''}</span>${CHECK}</a></li>`;

const cover = () => ({ id: 'atlas', kind: 'cover', bare: 1, r: '', l: `<h1><span>زیر و روی</span> <span>زمین</span></h1><div class="porthole living" data-live="globe"></div><p>${PROLOGUE}</p><div class="acts"><a class="btn" id="begin" href="#contents">کتاب را باز کن</a><a class="btn soft" id="toList" href="#contents" hidden>فهرست</a></div>` });

const contents = page => ({ id: 'contents', kind: 'contents',
  r: `<h2>فهرست</h2><ol class="toc">${BANDS.map((b, i) => `<li class="${b.id}"><a href="#${b.id}"><img src="thumbs/${b.live[0][0]}.webp" alt=""><span><b>${b.name}</b><small>${b.depth}</small></span><i aria-hidden="true"></i><em><span class="sr">صفحهٔ </span>${fa(page(i))}</em></a></li>`).join('')}</ol>`,
  l: `<div class="resume" id="resume"></div><ul class="extras">
    <li class="workshop"><a href="#workshop"><img src="thumbs/make/${MAKES[MAKES.length - 1].craft.id}.webp" alt=""><span><b>کارگاه کاردستی</b><small>${fa(MAKES.length)} چیز که خودت می‌سازی</small></span></a></li>
    <li class="book"><a href="#book"><img src="thumbs/fossil.webp" alt=""><span><b>دفتر سفر</b><small>تمبر چیزهایی که دیده‌ای</small></span></a></li>
    <li class="sea"><a href="#map"><img src="thumbs/coral-reef.webp" alt=""><span><b>نقشهٔ پیوندها</b><small>هر پدیده به چه چیزی وصل است؟</small></span></a></li></ul>
    <button class="btn soft" data-do="random" type="button">یکی را شانسی نشانم بده</button>` });

const chapter = (b, i) => ({ id: b.id, tone: b.id, kind: 'chapter', name: b.name,
  r: `<p class="nth">فصل ${NTH[i]}</p><h2>${b.name}</h2><p class="depth">${b.depth}</p><i class="spot" data-nam></i><h3>${TALES[b.id][0]}</h3><p class="told">${TALES[b.id][1]}</p><p class="intro">${b.intro}</p>`,
  l: `<div class="living" data-live="${b.id}"></div><div class="feature"><div><h3></h3><p></p></div><a class="btn">وارد شو</a></div><ul class="picks" aria-label="سفرهای سه‌بعدی این فصل">${b.live.map(([id, name]) => `<li><button type="button" data-pick="${id}" aria-label="${name}"><img src="thumbs/${id}.webp" alt="" loading="lazy" decoding="async"></button></li>`).join('')}</ul>` });

const gallery = b => { const [p, q] = half(b.items); return { id: b.id + '-2', tone: b.id, kind: 'gallery', name: b.name,
  r: `<h2>${b.id === 'time' ? 'دل زمان' : b.name}، تکه به تکه</h2>${photos(p.map(photo), p.length)}`, l: photos(q.map(photo), p.length) }; };

const core = () => ({ id: 'core', tone: 'deep', kind: 'chapter core',
  r: `<i class="spot" data-nam></i><h2>${EPILOGUE[0]}</h2><p class="told">${EPILOGUE[1]}</p><p class="intro" id="progress"></p>`,
  l: `<div class="living" data-live="globe"></div><div class="acts"><a class="btn" href="#workshop">حالا خودت بساز</a><a class="btn soft" href="#book">دفتر سفرم را ببینم</a></div><div class="notes"><p id="noVoice" hidden>برای بزرگ‌ترها: دکمهٔ «برایم بخوان» فقط وقتی دیده می‌شود که این دستگاه صدای فارسی داشته باشد. اگر آن را از تنظیمات گفتار دستگاه اضافه کنید، دکمه خودش پیدا می‌شود.</p><p>ماکت‌ها برای دیده شدن ساده و بزرگ‌نمایی شده‌اند و اندازه‌ها واقعی نیستند. نقشهٔ خشکی‌ها از Natural Earth و بافت‌ها، سنگ‌ها و نور طبیعی از Poly Haven است.</p></div>` });

/* کارگاه: صفحهٔ اول سن و دسته را می‌پرسد؛ هر سطح دو صفحهٔ خودش را دارد */
let kind = KINDS[0][0];
export const kindList = (k = kind) => { kind = k; return `<div class="chips" role="group" aria-label="دسته">${KINDS.map(([id, t]) => `<button type="button" data-kind="${id}" aria-pressed="${id === k}">${t}</button>`).join('')}</div><ul class="rows">${MAKES.filter(m => m.craft.kind === k).map(m => `<li style="--lv:${LEVELS[m.craft.lv].color}"><a data-id="${m.id}" href="#${m.id}"><img src="${thumb(m)}" alt="" loading="lazy" decoding="async"><span><b>${m.name}</b><small>${LEVELS[m.craft.lv].name}، ${fa(m.craft.min)} دقیقه</small></span>${CHECK}</a></li>`).join('')}</ul>`; };
const workshop = () => [{ id: 'workshop', tone: 'workshop', kind: 'shop', name: 'کارگاه',
  r: `<i class="spot" data-nam></i><h2>کارگاه نم‌نم</h2><p class="told">چیزهایی را که در سفر دیدی، حالا با دست‌های خودت بساز. هر کار گام‌به‌گام جلوی چشمت ساخته می‌شود.</p><h3>چند سالت است؟</h3><ul class="ages">${LEVELS.map((l, i) => l && `<li style="--lv:${l.color}"><a href="#workshop-${i}" data-age="${i}"><img src="${thumb(MAKES.filter(m => m.craft.lv === i)[1])}" alt=""><span><b>${l.age}</b><small>${l.name}، ${fa(MAKES.filter(m => m.craft.lv === i).length)} کاردستی</small></span></a></li>`).filter(Boolean).join('')}</ul>`,
  l: `<h3>یا بگو با چه چیزی کار کنیم</h3><div class="bykind" id="bykind">${kindList()}</div>` },
...LEVELS.map((l, i) => { if (!l) return; const [p, q] = half(MAKES.filter(m => m.craft.lv === i)); return { id: 'workshop-' + i, tone: i === 5 ? 'plan' : 'workshop', kind: 'gallery crafts', name: 'کارگاه', r: `<h2>${i === 5 ? 'پروژه‌های حرفه‌ای' : l.name}<small>${l.age}</small></h2>${photos(p.map(craft), p.length)}`, l: photos(q.map(craft), p.length) }; }).filter(Boolean)];

/* دفتر سفر: صفحهٔ اول خلاصه است و بعد هر لایه یک صفحهٔ تمبر دارد */
const PAIRS = [[0, 1], [2, 3], [4, 5], [6, 7]];
export function diary() {
  const got = seen.list(), has = new Set(got), a = advice(got), made = store.get().filter(k => k.startsWith('make-')).length;
  const next = a ? `<div class="resume"><img src="${pic(a.id)}" alt=""><p>${a.from ? `«${NAME[a.from]}» را دیدی. ${a.why}.` : 'از اینجا شروع کنیم؟'}</p><a class="btn" href="#${a.id}">برویم سراغ ${NAME[a.id]}</a></div>` : '<p class="told">همهٔ زمین روشن شد! تو حالا راهنمای نم‌نمی.</p>';
  return [{ id: 'book', tone: 'book', kind: 'diary', name: 'دفتر سفر',
    r: `<i class="spot" data-nam></i><h2>دفتر سفر</h2><p class="told">${got.length ? `${fa(got.length)} تمبر از ${fa(TOTAL)} تمبر را پیدا کرده‌ای.` : 'هر پدیده‌ای را که ببینی، تمبرش در همین دفتر می‌چسبد.'}</p>${next}`,
    l: `<h3>تمبرهای هر لایه</h3><ul class="tallyrows">${BANDS.map((b, i) => { const all = [...b.live, ...b.items], n = all.filter(l => has.has(l[0])).length; return `<li class="${b.id}"><a href="#book-${(i >> 1) + 1}" data-side="${i & 1}"><b>${b.name}</b><i style="--n:${(n / all.length).toFixed(3)}"></i><span>${n === all.length ? 'کامل شد' : `${fa(n)} از ${fa(all.length)}`}</span></a></li>`; }).join('')}<li class="workshop"><a href="#book-4" data-side="1"><b>ساخته‌های من</b><i style="--n:${(made / MAKES.length).toFixed(3)}"></i><span>${fa(made)} از ${fa(MAKES.length)}</span></a></li></ul><button class="btn soft" data-do="print" type="button">دفترم را چاپ کن</button>` },
  ...PAIRS.map(([p, q], i) => ({ id: 'book-' + (i + 1), tone: 'book', kind: 'diary stamps', name: 'دفتر سفر', r: album(p), l: album(q) }))];
}
export function spreads() {
  const list = [cover(), null, ...BANDS.flatMap((b, i) => [chapter(b, i), gallery(b)]), core(), ...workshop(), ...diary()];
  list[1] = contents(i => list.findIndex(s => s?.id === BANDS[i].id) * 2 - 1); return list;
}
/* زبانه‌های رنگی لبهٔ کتاب */
export const TABS = [['contents', 'فهرست', ''], ...BANDS.map(b => [b.id, short(b), b.id]), ['workshop', 'کارگاه', 'workshop'], ['book', 'دفتر سفر', 'book']];
/* کارت ادامه: قصهٔ نیمه‌کاره، یا سفر بعدی */
export function onward() {
  const got = new Set(seen.list()), last = LIVE.find(l => l.id === memo('zir-last')), i = LIVE.indexOf(last), half = last && !got.has(last.id);
  const next = half ? last : last ? [...LIVE.slice(i + 1), ...LIVE.slice(0, i)].find(l => !got.has(l.id)) : LIVE[0]; return { last, half, next };
}
