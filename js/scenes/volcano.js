import { THREE, terrain, swarm, stream, forest, ball, cyl, glow, mat, group, mesh, noise, smooth, lerp, clamp, rnd, reseed, rumble, fa, lawn } from '../kit.js';

export default function volcano() {
  reseed(11);
  const g = group();
  const h = (x, z) => {
    const r = Math.hypot(x, z), cone = 3.7 * Math.exp(-Math.pow(r / 1.95, 1.35)), crater = .75 * Math.exp(-Math.pow(r / .36, 4));
    return .12 + cone - crater + .1 * noise(x * 1.4, z * 1.4) * smooth(.3, 1.2, r) + .12 * noise(x * .6 + 5, z * .6);
  };
  let fertile = 0;
  const color = (x, z, y, s) => {
    const r = Math.hypot(x, z) + noise(x * 2, z * 2) * .3;
    if (y > 2.5) return '#4b3a3f';
    if (y > 1.25) return r % .8 < .4 ? '#6e5148' : '#7d5c4e';
    if (y > .75 && !fertile) return '#94754f';
    return noise(x * 1.5, z * 1.5) > 0 ? '#7db84d' : '#69a845';
  };
  const layers = [['#5b4034', 1], ['#8d5a41', .86], ['#b8734a', .68], ['#7a4a45', .5], ['#5a3640', .27]];
  const o = { h, color, layers, base: -3.4, wiggle: .14 };
  g.add(terrain({ ...o, z0: -4, z1: 0, nx: 60, nz: 26 }), terrain({ ...o, x0: -5, x1: 0, z0: 0, z1: 4, nx: 30, nz: 26 }), lawn(h, { z0: -3.9, z1: 3.9, n: 460, color: '#6fae48', size: .6, ok: (x, z, y) => y < .7 && (z < 0 || x < -.1) }));

  const magma = mat('#ff6a1f', { emissive: '#ff4a10', emissiveIntensity: .85, roughness: .6 });
  const chamber = ball(1, magma, 0, -2.05, 0, 3); chamber.scale.set(1.75, .8, 1.75);
  const pipe = cyl(.2, .34, 1, mat('#3a2228'), 0, 0, 0); pipe.scale.y = 4.2; pipe.position.y = .55;
  const lava = cyl(.215, .355, 1, magma, 0, 0, 0);
  const pool = ball(.36, magma, 0, 2.95, 0, 2); pool.scale.y = .3;
  g.add(chamber, pipe, lava, pool);

  const angles = [[2.35, 3.5], [2.9, 3.1], [1.85, 2.9], [-.35, 3.2], [-2.4, 3]];
  const lavaMat = mat('#ff5a14', { emissive: '#ff3c00', emissiveIntensity: .9 });
  const flows = angles.map(([a, len], k) => {
    const pts = [];
    for (let i = 0; i <= 14; i++) { const r = .3 + len * i / 14, b = a + .16 * Math.sin(i * .8 + k); pts.push([Math.cos(b) * r, h(Math.cos(b) * r, Math.sin(b) * r) + .02, Math.sin(b) * r]); }
    const s = stream(pts, .13 + .03 * (k % 2), lavaMat); g.add(s); return s;
  });

  const trees = []; for (let i = 0; i < 70; i++) { const x = rnd(-4.7, 4.7), z = rnd(-3.8, 3.7), r = Math.hypot(x, z); if (r > 3.1 && !(x > -.2 && z > -.2)) trees.push([x, h(x, z), z, rnd(.6, 1.1)]); }
  g.add(forest(trees));
  const young = []; for (let i = 0; i < 60; i++) { const a = rnd(1.65, 4.6), r = rnd(1.5, 3); young.push([Math.cos(a) * r, h(Math.cos(a) * r, Math.sin(a) * r), Math.sin(a) * r, rnd(.4, .75)]); }
  const sprouts = forest(young, '#79b845', 'round'); sprouts.set(() => 0); g.add(sprouts);

  let power = 0, val = 0, prog = 0, cool = 0, boom = false;
  const bubbles = swarm({ n: 26, color: '#ffd77a', size: .09, material: glow('#ffd77a'),
    init: p => { const a = rnd(6.28), r = rnd(1.3); p.x0 = Math.cos(a) * r; p.z0 = Math.sin(a) * r; p.u = rnd(1); p.v = rnd(.15, .4); },
    step: (p, dt) => { p.u = (p.u + dt * p.v * (.3 + val / 70)) % 1; const k = 1 - smooth(.2, .55, p.u); p.x = p.x0 * k + .22 * (1 - k); p.z = p.z0 * k + .22 * (1 - k); p.y = lerp(-2.5, lerp(-1.4, 2.4, clamp(val / 70)), p.u); p.s = val > 20 ? Math.sin(p.u * 3.14) : 0; } });
  const fountain = swarm({ n: 150, size: .11, material: glow('#ff7a1c'),
    init: p => { p.s = 0; p.life = 0; p.wait = rnd(2); },
    step: (p, dt) => {
      p.life -= dt;
      if (p.life <= 0) { p.s = 0; if (power < .05 || Math.random() > power * .12) { p.y = -9; return; } const a = Math.random() * 6.28, v = Math.random(); p.x = 0; p.y = 2.95; p.z = 0; p.vx = Math.cos(a) * v * 1.5; p.vz = Math.sin(a) * v * 1.5; p.vy = (3 + Math.random() * 3) * (.5 + power * .6); p.life = 2; p.k = .5 + Math.random(); p.c = Math.random() > .5 ? '#ffb52e' : '#ff5a14'; }
      p.vy -= 6 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.s = p.k;
      if (p.y < h(p.x, p.z) - .1 && p.vy < 0) p.life = 0;
    } });
  const ash = swarm({ n: 130, size: .42, material: mat('#6d6670', { roughness: 1 }), shadow: true,
    init: p => { p.u = rnd(1); p.a = rnd(6.28); p.k = rnd(.6, 1.2); p.s = 0; p.on = 0; p.c = ['#5c5561', '#77707c', '#8d8791'][p.i % 3]; },
    step: (p, dt, t) => { p.u += dt * (.1 + .14 * power); if (p.u >= 1) { p.u = 0; p.on = power > .1 ? 1 : 0; } const w = .12 + p.u * p.u * 1.5; p.x = Math.cos(p.a + t * .1) * w + p.u * p.u * 1.2; p.z = Math.sin(p.a + t * .1) * w; p.y = 3.1 + p.u * 3.2; p.s = p.on * p.k * smooth(0, .15, p.u) * (1 - smooth(.8, 1, p.u)) * (.5 + p.u); } });
  g.add(bubbles, fountain, ash);
  const cooled = new THREE.Color('#3b2d33'), hot = new THREE.Color('#ff5a14');

  return {
    g, home: [7.5, 5.2, 9.5],
    range: { label: 'فشار ماگما', min: 0, max: 100, fmt: v => fa(v) + '٪', low: 'آرام', high: 'انفجاری' },
    steps: [
      { t: 'آشپزخانهٔ داغ زیر کوه', d: 'چند کیلومتر زیر پای ما، سنگ آن‌قدر داغ است که ذوب می‌شود. به سنگِ ذوب‌شده «ماگما» می‌گویند. ماگما در یک انبار بزرگ به نام اتاقک ماگما جمع می‌شود.', val: 10, cam: [6, 1.2, 8], look: [0, -.8, 0], labels: [[0, -1.35, 1.2, 'اتاقک ماگما'], [.4, 1, .3, 'دودکش'], [0, 3.2, 0, 'دهانه']] },
      { t: 'حباب‌ها فشار می‌آورند', d: 'ماگما از سنگ‌های دور و برش سبک‌تر است، پس بالا می‌آید. گازهای درونش هم حباب می‌سازند، درست مثل نوشابه‌ای که تکانش داده باشی. لغزنده را جلو ببر و بالا آمدن ماگما را ببین.', val: 52, cam: [5, 2.2, 6.5], look: [0, .4, 0], labels: [[.4, -.6, .4, 'حباب‌های گاز']] },
      { t: 'فوران!', d: 'وقتی فشار از زور سنگ‌ها بیشتر شود، ماگما از دهانه بیرون می‌پرد. از این لحظه اسمش «گدازه» است. خاکستر و گاز هم ممکن است چند کیلومتر بالا بروند.', val: 95, cam: [7.5, 4, 10], look: [0, 1.9, 0], labels: [[1.4, 5.4, 0, 'ابر خاکستر'], [-.9, 3.6, .6, 'گدازه']] },
      { t: 'رود آتش', d: 'گدازه با دمای حدود ۷۰۰ تا ۱۲۰۰ درجه از دامنه پایین می‌ریزد. گدازهٔ رقیق تند می‌دود و گدازهٔ غلیظ آهسته می‌خزد.', val: 82, cam: [-7.5, 5.5, 7.5], look: [-.8, .9, .6], labels: [[-2.1, 1.1, 2, 'رود گدازه']] },
      { t: 'کوه بلندتر، خاک بهتر', d: 'گدازه سرد و سنگ می‌شود و هر فوران لایه‌ای تازه روی کوه می‌گذارد. سال‌ها بعد، همین سنگ‌ها خاکی پر از مواد غذایی می‌سازند و جنگل برمی‌گردد.', val: 8, cam: [-7, 4.5, 9], look: [-.5, .7, .5], labels: [[-2.1, 1.2, 1.9, 'گدازهٔ سردشده']] },
    ],
    quiz: { q: 'وقتی ماگما از دهانه بیرون می‌آید، اسمش چه می‌شود؟', a: ['گدازه', 'خاکستر', 'مرجان'], why: 'زیر زمین «ماگما» است و روی زمین «گدازه».' },
    update(dt, t, s) {
      val = s.val; power += (smooth(62, 88, val) - power) * dt * 2;
      if (power > .5 && !boom) { boom = true; rumble(3.5, .5); } if (power < .2) boom = false;
      const top = lerp(-1.6, 2.95, clamp(val / 68)); lava.scale.y = Math.max(.05, top + 1.7); lava.position.y = (top - 1.7) / 2;
      pool.visible = val > 62; const b = 1 + Math.sin(t * 2.2) * .02 * (1 + val / 40); chamber.scale.set(1.75 * b, .8 * b * (1 + val / 700), 1.75 * b);
      if (s.step < 2 && power < .1) prog = Math.max(0, prog - dt * .8); else if (power > .3) prog = Math.min(1, prog + dt * .14 * power);
      if (s.step === 4 && prog < .9) prog = Math.min(1, prog + dt * .7);
      flows.forEach((f, i) => f.grow(clamp(prog * (1.25 - i * .06))));
      cool += ((s.step === 4 && power < .2 ? 1 : 0) - cool) * dt * .7;
      lavaMat.color.copy(hot).lerp(cooled, cool); lavaMat.emissiveIntensity = .9 * (1 - cool);
      sprouts.set(i => smooth(.45 + (i % 7) * .05, .95, cool));
      g.position.x = power * Math.sin(t * 47) * .018 * s.motion;
      bubbles.tick(dt, t); fountain.tick(dt, t); ash.tick(dt, t);
    },
  };
}
