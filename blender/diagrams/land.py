import os; LIB=os.path.join(os.path.dirname(os.path.abspath(__file__)),'lib.py'); exec(open(LIB).read())
if K=='twovolc':
    day(.72,2.6); lv=LAVA(); cr=ROCK('9a7a62'); rng=random.Random(3)
    # shield (right)
    c=2.3; w=2.15; s=lambda x,y,t=1:1.0*t*math.exp(-(((x-c)/1.35)**2+((y)/1.5)**2)) ; ba=[ROCK('5b5f6b'),ROCK('7a7f8c')]; h=lambda x,y:.15+s(x,y)+.02*fbm(x,y,3,2)-.1*math.exp(-(((x-c)/.13)**2+(y/.13)**2))
    L=[((lambda k:lambda x,y:.15+s(x,y)*(1-(k+1)/8)-.012*(k+1))(k),ba[k%2]) for k in range(8)]+[(lambda x,y:-1.6,cr)]
    land(c-w,c+w,0,1.6,h,hmat([(0,'7f9a5a'),(.35,'6f7a5c'),(.6,'555a63'),(1.2,'4a4e58')],2,0,1.2,.15),L,150,60)
    # strato (left)
    d=-2.3; t=lambda x,y:max(0,2.35-1.28*math.hypot((x-d),y*1.0)-.0)*(1-.0)+.35*math.exp(-math.hypot(x-d,y)/.9); fl=lambda x,y:.5*max(0,1-math.hypot(x-d-1.25,y)/.42); hh=lambda x,y:max(.15+t(x,y)-.34*math.exp(-(((x-d)/.2)**2+(y/.2)**2)),.15+fl(x,y)+.15)+.025*fbm(x,y,3,5)
    a,b=MUD('cfc8bd'),ROCK('8a4b34'); L=[((lambda k:lambda x,y:.15+t(x,y)*(1-(k+1)/9)-.01*k-.02)(k),[b,a][k%2]) for k in range(9)]+[(lambda x,y:-1.6,cr)]
    land(d-w,d+w,0,1.9,hh,hmat([(0,'6f9a4a'),(.7,'7d7a55'),(1.2,'84654f'),(1.75,'7a5a48'),(1.9,'ffffff'),(2.8,'ffffff')],2,0,2.8,.2),L,170,70)
    for x,top,zc in((c,1.05,-.95),(d,2.35,-1.0)): blob([((x,-.0,zc),(.85,.16,.3)),((x+.3,0,zc+.08),(.5,.15,.25))],lv,.04); tube([(x,-.03,zc),(x+.03,-.03,(zc+top)/2),(x,-.03,top)],.075,lv)
    tube([(d,-.03,-.1),(d+.5,-.03,.25),(d+1.25,-.03,.72)],.05,lv); taper([(c+.05,.02,1.1),(c+.35,-.02,.98),(c+.8,-.03,.72),(c+1.35,-.03,.42),(c+1.7,-.03,.3)],.05,.07,lv)
    for i in range(3): cloud((d+.1+.22*i,.2,2.75+.45*i),(.38+.14*i,.35,.34),['8d8f98','a2a4ad','b6b8c0'][i],16,i+2,False)
    P.update(shield=(c,0,-1.6),strato=(d,0,-1.6),cham=(c-.3,-.1,-.95),cond=(d,-.03,.9),dyke=(d+.75,-.03,.4),ll=(d-.62,0,.95),lr=(c-.75,0,.55),plume=(d+.5,0,3.6),tong=(c+1.0,-.03,.62)); cam((0,-14,3.4),(0,0,1.15),9.3)
if K=='quake':
    day(.72,2.5); F=lambda z:.15+.42*z; up=.28; cols=[('caa06a',SOIL,.45),('b5603c',STRATA,1.05),('d9b06c',SOIL,1.75),('7d8290',ROCK,2.9)]; rng=random.Random(4)
    for sd in(-1,1):
        o=up if sd>0 else 0; x0,x1=(-4.3,F(0)) if sd<0 else (F(0),4.3); g=lambda x,y,o=o:o+.04*fbm(x,y,1.2,3); land(x0,x1,0,2.2,g,GRASS(),[],110,50)
        zs=[0]+[c[2] for c in cols]
        for (c,f,z1),z0 in zip(cols,zs): top=lambda x:(o+.0 if z0==0 else o-z0+.06*math.sin(x*1.1)); bot=lambda x:max(-2.9,o-z1+.06*math.sin(x*1.1)) if z1<2.9 else -2.9; n=40; A=[];B_=[]; xe=lambda z:F(z) if 1 else 0; xs=[i/n for i in range(n+1)]; up_=[((4.3*sd)*(1-t)+F(-z0)*t,0) for t in xs]; A=[(x,top(x)) for x,_ in up_]; dn=[((4.3*sd)*(1-t)+F(-z1)*t) for t in xs]; B_=[(x,bot(x)) for x in dn]; mesh([(x,0,z) for p in zip(A,B_) for x,z in p],[(2*i,2*i+1,2*i+3,2*i+2) for i in range(n)],f(c))
    mesh([(4.3,0,-2.9),(4.3,2.2,-2.9),(4.3,2.2,up),(4.3,0,up)],[(0,1,2,3)],ROCK('7d8290')); fz=-1.25; fx=F(fz); dk=mat('2a2322'); tube([(F(z),-.03,z) for z in(.28,-1,-2.9)],.03,dk); rd=mat('e0301f',emit=.7); ball(.16,(fx,-.06,fz),rd)
    pw,sw=mat('2377d8',emit=.1),mat('f28a1e',emit=.2)
    for R_,m in((1.55,pw),(2.15,pw),(2.75,pw),(.9,sw),(1.27,sw)):
        pts=[(fx+R_*math.cos(a/60*6.2832),-.05,fz+R_*math.sin(a/60*6.2832)) for a in range(61)]; run=[]
        for p in pts+[None]:
            if p and -2.88<p[2]<-.02 and abs(p[0])<4.28: run.append(p)
            else:
                if len(run)>2: tube(run,.028,m)
                run=[]
    dash([(fx,-.05,fz+.2),(fx,-.05,0)],.02,mat('ffffff',emit=.4)); cone((fx,.0,0),(fx,.0,.62),.0,.06,rd); ball(.14,(fx,0,.72),rd)
    for x,y in((-1.5,.9),(-2.0,1.3),(-1.0,1.5),(1.6,1.1),(2.2,1.5)): house(x,y,up if x>0 else 0,.32)
    box((3.6,.6,up+.22),(.6,.45,.4),mat('5f6b80'),bevel=.03); box((3.6,.36,up+.24),(.44,.02,.24),mat('fdf6e0')); tube([(3.4+.01*i,.34,up+.24+.09*math.sin(i*.9)*math.exp(-((i-20)/9)**2)) for i in range(41)],.008,rd)
    P.update(fault=(F(-2.35),0,-2.35),focus=(fx,0,fz),epi=(fx,0,.72),pw=(fx-2.15,0,fz),sw=(fx+1.27*.7,0,fz+1.27*.7),seis=(3.6,.3,.9)); cam((0,-14,3.2),(0,0,-.75),9.1)
if K=='slides':
    day(.75,2.5); rng=random.Random(7); w=1.38
    c=3.05; sl=lambda x:.0+.95*(x-c+w)/(2*w)+.05; cu=lambda x:-.28+.42*(x-c+w)/(2*w); slip=lambda x:sl(x)-.72*math.sin(math.pi*max(0,min(1,(x-c+.95)/1.75)))**.9 if -.95<x-c<.8 else sl(x); g=lambda x,y:sl(x)+(.16*math.exp(-((x-c+.75)/.22)**2) if x<c+.1 else 0)-.34*smooth(.15,.72,x-c)*smooth(.84,.79,x-c)+.03*fbm(x,y,2,1)
    land(c-w,c+w,0,1.7,g,GRASS(),[(lambda x,y:cu(x),SOIL('b07a48')),(lambda x,y:cu(x)-.2,SOIL('7f93ad')),(lambda x,y:-1.5,ROCK('8f8a86'))],110,40); ro=mat('c0281c',emit=.25); dash([(x,-.03,max(slip(x),cu(x)+.02)) for x in[c-.93+i*.0172*1 for i in range(101)]],.022,ro); wt=mat('2f8fdc',rough=.1); blob([((c+.1,-.03,cu(c+.1)+.04),(.55,.05,.05),(0,-.15,0))],wt,.02)
    for x,y,t_ in((c-.5,.5,.25),(c-.1,.9,.3),(c+.3,.4,.35)): o0=set(S.objects); tree(x,y,0,.5,'oak'); [None for _ in ()]; n_=[o for o in S.objects if o not in o0]; em=bpy.data.objects.new('e',None); S.collection.objects.link(em); [setattr(o,'parent',em) for o in n_]; [setattr(o,'matrix_parent_inverse',V and __import__('mathutils').Matrix.Translation((-x,-y,0))) for o in n_]; em.location=(x,y,g(x,y)-.03); em.rotation_euler=(0,t_*1.2,0)
    curve_arrow([(c+.45,-.2,.35),(c+.1,-.2,-.02),(c-.35,-.2,.0)],.045,mat('ffffff',emit=.3)); P.update(s1=(c,0,-1.5),clay=(c+.95,0,cu(c+.95)-.1),sl=(c-.45,0,cu(c-.45)+.1))
    c=0; r=lambda x:-.55+1.75*(x+w)/(2*w); ck=.25; sn=SNOW(); old=mat('a9c8e6',rough=.7); weak=mat('4f86c6',rough=.5); th=lambda x:(.5 if x>ck else (.5 if x<ck-.18 else .06)); g=lambda x,y:r(x)+.34+(.0 if x>ck else -.0)+ (th(x)-.0)+.015*fbm(x,y,3,4)
    land(-w,w,0,1.7,g,sn,[(lambda x,y:r(x)+.34,mat('d5e3f1',rough=.7)),(lambda x,y:r(x)+.26,weak),(lambda x,y:r(x),old),(lambda x,y:-1.5,ROCK('7d8290'))],150,40); cloud((-1.0,.1,.45),(.6,.6,.35),seed=4,n=26,flat=False)
    for _ in range(24): rock(rng.uniform(.04,.1),(rng.uniform(-1.35,-.3),-.06,0) if 0 else ((lambda x:(x,rng.uniform(-.05,.4),g(x,0)+.06))(rng.uniform(-1.3,-.1))),sn)
    curve_arrow([(.0,-.2,r(0)+.62),(-.5,-.2,r(-.5)+.62),(-.95,-.2,r(-.95)+.62)],.045,mat('e0452c',emit=.1)); P.update(s2=(0,0,-1.5),slab=(.85,0,r(.85)+.6),weak=(.7,0,r(.7)+.3),crack=(ck-.09,0,r(ck)+.9))
    c=-3.05; lime=MUD('e9dcb8'); soil=SOIL('8a5c38'); gz=.45; g=lambda x,y:gz+.02*fbm(x,y,2,2)-1.0*smooth(.34,.28,math.hypot(x-c-.05,(y+.02)*1.0)); land(c-w,c+w,0,1.7,g,GRASS(),[(lambda x,y:max(.18,-9) ,soil),(lambda x,y:-1.5,lime)],120,70)
    dk=mat('4a3a2c',rough=1); face([(c+.05+.95*math.cos(a/30*6.283)*(1+.06*math.sin(a*2.2)),-.5+.48*math.sin(a/30*6.283)*(1+.05*math.sin(a*3))) for a in range(30)],dk); face([(c-.27,.52),(c+.37,.52),(c+.4,-.1),(c-.3,-.1)],dk,-.021)
    for _ in range(46): x=rng.gauss(0,.27); rock(rng.uniform(.06,.14),(c+.05+x,-.07,-.9+rng.uniform(0,.3)*max(0,1-abs(x)*1.6)),rng.choice([G.setdefault('li',lime),G.setdefault('so',soil)]))
    face([(c-w,-1.28),(c+w,-1.28),(c+w,-1.5),(c-w,-1.5)],wt,-.015); house(c-.85,.55,gz,.42); P.update(s3=(c,0,-1.5),roof=(c+.52,0,.1),cave=(c-.5,0,-.55),wt=(c,0,-1.39)); cam((0,-14,3.9),(0,0,.1),9.3)
if K=='geyser3':
    day(.75,2.5); rng=random.Random(5); tr=[mat('2f86e0',rough=.15),mat('58b6d8',rough=.15),mat('e9a23a',rough=.2),mat('e0452c',rough=.2)]; bl=mat('1f7fd0'); st=mat('ffffff',rough=.6,emit=.25); bu=mat('ffffff',alpha=.85,rough=.1,emit=.2); nar=.1
    wd=lambda z:(.2 if z<-.55 else (nar+.1*abs(z+.45)/.1*1 if abs(z+.45)<.1 else .2)) 
    for i,c in enumerate((3.05,0,-3.05)):
        g=lambda x,y,c=c:.02*fbm(x,y,2,i)+.33*math.exp(-(math.hypot(x-c,y)/.55)**2)-.22*math.exp(-(math.hypot(x-c,y)/.17)**2); land(c-1.38,c+1.38,0,1.6,g,hmat([(0,'d9c9a5'),(.1,'efe6d2'),(.35,'ffffff')],2,0,.35,.05),[(lambda x,y:-.35,MUD('d8c6a0')),(lambda x,y:-2.1,ROCK('a08c7c')),(lambda x,y:-2.6,mat('e8561c',tex='dark_rock-d.jpg',scale=.8,emit=.8))],90,40)
        zz=[-2.1+.05*k for k in range(46)]
        zz=sorted(set([round(-2.1+.05*k,3) for k in range(46)]+[-.5,-.45,-.4]))
        for za,zb in zip(zz,zz[1:]): q=0 if za>=-.55 else 1 if za>=-1.0 else 2 if za>=-1.55 else 3; mesh([(c-wd(za),-.02,za),(c+wd(za),-.02,za),(c+wd(zb),-.02,zb),(c-wd(zb),-.02,zb)],[(0,1,2,3)],tr[q] if i<2 else st)
        for s_ in(-1,1):
            tube([(c+s_*1.3,-.02,-1.0),(c+s_*.8,-.02,-1.25),(c+s_*.2,-.02,-1.3)],.035,bl if i<2 else mat('6a5a50'))
            if i==0: curve_arrow([(c+s_*1.25,-.15,-1.02),(c+s_*.8,-.15,-1.22),(c+s_*.32,-.15,-1.3)],.035,mat('9fd4ff',emit=.2))
        if i==1:
            for _ in range(40): ball(rng.uniform(.025,.06),(c+rng.uniform(-.14,.14),-.06,rng.uniform(-1.7,-.6)),bu)
            [taper([(c+s_*.1,-.05,.14),(c+s_*.35,-.05,.16),(c+s_*.7,-.05,-.0)],.05,.02,tr[1]) for s_ in(-1,1)]
        if i==2:
            for _ in range(70): z=rng.uniform(-2.0,-.5); ball(rng.uniform(.04,.085),(c+rng.uniform(-.13,.13),-.07,z),st)
            cloud((c,.0,1.25),(.5,.4,1.1),seed=4,n=46,flat=False); cloud((c+.1,.1,2.3),(.62,.5,.5),seed=8,n=26); curve_arrow([(c+.95,-.3,.5),(c+.95,-.3,1.1),(c+.95,-.3,1.8)],.05,mat('e0452c'))
        P[f'g{i}']=(c,0,-2.6); P[f'hot{i}']=(c,0,-2.35)
    P.update(throat=(3.05+.12,0,-.45),crack=(3.05-1.1,0,-1.1),weight=(3.05,0,-.1),bub=(0.14,0,-1.2),steam=(-2.9,0,-1.2)); cam((0,-14,3.2),(0,0,.12),9.3)
if K=='root':
    day(.75,2.5); M_=lambda x:math.exp(-((x-.2)/1.25)**2); pk=lambda x,y:M_(x)*(1.05+.34*math.sin(x*6.2)+.22*fbm(x,y,1.8,3)); g=lambda x,y:max(.0,pk(x,y))+.03*fbm(x,y,1.5,1); top=hmat([(0,'8fbf57'),(.25,'7fa24f'),(.55,'8a7a58'),(.95,'8d8078'),(1.05,'ffffff'),(1.8,'ffffff')],2,0,1.8,.25)
    fo=lambda x:M_(x)*(.34*math.sin(x*6.2)+.5); D=[(.28,SOIL('e0b873')),(.55,STRATA('b9583a')),(.85,SOIL('d99a5a')),(1.15,ROCK('8a8f9c'))]; mo=lambda x:-1.15-1.15*M_(x)
    L=[((lambda d:lambda x,y:-d+fo(x)*(1-d*.35)-.35*M_(x)*d*.6)(d),m) for d,m in D[:3]]+[(lambda x,y:mo(x),D[3][1]),(lambda x,y:-3.35,mat('ef6a3a',tex='aerial_rocks_02-d.jpg',scale=.5,emit=.35))]; land(-4.4,4.4,0,1.9,g,top,L,260,60)
    dk=mat('2a2322'); [tube([(x0,-.03,g(x0,0)-.1),(x0+s*.25,-.03,-.3),(x0+s*.75,-.03,-.95)],.022,dk) for x0,s in((-.65,1),(1.05,-1))]; rd=mat('d8342a',rough=.4)
    for s in(-1,1): curve_arrow([(s*5.15,-.3,-.55),(s*4.8,-.3,-.55),(s*4.0,-.3,-.55)],.1,rd)
    curve_arrow([(.2,-.25,-3.2),(.2,-.25,-2.9),(.2,-.25,-2.42)],.07,mat('ffe08a',emit=.4)); bl=mat('1f7fd0',rough=.3); curve_arrow([(-1.1,-.15,.62),(-1.9,-.15,.2),(-2.9,-.15,.1)],.045,bl)
    cloud((1.6,.6,2.15),(.6,.4,.3),seed=3,n=18); rain(1.2,2.0,.1,.7,1.3,2.1,30)
    wh=mat('3a3330'); [tube([(x,-.06,0 if x<-3 else g(x,0)),(x,-.06,z)],.018,wh) for x,z in((-3.6,-1.15),)]; dash([(.2,-.06,g(.2,0)),(.2,-.06,mo(.2))],.02,mat('ffffff',emit=.5))
    P.update(crust=(3.0,0,-1.0),mantle=(-2.6,0,-2.3),root=(.85,0,-1.75),fold=(-.55,0,.35),push=(4.6,-.3,-.4),er=(-2.3,-.15,.25),up=(.2,-.25,-2.6),k35=(-3.6,0,-.6),k70=(.2,0,-.9)); cam((0,-14,3.0),(0,0,-.38),10.9)
if K=='glacier':
    day(.72,2.8); rng=random.Random(6); bed=lambda x,y=0:-.9+1.9*smooth(-2.0,4.2,x)+.16*math.sin(x*2.3)*smooth(-2.5,-1,x)+.05*fbm(x,y,1.2,2); th=lambda x:1.0*smooth(-2.1,-.6,x)*(1-.25*smooth(2,4.4,x))+.0; si=lambda x,y:bed(x)+th(x)*(1 if x>-2.15 else 0); wall=lambda y:.55*smooth(.9,2.2,y); g=lambda x,y:(si(x,y) if x>-2.1 else bed(x,y)+ (.42*math.exp(-((x+2.55)/.17)**2)+.22*math.exp(-((x+3.5)/.2)**2)))+wall(y)*(.8+.3*fbm(x,y,1.5,8))-(.0 if not(.2<x<1.2) else .16*max(0,math.sin((x-.2)*18.8))**8*(1 if y<1.2 else 0))
    sn=SNOW(); fi=mat('dbe9f5',rough=.6); ic=mat('6fb4e8',rough=.25); top=hmat([(-4.4,'8fae5a'),(-2.9,'9a8a68'),(-2.2,'8f8578'),(-2.08,'9fcbee'),(.7,'c4e0f6'),(1.3,'ffffff'),(4.4,'ffffff')],0,-4.4,4.4,.12)
    f0=lambda x:.2*smooth(.9,2.4,x); land(-4.4,4.4,0,2.3,g,top,[(lambda x,y:si(x,y)-f0(x) if x>-2.1 else 99,sn),(lambda x,y:si(x,y)-2.1*f0(x) if x>-2.1 else 99,fi),(lambda x,y:bed(x) if x>-2.1 else 99,ic),(lambda x,y:-1.9,ROCK('8b8884'))],240,70)
    de=mat('3f86c4'); 
    for k in(.25,.5,.75): tube([(x,-.02,bed(x)+th(x)*k*(1-.4*smooth(1.5,4.2,x)*(1-k))) for x in[-1.5+.1*i for i in range(58)] if x<4.3],.01,de)
    for _ in range(70): x=rng.uniform(-2.0,4.2); rock(rng.uniform(.025,.07),(x,-.02,bed(x)+.05),G.setdefault('s',ROCK('6b625a',1.5)))
    for cx,a,n in((-2.55,.4,60),(-3.5,.2,24)): [rock(rng.uniform(.04,.1),(cx+rng.gauss(0,.13),0,0),G['s']) for _ in range(0)]; [(lambda x,y:rock(rng.uniform(.03,.08),(x,y,g(x,y)+.02),G['s']))(cx+rng.gauss(0,.15),rng.uniform(-.02,1.0)) for _ in range(n)]
    bl=mat('1f7fd0',rough=.1); tube([(x,-.03,bed(x)+.02) for x in[-2.15+.1*i for i in range(40)]],.03,bl); taper([(-2.1,-.05,bed(-2.1)+.06),(-3.0,-.08,bed(-3.0)+.1),(-4.35,-.05,bed(-4.35)+.05)],.05,.08,bl)
    rd=mat('d8342a',emit=.2); dash([(.95,-.06,bed(.95)+.0),(.95,-.06,si(.95,0)+.55)],.025,rd); [ball(.035,(rng.uniform(2.2,4.1),-.5,rng.uniform(2.25,3.2)),mat('7fb0e0') if 0 else G.setdefault('fl',mat('8fbbe8'))) for _ in range(46)]; cloud((3.1,-.4,3.3),(1.0,.5,.3),'9fb0c8',26,4); ball(.36,(-2.9,1.0,2.7),sunmat())
    curve_arrow([(3.0,-.25,1.15),(1.4,-.25,.55),(-.6,-.25,-.05)],.05,mat('ffffff',emit=.5))
    P.update(snow=(3.3,0,si(3.3,0)-.08),firn=(2.9,0,si(2.9,0)-.3),ice=(0.1,0,bed(.1)+.35),line=(.95,0,si(.95,0)+.6),crev=(.45,.3,si(.45,0)),melt=(-.9,0,bed(-.9)),snout=(-2.0,0,bed(-2)+.25),old=(-3.5,0,bed(-3.5)+.3),more=(3.0,0,2.5),less=(-1.3,0,1.4)); cam((0,-14,3.4),(0,0,.85),9.5)
if K=='oxbow':
    day(.75,2.5); wa=mat('2b8fd0',rough=.1); sa=mat('f0d79a',rough=.9); gr=GRASS(); z=1.35
    def path(k):
        out=[]
        for i in range(121):
            t=i/120*2-1; a=[.35,1,0][k]
            if k==1: u=t*2.6; x=-.9*0+.95*math.sin(u)*(1 if abs(u)<2.6 else 1)*.0; 
            x,y={0:(.28*math.sin(t*3.0),t*1.35),1:(0,0),2:(.1*math.sin(t*3),t*1.35)}[k]; out.append((x,y))
        if k==1:
            ctl=[(-.45,-1.35),(-.42,-.75),(-.2,-.33),(.3,-.34),(.72,-.5),(1.03,-.32),(1.12,0),(1.03,.32),(.72,.5),(.3,.34),(-.2,.33),(-.42,.75),(-.45,1.35)]; q=[V((a,b,0)) for a,b in ctl]; out=[]; e=[q[0]*2-q[1]]+q+[q[-1]*2-q[-2]]
            for i in range(1,len(e)-2):
                for s in range(14): t=s/14; A,B_,C,D=e[i-1:i+3]; p=.5*((2*B_)+(C-A)*t+(2*A-5*B_+4*C-D)*t*t+(3*B_-A-3*C+D)*t**3); out.append((p.x,p.y))
            out.append(ctl[-1])
        return out
    def ribbon(p,w,m,cx,zz):
        v=[];n=len(p)
        for i in range(n): a=V(p[max(0,i-1)]); b=V(p[min(n-1,i+1)]); d=(b-a).normalized(); v+=[(cx+p[i][0]-d.y*w,p[i][1]+d.x*w,zz),(cx+p[i][0]+d.y*w,p[i][1]-d.x*w,zz)]
        mesh(v,[(2*i,2*i+1,2*i+3,2*i+2) for i in range(n-1)],m,False)
    for k,cx in enumerate((3.05,0,-3.05)):
        land(cx-1.36,cx+1.36,-1.36,1.36,lambda x,y:z,gr,[(lambda x,y:z-.12,SOIL('a5744a')),(lambda x,y:z-.42,SOIL('c79a62'))],20,20); p=path(k)
        if k==0: # point bars: sand only on the inner bank, a crescent at the top of each bend
            at_=lambda t:V((.28*math.sin(t*3),t*1.35))
            for s in(1,-1):
                v=[]
                for i in range(41):
                    a=-1+i/20; t=s*.5236+a*.42; d=(at_(t+.01)-at_(t-.01)).normalized(); n_=V((-d.y,d.x))*s; q=at_(t); w0=.16; w1=.165+.15*(1-a*a)**.8
                    v+=[(cx+q.x+n_.x*w0,q.y+n_.y*w0,z+.008),(cx+q.x+n_.x*w1,q.y+n_.y*w1,z+.008)]
                mesh(v,[(2*i,2*i+1,2*i+3,2*i+2) for i in range(40)],sa)
        if k==1: blob([((cx+.42,0,z-.01),(.33,.36,.03))],sa,.03)
        ribbon(p,.17,wa,cx,z+.014)
        if k==2:
            q=path(1)[30:126]; q=[a for a in q if a[0]>.12]; ribbon(q,.17,mat('3f8f9a',rough=.15),cx,z+.016); [blob([((cx+q[j][0]-.02,q[j][1],z+.02),(.2,.19,.035))],sa,.03) for j in(0,-1)]; P['ox']=(cx+.95,.2,z)
        for x,y in((-1.1,1.0),(-1.0,-.2),(1.1,1.1),(1.15,-1.1),(-1.15,.5)): tree(cx+x,y,z,.34,'oak')
        ar=mat('ffffff',emit=.5); m_=p[len(p)//7]; n_=p[len(p)//7+6]; arrow((cx+p[6][0],p[6][1],z+.07),(cx+p[6+len(p)//8][0],p[6+len(p)//8][1],z+.07),.03,ar); P[f'o{k}']=(cx,-1.36,z-.42)
    # big section
    zb=-2.1; bedx=lambda x:-.95*math.exp(-((x+1.3)/.62)**4)-.95*smooth(2.1,-1.1,x)*smooth(-2.05,-1.75,x); bed2=lambda x,y=0:zb+1.0+min(0,-1.15*smooth(1.9,-1.15,x)*smooth(-1.85,-1.5,x)); land(-3.3,3.3,-2.2,-1.0,bed2,hmat([(-3.3,'8fbf57'),(-1.75,'8fbf57'),(-1.6,'a5744a'),(-.9,'d9b87a'),(2.0,'f0d79a'),(2.5,'8fbf57'),(3.3,'8fbf57')],0,-3.3,3.3),[(lambda x,y:min(bed2(x)-.001,zb+.62),SOIL('a5744a')),(lambda x,y:zb-.55,SOIL('c79a62'))],160,20); water(-3.3,3.3,-2.2,-1.0,zb+.9,bed2)
    wh=mat('ffffff',emit=.5); ye=mat('ffd34d',emit=.3); curve_arrow([(1.3,-2.35,zb+.8),(.2,-2.35,zb+.82),(-1.1,-2.35,zb+.72)],.04,wh); curve_arrow([(-1.25,-2.35,zb+.05),(-.3,-2.35,zb+.2),(.75,-2.35,zb+.58)],.04,ye)
    P.update(outer=(-2.2,-2.2,zb+.9),inner=(2.3,-2.2,zb+.9),surf=(.1,-2.35,zb+.82),bott=(-.2,-2.35,zb+.2)); cam((0,-14,9),(0,-.3,-.05),9.4)
if K=='tworains':
    day(.75,2.4); rng=random.Random(8); bl=mat('1f7fd0',rough=.3); gy=mat('7f8fa3'); w=2.1
    for c,city in((2.25,0),(-2.25,1)):
        g=lambda x,y:.02+ (.04*fbm(x,y,1.5,3) if not city else 0)-.35*math.exp(-((x-c+w-.35)/.2)**2); gw=-.95 if not city else -1.45
        land(c-w,c+w,0,1.8,g,GRASS() if not city else mat('a4a9b2',rough=.9),[(lambda x,y:-.38 if not city else -.1,SOIL('5f3f2a') if not city else mat('6b7078',rough=.8)),(lambda x,y:gw,SOIL('b98552' if not city else 'd3b184')),(lambda x,y:-1.9,SOIL('4f9fd8'))],110,40); water(c-w,c+w,0,1.8,-.06 if city else -.17,g,'2b9ccc' if not city else '8a7a5c','0b5f93' if not city else '6f5f45')
        cloud((c,.5,3.1),(1.7,.6,.42),'aeb8c8',44,5+city); rain(c-1.5,c+1.6,.1,1.2,1.2,3.0,70)
        if not city:
            for x,y,s in((c-1.0,.5,1.1),(c-.3,1.1,1.25),(c+.5,.6,1.15),(c+1.2,1.1,1.2),(c+1.65,.5,.95)): tree(x,y,0,s,'oak','4f8f35')
            for x in(c-.9,c+.5,c+1.5): roots((x,-.02,-.02),.75,6,mat('d6b98a'),.025,int(x*9),.5)
        else:
            for x,y,hh,cc in((c-.9,1.1,1.5,'e7d9c2'),(c-.1,1.2,1.05,'cfd8e6'),(c+.7,1.1,1.75,'ecc9a8'),(c+1.5,1.2,1.2,'d9d3ea')):
                box((x,y,hh/2),(.62,.6,hh),mat(cc)); [box((x-.17+.17*i,y-.305,.25+.28*j),(.09,.02,.15),G.setdefault('win',mat('5b7ea6',rough=.2))) for i in range(3) for j in range(int((hh-.3)/.28))]
            box((c+.5,.35,.11),(.55,.24,.12),mat('d8342a',rough=.3),bevel=.03); box((c+.5,.35,.21),(.3,.22,.11),mat('9fc4e6',rough=.1),bevel=.03); [ball(.055,(c+.5+dx,.22,.055),mat('20242c')) for dx in(-.17,.17)]; cone((c-.6,-.02,-.12),(c-.6,-.02,-.6),.12,.12,mat('4a4f58')); tube([(c-.6,-.02,-.55),(c-1.5,-.02,-.55)],.09,mat('4a4f58'))
        v=[.40,.10,.50] if not city else [.30,.55,.15]; r=lambda q:.02+.13*q
        y=-.3; x=c+1.35; arrow((x,y,.9),(x,y,2.1),r(v[0]),mat('9fb4d8',emit=.1)); x=c-.1; arrow((x+.45,y,.0+.18),(x-1.15,y,.18),r(v[1]),mat('2b9ccc' if not city else '8a7a5c')); x=c+.65; arrow((x,y,.1),(x,y,-.98),r(v[2]),bl)
        P.update({f't{city}':(c,0,-1.9),f'up{city}':(c+1.35,y,1.6),f'side{city}':(c-1.0,y,.18),f'dn{city}':(c+.65,y,-.6),f'gw{city}':(c-.6,0,(gw-1.9)/2)})
    cam((0,-14,3.0),(0,0,.95),9.4)
if K=='barchan':
    day(.68,3.0,(5,-7,8)); rng=random.Random(9); cr=-.9; H=1.5
    def pr(x,k=0): x=x-k; return H*smooth(4.0,cr,x)**1.15 if x>cr else max(0,H-(cr-x)*.7)
    g=lambda x,y:max(0,pr(x)*(1-.12*(y/1.6)**2*0))+.015*math.sin(x*16+math.sin(y*2))*smooth(0,.3,pr(x)); sa=MUD('f0c878',.7); cl=MUD('a8805a',.8)
    land(-4.4,4.4,0,1.5,g,MUD('f3cf85',.7),[(lambda x,y:0,MUD('e9b964',.8)),(lambda x,y:-.55,cl)],240,50); ln=mat('b9782e')
    for k in range(13):
        x0=cr+.15+.34*k; pts=[]
        for i in range(30):
            z=pr(x0)*(1-i/29)-.03; x=x0-(pr(x0)-z)/.7*(1)+.12*(1-math.sin(math.pi*i/29)) ; 
            if z>0 and z<pr(x)-.02: pts.append((x,-.015,z))
        if len(pts)>2: tube(pts,.013,ln)
    wi=mat('7fb4dc',rough=.5)
    for z in(1.0,1.5,2.0): curve_arrow([(4.3,-.3,z),(3.5,-.3,z+.03),(2.6,-.3,z+.1)],.045,wi)
    gr=mat('a86a24'); 
    for x0 in(1.9,1.1,.35):
        for i in range(8): t=i/7; x=x0-.6*t; ball(.035,(x,-.12,g(x,0)+.04+.34*math.sin(math.pi*t)),gr)
    curve_arrow([(cr-.35,-.2,H+.12),(cr-1.1,-.2,H+.02),(cr-1.5,-.2,H-.5),(cr-1.1,-.2,.95)],.035,mat('a9b6c4'))
    for _ in range(50): t=rng.random(); ball(rng.uniform(.018,.035),(cr-t*1.5,-.04,H-t*1.05+.03),gr)
    gh=mat('8a6a44'); dash([(x*.1+.9,-.05,max(.01,pr(x*.1,.9))) for x in range(-31,35) if x*.1+.9<4.35],.016,mat('c9a56a'),.07,.09); dash([(x*.1-.9,-.05,max(.01,pr(x*.1-.9,-.9))) for x in range(-25,34) if x*.1-.9>-4.3],.02,mat('d8502a'),.13,.09)
    P.update(wind=(3.4,-.3,2.0),gentle=(1.6,0,g(1.6,0)),hop=(.8,-.1,g(.8,0)+.35),crest=(cr,0,H),slip=(cr-1.1,0,.75),calm=(cr-1.45,-.2,1.2),old=(.9,0,.35),next=(cr-2.3,0,.5),prev=(2.9,0,.95),clay=(-2.9,0,-.28)); cam((0,-14,3.2),(0,0,.75),9.3)
done()
