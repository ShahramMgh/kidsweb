"""Natural surfaces, light and props from Poly Haven (polyhaven.com, CC0), fetched through the Poly Haven
option of the Blender MCP add-on. Blender must be open with the add-on connected (port 9876).
  python3 blender/polyhaven.py fetch <folder>   download into <folder> through Blender
  python3 blender/polyhaven.py bake  <folder>   write tex/*.webp and models/{rock,fern}.glb
The work happens in a scene of its own, which `fetch` removes again, so the open file is left as it was."""
import json, os, socket, struct, sys, urllib.request
import numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GROUND = ['leafy_grass', 'coast_sand_01', 'snow_02', 'rock_face', 'brown_mud_02', 'bark_brown_02', 'mud_cracked_dry_03'] # order = layer in js/earth.js
LIGHT = ['kloofendal_48d_partly_cloudy_puresky', 'forest_slope', 'belfast_sunset_puresky', 'quarry_01', 'artist_workshop'] # order = row in tex/light.webp
MODELS = {'rock': ('boulder_01', 'boulder_01', 2600), 'fern': ('fern_02', 'fern_02_a', 0)} # name: asset, object, triangles

def ask(kind, **p):
    s = socket.create_connection(('127.0.0.1', 9876), timeout=8); s.settimeout(400); s.sendall(json.dumps({'type': kind, 'params': p}).encode()); b = b''
    while True:
        c = s.recv(65536); b += c
        try: r = json.loads(b); break
        except ValueError:
            if not c: raise
    q = r.get('result'); assert r['status'] == 'success' and not (isinstance(q, dict) and q.get('error')), r
    return q
run = lambda code: ask('execute_code', code=code)

START = """
import bpy, json
s = bpy.data.scenes.get('polyhaven') or bpy.data.scenes.new('polyhaven'); w = bpy.data.worlds.get(' polyhaven') or bpy.data.worlds.new(' polyhaven')
s.world = w; s.blendermcp_use_polyhaven = True; win = bpy.context.window_manager.windows[0]; s['back'] = win.scene.name; s['had'] = json.dumps([i.name for k in (bpy.data.materials, bpy.data.images, bpy.data.meshes) for i in k]); win.scene = s
"""
STOP = """
import bpy, json
s = bpy.data.scenes['polyhaven']; had = set(json.loads(s['had'])); bpy.context.window_manager.windows[0].scene = bpy.data.scenes[s['back']]
for o in list(s.objects): bpy.data.objects.remove(o)
bpy.data.scenes.remove(s); bpy.data.worlds.remove(bpy.data.worlds[' polyhaven'])
for k in (bpy.data.meshes, bpy.data.materials, bpy.data.images):
    for i in list(k):
        if i.name not in had: k.remove(i)
"""
MESH = """
import bpy, numpy as np
o = bpy.data.scenes['polyhaven'].objects['{obj}']; n = {tris}; me = o.data; me.calc_loop_triangles()
if n:
    o.modifiers.clear(); o.modifiers.new('w', 'WELD').merge_threshold = 1e-5 # glTF splits vertices along seams
    m = o.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, n / len(me.loop_triangles)); me = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); me.calc_loop_triangles()
def arr(c, a, k, t=np.float32):
    b = np.empty(len(c) * k, t); c.foreach_get(a, b); return b.reshape(-1, k) if k > 1 else b
im = next(x.image for x in o.data.materials[0].node_tree.nodes if x.type == 'TEX_IMAGE' and 'diff' in x.image.name); px = np.empty(im.size[0] * im.size[1] * 4, np.float32); im.pixels.foreach_get(px)
np.savez(r'{out}', v=arr(me.vertices, 'co', 3), n=arr(me.vertices, 'normal', 3), t=arr(me.loop_triangles, 'vertices', 3, np.int32), l=arr(me.loop_triangles, 'loops', 3, np.int32), uv=arr(me.uv_layers.active.data, 'uv', 2), px=px.reshape(im.size[1], im.size[0], 4))
"""
def fetch(d):
    os.makedirs(d, exist_ok=True); run(START)
    try:
        for a in GROUND + ['wood_table_001']:
            ask('download_polyhaven_asset', asset_id=a, asset_type='textures', resolution='1k'); run(f"import bpy\nfor i in bpy.data.images:\n    if i.name.startswith('{a}_') and any(k in i.name for k in ('Diffuse', 'nor_gl', 'AO')): i.filepath_raw = r'{d}/' + i.name; i.file_format = 'JPEG'; i.save()")
        for a in LIGHT:
            ask('download_polyhaven_asset', asset_id=a, asset_type='hdris', resolution='1k'); run(f"import bpy, numpy as np\nim = next(n.image for n in bpy.data.worlds[' polyhaven'].node_tree.nodes if n.type == 'TEX_ENVIRONMENT'); b = np.empty(im.size[0] * im.size[1] * 4, np.float32); im.pixels.foreach_get(b); np.save(r'{d}/{a}.npy', b.reshape(im.size[1], im.size[0], 4)[..., :3])")
        for k, (a, o, n) in MODELS.items(): ask('download_polyhaven_asset', asset_id=a, asset_type='models', resolution='1k'); run(MESH.format(obj=o, tris=n, out=f'{d}/{k}.npz'))
    finally: run(STOP)
    alpha(d)
def alpha(d): # the add-on imports the fern without its cut-out mask, so take that one map from the same API
    get = lambda u: urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'kids-site-build'}), timeout=60).read(); f = json.loads(get('https://api.polyhaven.com/files/fern_02')); k = next(k for k in f if k.lower() == 'alpha'); m = f[k]['1k']; open(f'{d}/fern_alpha', 'wb').write(get(m.get('png', m.get('jpg'))['url']))

def lin(c): c = np.asarray(c, float); return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
def srgb(c): c = np.clip(c, 0, 1); return np.where(c <= .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055)
def glb(path, V, N, T, C, uv=None, mat='rock'):
    blob = b''; views = []; acc = []
    def put(a, ct, ty, norm=False, idx=False, mm=False):
        nonlocal blob
        blob += b'\0' * (-len(blob) % 4); views.append({'buffer': 0, 'byteOffset': len(blob), 'byteLength': a.nbytes, 'target': 34963 if idx else 34962} | ({} if idx else {'byteStride': a.strides[0]})); blob += a.tobytes()
        acc.append({'bufferView': len(views) - 1, 'componentType': ct, 'count': len(a), 'type': ty} | ({'normalized': True} if norm else {}) | ({'min': a.min(0).tolist(), 'max': a.max(0).tolist()} if mm else {})); return len(acc) - 1
    n4 = np.zeros((len(V), 4), np.int8); n4[:, :3] = np.round(N * 127); c4 = np.full((len(V), 4), 255, np.uint8); c4[:, :3] = np.round(np.clip(C, 0, 1) * 255)
    at = {'POSITION': put(np.ascontiguousarray(V, np.float32), 5126, 'VEC3', mm=True), 'NORMAL': put(n4, 5120, 'VEC3', True), 'COLOR_0': put(c4, 5121, 'VEC4', True)}
    if uv is not None: at['TEXCOORD_0'] = put(np.ascontiguousarray(uv, np.float32), 5126, 'VEC2')
    ix = put(T.reshape(-1).astype(np.uint16), 5123, 'SCALAR', idx=True); blob += b'\0' * (-len(blob) % 4)
    j = json.dumps({'asset': {'version': '2.0', 'copyright': 'CC0, Poly Haven'}, 'extensionsUsed': ['KHR_mesh_quantization'], 'scene': 0, 'scenes': [{'nodes': [0]}], 'nodes': [{'mesh': 0}], 'meshes': [{'primitives': [{'attributes': at, 'indices': ix, 'material': 0}]}], 'materials': [{'name': mat, 'pbrMetallicRoughness': {'metallicFactor': 0}}], 'buffers': [{'byteLength': len(blob)}], 'bufferViews': views, 'accessors': acc}).encode(); j += b' ' * (-len(j) % 4)
    open(path, 'wb').write(struct.pack('<4sIIII', b'glTF', 2, 28 + len(j) + len(blob), len(j), 0x4E4F534A) + j + struct.pack('<II', len(blob), 0x004E4942) + blob); print(path, len(T), 'triangles', os.path.getsize(path) // 1000, 'KB')
def bake(d):
    from PIL import Image
    Z = 512; im = lambda n, m='RGB': np.asarray(Image.open(f'{d}/{n}').convert(m).resize((Z, Z), Image.LANCZOS), float) / 255; os.makedirs(f'{ROOT}/tex', exist_ok=True); col = []; nor = []
    for a in GROUND: # colour is stored relative to its own average (grey = unchanged), so every scene keeps its palette
        c = lin(im(a + '_Diffuse.jpg')) * (.45 + .55 * im(a + '_AO.jpg', 'L')[..., None]); r = c / c.mean((0, 1)); g = r.mean(-1, keepdims=True); col.append(np.clip((g + (r - g) * .8) / 2.6, 0, 1) ** (1 / 2.2)); nor.append(im(a + '_nor_gl.jpg'))
    save = lambda a, n, q: (Image.fromarray(np.round(np.clip(a, 0, 1) * 255).astype(np.uint8)).save(f'{ROOT}/tex/{n}', quality=q, method=6), print(n, os.path.getsize(f'{ROOT}/tex/{n}') // 1000, 'KB'))
    save(np.vstack(col), 'earth.webp', 74); nor = np.vstack([n - n.mean((0, 1)) + .5 for n in nor]); nor[..., 2] = .5; save(nor, 'earth-n.webp', 80)
    save(np.asarray(Image.open(f'{d}/wood_table_001_Diffuse.jpg').convert('RGB'), float) / 255, 'wood.webp', 74)
    rows = []
    for a in LIGHT: # 256x128, sun turned to the site's key light, log-encoded: v = log2(1+c)/5
        h = np.load(f'{d}/{a}.npy')[::-1].astype(float); h = np.minimum(h, 60).reshape(128, 4, 256, 4, 3).mean((1, 3)); L = h[:64].mean(-1); y, x = np.unravel_index(L.argmax(), L.shape); h = np.roll(h, int(.8605 * 256) - x, 1); rows.append(np.log2(1 + np.clip(h, 0, 31)) / 5)
    save(np.vstack(rows), 'light.webp', 94)
    for k in MODELS:
        q = np.load(f'{d}/{k}.npz'); px = q['px']; T, L = q['t'], q['l']; up = lambda a: np.stack([a[:, 0], a[:, 2], -a[:, 1]], 1) # Blender z-up to y-up
        key, first, inv = np.unique(np.column_stack([T.reshape(-1), np.round(q['uv'][L.reshape(-1)] * 4096)]) if k == 'fern' else T.reshape(-1), axis=0, return_index=True, return_inverse=True); vi = T.reshape(-1)[first]; uv = q['uv'][L.reshape(-1)][first]; V = up(q['v'])[vi]; N = up(q['n'])[vi]; T = inv.reshape(-1, 3)
        at = lambda e: px[np.clip((uv[:, 1] * px.shape[0]).astype(int) + e[0], 0, px.shape[0] - 1), np.clip((uv[:, 0] * px.shape[1]).astype(int) + e[1], 0, px.shape[1] - 1), :3]
        C = np.mean([at((i, j)) for i in (-6, 0, 6) for j in (-6, 0, 6)], 0); C = lin(C) if px.max() <= 1 else C; size = np.ptp(V, 0)
        if k == 'rock': V = (V - (V.max(0) + V.min(0)) / 2) * (1.44 / size.max()); V[:, 1] *= 1.2; g = C.mean(1, keepdims=True); C = g + (C / C.mean(0) * C.mean() - g) * .5; C = C / C.mean() * .72 # neutral, so a scene's own rock colour stays true
        else: V = V * (1 / max(size[0], size[2])); N = N * .35 + (0, 1, 0); N /= np.linalg.norm(N, axis=1, keepdims=True); C = np.ones_like(V); Image.fromarray(np.dstack([np.round(px[::-1, :, :3] * 255).astype(np.uint8), np.asarray(Image.open(f'{d}/fern_alpha').convert('L'))])).resize((512, 512), Image.LANCZOS).save(f'{ROOT}/tex/fern.webp', quality=82, method=6, exact=True)
        glb(f'{ROOT}/models/{k}.glb', V, N, T, C, uv if k == 'fern' else None, 'frond' if k == 'fern' else 'rock')
if __name__ == '__main__': {'fetch': fetch, 'bake': bake}[sys.argv[1]](os.path.abspath(sys.argv[2]))
