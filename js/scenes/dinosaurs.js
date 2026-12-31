import { THREE, terrain, swarm, forest, child, group, ball, mat, glow, noise, smooth, lerp, clamp, rnd, reseed, rumble, tone, Beast, scatter, ferns, lawn } from '../kit.js';

export const needs = ['trex', 'coelo', 'trike', 'brachio', 'stego', 'ptero', 'bird', 'rock', 'fern'];

export default function dinosaurs() {
  reseed(17);
  const g = group(), GAP = 18, IX = -2 * GAP - .6, IZ = -2.2;
  const gaze = new THREE.Vector3(), isl = cx => cx < -28 ? 2 * GAP : cx < -9 ? GAP : 0; // h هر جزیره در مختصات خودش است
  let hit = 0, fall = -1, clear = 0, shown = 0;
  const isle = (cx, pal, layers, hills) => { const h = (x, z) => .1 + .08 * noise(x * 1.2, z * 1.2) + hills * smooth(-1.6, -3.4, z) * (1 + .5 * noise(x * .8, 3)); const t = terrain({ x0: -4.6, x1: 4.6, z0: -3.4, z1: 3.2, nx: 40, nz: 28, base: -1.4, h, color: (x, z, y) => y > .9 ? pal[2] : noise(x * 1.5, z * 1.5) > 0 ? pal[0] : pal[1], layers }); t.position.x = cx; g.add(t); return h; };
  const h1 = isle(0, ['#e9a85c', '#de9a50', '#c97845'], [['#c97845', 1], ['#e0a05e', .75], ['#9c5540', .45]], 1.3);
  const h2 = isle(-GAP, ['#6fb64b', '#5fa744', '#4c9450'], [['#6b4a33', 1], ['#a9764a', .75], ['#6d5a68', .4]], 1);
  const h3 = isle(-2 * GAP, ['#8dbb4c', '#7dac46', '#a59163'], [['#6b4a33', 1], ['#c08a55', .75], ['#7a5560', .4]], .8);
  const plants = (h, cx, n, kind, c, zmax) => { const l = []; for (let i = 0; i < n; i++) { const x = rnd(-4.3, 4.3), z = rnd(-3.2, zmax); l.push([x + cx, h(x, z), z, rnd(.8, 1.7)]); } g.add(forest(l, c, kind)); };
  plants(h1, 0, 7, 'palm', '#8a9a45', -1.6); plants(h2, -GAP, 46, 'pine', '#2f8a50', -1.7); plants(h2, -GAP, 8, 'palm', '#58b04c', -1); plants(h3, -2 * GAP, 24, 'round', '#4d9a4a', -1.7); plants(h3, -2 * GAP, 7, 'palm', '#6cbf4a', -1.2);
  g.add(scatter('rock', [[3.6, .1, 1.9, .3], [-3.7, .05, 2.4, .22], [-3.1, .1, -1.1, .4], [-GAP + 3.7, .1, 2.3, .28], [-GAP - 3.9, .1, -.4, .34], [-2 * GAP + 3.9, .1, 2.2, .3], [-2 * GAP - 3.8, .1, -1, .36], [-2 * GAP + 3.3, .05, 2.7, .16]], { rock: '#b98a6a' }, { vary: ['rock'] }));
  for (const [h, cx, c] of [[h1, 0, '#c9a24e'], [h2, -GAP, '#5fa544'], [h3, -2 * GAP, '#86b548']]) g.add(lawn((x, z) => h(x - cx, z), { x0: cx - 4.4, x1: cx + 4.4, z0: -2.2, z1: 3, n: cx ? 420 : 160, color: c }));
  { const l = []; for (const [h, cx, n] of [[h2, -GAP, 26], [h3, -2 * GAP, 22]]) for (let i = 0; i < n; i++) { const a = i < n * .7, x = rnd(-4.3, 4.3), z = a ? rnd(-2.9, -1.3) : rnd(2.3, 2.9), s = a ? rnd(.7, 1.25) : rnd(.45, .75); if (a || Math.abs(x) > 2.2) l.push([x + cx, h(x, z) - .02, z, s]); } g.add(ferns(l)); }
  // هر جانور روی مسیر خودش راه می‌رود: مرکز، شعاع‌ها، فاز، تندی و صدا
  const beasts = [], add = (kind, s, hh, path, voice) => { const b = new Beast(kind); b.scale.setScalar(s); b.u = { ...path, h: hh, voice, s }; b.traverse(o => { o.userData.beast = b; }); beasts.push(b); g.add(b); b.u.a0 = beasts.length * 2.1; b.u.v1 = 0; return b; };
  const lab = [[.9, 1.25, .9, 'سلوفیسیس'], [1.75, .75, 2.2, 'اندازهٔ تو']], labT = [[0, 2.05, 0, 'تیرانوسور رکس'], [0, 1.6, 0, 'تریسراتوپس']], labB = [[-GAP - 1, 4.9, -.8, 'براکیوسور'], [0, 1.6, 0, 'استگوسور'], [-GAP - .4, .75, 2.2, 'اندازهٔ تو']];
  add('coelo', .36, h1, { cx: -.1, cz: 0, rx: 2.3, rz: 1.25, a: 1.2, v: 1.05, dir: 1, tag: lab[0], up: 1.3 }, 420); add('coelo', .31, h1, { cx: -.1, cz: 0, rx: 2.1, rz: 1.1, a: -.4, v: 1, dir: 1 }, 460); add('coelo', .28, h1, { cx: 0, cz: .05, rx: 2.35, rz: 1.35, a: 3.5, v: 1, dir: 1 }, 480);
  add('brachio', .62, h2, { cx: -GAP + 1, cz: -.7, ry: Math.PI + .2, browse: 1 }, 90); add('stego', .42, h2, { cx: -GAP - 1.6, cz: 1.35, rx: 1.7, rz: .8, a: .6, v: .3, dir: -1, tag: labB[1], up: 1.45 }, 160);
  const T = add('trex', .52, h3, { cx: -2 * GAP, cz: .35, rx: 2.35, rz: 1.25, a: .3, v: .42, dir: 1, tag: labT[0], up: 1.95 }, 70), K = add('trike', .5, h3, { cx: -2 * GAP, cz: .35, rx: 2.35, rz: 1.25, a: .3 + Math.PI, v: .42, dir: 1, tag: labT[1], up: 1.6 }, 130);
  T.u.foe = K; K.u.foe = T;
  const P = new Beast('ptero'); P.scale.setScalar(.62); g.add(P);
  const kid = child('#f2b233', -GAP - .4, h2(-.4, 2.5), 2.5, .55), kid2 = child('#e4572e', 1.75, h1(1.75, 2.2), 2.2, .5); kid.wave = kid2.wave = 0; g.add(kid, kid2);
  const rock = ball(.55, mat('#6b4538', { emissive: '#ff5a14', emissiveIntensity: .5 }), 0, 0, 0, 1), flash = ball(1, glow('#fff1b0', { transparent: true }), 0, 0, 0, 3); g.add(rock, flash); flash.castShadow = false;
  const tail = swarm({ n: 60, size: .3, material: glow('#ff8a2a'), init: p => { p.u = p.i / 60; }, step: (p, dt, t) => { const k = p.u; p.x = rock.position.x + k * 3.4 + .1 * Math.sin(t * 20 + p.i * 3); p.y = rock.position.y + k * 3.6 + .1 * Math.cos(t * 17 + p.i); p.z = rock.position.z - k * 1; p.s = rock.visible ? (1 - k) * 1.5 : 0; p.c = p.i % 2 ? '#ffcf3a' : '#ff6a1c'; } });
  const dust = swarm({ n: 150, size: .5, material: mat('#5f5358', { roughness: 1 }), init: p => { p.a = rnd(6.28); p.k = rnd(.5, 1.3); p.q = rnd(.3, 1); p.s = 0; }, step: (p, dt, t) => { const r = hit > 0 ? 6 * (1 - Math.exp(-hit * .7)) * p.q : 0; p.x = IX + Math.cos(p.a) * r; p.z = IZ + Math.sin(p.a) * r * .8; p.y = .3 + Math.min(4.4, hit * 2.4) * p.k * .85; p.s = hit > 0 ? p.k * smooth(0, .3, hit) * (1 - clear) : 0; } });
  g.add(tail, dust);
  const birds = [0, 1, 2, 3, 4].map(i => { const b = new Beast('bird', { coat: ['#3f8fd0', '#e4572e', '#f2b233', '#2f9e62', '#8d5fb0'][i] }); b.scale.setScalar(.62); g.add(b); return b; });
  const strike = () => { fall = 0; hit = 0; clear = 0; };
  const roar = b => { b.roar = 1.25; const v = b.u.voice; if (v < 200) rumble(.9, .5, v * 4); tone(v * 2.2, v, .8, .16, 'sawtooth'); };
  return {
    g, home: [-2 * GAP + 2.6, 2.4, 9], homeStep: 2,
    action: { label: 'صدا بزن!', run: s => s.step === 3 ? strike() : beasts.filter(b => Math.abs(b.position.x + [0, 1, 2, 2, 2][s.step] * GAP) < 7).forEach(roar), name: s => s.step === 3 ? 'دوباره ببین' : 'صدا بزن!' },
    tap: o => o.userData.beast && roar(o.userData.beast), hint: 'روی دایناسورها بزن!',
    steps: [
      { t: 'تریاس: کوچک و چابک', d: 'حدود ۲۳۰ میلیون سال پیش نخستین دایناسورها پیدا شدند. زمین گرم و خشک بود و بیشترشان جثهٔ بزرگی نداشتند. «سلوفیسیس» حدود سه متر بود و تند می‌دوید.', cam: [1.9, 1.3, 4.9], look: [.3, .6, .2], labels: lab },
      { t: 'ژوراسیک: غول‌ها', d: 'هوا مرطوب‌تر شد و جنگل‌ها گسترش یافتند. «براکیوسور» گردنی بلند داشت و از بالای درخت‌ها برگ می‌خورد. صفحه‌های پشت «استگوسور» شاید برای نمایش یا تنظیم گرما بودند.', cam: [-GAP - 1.4, 2.2, 8.4], look: [-GAP, 1.9, 0], labels: labB },
      { t: 'کرتاسه: تی‌رکس', d: '«تیرانوسور رکس» حدود دوازده متر بود و آرواره‌ای داشت که استخوان را خرد می‌کرد. «تریسراتوپس» با سه شاخ از خودش دفاع می‌کرد. آن خزندهٔ پرنده «پترانودون» است و جالب اینکه دایناسور نیست!', cam: [-2 * GAP + .8, 1.9, 7.4], look: [-2 * GAP, 1.35, .2], labels: labT },
      { t: 'سنگی از آسمان', d: '۶۶ میلیون سال پیش سیارکی به پهنای حدود ده کیلومتر به زمین خورد. گرد و غبار جلوی خورشید را گرفت، گیاهان کم شدند و بیشتر دایناسورها از بین رفتند.', cam: [-2 * GAP + 3, 3.4, 11], look: [-2 * GAP, 1.6, 0], labels: [] },
      { t: 'دایناسورها هنوز اینجا هستند!', d: 'گروهی از دایناسورهای کوچکِ پردار زنده ماندند. نوه‌های آن‌ها پرندگان امروزند. پس گنجشکِ پشت پنجره‌ات فامیل تی‌رکس است!', cam: [-2 * GAP + 1, 2.6, 8], look: [-2 * GAP, 2, 0], labels: [[-2 * GAP, 3.9, .5, 'پرنده‌ها، دایناسورهای امروز']] },
    ],
    quiz: { q: 'کدام یک از نسل دایناسورهاست؟', a: ['گنجشک', 'کوسه', 'قورباغه'], why: 'پرندگان از دایناسورهای پردارِ کوچک به وجود آمدند.' },
    update(dt, t, s) {
      if (s.step !== shown) { shown = s.step; if (s.step === 3) strike(); else { fall = -1; hit = 0; } }
      if (fall >= 0) { fall += dt * .55; const k = Math.min(1, fall); rock.visible = k < 1; rock.position.set(IX + (1 - k) * 7, .2 + (1 - k) * 7.5, IZ - (1 - k) * 2); if (k >= 1) { fall = -1; hit = .001; rumble(4, .7); } } else rock.visible = false;
      if (hit > 0) hit += dt; clear = smooth(9, 14, hit); flash.visible = hit > 0 && hit < 1; flash.position.set(IX, .3, IZ); flash.scale.setScalar(.2 + hit * 5); flash.material.opacity = clamp(1 - hit);
      const gone = s.step === 4 || (s.step === 3 && hit > 2.5);
      for (const b of beasts) {
        const u = b.u, here = b.position; if (u.on && Math.abs(u.cx + [0, 1, 2, 2, 2][s.step] * GAP) > 9) continue; u.on = 1; // جزیره‌های دیگر دیده نمی‌شوند
        if (u.browse) { here.set(u.cx, u.h(1, -.7), u.cz); b.rotation.y = u.ry + .10 * Math.sin(t * .11); gaze.set(u.cx - 2.6 + 1.1 * Math.sin(t * .23), 2.9 + 1.5 * Math.sin(t * .31), u.cz + 1.5 * Math.sin(t * .17)); }
        else {
          // گاهی می‌ایستند، نگاه می‌کنند و باز راه می‌افتند
          const busy = b.roar > 0 ? 0 : .35 + .65 * smooth(-.35, .1, Math.sin(t * .31 + u.a0)); u.v1 += (u.v * busy - u.v1) * (1 - Math.exp(-dt * 2.2)); const q = Math.hypot(u.rx * Math.sin(u.a), u.rz * Math.cos(u.a)); u.a += u.dir * u.v1 * dt / q;
          here.x = u.cx + u.rx * Math.cos(u.a); here.z = u.cz + u.rz * Math.sin(u.a); here.y = u.h(here.x + isl(u.cx), here.z); const want = Math.atan2(-u.rz * Math.cos(u.a) * u.dir, -u.rx * Math.sin(u.a) * u.dir); if (!u.go) { b.rotation.y = want; u.go = 1; } b.rotation.y += Math.atan2(Math.sin(want - b.rotation.y), Math.cos(want - b.rotation.y)) * (1 - Math.exp(-dt * 5));
          if (u.tag) { u.tag[0] = here.x; u.tag[1] = here.y + u.up; u.tag[2] = here.z; }
        }
        const foe = u.foe; if (foe) gaze.copy(foe.position).setY(1.1);
        if (u.cx < -28) { u.k = clamp((u.k ?? 1) + (gone ? -dt : dt)); b.visible = u.k > .02; b.scale.setScalar(u.s * Math.max(.02, u.k)); }
        if (b.visible) b.live(dt, t, { ground: (x, z) => u.h(x + isl(u.cx), z), gaze: foe || u.browse ? gaze : null });
      }
      { const a = -t * .32; P.visible = !gone; P.position.set(-2 * GAP + Math.cos(a) * 3.3, 3.5 + .25 * Math.sin(t * .7), -.9 + Math.sin(a) * 1.9); P.rotation.y = Math.atan2(1.9 * Math.cos(a), 3.3 * Math.sin(a)); P.rotation.order = 'YXZ'; P.rotation.x = -.32; P.wing = (P.wing || 0) + dt * (3 + 2.4 * smooth(.1, .8, Math.sin(t * .6))); P.flap(P.wing, .16 + .5 * smooth(-.1, .8, Math.sin(t * .6)), .08); }
      birds.forEach((b, i) => { const a = t * .62 + i * 1.25; b.visible = s.step === 4; if (!b.visible) return; b.position.set(-2 * GAP + Math.cos(a) * 2.6, 2.1 + i * .3 + .16 * Math.sin(t * 1.3 + i), .3 + Math.sin(a) * 1.5); b.rotation.order = 'YXZ'; b.rotation.y = Math.atan2(-1.5 * Math.cos(a), -2.6 * Math.sin(a)); b.rotation.x = .3; const e = smooth(-.5, .3, Math.sin(t * .9 + i * 2)); b.flap(t * 13 + i * 2, .25 + .75 * e, .1); });
      kid.wave = kid2.wave = Math.sin(t * .5) > .55 ? 1 : 0;
      s.dim = s.step === 3 && hit > 0 ? .75 * smooth(.6, 3, hit) * (1 - clear) : 0;
      tail.tick(dt, t); dust.tick(dt, t);
    },
  };
}
