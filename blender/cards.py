"""Renders every phenomenon card in cards.txt as a small clay diorama (Cycles) -> cards/<id>.webp
The specs use a 64x64 picture plane. Working space = camera space: x right, y up, z towards the viewer."""
import sys, os, re; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
from mathutils import Matrix
U = .1; EL = math.radians(24); TE = math.tan(EL); HERE = os.path.dirname(os.path.abspath(__file__))
X = lambda x: (x - 32) * U
Y = lambda y: (32 - y) * U

# ---------- materials ----------
WATER = {'#1b86b8','#2f9fe0','#3aa7e0','#4bb7e8','#2f86c4','#0a6f9b','#1b6f9f','#2f9fdc','#0a4467','#3f9fb0','#4bc0c9','#123a6b'}; HOT = {'#ff6a1f','#ffa02e','#ffd23e','#ffc23d','#ffe27a','#ff8a2a','#ea5b28','#ffb84a','#fff3b0','#ff6a2e'}; ICE = {'#e8f6ff','#a9dcf0','#e8f3ff','#a9cfe6','#8fb8d6','#cfeffa','#8fd3ec'}
band = 'sky'; mats = {}
def clay(c, kind=''):
    al = 1.
    if len(c) == 4: c = '#' + ''.join(k * 2 for k in c[1:])
    if len(c) == 9: al = int(c[7:], 16) / 255; c = c[:7]
    if not kind: kind = 'hot' if c in HOT and band in ('deep', 'space') else 'water' if c in WATER else 'ice' if c in ICE else 'clay'
    key = (c, al, kind)
    if key in mats: return mats[key]
    m = bpy.data.materials.new(c); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; rgb = hexc(c); I = b.inputs; I['Base Color'].default_value = (*rgb, 1)
    tc = nt.nodes.new('ShaderNodeTexCoord'); n = nt.nodes.new('ShaderNodeTexNoise'); nt.links.new(tc.outputs['Object'], n.inputs['Vector']); bp = nt.nodes.new('ShaderNodeBump'); nt.links.new(n.outputs[0], bp.inputs['Height']); nt.links.new(bp.outputs[0], I['Normal'])
    if kind == 'water': I['Roughness'].default_value = .12; n.inputs['Scale'].default_value = 3.2; bp.inputs['Strength'].default_value = .35; bp.inputs['Distance'].default_value = .12; I['Coat Weight'].default_value = .5
    elif kind == 'ice': I['Roughness'].default_value = .2; n.inputs['Scale'].default_value = 2.5; bp.inputs['Strength'].default_value = .2; bp.inputs['Distance'].default_value = .08; I['Subsurface Weight'].default_value = .4; I['Subsurface Radius'].default_value = (.2, .35, .5); I['Coat Weight'].default_value = .4
    else:
        I['Roughness'].default_value = .5; n.inputs['Scale'].default_value = 7; n.inputs['Detail'].default_value = 5; bp.inputs['Strength'].default_value = .22; bp.inputs['Distance'].default_value = .05; I['Subsurface Weight'].default_value = .15; I['Subsurface Radius'].default_value = (.12, .07, .05)
        r = nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = (*(rgb * .78), 1); r.color_ramp.elements[1].color = (*np.clip(rgb * 1.12 + .01, 0, 1), 1); r.color_ramp.elements[0].position = .3; r.color_ramp.elements[1].position = .7; nt.links.new(n.outputs[0], r.inputs[0]); nt.links.new(r.outputs[0], I['Base Color'])
    if kind == 'hot': I['Emission Color'].default_value = (*rgb, 1); I['Emission Strength'].default_value = .55
    if kind == 'glow': I['Emission Color'].default_value = (*rgb, 1); I['Emission Strength'].default_value = 1.1
    if kind == 'gloss': I['Roughness'].default_value = .1; I['Coat Weight'].default_value = .6; bp.inputs['Strength'].default_value = .03
    if al < 1: I['Alpha'].default_value = al * .8; I['Roughness'].default_value = .25
    if al < 1 and band == 'space' and rgb.mean() > .1: I['Emission Color'].default_value = (*rgb, 1); I['Emission Strength'].default_value = .7
    mats[key] = m; return m

# ---------- svg paths ----------
def path(d):
    tk = re.findall(r'[A-Za-z]|-?\d*\.?\d+(?:e-?\d+)?', d); i = 0; x = y = 0.; out = []; cur = []; cmd = ''; lc = lq = None
    def num():
        nonlocal i; i += 1; return float(tk[i-1])
    while i < len(tk):
        if tk[i].isalpha(): cmd = tk[i]; i += 1
        C = cmd.upper(); r = cmd.islower(); bx, by = (x, y) if r else (0., 0.); p0 = np.array([x, y])
        if C == 'M':
            x, y = bx + num(), by + num(); cur = [(x, y)]; out.append([cur, False]); cmd = 'l' if r else 'L'; lc = lq = None; continue
        if C == 'Z': out[-1][1] = True; x, y = cur[0]; lc = lq = None; continue
        if not cur or out[-1][1]: cur = [(x, y)]; out.append([cur, False])
        if C == 'L': x, y = bx + num(), by + num(); cur.append((x, y)); lc = lq = None
        elif C == 'H': x = bx + num(); cur.append((x, y)); lc = lq = None
        elif C == 'V': y = by + num(); cur.append((x, y)); lc = lq = None
        elif C in 'CS':
            a = np.array([bx + num(), by + num()]) if C == 'C' else (2 * p0 - lc if lc is not None else p0); b = np.array([bx + num(), by + num()]); e = np.array([bx + num(), by + num()])
            for k in range(1, 17): t = k / 16; cur.append(tuple((1-t)**3*p0 + 3*(1-t)**2*t*a + 3*(1-t)*t*t*b + t**3*e))
            lc, lq = b, None; x, y = e
        elif C in 'QT':
            a = np.array([bx + num(), by + num()]) if C == 'Q' else (2 * p0 - lq if lq is not None else p0); e = np.array([bx + num(), by + num()])
            for k in range(1, 13): t = k / 12; cur.append(tuple((1-t)**2*p0 + 2*(1-t)*t*a + t*t*e))
            lq, lc = a, None; x, y = e
        elif C == 'A':
            rx, ry, _, la, sw = num(), num(), num(), num(), num(); e = np.array([bx + num(), by + num()]); q = (p0 - e) / 2; L = (q[0]/rx)**2 + (q[1]/ry)**2; k = max(1, L)**.5; rx *= k; ry *= k
            f = max(0, (rx*ry)**2 - (rx*q[1])**2 - (ry*q[0])**2) / max(1e-9, (rx*q[1])**2 + (ry*q[0])**2); s = (-1 if la == sw else 1) * f**.5; c1 = np.array([s*rx*q[1]/ry, -s*ry*q[0]/rx]); c = c1 + (p0 + e) / 2; a0 = math.atan2((q[1]-c1[1])/ry, (q[0]-c1[0])/rx); a1 = math.atan2((-q[1]-c1[1])/ry, (-q[0]-c1[0])/rx); da = a1 - a0
            if sw and da < 0: da += 2 * math.pi
            if not sw and da > 0: da -= 2 * math.pi
            for k in range(1, 33): t = a0 + da * k / 32; cur.append((c[0] + rx*math.cos(t), c[1] + ry*math.sin(t)))
            x, y = e; lc = lq = None
    return [(np.array(p), z) for p, z in out]
def xf(paths, x, y, s=1., r=0.):
    c, n = math.cos(math.radians(r)), math.sin(math.radians(r)); return [(np.stack([x + s*(p[:, 0]*c - p[:, 1]*n), y + s*(p[:, 0]*n + p[:, 1]*c)], 1), z) for p, z in paths]
def ell(x, y, rx, ry=None, n=40): ry = ry or rx; t = np.linspace(0, 2*math.pi, n, endpoint=False); return [(np.stack([x + rx*np.cos(t), y + ry*np.sin(t)], 1), True)]

# ---------- stacking: how far forward is everything drawn so far? ----------
R = 72; G = (np.arange(R) + .5) * 64 / R; GX, GY = np.meshgrid(G, G); H = None; floor = None
def front(x, y, r=0):
    i = np.clip(((np.asarray(x) - r) * R / 64).astype(int) if r == 0 else 0, 0, R-1)
    if r == 0: j = np.clip((np.asarray(y) * R / 64).astype(int), 0, R-1); return H[j, i]
    k = (GX - x)**2 + (GY - y)**2 <= max(r, 1)**2; return H[k].max() if k.any() else H[min(R-1, max(0, int(y*R/64))), min(R-1, max(0, int(x*R/64)))]
def inside(p):
    k = np.zeros_like(GX, bool); a = p; b = np.roll(p, -1, 0)
    for (x1, y1), (x2, y2) in zip(a, b):
        c = ((y1 > GY) != (y2 > GY)); k ^= c & (GX < (x2-x1) * (GY-y1) / ((y2-y1) or 1e-9) + x1)
    return k
def raise_(k, z): H[k] = np.maximum(H[k], z)
def link(o): bpy.context.collection.objects.link(o); return o
def wrap_floor(y): return floor[1] + (y - floor[0]) * U / TE

# ---------- shapes ----------
def slab(paths, c, th=.34, z=None, bev=.055, kind='', lay=None):
    k = np.zeros_like(GX, bool)
    for p, _ in paths: k ^= inside(p)
    if lay is None: lay = floor is not None and min(p[:, 1].min() for p, _ in paths) > floor[0] - 3 and not kind.startswith('up')
    if z is None: z = (H[k].max() if k.any() else 0) + (.10 if th > .2 else th * .6)
    cu = bpy.data.curves.new('p', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'
    if lay: th = .05; bev = .03
    cu.extrude = max(.01, th / 2 - bev); cu.bevel_depth = bev; cu.bevel_resolution = 3; cu.offset = -bev * .6
    for p, _ in paths:
        q = p[np.r_[True, np.abs(np.diff(p, axis=0)).sum(1) > 1e-3]]; 
        if np.abs(q[0] - q[-1]).sum() < 1e-3: q = q[:-1]
        if len(q) < 3: continue
        s = cu.splines.new('POLY'); s.points.add(len(q) - 1); s.use_cyclic_u = True
        for i, (a, b) in enumerate(q): s.points[i].co = ((X(a), Y(b), 0, 1) if not lay else (X(a), (Y(b) - Y(floor[0])) / math.sin(EL), 0, 1))
    o = link(bpy.data.objects.new('p', cu)); cu.materials.append(clay(c, kind.replace('up', '')))
    if lay: laid[k] = True
    if lay: o.matrix_world = Matrix.Translation((0, Y(floor[0]), floor[1] + .16)) @ Matrix.Rotation(EL - math.pi / 2, 4, 'X')
    else: o.location.z = z - th / 2; raise_(k, z)
    return z
def tube(paths, c, w, kind='', hug=True, z=None):
    for p, cyc in paths:
        L = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]; n = max(2, int(L[-1] / 1.1)); t = np.linspace(0, L[-1], n + 1); q = np.stack([np.interp(t, L, p[:, 0]), np.interp(t, L, p[:, 1])], 1); r = max(.35, w / 2) * U
        if floor is not None and q[:, 1].min() > floor[0] - 3 and hug: zz = np.array([wrap_floor(max(y, floor[0])) for y in q[:, 1]]) + r * .3; zz = np.maximum(zz, front(q[:, 0], q[:, 1]) * 0 + zz)
        elif hug and z is None:
            zz = front(q[:, 0], q[:, 1]) + r * .7
            for _ in range(4): zz = np.maximum(zz, np.convolve(np.pad(zz, 2, 'edge'), np.ones(5) / 5, 'valid'))
        else: zz = np.full(len(q), (front(32, 32, 30) if z is None else z) + r)
        cu = bpy.data.curves.new('l', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 5; s = cu.splines.new('POLY'); s.points.add(len(q) - 1); s.use_cyclic_u = cyc; cu.use_fill_caps = True
        for i in range(len(q)): s.points[i].co = (X(q[i, 0]), Y(q[i, 1]), zz[i], 1)
        cu.materials.append(clay(c, kind)); link(bpy.data.objects.new('l', cu))
        if not cyc:
            for i in (0, -1): sphere(X(q[i, 0]), Y(q[i, 1]), zz[i], r, c, kind)
        j = np.clip((q[:, 1] * R / 64).astype(int), 0, R-1); i = np.clip((q[:, 0] * R / 64).astype(int), 0, R-1); H[j, i] = np.maximum(H[j, i], zz)
_ball = None
def sphere(x, y, z, r, c, kind='', mat=None):
    global _ball
    if _ball is None or _ball.name not in bpy.data.meshes:
        import bmesh; bm = bmesh.new(); bm.loops.layers.uv.new('UVMap'); bmesh.ops.create_uvsphere(bm, u_segments=48, v_segments=28, radius=1, calc_uvs=True); _ball = bpy.data.meshes.new('ball'); bm.to_mesh(_ball); bm.free(); _ball.polygons.foreach_set('use_smooth', [True] * len(_ball.polygons)); _ball.use_fake_user = True; _ball.materials.append(None)
    o = link(bpy.data.objects.new('b', _ball)); o.location = (x, y, z); o.scale = (r, r, r) if np.isscalar(r) else r; o.material_slots[0].link = 'OBJECT'; o.material_slots[0].material = mat or clay(c, kind); return o
def dome(x, y, rx, ry, c, kind='', mat=None, flat=None):
    rx *= U; ry *= U; d = min(rx, ry) * (flat or (1 if max(rx, ry) < 1 else .62)); r = min(rx, ry) / U
    if floor is not None and y > floor[0] and max(rx, ry) < 1: z = wrap_floor(y + ry / U * .8)
    else: z = front(x, y, r * .55) + (d * .55 if max(rx, ry) < 1.2 else .05)
    o = sphere(X(x), Y(y), z, (rx, ry, d), c, kind, mat); k = 1 - ((GX - x) * U / rx)**2 - ((GY - y) * U / ry)**2; H[k > 0] = np.maximum(H[k > 0], z + d * np.sqrt(k[k > 0])); return o

# ---------- models built by creatures.py / props.py ----------
_cache = {}
def glb(name):
    if name in _cache: return _cache[name]
    b = open(f'{ROOT}/models/{name}.glb', 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20+n]); B = b[28+n:]; T = {5126: np.float32, 5120: np.int8, 5121: np.uint8, 5123: np.uint16, 5125: np.uint32}; K = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
    def get(i):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; t = np.dtype(T[a['componentType']]); k = K[a['type']]; st = v.get('byteStride', t.itemsize * k); r = np.lib.stride_tricks.as_strided(np.frombuffer(B, t, offset=v['byteOffset']), (a['count'], k), (st, t.itemsize)).astype(float); return r / np.iinfo(t).max if a.get('normalized') else r
    J = {}; nodes = j['nodes']; js = j.get('skins', [{}])[0].get('joints', []); par = {c: i for i in js for c in nodes[i].get('children', [])}
    def pos(i): p = np.array(nodes[i]['translation']); return p + pos(par[i]) if i in par else p
    names = [nodes[i]['name'] for i in js]; J = {nodes[i]['name']: (nodes[par[i]]['name'] if i in par else None, pos(i)) for i in js}; P = []
    for p in j['meshes'][0]['primitives']: at = p['attributes']; P.append((j['materials'][p['material']]['name'], get(at['POSITION']), get(at['NORMAL']), get(at['COLOR_0'])[:, :3], get(p['indices']).astype(int).reshape(-1, 3), get(at['JOINTS_0']).astype(int) if js else None, get(at['WEIGHTS_0']) if js else None))
    _cache[name] = (names, J, P); return _cache[name]
KM = {}
def model(name, x, y, s, turn=0, tint=None, pose=None, base=True, tilt=EL, roll=0, z=None, stand=0):
    """base: (x,y) is where the feet touch; else its centre"""
    names, J, P = glb(name); pose = pose or {}; W = {}
    for n in names:
        par, p = J[n]; L = np.eye(4); L[:3, 3] = p - (J[par][1] if par else 0)
        if n in pose: a = pose[n]; L[:3, :3] = np.array(Matrix.Rotation(a[0], 3, 'X') @ Matrix.Rotation(a[1], 3, 'Y') @ Matrix.Rotation(a[2], 3, 'Z'))
        W[n] = W[par] @ L if par else L
    M = np.stack([W[n] @ np.block([[np.eye(3), -J[n][1][:, None]], [np.zeros((1, 3)), np.ones((1, 1))]]) for n in names]) if names else None; Q = []
    for k, v, nn, c, t, ji, w in P:
        if M is not None and pose: A = np.einsum('vk,vkij->vij', w, M[ji]); v = np.einsum('vij,vj->vi', A[:, :3, :3], v) + A[:, :3, 3]; nn = np.einsum('vij,vj->vi', A[:, :3, :3], nn)
        tc = (tint or {}).get(k); Q.append((k, v, nn, c * hexc(tc) if tc else c, t))
    V = np.vstack([q[1] for q in Q]); Rm = Matrix.Rotation(math.radians(roll), 4, 'Z') @ Matrix.Rotation(tilt, 4, 'X') @ Matrix.Rotation(math.radians(turn), 4, 'Y'); Rn = np.array(Rm)[:3, :3]; T = V @ Rn.T * s
    lo, hi = T.min(0), T.max(0); half = (hi[2] - lo[2]) / 2; off = np.array([0, 0, 0.]) if base else -(lo + hi) / 2
    if z is None: z = (wrap_floor(y) if floor is not None and base and y >= floor[0] - 1 else front(x, y - (6 if base else 0), 4) + (half * .8 if not base else half * .5))
    MW = Matrix.Translation((X(x) + off[0], Y(y) + off[1], z + off[2])) @ Rm @ Matrix.Scale(s, 4)
    for k, v, nn, c, t in Q:
        me = bpy.data.meshes.new(name); me.from_pydata(v.tolist(), [], t.tolist()); a = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.hstack([c, np.ones((len(c), 1))]).ravel()); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.update(); me.normals_split_custom_set_from_vertices(unit(nn).tolist()); me.materials.append(material(k)); o = link(bpy.data.objects.new(name, me)); o.matrix_world = MW
    bx = (T + off) / U; k = (GX > x + bx[:, 0].min()) & (GX < x + bx[:, 0].max()) & (GY > y - bx[:, 1].max()) & (GY < y - bx[:, 1].min()); raise_(k, z + off[2] + hi[2] * .6)
FLAP = lambda a, b=.5: {'w1L': (-a, 0, 0), 'w2L': (-a * b, 0, 0), 'w1R': (a, 0, 0), 'w2R': (a * b, 0, 0)}

def earth():
    if 'earth' in mats: return mats['earth']
    m = bpy.data.materials.new('earth'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(f'{ROOT}/img/earth.png', check_existing=True); t.image.colorspace_settings.name = 'Non-Color'; s = nt.nodes.new('ShaderNodeSeparateColor'); nt.links.new(t.outputs[0], s.inputs[0])
    r = nt.nodes.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position = .46; e[0].color = (*hexc('#1f7fc0'), 1); e[1].position = .5; e[1].color = (*hexc('#6fb64b'), 1); nt.links.new(s.outputs[0], r.inputs[0]); nt.links.new(r.outputs[0], b.inputs['Base Color']); bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Distance'].default_value = .06; nt.links.new(r.outputs[1] if False else s.outputs[0], bp.inputs['Height']); nt.links.new(bp.outputs[0], b.inputs['Normal']); b.inputs['Roughness'].default_value = .35; b.inputs['Coat Weight'].default_value = .3; mats['earth'] = m; return m

class S: # one method per word used in cards.txt
    def ground(y, c, *_):
        global floor
        z = front(32, y, 6) + .1; floor = (y, z); n = 90; D = (64 - y + 12) * U / math.sin(EL); V = []; F = []; r = np.random.RandomState(int(y)); 
        for j in range(n // 2 + 1):
            for i in range(n + 1): a = (i / n - .5) * 9.5; d = D * j / (n // 2); h = .10 * (noise(np.array([a * .8, d * .8, y * .1]), 1.) - .5) * 2; V.append((a, Y(y) + h * math.cos(EL) - d * math.sin(EL), z + d * math.cos(EL) + h * math.sin(EL)))
        W = n + 1; F = [(j*W+i, (j+1)*W+i, (j+1)*W+i+1, j*W+i+1) for j in range(n // 2) for i in range(n)]; k = len(V); V += [(v[0], v[1] - 2.5, v[2] - .02) for v in V[:W]]; F += [(i, i+1, k+i+1, k+i) for i in range(n)]
        me = bpy.data.meshes.new('g'); me.from_pydata(V, [], F); me.polygons.foreach_set('use_smooth', [True] * len(F)); me.materials.append(clay(c)); link(bpy.data.objects.new('g', me)); H[GY > y] = np.maximum(H[GY > y], z + (GY[GY > y] - y) * U / TE)
        rgb = hexc(c); later.append((y, c, z, r)) if rgb[1] > rgb[0] * 1.25 and rgb[1] > rgb[2] * 1.5 else None
    def flat(y, c, y2=64, *_): slab([(np.array([(-14, y), (78, y), (78, y2 + (14 if y2 >= 64 else 0)), (-14, y2 + (14 if y2 >= 64 else 0))], float), True)], c, .5, lay=False)
    def layers(y, *c):
        n = len(c)
        for i, k in enumerate(c): yy = y + i * (64 - y) / n; slab(path(f'M-16 {yy}q8 -5 16 0t16 0t16 0t16 0t16 0t16 0V84H-16Z'), k, .5, lay=False)
    def sun(x, y, r, c='#ffc928'):
        z = front(x, y, r) + .15; sphere(X(x), Y(y), z, (r*U, r*U, r*U*.8), c, 'glow')
        for i in range(12): a = i * math.pi / 6; tube([(np.array([(x + math.cos(a)*r*k, y + math.sin(a)*r*k) for k in (1.35, 1.7 if i % 2 else 1.55)]), False)], c, r * .2, 'glow', False, z - .1)
        l = bpy.data.lights.new('s', 'POINT'); l.energy = 40 * (r / 8); l.color = tuple(hexc('#ffcf7a')); l.shadow_soft_size = r * U; o = link(bpy.data.objects.new('s', l)); o.location = (X(x), Y(y), z + 1.2)
    def ball(x, y, r, c, ry=None): dome(x, y, r, ry or r, c, 'gloss' if c == '#20130c' else '')
    def moon(x, y, r, c='#f7f1dd'): slab(path(f'M{x} {y-r}A{r} {r} 0 1 0 {x+r} {y+r*.2}A{r*.8} {r*.8} 0 0 1 {x} {y-r}Z'), c, .5, kind='upglow', bev=.16)
    def stars(n):
        r = np.random.RandomState(int(n)); 
        for i in range(int(n) * 4): sphere(r.uniform(-3.6, 3.6), r.uniform(-3.4, 3.6), -.35, r.choice([.018, .026, .045]), '#fff3d6', 'glow')
    def cloud(x, y, s=1, c='#fff'):
        z = front(x, y, 9 * s) + .45 * s
        for a, b, d, r in ((0,0,0,8),(9,2,.1,6),(-9,2,.1,6),(4.5,-3,-.2,5.5),(-5,-2.5,-.15,5.5),(4,4,.4,5),(-4,4,.4,5),(13,4.5,0,3.8),(-13,4.5,0,3.8),(0,4.5,.5,4.6),(9,5,.3,3.8),(-9,5,.3,3.8)): sphere(X(x + a*s), Y(y + b*s), z + d*s, (r*s*U, r*s*U*.92, r*s*U*.9), c, 'clay')
        k = np.hypot((GX - x) / 1.7, GY - y - 1) < 9 * s; raise_(k, z + .7 * s)
    def drop(x, y, s=1, c='#2f9fe0'):
        z = front(x, y, 4 * s) + .3 * s; pr = [(0, -8), (.7, -6.4), (2.2, -3.2), (4.4, 0), (5.9, 3), (6, 5), (5, 8), (2.8, 9.7), (0, 10.2)]; lathe(X(x), Y(y), z, [(a * s * U, -b * s * U) for a, b in pr], c, 'water')
    def rain(x, y, n=5, c='#2f86d0'):
        for i in range(int(n)): tube(path(f'M{x+i*6} {y+(i%2)*5}l-2 6'), c, 1.7, 'gloss', False, front(32, 32, 30) * .5 + .2 + .5 * (i % 3))
        for i in range(int(n)): tube(path(f'M{x+i*6-2} {y+13+(i%2)*5}l-2 6'), c, 1.4, 'gloss', False, .1 + .4 * (i % 2))
    def flake(x, y, s=1, c='#fff'):
        z = front(x, y, 7 * s)
        for a in range(6): tube(xf(path('M0 0V-9M-3 -7.500L0 -4.500L3 -7.500M-2 -4L0 -2L2 -4'), x, y, s, a * 60), c, 1.3 * s, 'ice' if c == '#fff' else '', False, z)
        sphere(X(x), Y(y), z + .06 * s, .13 * s, c, 'ice' if c == '#fff' else '')
    def bolt(x, y, s=1, c='#ffe14a'): slab(xf(path('M2-12L-7 2H-1L-3 13L7-3H1Z'), x, y, s), c, .4, kind='upglow')
    def mt(x, y, s=1, c='#8c7a78', cap=''):
        n = 46; V = []; F = []; wx, hh = 19 * s * U, 28 * s * U; by = y + 14 * s; z0 = (wrap_floor(by) if floor is not None and by >= floor[0] else front(x, y, 8 * s)); C = []; rk = hexc(c); sn = hexc(cap or c)
        for j in range(n + 1):
            for i in range(n + 1):
                a, d = (i / n - .5) * 2, (j / n - .5) * 2; r = math.hypot(a, d); q = np.array([a * 2.3 + x * .1, d * 2.3, s]); ridge = 1 - abs(2 * noise(q, 1.6) - 1); h = max(0, 1 - r)**1.12 * (.80 + .36 * ridge) + .035 * noise(q, 7.) * (r < 1); V.append((a * wx, h * hh, d * wx * .75)); C.append(sn if cap and h > .55 + .22 * noise(q, 3.5) - .05 else rk * (.75 + .5 * noise(q, 5.)))
        W = n + 1; F = [(j*W+i, (j+1)*W+i, (j+1)*W+i+1, j*W+i+1) for j in range(n) for i in range(n)]; me = bpy.data.meshes.new('m'); me.from_pydata(V, [], F); at = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); at.data.foreach_set('color', np.hstack([np.array(C), np.ones((len(C), 1))]).ravel()); me.materials.append(material('rock')); o = link(bpy.data.objects.new('m', me)); o.matrix_world = Matrix.Translation((X(x), Y(by), z0)) @ Matrix.Rotation(EL * .7, 4, 'X'); k = inside(np.array([(x - 15*s, by), (x, y - 12*s), (x + 15*s, by)])); raise_(k, z0 + .45 * s)
    def wave(y, c, a=4): slab(path(f'M-16 {y}q8-{a*2} 16 0t16 0t16 0t16 0t16 0t16 0V84H-16Z'), c, .5, lay=False)
    def curl(x, y, s=1, c='#2f9fe0'): slab(xf(path('M-20 16C-14-14 6-20 14-8C17-2 12 4 7 1C10-3 4-6 1-1C-3 7 6 14 20 16Z'), x, y, s), c, .9, bev=.2)
    def tree(x, y, s=1, c='#3f9b57'): model('tree', x, y + 10 * s, 1.95 * s, x * 37, {'leaf': c})
    def pine(x, y, s=1, c='#2f8a50'): model('pine', x, y + 11 * s, 2.25 * s, x * 23, {'leaf': c})
    def leaf(x, y, s=1, c='#4fa84a', r=0): slab(xf(path('M0-10C9-5 8 6 0 10C-8 6-9-5 0-10Z'), x, y, s, r), c, .22, kind='up', bev=.09); tube(xf(path('M0-7V13M0 0l4-3M0 0l-4-3M0 5l4-3M0 5l-4-3'), x, y, s, r), '#d5ecc0', .8 * s**.5, 'clay')
    def flame(x, y, s=1):
        for a, b, c, k in ((0, 0, '#ff6a1f', 1), (0, 3, '#ffd23e', .55)): z = front(x, y, 4 * s) + .1; lathe(X(x), Y(y + b * s), z + .1 * (k < 1) * s, [(q * s * U * k, -h * s * U * k) for q, h in ((0, -13), (1.2, -10), (3.2, -6), (5.8, -1), (7.4, 4), (6, 8.5), (3, 10.5), (0, 11))], c, 'glow', .55 if k == 1 else .9)
    def arrow(x, y, r=0, c='#fff', s=1): slab(xf(path('M-9 -2H2V-6L10 0L2 6V2H-9Z'), x, y, s, r), c, .3, kind='upgloss', bev=.08)
    def spiral(x, y, s=1, c='#fff', w=3):
        for q in range(2): t = np.linspace(.3, 1, 70); a = t * 9.5 + q * math.pi; rr = 17 * s * t**1.6; tube([(np.stack([x + rr*np.cos(a), y + rr*np.sin(a)], 1), False)], c, w * 1.25, 'clay' if c == '#fff' else '', True)
    def rock(x, y, s=1, c='#8a6f66'): model('rock', x, y, .82 * s, x * 41 + y, {'rock': c}, base=False)
    def gem(x, y, s=1, c='#a77be0', r=0): lathe(X(x), Y(y), front(x, y, 5 * s) + .3 * s, [(a * s * U, -b * s * U) for a, b in ((0, -13), (5, -7), (5, 8), (0, 12))], c, 'crystal', 1, 6, r)
    def fish(x, y, s=1, c='#f58a2a'): model('clownfish' if c == '#f58a2a' else 'tang', x, y, 2.05 * s, -18, None if c == '#f58a2a' else {'gloss': c, 'skin': c}, {'s1': (0, .25, 0), 'tail': (0, -.5, 0)}, False, .12)
    def bird(x, y, s=1, c='#2f3b6b'): model('bird', x, y, .92 * s, 32, {'coat': c if c != '#2f3b6b' else '#5f7fd0'}, FLAP(.62 if int(x) % 20 < 10 else -.35, .5), False, .35, 8)
    def rings(x, y, r, *c):
        n = len(c); z = front(x, y, r * .6)
        for i, k in enumerate(c): q = r * (1 - i / n); slab(ell(x, y, q, n=80), k, .3, z=z + .16 + .11 * i, kind='uphot' if k in HOT and band == 'deep' else 'up', bev=.06)
    def bow(x, y, r):
        for i, c in enumerate(['#e5484d', '#f58a2a', '#ffd23e', '#4fb04c', '#2f86d0', '#7b4fc9']): q = r - i * 3; tube(path(f'M{x-q} {y}A{q} {q} 0 0 1 {x+q} {y}'), c, 3.1, 'gloss', False, .2)
    def globe(x, y, r): o = dome(x, y, r, r, '#fff', '', earth(), 1); o.rotation_euler = (math.radians(-68), 0, math.radians(0)); o.rotation_euler = (Matrix.Rotation(math.radians(20), 3, 'X') @ Matrix.Rotation(math.radians(-140), 3, 'Y') @ Matrix.Rotation(math.radians(-90), 3, 'X')).to_euler()
    def flower(x, y, s=1, c='#ff7fa6'): model('flower', x, y + 21 * s, 3.7 * s, x * 9, {'petal': c}, None, True, .55)
    def bee(x, y, s=1):
        z = front(x, y, 6 * s) + .55 * s; f = s * U; sphere(X(x), Y(y), z, (7*f, 4.8*f, 4.8*f), '#ffc928', 'clay')
        for q in (-3.4, -.2, 3): w = 4.8 * math.sqrt(1 - (q / 7)**2); bpy.ops.mesh.primitive_torus_add(major_radius=w*f, minor_radius=.75*f, major_segments=48, location=(X(x) + q*f, Y(y), z), rotation=(0, math.pi/2, 0)); o = bpy.context.object; o.data.materials.append(clay('#20130c', 'gloss')); o.data.polygons.foreach_set('use_smooth', [True]*len(o.data.polygons))
        sphere(X(x) + 7.2*f, Y(y) + .4*f, z, 3*f, '#2a1c12', 'clay'); sphere(X(x) + 8.6*f, Y(y) + 1*f, z + 2*f, .9*f, '#ffffff', 'gloss')
        for a, b in ((-2, 25), (2, -15)): o = sphere(X(x) + a*f, Y(y) + 6.4*f, z + .5*f, (2.6*f, 4.6*f, .5*f), '#ffffffbb', 'ice'); o.rotation_euler.z = math.radians(b)
    def butterfly(x, y, s=1, c=''): model('butterfly', x, y, 1.2 * s, 0, None, {'wL': (-.35, 0, 0), 'hL': (-.35, 0, 0), 'wR': (.35, 0, 0), 'hR': (.35, 0, 0)}, False, 1.15, 70)
    def shroom(x, y, s=1, c='#e5484d'):
        z = wrap_floor(y + 11*s) if floor is not None and y + 11*s > floor[0] else front(x, y + 5*s, 5 * s) + .35 * s; f = s * U; lathe(X(x), Y(y), z, [(0, -11.5*f), (3.4*f, -11*f), (2.7*f, -6*f), (2.4*f, -1*f), (2.6*f, 1*f)], '#fff3dc', 'clay'); lathe(X(x), Y(y), z, [(0, 8.6*f), (4*f, 7.9*f), (8*f, 5*f), (10.6*f, .8*f), (10.8*f, -.9*f), (9*f, -1.2*f), (2.6*f, .2*f)], c, 'gloss')
        for a, b, r in ((-.5, .55, 1.7), (.45, .75, 1.5), (.1, .15, 1.9), (.95, .2, 1.3), (-1.1, .15, 1.2)): sphere(X(x) + math.sin(a)*math.cos(b)*10*f, Y(y) + (.6 + 8*math.sin(b))*f, z + math.cos(a)*math.cos(b)*10*f, r*f, '#ffffff', 'clay')
    def shell(x, y, s=1, c='#c8854a'):
        z = front(x, y, 8 * s) + .3*s; n = 260; V = []; sg = 20
        for i in range(n):
            t = i / (n - 1); a = t * 2 * math.pi * 3.1; r = 13 * s * U * math.exp(2.9 * (t - 1)); w = r * .52 * (1 + .05 * math.sin(a * 11)); cx, cy = r * .62 * math.cos(a), r * .62 * math.sin(a)
            for j in range(sg): b = j / sg * 2 * math.pi; V.append((X(x) + cx + w * math.cos(b) * math.cos(a), Y(y) + cy + w * math.cos(b) * math.sin(a), z + w * math.sin(b)))
        F = [(i*sg+j, i*sg+(j+1) % sg, (i+1)*sg+(j+1) % sg, (i+1)*sg+j) for i in range(n-1) for j in range(sg)]; me = bpy.data.meshes.new('sh'); me.from_pydata(V, [], F); me.polygons.foreach_set('use_smooth', [True]*len(F)); me.materials.append(clay(c, 'gloss')); link(bpy.data.objects.new('sh', me)); raise_(np.hypot(GX-x, GY-y) < 12*s, z + .3*s)
    def bone(x, y, s=1, r=0, c='#fff3dc'):
        tube(xf(path('M-9 0H9'), x, y, s, r), c, 4 * s, 'clay')
        for a, b in ((-10, -2.5), (-10, 2.5), (10, -2.5), (10, 2.5)): (p, _), = xf([(np.array([[a, b]], float), 0)], x, y, s, r); dome(p[0, 0], p[0, 1], 3.2*s, 3.2*s, c, 'clay')
    def paw(x, y, s=1, c='#6b4a35', r=0):
        for a, l in ((-32, 13), (0, 16), (32, 13)): slab(xf(path(f'M-2.600 4C-3.600 -2 -2 -{l-4} 0 -{l}C2 -{l-4} 3.600 -2 2.600 4C1 6 -1 6 -2.600 4Z'), x, y, s, r + a), c, .1, bev=.04, lay=True if floor and y > floor[0] else None, kind='' if floor and y > floor[0] else 'up')
        if floor and y > floor[0]: slab(ell(x, y + 1, 4.5*s), c, .1, lay=True)
        else: dome(x, y + 1, 4.5*s, 4.5*s, c, 'clay', flat=.3)
    def coral(x, y, s=1, c='#ff6f7d'): model('coral_branch', x, y + 14 * s, 1.75 * s, x * 7, {'coral': c})
    def mammoth(x, y, s=1, c=''): model('mammoth', x, y + 12 * s, .66 * s, 28)
    def person(x, y, s=1, c=''): model('child', x, y + 13 * s, 3.1 * s, -62, {'shirt': '#c98a4a'}, {'armAL': (-.5, 0, .5), 'lAL': (0, 0, .3), 'lAR': (0, 0, -.3)})
    def line(c, w, *d): tube(path(','.join(map(str, d))), c, w)
    def p(c, *d): slab(path(','.join(map(str, d))), c)
    def up(c, *d): slab(path(','.join(map(str, d))), c, lay=False, kind='up')
    def m(name, x, y, s=1, turn=0, base=1, *t): # m:name,x,y,size,turn,stands?,material=#colour...
        tint = dict(q.split('=') for q in t if '=' in q and q.split('=')[1].startswith('#')); po = {q.split('=')[0]: tuple(float(v) for v in q.split('=')[1].split('/')) for q in t if '=' in q and '/' in q}; model(name, x, y, s, turn, tint, po or None, bool(base))
    def trail(x0, y0, x1, y1, w, c): V, N, T = loft([(X(x0), Y(y0), .25, .004), (X((x0+x1)/2), Y((y0+y1)/2), .25, w*U*.45), (X(x1), Y(y1), .25, w*U), (X(x1 + (x1-x0)*.05), Y(y1 + (y1-y0)*.05), .25, w*U*.3)], 40, 28); me = bpy.data.meshes.new('t'); me.from_pydata(V.tolist(), [], T.tolist()); me.polygons.foreach_set('use_smooth', [True]*len(T)); me.materials.append(clay(c, 'glow')); link(bpy.data.objects.new('t', me)); raise_(np.hypot(GX - x1, GY - y1) < w, .3)
    def lamp(x, y, c='#ffb060', e=60): l = bpy.data.lights.new('p', 'POINT'); l.energy = e; l.color = tuple(hexc(c)); l.shadow_soft_size = .4; o = link(bpy.data.objects.new('p', l)); o.location = (X(x), Y(y), front(x, y, 4) + 1)

later = []
def grow(y, c, z, r):
    bare = [(i, j) for j in range(R) for i in range(R) if G[j] > y + 2 and abs(H[j, i] - (z + (G[j] - y) * U / TE)) < .02 and not laid[j, i]]
    for i in r.permutation(len(bare))[:70]: a, b = bare[i]; keep = H.copy(); model('grass', G[a], G[b], r.uniform(1.3, 2.3), r.uniform(0, 360), {'leaf': c}); H[:] = keep
def lathe(x, y, z, pr, c, kind='', flat=1., seg=36, roll=0):
    p = np.array(pr, float)
    if kind not in ('crystal',) and len(p) > 3: q = catmull(np.c_[p, np.zeros(len(p)), np.ones(len(p))], 6)[:, :2]; q[:, 0] = np.maximum(q[:, 0], 0); p = q
    V = [(r * math.cos(2*math.pi*j/seg), h, r * math.sin(2*math.pi*j/seg) * flat) for r, h in p for j in range(seg)]; F = [(i*seg+j, i*seg+(j+1) % seg, (i+1)*seg+(j+1) % seg, (i+1)*seg+j) for i in range(len(p)-1) for j in range(seg)]; me = bpy.data.meshes.new('la'); me.from_pydata(V, [], F); o = link(bpy.data.objects.new('la', me)); import bmesh; bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    if kind == 'crystal':
        m = bpy.data.materials.new('cr'); m.use_nodes = True; I = m.node_tree.nodes['Principled BSDF'].inputs; I['Base Color'].default_value = (*hexc(c), 1); I['Roughness'].default_value = .06; I['Transmission Weight'].default_value = .45; I['Coat Weight'].default_value = 1; I['Emission Color'].default_value = (*hexc(c), 1); I['Emission Strength'].default_value = .22; me.materials.append(m); o.modifiers.new('b', 'BEVEL').width = .025
    else: me.polygons.foreach_set('use_smooth', [True]*len(me.polygons)); me.materials.append(clay(c, kind))
    o.location = (x, y, z); o.rotation_euler = (.15, .3, math.radians(-roll)) if kind == 'crystal' else (0, 0, 0); R0 = max(a for a, _ in pr) / U; raise_((np.abs(X(GX) - x) < R0*U*.8) & (Y(GY) - y < p[:, 1].max()) & (Y(GY) - y > p[:, 1].min()), z + R0*U*.8*flat); return o

def stage(bg, size, spp):
    sc = bpy.context.scene; gpu(); w = bpy.data.worlds.get('w') or bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; dark = hexc(bg).mean() < .08; N = w.node_tree.nodes['Background']; N.inputs[0].default_value = (.62, .74, 1, 1) if not dark else (.30, .34, .62, 1); N.inputs[1].default_value = .55 if not dark else .35
    # backdrop with a soft centre glow
    m = bpy.data.materials.new('bg'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; tc = nt.nodes.new('ShaderNodeTexCoord'); g = nt.nodes.new('ShaderNodeTexGradient'); g.gradient_type = 'SPHERICAL'; mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.2, .2, .2); mp.inputs['Location'].default_value = (.12, -.14, 0); nt.links.new(tc.outputs['Object'], mp.inputs[0]); nt.links.new(mp.outputs[0], g.inputs[0]); r = nt.nodes.new('ShaderNodeValToRGB'); c = hexc(bg); r.color_ramp.elements[0].color = (*(c * .62), 1); r.color_ramp.elements[1].color = (*np.clip(c * 1.35 + .03, 0, 1), 1); nt.links.new(g.outputs[0], r.inputs[0]); nt.links.new(r.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .9; b.inputs['Emission Strength'].default_value = .28; nt.links.new(r.outputs[0], b.inputs['Emission Color'])
    me = bpy.data.meshes.new('bg'); me.from_pydata([(-9, -9, 0), (9, -9, 0), (9, 9, 0), (-9, 9, 0)], [], [(0, 1, 2, 3)]); me.materials.append(m); o = link(bpy.data.objects.new('bg', me)); o.location.z = -.9
    k = .8 if not dark else .75; light((-4.5, 6, 8), 2.6, 620 * k, (1, .92, .80), (0, 0, 0)); light((6, 1, 5), 4, 130 * k, (.68, .82, 1), (0, 0, 0)); light((2.5, 5, -.2), 2, 150 * k, (1, .85, .7), (0, 0, .3))
    c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = 6.2; o = link(bpy.data.objects.new('c', c)); o.location = (0, 0, 15.4 + .3); sc.camera = o
    sc.render.resolution_x = sc.render.resolution_y = size; sc.cycles.samples = spp; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 5; sc.view_settings.view_transform = 'Khronos PBR Neutral'; sc.view_settings.look = 'None'; sc.view_settings.exposure = .55; sc.render.image_settings.file_format = 'WEBP'; sc.render.image_settings.quality = 82; sc.render.use_persistent_data = False
def clear():
    global mats, _ball
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    for col in (bpy.data.meshes, bpy.data.curves, bpy.data.lights, bpy.data.cameras):
        for d in list(col): col.remove(d)
    for m in list(bpy.data.materials):
        if not m.name.startswith('zr-'): bpy.data.materials.remove(m)
    mats = {}; _ball = None
def draw(spec, b, size, spp):
    global H, floor, band, laid
    clear(); later.clear(); laid = np.zeros((R, R), bool); band = b; H = np.zeros((R, R)); floor = None
    for tok in spec.split(' ; '):
        k, _, a = tok.strip().partition(':'); a = [float(v) if re.fullmatch(r'-?\d*\.?\d+', v) else v for v in a.split(',')] if a else []
        if k == 'bg': stage(a[0], size, spp)
        elif k in ('p', 'line', 'up'): getattr(S, k)(*[a[0]] + ([a[1]] if k == 'line' else []), tok.split(',', 2 if k == 'line' else 1)[-1])
        else: getattr(S, k)(*a)
    for g in later: grow(*g)
if __name__ == '__main__':
    args = sys.argv[sys.argv.index('--') + 1:]; out, size, spp = args[0], int(args[1]), int(args[2]); part, of = map(int, args[3].split('/')); only = set(args[4:]); reset(); import time
    L = [l.rstrip('\n').split(' | ', 1) for l in open(f'{HERE}/cards.txt') if l.strip()]; L = [q for q in L if not only or q[0].split('/')[1] in only][part::of]
    for key, spec in L:
        b, n = key.split('/'); t = time.time()
        for tries in range(3): # a busy GPU sometimes drops a frame: draw it again
            try: draw(spec, b, size, spp); bpy.context.scene.render.filepath = f'{out}/{n}.webp'; bpy.ops.render.render(write_still=True); print(n, round(time.time() - t, 1), flush=True); break
            except Exception as e: print('FAIL', n, repr(e)[:200], flush=True); time.sleep(3)
