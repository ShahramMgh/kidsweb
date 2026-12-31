import { THREE, terrain, swarm, flow, forest, group, ball, cyl, cone, mesh, mat, glow, child, noise, smooth, lerp, clamp, rnd, reseed, tone, fa, lawn } from '../kit.js';

export default function caves() {
  reseed(127);
  const g = group(), TOP = 1.75, MID = -1.1; let open = 0, form = 0, tt = 0, seen = -9, wy = -2;
  // نیم‌بلندی حفره در هر نقطه
  const gap = (x, z) => { const a = 1 - ((x + .3) / 4.1) ** 2 - ((z - 1.2) / 3.6) ** 2 + .16 * noise(x * 1.5, z * 1.5), side = 1 - ((x - 3.7) / 1) ** 2 - ((z - 1.2) / 1.5) ** 2; return open * (1.42 * Math.sqrt(Math.max(0, a)) + .45 * Math.sqrt(Math.max(0, side))); };
  const mid = x => MID + .12 * Math.sin(x * .9), floorY = (x, z) => mid(x) - gap(x, z) * .85 + .05 * noise(x * 3, z * 3) * open, ceilY = (x, z) => mid(x) + gap(x, z) * (1 + .1 * noise(x * 2, z * 2));
  const rockC = ['#d9b98c', '#c9a274', '#e6cba0', '#b98c62'];
  const low = terrain({ z0: -3, z1: 1.2, nx: 66, nz: 30, base: -3.6, h: floorY, color: (x, z) => noise(x * 2, z * 2) > 0 ? '#c79f74' : '#b98f66', layers: [[rockC[1], 1], [rockC[3], (x, z, y) => Math.min(y, -1.75 + .07 * noise(x, 2))], [rockC[0], (x, z, y) => Math.min(y, -2.3 + .07 * noise(x, 5))], ['#8a6a5a', (x, z, y) => Math.min(y, -2.95 + .07 * noise(x, 9))]] });
  // سقف: همان ابزار زمین، وارونه
  const roof = terrain({ z0: -3, z1: 1.2, nx: 66, nz: 30, base: -TOP, h: (x, z) => -Math.min(ceilY(x, z), TOP - .35), color: (x, z) => noise(x * 2, z * 2) > 0 ? '#d3ad80' : '#c49a6e', layers: [[rockC[1], 1], [rockC[2], (x, z, y) => Math.min(y, .25 + .07 * noise(x, 3))], [rockC[0], (x, z, y) => Math.min(y, -.45 + .07 * noise(x, 6))], [rockC[3], (x, z, y) => Math.min(y, -1.15 + .06 * noise(x, 8))]] }); roof.scale.y = -1;
  const soil = (x, z) => TOP + .22 + .1 * noise(x * .9, z * .9), top = terrain({ z0: -3, z1: 1.2, nx: 50, nz: 22, base: TOP - .01, h: soil, color: (x, z) => noise(x * 1.6, z * 1.6) > 0 ? '#7db84d' : '#69a845', layers: [['#7b5236', 1]] }); g.add(low, roof, top, lawn(soil, { z0: -2.9, z1: 1.1, n: 300, color: '#6cab48', size: .6 }));
  const tr = []; for (let i = 0; i < 28; i++) { const x = rnd(-4.7, 4.7), z = rnd(-2.8, .9); tr.push([x, soil(x, z), z, rnd(.45, .85)]); } g.add(forest(tr, '#3f9b57', 'round'));
  const water = terrain({ x0: -4.2, x1: 4.6, z0: -2.8, z1: 1.19, nx: 26, nz: 12, base: -3, h: (x, z) => wy + .015 * Math.sin(x * 5 + tt * 2) + .015 * Math.sin(z * 5 + tt), color: () => '#4bb7e0', layers: [['#3aa3d2', 1]], material: { transparent: true, opacity: .72, roughness: .15 } });
  g.add(water);
  // چکیده‌ها
  const cal = [mat('#f4e2c4'), mat('#ecd2a8'), mat('#fff0da')], drips = []; const spots = [[-2.7, .5, 1], [-2.1, -.5, .8], [-1.5, .75, 1.25], [-1, -1, .9], [-.4, .3, .75], [.2, -.7, 1.2], [.7, .7, .95], [1.3, -.2, 1.3], [1.9, .6, .85], [2.5, -.3, .8], [-3.1, -.4, .6], [.4, -1.7, 1], [-1.8, -1.6, 1], [1.8, -1.4, .9], [-.6, .95, .6], [2.2, .95, .55]];
  const pend = spots.map(([x, z, k], i) => { const m = cal[i % 3], a = cone(.17 * (.7 + k * .5), 1, m, x, 0, z, 9), b = cone(.21 * (.7 + k * .5), 1, m, x, 0, z, 9), rib = cyl(.1, .1, 1, m, x, 0, z, 9); a.rotation.x = Math.PI; g.add(a, b, rib); return { x, z, k, a, b, rib }; });
  const drop = swarm({ n: spots.length, size: .05, material: glow('#7fd4ff'), init: p => { p.u = rnd(1); p.v = rnd(.35, .6); p.sy = 1.6; }, step: (p, dt) => { p.u += dt * p.v; if (p.u > 1) p.u = 0; const q = pend[p.i]; p.x = q.x; p.z = q.z; const f = Math.max(0, p.u - .4) / .6; p.y = lerp(q.tip ?? 0, q.head ?? -2, f * f); p.s = open > .8 && q.room > .1 ? smooth(0, .35, p.u) : 0; } }); g.add(drop);
  const seep = [-3.4, -1.7, .1, 1.7, 3.3].map((x, i) => flow([[x, TOP + .3, 1.26], [x + .15, .9, 1.26], [x - .1, 0, 1.26], [x + .05, -.8, 1.26]], { n: 7, color: '#2f7fd6', size: .085, speed: .16 })); g.add(...seep);
  const bats = [0, 1, 2, 3, 4].map(i => { const b = group(ball(.08, '#3a2c3a', 0, 0, 0, 1)); b.w = [-1, 1].map(s => { const sh = new THREE.Shape(); sh.moveTo(.08, 0); sh.lineTo(.12, .34); sh.lineTo(-.02, .27); sh.lineTo(-.1, .36); sh.lineTo(-.1, 0); const m = mesh(new THREE.ShapeGeometry(sh), mat('#4a3848', { side: THREE.DoubleSide }), 0, 0, 0); m.s = s; b.add(m); return m; }); g.add(b); return b; });
  const kid = child('#e4572e', 0, 0, .75, .95); kid.add(ball(.07, glow('#fff3a0'), 0, .74, .1, 1)); g.add(kid); const beamM = mesh(new THREE.ConeGeometry(.55, 1.9, 20, 1, true), glow('#fff3a0', { transparent: true, opacity: .22, side: THREE.DoubleSide, depthWrite: false }), 0, 0, 0, false); g.add(beamM);
  return {
    g, home: [1.5, 1.6, 11.5],
    range: { label: 'گذر زمان', min: 0, max: 100, fmt: v => v < 50 ? fa(Math.round(v * 20)) + ' هزار سال' : fa(1000 + Math.round((v - 50) * 4)) + ' هزار سال', low: 'سنگِ یکپارچه', high: 'غارِ آراسته' },
    steps: [
      { t: 'بارانی که سنگ می‌خورد', d: 'آب باران از هوا و خاک کمی دی‌اکسید کربن می‌گیرد و خیلی کم ترش می‌شود؛ مثل نوشابهٔ بسیار رقیق. بعد از ترک‌های سنگ آهک پایین می‌رود.', val: 3, cam: [2, 2.6, 11], look: [0, .1, 0], labels: [[-1.6, .5, 1.3, 'آب در ترک‌ها'], [3.9, -.2, 1.3, 'سنگ آهک']] },
      { t: 'یک سوراخ کوچک، بعد بزرگ‌تر', d: 'این آبِ کمی ترش سنگ آهک را ذره‌ذره حل می‌کند. ترک‌ها باز می‌شوند، به هم می‌رسند و تالاری پر از آب می‌سازند. ساختن یک غار بزرگ معمولاً صدها هزار سال یا بیشتر طول می‌کشد.', val: 32, cam: [1, .6, 9.5], look: [0, -.7, 0], labels: [[-.3, -1.1, 1.3, 'آب، سنگ را حل می‌کند']] },
      { t: 'آب می‌رود، تالار می‌ماند', d: 'وقتی سطح آب زیرزمینی پایین برود، هوا وارد غار می‌شود. حالا یک تالار تاریک و ساکت داریم؛ فقط صدای چک‌چکِ آب می‌آید.', val: 52, cam: [-1.5, .2, 8.5], look: [0, -1, 0], labels: [[-2.6, -.2, .8, 'تالار غار']] },
      { t: 'چک، چک، چک!', d: 'هر قطره پیش از افتادن کمی آهک جا می‌گذارد. از سقف «استالاکتیت» آویزان می‌شود و از کف «استالاگمیت» بالا می‌آید. بیشترشان در صد سال فقط حدود یک سانتی‌متر بلند می‌شوند! گاهی هم به هم می‌رسند و ستون می‌سازند.', val: 90, cam: [1.6, -.4, 6.4], look: [.2, -1, .2], labels: [[-1.5, -.15, .8, 'استالاکتیت'], [.7, -1.6, .8, 'استالاگمیت']] },
      { t: 'مهمان غار باش', d: 'خفاش‌ها روزها در غار می‌خوابند. ما هم می‌توانیم با راهنما برویم، ولی به چکیده‌ها دست نمی‌زنیم، چون چربی دست جلوی رشدشان را می‌گیرد. غار علیصدر در همدان را با قایق می‌گردند!', val: 100, cam: [-2.4, .1, 8], look: [-.2, -.9, 0], labels: [[-.75, -1.2, .75, 'غارنورد با چراغ']] },
    ],
    quiz: { q: 'استالاکتیت از کجا آویزان است؟', a: ['از سقف غار', 'از کف غار', 'از درخت'], why: 'استالاکتیت از سقف پایین می‌آید و استالاگمیت از کف بالا.' },
    update(dt, t, s) {
      tt = t; const v = s.val; open = smooth(5, 44, v); form = smooth(52, 98, v);
      if (Math.abs(open - seen) > .006) { seen = open; low.refresh(); roof.refresh(); }
      const fill = 1 - smooth(42, 52, v); wy = lerp(floorY(-.3, .4) + .2, MID + .9 * open, fill); water.visible = open > .05; if (water.visible) water.refresh();
      pend.forEach(q => { const c = Math.min(ceilY(q.x, q.z), TOP - .35), f = floorY(q.x, q.z), room = c - f; q.room = room; const a = room * .56 * q.k * form, b = room * .34 * q.k * form, joined = a + b > room * .98; q.a.visible = q.b.visible = form > .01 && room > .15; const la = Math.max(.01, Math.min(a, room * .7)), lb = Math.max(.01, Math.min(b, room * .45)); q.a.scale.set(.4 + .6 * form, la, .4 + .6 * form); q.a.position.y = c - la / 2 + .04; q.b.scale.set(.4 + .6 * form, lb, .4 + .6 * form); q.b.position.y = f + lb / 2 - .04; q.rib.visible = joined && q.a.visible; q.rib.scale.y = room; q.rib.position.y = (c + f) / 2; q.tip = c - la; q.head = f + lb; });
      drop.tick(dt, t); seep.forEach(f => f.tick(dt, s.step < 2 ? 1 : 0));
      const live = smooth(94, 99, v); bats.forEach((b, i) => { const a = t * (1.1 + i * .13) + i * 1.3; b.visible = live > .1; b.scale.setScalar(Math.max(.01, live * 1.25)); b.position.set(-.4 + Math.cos(a) * (1.5 + i * .2), -.75 + .22 * Math.sin(t * 2.3 + i), .3 + Math.sin(a) * .7); b.rotation.y = -a - Math.PI / 2; b.w.forEach(m => { m.rotation.x = m.s * (Math.PI / 2 - .7 * Math.sin(t * 16 + i)); }); });
      const kx = -.75; kid.visible = beamM.visible = live > .1; kid.scale.setScalar(Math.max(.01, live * .95)); kid.position.set(kx, floorY(kx, .75), .75); kid.rotation.y = .9 + .35 * Math.sin(t * .8); const r = kid.rotation.y; beamM.position.set(kx + Math.sin(r) * .95, kid.position.y + .95, .75 + Math.cos(r) * .95); beamM.rotation.set(0, 0, 0); beamM.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(-Math.sin(r), -.28, -Math.cos(r)).normalize());
    },
  };
}
