// پیوندهای میان پدیده‌ها: «این، چه ربطی به آن دارد؟» هر خط: از، به، رابطه
const RAW = `
moon tides گرانش ماه دریا را بالا و پایین می‌کشد
moon lunar-eclipse ماه کامل گاهی در سایهٔ زمین می‌افتد
moon solar-eclipse ماه نو گاهی جلوی خورشید را می‌گیرد
moon-birth moon ماه از تکه‌های یک برخورد ساخته شد
moon-birth seasons آن برخورد شاید زمین را کج کرده باشد
earth-birth moon-birth کمی بعد از تولد زمین رخ داد
earth-birth layers سنگین‌ها ته رفتند و لایه‌ها ساخته شدند
satellite-gravity moon گرانش، ماه را دور زمین نگه می‌دارد
satellite-gravity tides جزر و مد کار گرانش است
satellite-gravity avalanche گرانش برف را پایین می‌کشد
day-night sea-breeze خشکی روز زود گرم و شب زود سرد می‌شود
day-night dew شب سرد، شبنم می‌سازد
seasons autumn روزهای کوتاه، برگ‌ها را رنگی می‌کنند
seasons migration پرنده‌ها با فصل‌ها کوچ می‌کنند
seasons hibernation زمستانِ کم‌غذا وقت خواب است
seasons monsoon تابستان، باد دریا را به خشکی می‌کشد
comet meteor دنباله‌دار غباری جا می‌گذارد که شهاب می‌شود
asteroid dinosaurs برخورد یک سیارک دوران دایناسورها را بست
asteroid moon روی ماه جای برخوردها مانده است
solar-storm aurora ذره‌های خورشید شفق را روشن می‌کنند
magnetic aurora میدان زمین ذره‌ها را به قطب‌ها می‌برد
magnetic solar-storm میدان زمین سپر توفان خورشیدی است
inner-core magnetic رشد هستهٔ درونی به میدان نیرو می‌دهد
water clouds بخار آب در بالا ابر می‌شود
water river باران و برف رودها را پر می‌کنند
water groundwater بخشی از باران زیر زمین می‌رود
water salty-sea رودها نمک را به دریا می‌برند
clouds fog مه ابری است که پایین آمده
clouds lightning ابر توفانی باتری غول‌پیکر است
clouds snowflake دانهٔ برف درون ابر رشد می‌کند
clouds hail ابرهای بلند تگرگ می‌سازند
clouds rainbow قطره‌های باران نور را می‌شکنند
lightning thunder هوای داغ‌شده ناگهان باز می‌شود و صدا می‌دهد
lightning wildfire آذرخش گاهی جنگل را آتش می‌زند
lightning nitrogen-cycle آذرخش نیتروژن هوا را به خاک می‌رساند
dew frost اگر سردتر باشد به جای شبنم یخ می‌نشیند
snowflake avalanche لایه‌های سست برف سُر می‌خورند
snowflake glacier برف فشرده کم‌کم یخ یخچال می‌شود
blizzard snowflake باد تند، برف را در هوا نگه می‌دارد
freezing-rain frost هر دو روی سطح سرد یخ می‌سازند
wind waves باد، موج دریا را می‌سازد
wind dunes باد شن‌ها را تپه می‌کند
wind currents باد جریان‌های سطح دریا را هل می‌دهد
wind seed-dispersal باد دانه‌های سبک را می‌برد
wind sea-breeze نسیم دریا یک باد کوچک روزانه است
wind dust-storm باد تند خاک خشک را بلند می‌کند
jet-stream wind رودباد تندترین باد بالای جو است
tornado waterspout گاهی گردباد روی آب شکل می‌گیرد
tornado hail هر دو از ابرهای توفانی بزرگ می‌آیند
hurricane flood توفند باران سیل‌آسا می‌آورد
hurricane waves توفند موج‌های بلند می‌سازد
warming hurricane دریای گرم‌تر به توفند انرژی می‌دهد
warming heatwave موج‌های گرما بیشتر و داغ‌تر می‌شوند
warming coral-bleaching آب گرم، مرجان را سفید می‌کند
warming sea-ice یخ دریا سال به سال کمتر می‌شود
warming glacier یخچال‌ها کوچک‌تر می‌شوند
warming permafrost زمین یخ‌زده آب می‌شود
carbon-cycle warming کربن اضافه در هوا پتوی زمین را کلفت می‌کند
coal warming سوختن زغال‌سنگ کربن آزاد می‌کند
oil warming سوختن نفت و گاز کربن آزاد می‌کند
heatwave drought گرمای طولانی خاک را خشک می‌کند
drought wildfire جنگل خشک راحت‌تر آتش می‌گیرد
drought dust-storm خاک خشک با باد بلند می‌شود
monsoon flood باران موسمی گاهی سیل می‌آورد
blue-sky sunset یک علت دارند: پخش شدن نور در هوا
rainbow sun-halo هاله، رنگین‌کمانِ بلورهای یخ است
mirage heatwave هوای داغ نزدیک زمین نور را خم می‌کند
ozone oxygen اوزون از اکسیژن ساخته می‌شود
acid-rain weathering باران اسیدی سنگ را زودتر می‌خورد
germination photosynthesis برگ که باز شد، غذاسازی شروع می‌شود
seed-dispersal germination دانه سفر می‌کند تا جایی جوانه بزند
pollination seed-dispersal گل گرده‌افشانی‌شده دانه می‌سازد
metamorphosis pollination پروانه از گلی به گل دیگر گرده می‌برد
photosynthesis food-chain غذای همه از گیاهان شروع می‌شود
photosynthesis carbon-cycle گیاه کربن هوا را می‌گیرد
photosynthesis oxygen فتوسنتز هوای زمین را پر از اکسیژن کرد
tides-of-green photosynthesis پلانکتون‌ها هم فتوسنتز می‌کنند
tides-of-green food-chain غذای دریا از پلانکتون شروع می‌شود
decomposition soil برگ پوسیده خاک را غنی می‌کند
decomposition nitrogen-cycle تجزیه‌کننده‌ها نیتروژن را برمی‌گردانند
mushroom-network symbiosis قارچ و درخت به هم غذا می‌دهند
mushroom-network decomposition قارچ‌ها چوب مرده را تجزیه می‌کنند
coral-reef symbiosis مرجان با جلبک شریک است
evolution camouflage استتار در نسل‌های زیاد شکل گرفته
evolution first-mammals پستانداران شاخه‌ای از درخت زندگی‌اند
autumn tree-rings درخت پاییز کند می‌شود و خط حلقه می‌ماند
autumn decomposition برگ‌های ریخته خوراک خاک‌اند
tree-rings drought حلقهٔ باریک نشانهٔ سال کم‌آب است
volcano island-birth آتش‌فشان زیر دریا جزیره می‌سازد
volcano basalt گدازهٔ سرد ستون بازالتی می‌شود
volcano soil خاکستر آتش‌فشان خاک حاصلخیز می‌سازد
volcano rock-cycle ماگمای سرد، سنگ تازه است
volcano geyser گرمای ماگما آب را می‌جوشاند
tectonics earthquake صفحه‌ها گیر می‌کنند و ناگهان می‌لغزند
tectonics mountain-building برخورد صفحه‌ها کوه می‌سازد
tectonics volcano بیشتر آتش‌فشان‌ها کنار مرز صفحه‌هایند
tectonics pangaea صفحه‌ها قاره‌ها را جابه‌جا کردند
convection tectonics گردش گوشته با حرکت صفحه‌ها پیوند دارد
subduction volcano آبِ صفحهٔ فرورو سنگ را ذوب می‌کند
subduction tectonics یک صفحه زیر دیگری می‌رود
seafloor tectonics کف تازهٔ دریا از شکاف صفحه‌ها می‌آید
hotspot island-birth نقطهٔ داغ زنجیرهٔ جزیره می‌سازد
hotspot geyser بعضی آب‌فشان‌ها روی نقطهٔ داغ‌اند
earthquake tsunami زلزلهٔ زیر دریا آب را بلند می‌کند
earthquake landslide لرزش دامنهٔ سست را می‌ریزد
earthquake quicksand لرزش، شن خیس را روان می‌کند
landslide tsunami ریزش بزرگ در آب هم موج می‌سازد
layers convection گرمای درون، گوشته را می‌چرخاند
layers inner-core مرکز لایه‌ها گویی از آهن است
geyser geothermal با همین گرما برق می‌سازند
geyser travertine آب گرم آهک‌دار پله می‌سازد
hydrothermal origin-life شاید زندگی کنار این دودکش‌ها شروع شد
hydrothermal deep-sea زندگی بی‌نور در اعماق
mud-volcano oil گِل‌فشان‌ها گاهی نشانهٔ گازند
river waterfall رود از لبهٔ سنگ سخت می‌افتد
river canyon رود طی میلیون‌ها سال دره می‌کَند
river meander رود در دشت پیچ می‌خورد
river delta رود گِل خود را در دهانه جا می‌گذارد
meander lake پیچ بریده‌شدهٔ رود دریاچه می‌شود
delta estuary جایی که آب شیرین و شور می‌آمیزند
flood soil سیل خاک را می‌شوید و جای دیگر می‌گذارد
weathering erosion اول سنگ خرد می‌شود، بعد جابه‌جا
weathering soil خرده‌سنگ آغاز خاک است
weathering beach کوه خردشده روزی شن ساحل می‌شود
erosion sedimentary ته‌نشین‌ها لایه‌لایه سنگ می‌شوند
erosion sea-arch موج دیوارهٔ سنگی را سوراخ می‌کند
glacier iceberg تکه‌ای از یخچال در دریا می‌افتد
glacier lake گودی یخچال پر از آب می‌شود
glacier ice-age در عصر یخبندان یخچال‌ها قاره‌ها را پوشاندند
drought salt-flat دریاچه که خشک شود نمک می‌ماند
lake salt-flat دریاچهٔ بی‌خروجی شور می‌شود
caves sinkhole سقف غار فرو می‌ریزد
caves travertine هر دو را آبِ آهک‌دار می‌سازد
groundwater caves آب زیرزمینی سنگ آهک را حل می‌کند
groundwater sinkhole خالی شدن آب، زمین را بی‌تکیه می‌کند
currents el-nino جابه‌جا شدن آب گرم اقیانوس آرام
upwelling el-nino در ال‌نینیو آب سرد کمتر بالا می‌آید
upwelling tides-of-green آب سرد عمیق غذای پلانکتون است
el-nino flood در بعضی جاها باران زیاد می‌آورد
el-nino drought در بعضی جاها خشکی می‌آورد
currents whirlpool برخورد جریان‌ها گرداب می‌سازد
tides whirlpool جزر و مد تند در تنگه می‌چرخد
tides estuary جنگل حرا با جزر و مد زندگی می‌کند
waves beach موج شن‌ها را می‌آورد و می‌برد
waves sea-arch ضربهٔ موج سنگ را می‌تراشد
tsunami waves سونامی موج است، اما نه از باد
coral-reef coral-bleaching آب داغ شریک رنگی مرجان را می‌راند
coral-reef atoll جزیره فرو می‌رود و حلقهٔ مرجان می‌ماند
island-birth atoll جزیرهٔ پیر آرام پایین می‌رود
sea-ice salty-sea یخ دریا نمک را پس می‌زند
deep-sea bioluminescence جانوران اعماق نور خود را می‌سازند
bioluminescence tides-of-green بعضی پلانکتون‌ها می‌درخشند
eras origin-life اولین زندگی خیلی زود پیدا شد
eras snowball زمین زمانی یخ‌زده بود
eras cambrian شکل‌های تازهٔ زندگی ناگهان زیاد شدند
origin-life oxygen موجودات ریز اکسیژن ساختند
oxygen cambrian اکسیژن بیشتر، جانور بزرگ‌تر
first-plants coal جنگل‌های باستانی زغال‌سنگ شدند
first-plants giant-insects جنگل‌ها هوا را پراکسیژن کردند
fish-to-land footprints ردپا نشان می‌دهد کی به خشکی آمدند
permian dinosaurs جای خالی، راه دایناسورها را باز کرد
pangaea permian آتش‌فشان‌های بزرگ آن زمان جهان را گرم کردند
dinosaurs dino-eggs همهٔ دایناسورها تخم می‌گذاشتند
dinosaurs footprints ردپا راه رفتنشان را نشان می‌دهد
dinosaurs first-mammals پستانداران کوچک کنارشان بودند
marine-reptiles fossil فسیلشان در سنگ‌های کف دریا مانده
fossil sedimentary بیشتر فسیل‌ها در سنگ رسوبی‌اند
fossil amber کهربا حشره را کامل نگه می‌دارد
fossil petrified-wood چوب هم می‌تواند سنگ شود
fossil evolution فسیل‌ها داستان فرگشت را نشان می‌دهند
fossil living-fossils بعضی‌ها هنوز شبیه فسیلشان‌اند
ice-age mammoth ماموت‌ها در دشت‌های سرد می‌چریدند
ice-age humans انسان‌ها از سرمای یخبندان گذشتند
mammoth permafrost بدن بعضی ماموت‌ها در یخ مانده
rock-cycle sedimentary یک ایستگاه چرخهٔ سنگ
rock-cycle metamorphic گرما و فشار سنگ را عوض می‌کند
diamond metamorphic هر دو به فشار زیاد نیاز دارند
diamond volcano فوران‌های قدیمی الماس را بالا آوردند
crystals caves در غارها بلور آرام رشد می‌کند
crystals snowflake هر دو نظم مولکول‌ها را نشان می‌دهند
coal sedimentary زغال‌سنگ در لایه‌های رسوبی است
oil tides-of-green نفت از پلانکتون‌های باستانی است
metamorphic mountain-building زیر کوه‌ها سنگ دگرگون می‌شود`;
export const LINKS = RAW.trim().split('\n').map(l => { const [a, b, ...t] = l.split(' '); return [a, b, t.join(' ')]; });
const near = new Map(); for (const [a, b, t] of LINKS) for (const [x, y] of [[a, b], [b, a]]) (near.get(x) || near.set(x, []).get(x)).push([y, t]);
export const kin = id => near.get(id) || [];
