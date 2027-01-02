import os; LIB=os.path.join(os.path.dirname(os.path.abspath(__file__)),'lib.py'); exec(open(LIB).read())
src=open(B/'time.py').read(); exec(src[src.index('rng=random'):src.index("if K=='unconf'")])
if K=='waves':
    day(.7,2.6,(-5,-9,8)); R=3.0; rc=R*3480/6371; ri=R*1220/6371; 
    def half(r,m,y=0): n=90; mesh([(0,y,0)]+[(r*math.sin(a/n*6.2832),y,r*math.cos(a/n*6.2832)) for a in range(n)],[(0,i+1,(i+1)%n+1) for i in range(n)],m)
    import bmesh; bpy.ops.mesh.primitive_uv_sphere_add(radius=R,segments=96,ring_count=48); o=bpy.context.object; bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(0,0,0),plane_no=(0,-1,0),clear_outer=True); bm.to_mesh(o.data); o.data.materials.append(mat('3b86c4')); tube([(R*math.sin(a/120*6.2832),0,R*math.cos(a/120*6.2832)) for a in range(120)],.035,mat('4f7a3a'),1)
    half(R,ROCK('b5553a',.5),-.01); half(rc,mat('ff9a2e',tex='aerial_rocks_02-d.jpg',scale=.25,emit=.75),-.03); half(ri,mat('ffe9a0',emit=.3),-.05)
    pt=lambda a,r=R,y=-.1:V((r*math.sin(math.radians(a)),y,r*math.cos(math.radians(a)))); bl,rd=mat('1f6fe0',emit=.35),mat('d8142a',emit=.3)
    def ray(a0,a1,dep,m,n=30): tube([pt(a0+(a1-a0)*i/n,R-dep*math.sin(math.pi*i/n)**.8) for i in range(n+1)],.028,m); e=pt(a1); q=pt(a1-(a1-a0)*.06,R-dep*math.sin(math.pi*.06)**.8); cone(q,e+(e-q)*.3,.09,0,m)
    for s in(-1,1):
        for a,d in((40,.34),(70,.78),(100,1.28)): ray(0,s*a,d,bl) if s<0 else None
        for a,i1,i2,i3 in((148,28,122,0),(165,16,150,0)):
            p=[pt(0),pt(s*i1,rc),pt(s*i2,rc),pt(s*a)]
            tube([p[0],p[1]],.028,bl); tube([p[1],p[2]],.028,bl); tube([p[2],p[3]],.028,bl); cone(p[3]+(p[2]-p[3]).normalized()*.25,p[3],.09,0,bl)
    tube([pt(0),pt(180)],.028,bl); cone(pt(180)+V((0,0,.25)),pt(180),.09,0,bl); [ray(0,a,d,rd) for a,d in((55,.55),(92,1.0))]; q=pt(40,rc+.0); tube([pt(0),q],.028,rd); ball(.12,q,rd)
    [tube([pt(s*a,R+.09,-.05) for a in range(104,141,2)],.085,mat('33363f')) for s in(-1,1)]; ye=mat('ffd21f',emit=.6); [cone(pt(0,R+.02),pt(0,R+.02)+V((.34*math.sin(a),0,.34*math.cos(a))),.07,0,ye) for a in[i*math.pi/4 for i in range(8)]]
    for a in(-70,-40,55,92,148,-148): v=pt(a,R+.2); box(v,(.24,.16,.24),mat('5f6b80'),(0,math.radians(a),0),.03)
    P.update(foc=pt(0,R+.3),pc=pt(0,1.0),scut=q,man=pt(-62,2.55),oc=pt(97,1.15),ic=(0,-.1,0),sh=pt(122,R+.15),sh2=pt(-122,R+.15)); cam((0,-14,0),(0,0,.05),8.6)
if K=='zagros':
    day(.75,2.5); oc=ROCK('3f4655'); ara=SOIL('c9985c'); irn=STRATA('b06a45'); man=mat('ef8a3a',tex='aerial_rocks_02-d.jpg',scale=.5,emit=.45); sed=[MUD('e9d9a8'),SOIL('d9a45a'),ROCK('9aa08f')]; salt=mat('ffffff',emit=.15); D=1.0; rd=mat('d8342a')
    def strip(f1,f0,x0,x1,m,y=-.02,n=120): v=[]; [v.extend([(x0+(x1-x0)*i/n,y,f1(x0+(x1-x0)*i/n)),(x0+(x1-x0)*i/n,y,min(f0(x0+(x1-x0)*i/n),f1(x0+(x1-x0)*i/n)))]) for i in range(n+1)]; mesh(v,[(2*i,2*i+1,2*i+3,2*i+2) for i in range(n)],m)
    for k,z in enumerate((2.75,.15,-2.85)):
        aE=[-1.5,.35,.95][k]; iW=[1.6,.75,1.0][k]; fold=[0,.06,.2][k]
        fo=lambda x:(fold*math.sin((x+3.4)*(9.2 if k==2 else 5.5))*smooth(aE-3.6,aE-1.6,x)*smooth(aE+.15,aE-.25,x) if k else 0)+([0,.05,.42][k])*smooth(aE-2.6,aE,x)
        sea=lambda x:-.95
        def top(x):
            if x<aE: a=.02+fo(x)-([.3,.3,.0][k])*smooth(aE-.7,aE,x)*(1 if k<2 else 0)-(.25*smooth(-3.5,-4.1,x) if k==2 else 0)
            elif x>iW: a=[.32,.45,.5][k]+[.0,.1,.25][k]*math.exp(-((x-iW-.3)/.5)**2)
            else: t=(x-aE)/(iW-aE); a=-.95 if k==0 else (-.45 if k==1 else .75)
            return a
        def tp(x):
            if k==0: return top(aE-1e-3)*(1-smooth(aE-.05,aE+.55,x))+(-.95)*smooth(aE-.05,aE+.55,x)*(1-smooth(iW-.15,iW,x))+top(iW+1e-3)*smooth(iW-.15,iW+.05,x) if aE-.05<x<iW+.05 else top(x)
            w_=.12; return sum(top(x+w_*d) for d in(-1,-.5,0,.5,1))/5
        g=lambda x,y:z+tp(x)+.035*fbm(x,y,3,k)*(1 if tp(x)>0 else .3)+(.1*fbm(x,y,2.5,9)*smooth(.3,.7,tp(x)))
        tm=hmat([(z-1,'8a7f78'),(z-.06,'d9c08a'),(z+.06,'dcc07a'),(z+.3,'b9a860'),(z+.6,'9a8468'),(z+.95,'fbfdff')],2,z-1,z+.95,.05)
        land(-4.45,4.45,0,D,g,tm,[(lambda x,y:z-1.2,ara),(lambda x,y:z-1.45,man)],220,30)
        mid=(aE+iW)/2
        # iran block face, ocean plate
        sl=lambda x:z-.95-1.0*smooth(iW-.25,iW+1.5,x)*1.25 if k==0 else z-.95-1.3*smooth(iW-.3,iW+1.4,x)
        strip(lambda x:z+tp(x),lambda x:z-1.2,iW if k==0 else mid,4.45,irn)
        if k==0:
            strip(lambda x:max(sl(x),z-1.45),lambda x:max(sl(x)-.3,z-1.45),aE+.02,iW+1.5,oc,-.035); waterbox(aE-.9,iW,0,D,z,lambda x:z+tp(x))
            for x in(iW+1.0,iW+1.7): cone((x,.45,z+.25),(x,.45,z+.78),.33,.07,ROCK('6b4a3f')); cloud((x+.05,.45,z+.95),(.14,.1,.1),'a5a8b0',9,2,False)
        if k==1: waterbox(aE-.45,iW,0,D,z-.0,lambda x:z+tp(x)); tube([(iW+.35,-.05,z-1.0),(iW+.8,-.05,z-1.3),(iW+1.1,-.05,z-1.65)],.14,oc)
        if k: slab([(mid-.16,z+tp(mid-.16)-.35),(mid-.12,z+tp(mid)+.02),(mid+.1,z+tp(mid)+.06),(mid+.14,z+tp(mid+.14)-.4),(mid+.05,z-.75)],-.05,.3,mat('2f6b46',rough=.5)); P[f'oph{k}']=(mid,0,z+tp(mid)-.2)
        t_=[.15,.15,.15]; off=0
        for j in range(3): strip((lambda o:lambda x:z+tp(x)-o-.01)(off),(lambda o:lambda x:z+tp(x)-o-.01)(off+.15),-4.45,aE-(.02 if k else 0),sed[j]); off+=.15
        strip(lambda x:z+tp(x)-.46,lambda x:z+tp(x)-.53,-4.45,aE-(.05 if k else 0),salt,-.025)
        if k==2: waterbox(-4.45,-3.5,0,D,z-.0,lambda x:z+tp(x)); P['salt']=(-.6,0,z+tp(-.6)-.5); P['gulf']=(-4.1,0,z)
        arrow((-4.1,-.3,z-1.12),(-2.9,-.3,z-1.12),.07,rd); P[f'ar{k}']=(-1.9 if k else -2.35,0,z-1.12); P[f'ir{k}']=(3.3,0,z-.6); P[f't{k}']=(0,0,z-1.45); P[f'u{k}']=(-2.7,0,z+[.55,.62,.72][k])
        if k==0: P['sea']=((aE+iW)/2,0,z-.4)
    cam((0,-14,2.6),(0,0,-.2),9.3)
if K=='hawaii':
    day(.74,2.6); pl=ROCK('5a5f6d'); ma=mat('f08a3e',tex='aerial_rocks_02-d.jpg',scale=.5,emit=.45); k=.0108; xH=2.55; isl=[(xH+.72,-.28,.3,'s'),(xH,.62,.62,'h'),(xH-180*k,.42,.42,'m'),(xH-330*k,.3,.36,'o'),(xH-500*k,.22,.34,'k')]; bedz=-1.15
    def h(x,y):
        v=bedz+.03*fbm(x,y,2)
        for cx,top,w_,t in isl:
            r=math.hypot(x-cx,(y-.55)*1.0); ero=(.16*abs(fbm(x,y,4.5,cx)) if t in'ok' else 0)*(1 if r<w_*1.3 else 0); v=max(v,bedz+(top-bedz)*math.exp(-(r/w_/1.25)**2)-ero)
            if t=='h': v=max(v,bedz+(.52-bedz)*math.exp(-(math.hypot(x-cx-.38,y-.35)/.5)**2))
        r=math.hypot(x+4.0,y-.6); v=max(v,min(bedz+1.0*math.exp(-(r/.5)**4)*.75,-.52)); return v
    land(-4.45,4.45,0,1.7,h,hmat([(-1.2,'5f6470'),(-.1,'7d7a78'),(.02,'e8d09a'),(.08,'6faa48'),(.35,'5f8f45'),(.55,'5a4f4a')],2,-1.2,.62,.06),[(lambda x,y:-1.95+.12*math.exp(-((x-xH-.2)/.7)**2),pl),(lambda x,y:-3.6,ma)],300,90); waterbox(-4.45,4.45,0,1.7,0,lambda x:h(x,0),200)
    lv=mat('ff3b12',emit=1.3); blob([((xH+.15,-.02,-2.2),(1.15,.18,.22))],lv,.04); taper([(xH+.3,-.02,-3.6),(xH+.2,-.02,-2.9),(xH+.15,-.02,-2.2)],.28,.36,lv); [tube([(xH+.15,-.05,-2.1),(xH+.1+d*.5,-.05,-1.5),(xH+d,-.05,h(xH+d,0)+.02)],.03,lv) for d in(0,.4,.72)]; taper([(xH+.3,.25,.5),(xH+.42,.1,.3),(xH+.5,.02,.03)],.03,.05,lv); cloud((xH+.45,.5,.85),(.2,.15,.13),'b5b8c0',12,3,False)
    w_=mat('ffffff',emit=.45); curve_arrow([(.9,-.2,-1.6),(-.5,-.2,-1.6),(-2.0,-.2,-1.6)],.085,w_); P.update(pl=(-.6,-.2,-1.6),plume=(xH+.1,0,-2.95),sea=(xH+.82,.3,-.3),s=(xH+.72,.55,-.28),h=(xH,.55,.62),m=(isl[2][0],.55,.42),o=(isl[3][0],.55,.3),k=(isl[4][0],.55,.22),old=(-4.0,.3,-.5)); cam((0,-14,3.3),(0,0,-1.2),9.3)
if K=='gneiss':
    day(.72,2.4); s=.2; w=1.25; z=lambda km:2.9-km*s; lay=[(2,MUD('c9a87a')),(6.5,ROCK('a59f97')),(12,ROCK('4f5866')),(19.5,ROCK('a9a39a')),(24.5,ROCK('8a8580')),(28,mat('c9683a',tex='dark_rock-d.jpg',scale=.6,emit=.35))]
    land(-w,w,0,1.6,lambda x,y:z(0)+.02*fbm(x,y,3)-.16*smooth(.75,.6,math.hypot(x+.2,(y-.7)*1.5)),hmat([(z(0)-.12,'3f9ad6'),(z(0)-.08,'3f9ad6'),(z(0)-.03,'8fbf57'),(z(0)+.05,'8fbf57')],2,z(0)-.16,z(0)+.05),[((lambda q:lambda x,y:z(q)+.03*math.sin(x*3+q))(q),m) for q,m in lay],70,40)
    dk,lt,sv,gw=mat('30343d'),mat('f2ede2'),mat('cfd3d6',metal=.3,rough=.35),mat('ffb02e',emit=1.3); gar=mat('9c1f35',rough=.25)
    def deco(x0,x1,y,z0,z1,kind,n):
        for i in range(n):
            zz=z0+(z1-z0)*(i+.5)/n; X=[x0+(x1-x0)*t/24 for t in range(25)]; a={'mud':0,'slate':0,'schist':.045,'gneiss':.03,'melt':.07}[kind]; q=[(x,y,zz+a*math.sin(x*(7 if kind=='schist' else 4)+i*.5)) for x in X]; m={'mud':mat('857d73') if i==0 else G.get('mu'),'slate':G.get('dk',dk),'schist':sv if i%2 else G.get('dk',dk),'gneiss':lt if i%2 else dk,'melt':gw if i%3==1 else (lt if i%2 else dk)}[kind]
            if kind=='mud': G['mu']=m
            tube(q,(abs(z1-z0)/n)*(.42 if kind in('gneiss','melt') else .12),m)
        if kind=='schist': [ball(.045,(rng.uniform(x0+.05,x1-.05),y-.02,rng.uniform(min(z0,z1)+.06,max(z0,z1)-.06)),gar) for _ in range(int(11*(x1-x0)/1.2)+2)]
    Lv=[(0,'گ',None),(3.5,'',('mud',5)),(8,'',('slate',9)),(17,'',('schist',9)),(22,'',('gneiss',8)),(26,'',('melt',7))]; rg=[None,(2.2,6.3),(6.8,11.8),(12.4,19.2),(19.8,24.3),(24.8,27.8)]
    cols=[MUD('b98a5c'),ROCK('a59f97'),ROCK('4f5866'),ROCK('a9a39a'),ROCK('8a8580'),mat('d9733a',emit=.3)]
    for i,(km,_,dd) in enumerate(Lv):
        if dd: deco(-w+.02,w-.02,0,z(rg[i][0]),z(rg[i][1]),dd[0],dd[1]*2 if dd[0]!='mud' else 8)
        zc=z(km) if i else z(0)-.0; box((2.55,-.1,zc),(.62,.5,.62),cols[i],bevel=.04); 
        if dd: deco(2.27,2.83,-.35,zc-.26,zc+.26,*dd)
        dash([(w+.02,-.1,zc),(2.2,-.1,zc)],.012,mat('8a8f99')); P[f'c{i}']=(2.9,-.1,zc)
    ar=mat('d8342a'); [curve_arrow([(e*2.15,-.35,z(10.4)),(e*1.8,-.35,z(10.4)),(e*1.2,-.35,z(10.4))],.1,ar) for e in(-1,)]; curve_arrow([(2.3,-.35,z(12.6)),(1.9,-.35,z(12.6)),(1.2,-.35,z(12.6))],.1,ar)
    rl=mat('4a5060'); xr=-2.75; tube([(xr,0,z(0)),(xr,0,z(28))],.025,rl); [tube([(xr,0,z(q)),(xr+(.22 if q%10==0 else .1),0,z(q))],.02,rl) for q in range(0,29,2)]; P.update({f'r{q}':(xr,0,z(q)) for q in(0,10,20)}); P.update(km=(xr,0,z(25)),push=(-1.9,-.35,z(10.4))); cam((0,-14,1.6),(.75,0,.1),7.3)
if K=='carbon':
    day(.85,2.4,(-5,-9,8)); q=V((0,0,0)); import mathutils as mu; AA=mat('9db6d6',metal=.1,rough=.25); CC=mat('3d424d',rough=.45); au=mat('f2b01e',metal=.3,rough=.3,emit=.15); sA=mat('c3cfdf',rough=.4); sC=mat('7d8490',rough=.5); s=3.4
    rot=mu.Euler((math.radians(14),0,math.radians(5))).to_matrix()
    a=.357*s; at=[]; 
    for i in range(5):
        for j in range(5):
            for k in range(5):
                for bx,by,bz in((0,0,0),(0,2,2),(2,0,2),(2,2,0),(1,1,1),(1,3,3),(3,1,3),(3,3,1)):
                    p=(4*(i)+bx,4*j+by,4*k+bz)
                    if max(p)<=8: at.append(p)
    at=sorted(set(at)); at=[p for p in at if sum(1 for q_ in at if sum((u-v)**2 for u,v in zip(p,q_))==3)>1]; O_=V((-2.35,0,.15)); pos={p:O_+rot@(V([c-4 for c in p])*a/4) for p in at}; hi=(2,2,4); nb=lambda p,r:sum((u-v)**2 for u,v in zip(p,r))==3
    for p in at: ball(.1 if p!=hi else .14,pos[p],au if p==hi else AA)
    for i,p in enumerate(at):
        for r_ in at[i+1:]:
            if nb(p,r_): tube([pos[p],pos[r_]],.05 if hi in(p,r_) else .03,au if hi in(p,r_) else sA)
    b=.142*s; d=.335*s; O2=V((1.75,0,.15)); rt=mu.Euler((math.radians(16),0,math.radians(8))).to_matrix(); sheets=[]
    for L_ in range(3):
        pts=[]
        for i in range(-4,5):
            for j in range(-4,5):
                x=b*1.5*i; y=b*math.sqrt(3)*(j+(i%2)*.5)
                for e in(0,1): X=x+e*b+(b if L_==1 else 0)+(.28 if L_==2 else 0); 
                for e in(0,1):
                    X=x+e*b+(b if L_==1 else 0)-b*.5
                    if abs(X)<1.5 and abs(y)<1.35: pts.append(V((X+(.5 if L_==2 else 0),y,(L_-1)*d)))
        pts=[p for p in pts if sum(1 for r_ in pts if 0<(p-r_).length<b*1.05)>1]; WW=[O2+rt@p for p in pts]; hh=None
        if L_==2: c=min((i for i,p in enumerate(pts) if sum(1 for r_ in pts if 0<(p-r_).length<b*1.05)==3),key=lambda i:(WW[i]-V((2.5,-1.0,WW[i].z))).length); hh=c; P['gr']=tuple(WW[c])
        for i,p in enumerate(WW): ball(.1 if i!=hh else .14,p,au if i==hh else CC)
        for i in range(len(pts)):
            for j in range(i+1,len(pts)):
                if (pts[i]-pts[j]).length<b*1.05: tube([WW[i],WW[j]],.05 if hh in(i,j) else .03,au if hh in(i,j) else sC)
    rd=mat('d8342a'); m0=O2+rt@V((1.95,-.6,0)); arrow(m0,m0+V((0,0,d*.5)),.03,rd); arrow(m0,m0-V((0,0,d*.5)),.03,rd); arrow(O2+rt@V((1.2,-1.9,d+.2)),O2+rt@V((2.3,-1.9,d+.2)),.045,rd)
    # cut diamond + pencil
    import bmesh; n=8; bm=bmesh.new(); R_=[(.24,.2),(.42,.06),(.42,.02)]; rg=[[bm.verts.new((r*math.cos((i+.5*(j%2))/n*6.2832),r*math.sin((i+.5*(j%2))/n*6.2832),z_)) for i in range(n)] for j,(r,z_) in enumerate(R_)]; ap=bm.verts.new((0,0,-.38)); bm.faces.new(rg[0]); [bm.faces.new((rg[0][i],rg[1][i],rg[0][(i+1)%n])) for i in range(n)]; [bm.faces.new((rg[0][(i+1)%n],rg[1][i],rg[1][(i+1)%n])) for i in range(n)]; [bm.faces.new((rg[1][i],rg[2][i],rg[1][(i+1)%n])) for i in range(n)]; [bm.faces.new((rg[2][i],ap,rg[2][(i+1)%n])) for i in range(n)]; bmesh.ops.recalc_face_normals(bm,faces=bm.faces); me=bpy.data.meshes.new('d'); bm.to_mesh(me); o=bpy.data.objects.new('d',me); S.collection.objects.link(o); me.materials.append(mat('bfe3ff',rough=.05,metal=.35)); o.location=(-2.35,-1,-2.05); o.rotation_euler=(.35,0,.2); o.scale=(1.15,)*3
    p0=V((1.0,-1,-2.3)); u=V((1,0,.18)).normalized(); cone(p0,p0+u*.1,.0,.025,CC); cone(p0+u*.1,p0+u*.36,.025,.1,mat('e6c08a')); cone(p0+u*.36,p0+u*1.9,.1,.1,mat('f2a71e',rough=.4)); cone(p0+u*1.9,p0+u*2.05,.1,.1,mat('e98aa0')); tube([p0+V((-.55+.11*i,0,.05*(-1)**i-.02)) for i in range(6)],.02,CC)
    P.update(dia=tuple(pos[hi]),weak=tuple(m0),d=(-2.35,0,-1.6),g=(2.35,0,-1.5)); cam((0,-14,1.0),(-.1,0,-.25),8.6)
if K=='oiltrap':
    day(.75,2.5); ar=lambda x:1.5*math.exp(-(x/1.9)**2); g=lambda x,y:.75*math.exp(-(x/2.2)**2)+.12*fbm(x,y,1.1,3)+.9; zs=[('c9a46a',SOIL,.62),('9a6b45',STRATA,1.02),('e6ecee',None,1.34),('e3d9b8',MUD,2.25),('9aa0aa',ROCK,2.62),('3a2c26',ROCK,2.95),('8a8f99',ROCK,9)]
    f=lambda x,q:1.25+ar(x)*.9-q; L=[]
    for c,fn,q in zs: L.append(((lambda q:lambda x,y:max(f(x,q)-.95,-2.9) if q<9 else -2.9)(q),fn(c) if fn else mat(c,rough=.7)))
    land(-4.4,4.4,0,1.7,g,MUD('dcb87e'),L,200,40); top=lambda x:f(x,1.34)-.95; bot=lambda x:f(x,2.25)-.95
    def fill(z1,z0,m):
        X=[-4.4+8.8*i/300 for i in range(301)]; v=[]
        for x in X: a=min(top(x),z1); b_=max(bot(x),z0); b_=min(b_,a); v+= [(x,-.03,a if top(x)>z0 else min(top(x),z0)),(x,-.03,b_ if top(x)>z0 else min(top(x),z0))]
        mesh(v,[(2*i,2*i+1,2*i+3,2*i+2) for i in range(300)],m)
    tz=top(0); fill(tz,tz-.26,MUD('ffd84a')); fill(tz-.26,tz-.62,SOIL('7a4420')); fill(tz-.62,-9,MUD('58a8e0')) # salt water fills the pores of the whole layer under the oil, down to its base and out along the flanks
    dk=mat('2a1710',rough=.25); hole=mat('2f78b8',rough=.3)
    for _ in range(150):
        x=rng.uniform(-4.2,4.2); u=rng.uniform(.12,.88); z_=top(x)*(1-u)+bot(x)*u
        if abs(x)>1.7: ball(rng.uniform(.018,.045),(x,-.03,z_),hole)
    for x in(-3.0,-2.0,2.0,3.0):
        z_=f(x,2.62)-.95; curve_arrow([(x,-.12,z_-.05),(x*.97,-.12,z_+.35),(x*.9,-.12,z_+.85)],.035,dk); [ball(.045,(x+.14*(1 if i%2 else -1),-.08,z_+.1+.2*i),dk) for i in range(4)]
    st=mat('8a1f1f',metal=.3,rough=.4); gx=.0; gz=g(0,.0)+.0; yy=.05; [tube([(gx+a*.22,yy+.1*b,gz),(gx+a*.05,yy+.03*b,gz+1.25)],.022,st) for a in(-1,1) for b in(-1,1)]; [tube([(gx-.22+.17*t/1,yy-.1+.07*t,gz+1.25*t),(gx+.22-.17*(t+.2),yy-.1+.07*t,gz+1.25*(t+.2))],.014,st) for t in(0,.2,.4,.6)]; [tube([(gx+.22-.17*t,yy-.1+.07*t,gz+1.25*t),(gx-.22+.17*(t+.2),yy-.1+.07*t,gz+1.25*(t+.2))],.014,st) for t in(0,.2,.4,.6)]; box((gx,yy,gz+1.27),(.2,.14,.06),st); tube([(gx,-.05,gz),(gx,-.05,tz-.44)],.03,mat('d9dde3',metal=.3))
    cx,cz=3.15,2.55; R_=.85; cone((cx,-.5,cz),(cx,-.46,cz),R_,R_,mat('5a3018')); tube([(cx+R_*math.cos(a/60*6.2832),-.55,cz+R_*math.sin(a/60*6.2832)) for a in range(60)],.05,mat('3a4452',metal=.3),1); tube([(cx-R_*.7,-.55,cz-R_*.7),(.35,-.2,tz-.5)],.015,mat('3a4452')); gm=MUD('e3d2a4')
    for i in range(-5,6):
        for j in range(-5,6):
            x,z_=(i+.5*(j%2))*.3+rng.uniform(-.02,.02),j*.26+rng.uniform(-.02,.02)
            if math.hypot(x,z_)<R_-.13: blob([((cx+x,-.52,cz+z_),(.125,.05,.115))],gm,.02,2)
    P.update(src=(-3.3,0,f(3.3,2.79)-.95),res=(3.35,0,(top(3.35)+bot(3.35))/2),cap=(-2.1,0,f(2.1,1.18)-.95),gas=(.45,0,tz-.17),oil=(.65,0,tz-.45),wat=(0,0,tz-.85),up=(2.0,0,f(2,2.0)-.95),lens=(cx,0,cz-R_)); cam((0,-14,2.0),(0,0,.5),9.3)
if K=='cave3':
    day(.75,2.5); w=1.4; lim=[MUD('eadfc0'),MUD('dccda6')]; wt=mat('2f8fd6',rough=.1,emit=.05); air=mat('4f4438',rough=1)
    for k,c in enumerate((3.05,0,-3.05)):
        vd=[.75,1.35,2.3][k]; g=lambda x,y:.75+.05*fbm(x,y,1.5,2)-vd*smooth(c+w-.5,c+w-.22,x)-(.32*math.exp(-(math.hypot(x-c+.85,y-.2)/.2)**2) if k==2 else 0)
        land(c-w,c+w,0,1.6,g,GRASS(),[(lambda x,y:min(.62,g(x,y)),SOIL('9a6a42'))]+[((lambda q:lambda x,y:min(.62-.45*(q+1),g(x,y)))(q),lim[q%2]) for q in range(6)],110,40)
        tz=[.1,-.53,-1.5][k]; rz=.75-vd; tube([(c+w-.12,0+.02,rz+.03),(c+w-.12,1.6,rz+.03)],.1,wt)
        cr=[(-.95,.05),(-.35,-.08),(.25,.06)]; 
        def crack(x0,d,z1,z0,r,m): tube([(c+x0+d*(1-t)+.05*math.sin(t*9+x0*5),-.03,z0+(z1-z0)*t) for t in[i/12 for i in range(13)]],r,m)
        ck=mat('6a5a48')
        for x0,d in cr: crack(x0,d,.6,[-1.7,-.55,-.45][k],[.022,.03,.03][k],ck); [curve_arrow([(c+x0+.13,-.1,.55),(c+x0+.13,-.1,.4),(c+x0+.13,-.1,.1)],.022,mat('2f6fd0'))]
        if k==0:
            # saturated zone tint + little tubes
            mesh([(c-w,-.015,tz),(c+w-.3,-.015,tz),(c+w-.3,-.015,-1.9),(c-w,-.015,-1.9)],[(0,1,2,3)],mat('3f9fe0',alpha=.38,rough=.3)); [tube([(c-1.1,-.05,z_),(c-.3,-.05,z_-.05),(c+.6,-.05,z_+.02)],.05,wt) for z_ in(-.55,-1.05)]; [crack(x0,d,tz,-1.5,.04,wt) for x0,d in cr]
        else:
            ch=[(-.75,-.75),(-.6,-.45),(-.2,-.32),(.25,-.38),(.55,-.6),(.62,-.95),(.45,-1.3),(0,-1.42),(-.45,-1.35),(-.72,-1.1)]; 
            if k==2: ch=[(-.75,-.75),(-.62,-.4),(-.2,-.25),(.3,-.3),(.62,-.55),(.7,-1.0),(.6,-1.5),(0,-1.68),(-.5,-1.62),(-.78,-1.2)]
            face([(c+x,z_) for x,z_ in ch],air,-.02); n_=len(ch); pl=[]
            for i in range(n_):
                (x1,z1),(x2,z2)=ch[i],ch[(i+1)%n_]
                if z1<=tz: pl.append((c+x1,z1))
                if (z1<=tz)!=(z2<=tz): t=(tz-z1)/(z2-z1); pl.append((c+x1+t*(x2-x1),tz))
            face(pl,wt,-.03)
            if k==1: mesh([(c-w,-.015,tz),(c+w-.3,-.015,tz),(c+w-.3,-.015,-1.9),(c-w,-.015,-1.9)],[(0,1,2,3)],mat('3f9fe0',alpha=.38,rough=.3)); [tube([(c+a,-.05,z_),(c+b_,-.05,z_+.03)],.07,wt) for a,b_,z_ in((-1.3,-.7,-1.0),(.6,1.05,-1.1))]; [rock(.11,(c+x,-.1,-1.28),lim[1]) for x in(-.25,.02,.25)]
            else:
                mesh([(c-w,-.015,tz),(c+w-.3,-.015,tz),(c+w-.3,-.015,-1.9),(c-w,-.015,-1.9)],[(0,1,2,3)],mat('3f9fe0',alpha=.38,rough=.3)); ca=mat('fbf1d6',rough=.45)
                for x,l in((-.5,.3),(-.33,.2),(-.1,.42),(.1,.25),(.34,.36),(.5,.2)): zt=-.3-.35*max(0,abs(x)-.3)*1.2; cone((c+x,-.06,zt),(c+x,-.06,zt-l),.05,.008,ca)
                for x,h_ in((-.1,.28),(.34,.22),(-.5,.2)): blob([((c+x,-.06,-1.45+h_*.5),(.075,.05,h_*.6))],ca,.015)
                taper([(c+.18,-.05,-.28),(c+.2,-.05,-.95),(c+.19,-.05,-1.55)],.06,.1,ca); [ball(.018,(c-.1,-.08,-.78-.14*i),wt) for i in range(3)]
                tube([(c+.55,-.05,tz-.02),(c+.95,-.05,tz-.03),(c+w-.2,-.05,-1.56)],.05,wt); face([(c-1.05,-.05),(c-.68,-.05),(c-.72,-.5),(c-1.1,-.5)],air,-.02); [rock(.08,(c-.9+x,-.07,-.45),lim[1]) for x in(-.1,.05,.16)]; tube([(c-.86,-.03,.3),(c-.87,-.03,-.05)],.09,air)
        tree(c-.5 if k<2 else c-.35,.9,.72,.42,'oak'); tree(c+.35,.6,.72,.38,'oak'); cloud((c-.1,.4,1.95),(.75,.35,.22),'b9c6d8',18,k+3); rain(c-.8,c+.6,.1,.8,1.15,1.8,26); P[f'n{k}']=(c,0,-2.08); P[f'wt{k}']=(c-.9,0,tz)
    c=-3.05; P.update(st=(c-.1,0,-.55),sm=(c+.34,0,-1.35),spr=(c+w-.15,0,-1.5),sink=(c-.86,.2,.5),hall=(0,0,-.95),riv=(3.05+w-.12,0,0)); cam((0,-14,3.0),(0,0,0),9.3)
done()
