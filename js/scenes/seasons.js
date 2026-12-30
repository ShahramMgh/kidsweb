import { THREE, group, ball, cyl, mat, glow, mesh, forest, swarm, flow, rnd, reseed, fa } from '../kit.js';
import { makeGlobe, sunBall, ll } from '../globe.js';

const MONTHS = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];
const month = d => MONTHS[d < 186 ? Math.floor(d / 31) : Math.min(11, 6 + Math.floor((d - 186) / 30))];
const SEASON = d => ['بهار', 'تابستان', 'پاییز', 'زمستان'][d < 93 ? 0 : d < 186 ? 1 : d < 276 ? 2 : 3];

export default function seasons() {
  reseed(71);
  const g = group(), R = 4.3, at = (d, r = R) => { const a = (d - 93) / 365 * Math.PI * 2; return [Math.cos(a) * r, 0, -Math.sin(a) * r]; };
  const sun = sunBall(1.05); sun.castShadow = false; g.add(sun);
  const orbit = new THREE.Mesh(new THREE.TorusGeometry(R, .02, 6, 120), glow('#8e95e8')); orbit.rotation.x = Math.PI / 2; g.add(orbit);
  // محور همیشه رو به یک سو کج است
  const earth = makeGlobe(.95, 30), spin = group(earth), tilt = group(spin, cyl(.03, .03, 2.9, glow('#ffffff'), 0, 0, 0)); tilt.rotation.z = .41; g.add(tilt);
  earth.traverse(o => { o.castShadow = o.receiveShadow = false; });
  const pin = ball(.07, glow('#ff3d2e'), 0, 0, 0, 1); pin.position.copy(ll(33, 53, 1.02)); spin.add(pin); earth.rotation.y = 0;
  // چهار باغچه: یک درخت در چهار فصل
  const isle = (d, crown, ground, kind) => { const [x, , z] = at(d, 6.7), q = group(cyl(.95, .75, .4, ground, 0, -.2, 0, 9), cyl(.07, .11, .8, '#7a4a2c', 0, .4, 0, 7)); if (crown) for (const [a, b, c, r] of [[0, 1.15, 0, .5], [.36, .95, .1, .34], [-.36, .98, -.05, .36], [.05, .95, .35, .32]]) q.add(ball(r, crown, a, b, c, 1)); else for (const [r, h] of [[.7, .5], [-.75, .55], [.25, .6], [-.3, .5]]) { const b = cyl(.025, .05, h, '#7a4a2c', Math.sin(-r) * h * .5, .8 + h * .4, 0, 6); b.rotation.z = r; q.add(b); } q.position.set(x, -.6, z); q.kind = kind; g.add(q); return q; };
  isle(46, '#ff9fc0', '#7db84d'); isle(139, '#3f9b57', '#69a845'); isle(231, '#e8792a', '#c9a05a'); isle(320, null, '#f4fbff');
  const petals = [[46, '#ffc3d8'], [231, '#f2a02e'], [320, '#ffffff']].map(([d, c]) => { const [x, , z] = at(d, 6.7); const s = swarm({ n: 22, size: .05, material: glow(c), init: p => { p.x0 = rnd(-.8, .8); p.z0 = rnd(-.8, .8); p.u = rnd(1); }, step: (p, dt, t) => { p.u = (p.u + dt * .16) % 1; p.x = x + p.x0 + .15 * Math.sin(t + p.i); p.z = z + p.z0; p.y = 1.2 - p.u * 1.7; p.s = Math.sin(p.u * 3.14); } }); g.add(s); return s; });
  let rays = null, rayDay = -99;
  return {
    g, home: [0, 8, 13], space: true, sunFrom: [10, 0, 0], ambient: 1.7,
    range: { label: 'سفر زمین در یک سال', min: 0, max: 364, fmt: v => month(v), low: 'نوروز', high: 'پایان اسفند' },
    readout: s => ['در ایران', SEASON(s.val)],
    steps: [
      { t: 'زمین کج است!', d: 'میله‌ای خیالی از قطب شمال تا قطب جنوب بگذران؛ نامش «محور زمین» است. این محور حدود ۲۳ درجه کج است و در تمام سال به یک سو نگاه می‌کند. راز فصل‌ها همین است.', val: 10, cam: [2,4,13.5], look: [0,-.2,1.2], labels: [[-.6, 1.55, 4.3, 'محور زمین'], [0, 1.25, 0, 'خورشید']] },
      { t: 'نوروز: روز و شب برابر', d: 'در نوروز هیچ‌کدام از دو نیم‌کره به سمت خورشید خم نشده است. روز و شب تقریباً هم‌اندازه می‌شوند و در ایران بهار آغاز می‌شود. نقطهٔ سرخ روی کره ایران است.', val: 0, cam: [2,9,16], look: [.6,-.3,.6], labels: [[...at(46, 6.7).map((v, i) => i === 1 ? 1.4 : v), 'بهار']] },
      { t: 'تابستان: خم به سوی خورشید', d: 'حالا نیم‌کرهٔ شمالی به سمت خورشید خم شده است. نور مستقیم‌تر می‌تابد و روزها بلندتر است، پس هوا گرم می‌شود. بلندترین روز سال اول تیر است.', val: 93, cam: [5,7,15.5], look: [2,-.2,.4], labels: [[...at(139, 6.7).map((v, i) => i === 1 ? 1.3 : v), 'تابستان'], [R, 1.6, 0, 'شمال رو به خورشید']] },
      { t: 'پاییز: دوباره برابر', d: 'زمین نیمی از راه را رفته است. روز و شب دوباره برابر می‌شوند، ولی از این به بعد شب‌ها بلندتر می‌شوند و برگ‌ها رنگ عوض می‌کنند.', val: 186, cam: [-2,9,15.5], look: [-.6,-.4,-.4], labels: [[...at(231, 6.7).map((v, i) => i === 1 ? 1.4 : v), 'پاییز']] },
      { t: 'زمستان: رو برگردانده', d: 'نیم‌کرهٔ شمالی از خورشید رو برگردانده است. نور کج می‌تابد و روز کوتاه است. جالب اینکه زمین در دی‌ماه از همیشه به خورشید نزدیک‌تر است! پس فصل‌ها کارِ فاصله نیست.', val: 276, cam: [-5,7,15.5], look: [-2,-.2,.4], labels: [[...at(320, 6.7).map((v, i) => i === 1 ? .9 : v), 'زمستان'], [-R, 1.6, 0, 'شمال رو به بیرون']] },
      { t: 'آن طرف دنیا برعکس است', d: 'وقتی ما برف‌بازی می‌کنیم، بچه‌های استرالیا در ساحل‌اند! نیم‌کرهٔ جنوبی درست همان وقت به سمت خورشید خم شده است. لغزنده را بکش و یک سال کامل را بگرد.', val: 330, cam: [0,11,16.5], look: [0,-.6,.2], labels: [] },
    ],
    quiz: { q: 'چرا فصل‌ها عوض می‌شوند؟', a: ['چون محور زمین کج است', 'چون زمین از خورشید دور و نزدیک می‌شود', 'چون خورشید خاموش و روشن می‌شود'], why: 'کج بودن محور باعث می‌شود هر نیم‌کره بخشی از سال نور بیشتری بگیرد.' },
    update(dt, t, s) {
      const [x, , z] = at(s.val); tilt.position.set(x, 0, z); spin.rotation.y += dt * .5; sun.scale.setScalar(1 + .02 * Math.sin(t * 2));
      this.sunFrom = [-x * 3, 0, -z * 3];
      if (Math.abs(s.val - rayDay) > 6) { rayDay = s.val; if (rays) { g.remove(rays); rays.dispose(); } rays = flow([[x * .3, 0, z * .3], [x * .74, 0, z * .74]], { n: 4, color: '#ffd84a', size: .1, speed: .4 }); rays.tick(1, 1); g.add(rays); }
      rays.tick(dt, 1); petals.forEach(p => p.tick(dt, t));
    },
  };
}
