import os; LIB=os.path.join(os.path.dirname(os.path.abspath(__file__)),'lib.py'); exec(open(LIB).read())
if K=='drops3':
    BG.inputs[1].default_value=.45; light('SUN',(-9,-9,6),3.4,.02); k=2/6371; ball(2,(-1.6,0,0),E(),(0,-T*.5,-1.0),'earth'); w=mat('2f9be0',rough=.06); w.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value=hexc('2f9be0'); w.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=.25
    for n,d,x in(('all',1385,1.25),('fresh',273,2.2),('lakes',56,2.95)): ball(d/2*k,(x,0,-.1),w,name=n)
    cam((0,-20,2),(-.15,0,0),7.2)
if K=='alborz':
    day(); base=.35
    def h(x,y):
        m=2.05*math.exp(-((x+.35)/(1.15 if x>-.35 else .95))**2)*(1+.16*fbm(x,y,1.3,3))+.16*fbm(x,y,2.6,7)*smooth(2.5,1,abs(x+.3)); pl=.62 if x<-.35 else 0; pl=.62*smooth(.4,-1.3,x); sea=-.75*smooth(1.95,2.7,x); return m+pl+.18*smooth(2.4,1.5,x)*smooth(-.4,.6,x)+sea+.03*fbm(x,y,2,1)
    top=mat('ffffff',rough=.95); n=top.node_tree.nodes; l=top.node_tree.links; b=n['Principled BSDF']; g=n.new('ShaderNodeNewGeometry'); sx=n.new('ShaderNodeSeparateXYZ'); l.new(g.outputs['Position'],sx.inputs[0]); r1=n.new('ShaderNodeValToRGB'); mr=n.new('ShaderNodeMapRange'); mr.inputs[1].default_value=-4.2; mr.inputs[2].default_value=4.2; l.new(sx.outputs[0],mr.inputs[0]); l.new(mr.outputs[0],r1.inputs[0]); e=r1.color_ramp.elements; e[0].color=hexc('e2b877'); e[1].color=hexc('e8d7a0'); e.new(.40).color=hexc('c99d62'); e.new(.47).color=hexc('9c8a62'); e.new(.52).color=hexc('3f8a3d'); e.new(.70).color=hexc('57a544'); e.new(.745).color=hexc('e8d7a0')
    sn=n.new('ShaderNodeMapRange'); sn.inputs[1].default_value=1.95; sn.inputs[2].default_value=2.2; l.new(sx.outputs[2],sn.inputs[0]); mx=n.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.inputs[7].default_value=(1,1,1,1); l.new(sn.outputs[0],mx.inputs[0]); l.new(r1.outputs[0],mx.inputs[6]); l.new(mx.outputs[2],b.inputs['Base Color'])
    land(-4.2,4.2,-1.3,1.3,h,top,[(lambda x,y:h(x,y)-.14,SOIL()),(lambda x,y:-.1+.45*math.exp(-(x/1.4)**2)*1.6-.3,STRATA('a9714a')),(lambda x,y:-1.15,ROCK('7d8290'))],220,70); water(1.9,4.2,-1.3,1.3,0,h)
    random.seed(3)
    for _ in range(210):
        x,y=random.uniform(.15,1.75),random.uniform(-1.2,1.2); z=h(x,y)
        if .1<z<1.55: tree(x,y,z-.02,random.uniform(.17,.27),'fir' if z>.8 else 'oak','2f7a3a' if z>.8 else '4f9a3a')
    for _ in range(9): x,y=random.uniform(-3.9,-2.5),random.uniform(-1.1,.9); house(x,y,h(x,y),.17)
    cloud((.95,-.1,2.25),(1.0,.75,.55),seed=3,n=34); cloud((2.2,.3,2.45),(.55,.5,.3),seed=5,n=18); rain(.35,1.6,-1,.3,1.2,2.2,70,slant=.1)
    bl=mat('1f7fd0',rough=.4); rd=mat('e2622c',rough=.4); curve_arrow([(3.9,-1.5,.35),(2.6,-1.5,.5),(1.5,-1.5,1.15),(.55,-1.5,2.05)],.06,bl); curve_arrow([(-.75,-1.5,2.35),(-1.5,-1.5,1.75),(-2.3,-1.5,1.05),(-3.6,-1.5,.95)],.06,rd)
    P.update(sea=(3.3,-1.3,-.3),moist=(3.3,-1.5,.42),cloud=(1.0,-.6,2.6),forest=(1.35,-1.1,h(1.35,-1.1)),dry=(-2.4,-1.5,1.02),city=(-3.3,-1.0,.75),peak=(-.35,0,h(-.35,0)))
    cam((0,-14,5.2),(0,0,.95),8.9)
if K=='fourcol':
    day(.8,2.2); gr=MUD('cbb58c'); col=[('bcd9f2',.38),('ff9a4a',.5)]; top=4.0
    warm=[0,.8,1.5,2.6]; X=[2.85,.95,-.95,-2.85]; sn=mat('ffffff',rough=.6,emit=.25); ic=mat('9fd8f5',rough=.12,emit=.1); wa=mat('1f74c8',rough=.1); c1=mat('8fc0ea',alpha=.30,rough=.9); c2=mat('ff8a33',alpha=.36,rough=.9); rng=random.Random(6)
    def flake(x,y,z,s):
        for a in range(3): d=V((math.cos(a*math.pi/3),0,math.sin(a*math.pi/3)))*s; tube([V((x,y,z))-d,V((x,y,z))+d],s*.14,sn)
    for i,(x,wm) in enumerate(zip(X,warm)):
        box((x,0,-.14),(1.5,1.1,.28),gr); b=[(.0 if i==3 else (1.25 if i==1 else .55)),0]; lo=0 if i==3 else (1.25 if i==1 else .5)
        if i==0: box((x,0,top/2),(1.5,1.1,top),c1)
        else:
            if lo: box((x,0,lo/2),(1.5,1.1,lo),c1)
            box((x,0,lo+wm/2),(1.5,1.1,wm),c2); box((x,0,(lo+wm+top)/2),(1.5,1.1,top-lo-wm),c1); P[f'w{i}']=(x,-.55,lo+wm/2)
        for k in range(15):
            z=.15+k*.26; px=x+rng.uniform(-.55,.55); y=-.62
            if i==0 or z>lo+wm-.05: flake(px,y,z,.11)
            elif z>lo: (ball(.055,(px,y,z),wa))
            elif i==1: ball(.065,(px,y,z),ic)
            else: ball(.055,(px,y,z),wa)
        if i==0: [ball(rng.uniform(.14,.26),(x+rng.uniform(-.48,.48),rng.uniform(-.25,.3),-.04),sn) for _ in range(12)]; box((x,0,.03),(1.5,1.1,.08),sn,bevel=.03)
        if i==2: box((x,0,.03),(1.5,1.1,.06),ic,bevel=.02)
        if i==1: [ball(.065,(x+rng.uniform(-.65,.65),rng.uniform(-.5,.4),.05),ic) for _ in range(40)]
        P[f'c{i}']=(x,-.55,-.28)
    P['cold']=(X[0],-.55,3.2); cam((0,-14,3.4),(0,0,1.85),8.2)
if K=='charge':
    day(.7,2.6); h=lambda x,y:.06*fbm(x,y,1.2,2)+.03; land(-4,4,-1.4,1.4,h,GRASS(),[(lambda x,y:-.2,SOIL()),(lambda x,y:-.55,STRATA('a9714a'))]); rng=random.Random(8)
    for s,at,n,c in(((2.3,1.0,1.2),(0,.3,2.05),70,'a3aec2'),((1.9,.9,1.3),(0,.3,2.9),60,'d3dbe7'),((1.8,.9,1.0),(.05,.3,3.75),50,'eef2f7'),((3.3,1.0,.5),(.2,.3,4.5),80,'ffffff')): cloud(at,s,c,n,seed=4,emit=.05)
    rd=mat('e04a3a',rough=.35); bl=mat('2a62c9',rough=.35); wh=mat('ffffff',emit=.5)
    def q(x,z,pos,y=-1.15,r=.17):
        ball(r,(x,y,z),rd if pos else bl); box((x,y-r,z),(r*1.1,.03,r*.28),wh)
        if pos: box((x,y-r,z),(r*.28,.03,r*1.1),wh)
    for i in range(7): q(-1.7+i*.6+.1,4.75+.2*(i%2),True)
    for i in range(6): q(-1.15+i*.48,2.45+.24*(i%2),False)
    for i in range(6): q(-.55+i*.52,.17,True,-1.3,.13)
    for x in(-2.9,-2.4,2.5,3.1): tree(x,rng.uniform(-.6,.6),.05,.55,'oak')
    house(-3.4,.2,.05,.4); y=mat('ffc21a',emit=1.2); pts=[(.35,-1.05,2.2)]; rng=random.Random(5)
    for i in range(9): a=pts[-1]; pts.append((a[0]+rng.uniform(-.25,.27),-1.1,2.2-.225*(i+1)))
    tube(pts,.045,y)
    for i in(2,4,6): a=V(pts[i]); s=(-1)**(i//2); tube([a,a+V((s*.3,0,-.18)),a+V((s*.42,0,-.45))],.02,y)
    P.update(plus=(1.9,-1.15,4.75),minus=(1.3,-1.15,2.55),bolt=pts[5],ground=(2.05,-1.3,.17),top=(2.9,0,4.9),base=(1.9,0,2.0)); cam((0,-15,4.2),(0,0,2.3),8.6)
if K=='breeze':
    day(.7,2.4); 
    for c,nt in((2.35,0),(-2.35,1)):
        h=lambda x,y,c=c:.28*smooth(c+.15,c-.35,x)-.5*smooth(c-.05,c+.9,x)+.04*fbm(x,y,1.6,c)+.02
        land(c-2.1,c+2.1,-1.1,1.1,h,GRASS('8fbf57' if not nt else '4f7a62'),[(lambda x,y:-.15-.55*smooth(c-.05,c+.9,x),SOIL('c98f55' if not nt else '94714f')),(lambda x,y:-.95,ROCK('8f8a86' if not nt else '6a6f80'))],130,60); water(c-.2,c+2.1,-1.1,1.1,0,h,'2b9ccc' if not nt else '23618f','0b5f93' if not nt else '0f3f6b')
        for x,y in((c-1.7,.3),(c-1.2,.7),(c-.8,.2)): house(x,y,h(x,y),.26,'f1e6d0' if not nt else 'b9bccb','b5532e' if not nt else '7c4a44')
        for x,y in((c-1.9,-.5),(c-1.45,-.1),(c-.5,.75)): tree(x,y,h(x,y),.42,'oak','4f8a35' if not nt else '356048')
        bl=mat('1f7fd0',rough=.4); rd=mat('e2622c',rough=.4); L,Rr=c-1.25,c+1.25
        up,dn=(L,Rr) if not nt else (Rr,L)
        curve_arrow([(up,-1.2,.75),(up,-1.2,1.3),(up,-1.2,1.95)],.06,rd); curve_arrow([(up+(.2 if not nt else -.2),-1.2,2.25),(c,-1.2,2.4),(dn-(.2 if not nt else -.2),-1.2,2.25)],.045,mat('8a93a8')); curve_arrow([(dn,-1.2,1.95),(dn,-1.2,1.3),(dn,-1.2,.75)],.06,bl); curve_arrow([(dn-(.25 if not nt else -.25),-1.2,.45),(c,-1.2,.42),(up+(.25 if not nt else -.25),-1.2,.5)],.075,bl)
        if not nt: ball(.36,(c+.0,.6,3.35),sunmat(),name='sun')
        else: ball(.3,(c+.0,.6,3.35),MO(),name='moonn')
        P.update({f'wind{nt}':(c,-1.2,.42),f'up{nt}':(up,-1.2,1.3),f'base{nt}':(c,-1.1,-.95),f'land{nt}':(c-1.3,-1.1,-.05),f'sea{nt}':(c+1.3,-1.1,-.2)})
    cam((0,-14,4.2),(0,0,1.38),9.6)
if K=='eye':
    day(.55,3.0,(-6,-8,9)); land(-5,5,-.0,4,lambda x,y:-.0,mat('1f86b8',rough=.15),[(lambda x,y:-.35,mat('1c7fb5',rough=.4)),(lambda x,y:-.8,mat('0c4f83',rough=.4))],60,30); rng=random.Random(2); obs=[]
    def H(r): return 2.35*math.exp(-((r-.75)/.42)**2)+.55*smooth(5,1,r)
    def puff(x,y,z,q): bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3,radius=q,location=(x,y,z)); obs.append(bpy.context.object)
    for i in range(60): a=i/59*math.pi; [puff((.95+.13*math.sin(k*2+i))*math.cos(a),(.95)*math.sin(a)*.8,.35+k*.27,.25) for k in range(8)]
    for i in range(1500):
        r=1.1+3.7*rng.random(); a=rng.uniform(0,math.pi); arm=.5+.5*math.cos(2*(a+2.1*math.log(r)))
        if arm<.45: continue
        x,y=r*math.cos(a),r*math.sin(a)*.8; puff(x,y,rng.uniform(.4,.5+1.35*arm*smooth(5.6,1.2,r)),.13+.17*arm*smooth(5.6,2,r)+.04)
    for i in range(900): r=.95+3.2*rng.random(); a=rng.uniform(0,math.pi); puff(r*math.cos(a),r*math.sin(a)*.8,2.42-.1*r+rng.uniform(-.04,.04),.22*(1-.45*smooth(1.5,4.2,r)))
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in obs]; bpy.context.view_layer.objects.active=obs[0]; bpy.ops.object.join(); o=bpy.context.object; m=o.modifiers.new('r','REMESH'); m.mode='VOXEL'; m.voxel_size=.035; t=bpy.data.textures.new('c','CLOUDS'); t.noise_scale=.22; d=o.modifiers.new('d','DISPLACE'); d.texture=t; d.strength=.12; q=o.modifiers.new('s','SMOOTH'); q.iterations=2; bpy.ops.object.convert(target='MESH'); bpy.ops.object.shade_smooth(); o=bpy.context.object; o.data.materials.clear(); o.data.materials.append(mat('ffffff',rough=1,emit=.08))
    bl=mat('1f7fd0',rough=.4); rd=mat('e2622c',rough=.4); y=-.35
    for s in(1,-1): curve_arrow([(s*4.6,y,.22),(s*3,y,.2),(s*1.35,y,.26)],.07,rd); curve_arrow([(s*.95,y,.55),(s*.92,y,1.2),(s*1.05,y,1.95)],.07,rd); curve_arrow([(s*1.4,y,2.55),(s*2.4,y,2.62),(s*3.9,y,2.45)],.055,bl)
    curve_arrow([(0,y,2.3),(0,y,1.5),(0,y,.5)],.06,bl)
    P.update(eye=(0,y,1.9),wall=(-.92,y,1.5),inflow=(3.4,y,.2),out=(2.9,y,2.58),band=(-3.1,.1,1.0),sea=(-3.6,0,-.3)); cam((0,-14,7.5),(0,1.1,.85),10.6)
if K=='dome':
    day(.8,2.4); h=lambda x,y:.07*fbm(x,y,.9,2)+.25*smooth(2.2,3.6,abs(x))*(.6+.4*fbm(x,y,1.2,9)); land(-4.3,4.3,-1.6,1.6,h,MUD('e3b268'),[(lambda x,y:-.25,MUD('c98a4a')),(lambda x,y:-.7,STRATA('a9643c'))])
    for x,y,s in((-.9,.2,.3),(-.45,.6,.3),(0,.1,.34),(.5,.5,.3),(.95,.15,.3),(-.2,-.4,.26),(.5,-.35,.26)): house(x,y,h(x,y),s,'f6ead0','c98a5a')
    bpy.ops.mesh.primitive_uv_sphere_add(segments=96,ring_count=48,radius=1,location=(0,0,0)); o=bpy.context.object; o.scale=(3.0,1.5,3.0); bpy.ops.object.shade_smooth(); import bmesh; bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.co.z<-.01],context='VERTS'); bm.to_mesh(o.data); o.data.materials.append(mat('ff9a3d',alpha=.17,rough=.2)); o.visible_shadow=False
    rd=mat('e2522c',rough=.4); bl=mat('2f86cf',rough=.4)
    for x,a,b in((-1.5,1.9,.7),(0,2.45,1.05),(1.5,1.9,.7)): curve_arrow([(x,-1.65,a),(x,-1.65,(a+b)/2),(x,-1.65,b)],.065,rd)
    cloud((3.45,0,2.1),(.7,.5,.38),seed=3,n=20); cloud((-3.5,.1,2.4),(.65,.5,.35),seed=7,n=20); ball(.42,(1.9,1.3,3.75),sunmat(),name='sun')
    for s in(1,-1): curve_arrow([(s*3.0,-1.65,.45),(s*3.5,-1.65,.4),(s*4.1,-1.65,.5)],.045,mat('8a7a66'))
    P.update(sink=(0,-1.65,1.9),lid=(-2.1,-.6,2.05),cloud=(3.45,-.3,2.3),soil=(-2.4,-1.6,-.12),out=(3.6,-1.65,.42)); cam((0,-14,4.4),(0,0,1.72),9.4)
if K=='drop':
    BG.inputs[1].default_value=.8; light('AREA',(-4,-6,6),420,3); R=2.2; m=mat('7cc4ee',alpha=.30,rough=.05); o=ball(R,(0,0,0),m); rim=mat('2f8fd0',rough=.2); tube([(R*math.cos(t/90*math.pi),0,R*math.sin(t/90*math.pi)) for t in range(180)],.025,rim,1)
    b=.86; p0=V((-math.sqrt(1-b*b)*R,-.05,b*R)); w=mat('ffffff',emit=1); yl=mat('ffdf6b',emit=1); tube([(-5.6,-.05,b*R),p0],.085,yl); arrow((-4.6,-.05,b*R),(-3.6,-.05,b*R),.085,yl)
    for c,n in(('e3342b',1.315),('f58220',1.325),('f7c81e',1.335),('3bab4a',1.347),('2a73d9',1.36),('7a3fc0',1.375)):
        i=math.asin(b); r=math.asin(b/n); a0=math.pi-i; a1=a0-(math.pi-2*r); a2=a1-(math.pi-2*r); f=lambda a:V((R*math.cos(a),-.05,R*math.sin(a))); cc=mat(c,emit=.8); tube([p0,f(a1),f(a2)],.022,cc); D=2*(i-r)+math.pi-2*r; u=V((math.cos(-D),0,math.sin(-D))); e=f(a2)+u*3.0; tube([f(a2),e],.04,cc); last=(f(a1),f(a2),e)
        if c=='e3342b': P.update(red=e,back=f(a1),out=f(a2))
        if c=='7a3fc0': P['vio']=e
    P.update(enter=p0,sun=(-4.9,0,b*R)); cam((0,-20,0),(-1.5,0,-.75),8.6)
if K=='jobs':
    day(.8,2.2); h=lambda x,y:.16*fbm(x,y,.8,4)+.1; land(-4,4,-1.3,1.3,h,GRASS(),[(lambda x,y:-.2,SOIL()),(lambda x,y:-.6,STRATA('a9714a'))]); rng=random.Random(3)
    for _ in range(26): x,y=rng.uniform(-3.8,3.8),rng.uniform(-.4,1.2); tree(x,y,h(x,y),rng.uniform(.25,.4),'oak' if rng.random()<.6 else 'fir')
    for x,y in((-.5,-.3),(.1,.2),(.6,-.4)): house(x,y,h(x,y),.3)
    oz=mat('8f6fe0',alpha=.33,rough=.6); box((0,0,3.9),(8,2.6,.75),oz); ga=mat('f0a04a',rough=.6,emit=.1)
    for _ in range(80): ball(.045,(rng.uniform(-3.9,3.9),rng.uniform(-1.2,1.2),rng.uniform(1.0,2.7)),ga)
    y=-1.5; uv=mat('7a3fc0',emit=.3); ye=mat('ffb910',emit=.6); rd=mat('e0452c',emit=.2)
    for x in(3.3,2.7,2.1): arrow((x,y,5.3),(x,y,4.0),.06,uv)
    for x in(1.0,.4,-.2): arrow((x,y,5.3),(x,y,.55),.06,ye)
    arrow((-1.5,y,.6),(-1.5,y,5.3),.06,rd)
    for x in(-2.0,-2.9): curve_arrow([(x-.1,y,.6),(x-.2,y,1.6),(x-.42,y,2.15),(x-.64,y,1.6),(x-.74,y,.65)],.055,rd)
    P.update(ozone=(3.9,-1.3,3.9),uv=(2.7,y,4.9),vis=(.4,y,2.0),heat=(-1.5,y,4.9),back=(-2.42,y,2.15),gas=(1.9,-1.2,1.9)); cam((0,-15,4.6),(0,0,2.3),9.0)
done()
