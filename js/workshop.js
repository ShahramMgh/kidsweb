// کاردستی‌ها به شکل «سفر»: همان چیزی که پخش‌کننده و صفحه‌های کارگاه لازم دارند
import { fa } from './kit.js';
import { CRAFTS, LEVELS } from './crafts/index.js';

export const WORKSHOP = { id: 'workshop', name: 'کارگاه نم‌نم', tone: 'land', live: [], items: [] };
export const MAKES = CRAFTS.map(c => ({ id: 'make-' + c.id, name: c.name, craft: c, band: WORKSHOP }));
export const makeFor = id => MAKES.filter(m => m.craft.see === id);
export const about = c => `${LEVELS[c.lv].name}، ${LEVELS[c.lv].age}، حدود ${fa(c.min)} دقیقه`;
export const thumb = m => `thumbs/make/${m.craft.id}.webp`;
