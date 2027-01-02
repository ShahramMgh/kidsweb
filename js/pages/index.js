// متن کامل صفحه‌های پدیده‌ها؛ هر فصل یک پرونده است
import space from './space.js'; import sky from './sky.js'; import life from './life.js'; import land from './land.js'; import sea from './sea.js'; import time from './time.js'; import deep from './deep.js';
const KEY = { '?': 'ask', '=': 'short', '*': 'wow', '>': 'see', '+': 'more' };
export const PAGE = {}; let p = null;
for (const line of [space, sky, life, land, sea, time, deep].join('\n').split('\n')) {
  const k = line[0], t = line.slice(2).trim(); if (!t) continue;
  if (k === '#') p = PAGE[t] = { how: [] }; else if (k === '-') { const i = t.indexOf(': '); p.how.push([t.slice(0, i), t.slice(i + 2)]); } else p[KEY[k]] = t;
}
