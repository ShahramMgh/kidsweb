import { THREE, group, ball, mat, glow, swarm, noise, smooth, lerp, clamp, rnd, reseed, fa } from '../kit.js';
import { makeGlobe, moonBall } from '../globe.js';

const STOPS = [[0, 4500], [20, 3500], [40, 700], [60, 250], [80, 100], [100, 0]];
export const age = v => { for (let i = 1; i < STOPS.length; i++) if (v <= STOPS[i][0]) { const [a, A] = STOPS[i - 1], [b, B] = STOPS[i]; return lerp(A, B, (v - a) / (b - a)); } return 0; };
const ERA = a => a > 4000 ? 'هادئن' : a > 2500 ? 'آرکئن' : a > 539 ? 'پروتروزوئیک' : a > 252 ? 'دیرینه‌زیستی' : a > 66 ? 'میانه‌زیستی' : 'نوزیستی';

export default function eras() {
  reseed(9);
  const g = group(), globe = makeGlobe(2.6, 46); g.add(globe);
  const moon = moonBall(.42); g.add(moon);
  let hell = 1;
  const rocks = swarm({ n: 40, size: .13, geo: new THREE.DodecahedronGeometry(1), material: mat('#8a6a62'), init: p => { const a = rnd(6.28), e = rnd(-.8, .8); p.dx = Math.cos(a) * Math.cos(e); p.dy = Math.sin(e); p.dz = Math.sin(a) * Math.cos(e); p.u = rnd(1); p.k = rnd(.5, 1.5); }, step: (p, dt) => { p.u = (p.u + dt * .3) % 1; const r = 6 - p.u * 3.4; p.x = p.dx * r; p.y = p.dy * r; p.z = p.dz * r; p.s = hell * p.k * smooth(0, .2, p.u); p.r += dt * 3; } });
  g.add(rocks);
  let last = -1, spin = 1.2;
  return {
    g, home: [0, 2, 9.5], space: true, light: .9,
    range: { label: 'ماشین زمان', min: 0, max: 100, step: .5, fmt: v => { const a = age(v); return a < 1 ? 'امروز' : a > 1000 ? fa(a / 1000, 1) + ' میلیارد سال پیش' : fa(a) + ' میلیون سال پیش'; }, low: 'تولد زمین', high: 'امروز' },
    readout: s => ['دوران', ERA(age(s.val))],
    steps: [
      { t: 'گوی آتشین', d: 'زمین حدود ۴٫۵ میلیارد سال پیش از برخورد سنگ‌های فضایی ساخته شد. سطحش اقیانوسی از سنگِ ذوب‌شده بود و سنگ‌ها از آسمان می‌باریدند!', val: 0, cam: [0, 1.5, 9.5], look: [0, 0, 0], labels: [[0, 2.9, 0, 'هادئن']] },
      { t: 'اقیانوس و اولین زندگی', d: 'زمین سرد شد، بخار به باران تبدیل شد و اقیانوس‌ها پُر شدند. در همین آب‌ها نخستین موجودات زنده پیدا شدند: میکروب‌هایی که با چشم دیده نمی‌شدند.', val: 20, cam: [1.5, 2, 8], look: [0, 0, 0], labels: [[0, 2.9, 0, 'آرکئن']] },
      { t: 'زمینِ گلوله‌برفی', d: 'حدود ۷۰۰ میلیون سال پیش زمین آن‌قدر سرد شد که یخ تقریباً همه‌جا را پوشاند. گاز آتش‌فشان‌ها کم‌کم زمین را گرم کرد و یخ‌ها آب شدند.', val: 40, cam: [-1.5, 1, 8.5], look: [0, 0, 0], labels: [[0, 2.9, 0, 'پروتروزوئیک']] },
      { t: 'پانگه‌آ، قارهٔ یکپارچه', d: 'حدود ۲۵۰ میلیون سال پیش بیشتر خشکی‌ها به هم چسبیده بودند و قارهٔ بزرگی به نام «پانگه‌آ» ساخته بودند. می‌شد پیاده از آفریقا به آمریکا رفت!', val: 60, cam: [0, 1.2, 8], look: [0, 0, 0], labels: [[0, 2.9, 0, 'پانگه‌آ']] },
      { t: 'قاره‌ها از هم جدا می‌شوند', d: 'پانگه‌آ شکست و اقیانوس اطلس میان تکه‌هایش باز شد. این همان وقتی است که دایناسورها بر خشکی‌ها راه می‌رفتند. لغزنده را عقب و جلو ببر و پازل را ببین.', val: 80, cam: [0, 1.6, 8], look: [0, 0, 0], labels: [[0, 2.9, 0, 'دوران دایناسورها']] },
      { t: 'امروز، در آخرین لحظه', d: 'اگر همهٔ عمر زمین یک شبانه‌روز بود، دایناسورها حدود یازده شب می‌آمدند و انسان فقط چند ثانیه پیش از نیمه‌شب! قاره‌ها هنوز هم در حرکت‌اند.', val: 100, cam: [1, 2, 8], look: [0, 0, 0], labels: [[0, 2.9, 0, 'امروز']] },
    ],
    quiz: { q: 'نام قارهٔ یکپارچهٔ قدیمی چه بود؟', a: ['پانگه‌آ', 'آتلانتیس', 'اقیانوسیه'], why: 'پانگه‌آ در زبان یونانی یعنی «همهٔ زمین».' },
    update(dt, t, s) {
      const a = age(s.val);
      if (Math.abs(s.val - last) > .25) {
        last = s.val; hell = smooth(3900, 4400, a);
        globe.paint({ molten: hell, real: a > 420 ? .15 + .3 * smooth(3800, 1500, a) : 1, drift: smooth(-20, 210, a), ice: a > 420 ? .97 * Math.exp(-(((a - 700) / 160) ** 2)) : a > 60 ? 0 : .06, green: smooth(450, 330, a) });
        globe.material.emissive.set('#ff4a10'); globe.material.emissiveIntensity = hell * .3;
      }
      spin += (s.val > 50 ? (lerp(lerp(-1.7, -1.25, smooth(60, 80, s.val)), -2.1, smooth(80, 100, s.val)) + .3 * Math.sin(t * .25) - spin) * dt * 1.2 : dt * .16); if (s.val <= 50 && spin > 3.14) spin -= 6.283;
      globe.rotation.y = spin; moon.position.set(Math.cos(t * .15) * 4.6, .8, Math.sin(t * .15) * 4.6 - 1); moon.visible = a < 4450;
      rocks.tick(dt, t);
    },
  };
}
