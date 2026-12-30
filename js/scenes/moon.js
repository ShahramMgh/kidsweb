import { THREE, group, ball, mesh, mat, glow, swarm, flow, noise, smooth, lerp, clamp, rnd, reseed, fa } from '../kit.js';
import { makeGlobe, moonBall, sunBall } from '../globe.js';

export default function moon() {
  reseed(61);
  const g = group(), earth = makeGlobe(1.15, 26), R = 3.9; g.add(earth); earth.rotation.z = .4;
  const M = moonBall(.62); g.add(M);
  const orbit = new THREE.Mesh(new THREE.TorusGeometry(R, .018, 6, 120), glow('#8e95e8')); orbit.rotation.x = Math.PI / 2; g.add(orbit);
  const sun = sunBall(1.2, 8.2); sun.castShadow = false; g.add(sun);
  const rays = [-1.6, 0, 1.6].map(z => flow([[6.7, 0, z * .6], [4.7, 0, z]], { n: 5, color: '#ffd84a', size: .15, speed: .3 })); g.add(...rays);
  earth.traverse(o => { o.castShadow = o.receiveShadow = false; }); M.castShadow = M.receiveShadow = false; // سایهٔ زمین معمولاً به ماه نمی‌رسد
  const names = v => { v = (v + 29.5) % 29.5; return v < 1.2 || v > 28.3 ? 'ماه نو' : v < 6.4 ? 'هلال رو به رشد' : v < 8.4 ? 'تربیع اول' : v < 13.6 ? 'کوژماهِ رو به رشد' : v < 16 ? 'ماه کامل (بدر)' : v < 21.1 ? 'کوژماهِ رو به کاهش' : v < 23.1 ? 'تربیع دوم' : 'هلال رو به کاهش'; };
  return {
    g, home: [1, 5.5, 9.5], space: true, sunFrom: [10, 0, 0], ambient: .22,
    range: { label: 'روزهای ماه', min: 0, max: 29.5, step: .1, fmt: v => 'روز ' + fa(Math.floor(v) + 1), low: 'ماه نو', high: 'ماه نوِ بعدی' },
    readout: s => ['از زمین می‌بینیم', names(s.val)],
    steps: [
      { t: 'ماه از خودش نور ندارد', d: 'ماه مثل آینه‌ای خاکی نور خورشید را برمی‌گرداند. همیشه نیمی از ماه که رو به خورشید است روشن و نیم دیگرش تاریک است.', val: 5, cam: [2.6, 5, 11.5], look: [2.2, 0, 0], labels: [[8, 1.5, 0, 'خورشید'], [0, 1.6, 0, 'زمین']] },
      { t: 'ماه نو: قایم‌موشک', d: 'وقتی ماه بین ما و خورشید است، نیمهٔ روشنش پشت به ماست. پس تقریباً چیزی نمی‌بینیم! به دایرهٔ گوشهٔ صفحه نگاه کن؛ ماه از زمین این شکلی است.', val: .2, cam: [2.6, 5.5, 10.5], look: [2, 0, 0], labels: [[R, .95, 0, 'ماه']] },
      { t: 'نیمهٔ روشن پیدا می‌شود', d: 'ماه دور زمین می‌گردد و هر شب کمی بیشتر از بخش روشنش را می‌بینیم. اول هلالی باریک، و حدود یک هفته بعد نیم‌دایره.', val: 7.4, cam: [1, 6.5, 8], look: [.5, 0, 0], labels: [[0, .95, -R, 'تربیع اول']] },
      { t: 'ماه کامل', d: 'حالا زمین بین خورشید و ماه است و تمام نیمهٔ روشن رو به ماست. ماه چهارده! چرا سایهٔ زمین رویش نمی‌افتد؟ چون مدار ماه کمی کج است. اگر بیفتد، ماه‌گرفتگی می‌شود.', val: 14.75, cam: [-1, 5, 9.5], look: [-.6, 0, 0], labels: [[-R, .95, 0, 'ماه کامل']] },
      { t: 'و دوباره از نو', d: 'بعد، بخش روشن کم‌کم کوچک می‌شود. از یک ماه نو تا ماه نوِ بعدی حدود ۲۹ روز و نیم طول می‌کشد. تقویم قمری را از همین چرخه ساخته‌اند. لغزنده را بچرخان!', val: 23, cam: [1, 7.5, 7.5], look: [.5, 0, 0], labels: [] },
    ],
    quiz: { q: 'چرا شکل ماه در آسمان عوض می‌شود؟', a: ['چون بخش روشنش را از زاویه‌های مختلف می‌بینیم', 'چون ابر رویش را می‌پوشاند', 'چون ماه کوچک و بزرگ می‌شود'], why: 'ماه همیشه همان گوی است؛ فقط زاویهٔ دید ما عوض می‌شود.' },
    inset(x, w, s) {
      const r = w * .36, m = w / 2, k = s.val / 29.5 % 1, cs = Math.cos(k * 2 * Math.PI), right = k < .5;
      x.clearRect(0, 0, w, w); x.fillStyle = '#0c1033'; x.beginPath(); x.arc(m, m, w / 2, 0, 7); x.fill();
      x.fillStyle = '#2a2f5c'; x.beginPath(); x.arc(m, m, r, 0, 7); x.fill();
      x.save(); x.beginPath(); x.arc(m, m, r, -Math.PI / 2, Math.PI / 2, !right); x.ellipse(m, m, Math.abs(cs) * r, r, 0, Math.PI / 2, -Math.PI / 2, right ? cs > 0 : cs < 0); x.closePath(); x.clip();
      x.fillStyle = '#f7f1dd'; x.fillRect(0, 0, w, w); x.fillStyle = '#cfc8bd'; for (const [a, b, q] of [[-.3, -.35, .3], [.2, -.3, .2], [.42, .05, .16], [-.45, .15, .22], [-.05, .5, .13], [.05, .08, .12]]) { x.beginPath(); x.arc(m + a * r, m + b * r, q * r, 0, 7); x.fill(); } x.restore();
    },
    update(dt, t, s) {
      const a = s.val / 29.5 * Math.PI * 2; M.position.set(Math.cos(a) * R, Math.sin(a) * .32, -Math.sin(a) * R); M.rotation.y = a; earth.rotation.y += dt * .35; rays.forEach(r => r.tick(dt, 1));
    },
  };
}
