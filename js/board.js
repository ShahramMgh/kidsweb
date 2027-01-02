// گشودگی‌های اطلس: هر پدیده ترکیب‌بندی خودش را دارد و یک نمودار که موضوع را توضیح می‌دهد. جای هر تکه در css/board.css است.
const fa = n => Number(n).toLocaleString('fa-IR', { useGrouping: false });
import { ATLAS, AGES } from './atlas.js';
import { seaMap, timeline, guests } from './charts.js';
export const aged = (o, tag = 'p') => AGES.map(([k]) => o[k] ? `<${tag} class="for-${k}">${o[k]}</${tag}>` : '').join('');
const only = o => AGES.filter(([k]) => !o[k]).map(([k]) => ` no-${k}`).join('');
const all = A => [...A.cards, ...A.wide ? [A.wide] : []];
/* یک داستان: شماره (اگر روی نقشه جایی دارد)، تصویر، عنوان و متن سه‌اندازه */
export const story = (id, k, { n, pic = 1 } = {}) => { const c = all(ATLAS[id]).find(c => c.img === k); return `<section class="st st-${k}${only(c)}">${pic ? `<img src="atlas/${id}-${k}.webp" alt="" decoding="async">` : ''}<h3>${n ? `<i class="n">${fa(n)}</i>` : ''}${c.t}</h3>${aged(c)}</section>`; };
export const SPOTS = [[1, 325, 29], [2, 352, 71], [3, 178, 45], [4, 371, 63], [5, 217, 32]];
export const bits = (id, name) => { const A = ATLAS[id]; return {
  title: `<h2>${name}</h2>`, lead: `<div class="lead">${aged(A.lead)}</div>`,
  fact: `<section class="fact">${A.num ? `<b class="num">${A.num}</b>` : ''}<b>${A.fact[0]}</b><p>${A.fact[1]}</p></section>`, tryit: `<section class="try"><h3>خودت امتحان کن</h3><p>${A.try}</p></section>`,
  map: () => `<figure class="map">${seaMap(SPOTS)}<figcaption><span class="w">آب گرم</span><span class="c">آب سرد</span><span class="t">سفر اردک‌ها</span></figcaption></figure>`,
  time: timeline, guests }; };
/* برچسب‌ها: [x، y، متن، نقطهٔ هدف x، y] به درصد تصویر؛ سمت خط از جای هدف معلوم می‌شود */
export const labels = (l, r = 1) => `<svg class="lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${l.map(([x, y, , a, b]) => `<path d="M${x} ${y}L${a} ${b}"/>`).join('')}</svg>${l.map(([x, y, t, a, b]) => `<i class="dot" style="left:${a}%;top:${b}%"></i><span class="pin${a > x ? ' to-r' : ''}" style="left:${x}%;top:${y}%">${t}</span>`).join('')}`;
const art = (id, src) => `<div class="art"><img src="${src || `atlas/${id}.webp`}" alt="" decoding="async">${labels(ATLAS[id].pins)}</div>`;
export const print = (id, name, band, n, hi) => { const b = bits(id, name), S = (k, o) => story(id, k, o); return {
  currents: () => `${b.title}${b.lead}${b.map()}${S('globe', { n: 1, pic: 0 })}${S('ice', { n: 2 })}${S('ducks', { n: 3 })}${S('coast', { n: 4 })}${S('plastic', { n: 5 })}${b.fact}${b.tryit}`,
  'origin-life': () => `${b.title}${b.lead}${S('drops', { pic: 0 })}${S('earth')}${S('flask')}${S('vent')}${S('strom')}${b.fact}${b.tryit}${b.time()}`,
  pollination: () => `<div class="meadow"></div>${art(id, hi)}${b.title}${b.lead}${S('grain')}${S('apple')}${S('butterfly')}${S('bird')}${S('bat')}${b.fact}${b.guests()}${b.tryit}`,
}[id]() + `<footer class="fr"><b>${fa(n)}</b>اطلس زیر و روی زمین</footer><footer class="fl">${band}<b>${fa(n + 1)}</b></footer>`; };
