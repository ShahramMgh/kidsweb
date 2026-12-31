// صفحهٔ کارگاه: قفسهٔ کاردستی‌ها با صافی سن و دسته
import { fa } from './kit.js';
import { memo } from './memory.js';
import { CRAFTS, LEVELS, KINDS } from './crafts/index.js';

const $ = id => document.getElementById(id), kindName = Object.fromEntries(KINDS.map(k => [k[0], k[1]]));
export const WORKSHOP = { id: 'workshop', name: 'کارگاه نم‌نم', tone: 'land', live: [], items: [] };
export const MAKES = CRAFTS.map(c => ({ id: 'make-' + c.id, name: c.name, craft: c, band: WORKSHOP }));
export const makeFor = id => MAKES.filter(m => m.craft.see === id);
export const about = c => `${LEVELS[c.lv].name}، ${LEVELS[c.lv].age}، حدود ${fa(c.min)} دقیقه`;
export const thumb = m => `thumbs/make/${m.craft.id}.webp`;
const pick = { lv: +(memo('zir-age') || 0), kind: '' };
/* بار اول سن را می‌پرسد و یادش می‌ماند */
const ask = () => { const on = memo('zir-age') === null; $('howOld').hidden = !on; $('sift').hidden = $('shelves').hidden = on; };
export function shelves(done) {
  ask(); $('howOldIn').innerHTML = LEVELS.map((l, i) => l && `<button type="button" data-age="${i}" style="--lv:${l.color}"><img src="${thumb(MAKES.filter(m => m.craft.lv === i)[1])}" alt=""><b>${l.age}</b></button>`).filter(Boolean).join('');
  const hit = m => (!pick.lv || m.craft.lv === pick.lv) && (!pick.kind || m.craft.kind === pick.kind), n = MAKES.filter(hit).length;
  $('ages').innerHTML = [[0, 'همهٔ سن‌ها'], ...LEVELS.map((l, i) => l && [i, l.age]).filter(Boolean)].map(([i, t]) => `<button type="button" data-lv="${i}" aria-pressed="${pick.lv === i}">${t}</button>`).join('');
  $('kinds').innerHTML = [['', 'همه چیز'], ...KINDS].map(([id, t]) => `<button type="button" data-kind="${id}" aria-pressed="${pick.kind === id}">${t}</button>`).join('');
  $('made').textContent = done.length ? `${fa(done.length)} تا را ساخته‌ای` : ''; $('count').textContent = `${fa(n)} کاردستی`;
  $('shelves').innerHTML = [1, 2, 3, 4, 5].map(i => { const l = LEVELS[i];
    const L = l && MAKES.filter(m => m.craft.lv === i && hit(m)); if (!L?.length) return '';
    return `<section${i === 5 ? ' class="pro"' : ''} style="--lv:${l.color}"><header><h2>${i === 5 ? 'پروژه‌های حرفه‌ای' : l.name}</h2><p>${l.age}</p>${i === 5 ? '<p>ماشین‌ها و ابزارهای علمی واقعی، با نقشه، اندازه، فهرست قطعه و نمای بازشده. برای هر کدام یک بعدازظهر وقت بگذار.</p>' : ''}</header><ul>${L.map(m => `<li><a href="#${m.id}"><img src="${thumb(m)}" width="640" height="440" alt="" loading="lazy" decoding="async"><b>${m.name}</b><span>${kindName[m.craft.kind]}، ${fa(m.craft.min)} دقیقه${m.craft.adult ? '<em>با بزرگ‌تر</em>' : ''}</span>${done.includes(m.id) ? '<i>ساختم!</i>' : ''}</a></li>`).join('')}</ul></section>`;
  }).join('') || '<p class="none">برای این سن در این دسته هنوز چیزی نداریم. یک دستهٔ دیگر را امتحان کن.</p>';
}
export function wire(done) {
  $('howOld').onclick = e => { const b = e.target.closest('[data-age]'); if (!b) return; pick.lv = +b.dataset.age; memo('zir-age', pick.lv); shelves(done()); $('room').scrollTop = 0; $('sift').querySelector(`[data-lv="${pick.lv}"]`).focus({ preventScroll: true }); };
  $('sift').onclick = e => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.kind === undefined ? 'lv' : 'kind'; pick[k] = k === 'lv' ? +b.dataset.lv : b.dataset.kind; if (k === 'lv') memo('zir-age', pick.lv); shelves(done()); $('sift').querySelector(k === 'lv' ? `[data-lv="${pick.lv}"]` : `[data-kind="${pick.kind}"]`).focus({ preventScroll: true }); const r = $('room'); if (r.scrollTop > $('sift').offsetTop) r.scrollTop = $('sift').offsetTop; };
}
