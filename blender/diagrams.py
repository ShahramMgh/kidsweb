# diagrams.py: blender -b --factory-startup -P blender/diagrams.py -- seasons,1900,1160
# textures go in blender/tx (NASA Blue Marble July, NASA LROC moon map, Poly Haven CC0 ground textures, 2k jpg); output goes to blender/out
import bpy,sys,math,json,random; from mathutils import Vector as V; from pathlib import Path; from bpy_extras.object_utils import world_to_camera_view as W
B=Path(__file__).parent; K,W0,H0=sys.argv[-1].split(','); W0=int(W0);H0=int(H0); TX=B/'tx'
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
if K=='seasons':
    BG.inputs[1].default_value=.62; ball(1.25,(0,0,0),sunmat(),name='sun'); light('POINT',(0,0,0),5200,1.2); [setattr(o,'visible_shadow',False) for o in S.objects if o.type=='MESH']
    a,b=7.4,6.7; tube([(a*math.cos(t/60*math.pi),b*math.sin(t/60*math.pi),0) for t in range(120)],.022,mat('7c86c8',rough=1),1); m=E(); ax=mat('d9482b')
    for n,d in(('win',180),('spr',270),('sum',0),('aut',90)):
        q=V((a*math.cos(math.radians(d)),b*math.sin(math.radians(d)),0)); ball(1.4,q,m,(0,-T,math.radians(0)),n); u=V((-math.sin(T),0,math.cos(T))); tube([q-u*2.0,q+u*2.0],.04,ax); P[n+'N']=q+u*1.7
        e=[u.cross(V((0,1,0))).normalized(),V((0,1,0))]; tube([q+(e[0]*math.cos(t/40*math.pi)+e[1]*math.sin(t/40*math.pi))*1.414 for t in range(80)],.012,mat('ffe14d',emit=.6),1)
    for d in(45,135,225,315):
        f=lambda g:(a*math.cos(math.radians(g)),b*math.sin(math.radians(g)),0); tube([f(d-8+i) for i in range(15)],.05,mat('3c4a9c')); x,y=V(f(d+6)),V(f(d+9.5)); cone(x,y,.17,0,mat('3c4a9c'))
    cam((0,-20,11.5),(0,0,0),18.6)
if K=='phases':
    BG.inputs[1].default_value=.10; light('SUN',(30,0,0),7,.004); ball(1.5,(0,0,0),E(),(0,0,-1.0),'earth'); m=MO(); R=5.2
    tube([(R*math.cos(t/60*math.pi),R*math.sin(t/60*math.pi),0) for t in range(120)],.018,mat('7c86c8',emit=.35),1)
    for i in range(8): g=i*math.pi/4; ball(.72,(R*math.cos(g),R*math.sin(g),0),m,(0,0,g+math.pi),f'm{i}')
    y=mat('f0a020',emit=.9)
    for z in(-5,-3,3,5): arrow((10.3,z,0),(9.1,z,0),.05,y)
    [setattr(o,'visible_shadow',False) for o in S.objects] # parallel light, and nothing may put its neighbour in shadow
    cam((0,-9,20),(.6,0,0),20)
if K=='eclipse':
    BG.inputs[1].default_value=.35; su=sunmat()
    for z,A,Bn in((3.5,'moon','earth'),(-2.7,'earth','moon')):
        ball(2.0,(8.2,0,z),su,name='sun'+A); ra,rb=(.5,1.35) if A=='moon' else (1.35,.5); xa,xb=(-1.2,-7) if A=='moon' else (0,-7)
        ball(ra,(xa,0,z),MO() if A=='moon' else E(),(0,0,2.2),'a'+A); o=ball(rb,(xb,0,z),E() if Bn=='earth' else mat('e0663a',tex='moon.tif',rough=.9),(0,0,3.4 if Bn=='earth' else 3.14),'b'+A)
        D=8.2-xa; L=ra*D/(2.0-ra); tip=xa-L; hx=xb+(.3 if A=='moon' else -1.3); r2=max(ra*(hx-tip)/L,.05) if A=='moon' else max(ra*(hx-tip)/L,.2); cone((xa,0,z),(hx,0,z),ra*.995,r2,mat('10143a',alpha=.5,rough=1)); k=(2.0+ra)/D; pr=ra+k*(xa-hx); cone((xa,0,z),(hx,0,z),ra,pr,mat('3a4388',alpha=.16,rough=1)); P['pen'+A]=V(((xa+hx)/2,0,z-ra-k*(xa-hx)/2-.15))
    light('SUN',(30,-9,4),4.4,.01); cam((0,-22,2.4),(.1,0,-.35),20.5)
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
if K=='impact':
    BG.inputs[1].default_value=.75; light('SUN',(-5,-9,10),2.6,.05); top=vivid('e6bd78','brown_mud_dry-d.jpg','brown_mud_dry-n.jpg',.55); L=[(.28,vivid('d9964a','excavated_soil_wall-d.jpg','excavated_soil_wall-n.jpg',.6)),(.62,vivid('b4502f','aerial_rocks_02-d.jpg','aerial_rocks_02-n.jpg',.7)),(2,vivid('5f7391','dark_rock-d.jpg','dark_rock-n.jpg',.6))]
    R=3.1; flat=lambda r:0
    def bowl(r,a,d,h): return -d*(1-(r/a)**2)+h*(r/a)**2 if r<a else h*math.exp(-(r-a)/.16)
    block(R,flat,top,L); br=vivid('a07a58','brown_mud_dry-d.jpg','brown_mud_dry-n.jpg',1.1,.55,1.3); ej=vivid('b98a5c','brown_mud_dry-d.jpg','brown_mud_dry-n.jpg',1.1,.6,1.3); PR={}
    def crater(x,a,D,up,bl,lz,w=2.6,dep=1.5,low=-1.15):
        # layers are cut off at the wall and bent up at the rim (up); broken debris (bl) lies over the rim; rubble fills the floor up to lz
        U=lambda r:up*math.exp(-(r-a)/.17) if r>a else up*(1+(a-r)*1.6); dig=lambda r:-D+(D+up+bl)*(r/a)**2 if r<a else 9; eb_=lambda r:bl*math.exp(-(r-a)/.26) if r>a else bl
        floor=lambda r:max(dig(r),lz+.05*(r/a)**2) if r<a else 9; surf=lambda r:min(U(r)+eb_(r),floor(r)); PR[x]=surf
        B_=[(floor,None),(lambda r:min(dig(r),9),br),(U,ej),(lambda r:U(r)*1.0-.28,L[0][1]),(lambda r:U(r)*.9-.62,L[1][1]),(lambda r:low,L[2][1])]; ms=[top,br,ej]+[m for _,m in L]
        def lay(r,z): # which material shows at depth z
            if r>=a: return 0
            if z>dig(r)+.004: return 1
            return 2 if z>U(r) else 3 if z>U(r)-.28 else 4 if z>U(r)*.9-.62 else 5
        nx=520; R_=[0]+[a*i/70 for i in range(1,71)]; fine=[a*i/4000 for i in range(4000)]; R_=sorted(R_+[q for p_,q in zip(fine,fine[1:]) if lay(p_,surf(p_))!=lay(q,surf(q))]); TH=sorted([math.pi*i/360 for i in range(361)]+[math.atan2(dep,w/2),math.pi-math.atan2(dep,w/2)]); edge=lambda t:min(w/2/max(1e-9,abs(math.cos(t))),dep/max(1e-9,math.sin(t)))
        v=[];f=[];mi=[]; ring=[lambda t,q=q:q for q in R_]+[lambda t,q=q:a+(edge(t)-a)*(q/50)**1.6 for q in range(1,51)]; n_=len(TH) # rings follow the layer borders, so the borders stay clean
        for g_ in ring: v+=[(x+g_(t)*math.cos(t),g_(t)*math.sin(t),surf(g_(t))) for t in TH]
        for k in range(len(ring)-1): q=(R_[k]+R_[k+1])/2 if k+1<len(R_) else 9; f+=[(k*n_+i,(k+1)*n_+i,(k+1)*n_+i+1,k*n_+i+1) for i in range(n_-1)]; mi+=[lay(q,surf(q)) if q<9 else 0]*(n_-1)
        me=bpy.data.meshes.new('t'); me.from_pydata(v,[],f); o=bpy.data.objects.new('t',me); S.collection.objects.link(o); [me.materials.append(m) for m in ms]; me.polygons.foreach_set('use_smooth',[True]*len(f)); me.polygons.foreach_set('material_index',mi)
        for path in([(-w/2+w*i/nx,0) for i in range(nx+1)],[(-w/2,dep*i/60) for i in range(61)],[(w/2,dep*i/60) for i in range(61)]):
            up_=[surf(math.hypot(*q)) for q in path]
            for bf,m in B_[1:]:
                lo=[min(u,bf(math.hypot(*q))) for u,q in zip(up_,path)]; v=[]; [v.extend([(x+q[0],q[1],u),(x+q[0],q[1],l)]) for q,u,l in zip(path,up_,lo)]; f=[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(path)-1) if max(up_[i]-lo[i],up_[i+1]-lo[i+1])>1e-5]
                me=bpy.data.meshes.new('s'); me.from_pydata(v,[],f); ob=bpy.data.objects.new('s',me); S.collection.objects.link(ob); me.materials.append(m); up_=lo
    crater(0,.62,.74,.11,.05,-.62); crater(-R,.86,.72,.13,.07,-.44)
    # the asteroid: large, dark, with its burning tail behind it
    st=vivid('6b625e','dark_rock-d.jpg','dark_rock-n.jpg',1.6,.5,1.5); q=V((R-.1,-.1,.78)); u=V((.62,.0,.78)).normalized(); random.seed(9); rock(.36,q,st); P['stone']=q
    for r1,r2,ln,c,al in((.22,.02,1.15,'fff0a8',.95),(.31,.02,1.6,'ffb01f',.8),(.38,.02,2.1,'f0641a',.55)): bk=V((0,.5,-.26)); cone(q+bk+u*.05,q+bk+u*ln,r1,r2,mat(c,emit=1,alpha=al))
    hot=mat('ff6a14',emit=.9); gl=mat('ffb02e',emit=1); eb=vivid('7a4a30','dark_rock-d.jpg','dark_rock-n.jpg',1.6)
    for i in range(190):
        a=random.uniform(0,2*math.pi); d=random.uniform(.15,1.35); e=random.uniform(.85,1.1); r=.5+d*math.cos(e); z=.15+d*math.sin(e)
        rock(random.uniform(.018,.062),(r*math.cos(a),r*math.sin(a)*.6+.35,z),(hot,eb,top,L[0][1],L[1][1],eb)[i%6])
    mix=(eb,L[0][1],L[1][1],L[2][1],eb,L[1][1])
    for X_,a0,n0 in((-R,.86,190),(0,.62,70)):
        for i in range(n0): a=random.uniform(0,math.pi); r=a0+.34*random.random()**1.6; rock(random.uniform(.014,.046),(X_+r*math.cos(a),max(.03,r*math.sin(a)),PR[X_](r)+.008),mix[i%6]) # debris over the rim
    for X_,r0,n0,z0,z1 in((-R,.50,80,-.68,-.45),(0,.22,26,-.71,-.63)): # rubble: on the floor, and seen in the cut
        for i in range(n0): a=random.uniform(0,math.pi); r=r0*math.sqrt(random.random()); rock(random.uniform(.014,.042),(X_+r*math.cos(a),max(.03,r*math.sin(a)),PR[X_](r)+.004),mix[i%6])
        for i in range(n0): z_=random.uniform(z0,z1); D_=.72 if X_ else .74; h_=(.20 if X_ else .16); q_=(.86 if X_ else .62)*math.sqrt(max(0,(z_+D_)/(D_+h_)))-.03; q_>0 and rock(random.uniform(.012,.03),(X_+random.uniform(-q_,q_),.008,z_),mix[i%6])
    for n,x in(('a',R),('b',0),('c',-R)): P[n]=V((x,0,-1.15)); P[n+'T']=V((x,0,0))
    P['rimL']=V((-R-.86,0,.17)); P['rimR']=V((-R+.86,0,.17)); P['floor']=V((-R,0,-.42)); P['l1']=V((R,0,-.14)); P['l2']=V((R,0,-.45)); P['l3']=V((R,0,-.88)); cam((0,-12,6.2),(0,.3,.55),9.3)
if K=='core':
    import bmesh; BG.inputs[1].default_value=.6; light('SUN',(-7,-9,8),2.6,.05); R=[(4,E(),'crust'),(3.965,mat('b5492a'),'mantle'),(2.185,mat('ff8f1f',emit=.25),'outer'),(.766,mat('fff0b0',emit=.45),'inner')]
    o=ball(4,(0,0,0),R[0][1]); bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm,geom=[f for f in bm.faces if (lambda c:c.x>0 and c.y<0 and c.z>0)(f.calc_center_median())],context='FACES'); bm.to_mesh(o.data)
    rs=[(4,3.93,mat('7a4a34')),(3.93,2.185,mat('c8502a',rough=.9,tex='aerial_rocks_02-d.jpg',scale=.35)),(2.185,.766,mat('ff9420',emit=.25))]; rs[1][2].node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value=hexc('c8502a'); rs[1][2].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=.45
    for a,b in(((1,0,0),(0,-1,0)),((1,0,0),(0,0,1)),((0,-1,0),(0,0,1))):
        for ro,ri,m in rs:
            v=[];N=48
            for i in range(N+1): d=V(a)*math.cos(i/N*math.pi/2)+V(b)*math.sin(i/N*math.pi/2); v+=[d*ro,d*ri]
            q=bpy.data.meshes.new('q'); q.from_pydata(v,[],[(2*i,2*i+1,2*i+3,2*i+2) for i in range(N)]); ob=bpy.data.objects.new('q',q); S.collection.objects.link(ob); q.materials.append(m)
    ball(.766,(0,0,0),R[3][1])
    s=math.sqrt(.5); f=lambda r:V((r*s,-.0,r*s)); P.update(crust=f(3.98),mantle=f(3.05),outer=f(1.5),inner=V((.3,-.3,.3)).normalized()*.77,c=V((0,0,0))); cam((9,-14,9.5),(0,0,0),8.9); S.objects  # texture side turned to Asia
    for o in S.objects:
        if o.type=='MESH' and o.data.materials and o.data.materials[0]==R[0][1]: pass
if K=='field':
    BG.inputs[1].default_value=.30; light('SUN',(30,-8,3),3.4,.01); tl=math.radians(-10); ball(1,(0,0,0),E(),(0,0,1.9),'earth'); g=mat('3f8fd0',rough=.4); g2=mat('7fb8e6',rough=.4)
    def dip(Lr,az,day):
        out=[]; l0=math.acos(math.sqrt(1/Lr))
        for i in range(81):
            la=-l0+2*l0*i/80; r=Lr*math.cos(la)**2; x=r*math.cos(la)*math.cos(az); y=r*math.cos(la)*math.sin(az); z=r*math.sin(la)
            x=x*.78 if x>0 else x*(1+.17*abs(x)**1.0); out.append((x,y,z))
        return out
    for Lr in(1.9,2.9,4.2):
        for az in(0,math.pi,math.pi*.25,math.pi*.75,math.pi*1.25,math.pi*1.75): tube(dip(Lr,az,1),.022 if az in(0,math.pi) else .012,g if az in(0,math.pi) else g2)
    for s in(1,-1):
        for h,e in((.25,1.9),(.62,2.6)): tube([( -.35-i*.1*1.0 if i else -.3, 0, s*(.93+e*(1-math.exp(-i/9))*.9 - 0 )) for i in range(0,82)],.022,g)
        tube([(.36*math.cos(t/30*math.pi),.36*math.sin(t/30*math.pi),s*.96) for t in range(60)],.055,mat('20d08a',emit=.9),1)
    P['northA']=V((0,0,1.02)); P['southA']=V((0,0,-1.02)); y=mat('f0a020',emit=.9)
    # bow: solar wind bends around the field
    for z0 in(.35,1.3,2.5):
        for sg in(1,-1):
            pts=[]
            for i in range(140): x=7.2-i*.1; w=1.3*math.sqrt(.5*math.log(1+math.exp(min(60,(4.2-x)/.5)))); pts.append((x,-.05,sg*math.sqrt(z0*z0+w*w)))
            tube(pts,.032,y); a,b=V(pts[-2]),V(pts[-1]); u=(b-a).normalized(); cone(b,b+u*.35,.12,0,y); a=V((5.6,-.05,sg*z0)); 
    P['bow']=V((3.3,0,0)); P['tail']=V((-6,0,0)); P['wind']=V((6.6,0,4)); cam((0,-20,3),(.1,0,0),15.4)
if K=='air':
    import bmesh; BG.inputs[1].default_value=.8; light('SUN',(-5,-9,9),2.4,.08); H=8.8; sc=H/440; z=lambda km:km*sc
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=160,y_subdivisions=120,size=1,location=(0,0,0)); o=bpy.context.object; o.scale=(4.4,3.2,1); bpy.ops.object.transform_apply(scale=True); from mathutils import noise
    hh=lambda x,y:.16*max(0,noise.fractal(V((x*.8+3,y*.8,0)),1,2.1,6)+.28)
    for v in o.data.vertices: v.co.z=hh(v.co.x,v.co.y)
    o.data.materials.append(mat('dff0c8',tex='aerial_grass_rock-d.jpg',nor='aerial_grass_rock-n.jpg',scale=.5)); bpy.ops.object.shade_smooth()
    vs=[];F=[]
    so=mat('caa27a',tex='excavated_soil_wall-d.jpg',nor='excavated_soil_wall-n.jpg',scale=.7)
    for (x0,y0,x1,y1) in((-2.2,-1.6,2.2,-1.6),(2.2,-1.6,2.2,1.6),(-2.2,-1.6,-2.2,1.6)):
        b=len(vs); N=160
        for i in range(N+1): x=x0+(x1-x0)*i/N; y=y0+(y1-y0)*i/N; vs+=[(x,y,hh(x,y)),(x,y,-.55)]
        F+=[(b+2*i,b+2*i+1,b+2*i+3,b+2*i+2) for i in range(N)]
    q=bpy.data.meshes.new('s'); q.from_pydata(vs,[],F); ob=bpy.data.objects.new('s',q); S.collection.objects.link(ob); q.materials.append(so)
    for v in([(-2.2,1.6,0),(2.2,1.6,0),(2.2,1.6,H),(-2.2,1.6,H)],[(-2.2,-1.6,0),(-2.2,1.6,0),(-2.2,1.6,H),(-2.2,-1.6,H)]):
        q=bpy.data.meshes.new('bk'); q.from_pydata(v,[],[(0,1,2,3)]); ob=bpy.data.objects.new('bk',q); S.collection.objects.link(ob); m=mat('5aa9e6',emit=1,rough=1); q.materials.append(m); n=m.node_tree.nodes; l=m.node_tree.links; tc=n.new('ShaderNodeTexCoord'); sx=n.new('ShaderNodeSeparateXYZ'); r=n.new('ShaderNodeValToRGB'); l.new(tc.outputs['Generated'],sx.inputs[0]); l.new(sx.outputs[2],r.inputs[0]); l.new(r.outputs[0],n['Principled BSDF'].inputs['Emission Color']); n['Principled BSDF'].inputs['Base Color'].default_value=(0,0,0,1); e=r.color_ramp.elements; e[0].color=hexc('d8effc'); e[1].color=hexc('0d1238'); e.new(.06).color=hexc('7cc3ee'); e.new(.2).color=hexc('2c5fa8'); e.new(.45).color=hexc('182560')
    for i,(a,b0,b1,col,hi) in enumerate(((.5,100,200,'19d184',1.7),(-.35,105,190,'19d184',1.5),(.1,200,300,'e0405a',.7))):
        N=140; v=[];F=[]
        for j in range(N+1):
            x=-2.0+4*j/N; y=a+.35*math.sin(x*2.1+i*1.7)+.14*math.sin(x*5+i)
            for k in range(13): v.append((x,y,z(b0+(b1-b0)*k/12+9*math.sin(x*1.9+i*2)+5*math.sin(x*4.3+i))))
        for j in range(N):
            for k in range(12): F.append((j*13+k,j*13+k+1,(j+1)*13+k+1,(j+1)*13+k))
        me=bpy.data.meshes.new('a'); me.from_pydata(v,[],F); oo=bpy.data.objects.new('a',me); S.collection.objects.link(oo); oo.visible_shadow=False; m=mat(col,emit=.9); me.materials.append(m); n=m.node_tree.nodes; l=m.node_tree.links; tc=n.new('ShaderNodeTexCoord'); sx=n.new('ShaderNodeSeparateXYZ'); r=n.new('ShaderNodeValToRGB'); l.new(tc.outputs['Generated'],sx.inputs[0]); l.new(sx.outputs[2],r.inputs[0]); nz=n.new('ShaderNodeTexNoise'); mp=n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(5,2,.12); nz.inputs['Detail'].default_value=3; l.new(tc.outputs['Object'],mp.inputs[0]); l.new(mp.outputs[0],nz.inputs[0]); mu=n.new('ShaderNodeMath'); mu.operation='MULTIPLY'; rr=n.new('ShaderNodeValToRGB'); rr.color_ramp.elements[0].position=.34; rr.color_ramp.elements[1].position=.66; l.new(nz.outputs[0],rr.inputs[0]); l.new(rr.outputs[0],mu.inputs[0]); l.new(r.outputs[0],mu.inputs[1]); l.new(mu.outputs[0],n['Principled BSDF'].inputs['Alpha']); e=r.color_ramp.elements; e[0].color=(0,0,0,1); e.new(.12).color=(1. if i<2 else .8,)*3+(1,); e[-1].color=(0,0,0,1)
    fire=mat('ffb040',emit=1); 
    for x,y in((1.3,-1.1),(.5,-.9),(1.75,-.6)): cone((x+.42,y,z(118)),(x,y,z(82)),.004,.03,fire)
    wh=mat('f4f6fb',rough=.3); gr=mat('9aa3b5',metal=.4); bl=mat('25408f',rough=.25); q=V((-.2,-1.0,z(400))); tube([q+V((-.75,0,0)),q+V((.75,0,0))],.03,gr)
    def bx(at,s,m): bpy.ops.mesh.primitive_cube_add(size=1,location=at); o=bpy.context.object; o.scale=s; o.data.materials.append(m)
    for x in(-.68,-.5,.5,.68):
        for s in(-1,1): bx(q+V((x,s*.26,0)),(.13,.40,.012),bl)
    for a,b in(((-.22,0,-.05),(.25,0,-.05)),((0,-.2,-.05),(0,.2,-.05))): tube([q+V(a),q+V(b)],.06,wh)
    q=V((-1.2,-1.45,z(11)+.02)); cone(q+V((-.13,0,0)),q+V((.13,0,0)),.018,.012,wh); bx(q,(.05,.28,.008),wh); bx(q+V((-.11,0,.02)),(.03,.01,.05),wh)
    for km in(0,11,100,120,200,300,400): P[f'k{km}']=V((2.2,-1.6,z(km)))
    P.update(iss=V((.6,-1,z(400))),met=V((1.5,-1,z(100)))); cam((7,-15,6.5),(0,0,H/2-.35),10.9)
bpy.context.view_layer.update(); J={k:[round(c,4) for c in W(S,S.camera,v)[:2]] for k,v in P.items()}; json.dump(J,open(B/'out'/f'{K}.json','w'))
S.render.filepath=str(B/'out'/f'{K}.png'); bpy.ops.render.render(write_still=True); print('DONE',K)
