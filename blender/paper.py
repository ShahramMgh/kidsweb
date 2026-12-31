"""کاغذ کتاب: python3 blender/paper.py — بافت کاشی‌شونده tex/paper.webp و لبه‌های ناهموار tex/edge-{r,l}.svg را می‌سازد."""
import os, numpy as np
from PIL import Image
R = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'tex'); Z = 512; r = np.random.default_rng(4)
def blur(a, sx, sy): # تاری چرخشی، پس لبه‌ها به هم می‌رسند
    f = np.fft.fft2(a); u = np.fft.fftfreq(Z)[None]; v = np.fft.fftfreq(Z)[:, None]; b = np.fft.ifft2(f * np.exp(-2 * np.pi ** 2 * ((u * sx) ** 2 + (v * sy) ** 2))).real; return (b - b.mean()) / b.std()
n = lambda: r.standard_normal((Z, Z)); h = blur(n(), 46, 46) * .010 + blur(n(), 9, 9) * .006 + blur(n(), 1.2, 1.2) * .007
fib = np.zeros((Z, Z))
for _ in range(260):
    x, y, a, c = r.uniform(0, Z), r.uniform(0, Z), r.uniform(0, 6.28), r.normal(0, .05)
    for _ in range(int(r.uniform(10, 34))): fib[int(y) % Z, int(x) % Z] += r.choice([-1, 1], p=[.7, .3]) * .5; x += np.cos(a); y += np.sin(a); a += c
h += blur(fib, .7, .7) * .006; base = np.array([242, 230, 205]) / 255
Image.fromarray(np.uint8(np.clip(base * (1 + h[..., None] * np.array([.9, 1, 1.25])), 0, 1) * 255)).save(f'{R}/paper.webp', quality=82, method=6)
def edge(name, flip): # شیرازه صاف است و سه لبهٔ دیگر کمی خورده و موج‌دار
    k = 1000; wob = lambda m, s, seed: np.convolve(np.random.default_rng(seed).normal(0, s, m + 8), np.ones(3) / 3, 'same')[4:4 + m]
    t = np.linspace(0, k, 90); top = [(x, 3 + abs(d)) for x, d in zip(t, wob(90, 2.6, 1))]; out = [(k - 3 - abs(d), y) for y, d in zip(t, wob(90, 3, 2))]; bot = [(x, k - 3 - abs(d)) for x, d in zip(t[::-1], wob(90, 2.6, 3))]
    p = [(0, 0)] + top[1:] + out[1:] + bot[1:] + [(0, k)]; p = [(k - x, y) if flip else (x, y) for x, y in p]
    open(f'{R}/{name}.svg', 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {k} {k}" preserveAspectRatio="none"><path d="M' + 'L'.join(f'{x:.0f} {y:.1f}' for x, y in p) + 'Z"/></svg>')
edge('edge-r', False); edge('edge-l', True)
