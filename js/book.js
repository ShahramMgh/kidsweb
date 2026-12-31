// دفتر سفر نم‌نم: برای هر پدیدهٔ دیده‌شده یک تمبر. صفحه‌های آلبوم داخل کتاب‌اند و #book فقط نسخهٔ چاپی است.
import { fa } from './kit.js';
import { BANDS, TOTAL } from './catalog.js';
import { kin } from './links.js';
import { MAKES, thumb } from './workshop.js';
import { store, seen } from './memory.js';

const $ = id => document.getElementById(id), LIVE = new Set(BANDS.flatMap(b => b.live.map(l => l[0])));
export const NAME = Object.fromEntries(BANDS.flatMap(b => [...b.live, ...b.items].map(l => [l[0], l[1]]))), pic = id => LIVE.has(id) ? `thumbs/${id}.webp` : `cards/${id}.webp`;
const hash = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h / 4294967296; };

/* قدم بعدی: از تازه‌ترین چیزی که دیده شده به پدیده‌ای که به آن وصل است و هنوز دیده نشده */
export function advice(got = seen.list()) {
  const has = new Set(got); for (const id of [...got].reverse()) { const n = kin(id).find(([k]) => !has.has(k)); if (n) return { from: id, id: n[0], why: n[1] }; }
  const id = Object.keys(NAME).find(k => !has.has(k)); return id ? { id } : null;
}
const stamp = (id, name, src, on, big, extra = '', say = '') => `<li class="${on ? 'on' : ''}${big ? ' big' : ''}" style="--r:${((hash(id) - .5) * 7).toFixed(1)}deg"><a href="#${id}"><span class="stamp">${on ? `<img src="${src}" alt="" loading="lazy" decoding="async">` : ''}${extra}</span><b>${name}</b><span class="sr">${say}</span></a></li>`;
/* یک صفحهٔ آلبوم: ۰ تا ۶ لایه‌ها، ۷ ساخته‌های خود کودک */
export function album(k) {
  const has = new Set(seen.list()), done = new Set(store.get()), b = BANDS[k];
  if (!b) { const made = MAKES.filter(m => done.has(m.id)); return `<section class="made"><h3>ساخته‌های من</h3>${made.length ? `<ul>${made.map(m => stamp(m.id, m.name, thumb(m), 1)).join('')}</ul>` : '<p>وقتی کاردستی‌ای را ساختی و «من ساختمش!» را زدی، عکسش اینجا می‌چسبد. <a href="#workshop">برویم کارگاه</a></p>'}</section>`; }
  const all = [...b.live, ...b.items], n = all.filter(l => has.has(l[0])).length;
  return `<section class="${b.id}"><h3>${b.name}<small>${n === all.length ? 'کامل شد' : `${fa(n)} از ${fa(all.length)}`}</small></h3><ul>${all.map(([id, name]) => { const on = has.has(id), lab = done.has('lab-' + id), star = done.has(id); return stamp(id, name, pic(id), on, LIVE.has(id), (star ? '<i class="star"></i>' : '') + (lab ? '<i class="flask"></i>' : ''), [on ? 'دیده‌ای' : 'هنوز ندیده‌ای', star && 'سؤالش را درست جواب داده‌ای', lab && 'مأموریت‌هایش را انجام داده‌ای'].filter(Boolean).join('، ')); }).join('')}</ul></section>`;
}
export async function printBook() {
  $('bookSum').textContent = `${fa(seen.list().length)} تمبر از ${fa(TOTAL)}`; $('bookEarth').innerHTML = [0, 1, 2, 3, 4, 5, 6, 7].map(album).join('');
  const im = [...$('book').querySelectorAll('img')]; im.forEach(i => { i.loading = 'eager'; }); await Promise.race([Promise.all(im.map(i => i.decode().catch(() => 0))), new Promise(r => setTimeout(r, 4000))]); print();
}
