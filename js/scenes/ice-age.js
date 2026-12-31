import { THREE, terrain, swarm, forest, group, cyl, cone, glow, child, noise, smooth, lerp, rnd, reseed, tone, fa, Beast, house, scatter } from '../kit.js';

export const needs = ['mammoth', 'rock'];

export default function iceAge() {
  reseed(109);
  const g = group(); let ice = 1, tt = 0, seen = -9, fire = 0;
  // چپ: یخسار، وسط: دشت، راست: دریا و جزیره
  const h = (x, z) => { const s = smooth(1.6, 3, x + .35 * noise(z, 3)), isle = 1.3 * Math.exp(-((x - 5.9) ** 2 / .8 + (z + .6) ** 2 / 2.2)); return .22 + .1 * noise(x * .9, z * .9) - .95 * s + isle + .7 * smooth(-2.2, -3.6, z) * (1 - s) * (1 + .5 * noise(x * .8, 2)); };
  const seaY = () => lerp(-.12, -1, ice);
  const land = terrain({ x0: -6.5, x1: 6.5, nx: 84, nz: 44, base: -2, h, color: (x, z, y) => { if (y < -.2) return ice > .5 ? '#a99a6a' : '#e0c288'; const n = noise(x * 1.6, z * 1.6), snow = ice * 1.5 - .55 + n * .5 - .1 * (x + 3); if (snow > .35) return '#ffffff'; return ice > .4 ? (n > 0 ? '#b9ad68' : '#a7a05e') : n > 0 ? '#84bf52' : '#6fae48'; }, layers: [['#7b5a42', 1], ['#a98058', .74], ['#6d5663', .4]] });
  const sea = terrain({ x0: 1.2, x1: 6.485, z0: -3.485, z1: 3.485, nx: 26, nz: 20, base: -1.6, h: (x, z) => seaY() + .03 * Math.sin(x * 3 + tt * 1.7) + .025 * Math.sin(z * 4 + tt), color: () => '#2f9fdc', layers: [['#2389c6', 1]], material: { transparent: true, opacity: .84, roughness: .3 } });
  const front = () => lerp(-7.6, -2.6, ice);
  const sheet = terrain({ x0: -6.49, x1: -1.6, z0: -3.49, z1: 3.49, nx: 40, nz: 36, base: -.4, vary: .13, h: (x, z) => { const f = front() + .3 * noise(z * 1.3, 4); return x > f ? -.3 : .1 + 2.7 * Math.pow(smooth(f, f - 3.4, x), .55) * lerp(.4, 1, ice) + .06 * noise(x * 3, z * 3); }, color: (x, z, y, s) => s > .35 ? '#9fd6f0' : '#f6fcff', layers: [['#e3f5fd', 1], ['#a9dcf2', .72], ['#74bfe4', .35]], material: { roughness: .4 } });
  g.add(land, sea, sheet);
  // مادر، خواهر و بچه دور دشت راه می‌روند؛ یکی هم کنار یخ ایستاده است
  const herd = [[.54, 1.5], [.36, .62], [.47, -.55], [.45, null]].map(([s, a]) => { const m = new Beast('mammoth'); m.u = { a, s, v: 0 }; m.traverse(o => { o.userData.beast = m; }); g.add(m); return m; });
  const PX = -.25, PZ = 1.15, RX = 1.75, RZ = 1.05, lab = [[.4, 2.05, .9, 'ماموت پشمالو'], [-1.1, 1.1, 2.1, 'بچه‌ماموت']], fireAt = new THREE.Vector3(1, .8, -1.65); let lap = 0;
  // اردوگاه
  const camp = group(), tent = cone(.7, 1.15, '#b98a5b', 0, .57, 0, 7); camp.add(tent, cone(.22, .5, '#5b3a29', 0, .25, .52, 5)); for (let i = 0; i < 5; i++) camp.add(cyl(.02, .02, .4, '#6b4a35', Math.cos(i * 1.26) * .06, 1.25, Math.sin(i * 1.26) * .06, 5)); camp.position.set(.1, h(.1, -2), -2.05); g.add(camp);
  const people = [['#9a6a41', .95, -1.35], ['#7a4a2c', 1.35, -1.85], ['#b98a5b', .7, -1.75]].map(([c, x, z], i) => { const p = child(c, x, h(x, z), z, i === 2 ? .6 : .85); p.rotation.y = [-.4, -1.2, .7][i]; g.add(p); return p; });
  const flames = swarm({ n: 30, size: .062, geo: new THREE.SphereGeometry(1, 10, 8).translate(0, .4, 0).scale(.8, 1.5, .8), material: glow('#ff8a1f'), init: p => { p.a = rnd(6.28); p.v = rnd(1); p.c = p.i % 2 ? '#ffd23e' : '#ff6a1f'; }, step: (p, dt, t) => { p.x = 1 + Math.cos(p.a) * .09; p.z = -1.65 + Math.sin(p.a) * .09; const u = (t * 1.6 + p.v) % 1; p.y = h(1, -1.65) + .05 + u * .42; p.x += .03 * Math.sin(t * 7 + p.i) * u; p.s = fire * (1 - u) * (1.25 - .5 * u); } }); g.add(flames);
  const pines = []; for (let i = 0; i < 90; i++) { const x = rnd(-6.2, 1.5), z = rnd(-3.3, 3.3); if (Math.hypot(x - .5, z + 1.8) > 1.1) pines.push([x, h(x, z), z, rnd(.45, .85)]); } const wood = forest(pines); g.add(wood);
  const town = [[-4.4, 1.2, '#e4572e'], [-3.4, 2.3, '#3f7fbf'], [-5.2, 2.5, '#e4a12e']].map(([x, z, c]) => { const q = house(x, h(x, z), z, 1, '#fff3dc', c); g.add(q); return q; });
  g.add(scatter('rock', [[-1.9, h(-1.9, 2.9), 2.9, .2], [1.7, h(1.7, 2.6), 2.6, .26], [2, h(2, -.6), -.6, .2], [-.9, h(-.9, -2.7), -2.7, .3]], { rock: '#a59a92' }, { vary: ['rock'] }));
  const snow = swarm({ n: 160, size: .04, material: glow('#ffffff'), init: p => { p.x = rnd(-6.3, 3); p.z = rnd(-3.3, 3.3); p.u = rnd(1); }, step: (p, dt, t) => { p.u = (p.u + dt * .2) % 1; p.y = 4.6 * (1 - p.u) + .2; p.x += dt * .3; if (p.x > 3.4) p.x = -6.3; p.s = p.i / 160 < ice * 1.1 ? 1 : 0; } }); g.add(snow);
  const roar = m => { m.roar = 1.3; tone(240, 520, .9, .14, 'sawtooth'); };
  return {
    g, home: [1, 5, 13.5],
    range: { label: 'چند سال پیش؟', min: 0, max: 20, step: .1, fmt: v => 20 - v < .15 ? 'امروز' : fa(20 - v) + ' هزار سال پیش', low: 'اوج یخبندان', high: 'امروز' },
    action: { label: 'ماموت را صدا بزن!', run: () => herd.filter(m => m.visible).forEach(roar), name: () => ice > .25 ? 'ماموت را صدا بزن!' : 'ماموت‌ها رفته‌اند' },
    tap: o => o.userData.beast && roar(o.userData.beast), hint: 'روی ماموت‌ها بزن!',
    steps: [
      { t: 'دیواری از یخ', d: 'حدود ۲۰ هزار سال پیش، یخی به کلفتی دو تا سه کیلومتر بخش بزرگی از آمریکای شمالی و اروپا را پوشانده بود. میانگین دمای زمین حدود ۵ تا ۶ درجه از امروز کمتر بود.', val: 0, cam: [-1, 4.6, 12], look: [-1.8, .8, 0], labels: [[-4.6, 3.1, 0, 'یخسار'], [1.9, .6, 2.6, 'دشت سرد']] },
      { t: 'غولِ پشمالو', d: 'ماموت برای سرما ساخته شده بود: دو لایه مو، چربی کلفت و گوش‌های کوچک. با عاج خمیده‌اش شاید برف را کنار می‌زد تا علف پیدا کند.', val: 1, cam: [2,2,8.2], look: [-.1,.9,.8], labels: lab },
      { t: 'آدم‌ها چه می‌کردند؟', d: 'مردم گروهی زندگی می‌کردند، از پوست لباس و چادر می‌ساختند، دور آتش قصه می‌گفتند و روی دیوار غارها نقاشی می‌کشیدند.', val: 3, cam: [3.7, 1.5, -.2], look: [.5, .65, -1.8], labels: [[.1, 1.75, -2.05, 'چادر پوستی']] },
      { t: 'پلی که دیگر نیست', d: 'آن‌همه آب که یخ زده بود، سطح دریا را حدود ۱۲۰ متر پایین‌تر برده بود. بعضی سرزمین‌ها به هم وصل شدند و جانوران و آدم‌ها از روی همین پل‌ها به قاره‌های تازه رفتند.', val: 2, cam: [5,4.6,12], look: [3,-.2,0], labels: [[3.6, -.3, .4, 'پل خشکی'], [5.9, 1.2, -.6, 'سرزمین تازه']] },
      { t: 'یخ‌ها رفتند', d: 'از حدود ۱۹ هزار سال پیش زمین گرم‌تر شد، یخسارها آب شدند و دریا بالا آمد. ماموت‌ها کم‌کم ناپدید شدند؛ هم گرم شدن هوا و هم شکار در آن نقش داشت. لغزنده را عقب ببر تا برگردند.', val: 20, cam: [1, 5.2, 13], look: [0, .3, 0], labels: [[3.8, .3, .8, 'پل زیر آب رفت']] },
    ],
    quiz: { q: 'چرا در عصر یخبندان سطح دریا پایین‌تر بود؟', a: ['چون آبِ زیادی به‌شکل یخ روی خشکی بود', 'چون ماموت‌ها آب را خورده بودند', 'چون باران شورتر بود'], why: 'یخسارها آب را روی خشکی نگه داشته بودند. وقتی آب شدند، دریا بالا آمد.' },
    update(dt, t, s) {
      tt = t; const ago = 20 - s.val; ice += (smooth(6, 18.5, ago) - ice) * dt * 1.4;
      if (Math.abs(ice - seen) > .008) { seen = ice; land.refresh(); sheet.refresh(); wood.set((i, p) => (p[0] < front() + .4 ? 0 : 1) * (1 - smooth(.25, .7, ice) * (i % 9 ? 1 : .3))); const now = 1 - smooth(.02, .15, ice); town.forEach(q => { q.scale.setScalar(Math.max(.01, now)); }); }
      sea.refresh(); sheet.visible = ice > .03; fire = smooth(.35, .6, ice); camp.visible = fire > .05; camp.scale.setScalar(Math.max(.01, fire)); people.forEach((p, i) => { p.visible = fire > .05; p.position.y = h(p.position.x, p.position.z); });
      const walk = herd[0].roar > 0 || herd[1].roar > 0 || herd[2].roar > 0 ? 0 : .30 * (.3 + .7 * smooth(-.4, .1, Math.sin(t * .27))); lap += (walk - lap) * (1 - Math.exp(-dt * 2));
      herd.forEach((m, i) => {
        const u = m.u, live = smooth(.18 + i * .05, .34 + i * .06, ice); m.visible = live > .02; if (!m.visible) return; m.scale.setScalar(u.s * Math.max(.02, live));
        if (u.a === null) { m.position.set(-1.75, h(-1.75, -.75), -.75); m.rotation.y = -.35; }
        else {
          u.a -= lap * dt / Math.hypot(RX * Math.sin(u.a), RZ * Math.cos(u.a)); const x = PX + RX * Math.cos(u.a), z = PZ + RZ * Math.sin(u.a), want = Math.atan2(RZ * Math.cos(u.a), RX * Math.sin(u.a)); m.position.set(x, h(x, z), z);
          if (!u.go) { m.rotation.y = want; u.go = 1; } m.rotation.y += Math.atan2(Math.sin(want - m.rotation.y), Math.cos(want - m.rotation.y)) * (1 - Math.exp(-dt * 4)); if (i < 2) { lab[i][0] = x; lab[i][1] = m.position.y + (i ? 1.35 : 1.95); lab[i][2] = z; }
        }
        m.live(dt, t, { ground: h, gaze: i === 1 ? herd[0].position : null });
      });
      flames.tick(dt, t); snow.tick(dt, t);
    },
  };
}
