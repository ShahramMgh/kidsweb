import os; LIB=os.path.join(os.path.dirname(os.path.abspath(__file__)),'lib.py'); exec(open(LIB).read())
if K=='beans':
    day(.8,2.4); g=lambda x,y:.03*fbm(x,y,2,1); land(-4.6,4.6,0,1.9,g,GRASS(),[(lambda x,y:-.12,SOIL('7d5a3a')),(lambda x,y:-1.7,SOIL('6a4428'))]); bean=mat('8f4a2c',rough=.35); cr=mat('f3e6bd',rough=.5); wt=mat('f6efe0',rough=.5); gr=mat('5fa83a',rough=.5); rng=random.Random(2); y=-.1
    X=[3.7,2.1,.45,-1.35,-3.35]; z=-.55
    ball(.01,(X[0],y,z),bean); o=blob([((X[0]-.12,y,z),(.16,.1,.13)),((X[0]+.12,y,z),(.16,.1,.13)),((X[0],y,z+.03),(.16,.1,.1))],bean)
    blob([((X[1]-.15,y,z),(.21,.14,.18)),((X[1]+.15,y,z),(.21,.14,.18)),((X[1],y,z+.04),(.2,.14,.14))],mat('a85c38',rough=.3)); taper([(X[1]-.05,y-.13,z-.1),(X[1]+.0,y-.15,z-.2),(X[1]-.02,y-.13,z-.32)],.045,.02,wt)
    bl=mat('2f8fdc',rough=.1)
    for dx,dz in((-.5,.28),(-.55,-.1),(.5,.25),(.52,-.12)): ball(.06,(X[1]+dx,y-.05,z+dz),bl)
    blob([((X[2]-.14,y,z),(.2,.14,.18)),((X[2]+.14,y,z),(.2,.14,.18))],bean); taper([(X[2],y-.1,z-.12),(X[2]+.04,y-.1,z-.45),(X[2]-.03,y-.1,z-.95)],.07,.02,wt)
    x=X[3]; taper([(x,y,z-.55),(x,y,z),(x-.05,y,.1),(x-.02,y,.55),(x+.2,y,.6),(x+.3,y,.4)],.06,.07,mat('cfe39a')); blob([((x+.33,y,.3),(.13,.11,.2))],cr); blob([((x+.22,y-.08,.3),(.1,.1,.19))],cr); roots((x,y,z-.3),.85,7,wt,.035,3)
    x=X[4]; taper([(x,y,z-.1),(x,y,.6),(x+.03,y,1.5)],.06,.05,gr); roots((x,y,z),1.05,9,wt,.04,5,.75); [blob([((x+s*.1,y,.62),(.07,.06,.13))],mat('cbb477')) for s in(-1,1)]
    for s,rz in((1,.1),(-1,math.pi-.1)): leaf((x+.03,y,1.45),1.05,.42,gr,(0,-.35,rz))
    leaf((x+.03,y,1.5),.4,.13,mat('8fce55'),(0,-1.1,.5))
    curve_arrow([(x-1.05,y,2.9),(x-.8,y,2.5),(x-.5,y,2.0)],.045,mat('ffb910',emit=.5))
    # opened seed, big
    cx,cz=1.6,2.35; shell=mat('8f4a2c',rough=.35)
    for s in(-1,1): blob([((cx+s*.78,0,cz+.12),(.62,.2,.52)),((cx+s*.72,0,cz-.35),(.55,.2,.5))],shell,.04); blob([((cx+s*.78,-.1,cz+.12),(.55,.17,.45)),((cx+s*.72,-.1,cz-.35),(.48,.17,.43))],cr,.04)
    emb=mat('a8cf5a',rough=.5); taper([(cx+.50,-.33,cz+.28),(cx+.34,-.35,cz+.08),(cx+.36,-.35,cz-.25),(cx+.52,-.33,cz-.42)],.07,.045,emb); leaf((cx+.48,-.36,cz+.26),.42,.12,mat('7fbf3f'),(1.57,-.5,.0)); leaf((cx+.48,-.36,cz+.24),.4,.11,mat('8fce55'),(1.57,.05,.0))
    for i in range(5): P[f'd{i}']=(X[i],0,-1.7)
    P.update(cot=(cx-.95,-.3,cz-.1),emb=(cx+.38,-.36,cz),shell=(cx+1.35,-.1,cz+.3),root=(X[2],y,z-.8),hook=(X[3]+.1,y,.62),leaf=(X[4]+.6,y,1.6)); cam((0,-14,3.0),(0,0,.72),9.7)
if K=='trunk':
    day(.75,2.6,(-6,-9,9)); R=[(2.0,'5d432f'),(1.78,'e58a5e'),(1.62,'58b04a'),(1.56,'f0d9a8'),(1.02,'a9583a')]; z0,z1=0,3.6; a0,a1=-math.pi*.5-.78,-math.pi*.5+.78; N=90
    bark=vivid('7a5a40','dark_rock-d.jpg','dark_rock-n.jpg',.9,.5,1.4); ang=[a1+(2*math.pi-(a1-a0))*i/N for i in range(N+1)]; rr=lambda a,z:2.0+.07*math.sin(a*17+z*1.3)+.05*math.sin(a*29-z*2)+.35*smooth(.9,0,z)**2*(1+.5*math.sin(a*5))
    nz=40; mesh([(rr(a,z0+(z1-z0)*j/nz)*math.cos(a),rr(a,z0+(z1-z0)*j/nz)*math.sin(a),z0+(z1-z0)*j/nz) for j in range(nz+1) for a in ang],[(j*(N+1)+i,j*(N+1)+i+1,(j+1)*(N+1)+i+1,(j+1)*(N+1)+i) for j in range(nz) for i in range(N)],bark,True)
    tx=lambda c:mat(c,rough=.8); mats=[tx('6b4c36'),tx('e58a5e'),tx('4fb04a'),tx('f0d9a8'),tx('b0623f')]; br=[2.06,1.80,1.66,1.58,1.0,0]
    # growth rings as thin dark bands
    dk,dh=tx('c99c5e'),tx('7c3b24')
    def sec(r0,r1,m):
        v=[];F=[]
        for a in ang: v+=[(r0*math.cos(a),r0*math.sin(a),z1),(r1*math.cos(a),r1*math.sin(a),z1)]
        mesh(v,[(2*i,2*i+1,2*i+3,2*i+2) for i in range(N)],m)
        for a in(a0,a1): c,s=math.cos(a),math.sin(a); mesh([(r0*c,r0*s,z0),(r1*c,r1*s,z0),(r1*c,r1*s,z1),(r0*c,r0*s,z1)],[(0,1,2,3)],m)
    for i in range(5): sec(br[i+1],br[i],mats[i])
    r=.1; k=0
    while r<1.5:
        w=.05; m=dh if r<1.0 else dk; v=[];F=[]; zz=z1+.003
        for a in ang: v+=[(r*math.cos(a),r*math.sin(a),zz),((r+w)*math.cos(a),(r+w)*math.sin(a),zz)]
        mesh(v,[(2*i,2*i+1,2*i+3,2*i+2) for i in range(N)],m)
        for a in(a0,a1): c,s=math.cos(a),math.sin(a); e=V((-s,c,0))*(.004 if a==a0 else -.004)*-1; e=V((0,-.005,0)); mesh([V((r*c,r*s,z0))+e,V(((r+w)*c,(r+w)*s,z0))+e,V(((r+w)*c,(r+w)*s,z1))+e,V((r*c,r*s,z1))+e],[(0,1,2,3)],m)
        r+=.125+.05*math.sin(k*2.1); k+=1
    bl=mat('1f7fd0',rough=.3); og=mat('f07a1e',rough=.3)
    for a in(a1,a0):
        d=V((math.cos(a),math.sin(a),0))
        for rad in(1.18,1.42): p=d*rad+V((0,-.1,0)); arrow(p+V((0,0,.5)),p+V((0,0,3.0)),.045,bl)
        p=d*1.73+V((0,-.1,0)); arrow(p+V((0,0,3.1)),p+V((0,0,.6)),.04,og)
    g=lambda x,y:.04*fbm(x,y,1.5,2); land(-4.2,4.2,-2.2,2.4,g,GRASS(),[(lambda x,y:-.2,SOIL('8a5f3c')),(lambda x,y:-1.5,SOIL('7a4f30'))]); rt=mat('8a6242',rough=.9)
    for s in(-1,1):
        for e,zz in((3.6,-.55),(2.9,-1.15),(1.7,-1.3)): taper([(s*.9,-2.2,-.05),(s*(.9+e)/2,-2.26,-.1+zz*.45),(s*e,-2.24,zz)],.15,.03,rt)
        for x,z in((3.7,-.7),(3.05,-1.3),(1.9,-1.42)): ball(.07,(s*x,-2.3,z),bl)
    d=V((math.cos(a1),math.sin(a1),0)); e=V((math.cos(a0),math.sin(a0),0))
    P.update(bark=(2.03,-.3,2.6),phloem=d*1.73+V((0,0,2.3)),cam=d*1.62+V((0,0,1.5)),sap=e*1.3+V((0,0,2.4)),heart=e*.5+V((0,0,1.6)),ring=(-.55,.55,3.6),root=(-3.3,-2.2,-.6)); P['phloem']=d*1.73+V((0,0,2.5)); cam((0,-14,7.5),(0,0,1.15),9.2)
if K=='pupa':
    day(.85,2.2); tw=mat('7a5636',rough=.9); taper([(-4.3,0,3.1),(-1.5,0,3.2),(1.5,0,3.12),(4.3,0,3.2)],.11,.09,tw); J=mat('8fd0a0',alpha=.45,rough=.1); og=mat('f08a2a',rough=.4); rd=mat('d8432f',rough=.5); bl=mat('3f8fe0',rough=.3); ye=mat('f7c52c',rough=.5); pu=mat('7d4bc0',rough=.4); cr=mat('f6f0cf',rough=.7); gold=mat('e8b93a',metal=.8,rough=.25); dk=mat('3a2a20')
    def prof(t): return (.98*math.sin(math.pi*min(1,t*1.02))**.62*(1-.25*t)) if t>.03 else .1
    for i,x in enumerate((2.9,0,-2.9)):
        taper([(x,0,3.15),(x,0,2.85)],.05,.06,dk); n=40; v=[];F=[]; L=3.9; N=48
        # shell, back half only
        for j in range(n+1):
            t=j/n; r=prof(1-t)*.98
            for k in range(N+1): a=math.pi*k/N; v.append((x+r*math.cos(a),r*.8*math.sin(a),2.9-L*t))
        F=[(j*(N+1)+k,j*(N+1)+k+1,(j+1)*(N+1)+k+1,(j+1)*(N+1)+k) for j in range(n) for k in range(N)]; shell=mat(['86c98f','86c98f','c9dfc6'][i],rough=.3); mesh(v,F,shell,True)
        rim=[(x+prof(1-j/n)*.98,0,2.9-L*j/n) for j in range(n+1)]+[(x-prof(1-j/n)*.98,0,2.9-L*j/n) for j in range(n,-1,-1)]; tube(rim,.05,mat('5fae70',rough=.3),1)
        blob([((x,.12,1.2),(.62,.3,1.3)),((x,.12,.2),(.75,.3,.95))],cr if i<2 else mat('e9dcc0'),.05)
        for s in(-1,1):
            tube([(x+s*.55,-.2,2.0-.1*q) for q in range(22)],.03,bl); [tube([(x+s*.55,-.2,1.8-.38*q),(x+s*.3,-.24,1.7-.38*q)],.02,bl) for q in range(6)]
        if i==0: taper([(x,-.32,2.35),(x+.03,-.34,1.2),(x-.03,-.34,.1),(x,-.3,-.55)],.3,.2,og); [blob([((x+s*.5,-.3,-.25),(.15,.1,.28))],ye) for s in(-1,1)]; P.update(gut=(x,-.5,1.4),air=(x+.55,-.2,.6),pad=(x+.5,-.3,-.3))
        if i==1: curve=[(x,-.3,2.35),(x+.05,-.33,1.6),(x-.25,-.33,1.2),(x+.2,-.34,.9),(x-.05,-.33,.5),(x,-.3,-.1)]; taper(curve,.13,.1,og); blob([((x-.02,-.32,-.25),(.33,.18,.36))],rd); [blob([((x+s*.58,-.3,.15),(.17,.1,.62))],ye) for s in(-1,1)]; [taper([(x+s*.12,-.45,-.45),(x+s*.25,-.5,.1),(x+s*.15,-.5,.6)],.035,.02,dk) for s in(-1,1)]; P.update(mus=(x,-.5,-.25))
        if i==2:
            taper([(x,-.28,2.3),(x+.04,-.3,1.5),(x-.06,-.3,.8),(x,-.3,.2)],.08,.07,og); blob([((x,-.34,-.2),(.42,.2,.5))],rd); mo=mat('f0771f',rough=.5); 
            for s in(-1,1):
                blob([((x+s*.55,-.36,.35),(.3,.07,1.15),(0,-s*.06,0))],mo,.03); [taper([(x+s*.5,-.46,-.55),(x+s*(.35+.12*q),-.47,.4),(x+s*(.42+.13*q),-.45,1.25-.2*q)],.035,.02,dk) for q in range(3)]
            [tube([(x+s*.045,-.60,-.78),(x+s*.045,-.60,1.05)],.02,dk) for s in(-1,1)]; P.update(thin=(x,-.4,1.6),wing=(x-.6,-.45,.5),prob=(x+.045,-.6,-.55)) # the two halves of the proboscis lie straight down the belly
        tube([(x+.9*math.cos(a/12*math.pi),-.02-.0*a,2.25) for a in range(13)],.0,gold); P[f'n{i}']=(x,0,-1.0)
    cam((0,-16,1.5),(0,0,1.05),9.4)
if K=='litter':
    day(.8,2.5); g=lambda x,y:.05*fbm(x,y,1.3,4)+.04; land(-4.4,4.4,-1.5,1.5,g,SOIL('8a5a34'),[(lambda x,y:-.42+.03*fbm(x,y,3,2),SOIL('6b4325')),(lambda x,y:-1.15+.06*fbm(x,y,2,7),SOIL('3c2a20')),(lambda x,y:-2.5,SOIL('b07a48'))]); rng=random.Random(4); cs=[mat(c,rough=.7) for c in('c9812f','e0a63a','a85a26','8f4a22','d8c04a','b0702c')]; fr=[mat(c,rough=.9) for c in('7a4a28','8f5a30','5f3a20')]
    for i in range(230): x,y=rng.uniform(-4.3,4.3),rng.uniform(-1.5,1.4); leaf((x,y,g(x,y)+rng.uniform(.02,.14)),rng.uniform(.3,.5),rng.uniform(.08,.14),rng.choice(cs),(rng.uniform(-.3,.3),rng.uniform(-.3,.2),rng.uniform(0,6.28)))
    for i in range(190): x,z=rng.uniform(-4.35,4.35),rng.uniform(-.40,-.02); leaf((x,-1.52,z),rng.uniform(.1,.2),.045,rng.choice(fr+cs[2:4]),(1.57+rng.uniform(-.2,.2),rng.uniform(-.8,.8),0))
    for i in range(70): rock(rng.uniform(.03,.11),(rng.uniform(-4.3,4.3),-1.48,rng.uniform(-2.4,-1.3)),ROCK('a9a39a',1.5) if i<1 else G.setdefault('st',ROCK('b5aea2',1.5)))
    bk=vivid('7a5a40','dark_rock-d.jpg','dark_rock-n.jpg',1.3,.5,1.4); rt=mat('9a6c45',rough=.9)
    for s in(-1,1):
        taper([(s*3.7,.1,-.2),(s*3.65,.1,.8),(s*3.62,.1,3.2)],.62,.42,bk)
        for e,zz in((-1.7,-1.0),(-1.3,-1.9),(-.3,-2.1),(.45,-1.5)): taper([(s*3.6,-1.5,-.1),(s*(3.6+e*.5),-1.57,zz*.45),(s*(3.6+e),-1.55,zz)],.13,.03,rt)
    wh=mat('ffffff',emit=.25)
    for z,a in((-.75,.10),(-1.0,-.12),(-1.25,.08)): tube([(-2.2+4.4*i/60,-1.6,z+a*math.sin(i*.33)+.03*math.sin(i*1.3)) for i in range(61)],.014,wh)
    for i in range(16): x=-2.0+i*.27; taper([(x,-1.6,-.95),(x+.1,-1.6,-1.25-.1*(i%3)),(x+.05+.1*(i%2),-1.6,-1.5-.15*(i%3))],.011,.006,wh)
    lg=vivid('6a7d3a','aerial_grass_rock-d.jpg','aerial_grass_rock-n.jpg',1,.6,1.3); taper([(-1.9,.3,.42),(-.4,.2,.45),(1.3,.35,.4)],.42,.36,lg); ball(.33,(1.35,.35,.4),mat('c9a26a')); sh=mat('e0a860',rough=.6)
    for x in(-1.3,-.8,.3): blob([((x,-.28,.62),(.28,.22,.06))],sh)
    sx=.95; taper([(sx,-1.1,0),(sx,-1.1,.35),(sx,-1.1,.62)],.1,.08,mat('f7f0e0')); bpy.ops.mesh.primitive_uv_sphere_add(radius=.36,location=(sx,-1.1,.6)); o=bpy.context.object; o.scale=(1,1,.65); import bmesh; bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.co.z<-.02],context='VERTS'); bm.to_mesh(o.data); o.data.materials.append(mat('d8342a',rough=.3)); bpy.ops.object.shade_smooth(); [ball(.04,(sx+.33*math.cos(a)*math.cos(e),-1.1+.33*math.sin(a)*math.cos(e),.61+.23*math.sin(e)),mat('ffffff')) for a,e in((-1.6,.3),(-1.0,.5),(-2.2,.55),(-1.5,1.0),(-.5,.2),(-2.7,.25))]; taper([(sx,-1.55,-.05),(sx,-1.6,-.4),(sx-.1,-1.6,-.9)],.02,.012,wh)
    pk=mat('e08a86',rough=.35); taper([(-2.5,-1.58,-.45),(-2.3,-1.62,-.85),(-2.65,-1.62,-1.25),(-2.35,-1.62,-1.7)],.085,.07,pk); gy=mat('6f7682',rough=.5)
    for i in range(7): blob([((-.35-.085*i,-1.62,-.17),(.06,.05,.11+.03*math.sin(i/6*3.14)))],gy,.015,2)
    taper([(1.9,-1.62,-.24),(2.2,-1.62,-.18),(2.6,-1.62,-.27),(3.0,-1.62,-.2)],.07,.06,mat('8a3f22',rough=.35)); [tube([(1.95+.1*i,-1.66,-.24),(1.95+.1*i,-1.68,-.36)],.012,mat('8a3f22')) for i in range(11)]
    og=mat('f28a1e',emit=.1); gr=mat('3fa03a',rough=.4)
    for x in(0,-1.3): curve_arrow([(x+.25,-1.75,-.3),(x+.27,-1.75,-.7),(x+.25,-1.75,-1.1)],.035,og)
    for s in(-1,1): curve_arrow([(s*1.9,-1.75,-1.75),(s*2.35,-1.75,-1.7),(s*2.75,-1.75,-1.4)],.035,gr)
    P.update(l1=(-3.0,-1.5,.1),l2=(.55,-1.5,-.2),l3=(1.4,-1.5,-.7),l4=(.6,-1.5,-2.0),bug=(-.6,-1.6,-.17),worm=(-2.5,-1.6,-1.3),hyph=(-1.0,-1.6,-1.35),mush=(sx,-1.1,.8),back=(2.4,-1.7,-1.72)); cam((0,-14,4.0),(0,0,.1),9.2)
if K=='nitro':
    day(.75,2.5); h=lambda x,y:.12*fbm(x,y,.7,6)+.1-.45*math.exp(-((x-3.5)/.35)**2)+.25*smooth(.2,1.6,y); so=SOIL('9a6a40'); land(-4.4,4.4,-1.5,1.6,h,GRASS(),[(lambda x,y:-.25+.1*math.sin(x),SOIL('7d5030')),(lambda x,y:-1.75,SOIL('b07a48'))],200,80); water(2.9,4.1,-1.5,1.6,-.05,h)
    gr=mat('4f9a35',rough=.5); pk=mat('f07a9a',rough=.3); rt=mat('f0e2c6',rough=.6)
    lf=[mat(c,rough=.55) for c in('4f9a35','5fae3f','458a30')]
    def leaflet(at,u,n_,l,w_,m): # rounded bean leaflet growing along u, facing n_
        u=V(u).normalized(); n_=(V(n_)-u*V(n_).dot(u)).normalized(); s_=n_.cross(u); v=[];F=[]; N=12
        for i in range(N+1):
            q=i/N; h_=w_*math.sin(math.pi*q**.72)**.75 if 0<q<1 else 0
            for e in(-1,-.5,0,.5,1): v.append(V(at)+u*l*q+s_*h_*e+n_*(.16*h_*abs(e)-.18*l*q*q))
        for i in range(N): F+=[(5*i+k,5*i+k+1,5*i+6+k,5*i+5+k) for k in range(4)]
        mesh(v,F,m,True)
    for x in(-3.62,-2.98,-2.34): # low bean plants: every leaf has three leaflets; nodules sit on the roots
        rng=random.Random(int(x*70)); b0=V((x,-1.35,h(x,-1.35)-.01))
        for k,(dx,dy,hz_,sz) in enumerate(((.02,.12,.60,.24),(-.17,.05,.47,.22),(.18,.06,.45,.22),(-.10,-.08,.27,.19),(.13,-.09,.25,.19))):
            e=b0+V((dx,dy,hz_)); taper([b0,b0+V((dx*.3,dy*.5,hz_*.6)),e],.022,.011,gr); up=V((dx*1.5,-.35,.75)).normalized(); nn=V((dx*.8,-.9,.55)).normalized(); sd=nn.cross(up).normalized()
            for d_,g_ in((up,1),(sd*.95+up*.05,.9),(-sd*.95+up*.05,.9)): leaflet(e+d_*.012,d_,nn,sz*g_,sz*.36,lf[k%3])
        for i in range(6):
            a=(i/5-.5)*2; dp=.98*(1-.42*abs(a)); s0=V((x,-1.55,.05)); s2=s0+V((a*.27+rng.uniform(-.02,.02),0,-dp)); s1=s0.lerp(s2,.5)+V((a*.12,0,.1)); taper([s0,s1,s2],.032,.008,rt)
            for q in((.42,.62) if i%2 else (.5,.74)): q+=rng.uniform(-.05,.05); p_=s0*(1-q)**2+s1*2*q*(1-q)+s2*q*q; ball(rng.uniform(.04,.058),p_+V((rng.choice((-.035,.035)),-.03,0)),pk)
    wh=mat('f6f2ea',rough=.6); bn=mat('6b4630',rough=.7); cx=.1; cy=-.8; cz=h(cx,cy)
    blob([((cx,cy,cz+.78),(.55,.27,.3)),((cx+.32,cy,cz+.83),(.3,.26,.28)),((cx-.5,cy,cz+.72),(.22,.16,.2)),((cx-.75,cy-.02,cz+.5),(.22,.13,.15),(0,-.6,0))]+[((cx+dx,cy+dy,cz+.3),(.07,.07,.34)) for dx in(-.35,.42) for dy in(-.15,.15)],wh,.03,4); [blob([((cx+dx,cy-.24+abs(dx)*.1,cz+.85),(.14,.05,.12))],bn) for dx in(.05,.38)]; ball(.06,(cx-.95,cy-.02,cz+.42),mat('e9a5a0')); taper([(cx+.6,cy,cz+.95),(cx+.72,cy,cz+.7),(cx+.7,cy,cz+.4)],.03,.03,bn)
    blob([((1.15,-1.0,h(1.15,-1)+.05),(.25,.2,.09)),((1.13,-1.0,h(1.15,-1)+.14),(.16,.13,.08))],mat('5a3d22',rough=.8))
    fx,fy=1.9,1.1; fz=h(fx,fy); box((fx,fy,fz+.35),(1.2,.6,.7),mat('b8bfca')); box((fx-.3,fy,fz+.8),(.5,.5,.3),mat('98a2b0')); cone((fx+.4,fy,fz),(fx+.4,fy,fz+1.5),.12,.09,mat('d06a4a')); cloud((fx+.5,fy,fz+1.75),(.35,.25,.2),'e6e8ee',14,3)
    cloud((-3.1,.6,2.75),(.9,.5,.4),'8f9ab0',28,5); tube([(-3.0,.1,2.75),(-3.15,.0,2.4),(-2.85,-.05,2.3),(-3.1,-.1,1.75)],.045,mat('ffc21a',emit=1.1)); rng=random.Random(9); bc=[mat('e9b53a',rough=.3),mat('8a5cd0',rough=.3)]
    for i in range(40): x=rng.uniform(-1.6,2.4); ball(.045,(x,-1.56,rng.uniform(-.75,-.25)),bc[0 if x<.9 else 1])
    y=-1.85; c=lambda k:mat(k,rough=.35); curve_arrow([(-4.1,y,1.9),(-4.15,y,.9),(-3.95,y,-.2),(-3.6,y,-.55)],.055,c('2f86e0')); curve_arrow([(-1.3,y,-.6),(-1.75,y,-.75),(-2.25,y,-.55)],.05,c('3fa03a')); curve_arrow([(-1.95,y,.62),(-1.5,y,1.0),(-1.0,y,.88)],.05,c('f28a1e')); curve_arrow([(1.15,y,.1),(1.05,y,-.25),(.5,y,-.6)],.05,c('7a4a28')); curve_arrow([(1.9,y,-.55),(2.15,y,.4),(1.35,y,1.6),(.75,y,2.7)],.055,c('8a5cd0')); curve_arrow([(2.35,y+1.5,.6),(2.6,y+.6,.35),(2.65,y+.2,.05)],.04,c('8b95a5')); curve_arrow([(2.6,y,-.35),(2.95,y,-.3),(3.3,y,-.12)],.035,c('d8342a'))
    P.update(air=(-1.6,0,3.0),nod=(-3.0,-1.6,-.6),plant=(-2.5,-1.35,1.0),cow=(cx,cy,cz+1.1),dung=(1.15,-1,.2),bac=(1.9,-1.6,-.6),bolt=(-3.0,0,2.3),fac=(fx,fy-.3,fz+.9),riv=(3.5,-1.5,-.1)); cam((0,-14,5.0),(0,0,.72),9.3)
if K=='dens':
    day(.75,2.4); h=lambda x,y:.55*smooth(-1.2,-2.6,x)+.05*fbm(x,y,1,3); sn=mat('fbfdff',rough=.8); fro=SOIL('8d7a66'); deep=ROCK('8fa3bd'); z0=-.6; fx,fz=3.3,-.42; bump=lambda x,y:.37*math.exp(-((x-fx)/.78)**4-(y/.5)**2)
    land(-4.6,4.6,0,1.8,lambda x,y:h(x,y)+bump(x,y)*.35,sn,[(lambda x,y:h(x,y)-.42+bump(x,y),sn),(lambda x,y:h(x,y)-.52,SOIL('9a5f2c')),(lambda x,y:-1.5-.35*h(x,y),fro),(lambda x,y:-2.6,deep)],200,60)
    dk=mat('3a2c22',rough=1); straw=mat('d8b45a',rough=.8); rng=random.Random(5)
    def hollow(cx,cz,a,b): # dark oval room on the cut face
        mesh([(cx,-.012,cz)]+[(cx+a*math.cos(i/40*6.2832)*(1+.03*math.sin(i*1.7)),-.012,cz+b*math.sin(i/40*6.2832)) for i in range(40)],[(0,i+1,(i+1)%40+1) for i in range(40)],dk)
    for x,y,s in((1.55,.5,1.5),(4.1,.5,1.2)):
        cone((x,y,-.2),(x,y,.35),.07,.06,mat('6b4a2f'))
        for i in range(4): cone((x,y,h(x,y)+s*(.1+i*.2)),(x,y,h(x,y)+s*(.5+i*.19)),s*(.3-i*.06),0,mat('3f6f52',rough=.9)); cone((x,y,h(x,y)+s*(.24+i*.2)),(x,y,h(x,y)+s*(.53+i*.19)),s*(.19-i*.035),0,sn)
    for x in(.3,-.4,2.6): [taper([(x,.5,h(x,.5)),(x+a*.3,.5,h(x,.5)+.4),(x+a*.55,.5,h(x,.5)+.8)],.02,.007,mat('6b4a35')) for a in(-1,-.3,.4,1)]
    # the wood frog sits on the soil (z=zs), under leaf litter, under snow
    zs=h(fx,0)-.52; face([(fx+.60*math.cos(a/20*math.pi),zs+.335*math.sin(a/20*math.pi)) for a in range(21)],dk,-.012)
    fr=mat('b87d45',rough=.5); fd=mat('96602e',rough=.5)
    Q=lambda dx,y,dz:(fx+1.5*dx,y,zs+1.5*dz); q3=lambda a,b,c:(1.5*a,b,1.5*c)
    blob([(Q(.04,-.14,.10),q3(.19,.13,.08),(0,-.10,0)),(Q(.15,-.14,.07),q3(.11,.12,.065)),(Q(-.16,-.15,.125),q3(.12,.11,.062),(0,.12,0)),(Q(-.16,-.20,.18),q3(.042,.05,.042))],fr,.012,4)
    blob([(Q(.13,-.27,.075),q3(.13,.05,.05),(0,-.5,0)),(Q(.07,-.29,.022),q3(.13,.04,.022))],fd,.012,3); taper([Q(-.07,-.24,.1),Q(-.11,-.30,.05),Q(-.09,-.31,.015),Q(-.17,-.32,.012)],.04,.022,fd)
    ball(.036,Q(-.163,-.245,.185),mat('1a1410',rough=.15)); tube([Q(-.275,-.215,.108),Q(-.22,-.252,.10),Q(-.15,-.262,.10)],.007,mat('4a2f18')); ic=mat('bfe6fb',rough=.08,alpha=.85)
    for dx,dz,a in((-.46,.05,2.8),(-.36,.22,2.2),(-.02,.30,1.6),(.22,.265,1.1),(.44,.12,.35)): cone((fx+dx,-.13,zs+dz),(fx+dx+.10*math.cos(a),-.16,zs+dz+.10*math.sin(a)),.028,0,ic)
    lc=[mat(c,rough=.75) for c in('8f5a2a','a86a2e','7a4522','b9772f','6b3d1f')]; rl=random.Random(12)
    for i in range(30): # dead leaves lie over the frog like a roof
        a=math.pi*(i+.5)/30+rl.uniform(-.04,.04); R_=rl.uniform(1.02,1.16); L_=rl.uniform(.2,.3); ta=math.atan2(.335*math.cos(a),-.6*math.sin(a)); cx_,cz_=fx+.60*R_*math.cos(a),zs+.02+.335*R_*math.sin(a); leaf((cx_-L_/2*math.cos(ta),-.045-.003*(i%7),cz_-L_/2*math.sin(ta)),L_,rl.uniform(.045,.065),lc[i%5],(1.57+rl.uniform(-.2,.2),-ta+rl.uniform(-.2,.2),0),.0)
    for i in range(90):
        x_=rl.uniform(-1.0,4.4)
        if abs(x_-fx)>.72: leaf((x_-.08,-.03,h(x_,0)-.47+rl.uniform(-.03,.03)),rl.uniform(.12,.2),rl.uniform(.022,.036),lc[i%5],(1.57,rl.uniform(-.2,.2),0))
    sx,sz=.55,-1.06; hollow(sx,sz,.6,.4); mesh([(x,-.0125,z) for x,z in((1.5,-.43),(1.69,-.43),(1.55,-.72),(1.08,-1.08),(1.0,-.92),(1.38,-.66))],[(0,1,2,5),(5,2,3,4)],dk); [tube([(sx+rng.uniform(-.5,.3),-.05,sz-.3+rng.uniform(-.06,.06)),(sx+rng.uniform(-.1,.5),-.08,sz-.28+rng.uniform(-.08,.06))],.012,straw) for _ in range(60)]; sq=mat('c98f4e',rough=.8); blob([((sx,-.15,sz-.05),(.3,.18,.24)),((sx-.22,-.22,sz-.08),(.14,.12,.12))],sq,.02); taper([(sx+.28,-.2,sz-.1),(sx+.1,-.35,sz-.25),(sx-.2,-.36,sz-.22)],.06,.04,mat('a06a35',rough=.9)); [ball(.035,(sx-.2+dx,-.33,sz+.03),sq) for dx in(-.06,.06)]; tube([(sx-.33,-.325,sz-.08),(sx-.27,-.335,sz-.1)],.01,mat('1a1410'))
    bx,bz=-2.75,-.95; hollow(bx,bz,1.15,.66); [tube([(bx+rng.uniform(-.95,.8),-.05,bz-.45+rng.uniform(-.08,.05)),(bx+rng.uniform(-.8,.95),-.1,bz-.42+rng.uniform(-.1,.06))],.014,straw) for _ in range(90)]; bb=mat('2f2826',rough=.7); mz=mat('9a7350',rough=.7); blob([((bx+.12,-.22,bz-.05),(.62,.28,.4)),((bx-.45,-.3,bz-.1),(.28,.22,.24)),((bx+.5,-.28,bz-.25),(.3,.2,.18))],bb,.03); blob([((bx-.66,-.4,bz-.2),(.14,.11,.1))],mz,.02); [ball(.075,(bx-.45+dx,-.32,bz+.14),bb) for dx in(-.17,.14)]; ball(.035,(bx-.78,-.47,bz-.19),mat('0d0a09')); blob([((bx+.05,-.5,bz-.33),(.2,.12,.12)),((bx-.13,-.54,bz-.3),(.1,.09,.09))],bb,.02)
    gl=mat('e8f2f8',alpha=.45,rough=.05); red=mat('e0352c',emit=.1)
    for n,(x,z,t) in dict(frog=(2.5,-.62,-4),sq=(-.35,-1.02,-2.9),bear=(-4.25,-.95,33),out=(-.9,1.35,-30)).items():
        f=(t+35)/80; cone((x,-.3,z-.5),(x,-.3,z+.5),.06,.06,gl); ball(.1,(x,-.3,z-.52),red); cone((x,-.3,z-.5),(x,-.3,z-.48+f*.96),.035,.035,red); P['t'+n]=(x,-.3,z+.5)
    P.update(frog=(fx,0,zs-.03),sq=(sx,0,sz-.40),bear=(bx,0,bz-.66),snow=(3.9,0,-.22),ice=(2.9,0,-2.1)); cam((0,-14,2.2),(0,0,-.35),9.7)
if K=='limbs':
    day(.85,2.3); rd,og,ye,gr,bl=[mat(c,rough=.45) for c in('d9503c','ef8f2c','f5c531','4fae4a','3f86d8')]; sk=lambda c:mat(c,alpha=.28,rough=.6)
    def bone(a,b,r,m): a,b=V(a),V(b); cone(a,b,r*.72,r*.62,m); ball(r,a,m); ball(r*.9,b,m)
    def wrist(x,z,w,n,r): [ball(r,(x-w/2+w*i/(n-1),0,z-r*1.5*j),gr) for j in(0,1) for i in range(n)]
    t=3.3
    # human
    x=3.3; bone((x,0,t),(x,0,t-1.45),.17,rd); bone((x-.12,0,t-1.7),(x-.14,0,t-2.95),.1,og); bone((x+.13,0,t-1.7),(x+.14,0,t-2.95),.1,ye); wrist(x,t-3.18,.36,4,.075)
    skin=[((x,.05,t-.7),(.4,.2,.95)),((x,.05,t-2.2),(.33,.18,1.0)),((x,.1,t-3.2),(.27,.12,.3))]; hz=t-3.46
    def finger(pts,r): # bones between the joints, and the skin around them
        for a,b_ in zip(pts,pts[1:]): u=(b_-a).normalized(); bone(a+u*.046,b_-u*.046,.042,bl)
        for a,b_ in zip(pts[1:],pts[2:]): n_=max(2,int((b_-a).length/.04)); skin.extend((a.lerp(b_,i/n_)+V((0,.1,0)),(r,.09,r)) for i in range(n_+1))
    palm=[]
    for bx_,mx,mz,ln,an in((-.17,-.30,-.56,.76,-.13),(-.03,-.08,-.59,.86,-.02),(.10,.14,-.56,.79,.09),(.22,.35,-.49,.62,.23)):
        q=[V((x+bx_,0,hz)),V((x+mx,0,hz+mz))]; u=V((math.sin(an),0,-math.cos(an)))
        for p_ in(.46,.30,.24): q.append(q[-1]+u*ln*p_)
        finger(q,.105); palm+=q[:2]
    th=[V((x-.24,0,hz+.0)),V((x-.56,0,hz-.34)),V((x-.77,0,hz-.64)),V((x-.91,0,hz-.90))]; finger(th,.115) # thumb: shorter, set lower, turned out, two finger bones
    for k in range(4): # palm and the ball of the thumb
        a,b_=palm[2*k:2*k+2]; skin.extend((a.lerp(b_,i/8)+V((0,.1,0)),(.135,.1,.135)) for i in range(9))
    skin.extend((th[0].lerp(th[1],i/8)+V((0,.1,0)),(.15,.1,.15)) for i in range(9)); skin.append(((x-.2,.1,hz-.25),(.2,.1,.2)))
    blob(skin,sk('d99a72'),.03,8); P['hu']=(x,0,t-1.0); P['hr']=(x+.14,0,t-2.3); P['hw']=(x+.2,0,t-3.25); P['hf']=(x+.57,0,t-4.45)
    # bat
    x=1.25; bone((x+.55,0,t),(x+.45,0,t-.95),.1,rd); bone((x+.43,0,t-1.1),(x+.3,0,t-2.5),.07,og); bone((x+.53,0,t-1.1),(x+.5,0,t-1.7),.03,ye); wrist(x+.3,t-2.62,.14,2,.06); tp=[(-1.0,-1.6),(-.75,-3.3),(-.1,-4.75),(.75,-4.4)]; b=V((x+.3,0,t-2.72)); web=[b]
    for ex,ez in tp: e=V((x+ex,0,t+ez)); u=e-b; [bone(b+u*p,b+u*q,.035,bl) for p,q in((0,.4),(.43,.72),(.75,1))]; web.append(e)
    bone(b,(x+.62,0,t-2.45),.035,bl); mm=sk('b98a6a'); pts=[V((x+.55,.03,t)),*[V((p.x,.03,p.z)) for p in web[1:]],V((x+.95,.03,t-1.9))]; mesh([V((x+.3,.03,t-2.6))]+pts,[(0,i+1,i+2) for i in range(len(pts)-1)]+[(0,len(pts),1)],mm); P['bf']=(x-.5,0,t-3.4)
    # whale
    x=-1.1; bone((x,0,t),(x,0,t-.7),.27,rd); bone((x-.2,0,t-1.0),(x-.23,0,t-1.95),.17,og); bone((x+.2,0,t-1.0),(x+.2,0,t-1.95),.15,ye); wrist(x,t-2.22,.5,4,.1)
    for i,l in enumerate((1.0,2.0,2.3,1.7,.9)):
        dx=-.36+.18*i; a=V((x+dx,0,t-2.52)); e=V((x+dx*1.3-.12,0,t-2.52-l)); u=e-a; k=int(l/.28)+1; [bone(a+u*(j/k),a+u*((j+.7)/k),.062,bl) for j in range(k)]
    o=blob([((x,.05,t-1.2),(.62,.16,1.4)),((x-.05,.05,t-3.2),(.62,.14,1.5)),((x-.12,.05,t-4.4),(.36,.1,.7))],sk('5f83a5'),.05); P['wf']=(x-.3,0,t-3.8)
    # horse
    x=-3.3; bone((x,0,t),(x,0,t-.85),.2,rd); bone((x-.06,0,t-1.12),(x-.06,0,t-2.4),.15,og); bone((x+.14,0,t-1.1),(x+.1,0,t-1.75),.07,ye); wrist(x-.03,t-2.62,.24,3,.1); bone((x-.03,0,t-2.95),(x-.03,0,t-4.0),.13,bl); [bone((x-.03+s*.17,.03,t-2.95),(x-.03+s*.13,.03,t-3.55),.035,bl) for s in(-1,1)]; bone((x-.03,0,t-4.15),(x-.03,0,t-4.4),.11,bl); bone((x-.03,0,t-4.5),(x-.03,0,t-4.62),.1,bl); cone((x-.03,0,t-4.95),(x-.03,0,t-4.6),.27,.17,mat('5b4636',rough=.5)); blob([((x-.02,.05,t-.6),(.4,.2,.9)),((x,.05,t-1.9),(.3,.18,1.1)),((x-.03,.05,t-3.6),(.24,.15,1.3))],sk('a9744a'),.05); P['ho']=(x-.03,0,t-4.3)
    for n,x in(('L0',3.3),('L1',1.1),('L2',-1.1),('L3',-3.3)): P[n]=(x,0,t-5.1)
    cam((0,-16,1.2),(0,0,.85),9.7)
done()
