# زیر و روی زمین

سایت آموزشی تعاملی پدیده‌های طبیعی برای کودکان. بدون مرحلهٔ ساخت (build)؛ فقط HTML، CSS و ماژول‌های جاوااسکریپت با three.js.

اجرا: `python3 -m http.server 4173` و بعد باز کردن http://localhost:4173

- `js/catalog.js`: فهرست ۱۴۶ پدیده، نام‌ها و متن‌ها
- `js/scenes/*.js`: هر سفر سه‌بعدی یک فایل است: `steps`، `range` (لغزنده)، `action` (دکمه)، `quiz` و `update`
- `js/story.js`: قصهٔ «نم‌نم»، قطرهٔ راوی: پیش‌درآمد، میان‌پردهٔ هر لایه، آغاز و پایان هر سفر
- `js/nam.js`: خود نم‌نم؛ هر جا عنصر `data-nam` باشد آنجا می‌رود
- `js/hum.js`: موسیقی و صدای محیط هر لایه، ساخته‌شده در مرورگر
- `js/kit.js`: ابزار ساخت ماکت: `terrain`، `swarm`، `flow`، `loft` و ...
- `js/models.js`: بارگذاری مدل‌های Blender و حرکت نرم آن‌ها: گام برداشتن با پای ثابت روی زمین، دم، گردن، پلک، بال و باله
- `blender/*.py`: سازندهٔ همهٔ مدل‌ها (`creatures.py`، `fauna.py`، `props.py`) با ابزار مجسمه‌سازی `lib.py`؛ خروجی در `models/*.glb`
- `blender/cards.py`: ۱۲۲ صحنهٔ کوچک سه‌بعدی کارت‌ها را از توصیف‌های `blender/cards.txt` می‌سازد؛ خروجی در `cards/<شناسه>.webp`
- `js/film/*.js`: انیمیشن هر ۱۲۲ کارت: `sky`، `life`، `land`، `sea`، `time` و `deep`. هر ردیف مدت (`d`)، زیرنویس‌ها (`c`)، چیزهای اضافهٔ صحنه (`x`) و حرکت (`f`) را دارد؛ `toys.js` صحنه را از همان توصیف‌های `cards.txt` می‌سازد و `index.js` پخشش می‌کند. بعد از تغییر `cards.txt`، `python3 blender/specs.py` را اجرا کن تا `js/film/specs.js` به‌روز شود
- `js/globe.js`: کرهٔ زمین، ماه و خورشید با شیدر؛ نقشهٔ خشکی‌ها در `img/earth.png`
- `js/world.js`: بوم تمام‌صفحه، آسمان زندهٔ هر لایه، نور، سایهٔ تماسی، عمق میدان و درخشش
- `js/main.js`: صفحهٔ اصلی، جست‌وجو و پخش‌کننده با سه بخش قصه، آزمایشگاه و بیشتر بدان
- `js/deep.js`: آزمایشگاه و دانستنی‌های هر سفر: مأموریت‌ها، نمودار، عددها و معنی نقطه‌های روی ماکت
- `js/links.js`: ۱۸۳ پیوند میان پدیده‌ها؛ `js/map.js`: نقشهٔ پیوندها (`#map`) و خوشهٔ حباب‌ها
- `thumbs/steps/<سفر>-<شمارهٔ گام>.webp`: تصویرهای نوار فیلم؛ `await studio.shot('volcano', 320, 200, 0, 4)`
- `js/workshop.js`: صفحهٔ «کارگاه نم‌نم» (`#workshop`) با صافی سن و نوع
- `js/crafts/*.js`: ۷۱ کاردستی گام‌به‌گام: `fold` (تای کاغذ)، `paper`، `clay` (خمیر و طبیعت)، `lab` (آزمایش و چیزهای متحرک)، `pro` (۱۸ پروژهٔ مهندسی و ابزار علمی)؛ سطح‌ها و دسته‌ها در `index.js`
- `js/crafts/bench.js`: میز کار سه‌بعدی: کاغذی که واقعاً تا می‌خورد، ابزارها، مواد، خط اندازه، نمای بازشده و زمان‌بندی گام‌ها

افزودن سفر تازه: فایلی مثل `js/scenes/aurora.js` بساز، ردیف آن پدیده را در `catalog.js` از `items` به `live` ببر، آغاز و پایان قصه‌اش را در `TOLD` در `story.js` بنویس، بخش آزمایشگاهش را در `deep.js` و پیوندهایش را در `links.js` بگذار، قاب نمایشش را در `VIEW` در `main.js` بنویس و تصویر `thumbs/aurora.webp` را با `await studio.shot('aurora', 640, 440)` در کنسول مرورگر بساز.

افزودن کاردستی تازه: یک ردیف با `id`، `name`، `lv` (۱ تا ۵)، `min`، `needs`، `told`، `why` و `make(k)` به یکی از فایل‌های `js/crafts` اضافه کن و تصویر `thumbs/make/<شناسه>.webp` را با `await studio.shot('make-<شناسه>', 640, 440)` بساز.


ساختن دوبارهٔ یک مدل (Blender 5.1):

```
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --python blender/creatures.py -- /tmp trex
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --python blender/props.py -- /tmp house nopreview
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --python blender/cards.py -- "$PWD/cards" 1000 32 0/1 clouds river
```

در `cards.py` عددها به‌ترتیب اندازهٔ تصویر، تعداد نمونه و بخش (مثلاً `0/3`) هستند؛ بدون نام، همهٔ کارت‌ها ساخته می‌شوند.
