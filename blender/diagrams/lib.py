import bpy,sys,math,json,random; from mathutils import Vector as V; from pathlib import Path; from bpy_extras.object_utils import world_to_camera_view as W
B=Path(LIB).parent; K,W0,H0=sys.argv[-1].split(','); W0=int(W0);H0=int(H0); TX=B/'tx'
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; S.render.engine='CYCLES'
p=bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type='METAL'; p.get_devices(); [setattr(d,'use',True) for d in p.devices]; S.cycles.device='GPU'; S.cycles.samples=96; S.cycles.use_denoising=True
S.render.film_transparent=True; S.render.resolution_x=W0; S.render.resolution_y=H0; S.render.image_settings.file_format='PNG'; S.render.image_settings.color_mode='RGBA'; S.view_settings.view_transform='Standard'
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; BG=w.node_tree.nodes['Background']; BG.inputs[0].default_value=(1,1,1,1); BG.inputs[1].default_value=.5
P={}; random.seed(4)
def hexc(h): return tuple(((int(h[i:i+2],16)/255)**2.2) for i in(0,2,4))+(1,)
def mat(c='ffffff',emit=0,alpha=1,rough=.6,tex=None,nor=None,scale=None,sub=False,metal=0):
    m=bpy.data.materials.new('m'); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; b=n['Principled BSDF']; b.inputs['Base Color'].default_value=hexc(c); b.inputs['Roughness'].default_value=rough; b.inputs['Alpha'].default_value=alpha; b.inputs['Metallic'].default_value=metal
    if emit: b.inputs['Emission Color'].default_value=hexc(c); b.inputs['Emission Strength'].default_value=emit
    if tex:
        t=n.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(str(TX/tex)); l.new(t.outputs[0],b.inputs['Base Color'])
        if scale:
            tc=n.new('ShaderNodeTexCoord'); mp=n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(scale,)*3; l.new(tc.outputs['Object'],mp.inputs[0]); l.new(mp.outputs[0],t.inputs[0]); t.projection='BOX'; t.projection_blend=.25
        if nor:
            q=n.new('ShaderNodeTexImage'); q.image=bpy.data.images.load(str(TX/nor)); q.image.colorspace_settings.name='Non-Color'; q.projection=t.projection; l.new(mp.outputs[0],q.inputs[0]); nm=n.new('ShaderNodeNormalMap'); nm.inputs[0].default_value=.8; l.new(q.outputs[0],nm.inputs['Color']); l.new(nm.outputs[0],b.inputs['Normal'])
        if c!='ffffff':
            x=n.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type='MULTIPLY'; x.inputs[0].default_value=1; x.inputs[7].default_value=hexc(c); l.new(t.outputs[0],x.inputs[6]); l.new(x.outputs[2],b.inputs['Base Color'])
    return m
def sunmat():
    m=mat('ffb524',emit=1); n=m.node_tree.nodes; l=m.node_tree.links; z=n.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value=3.2; z.inputs['Detail'].default_value=9; z.inputs['Distortion'].default_value=.8; r=n.new('ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].position=.36; e[0].color=hexc('ee7a12'); e[1].position=.62; e[1].color=hexc('ffd34d'); l.new(z.outputs[0],r.inputs[0]); l.new(r.outputs[0],n['Principled BSDF'].inputs['Emission Color']); n['Principled BSDF'].inputs['Base Color'].default_value=(0,0,0,1); return m
def ball(r,at,m,rot=(0,0,0),name=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=128,ring_count=64,radius=r,location=at,rotation=rot); o=bpy.context.object; bpy.ops.object.shade_smooth(); o.data.materials.append(m)
    if name: P[name]=V(at)
    return o
def rock(r,at,m):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=r,location=at,rotation=[random.uniform(0,6) for _ in range(3)]); o=bpy.context.object; o.scale=(1,random.uniform(.6,1),random.uniform(.5,.95)); o.data.materials.append(m)
    for v in o.data.vertices: v.co*=random.uniform(.82,1.12)
def tube(pts,r,m,closed=False):
    c=bpy.data.curves.new('c','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=6; s=c.splines.new('POLY'); s.points.add(len(pts)-1)
    for q,a in zip(s.points,pts): q.co=(*a,1)
    s.use_cyclic_u=closed; o=bpy.data.objects.new('c',c); S.collection.objects.link(o); c.materials.append(m); return o
def cone(a,b,r1,r2,m):
    a,b=V(a),V(b); d=b-a; bpy.ops.mesh.primitive_cone_add(vertices=96,radius1=r1,radius2=r2,depth=d.length,location=(a+b)/2,end_fill_type='NGON'); o=bpy.context.object; o.rotation_mode='QUATERNION'; o.rotation_quaternion=d.to_track_quat('Z','Y'); o.data.materials.append(m); o.visible_shadow=False; bpy.ops.object.shade_smooth(); return o
def arrow(a,b,r,m): a,b=V(a),V(b); u=(b-a).normalized(); cone(a,b-u*r*5,r,r,m); cone(b-u*r*6,b,r*2.8,0,m)
def light(t,at,e,size=1,to=(0,0,0)):
    L=bpy.data.lights.new('l',t); L.energy=e; o=bpy.data.objects.new('l',L); o.location=at; o.rotation_mode='QUATERNION'; o.rotation_quaternion=(V(to)-V(at)).to_track_quat('-Z','Y'); S.collection.objects.link(o)
    if t=='SUN': L.angle=size
    elif t=='AREA': L.size=size
    else: L.shadow_soft_size=size
    return o
def cam(at,to,scale):
    c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=scale; o=bpy.data.objects.new('c',c); o.location=at; o.rotation_mode='QUATERNION'; o.rotation_quaternion=(V(to)-V(at)).to_track_quat('-Z','Y'); S.collection.objects.link(o); S.camera=o
E=lambda:mat(tex='earth2.jpg',rough=.75); MO=lambda:mat(tex='moon.tif',rough=.9); T=math.radians(23.4)
def block(x,prof,topm,layers,w=2.6,dep=1.5,y0=0):
    # half-cut block: front face shows the section, the top follows a bowl
    import bmesh; n=70; g=mat; bm=bmesh.new(); ny=34; rows=[]
    for j in range(ny+1):
        y=y0+dep*j/ny; rows.append([bm.verts.new((x-w/2+w*i/n,y,prof(math.hypot(-w/2+w*i/n,y-y0)))) for i in range(n+1)])
    for j in range(ny):
        for i in range(n): bm.faces.new((rows[j][i],rows[j][i+1],rows[j+1][i+1],rows[j+1][i]))
    me=bpy.data.meshes.new('t'); bm.to_mesh(me); o=bpy.data.objects.new('t',me); S.collection.objects.link(o); me.materials.append(topm); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    def strip(f1,f0,m,yy=y0,ax=0):
        v=[];F=[]; N=n if not ax else 2
        for i in range(N+1):
            px=-w/2+w*i/N
            for f in(f1,f0): v.append((x+px,yy,f(abs(px))) if not ax else (x+ax*w/2,y0+dep*i/N,f(math.hypot(w/2,dep*i/N))))
        for i in range(N): F.append((2*i,2*i+1,2*i+3,2*i+2))
        q=bpy.data.meshes.new('s'); q.from_pydata(v,[],F); ob=bpy.data.objects.new('s',q); S.collection.objects.link(ob); q.materials.append(m)
    low=-1.15; cur=prof
    for depth,m in layers:
        nx=(lambda d:(lambda r:min(prof(r)-.02 if d<1 else low,max(low,-d+ (min(0,prof(r)+d*.55) if prof(r)<-d*.45 else max(0,prof(r))*.6)))))(depth) if depth<1 else (lambda r:low)
        for a in(0,-1,1): strip(cur,nx,m,ax=a)
        cur=nx
def vivid(c,tex,nor,scale,lo=.62,hi=1.25):
    # clear flat colour; the photo texture only adds light and dark grain
    m=mat('ffffff',tex=tex,nor=nor,scale=scale,rough=.95); n=m.node_tree.nodes; l=m.node_tree.links; b=n['Principled BSDF']; t=b.inputs['Base Color'].links[0].from_node
    g=n.new('ShaderNodeRGBToBW'); r=n.new('ShaderNodeMapRange'); r.inputs[1].default_value=.02; r.inputs[2].default_value=.32; r.inputs[3].default_value=lo; r.inputs[4].default_value=hi; x=n.new('ShaderNodeVectorMath'); x.operation='SCALE'; x.inputs[0].default_value=hexc(c)[:3]; l.new(t.outputs[0],g.inputs[0]); l.new(g.outputs[0],r.inputs[0]); l.new(r.outputs[0],x.inputs['Scale']); l.new(x.outputs[0],b.inputs['Base Color']); return m

from mathutils import noise
G={}
def mesh(v,f,m,smooth=False,name='g'):
    me=bpy.data.meshes.new(name); me.from_pydata([tuple(q) for q in v],[],f); o=bpy.data.objects.new(name,me); S.collection.objects.link(o)
    for k in (m if isinstance(m,(list,tuple)) else [m]): me.materials.append(k)
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    return o
def box(at,size,m,rot=(0,0,0),bevel=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=at,rotation=rot); o=bpy.context.object; o.scale=size; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); o.data.materials.append(m)
    if bevel: q=o.modifiers.new('b','BEVEL'); q.width=bevel; q.segments=3
    return o
def fbm(x,y,f=1,seed=0,o=5): return noise.fractal(V((x*f+seed,y*f,seed*.37)),1,2.1,o)
def smooth(a,b,x): t=max(0,min(1,(x-a)/(b-a))); return t*t*(3-2*t)
def land(x0,x1,y0,y1,h,top,layers,nx=160,ny=90):
    """block of ground: surface z=h(x,y) with material top; front face (y0) and both sides show the section.
    layers=[(f(x,y)->z of the layer's bottom, material), ...] from top to bottom"""
    X=[x0+(x1-x0)*i/nx for i in range(nx+1)]; Y=[y0+(y1-y0)*j/ny for j in range(ny+1)]
    mesh([(x,y,h(x,y)) for y in Y for x in X],[(j*(nx+1)+i,j*(nx+1)+i+1,(j+1)*(nx+1)+i+1,(j+1)*(nx+1)+i) for j in range(ny) for i in range(nx)],top,True)
    for path in ([(x,y0) for x in X],[(x0,y) for y in Y],[(x1,y) for y in Y]):
        up=h
        for f,m in layers:
            v=[];F=[]
            for x,y in path: a=up(x,y); v+=[(x,y,a),(x,y,min(a,f(x,y)))]
            for i in range(len(path)-1): F.append((2*i,2*i+1,2*i+3,2*i+2))
            mesh(v,F,m); up=(lambda u,g:lambda x,y:min(u(x,y),g(x,y)))(up,f)
def water(x0,x1,y0,y1,z,bed,c='2b9ccc',deep='0b5f93',n=120,alpha=.82):
    """water body: surface at z where bed(x,y)<z, with see-through front face down to the bed"""
    sm=mat(c,rough=.08,alpha=.93); fm=mat(deep,rough=.3,alpha=alpha); X=[x0+(x1-x0)*i/n for i in range(n+1)]; N=max(8,n//2); Y=[y0+(y1-y0)*j/N for j in range(N+1)]
    F=[(j*(n+1)+i,j*(n+1)+i+1,(j+1)*(n+1)+i+1,(j+1)*(n+1)+i) for j in range(N) for i in range(n) if min(bed(X[i],Y[j]),bed(X[i+1],Y[j]),bed(X[i],Y[j+1]),bed(X[i+1],Y[j+1]))<z]
    mesh([(x,y,z+.012*fbm(x,y,2.5)) for y in Y for x in X],F,sm,True)
    for path in ([(x,y0-.004) for x in X],[(x0-.004,y) for y in Y],[(x1+.004,y) for y in Y]):
        v=[];F=[]
        for x,y in path: v+=[(x,y,z),(x,y,min(z,bed(x,y)))]
        for i in range(len(path)-1):
            if v[2*i+1][2]<z or v[2*i+3][2]<z: F.append((2*i,2*i+1,2*i+3,2*i+2))
        mesh(v,F,fm)
def cloud(at,s=(1,.6,.4),c='ffffff',n=26,seed=1,flat=True,alpha=1,emit=.12):
    """soft cumulus from many balls merged and smoothed; s = half sizes; flat = flat base"""
    r=random.Random(seed); bpy.ops.object.select_all(action='DESELECT'); obs=[]
    for i in range(n):
        a=r.uniform(0,6.283); d=math.sqrt(r.random()); x=d*math.cos(a)*.75; y=d*math.sin(a)*.75; z=r.uniform(0,1)*(1-d*.8); q=(.45+.25*r.random())*(1-.45*d)*min(s)*1.25
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3,radius=q,location=(at[0]+x*s[0],at[1]+y*s[1],at[2]+z*s[2]*(1 if flat else 2)-(0 if flat else s[2]))); obs.append(bpy.context.object)
    for o in obs: o.select_set(True)
    bpy.context.view_layer.objects.active=obs[0]; bpy.ops.object.join(); o=bpy.context.object
    m=o.modifiers.new('r','REMESH'); m.mode='VOXEL'; m.voxel_size=min(s)*.06; t=bpy.data.textures.new('c','CLOUDS'); t.noise_scale=min(s)*.55; d=o.modifiers.new('d','DISPLACE'); d.texture=t; d.strength=min(s)*.3; q=o.modifiers.new('s','SMOOTH'); q.iterations=3
    bpy.ops.object.convert(target='MESH'); o=bpy.context.object; bpy.ops.object.shade_smooth(); mm=mat(c,rough=1,alpha=alpha,emit=emit); o.data.materials.clear(); o.data.materials.append(mm); return o
def rain(x0,x1,y0,y1,z0,z1,n=120,c='2f83c4',r=.012,l=.16,slant=.0):
    m=mat(c,rough=.3)
    for _ in range(n): x,y,z=random.uniform(x0,x1),random.uniform(y0,y1),random.uniform(z0,z1); tube([(x,y,z),(x+slant*l,y,z-l)],r,m)
def tree(x,y,z,h=.3,kind='fir',c=None):
    t=G.setdefault('trunk',mat('6b4a2f')); 
    if kind=='fir':
        m=G.setdefault(('fir',c),mat(c or '2f6b3a',rough=.9)); cone((x,y,z),(x,y,z+h*.3),h*.05,h*.04,t)
        for i in range(3): cone((x,y,z+h*(.2+i*.22)),(x,y,z+h*(.62+i*.19)),h*(.27-i*.06),0,m)
    else:
        m=G.setdefault(('leaf',c),mat(c or '4f8a35',rough=.9)); cone((x,y,z),(x,y,z+h*.5),h*.05,h*.035,t)
        for dx,dy,dz,r in((0,0,.7,.28),(.15,.05,.6,.2),(-.16,-.03,.58,.2)): ball(h*r,(x+dx*h,y+dy*h,z+dz*h),m)
def house(x,y,z,s=.2,c='f1e6d0',roof='b5532e'):
    a=G.setdefault(('w',c),mat(c)); b=G.setdefault(('r',roof),mat(roof)); box((x,y,z+s*.4),(s,s*.8,s*.8),a); h=s*.8
    mesh([(x-s*.58,y-s*.5,z+h),(x+s*.58,y-s*.5,z+h),(x+s*.58,y+s*.5,z+h),(x-s*.58,y+s*.5,z+h),(x-s*.58,y,z+h+s*.45),(x+s*.58,y,z+h+s*.45)],[(0,1,5,4),(2,3,4,5),(0,4,3),(1,2,5)],b)
def curve_arrow(pts,r,m,head=3.0):
    """smooth fat arrow through a few points"""
    q=[V(p) for p in pts]; out=[]; e=[q[0]*2-q[1]]+q+[q[-1]*2-q[-2]]
    for i in range(1,len(e)-2):
        for k in range(16): t=k/16; a,b,c_,d=e[i-1],e[i],e[i+1],e[i+2]; out.append(.5*((2*b)+(c_-a)*t+(2*a-5*b+4*c_-d)*t*t+(3*b-a-3*c_+d)*t**3))
    out.append(q[-1]); L=0; k=len(out)-1
    while k>1 and L<r*head*1.6: L+=(out[k]-out[k-1]).length; k-=1
    tube(out[:k+1],r,m); cone(out[k],out[-1],r*head,0,m)
def done():
    bpy.context.view_layer.update(); J={k:[round(c,4) for c in W(S,S.camera,V(v))[:2]] for k,v in P.items()}; json.dump(J,open(B/'out'/f'{K}.json','w')); S.render.filepath=str(B/'out'/f'{K}.png'); bpy.ops.render.render(write_still=True); print('DONE',K)
import os
if os.environ.get('DRAFT'): S.cycles.samples=20; S.render.resolution_percentage=42
GRASS=lambda c='8fbf57',s=.5:vivid(c,'aerial_grass_rock-d.jpg','aerial_grass_rock-n.jpg',s,.75,1.3)
SOIL=lambda c='c98f55',s=.6:vivid(c,'excavated_soil_wall-d.jpg','excavated_soil_wall-n.jpg',s)
ROCK=lambda c='8f8a86',s=.6:vivid(c,'dark_rock-d.jpg','dark_rock-n.jpg',s)
MUD=lambda c='dcb77c',s=.5:vivid(c,'brown_mud_dry-d.jpg','brown_mud_dry-n.jpg',s)
STRATA=lambda c='b4502f',s=.7:vivid(c,'aerial_rocks_02-d.jpg','aerial_rocks_02-n.jpg',s)
def day(amb=.75,sun=2.6,at=(-5,-9,10)): BG.inputs[1].default_value=amb; return light('SUN',at,sun,.06)
def blob(parts,m,vox=.03,sm=6):
    """one smooth body from several ellipsoids: parts=[(at,(rx,ry,rz)[,rot])]"""
    obs=[]
    for q in parts:
        bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=16,radius=1,location=q[0],rotation=q[2] if len(q)>2 else (0,0,0)); o=bpy.context.object; o.scale=q[1] if isinstance(q[1],tuple) else (q[1],)*3; obs.append(o)
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in obs]; bpy.context.view_layer.objects.active=obs[0]; bpy.ops.object.join(); o=bpy.context.object; bpy.ops.object.transform_apply(location=True,rotation=True,scale=True); r=o.modifiers.new('r','REMESH'); r.mode='VOXEL'; r.voxel_size=vox; s=o.modifiers.new('s','SMOOTH'); s.iterations=sm; bpy.ops.object.convert(target='MESH'); bpy.ops.object.shade_smooth(); o=bpy.context.object; o.data.materials.clear(); o.data.materials.append(m); return o
def taper(pts,r0,r1,m):
    """tube that gets thinner, smooth path"""
    q=[V(p) for p in pts]; c=bpy.data.curves.new('c','CURVE'); c.dimensions='3D'; c.bevel_depth=1; c.bevel_resolution=5; s=c.splines.new('NURBS'); s.points.add(len(q)-1); s.use_endpoint_u=True; s.order_u=min(4,len(q)); s.resolution_u=12
    for i,(a,b) in enumerate(zip(s.points,q)): a.co=(*b,1); a.radius=r0+(r1-r0)*i/(len(q)-1)
    o=bpy.data.objects.new('c',c); S.collection.objects.link(o); c.materials.append(m); return o
def leaf(at,l,w,m,rot=(0,0,0),bend=.15):
    """flat pointed leaf along +x, lying in xy"""
    n=14; v=[];F=[]
    for i in range(n+1):
        t=i/n; h=w*math.sin(math.pi*t**.8)**.9 if 0<t<1 else 0
        for s in(-1,0,1): v.append((l*t,s*h,-bend*l*t*t+(.12*h if s else 0)))
    for i in range(n): F+=[(3*i,3*i+3,3*i+4,3*i+1),(3*i+1,3*i+4,3*i+5,3*i+2)]
    o=mesh(v,F,m,True); o.location=at; o.rotation_euler=rot; return o
def roots(at,depth,n,m,r=.03,seed=1,spread=.6,y=None):
    g=random.Random(seed); at=V(at)
    for i in range(n):
        a=(i/(max(1,n-1))-.5)*2; e=at+V((a*spread*depth,g.uniform(-.1,.1) if y is None else 0,-depth*(1-.45*abs(a)))); k=at.lerp(e,.5)+V((a*.1*depth,0,.1*depth)); taper([at,k,e+V((g.uniform(-.05,.05),0,0))],r,r*.25,m)
def face(pts,m,y=-.02):
    """flat shape on the cut face from (x,z) outline"""
    import bmesh; bm=bmesh.new(); f=bm.faces.new([bm.verts.new((x,y,z)) for x,z in pts]); bmesh.ops.triangulate(bm,faces=[f]); me=bpy.data.meshes.new('f'); bm.to_mesh(me); o=bpy.data.objects.new('f',me); S.collection.objects.link(o); me.materials.append(m); return o
def dash(pts,r,m,on=.12,off=.1):
    q=[V(p) for p in pts]; acc=0; cur=[q[0]]; pen=True
    for a,b in zip(q,q[1:]):
        L=(b-a).length; n=max(1,int(L/.02))
        for i in range(1,n+1):
            p=a.lerp(b,i/n); acc+=L/n
            if pen: cur.append(p)
            if acc>(on if pen else off):
                if pen and len(cur)>1: tube(cur,r,m)
                pen=not pen; acc=0; cur=[p]
    if pen and len(cur)>1: tube(cur,r,m)
SNOW=lambda:mat('fbfdff',rough=.8,emit=.05)
LAVA=lambda e=1.1:mat('ff6a14',emit=e)
def hmat(stops,axis=2,lo=0,hi=1,noise=0):
    """material whose colour depends on height (or x): stops=[(value,hex)]"""
    m=mat('ffffff',rough=.95); n=m.node_tree.nodes; l=m.node_tree.links; g=n.new('ShaderNodeNewGeometry'); s=n.new('ShaderNodeSeparateXYZ'); l.new(g.outputs['Position'],s.inputs[0]); k=n.new('ShaderNodeMapRange'); k.inputs[1].default_value=lo; k.inputs[2].default_value=hi; r=n.new('ShaderNodeValToRGB')
    if noise: z=n.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value=3; a=n.new('ShaderNodeMath'); a.operation='MULTIPLY_ADD'; a.inputs[1].default_value=noise; l.new(z.outputs[0],a.inputs[0]); l.new(s.outputs[axis],a.inputs[2]); l.new(a.outputs[0],k.inputs[0])
    else: l.new(s.outputs[axis],k.inputs[0])
    l.new(k.outputs[0],r.inputs[0]); e=r.color_ramp.elements; f=lambda v:(v-lo)/(hi-lo); e[0].position=f(stops[0][0]); e[0].color=hexc(stops[0][1]); e[1].position=f(stops[-1][0]); e[1].color=hexc(stops[-1][1])
    for v,c in stops[1:-1]: e.new(f(v)).color=hexc(c)
    l.new(r.outputs[0],n['Principled BSDF'].inputs['Base Color']); return m
