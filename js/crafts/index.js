// فهرست کارگاه: دسته‌ها، درجه‌ها و سن‌ها
import fold from './fold.js';
import paperCrafts from './paper.js';
import { clay, nature } from './clay.js';
import { lab, motion } from './lab.js';
import { science, engineering } from './pro.js';
export { build } from './bench.js';
export const LEVELS = [null, { name: 'خیلی آسان', age: '۳ تا ۵ سال', color: '#6cc48c' }, { name: 'آسان', age: '۵ تا ۷ سال', color: '#4bb3d4' }, { name: 'متوسط', age: '۷ تا ۹ سال', color: '#f2a33c' }, { name: 'سخت', age: '۹ تا ۱۲ سال', color: '#e8705f' }, { name: 'حرفه‌ای', age: '۱۲ سال به بالا', color: '#7db4ff' }];
export const KINDS = [['fold', 'تای کاغذ', fold], ['paper', 'کاغذ و مقوا', paperCrafts], ['clay', 'خمیر و گِل', clay], ['nature', 'با طبیعت', nature], ['lab', 'آزمایش', lab], ['motion', 'چیزهای متحرک', motion], ['engineering', 'مهندسی', engineering], ['science', 'ابزار علمی', science]];
export const CRAFTS = KINDS.flatMap(([kind, , list]) => list.map(c => ({ ...c, kind }))).sort((a, b) => a.lv - b.lv);
export const craft = id => CRAFTS.find(c => c.id === id);
