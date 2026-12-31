"""Sculpting toolkit: smooth distance-field bodies, painted + rigged, written to compact GLB.
Author space: +x forward, +y up, +z the animal's left. Run through Blender (needs bpy, openvdb)."""
import bpy, math, json, struct, os, sys
import numpy as np, openvdb
from mathutils import Vector
from mathutils.bvhtree import BVHTree
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
F = np.float32

def hexc(s):
    if len(s) == 4: s = '#' + ''.join(k * 2 for k in s[1:])
    v = np.array([int(s[i:i+2], 16) / 255 for i in (1, 3, 5)]); return np.where(v <= .04045, v / 12.92, ((v + .055) / 1.055) ** 2.4)
def mix(a, b, t):
    t = np.asarray(t)[..., None]; return a * (1 - t) + b * t
def sst(a, b, v):
    t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def unit(v): return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)

_r = np.random.RandomState(5); _N = _r.rand(32, 32, 32).astype(F)
def noise(P, f=1., o=0.):
    q = np.asarray(P) * f + o; i = np.floor(q).astype(int); t = q - i; t = t * t * (3 - 2 * t); r = 0
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1):
                w = (t[..., 0] if a else 1 - t[..., 0]) * (t[..., 1] if b else 1 - t[..., 1]) * (t[..., 2] if c else 1 - t[..., 2])
                r = r + w * _N[(i[..., 0] + a) % 32, (i[..., 1] + b) % 32, (i[..., 2] + c) % 32]
    return r
def fbm(P, f=1., o=0.): return noise(P, f, o) * .55 + noise(P, f * 2.1, o + 3) * .28 + noise(P, f * 4.3, o + 9) * .17
def cells(P, f):
    """distance to nearest / second jittered cell centre: scales, brain folds, cracks"""
    q = np.asarray(P) * f; i = np.floor(q).astype(int); d1 = np.full(q.shape[:-1], 9.); d2 = d1.copy()
    for a in (-1, 0, 1):
        for b in (-1, 0, 1):
            for c in (-1, 0, 1):
                j = i + (a, b, c); h = np.stack([_N[(j[..., 0] + k * 7) % 32, (j[..., 1] + k * 13) % 32, (j[..., 2] + k * 3) % 32] for k in range(3)], -1)
                d = np.linalg.norm(j + h - q, axis=-1); d2 = np.where(d < d1, d1, np.minimum(d2, d)); d1 = np.minimum(d1, d)
    return d1, d2

def catmull(pts, sub):
    p = np.array(pts, float); n = len(p)
    if n < 3 or sub < 2: return p
    e = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]]); out = []
    for i in range(1, n):
        a, b, c, d = e[i-1], e[i], e[i+1], e[i+2]
        for k in range(sub):
            t = k / sub; q = .5 * (2*b + (c-a)*t + (2*a-5*b+4*c-d)*t*t + (3*b-a-3*c+d)*t**3); q[3] = max(q[3], min(b[3], c[3]) * .85); out.append(q)
    return np.array(out + [p[-1]])
def chain_d(P, pts, zs=1., sub=5):
    q = catmull(pts, sub); d = np.full(P.shape[:-1], 9., F); S = np.array([1, 1, 1 / zs], F)
    for a, b in zip(q[:-1], q[1:]):
        A = a[:3].astype(F); ba = (b[:3] - a[:3]).astype(F) * S; v = (P - A) * S; t = np.clip(v @ ba / max(ba @ ba, 1e-9), 0, 1)
        d = np.minimum(d, np.sqrt(((v - t[..., None] * ba) ** 2).sum(-1)) - (a[3] + (b[3] - a[3]) * t))
    return d
def rotm(rz=0, ry=0, rx=0):
    c, s = math.cos, math.sin
    Z = np.array([[c(rz), -s(rz), 0], [s(rz), c(rz), 0], [0, 0, 1]]); Y = np.array([[c(ry), 0, s(ry)], [0, 1, 0], [-s(ry), 0, c(ry)]]); X = np.array([[1, 0, 0], [0, c(rx), -s(rx)], [0, s(rx), c(rx)]])
    return Y @ Z @ X
def smin(a, b, k):
    if k <= 0: return np.minimum(a, b)
    h = np.maximum(k - np.abs(a - b), 0) / k; return np.minimum(a, b) - h * h * k * .25

class Sculpt:
    def __init__(s, h, lo, hi):
        s.h = h; s.lo = np.array(lo, float); n = np.ceil((np.array(hi) - s.lo) / h).astype(int) + 1; s.n = n
        ax = [(s.lo[i] + np.arange(n[i]) * h).astype(F) for i in range(3)]; s.P = np.stack(np.meshgrid(*ax, indexing='ij'), -1); s.d = np.full(n, 1., F)
    def _box(s, lo, hi):
        a = np.clip(np.floor((np.array(lo) - s.lo) / s.h).astype(int), 0, s.n); b = np.clip(np.ceil((np.array(hi) - s.lo) / s.h).astype(int) + 1, 0, s.n)
        return tuple(slice(i, j) for i, j in zip(a, b))
    def _put(s, f, lo, hi, k, cut):
        b = s._box(lo, hi); d = f(s.P[b])
        if d.size: s.d[b] = -smin(-s.d[b], d, k) if cut else smin(s.d[b], d, k)
    def chain(s, pts, k=.12, zs=1., mir=False, cut=False, sub=5):
        for m in ((1, -1) if mir else (1,)):
            q = [(x, y, z * m, r) for x, y, z, r in pts]; a = catmull(q, sub); R = a[:, 3].max() + k + 3 * s.h
            s._put(lambda P: chain_d(P, q, zs, sub), a[:, :3].min(0) - R, a[:, :3].max(0) + R, k, cut)
        return s
    def ell(s, c, r, k=.1, rz=0, ry=0, rx=0, mir=False, cut=False):
        r = np.array(r, F)
        for m in ((1, -1) if mir else (1,)):
            C = np.array([c[0], c[1], c[2] * m], F); M = rotm(rz, ry * m, rx * m).astype(F)
            def f(P):
                q = (P - C) @ M; a = np.linalg.norm(q / r, axis=-1); b = np.linalg.norm(q / r ** 2, axis=-1); return a * (a - 1) / np.maximum(b, 1e-6)
            R = r.max() + k + 3 * s.h; s._put(f, C - R, C + R, k, cut)
        return s
    def apply(s, f, band=.35):
        k = np.abs(s.d) < band; s.d[k] = f(s.P[k], s.d[k]).astype(F); return s  # only near the surface: far cells never matter
    def soften(s, n=1):
        for _ in range(n):
            for ax in range(3): s.d = (np.roll(s.d, 1, ax) + 2 * s.d + np.roll(s.d, -1, ax)) * .25
        return s
    def sample(s, P):
        q = np.clip((P - s.lo) / s.h, 0, np.array(s.n) - 1.001); i = q.astype(int); t = q - i; r = 0
        for a in (0, 1):
            for b in (0, 1):
                for c in (0, 1): r = r + (t[:, 0] if a else 1-t[:, 0]) * (t[:, 1] if b else 1-t[:, 1]) * (t[:, 2] if c else 1-t[:, 2]) * s.d[i[:, 0]+a, i[:, 1]+b, i[:, 2]+c]
        return r
    def mesh(s, tris=16000):
        g = openvdb.FloatGrid(1.); g.copyFromArray(s.d); v, tr, qd = g.convertToPolygons(0., 0.)
        v = np.asarray(v, float) * s.h + s.lo; faces = [tuple(t) for t in tr] + [tuple(q) for q in qd]
        me = bpy.data.meshes.new('t'); me.from_pydata(v.tolist(), [], faces); me.update(); o = bpy.data.objects.new('t', me); bpy.context.collection.objects.link(o)
        bpy.context.view_layer.objects.active = o; o.select_set(True)
        # keep the biggest island only, then thin out
        m = o.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, tris / (len(tr) + 2 * len(qd))); m.use_collapse_triangulate = True
        bpy.ops.object.modifier_apply(modifier='d'); me = o.data
        V = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', V); V = V.reshape(-1, 3); T = np.array([p.vertices[:] for p in me.polygons if len(p.vertices) == 3])
        bpy.data.objects.remove(o); e = s.h * .9; N = unit(np.stack([s.sample(V + d) - s.sample(V - d) for d in np.eye(3) * e], -1))
        fn = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); 
        if (fn * N[T[:, 0]]).sum() < 0: T = T[:, ::-1]
        return V, N, T

def ao(V, N, T, n=26, dist=1.2, ground=None):
    b = BVHTree.FromPolygons(V.tolist(), T.tolist()); r = np.random.RandomState(1); D = unit(r.normal(size=(n, 3))); out = np.ones(len(V))
    for i in range(len(V)):
        d = D * np.sign(D @ N[i])[:, None]; w = d @ N[i]; o = Vector(V[i] + N[i] * .012); hit = 0
        for k in range(n):
            q = b.ray_cast(o, Vector(d[k]), dist)
            if q[0] is not None: hit += w[k] * (1 - q[3] / dist) ** .5
        out[i] = 1 - hit / w.sum()
    return out

# ---------- crisp parts: lofts, balls, eyes ----------
def loft(pts, seg=10, sub=5, zs=1., cap=True):
    q = catmull(pts, sub); C = q[:, :3]; R = q[:, 3]; T = unit(np.gradient(C, axis=0)); up = np.array([0, 0, 1.]) if abs(T[0][2]) < .9 else np.array([0, 1., 0]); V = []; I = []; n = len(q)
    for i in range(n):
        a = up - T[i] * (up @ T[i]); a /= np.linalg.norm(a); up = a; b = np.cross(T[i], a)
        for j in range(seg): t = j / seg * 2 * math.pi; V.append(C[i] + (a * math.cos(t) * zs + b * math.sin(t)) * R[i])
    for i in range(n - 1):
        for j in range(seg): a = i*seg+j; b = i*seg+(j+1) % seg; I += [(a, b, b+seg), (a, b+seg, a+seg)]
    if cap:
        for r, c in ((0, C[0] - T[0] * R[0] * .3), (n-1, C[-1] + T[-1] * R[-1] * .6)):
            k = len(V); V.append(c)
            for j in range(seg): a = r*seg+j; b = r*seg+(j+1) % seg; I.append((k, b, a) if r == 0 else (k, a, b))
    return fix(np.array(V), np.array(I))
def normals(V, I):
    f = np.cross(V[I[:, 1]] - V[I[:, 0]], V[I[:, 2]] - V[I[:, 0]]); N = np.zeros_like(V)
    for k in range(3): np.add.at(N, I[:, k], f)
    return unit(N)
def fix(V, I):
    vol = np.einsum('ij,ij->i', V[I[:, 0]], np.cross(V[I[:, 1]], V[I[:, 2]])).sum()
    if vol < 0: I = I[:, ::-1]
    return V, normals(V, I), I
def ball(c, r, rings=10, seg=14, axis=(0, 1, 0), stops=None):
    ax = unit(np.array(axis, float)); u = np.cross(ax, (0, 0, 1.) if abs(ax[2]) < .9 else (1., 0, 0)); u /= np.linalg.norm(u); w = np.cross(ax, u); r = np.broadcast_to(np.array(r, float), 3)
    th = stops if stops is not None else [math.pi * i / rings for i in range(rings + 1)]; V = []; I = []
    for t in th:
        for j in range(seg): p = 2 * math.pi * j / seg; V.append(np.array(c) + r * (ax * math.cos(t) + (u * math.cos(p) + w * math.sin(p)) * math.sin(t)))
    for i in range(len(th) - 1):
        for j in range(seg): a = i*seg+j; b = i*seg+(j+1) % seg; I += [(a, b, b+seg), (a, b+seg, a+seg)]
    V = np.array(V); N = unit((V - c) / r ** 2); I = np.array(I); f = np.cross(V[I[:, 1]]-V[I[:, 0]], V[I[:, 2]]-V[I[:, 0]]); keep = np.linalg.norm(f, axis=1) > 1e-12; I = I[keep]; f = f[keep]
    if (f * N[I[:, 1]]).sum() < 0: I = I[:, ::-1]
    return V, N, I

class Model:
    """parts = (V,N,T,rgb,material,weights{joint:array|1.0}); joints = {name:(parent,(x,y,z))}"""
    def __init__(s, name): s.name = name; s.parts = []; s.J = {}; s.tail = {}; s.extra = {}
    def joint(s, name, parent, pos, tail=None): s.J[name] = (parent, tuple(map(float, pos))); s.tail.update({name: tail} if tail else {}); return s
    def add(s, g, color, mat='skin', bone=None, w=None):
        V, N, T = g; f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); T = np.where(((f * N[T].mean(1)).sum(1) < 0)[:, None], T[:, ::-1], T); c = np.broadcast_to(hexc(color) if isinstance(color, str) else np.asarray(color, float), (len(V), 3)).copy(); s.parts.append((V, N, T, c, mat, w if w is not None else ({bone: np.ones(len(V))} if bone else None))); return s
    def eye(s, c, r, bone, iris='#e8a92c', skin='#5f8f4a', out=(.35, .12, 1), lid=True, pupil=.34, white='#fff6e6', iris_a=.72):
        for m, L in ((1, 'L'), (-1, 'R')):
            C = np.array([c[0], c[1], c[2] * m]); ax = unit(np.array([out[0], out[1], out[2] * m], float)); st = [0, pupil * .6, pupil, pupil + .01, iris_a * .8, iris_a, iris_a + .01, 1.1, 1.5, 2, 2.5, math.pi]; g = ball(C, r, seg=22, axis=ax, stops=st); k = np.repeat(np.arange(len(st)), 22)
            col = np.where((k < 3)[:, None], hexc('#120c0a'), np.where((k < 5)[:, None], hexc(iris), np.where((k < 6)[:, None], hexc(iris) * .35, hexc(white)))); s.add(g, col, 'gloss', bone)
            hl = C + unit(ax + np.array([.25, .45, 0])) * r * .93; s.add(ball(hl, r * .17, 5, 8), '#ffffff', 'gloss', bone)
            if lid: # upper lid: a cap that rests over the brow and swings down
                j = f'lid{L}'; s.joint(j, bone, C, tuple(C + (0, r, 0))); up = unit(np.array([-.25, 1, -.35 * m])); s.add(ball(C, r * 1.09, 9, 18, axis=up, stops=[i * 1.62 / 9 for i in range(10)]), skin, 'skin', j)
    def heat(s, V, T, only=None, sharp=None):
        """Blender bone-heat weights for a closed skin"""
        me = bpy.data.meshes.new('h'); me.from_pydata([(x, -z, y) for x, y, z in V], [], T.tolist()); me.update(); o = bpy.data.objects.new('h', me); bpy.context.collection.objects.link(o)
        ar = bpy.data.armatures.new('a'); A = bpy.data.objects.new('a', ar); bpy.context.collection.objects.link(A); bpy.context.view_layer.objects.active = A; bpy.ops.object.mode_set(mode='EDIT')
        names = [n for n in s.J if not n.startswith('lid') and (only is None or n in only)]; bz = lambda p: Vector((p[0], -p[2], p[1]))
        for n in names:
            b = ar.edit_bones.new(n); b.head = bz(s.J[n][1]); kid = [k for k in names if s.J[k][0] == n]; t = s.tail.get(n) or (s.J[kid[0]][1] if kid else None); b.tail = bz(t) if t else b.head + Vector((0, 0, .15))
        bpy.ops.object.mode_set(mode='OBJECT'); bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); A.select_set(True); bpy.context.view_layer.objects.active = A
        bpy.ops.object.parent_set(type='ARMATURE_AUTO'); W = {n: np.zeros(len(V)) for n in names}; gi = {g.index: g.name for g in o.vertex_groups}
        for v in o.data.vertices:
            for g in v.groups: W[gi[g.group]][v.index] = g.weight
        tot = sum(W.values()); bad = tot < 1e-4
        if bad.any(): # orphan vertices take the nearest joint
            print('  heat orphans', bad.sum()); pos = np.array([s.J[n][1] for n in names]); near = ((V[bad][:, None] - pos) ** 2).sum(-1).argmin(1)
            for i, k in zip(np.where(bad)[0], near): W[names[k]][i] = 1
        bpy.data.objects.remove(o); bpy.data.objects.remove(A); return W
    def tris(s): return sum(len(p[2]) for p in s.parts)
    def write(s, path=None):
        path = path or f'{ROOT}/models/{s.name}.glb'; names = list(s.J); idx = {n: i for i, n in enumerate(names)}; blob = b''; views = []; acc = []
        def put(a, ct, ty, norm=False, target=34962, mm=False):
            nonlocal blob
            blob += b'\0' * (-len(blob) % 4); views.append({'buffer': 0, 'byteOffset': len(blob), 'byteLength': a.nbytes, 'target': target} | ({} if target == 34963 else {'byteStride': a.strides[0]})); blob += a.tobytes()
            acc.append({'bufferView': len(views) - 1, 'componentType': ct, 'count': len(a), 'type': ty} | ({'normalized': True} if norm else {}) | ({'min': a.min(0).tolist(), 'max': a.max(0).tolist()} if mm else {})); return len(acc) - 1
        prims = []; mats = []
        for mt in dict.fromkeys(p[4] for p in s.parts):
            ps = [p for p in s.parts if p[4] == mt]; V = np.vstack([p[0] for p in ps]).astype(F); N = np.vstack([p[1] for p in ps]); C = np.vstack([p[3] for p in ps]); o = 0; T = []
            for p in ps: T.append(p[2] + o); o += len(p[0])
            T = np.vstack(T).reshape(-1); at = {'POSITION': put(V, 5126, 'VEC3', mm=True)}; n4 = np.zeros((len(V), 4), np.int8); n4[:, :3] = np.round(np.clip(N, -1, 1) * 127); at['NORMAL'] = put(n4, 5120, 'VEC3', True); acc[-1]['type'] = 'VEC3'
            c4 = np.full((len(V), 4), 65535, np.uint16); c4[:, :3] = np.round(np.clip(C, 0, 1) * 65535); at['COLOR_0'] = put(c4, 5123, 'VEC4', True)
            if names:
                W = np.zeros((len(V), len(names))); o = 0
                for p in ps:
                    for k, w in (p[5] or {names[0]: 1.}).items(): W[o:o+len(p[0]), idx[k]] = w
                    o += len(p[0])
                top = np.argsort(-W, 1)[:, :4]; w4 = np.take_along_axis(W, top, 1); w4 /= np.maximum(w4.sum(1, keepdims=True), 1e-9); q = np.floor(w4 * 255 + .5).astype(int); q[:, 0] += 255 - q.sum(1)
                at['JOINTS_0'] = put(top.astype(np.uint8), 5121, 'VEC4'); at['WEIGHTS_0'] = put(q.astype(np.uint8), 5121, 'VEC4', True)
            big = len(V) > 65535; prims.append({'attributes': at, 'indices': put(T.astype(np.uint32 if big else np.uint16), 5125 if big else 5123, 'SCALAR', target=34963), 'material': len(mats)}); mats.append({'name': mt, 'pbrMetallicRoughness': {'metallicFactor': 0, 'roughnessFactor': .25 if mt == 'gloss' else .75}})
        nodes = [{'name': s.name, 'mesh': 0} | ({'skin': 0} if names else {})]; doc = {'asset': {'version': '2.0', 'generator': 'zir-o-ru blender/lib.py'}, 'extensionsUsed': ['KHR_mesh_quantization'], 'extensionsRequired': ['KHR_mesh_quantization'], 'scene': 0, 'meshes': [{'primitives': prims}], 'materials': mats}
        roots = [0]
        if names:
            for n in names: par, p = s.J[n]; q = s.J[par][1] if par else (0, 0, 0); nodes.append({'name': n, 'translation': [p[i] - q[i] for i in range(3)]} | ({'children': c} if (c := [idx[k] + 1 for k in names if s.J[k][0] == n]) else {}))
            ib = np.tile(np.eye(4, dtype=F).T.reshape(1, 16), (len(names), 1)); ib[:, 12:15] = [[-c for c in s.J[n][1]] for n in names]
            blob += b'\0' * (-len(blob) % 4); views.append({'buffer': 0, 'byteOffset': len(blob), 'byteLength': ib.nbytes}); blob += ib.astype(F).tobytes(); acc.append({'bufferView': len(views) - 1, 'componentType': 5126, 'count': len(names), 'type': 'MAT4'})
            doc['skins'] = [{'joints': [i + 1 for i in range(len(names))], 'inverseBindMatrices': len(acc) - 1}]; roots += [idx[n] + 1 for n in names if not s.J[n][0]]
        nodes[0]['extras'] = s.extra; blob += b'\0' * (-len(blob) % 4); doc |= {'nodes': nodes, 'scenes': [{'nodes': roots}], 'accessors': acc, 'bufferViews': views, 'buffers': [{'byteLength': len(blob)}]}
        js = json.dumps(doc, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4)
        with open(path, 'wb') as f: f.write(struct.pack('<4sII', b'glTF', 2, 28 + len(js) + len(blob)) + struct.pack('<I4s', len(js), b'JSON') + js + struct.pack('<I4s', len(blob), b'BIN\0') + blob)
        print(f'  {s.name}: {s.tris()} tris, {len(names)} joints, {os.path.getsize(path)//1024} KB')
    def to_blender(s, coll=None, pose=None):
        """the same arrays as Blender objects (for renders and the .blend library)"""
        obs = []
        for mt in dict.fromkeys(p[4] for p in s.parts):
            ps = [p for p in s.parts if p[4] == mt]; V = np.vstack([p[0] for p in ps]); N = np.vstack([p[1] for p in ps]); C = np.vstack([p[3] for p in ps]); o = 0; T = []
            for p in ps: T.append(p[2] + o); o += len(p[0])
            T = np.vstack(T); me = bpy.data.meshes.new(s.name); me.from_pydata([(x, -z, y) for x, y, z in V], [], T.tolist()); a = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.hstack([C, np.ones((len(C), 1))]).ravel())
            me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.update(); me.normals_split_custom_set_from_vertices([(x, -z, y) for x, y, z in N]); me.materials.append(material(mt)); ob = bpy.data.objects.new(f'{s.name}.{mt}', me); (coll or bpy.context.collection).objects.link(ob); obs.append(ob)
        return obs

def material(kind):
    m = bpy.data.materials.get('zr-' + kind)
    if m: return m
    m = bpy.data.materials.new('zr-' + kind); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; c = nt.nodes.new('ShaderNodeVertexColor'); c.layer_name = 'Col'; nt.links.new(c.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .12 if kind == 'gloss' else .62
    if kind in ('leaf', 'petal'): nt.links.new(c.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = .22; b.inputs['Roughness'].default_value = .5  # light through the blades
    if kind in ('skin', 'hide'):
        t = nt.nodes.new('ShaderNodeTexVoronoi'); t.inputs['Scale'].default_value = 16; q = nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(q.outputs['Object'], t.inputs['Vector']); u = nt.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value = .12; u.inputs['Distance'].default_value = .02; nt.links.new(t.outputs[0], u.inputs['Height']); nt.links.new(u.outputs[0], b.inputs['Normal'])
        b.inputs['Subsurface Weight'].default_value = .08; b.inputs['Subsurface Radius'].default_value = (.1, .05, .03)
    return m

NOPREVIEW = 'nopreview' in sys.argv
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def gpu():
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; p = bpy.context.preferences.addons['cycles'].preferences
    try:
        p.compute_device_type = 'METAL'; p.get_devices(); [setattr(d, 'use', d.type != 'CPU') for d in p.devices]; sc.cycles.device = 'GPU'
    except Exception as e: print('cpu', e)
def light(loc, size, power, col=(1, 1, 1), at=(0, 0, 1)):
    l = bpy.data.lights.new('k', 'AREA'); l.size = size; l.energy = power; l.color = col; o = bpy.data.objects.new('k', l); o.location = loc; o.rotation_euler = (Vector(at) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.collection.objects.link(o); return o
def camera(loc, at, lens=60):
    c = bpy.data.cameras.new('c'); c.lens = lens; o = bpy.data.objects.new('c', c); o.location = loc; o.rotation_euler = (Vector(at) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.collection.objects.link(o); bpy.context.scene.camera = o; return o
def preview(path, at, dist, size=(620, 400), az=-60, el=14, spp=10, bg=(.25, .3, .36)):
    if NOPREVIEW: return
    gpu(); sc = bpy.context.scene; w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (*bg, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .8
    a = math.radians(az); e = math.radians(el); at = (at[0], -at[2], at[1]); loc = (at[0] + dist * math.cos(e) * math.cos(a), at[1] + dist * math.cos(e) * math.sin(a), at[2] + dist * math.sin(e))
    light((at[0] + 4, at[1] - 6, at[2] + 8), 4, 900, (1, .93, .82), at); light((at[0] - 6, at[1] + 5, at[2] + 4), 3, 500, (.7, .82, 1), at)
    me = bpy.data.meshes.new('f'); me.from_pydata([(-40, -40, 0), (40, -40, 0), (40, 40, 0), (-40, 40, 0)], [], [(0, 1, 2, 3)]); fo = bpy.data.objects.new('f', me); sc.collection.objects.link(fo)
    camera(loc, at); sc.render.resolution_x, sc.render.resolution_y = size; sc.cycles.samples = spp; sc.cycles.use_denoising = True; sc.view_settings.view_transform = 'AgX'; sc.render.filepath = path; sc.render.image_settings.file_format = 'PNG'; bpy.ops.render.render(write_still=True)
