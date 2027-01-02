// نمودارهای سه‌بعدی فصل‌ها: تصویر از Blender، برچسب‌ها [نقطه، نوشته، جابه‌جایی به میلی‌متر، خط راهنما، ریز]
import sky from './dg/sky.js';
import life from './dg/life.js';
import land from './dg/land.js';
import sea from './dg/sea.js';
import time from './dg/time.js';
import deep from './dg/deep.js';
export const DATA = { ...sky, ...life, ...land, ...sea, ...time, ...deep };
