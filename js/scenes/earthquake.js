import { THREE, terrain, house, forest, child, box, ball, glow, mat, group, mesh, flow, noise, smooth, lerp, clamp, rnd, reseed, rumble, fa } from '../kit.js';

export default function earthquake() {
  reseed(3);
  const g = group(), D = .8;
  const h = (x, z) => .15 + .12 * noise(x * .7, z * .7) + 1.1 * Math.exp(-((x - 3.6) ** 2 + (z + 2.6) ** 2) / 1.6) + .8 * Math.exp(-((x + 4) ** 2 + (z + 2.4) ** 2) / 1.3);
  const road = z => z > .42 && z < 1.12;
  const color = (x, z, y) => road(z) ? (z > .7 && z < .84 && Math.floor(x * 2.6 + 50) % 2 ? '#ffe9a6' : '#5b5f6b') : y > .85 ? '#a98a6a' : noise(x * 1.7, z * 1.7) > 0 ? '#84bf52' : '#72b048';
  let load = 0, slip = 0, wave = 0, tw = 0, amp = 0;
  const shift = x => { const s = x < 0 ? 1 : -1; return s * D * (load * Math.pow(Math.min(1, Math.abs(x) / 3.6), .8) * (1 - slip) + slip * load); };
  const rip = (x, z) => { if (amp < .005) return 0; const r = Math.hypot(x, z - 1.5), f = tw * 4.2; return amp * Math.sin(r * 4.2 - tw * 15) * Math.exp(-Math.pow((r - f + 1.1) / 1.5, 2)); };
  const warp = v => { const x = v.x; if (v.y > -2.9) v.y += rip(v.x, v.z) * smooth(-3, 0, v.y); v.z += shift(x); };
  const o = { h, color, base: -3, nx: 26, nz: 50, warp, layers: [['#80543a', 1], ['#c08552', .88], ['#e0ad6c', .72], ['#9c5f4a', .58], ['#6e4652', .3]] };
  const side = x => v => { v.x = x; return v; };
  const A = terrain({ ...o, x0: -5, x1: -.015, warp: v => { warp(v); } }), B = terrain({ ...o, x0: .015, x1: 5 });
  g.add(A, B);
  const things = [];
  const place = (ob, x, z) => { ob.userData.at = [x, z]; things.push(ob); g.add(ob); };
  for (const [x, z, s, c] of [[-3.6, 2.2, 1.1, '#e4572e'], [-2.2, -.4, 1, '#3f7fbf'], [-3.9, -.6, 1.15, '#e4a12e'], [2.3, 2.3, 1.1, '#3f7fbf'], [3.7, 1.9, 1, '#e4572e'], [2.6, -.5, 1.1, '#8d5fb0'], [4, -.7, 1, '#e4a12e'], [-1.5, 2.6, .9, '#8d5fb0']]) place(house(0, 0, 0, s, '#fff3dc', c), x, z);
  for (let i = 0; i < 26; i++) { const x = rnd(-4.7, 4.7), z = rnd(-3.2, -1.4); if (Math.abs(x) > .4) place(forest([[0, 0, 0, rnd(.7, 1.1)]]), x, z); }
  const tower = group(box(.75, 2, .75, '#f4d9c0', 0, 1, 0)); for (let i = 0; i < 5; i++) tower.add(box(.77, .16, .55, '#3f8fc0', 0, .3 + i * .37, 0)); place(tower, 1.1, -1);
  const focus = ball(.17, glow('#fff04a'), 0, -1.7, 3.5); g.add(focus);
  const rings = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, .035, 6, 48), glow('#fff04a', { transparent: true })); m.position.set(0, -1.7, 3.62); g.add(m); return m; });
  const arrowsL = flow([[-1.1, .75, -3], [-1.1, .75, 3]], { n: 8, color: '#ffffff', size: .15 }), arrowsR = flow([[1.6, .75, 3], [1.6, .75, -3]], { n: 8, color: '#ffffff', size: .15 });
  g.add(arrowsL, arrowsR);
  // میز پناهگاه
  const table = group(box(1.5, .1, 1, '#b9773f', 0, .86, 0)); for (const [x, z] of [[-.65, -.4], [.65, -.4], [-.65, .4], [.65, .4]]) table.add(box(.1, .86, .1, '#935a2c', x, .43, z));
  const kid = child('#e4572e', 0, 0, .05, .95); kid.scale.y = .8; table.add(kid); table.visible = false; place(table, -2.7, 2.7); table.scale.setScalar(.01);
  let quake = 0, tableS = 0, last = 0;
  const go = s => { quake = 1; tw = 0; load = Math.max(load, .75); amp = lerp(.02, .3, smooth(4, 8, s.val)); rumble(3, lerp(.15, .6, (s.val - 4) / 4)); };
  return {
    g, home: [5.5, 5, 10],
    range: { label: 'بزرگی زلزله', min: 4, max: 8, step: .1, fmt: v => fa(v, 1), low: 'خفیف', high: 'خیلی شدید' },
    action: { label: 'بلرزان!', run: go },
    steps: [
      { t: 'زمین یک پازل است', d: 'پوستهٔ زمین از تکه‌های غول‌پیکری به نام «صفحه» ساخته شده که آهسته حرکت می‌کنند؛ تقریباً به همان تندی که ناخن تو بلند می‌شود! شکاف میان سنگ‌ها را «گسل» می‌گویند.', val: 5, cam: [5, 5.5, 9.5], look: [0, 0, 0], labels: [[0, .5, 2.7, 'گسل'], [-1.1, 1.1, -1.4, 'این تکه جلو می‌آید'], [1.8, 1.1, -2.2, 'این تکه عقب می‌رود']] },
      { t: 'گیر کردن!', d: 'لبه‌های گسل زبرند و به هم گیر می‌کنند، ولی صفحه‌ها همچنان هل می‌دهند. به جاده نگاه کن: زمین مثل خط‌کشی که خمش کرده‌ای، انرژی جمع می‌کند.', val: 6, cam: [2, 6.5, 8], look: [0, 0, .5], labels: [[.1, .5, .8, 'جاده خم می‌شود']] },
      { t: 'ناگهان می‌شکند', d: 'یک لحظه گیر باز می‌شود و دو طرف گسل می‌جهند. نقطهٔ شروع شکستن در زیر زمین «کانون» نام دارد. دکمهٔ «بلرزان!» را بزن.', val: 6.5, auto: 1, cam: [4.5, 2.2, 10], look: [0, -.5, 1], labels: [[0, -1.7, 3.7, 'کانون زلزله'], [0, .4, 3.4, 'رومرکز']] },
      { t: 'موج‌ها می‌دوند', d: 'انرژی مثل موجِ سنگی که در آب انداخته‌ای پخش می‌شود. بزرگی را عوض کن و دوباره بلرزان. هر یک واحد بیشتر، حدود ۳۲ برابر انرژی دارد!', val: 7.6, auto: 1, cam: [6, 6.5, 9], look: [0, 0, .3], labels: [] },
      { t: 'پناه بگیر', d: 'اگر زمین لرزید: بنشین، زیر میز محکم پناه بگیر و پایهٔ میز را نگه دار تا لرزش تمام شود. از پنجره و قفسه دور بمان. ساختمان‌های محکم هم جان آدم‌ها را نجات می‌دهند.', val: 6, cam: [-1.2, 2.2, 7.6], look: [-2.6, .5, 2.3], labels: [[-2.7, 1.55, 3, 'بنشین، پناه بگیر، نگه دار']] },
    ],
    quiz: { q: 'اگر در کلاس زلزله شد، اول چه کار کنیم؟', a: ['زیر میز پناه بگیریم و پایه‌اش را نگه داریم', 'به طرف پنجره بدویم', 'سوار آسانسور شویم'], why: 'پناه گرفتن زیر میز از سرت در برابر چیزهایی که می‌افتند محافظت می‌کند.' },
    update(dt, t, s) {
      if (s.step !== last) { if (s.step < 2 && last >= 2) { slip = 0; load = 0; quake = 0; amp = 0; } last = s.step; this.fired = false; }
      if (s.steps[s.step].auto && !this.fired && s.time > 1.3) { this.fired = true; if (slip > .5) { slip = 0; } go(s); }
      const target = s.step === 0 ? .06 + .05 * Math.sin(t) : s.step === 1 ? 1 : load;
      load += (target - load) * dt * .7;
      if (quake) { slip = Math.min(1, slip + dt * 7); tw += dt; amp *= Math.exp(-dt * .55); if (tw > 5) { quake = 0; amp = 0; } }
      A.refresh(); B.refresh();
      tableS += ((s.step === 4 ? 1 : 0) - tableS) * dt * 5; table.visible = tableS > .02;
      for (const ob of things) {
        const [x, z] = ob.userData.at, y = h(x, z), e = .15;
        ob.position.set(x, y + rip(x, z), z + shift(x));
        const k = (quake ? 1 : 0) * 1.4; ob.rotation.x = (rip(x, z + e) - rip(x, z - e)) / (2 * e) * -k * .5; ob.rotation.z = (rip(x + e, z) - rip(x - e, z)) / (2 * e) * k * .5;
      }
      table.scale.setScalar(Math.max(.01, tableS));
      arrowsL.tick(dt, s.step === 0 ? 1 : 0); arrowsR.tick(dt, s.step === 0 ? 1 : 0);
      focus.visible = s.step === 2 || s.step === 3; focus.scale.setScalar(1 + .2 * Math.sin(t * 6));
      focus.position.z = 3.5; rings.forEach((r, i) => { const u = ((tw * .8 - i * .28)); r.visible = quake > 0 && u > 0 && u < 1.2; r.scale.setScalar(.2 + Math.max(0, u) * 1.25); r.material.opacity = clamp(1.2 - u); });
    },
  };
}
