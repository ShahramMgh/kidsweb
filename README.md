# زیر و روی زمین

سایت آموزشی تعاملی پدیده‌های طبیعی برای کودکان. بدون مرحلهٔ ساخت (build)؛ فقط HTML، CSS و ماژول‌های جاوااسکریپت با three.js.

اجرا: `python3 -m http.server 4173` و بعد باز کردن http://localhost:4173

- `js/catalog.js`: فهرست ۱۴۶ پدیده، نام‌ها و متن‌های کوتاه جست‌وجو
- `js/pages/*.js`: متن کامل صفحهٔ هر ۱۲۲ پدیده، هر فصل یک پرونده. `#` شناسه، `?` پرسش، `=` جواب کوتاه، `-` گام‌ها، `*` شگفت‌انگیز، `>` خودت ببین، `+` بخش ۱۰ سال به بالا
- `plates/<شناسه>.webp` و `plates/s`: تصویر صفحهٔ پدیده‌ها در سایت؛ فهرستشان در `js/plates.js` است
- `atlas.html`: کتاب چاپی «اطلس زیر و روی زمین» برای ۱۳ سال به بالا، ۲۷۵ برگ A3 افقی (۵۵۰ صفحهٔ A4). برای دیدن چند برگ: `atlas.html?only=reef` یا `?from=10&to=20`؛ برای PDF از چاپ مرورگر با «Background graphics» استفاده کن
- `js/atlas/plan1.js` و `plan2.js`: گروه‌ها، متن آغاز، عدد و داده‌های نمودار؛ `book.js` ترتیب و شمارهٔ صفحه‌ها را می‌سازد، `sheets.js` قالب صفحه‌ها، `figs.js` نمودارها، `themes.js` رنگ و نقش هر گروه و `patterns.js` نقش‌های پس‌زمینه. اندازهٔ همهٔ نوشته‌ها در بالای `css/atlas-book.css` است و هیچ صفحه‌ای اندازهٔ خودش را ندارد
- `atlas/t/<شناسه>.webp`: نقاشی هر پدیده؛ `atlas/p/`: تصویرهای لبه‌تالبه (`g-` آغاز گروه، `c-` آغاز فصل). پدیدآور، مجوز و نشانی عکس‌های آزاد در `atlas/p/list.json` است و در صفحهٔ آخر کتاب چاپ می‌شود؛ ردیف‌های `gen` با مدل تصویرساز ساخته شده‌اند
- سبک مجله: متن‌های بلند هر فصل در `js/atlas/j/` و متن صفحه‌های نمودار در `js/atlas/dg/`؛ `js/atlas/journal.js` آن‌ها و نمودارهای کوچک میان متن، `atlas/s/` تصویرهای کوچک، `js/atlas/d3.js` صفحه‌های نمودار سه‌بعدی؛ تصویرشان در `atlas/d/` است و با `blender/diagrams.py` (فضا) و `blender/diagrams/<فصل>.py` (بقیهٔ فصل‌ها) ساخته می‌شود؛ برچسب‌ها در `<فصل>-labels.py`
- در `atlas/p/list.json`: `span` یعنی عکس هر دو صفحه را پر می‌کند، `bleed` یعنی نقاشی تا لبهٔ کاغذ می‌رود، `dark` رنگ صفحهٔ تیره و `cut` یعنی شکل بریده‌شده روی رنگ صفحه، `full` یعنی خودِ تصویر پس‌زمینهٔ کامل است (۲ یعنی پشت نوشته کمی تیره)
- `js/atlas/names.js`: فهرست اسم‌های خاص و شکل اصلی آن‌ها؛ پانویس صفحه‌ها خودکار از آن ساخته می‌شود
- `js/scenes/*.js`: هر سفر سه‌بعدی یک فایل است: `steps`، `range` (لغزنده)، `action` (دکمه)، `quiz` و `update`
- `js/story.js`: روایت آموزشی نم‌نم با پرسش‌های «می‌دانستی چرا…؟»: آغاز هر فصل، و پرسش، جواب کوتاه و جمع‌بندی هر سفر
- `js/nam.js`: خود نم‌نم؛ هر جا عنصر `data-nam` باشد آنجا می‌رود
- `js/hum.js`: موسیقی و صدای محیط هر لایه، ساخته‌شده در مرورگر
- `js/earth.js`: بافت طبیعی زمین، سنگ و پوست درخت، و نور محیط از عکس‌های ۳۶۰ درجهٔ Poly Haven؛ پرونده‌ها در `tex/`
- `js/kit.js`: ابزار ساخت ماکت: `terrain`، `swarm`، `flow`، `loft` و ...
- `js/models.js`: بارگذاری مدل‌های Blender و حرکت نرم آن‌ها: گام برداشتن با پای ثابت روی زمین، دم، گردن، پلک، بال و باله
- `blender/*.py`: سازندهٔ همهٔ مدل‌ها (`creatures.py`، `fauna.py`، `props.py`) با ابزار مجسمه‌سازی `lib.py`؛ خروجی در `models/*.glb`
- `blender/cards.py`: ۱۲۲ صحنهٔ کوچک سه‌بعدی کارت‌ها را از توصیف‌های `blender/cards.txt` می‌سازد؛ خروجی در `cards/<شناسه>.webp`
- `js/film/*.js`: انیمیشن هر ۱۲۲ پدیده (دکمهٔ «انیمیشن» روی تصویر صفحه): `sky`، `life`، `land`، `sea`، `time` و `deep`. هر ردیف مدت (`d`)، زیرنویس‌ها (`c`)، چیزهای اضافهٔ صحنه (`x`) و حرکت (`f`) را دارد؛ `toys.js` صحنه را از همان توصیف‌های `cards.txt` می‌سازد و `index.js` پخشش می‌کند. بعد از تغییر `cards.txt`، `python3 blender/specs.py` را اجرا کن تا `js/film/specs.js` به‌روز شود
- `js/globe.js`: کرهٔ زمین، ماه و خورشید با شیدر؛ نقشهٔ خشکی‌ها در `img/earth.png`
- `js/world.js`: بوم تمام‌صفحه، آسمان زندهٔ هر لایه، نور، سایهٔ تماسی، عمق میدان و درخشش
- `js/tome.js`: موتور کتاب: اندازه، ورق خوردن خمیده، تک‌صفحه در موبایل و گرد طلایی؛ `js/leaves.js`: متن و چیدمان همهٔ صفحه‌ها (جلد، فهرست، فصل‌ها، کارگاه، دفتر)؛ `css/book.css`: ظاهر کاغذ، سیم فنری و زبانه‌ها. بافت کاغذ را `python3 blender/paper.py` می‌سازد
- `js/main.js`: وصل کردن کتاب به صحنه‌های زنده، جست‌وجو و پخش‌کننده با سه بخش توضیح، آزمایشگاه و بیشتر بدان
- `js/deep.js`: آزمایشگاه و دانستنی‌های هر سفر: مأموریت‌ها، نمودار، عددها و معنی نقطه‌های روی ماکت
- `js/memory.js`: یادداشت مرورگر از دیده‌ها، کارهای تمام‌شده و جایی که هر سفر نیمه‌کاره مانده؛ `js/book.js`: «دفتر سفر نم‌نم»؛ `js/words.js`: واژه‌های روزمره و املاهای دیگر برای جست‌وجو
- `js/links.js`: ۱۸۳ پیوند میان پدیده‌ها؛ `js/map.js`: نقشهٔ تاشوی پیوندها (`#map`)
- `thumbs/steps/<سفر>-<شمارهٔ گام>.webp`: تصویرهای نوار فیلم؛ `await studio.shot('volcano', 320, 200, 0, 4)`
- `js/workshop.js`: کاردستی‌ها به شکل سفر؛ صفحه‌هایشان در کتاب `#workshop` و `#workshop-1` تا `#workshop-5` است
- `js/crafts/*.js`: ۷۱ کاردستی گام‌به‌گام: `fold` (تای کاغذ)، `paper`، `clay` (خمیر و طبیعت)، `lab` (آزمایش و چیزهای متحرک)، `pro` (۱۸ پروژهٔ مهندسی و ابزار علمی)؛ سطح‌ها و دسته‌ها در `index.js`
- `js/crafts/bench.js`: میز کار سه‌بعدی: کاغذی که واقعاً تا می‌خورد، ابزارها، مواد، خط اندازه، نمای بازشده و زمان‌بندی گام‌ها

افزودن سفر تازه: فایلی مثل `js/scenes/aurora.js` بساز، ردیف آن پدیده را در `catalog.js` از `items` به `live` ببر، پرسش، جواب کوتاه و جمع‌بندی‌اش را در `TOLD` در `story.js` بنویس، بخش آزمایشگاهش را در `deep.js` و پیوندهایش را در `links.js` بگذار، قاب نمایشش را در `VIEW` در `main.js` بنویس و تصویر `thumbs/aurora.webp` را با `await studio.shot('aurora', 640, 440)` در کنسول مرورگر بساز.

افزودن کاردستی تازه: یک ردیف با `id`، `name`، `lv` (۱ تا ۵)، `min`، `needs`، `told`، `why` و `make(k)` به یکی از فایل‌های `js/crafts` اضافه کن و تصویر `thumbs/make/<شناسه>.webp` را با `await studio.shot('make-<شناسه>', 640, 440)` بساز.


ساختن دوبارهٔ یک مدل (Blender 5.1):

```
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --python blender/creatures.py -- /tmp trex
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --python blender/props.py -- /tmp house nopreview
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --python blender/cards.py -- "$PWD/cards" 1000 32 0/1 clouds river
```

گرفتن دوبارهٔ بافت، نور و مدل‌های Poly Haven (Blender باز باشد و افزونهٔ MCP آن با گزینهٔ Poly Haven وصل باشد؛ Python به numpy و Pillow نیاز دارد). کار در صحنه‌ای جدا انجام و بعد پاک می‌شود:

```
python3 blender/polyhaven.py fetch /tmp/polyhaven
python3 blender/polyhaven.py bake /tmp/polyhaven
```

همهٔ این دارایی‌ها از [Poly Haven](https://polyhaven.com) و با مجوز CC0 هستند: بافت‌های `leafy_grass`، `coast_sand_01`، `snow_02`، `rock_face`، `brown_mud_02`، `bark_brown_02`، `mud_cracked_dry_03` و `wood_table_001`؛ نورهای `kloofendal_48d_partly_cloudy_puresky`، `forest_slope`، `belfast_sunset_puresky`، `quarry_01` و `artist_workshop`؛ مدل‌های `boulder_01` و `fern_02`.

در `cards.py` عددها به‌ترتیب اندازهٔ تصویر، تعداد نمونه و بخش (مثلاً `0/3`) هستند؛ بدون نام، همهٔ کارت‌ها ساخته می‌شوند.
