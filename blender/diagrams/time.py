import os; LIB=os.path.join(os.path.dirname(os.path.abspath(__file__)),'lib.py'); exec(open(LIB).read())
rng=random.Random(5)
def slab(pts,y0,y1,m):
    """(x,z) outline pushed back in y"""
    import bmesh; n=len(pts); bm=bmesh.new(); A=[bm.verts.new((x,y0,z)) for x,z in pts]; C=[bm.verts.new((x,y1,z)) for x,z in pts]; bm.faces.new(A); bm.faces.new(C[::-1]); [bm.faces.new((A[i],C[i],C[(i+1)%n],A[(i+1)%n])) for i in range(n)]; bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bmesh.ops.triangulate(bm,faces=[f for f in bm.faces if len(f.verts)>4]); me=bpy.data.meshes.new('b'); bm.to_mesh(me); o=bpy.data.objects.new('b',me); S.collection.objects.link(o); me.materials.append(m); return o
def waterbox(x0,x1,y0,y1,z,bed,n=100):
    wt=mat('3aa6d6',rough=.08,alpha=.9); wf=mat('1670aa',alpha=.66,rough=.3); X=[x0+(x1-x0)*i/n for i in range(n+1)]; X=[x for x in X if bed(x)<z]; n=len(X)-1
    if n<2: return
    mesh([(x,y,z) for y in(y0,y1) for x in X],[(i,i+1,n+1+i+1,n+1+i) for i in range(n)],wt); v=[]; [v.extend([(x,y0-.01,z),(x,y0-.01,bed(x))]) for x in X]; mesh(v,[(2*i,2*i+1,2*i+3,2*i+2) for i in range(n)],wf)
if K=='unconf':
    day(.74,2.5); g1,g2=ROCK('7f8796'),ROCK('a3aab6'); rd=[STRATA('b9583a'),STRATA('cf7450')]; w=1.4; zb=-1.9
    def steep(c,top):
        xs=[c-w-.9+.26*i for i in range(16)]
        for i,x in enumerate(xs):
            f=lambda t,x=x:x+.55*t+.07*math.sin(t*5+1); a=[];b=[]
            for j in range(15): z=zb+(top-zb)*j/14; t=(z-zb)/1.6; a.append((f(t),z)); b.append((f(t)+.265,z))
            cl=lambda p:(max(c-w,min(c+w,p[0])),p[1]); a=[cl(p) for p in a]; b=[cl(p) for p in b]
            v=[q for p,r in zip(a,b) for q in((p[0],-.012,p[1]),(r[0],-.012,r[1]))]; mesh(v,[(2*j,2*j+1,2*j+3,2*j+2) for j in range(14)],[g1,g2][i%2])
    c=3.05; land(c-w,c+w,0,1.5,lambda x,y:-.35+.02*fbm(x,y,2),g2,[((lambda k:lambda x,y:-.35-.26*(k+1))(k),[g1,g2][k%2]) for k in range(5)]+[(lambda x,y:zb,g2)],60,20); waterbox(c-w,c+w,0,1.5,.35,lambda x:-.35)
    gr=mat('e9c27a'); [ball(.022,(c+rng.uniform(-1.3,1.3),-.05,rng.uniform(-.3,.25)),gr) for _ in range(46)]; curve_arrow([(c,-.15,1.0),(c,-.15,.6),(c,-.15,-.1)],.05,mat('e0452c'))
    c=0; land(c-w,c+w,0,1.5,lambda x,y:.25+.05*fbm(x,y,2,3)-.12*math.exp(-((x-c+.3-.25*math.sin(y*3))/.13)**2),hmat([(.05,'2b8fd0'),(.14,'2b8fd0'),(.17,'b9a27c'),(.32,'c7b48e')],2,.05,.32),[(lambda x,y:zb,g1)],90,50); steep(c,.16)
    for s in(-1,1): curve_arrow([(c+s*1.95,-.4,-.9),(c+s*1.6,-.4,-.9),(c+s*1.0,-.4,-.9)],.07,mat('d8342a'))
    c=-3.05; tl=lambda x:.1*(x-c); land(c-w,c+w,0,1.5,lambda x,y:.95+tl(x)+.03*fbm(x,y,2,2),GRASS(),[((lambda k:lambda x,y:.95+tl(x)-.05-.235*(k+1))(k),rd[k%2]) for k in range(4)]+[(lambda x,y:zb,g1)],70,30)
    xs=[c-w-.9+.26*i for i in range(16)]
    for i,x in enumerate(xs):
        f=lambda t,x=x:x+.55*t+.07*math.sin(t*5+1); v=[]
        for j in range(15):
            p0=None; top=lambda X:-.04+tl(max(c-w,min(c+w,X))); t=j/14; z=zb+(-.04-zb)*t; 
            for e in(0,.265): X=max(c-w,min(c+w,f((z-zb)/1.6)+e)); v.append((X,-.012,min(z+t*tl(X),top(X))))
        mesh(v,[(2*j,2*j+1,2*j+3,2*j+2) for j in range(14)],[g1,g2][i%2])
    tube([(c-w,-.04,-.04+tl(c-w)),(c+w,-.04,-.04+tl(c+w))],.035,mat('ffd84a',emit=.9)); tree(c-.6,.6,.9,.5,'oak'); tree(c+.5,.9,1.0,.45,'oak')
    P.update(l1=(3.05,0,-1.1),push=(0,0,-.9),flat=(0,.6,.25),gap=(c+.1,0,-.04),red=(c,0,.45),old=(c,0,-1.1),b1=(3.05,0,zb),b2=(0,0,zb),b3=(c,0,zb)); cam((0,-14,3.0),(0,0,-.35),9.3)
if K=='snowball':
    day(.6,2.6,(6,-9,9))
    def planet(cx,land_,sea,ice,lim,nz,seed,cloud_=0):
        m=mat('ffffff',rough=.7); N=m.node_tree.nodes; L=m.node_tree.links; tc=N.new('ShaderNodeTexCoord'); ad=N.new('ShaderNodeVectorMath'); ad.inputs[1].default_value=(seed*3.1,seed,0); L.new(tc.outputs['Object'],ad.inputs[0]); nt=N.new('ShaderNodeTexNoise'); nt.inputs['Scale'].default_value=1.5; nt.inputs['Detail'].default_value=9; L.new(ad.outputs[0],nt.inputs[0])
        def ramp(src,a,b,c1,c2): r=N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=a; r.color_ramp.elements[1].position=b; r.color_ramp.elements[0].color=c1; r.color_ramp.elements[1].color=c2; L.new(src,r.inputs[0]); return r.outputs[0]
        def mix(f,a,b): x=N.new('ShaderNodeMixRGB'); L.new(f,x.inputs[0]); [L.new(v,x.inputs[i]) if hasattr(v,'links') else setattr(x.inputs[i],'default_value',v) for i,v in((1,a),(2,b))]; return x.outputs[0]
        W_=(1,1,1,1); K_=(0,0,0,1); n2=N.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value=5; n2.inputs['Detail'].default_value=8; L.new(ad.outputs[0],n2.inputs[0])
        lc=ramp(n2.outputs[0],.3,.7,hexc(land_[0]),hexc(land_[1])); col=mix(ramp(nt.outputs[0],.53,.545,K_,W_),hexc(sea),lc)
        sp=N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'],sp.inputs[0]); ab=N.new('ShaderNodeMath'); ab.operation='ABSOLUTE'; L.new(sp.outputs[2],ab.inputs[0]); mm=N.new('ShaderNodeMath'); mm.operation='MULTIPLY_ADD'; mm.inputs[1].default_value=nz; L.new(n2.outputs[0],mm.inputs[0]); L.new(ab.outputs[0],mm.inputs[2])
        if lim<9:
            vo=N.new('ShaderNodeTexVoronoi'); vo.feature='DISTANCE_TO_EDGE'; vo.inputs['Scale'].default_value=3.2; L.new(tc.outputs['Object'],vo.inputs[0]); ic=ramp(vo.outputs[0],.0,.04,hexc('9cc6e6'),hexc('fbfdff')) if lim<.4 else hexc('fbfdff'); col=mix(ramp(mm.outputs[0],lim+nz*.5,lim+nz*.5+.02,K_,W_),col,ic)
        if cloud_: n3=N.new('ShaderNodeTexNoise'); n3.inputs['Scale'].default_value=2.3; n3.inputs['Detail'].default_value=10; n3.inputs['Distortion'].default_value=1.2; L.new(tc.outputs['Object'],n3.inputs[0]); col=mix(ramp(n3.outputs[0],.56,.66,K_,W_),col,W_)
        L.new(col,N['Principled BSDF'].inputs['Base Color']); return ball(1.15,(cx,0,0),m,rot=(.1,.0,seed*.7))
    planet(3.05,('9a6a42','c79a6a'),'2f86c8','w',.84,.14,1); planet(0,('b9a89a','d9cfc4'),'5aa6cf','w',.13,.12,2); planet(-3.05,('a8683a','d19a5e'),'2f8fc0','w',99,.1,3,1); ball(1.27,(-3.05,0,0),mat('ffa85a',alpha=.16,rough=.5))
    dk=ROCK('5a4a44'); 
    for dx,dz in((-.45,.25),(.5,.12)): 
        y=-math.sqrt(1.15**2-dx*dx-dz*dz); cone((dx,y*.97,dz),(dx,y*.97-.14,dz+.14),.16,.05,dk); [cloud((dx+.07*i,y-.25,dz+.3+.14*i),(.09+.04*i,.1,.08+.02*i),['7d8088','9a9da6','b5b8c0'][i],9,i+3,False) for i in range(3)]
    ye=mat('ffc21f',emit=.35)
    for c,o in((3.05,.045),(0,.13),(-3.05,.035)): arrow((c+1.35,-.6,2.15),(c+.45,-.6,1.15),.075,ye); arrow((c-.45,-.6,1.15),(c-1.3,-.6,2.1),o,ye)
    P.update(p1=(3.05,-.6,.98),p2=(0,0,-1.25),back=(-.95,-.6,1.75),sun=(3.05+1.1,-.6,1.9),gas=(.66,-1.2,.62),p3=(-3.05,0,-1.3),e1=(3.05,0,-1.25)); cam((0,-14,1.0),(0,0,.35),9.3)
if K=='fins':
    day(.8,2.4); O,Bm,Gm,Fm=mat('f28a1e',rough=.45),mat('2f7fd8',rough=.45),mat('3fae4e',rough=.45),mat('b9bcc4',rough=.6); sk=lambda c:mat(c,alpha=.3,rough=.4)
    def bone(a,b,r,m): a,b=V(a),V(b); tube([a,b],r,m); ball(r*1.35,a,m); ball(r*1.3,b,m)
    X=(-3.45,-1.15,1.15,3.45)
    # 1 Eusthenopteron
    c=X[0]; bone((c,0,1.35),(c+.03,0,.75),.13,O); bone((c-.1,0,.62),(c-.2,0,.02),.085,Bm); bone((c+.13,0,.62),(c+.2,0,.2),.085,Bm); [bone((c+a,0,b),(c+d,0,e),.055,Gm) for a,b,d,e in((-.24,-.12,-.3,-.42),(-.1,-.1,-.06,-.42),(.2,.05,.26,-.28),(.08,-.12,.14,-.5))]
    for i in range(23): t=i/22; a=math.radians(200+140*t); r0=.55+.15*math.sin(math.pi*t); r1=1.55+.25*math.sin(math.pi*t); tube([(c+r0*math.cos(a)*.75,0,.05+r0*math.sin(a)),(c+r1*math.cos(a)*.72,0,.05+r1*math.sin(a))],.017,Fm)
    slab([(c-.28,1.55),(c-.33,.8),(c-.62,.25),(c-1.05,-.55),(c-.95,-1.2),(c-.5,-1.72),(c+.1,-1.88),(c+.7,-1.6),(c+1.05,-1.05),(c+1.0,-.4),(c+.6,.25),(c+.35,.8),(c+.28,1.55)],.07,.12,sk('8fb9c9'))
    # 2 Tiktaalik
    c=X[1]; bone((c,0,1.35),(c,0,.72),.17,O); bone((c-.14,0,.56),(c-.2,0,.0),.105,Bm); bone((c+.16,0,.56),(c+.2,0,.04),.105,Bm); [bone((c-.3+.2*i,0,-.2),(c-.36+.24*i,0,-.45),.065,Gm) for i in range(4)]; [bone((c-.42+.21*i,0,-.64),(c-.5+.25*i,0,-.92),.05,Gm) for i in range(5)]
    for i in range(17): t=i/16; a=math.radians(205+130*t); tube([(c+.78*math.cos(a),0,-.45+.68*math.sin(a)),(c+1.0*math.cos(a),0,-.45+1.05*math.sin(a))],.017,Fm)
    slab([(c-.32,1.55),(c-.36,.7),(c-.5,.1),(c-.85,-.5),(c-.92,-1.0),(c-.55,-1.48),(c,-1.62),(c+.55,-1.48),(c+.92,-1.0),(c+.85,-.5),(c+.5,.1),(c+.36,.7),(c+.32,1.55)],.07,.12,sk('a5b98a'))
    # 3 Acanthostega
    c=X[2]; bone((c,0,1.35),(c,0,.62),.15,O); bone((c-.14,0,.48),(c-.17,0,-.02),.095,Bm); bone((c+.16,0,.48),(c+.2,0,.06),.095,Bm); [ball(.085,(c-.27+.18*i,0,-.22),Gm) for i in range(4)]
    for i in range(8):
        a=math.radians(222+96*i/7); L_=[.62,.85,1.0,1.08,1.1,1.02,.88,.66][i]; p=V((c,0,-.12)); d=V((math.cos(a),0,math.sin(a))); q=[p+d*(.3+L_*k) for k in(0,.33,.66,1)]; [bone(q[k]+d*.03,q[k+1]-d*.03,.042-.005*k,Gm) for k in range(3)]
    slab([(c-.3,1.55),(c-.34,.6),(c-.45,0),(c-.85,-.6),(c-.9,-1.0),(c-.5,-1.42),(c,-1.58),(c+.5,-1.42),(c+.95,-1.0),(c+.85,-.6),(c+.45,0),(c+.34,.6),(c+.3,1.55)],.07,.12,sk('c9a884'))
    # 4 human
    c=X[3]; bone((c,0,1.38),(c,0,.42),.12,O); bone((c-.11,0,.28),(c-.11,0,-.62),.075,Bm); bone((c+.12,0,.28),(c+.13,0,-.58),.08,Bm); [ball(.065,(c-.17+.115*(i%4),0,-.78-.12*(i//4)),Gm) for i in range(8)]
    for i,(dx,l) in enumerate(((-.24,.62),(-.11,.76),(.03,.82),(.17,.76))): a=V((c+dx*.9,0,-.98)); d=V((dx*.35,0,-1)).normalized(); q=[a+d*l*k for k in(0,.45,.72,1)]; [bone(q[k]+d*.02,q[k+1]-d*.02,.038-.004*k,Gm) for k in range(3)]
    a=V((c+.24,0,-.85)); d=V((.62,0,-.75)).normalized(); [bone(a+d*.22*k,a+d*(.22*k+.18),.042,Gm) for k in range(3)]
    slab([(c-.27,1.55),(c-.25,.4),(c-.24,-.6),(c-.33,-1.0),(c-.44,-1.62),(c-.33,-1.7),(c-.25,-1.5),(c-.2,-1.82),(c-.1,-1.84),(c-.04,-1.6),(c+.0,-1.9),(c+.1,-1.9),(c+.14,-1.6),(c+.2,-1.84),(c+.3,-1.8),(c+.3,-1.2),(c+.62,-1.5),(c+.72,-1.38),(c+.36,-.85),(c+.25,-.55),(c+.26,.4),(c+.28,1.55)],.07,.12,sk('e5b896'))
    P.update({f'x{i}':(x,0,-1.95) for i,x in enumerate(X)}); P.update(hum=(c+.0,0,1.0),fore=(c+.12,0,-.1),hand=(c+.1,0,-1.1),ray=(X[0]+.55,0,-1.2)); cam((0,-14,0),(0,0,-.17),9.5)
if K=='rift':
    day(.75,2.5); w=1.4; cru=SOIL('c9925c'); cr2=STRATA('b06a45'); man=ROCK('5f6673'); hot=mat('ef6a2a',tex='aerial_rocks_02-d.jpg',scale=.6,emit=.5); w_=mat('ffffff',emit=.35); ar=mat('d8342a')
    for k,c in enumerate((3.05,0,-3.05)):
        if k==0: top=lambda x,y:.35+.12*math.exp(-((x-c)/.8)**2)+.1*fbm(x,y,1.4,2); m1=lambda x:-.35+.12*math.exp(-((x-c)/.8)**2); m2=lambda x:-.95+.35*math.exp(-((x-c)/.7)**2)
        if k==1:
            def stp(x): u=abs(x-c); s=0 if u>1.05 else .28 if u>.72 else .56 if u>.38 else .85; a=(1.05-u)%.34 if u<1.05 else 0; return .4-s+.16*a*(1 if u>.38 else 0)
            top=lambda x,y:stp(x+.05*math.sin(y*2))+.03*fbm(x,y,2,4); m1=lambda x:-.4+.18*0-.22*math.exp(-((x-c)/.6)**2)*0-.2*math.exp(-((x-c)/.7)**2)*-1*.3; m1=lambda x:-.42-.28*math.exp(-((x-c)/.55)**2)*.55; m2=lambda x:-1.05+.2*math.exp(-((x-c)/.7)**2)
        if k==2: 
            e=lambda x:smooth(.55,.98,abs(x-c)); top=lambda x,y:(.35+.06*fbm(x,y,2,1))*e(x)+(-.72+.16*math.exp(-((x-c)/.2)**2))*(1-e(x)); m1=lambda x:-.35*e(x)+(-.86+.12*math.exp(-((x-c)/.2)**2))*(1-e(x)); m2=lambda x:-.98*e(x)+(-1.15+.28*math.exp(-((x-c)/.3)**2))*(1-e(x))
        tm=[MUD('e0b873'),hmat([(-.6,'4fb0d8'),(-.42,'4fb0d8'),(-.38,'7fa850'),(.2,'a9a05a'),(.5,'c9a868')],2,-.6,.5,.03),hmat([(-.9,'4a505e'),(-.3,'6a6f78'),(0,'d9c08a'),(.15,'8fae57'),(.5,'8fae57')],2,-.9,.5,.02)][k]
        land(c-w,c+w,0,1.5,top,tm,[(lambda x,y:m1(x) if k<2 or abs(x-c)>.0 else 0,cru if k<2 else cru),(lambda x,y:m2(x),man),(lambda x,y:-2.3,hot)],150,40)
        if k==0: curve_arrow([(c,-.15,-2.1),(c,-.15,-1.6),(c,-.15,-.85)],.08,mat('ffd34d',emit=.4))
        if k==1:
            [curve_arrow([(c+s*1.0,-.3,-.75),(c+s*1.3,-.3,-.75),(c+s*1.75,-.3,-.75)],.06,ar) for s in(-1,1)]; dk=mat('2a2322'); [tube([(c+s*x,-.03,z),(c+s*(x-.16),-.03,-.5)],.014,dk) for s in(-1,1) for x,z in((1.05,.38),(.72,.1),(.38,-.18))]
            cone((c+.1,1.05,-.42),(c+.1,1.05,-.02),.26,.06,ROCK('6b4a3f')); cloud((c+.16,1.05,.14),(.13,.1,.1),'a5a8b0',9,2,False); curve_arrow([(c,-.15,-2.1),(c,-.15,-1.7),(c,-.15,-1.1)],.08,mat('ffd34d',emit=.4))
        if k==2:
            ba=ROCK('3a404d'); X_=[c-.8+.02*i for i in range(81)]; v=[]; [v.extend([(x,-.02,top(x,0)),(x,-.02,min(m1(x),top(x,0)-.1))]) for x in X_]; mesh(v,[(2*i,2*i+1,2*i+3,2*i+2) for i in range(80)],ba); waterbox(c-w,c+w,0,1.5,.08,lambda x:top(x,0)); taper([(c,-.04,-1.2),(c,-.04,-.85),(c,-.04,-.52)],.09,.03,mat('ffb02e',emit=1.2)); [curve_arrow([(c+s*.2,-.12,-1.0),(c+s*.5,-.12,-1.0),(c+s*.95,-.12,-1.0)],.05,ar) for s in(-1,1)]
        P[f'b{k}']=(c,0,-2.3)
    P.update(up=(3.05,0,-1.5),valley=(0,0,-.4),pull=(1.35,0,-.75),ridge=(-3.05,0,-.56),floor=(-3.05+.45,0,-.75),sea=(-3.05,0,-.15)); cam((0,-14,3.4),(0,0,-.72),9.3)
if K=='tracks':
    day(.6,3.4,(-8,-4,6)); s=.8; pr=[]; d=.45*s
    for i in range(8): pr.append((-4.05+1.25*s*i,-.95+(.14 if i%2 else -.14),i%2))
    for i in range(4): pr.append((-3.55+2.5*s*i,1.15+(.05 if i%2 else -.05),i%2))
    # three-toed theropod print: small heel pad, three long spreading toes, the middle one longest, each with a thin claw tip
    hl=.112 # heel to middle claw = .36 = 45 cm at this scale
    def strokes(x,y): # (from, to, width at start, width at end); a toe ends in a claw of almost no width
        out=[((x-hl-.003,y),(x-hl+.02,y),.050,.048),((x-hl+.06,y),(x+.10,y),.043,.037),((x+.10,y),(x+.183,y),.030,.013)]
        for e in(-1,1): p_=[(x-hl+.05,y+e*.035),(x-hl+.05+.065,y+e*.118),(x-hl+.05+.125,y+e*.152),(x-hl+.05+.18,y+e*.170)]; out+=[(p_[0],p_[1],.040,.036),(p_[1],p_[2],.036,.032),(p_[2],p_[3],.026,.012)]
        return out
    toes=[(x,y,strokes(x,y)) for x,y,_ in pr]
    def dep(x,y):
        b=9
        for X,Y,st in toes:
            if abs(x-X)>.32 or abs(y-Y)>.3: continue
            for (x0,y0),(x1,y1),r0,r1 in st: dx,dy=x1-x0,y1-y0; t=max(0,min(1,((x-x0)*dx+(y-y0)*dy)/(dx*dx+dy*dy))); b=min(b,math.hypot(x-x0-t*dx,y-y0-t*dy)-r0-(r1-r0)*t)
        return -.024*smooth(.004,-.007,b)+.003*math.exp(-((b-.022)/.012)**2)
    land(-4.45,4.45,-1.75,2.0,lambda x,y:dep(x,y)+.004*fbm(x,y,2),hmat([(-.1,'4f321d'),(-.020,'5f3f26'),(-.008,'d6ab78'),(.05,'e6c495')],2,-.1,.05,0),[(lambda x,y:-.3,SOIL('b98a58')),(lambda x,y:-.55,SOIL('8f6a45'))],1300,560)
    def bar(x0,x1,y,c): m=mat(c,emit=.35); box(((x0+x1)/2,y,.05),(x1-x0,.07,.05),m); [box((x,y,.05),(.05,.24,.07),m) for x in(x0,x1)]
    xs=[p[0] for p in pr]; bar(xs[1],xs[3],-1.47,'d8342a'); bar(xs[8],xs[10],.66,'1f6fd0')
    g=mat('7d8694',rough=.7); H=1.8*s; x=(xs[6]+xs[7])/2; y=-.95; blob([((x,y,H+.06),(.52,.19,.24)),((x+.5,y,H+.16),(.3,.16,.2)),((x-.45,y,H+.05),(.35,.15,.18))],g,.03); taper([(x-.5,y,H+.06),(x-1.3,y,H+.16),(x-2.1,y,H+.2)],.17,.02,g); taper([(x+.6,y,H+.2),(x+.85,y,H+.45),(x+1.0,y,H+.62)],.16,.1,g); blob([((x+1.12,y,H+.66),(.24,.1,.12)),((x+1.3,y,H+.62),(.16,.07,.07))],g,.02); ball(.022,(x+1.14,y-.1,H+.72),mat('111111')); [taper([(x+.62,y+t,H+.05),(x+.78,y+t,H-.1),(x+.9,y+t,H-.06)],.04,.02,g) for t in(-.1,.1)]
    # the two feet stand in the last two prints (left, then right) and fill them
    for k_,t,fw in((7,.1,.42),(6,-.1,.2)):
        fx,fy=xs[k_],pr[k_][1]; kn=(x+fw,(y+t+fy)/2,H*.6); an=(fx-.30,fy,H*.26); ba=(fx-hl,fy,.05)
        for a,b_,r0,r1 in(((x,y+t,H),kn,.17,.095),(kn,an,.095,.05),(an,ba,.05,.045)): taper([a,V(a).lerp(V(b_),.5),b_],r0,r1,g).data.use_fill_caps=True
        ball(.096,kn,g); ball(.052,an,g); ball(.05,ba,g); cl=G.setdefault('claw',mat('2b2f38',rough=.4))
        for (x0,y0),(x1,y1),r0,r1 in strokes(fx,fy)[1:]: taper([(x0,y0,.045),((x0+x1)/2,(y0+y1)/2,.045 if r1>.02 else .035),(x1,y1,.035 if r1>.02 else .0)],r0*.95,r1*.95,g if r1>.02 else cl).data.use_fill_caps=True; r1>.02 and ball(r1*.95,(x1,y1,.035),g)
    rr=mat('ffc21f',emit=.4); ball(.05,(x,y-.22,H),rr); dash([(x,y-.24,.03),(x,y-.24,H)],.018,rr)
    P.update(near=((xs[1]+xs[3])/2,-1.47,.08),far=((xs[8]+xs[10])/2,.66,.08),one=(xs[0],pr[0][1],0),hip=(x,y-.24,H*.5)); cam((0,-12,7.5),(0,.1,.42),9.3)
if K=='converge':
    day(.85,2.2); vt=mat('fff3cf',emit=.25,rough=.5)
    def body(c,z0,prof,m,ry=.8):
        v=[];n=28; 
        for x,r,dz in prof: v+=[(c+x,r*ry*math.sin(a/n*6.2832),z0+dz+r*math.cos(a/n*6.2832)) for a in range(n)]
        mesh(v,[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for i in range(len(prof)-1) for j in range(n)],m,True)
    def dens(pr,k=8):
        o=[]
        for i in range(len(pr)-1):
            a,b=pr[i],pr[i+1]
            for t in range(k): u=t/k; u=u; o.append(tuple(a[j]+(b[j]-a[j])*u for j in range(3)))
        o.append(pr[-1]); q=[o[0]]+[tuple(sum(o[i+d][j] for d in(-1,0,1))/3 for j in range(3)) for i in range(1,len(o)-1)]+[o[-1]]
        for _ in range(5): q=[q[0]]+[tuple(sum(q[i+d][j] for d in(-1,0,1))/3 for j in range(3)) for i in range(1,len(q)-1)]+[q[-1]]
        return q
    def spine(z0,pts,n): 
        q=[V(p) for p in pts]; L=[(b-a).length for a,b in zip(q,q[1:])]; T_=sum(L)
        for i in range(n):
            s=T_*i/(n-1); k=0
            while k<len(L)-1 and s>L[k]: s-=L[k]; k+=1
            p=q[k].lerp(q[k+1],min(1,s/L[k])); ball(.03+.035*math.sin(math.pi*min(1,i/n*1.1+.1)),(p.x,-.0,z0+p.z),vt)
    eye=mat('14161a',rough=.2); A=.42
    # shark
    z=2.35; c='7f8b9a'; m=mat(c,alpha=A,rough=.4); f=mat(c,alpha=.75,rough=.5); body(0,z,dens([(3.0,.02,.05),(2.7,.22,.03),(2.0,.45,0),(1.0,.58,0),(0,.55,0),(-1.2,.36,.02),(-2.2,.14,.05),(-2.75,.07,.1)]),m); slab([(-2.55,z+.12),(-3.45,z+1.05),(-3.25,z+.45),(-3.0,z+.08),(-3.3,z-.5),(-2.6,z-.02)],-.03,.03,f); slab([(.75,z+.5),(.1,z+1.1),(.0,z+.5)],-.03,.03,f); slab([(-1.55,z+.24),(-1.85,z+.48),(-1.9,z+.2)],-.02,.02,f); slab([(1.25,z-.35),(.35,z-1.0),(.6,z-.42)],-.42,-.36,f); [tube([(1.55+.11*i,-.43+.01*i,z+.2),(1.5+.11*i,-.46+.01*i,z),(1.55+.11*i,-.42+.01*i,z-.18)],.014,eye) for i in range(5)]; ball(.045,(2.55,-.2,z+.1),eye); spine(z,[(2.2,0,.08),(0,0,.1),(-2.3,0,.08),(-2.75,0,.2),(-3.32,0,.9)],44); P['shark']=(0,0,z); P['gill']=(1.75,-.4,z); P['tail1']=(-3.3,0,z)
    # ichthyosaur
    z=0; c='2f9c95'; m=mat(c,alpha=A,rough=.4); f=mat(c,alpha=.75,rough=.5); body(0,z,dens([(3.3,.025,-.02),(2.9,.05,-.02),(2.3,.11,0),(1.9,.3,.02),(1.0,.55,0),(0,.55,0),(-1.2,.36,0),(-2.2,.15,-.04),(-2.7,.07,-.1)]),m); slab([(-2.5,z-.1),(-3.25,z-1.0),(-3.05,z-.45),(-2.92,z-.05),(-3.2,z+.75),(-2.55,z+.08)],-.03,.03,f); slab([(.35,z+.48),(-.25,z+1.0),(-.3,z+.45)],-.03,.03,f); slab([(1.3,z-.35),(.75,z-1.0),(.5,z-.95),(.75,z-.42)],-.42,-.36,f); slab([(-1.1,z-.3),(-1.5,z-.62),(-1.6,z-.58),(-1.45,z-.26)],-.3,-.25,f); ball(.13,(2.1,-.17,z+.1),mat('f2e6c0')); ball(.08,(2.1,-.27,z+.1),eye); spine(z,[(1.8,0,.12),(0,0,.1),(-2.2,0,0),(-2.6,0,-.14),(-3.15,0,-.88)],44); P['ich']=(0,0,z); P['tail2']=(-3.2,0,z); P['spine']=(-.9,0,z+.07)
    # dolphin
    z=-2.3; c='6f8fb5'; m=mat(c,alpha=A,rough=.4); f=mat(c,alpha=.8,rough=.5); body(0,z,dens([(3.05,.04,-.1),(2.7,.09,-.1),(2.4,.2,-.03),(2.1,.38,.03),(1.1,.55,0),(0,.53,0),(-1.2,.35,0),(-2.2,.14,0),(-2.7,.06,0)]),m); mesh([(-2.45,0,z),(-2.75,-.25,z),(-3.35,-1.0,z),(-3.15,-.25,z),(-3.02,0,z),(-3.15,.25,z),(-3.35,1.0,z),(-2.75,.25,z)],[(0,1,2,3,4),(0,4,5,6,7)],f); slab([(.2,z+.48),(-.5,z+1.0),(-.45,z+.42)],-.03,.03,f); slab([(1.35,z-.35),(.7,z-.95),(.8,z-.42)],-.42,-.36,f); ball(.045,(2.25,-.3,z+.02),eye); spine(z,[(1.95,0,.14),(0,0,.1),(-2.0,0,.02),(-2.85,0,0)],40); P['dol']=(0,0,z); P['tail3']=(-3.2,0,z)
    rd=mat('e0452c',emit=.15)
    for z in(2.35,0): arrow((-3.95,0,z),(-4.25,-1.7,z),.06,rd); arrow((-3.95,0,z),(-3.65,1.7,z),.06,rd)
    z=-2.3; arrow((-3.9,0,z),(-3.9,0,z+.75),.06,rd); arrow((-3.9,0,z),(-3.9,0,z-.75),.06,rd); cam((0,-14,4.4),(-.25,0,.0),8.7)
if K=='correl':
    day(.74,2.5); sst,gsh,ash,lim,dsh=SOIL('d9a860'),ROCK('8d95a3'),mat('f4f4f0',rough=.9),MUD('d9cfae'),ROCK('555d6b'); w=1.85
    def cliff(c,z0,seq,sd):
        g=lambda x,y:z0+.05*fbm(x,y,1.5,sd); z=z0; L=[]; R={}
        for n_,t,m in seq: z-=t; L.append(((lambda q:lambda x,y:q+.03*math.sin(x*1.7+q*3))(z),m)); R[n_]=(z+t,z)
        land(c-w,c+w,0,1.5,g,GRASS(),L,90,30); return R
    A=cliff(-2.65,1.75,[('s',.55,sst),('g',.5,gsh),('a1',.2,ash),('l',.85,lim),('a2',.2,ash),('d',1.05,dsh)],1); C=cliff(2.65,1.15,[('s',.8,sst),('a1',.17,ash),('l',.6,lim),('a2',.17,ash),('d',1.0,dsh)],6)
    am=mat('b0703a',rough=.5); tr=mat('c98a4a',rough=.5)
    def ammo(x,z,r): tube([(x+r*(1-t/70)**1.3*math.cos(t/70*17),-.05,z+r*(1-t/70)**1.3*math.sin(t/70*17)) for t in range(66)],r*.13,am)
    bl_=mat('d2a05c',rough=.35); bd=mat('6b4526',rough=.7)
    def bele(x,z,s,a): # belemnite guard: a smooth stone bullet, pointed at one end, with the cone-shaped hollow of the shell at the other
        pr_=[(0,0),(.05,.018),(.13,.044),(.26,.070),(.42,.084),(.6,.078),(.78,.082),(.8,.07),(.66,.0)]; N=28; v=[(s*(l-.4),s*r*math.cos(i/N*6.2832),s*r*math.sin(i/N*6.2832)) for l,r in pr_ for i in range(N)]
        f=[(k*N+i,k*N+(i+1)%N,(k+1)*N+(i+1)%N,(k+1)*N+i) for k in range(len(pr_)-1) for i in range(N)]; o=mesh(v,f,[bl_,bd],True); [setattr(q,'material_index',1) for q in o.data.polygons[7*N:]]; o.location=(x,-.05,z); o.rotation_euler=(0,-a,0); o.rotation_euler.rotate_axis('Z',-.35)
    for c,Q in((-2.65,A),(2.65,C)):
        a,b=Q['l']; zc=(a+b)/2; h=(a-b); [ammo(c+dx,zc+dz,h*.27) for dx,dz in((-1.35,.05),(-.45,-.04),(.5,.05),(1.35,-.03))]; a,b=Q['d']; zc=(a+b)/2; [bele(c+dx,zc+dz,s_,a_) for dx,dz,s_,a_ in((-1.38,.14,.8,.5),(-.85,-.2,.66,2.75),(-.15,.1,.84,-.3),(.5,-.2,.7,.25),(1.2,.06,.82,2.3))]
    for k,col in(('a1','ffcf3a'),('l','ff8a3a'),('d','4fb6ff')): (a,b),(a2,b2)=A[k],C[k]; mesh([(-2.65+w,-.03,a-.02),(-2.65+w,-.03,b+.02),(2.65-w,-.03,b2+.02),(2.65-w,-.03,a2-.02)],[(0,1,2,3)],mat(col,emit=.5,alpha=.7))
    mid=lambda q:(q[0]+q[1])/2; P.update(a1=(-2.65-w,0,mid(A['a1'])),a2=(-2.65-w,0,mid(A['a2'])),am=(0,0,(mid(A['l'])+mid(C['l']))/2),old=(0,0,(mid(A['d'])+mid(C['d']))/2),miss=(2.65+w,0,C['a1'][0]),grey=(-2.65,0,mid(A['g']))); cam((0,-14,2.4),(0,0,.0),10.0)
if K=='icesheet':
    day(.74,2.6); ic=mat('7fc0ea',rough=.3); cr=SOIL('b98a58'); sag=lambda x:-.55*math.exp(-((x+2.9)/1.15)**4); base=lambda x:.0+sag(x)+(.02)*1-(.28*smooth(-.9,1.2,x)+.95*smooth(1.0,2.4,x)+.75*smooth(1.8,3.4,x)); it=lambda x:base(x)+max(0,1-((x+2.9)/1.55)**4)**.5*(1.75-0*sag(x)) if abs(x+2.9)<1.55 else -9
    g=lambda x,y:max(base(x)+.03*fbm(x,y,2,2),it(x)+.02*fbm(x,y,3,5) if it(x)>-5 else -9); top=hmat([(-4.5,'fbfdff'),(-1.42,'fbfdff'),(-1.33,'a9a06a'),(.4,'b9b065'),(1.0,'c9b070'),(1.6,'d9c08a'),(2.3,'a89878'),(4.5,'8f8a86')],0,-4.5,4.5,.05); hot=mat('ef8a3a',tex='aerial_rocks_02-d.jpg',scale=.6,emit=.4)
    land(-4.45,4.45,0,1.8,g,top,[(lambda x,y:base(x),ic),(lambda x,y:base(x)*1.0-.75 if x<1 else min(base(x)-.35,base(1)-.75+.25*smooth(1,3,x)),cr),(lambda x,y:-2.75,hot)],220,50)
    wf=mat('1670aa',alpha=.8,rough=.3); wt=mat('2f8fc8',alpha=.95,rough=.1); hi=-.02; lo=-1.12; X=[.0+4.45*i/120 for i in range(121)]; X=[x for x in X if base(x)<hi]; n=len(X)-1
    lt=mat('8fd4f2',alpha=.38,rough=.2); mesh([(x,y,hi) for y in(0,1.8) for x in X],[(i,i+1,n+1+i+1,n+1+i) for i in range(n)],lt); v=[]; [v.extend([(x,-.01,hi),(x,-.01,max(lo,base(x)))]) for x in X]; mesh(v,[(2*i,2*i+1,2*i+3,2*i+2) for i in range(n)],lt); X=[x for x in X if base(x)<lo]; n=len(X)-1; mesh([(x,y,lo) for y in(0,1.8) for x in X],[(i,i+1,n+1+i+1,n+1+i) for i in range(n)],wt); v=[]; [v.extend([(x,-.012,lo),(x,-.012,base(x))]) for x in X]; mesh(v,[(2*i,2*i+1,2*i+3,2*i+2) for i in range(n)],wf)
    rd=mat('d8342a',emit=.2); xx=3.9; arrow((xx,-.15,(hi+lo)/2),(xx,-.15,hi),.035,rd); arrow((xx,-.15,(hi+lo)/2),(xx,-.15,lo),.035,rd); ye=mat('ffd34d',emit=.4); [curve_arrow([(-2.9+s*.35,-.2,-1.75),(-2.9+s*.9,-.2,-1.72),(-2.9+s*1.5,-.2,-1.45)],.05,ye) for s in(-1,1)]; arrow((-2.9,-.2,.55),(-2.9,-.2,-.35),.07,mat('ffffff',emit=.3))
    cloud((1.9,.6,1.95),(.8,.4,.3),'c3cfdf',24,4); bl=mat('1f7fd0',emit=.1); dash([(3.2,-.1,.2),(3.3,-.1,.9),(2.75,-.1,1.75)],.025,bl); dash([(1.0,-.1,2.05),(-.2,-.1,2.3),(-1.3,-.1,2.1)],.025,bl); cone((-1.3,-.1,2.1),(-1.62,-.1,1.92),.09,0,bl); sf=mat('8fbbe8'); [ball(.03,(rng.uniform(-3.4,-1.7),-.1,rng.uniform(1.75,2.35)),sf) for _ in range(26)]
    def mam(x,y,s): z=base(x)+.02; b=mat('6b4630',rough=.95); blob([((x,y,z+.3*s),(.24*s,.13*s,.17*s)),((x+.16*s,y,z+.42*s),(.11*s,.1*s,.13*s))]+[((x+dx*s,y+dy*s,z+.1*s),(.05*s,.05*s,.13*s)) for dx in(-.15,.13) for dy in(-.07,.07)],b,.02,4); taper([(x+.27*s,y,z+.42*s),(x+.33*s,y,z+.22*s),(x+.3*s,y,z+.06*s)],.045*s,.018*s,b); [taper([(x+.25*s,y+e*s,z+.3*s),(x+.36*s,y+e*s,z+.2*s),(x+.45*s,y+e*s,z+.3*s)],.016*s,.008*s,mat('fbf4e0')) for e in(-.06,.06)]
    mam(-.55,.5,1.0); mam(.1,1.0,.8); x=.75; z=base(x)+.03; taper([(x,.35,z+.06),(x,.35,z+.22)],.035,.03,mat('a8502f')); ball(.04,(x,.35,z+.29),mat('d9a77c'))
    P.update(ice=(-2.9,0,1.1),sag=(-2.9,0,-.75),now=(2.6,0,hi),low=(2.9,0,lo-.25),d=(3.9,0,(hi+lo)/2),plain=(.75,0,-.35)); cam((0,-14,3.0),(0,0,-.15),9.3)
if K=='brains':
    day(.85,2.3); k=2.2; X=(3.15,.98,-1.2,-3.4); H=(1.10,1.06,1.64,1.70); R=(.0475,.0457,.0710,.0686); cs=['c9783a','b5953a','5f8f5a','4f78b5']; wd=mat('d6ab78',rough=.7); fl=mat('efe6d2',rough=.9); box((0,.3,-.06),(9,2.9,.12),fl); ln=mat('c9c2b0')
    for i in range(5): z=.5*k*i; tube([(-4.45,1.3,z),(4.45,1.3,z)],.012,ln) if i else None; P[f'z{i}']=(-4.45,1.3,z)
    def man(x,h,c,br):
        s=h*k; m=mat(c,rough=.8); blob([((x,.7,s*.935),(s*.055,s*.05,s*.065)),((x,.7,s*.72),(s*.1,s*.055,s*.13)),((x,.7,s*.56),(s*.085,s*.05,s*.08)),((x,.7,s*.85),(s*.03,s*.03,s*.05))],m,.02,5); [taper([(x+e*s*.1,.7,s*.8),(x+e*s*.15,.7,s*.62),(x+e*s*.16,.7,s*br)],s*.032,s*.018,m) for e in(-1,1)]; [taper([(x+e*s*.045,.7,s*.54),(x+e*s*.05,.7,s*.28),(x+e*s*.055,.7,.02)],s*.045,s*.025,m) for e in(-1,1)]
    bm=mat('f08aa0',rough=.45)
    for i,x in enumerate(X):
        man(x-.28,H[i],cs[i],(.36,.34,.44,.44)[i]); tube([(x+.8,.7,0),(x+.8,.7,H[i]*k)],.045,wd,1); ball(.06,(x+.8,.7,H[i]*k),wd); ball(R[i]*k,(x+.8,.2,.55+R[i]*k),bm); cone((x+.8,.2,0),(x+.8,.2,.55),.05,.05,fl); cone((x-.05,-.75,0),(x-.05,-.75,.14),.68,.68,mat('ffffff',rough=.8)); ball(R[i]*k*4,(x-.05,-.75,.14+R[i]*k*4),bm); P[f'm{i}']=(x,-1.15,0); P[f'top{i}']=(x+.8,.7,H[i]*k); P[f'c{i}']=(x,-.75,.14+R[i]*k*4)
    cam((0,-14,3.6),(0,0,1.55),9.6)
done()
