// جست‌وجو با واژه‌هایی که کودک به کار می‌برد، نه فقط نام رسمی هر پدیده.
const RAW = `
moon ماه مهتاب هلال ماه‌کامل بدر شب
seasons فصل بهار تابستان پاییز زمستان نوروز یلدا سال
solar-eclipse کسوف خورشید گرفتگی خورشید‌گرفتگی
day-night روز شب صبح چرخش‌زمین
lunar-eclipse خسوف ماه‌سرخ ماه‌خونی گرفتگی
meteor شهاب شهاب‌سنگ ستاره‌دنباله‌دار ستاره تیر‌شهاب آرزو
comet ستاره‌دنباله‌دار ستاره یخ‌فضایی
aurora نور‌شمال شمالگان قطب نور‌سبز
solar-storm طوفان خورشید ستاره
asteroid شهاب سیارک سنگ‌آسمانی دهانه
earth-birth سیاره کره‌زمین منظومه‌شمسی
moon-birth ماه سیاره منظومه
satellite-gravity جاذبه نیوتن سیب فضانورد وزن ماهواره سیاره
water آب باران ابر بخار رود دریا
tornado طوفان تورنادو گردباد پیچند
warming گرم‌شدن گرما کربن هوا آلودگی اقلیم
lightning رعد‌و‌برق رعد برق صاعقه طوفان
rainbow رنگ رنگین کمان باران
thunder رعد‌و‌برق رعد صدا آسمان‌غرنبه غرش
clouds ابر پنبه آسمان
fog مه بخار ابر
dew شبنم ژاله صبح برگ
frost یخ سرما یخبندان
snowflake برف بلور زمستان
hail تگرگ یخ
wind باد نسیم هوا بادبادک
sea-breeze باد ساحل دریا
monsoon باران بارندگی هند
hurricane طوفان هاریکن گردباد
dust-storm طوفان‌شن گردوخاک گرد‌و‌غبار ریزگرد بیابان
heatwave گرما گرم تابستان داغ
blizzard برف طوفان‌برف بوران سرما
freezing-rain باران یخ
sun-halo حلقه خورشید نور
mirage بیابان گرما خیال جاده
blue-sky رنگ‌آسمان آبی نور
sunset غروب خورشید طلوع سرخ عصر
jet-stream باد هواپیما
ozone هوا آفتاب سوراخ
acid-rain باران آلودگی دود
waterspout طوفان دریا گردباد
germination لوبیا دانه بذر گیاه کاشتن سبز‌شدن ریشه
metamorphosis کرم کرم‌ابریشم پیله شفیره پروانه تخم
photosynthesis برگ گیاه نور غذا اکسیژن
pollination زنبور گل عسل گرده
seed-dispersal قاصدک دانه بذر باد
food-chain غذا شکار شیر خرگوش حیوان
decomposition کرم کرم‌خاکی پوسیدن کپک قارچ برگ
carbon-cycle کربن نفس دود درخت
nitrogen-cycle کود خاک گیاه
migration پرنده لک‌لک غاز حیوان سفر
hibernation خرس خواب زمستان خرس‌قهوه‌ای حیوان
camouflage آفتاب‌پرست پنهان‌شدن قایم‌باشک حیوان
evolution تکامل داروین حیوان
symbiosis دلقک‌ماهی دوستی حیوان
autumn پاییز برگ برگ‌ریزان رنگ
tree-rings سن‌درخت درخت تنه چوب
mushroom-network قارچ جنگل ریشه
tides-of-green پلانکتون جلبک دریا
volcano کوه‌آتشفشان گدازه مذاب ماگما فوران دماوند آتش
earthquake زمین‌لرزه لرزه گسل زمین‌لرزیدن
flood آب باران رودخانه سیلاب
geyser آبگرم چشمه‌آب‌گرم بخار فوران
glacier یخ کوه برف قطب
landslide رانش‌زمین ریزش کوه لغزش
avalanche برف کوه سقوط‌برف
mountain-building کوه قله البرز زاگرس هیمالیا
river رودخانه چشمه آب کوه
waterfall رود آب ریزش
canyon دره رودخانه گرند‌کنیون
meander رودخانه مار‌پیچ
delta رودخانه دریا گل
erosion خاک باد آب سنگ
weathering سنگ شکستن ترک
soil خاک گل باغچه کرم کرم‌خاکی
dunes کویر بیابان صحرا شن ماسه لوت
wildfire آتش حریق دود جنگل درخت
drought بی‌آبی کم‌آبی خشک ترک
lake آب برکه دریا
sinkhole چاله سوراخ زمین فرو‌رفتن
travertine باداب‌سورت چشمه پلکان
mud-volcano گل گلفشان چابهار
permafrost یخ خاک قطب سیبری
quicksand باتلاق ماسه شن
salt-flat نمک کویر دریاچه‌ارومیه
basalt سنگ ستون گدازه
tsunami موج موج‌بزرگ زلزله دریا
coral-reef مرجان ماهی نمو دلقک‌ماهی صخره
island-birth جزیره آتشفشان هاوایی
tides مد جزر ماه ساحل
waves موج دریا ساحل موج‌سواری
currents دریا اقیانوس آب
el-nino ال‌نینو اقیانوس گرما
upwelling ماهی اقیانوس آب‌سرد
coral-bleaching مرجان مرگ‌مرجان
hydrothermal دودکش اعماق آب‌داغ
iceberg یخ تایتانیک قطب پنگوئن
sea-ice یخ قطب خرس‌قطبی
whirlpool گرداب چرخش
bioluminescence شب‌تاب کرم‌شب‌تاب نور
atoll جزیره مرجان
sea-arch صخره ساحل سنگ
beach ساحل ماسه شن دریا
salty-sea نمک آب‌شور
estuary حرا جنگل رودخانه قشم
deep-sea ماهی اعماق تاریک هیولا
eras تاریخ‌زمین قدیم گذشته ماشین‌زمان
dinosaurs تیرکس تی‌رکس دایناسور تریسراتوپس حیوان
fossil استخوان سنگواره دایناسور باستان‌شناسی
ice-age یخ یخبندان ماموت سرما
origin-life زندگی سلول میکروب
oxygen هوا نفس باکتری
snowball یخ برف زمین
cambrian تریلوبیت حیوان دریا
first-plants گیاه خزه
fish-to-land ماهی حیوان خشکی
giant-insects حشره سنجاقک عنکبوت
permian انقراض نابودی
pangaea قاره نقشه
marine-reptiles پلزیوسور موزاسور دریا حیوان
dino-eggs تخم‌دایناسور دایناسور لانه
footprints ردپا دایناسور جای‌پا
amber صمغ پشه حشره
petrified-wood درخت سنگ چوب
first-mammals پستاندار موش حیوان
mammoth فیل عصر‌یخ حیوان
humans آدم انسان غارنشین
living-fossils کوسه خرچنگ حیوان
tectonics قاره صفحه پوسته زلزله
caves غار استالاکتیت استالاگمیت علیصدر خفاش
groundwater چاه قنات آب کاریز
crystals کریستال جواهر نمک
diamond جواهر سنگ‌قیمتی
rock-cycle سنگ
sedimentary سنگ لایه
metamorphic سنگ مرمر
coal ذغال سیاه سوخت معدن
oil نفت بنزین گاز سوخت
geothermal برق گرما انرژی
seafloor اقیانوس صفحه
subduction صفحه زلزله آتشفشان
hotspot گدازه آتشفشان
convection گوشته گرما چرخش
magnetic آهنربا قطب‌نما قطب
layers پوسته گوشته هسته درون‌زمین
inner-core هسته آهن مرکز‌زمین`;
// املای کودکانه هم پیدا می‌شود: «دایناصور»، «توفان» و «طوفان» یکی حساب می‌شوند
export const norm = s => s.replace(/[\u200c\s\u064b-\u0655\u0670.،؟?!()«»]/g, '').replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/[آأإ]/g, 'ا').replace(/ۀ|ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ی').replace(/ط/g, 'ت').replace(/[ذضظ]/g, 'ز').replace(/[صث]/g, 'س').replace(/ح/g, 'ه').replace(/غ/g, 'ق').toLowerCase();
const WORDS = new Map(RAW.trim().split('\n').map(l => { const [id, ...w] = l.split(' '); return [id, w.map(norm)]; }));
const pairs = s => new Set(Array.from({ length: Math.max(0, s.length - 1) }, (_, i) => s.slice(i, i + 2)));
/* ۰ یعنی بی‌ربط؛ نام از واژهٔ هم‌معنی و واژه از متن مهم‌تر است */
export function rank(q, id, name, text = '') {
  const n = norm(name); if (n.startsWith(q)) return 5; if (n.includes(q)) return 4; const w = WORDS.get(id) || [];
  if (w.includes(q)) return 3; if (q.length > 1 && w.some(k => k.startsWith(q) || (k.length > 2 && q.startsWith(k) && q.length - k.length < 4))) return 2; return q.length > 2 && norm(text).includes(q) ? 1 : 0;
}
/* نزدیکی نوشتاری، برای وقتی که چیزی پیدا نشد */
export function like(q, id, name) { const a = pairs(q); let best = 0; for (const w of [norm(name), ...(WORDS.get(id) || [])]) { const b = pairs(w); let k = 0; for (const p of a) if (b.has(p)) k++; best = Math.max(best, 2 * k / (a.size + b.size || 1)); } return best; }
