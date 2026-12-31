// یادسپاری روی همین دستگاه: چه چیزی دیده، حل یا ساخته شده و هر سفر تا کجا رفته است.
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* بدون حافظه هم کار می‌کند */ } };
export const memo = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v); } catch { return null; } };

/* کارهای تمام‌شده: شناسهٔ سفر (پاسخ درست)، lab-<سفر> (مأموریت‌ها)، make-<کاردستی> */
export const store = { get: () => read('zir-o-ru', []), add: id => write('zir-o-ru', [...new Set([...store.get(), id])]) };
/* دیده‌شده‌ها به ترتیب دیدن؛ آخرین، تازه‌ترین است. سفرهای کامل‌شدهٔ قدیمی هم دیده‌شده‌اند */
export const seen = {
  list: () => [...new Set([...store.get().filter(i => !/^(lab|make)-/.test(i)), ...read('zir-seen', [])])],
  add: id => write('zir-seen', [...read('zir-seen', []).filter(i => i !== id), id]),
};
/* فصلی که کودک در آن سفر را رها کرده است */
export const place = { get: id => read('zir-at', {})[id] ?? 0, set: (id, step) => { const a = read('zir-at', {}); if (step) a[id] = step; else delete a[id]; write('zir-at', a); } };
