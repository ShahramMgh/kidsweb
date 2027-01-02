import os; LIB=os.path.join(os.path.dirname(os.path.abspath(__file__)),'lib.py'); exec(open(LIB).read())
SAND=lambda:MUD('f0d79a',.6)
if K=='orbits':
    day(.72,2.6); L=2.9; a=.2; bed=lambda x,y=0:-2.3+2.5*smooth(1.2,4.3,x)**1.1; am=lambda x:a*(1+.55*smooth(1.6,3.3,x))*(1-smooth(3.55,3.95,x)); ph=lambda x:2*math.pi*x/L+ .9*smooth(1,3.6,x)**2*2; sur=lambda x,y:am(x)*(math.cos(ph(x))+.25*math.cos(2*ph(x)))
    land(-4.4,4.4,0,1.8,lambda x,y:bed(x)+.01*fbm(x,y,4),SAND(),[(lambda x,y:-2.6,SOIL('d9b06c'))],160,30)
    wm=mat('3aa6d6',rough=.08,alpha=.95); fm=mat('1670aa',rough=.3,alpha=.72); n=240; X=[-4.4+8.8*i/n for i in range(n+1)]; X=[x for x in X if bed(x)<sur(x,0)+.02]; n=len(X)-1; N=12; mesh([(x,1.8*j/N,sur(x,0)) for j in range(N+1) for x in X],[(j*(n+1)+i,j*(n+1)+i+1,(j+1)*(n+1)+i+1,(j+1)*(n+1)+i) for j in range(N) for i in range(n)],wm,True); v=[]; [v.extend([(x,-.01,sur(x,0)),(x,-.01,min(bed(x),sur(x,0)))]) for x in X]; mesh(v,[(2*i,2*i+1,2*i+3,2*i+2) for i in range(n)],fm)
    wh=mat('ffffff',emit=.45); ye=mat('ffd34d',emit=.5)
    for cx in(-2.9,0):
        for d in(0,.33,.66,.99,1.32,1.65):
            r=.3*math.exp(-2*math.pi*d/L*1.0); z=-.16-d+.0; tube([(cx+r*math.cos(t/30*6.2832),-.06,z+r*math.sin(t/30*6.2832)) for t in range(30)],.016,wh,1); ball(max(.035,r*.16),(cx,-.07,z+r),ye)
            if r>.09: cone((cx+r*.55,-.08,z+r*.84),(cx+r*.95,-.08,z+r*.42),r*.2,0,ye)
    for cx,f in((2.35,.5),(3.0,.35)):
        for d in(0,.3,.6,.9):
            z=-.14-d
            if z<bed(cx)+.05: z=bed(cx)+.05
            r=.27*math.exp(-d*.5); tube([(cx+r*math.cos(t/30*6.2832),-.06,z+r*f*(1-d*1.0 if d<.9 else .03)*math.sin(t/30*6.2832)) for t in range(30)],.014,wh,1)
            if z==bed(cx)+.05: break
    foam=mat('ffffff',rough=.9,emit=.15); rng=random.Random(2)
    for _ in range(170): x=3.35+rng.gauss(0,.14); ball(rng.uniform(.03,.085),(x,rng.uniform(-.04,1.75),.22+rng.uniform(-.14,.14)),foam)
    dash([(-4.35,-.07,-.0-L/2),(1.6,-.07,-L/2)],.014,mat('ffb35a',emit=.5)); rd=mat('e0452c',rough=.4); arrow((-1.5,-.25,.62),(-.03,-.25,.62),.03,rd); arrow((-1.4,-.25,.62),(-2.87,-.25,.62),.03,rd); curve_arrow([(-3.9,-.2,1.25),(-3.0,-.2,1.27),(-2.0,-.2,1.25)],.06,mat('1f7fd0'))
    P.update(dist=(-1.45,-.25,.62),ring=(.3,-.06,-.16),calm=(-1.45,-.06,-L/2),flat=(2.35,-.06,-.5),brk=(3.35,0,.35),dir=(-3.0,-.2,1.27)); cam((0,-14,3.2),(0,0,-.55),9.2)
if K=='tsu3':
    day(.75,2.4); pl=ROCK('5f6b80'); co=SOIL('c9925c'); ma=mat('e9713f',rough=.9); wt=mat('3aa6d6',rough=.08,alpha=.94); wf=mat('1670aa',alpha=.7,rough=.3); w=1.4
    for k,c in enumerate((3.05,0,-3.05)):
        slab=lambda u:-1.05-.95*smooth(.55,-1.4,u)*1.05 if u<.55 else -1.05
        tip=[-.16,.22,.04][k]; bulge=[.1,-.06,0][k]
        def bedz(u): 
            if u>.5: return -1.05
            base=-1.0+1.25*smooth(.5,-.95,u); return base+tip*math.exp(-((u-.2)/.28)**2)+bulge*math.exp(-((u+.75)/.35)**2)
        h=lambda x,y:bedz(x-c)+.0; su=[lambda u:0,lambda u:.42*math.exp(-((u-.2)/.28)**2),lambda u:.44*math.exp(-((u+.28)/.13)**2)+.2*math.exp(-((u-.95)/.33)**2)][k]
        land(c-w,c+w,0,1.5,h,hmat([(c-w,'8fbf57'),(c-.85,'8fbf57'),(c-.72,'e8d09a'),(c-.3,'c9a06a'),(c+.5,'8a7a6a'),(c+w,'6a7488')],0,c-w,c+w),[(lambda x,y:slab(x-c) if x-c<.5 else bedz(x-c),co),(lambda x,y:slab(x-c)-.42,pl),(lambda x,y:-2.75,ma)],130,20)
        X=[-w+2*w*i/110 for i in range(111)]; X=[u for u in X if bedz(u)<.1+su(u)]; n=len(X)-1; mesh([(c+u,1.5*j,.1+su(u)) for j in(0,1) for u in X],[(i,i+1,n+1+i+1,n+1+i) for i in range(n)],wt,True); v=[]; [v.extend([(c+u,-.01,.1+su(u)),(c+u,-.01,bedz(u))]) for u in X]; mesh(v,[(2*i,2*i+1,2*i+3,2*i+2) for i in range(n)],wf)
        for u,y in((-1.15,.4),(-.98,.9),(-1.2,1.1)): house(c+u,y,bedz(u),.17)
        rd=mat(['e0352c','ffcf3a','e0352c'][k],emit=[.3,1.2,0][k]); 
        if k<2: tube([(c+u,-.03,slab(u)) for u in[-.55+.05*i for i in range(21)]],.05,rd)
        ar=mat('ffffff',emit=.4); curve_arrow([(c+1.2,-.1,-1.28),(c+.7,-.1,-1.28),(c+.25,-.1,-1.38)],.04,ar)
        if k==0: curve_arrow([(c+.3,-.12,-.52),(c+.3,-.12,-.7),(c+.27,-.12,-.93)],.035,mat('ffe08a',emit=.4))
        if k==1: curve_arrow([(c+.2,-.12,-.72),(c+.2,-.12,-.5),(c+.2,-.12,-.12)],.05,mat('ffe08a',emit=.5))
        if k==2: b=mat('e0452c'); arrow((c-.15,-.2,.8),(c-.75,-.2,.8),.035,b); arrow((c+.6,-.2,.6),(c+1.2,-.2,.6),.035,b)
        P[f't{k}']=(c,0,-2.75); P[f'sl{k}']=(c+.75,0,-1.26)
    P.update(wedge=(3.05-.1,0,-.55),lock=(3.05-.15,0,-1.4),jump=(.2,0,-.45),near=(-3.05-.45,0,.8),far=(-3.05+.9,0,.6)); cam((0,-14,3.6),(0,0,-.72),9.3)
if K=='upwell':
    day(.75,2.5); cx=-1.75; bed=lambda x,y:-2.35+ (2.95*smooth(-1.1,-1.95,x)+.35*smooth(.2,-1.3,x))+.05*fbm(x,y,1.3,3)+.25*smooth(-1.9,-3.4,x)*(1+.5*fbm(x,y,1,7))
    land(-4.3,4.3,-1.4,1.9,bed,hmat([(-2.4,'a8875f'),(-.2,'c9a06a'),(.05,'e8d09a'),(.35,'c98f55'),(.55,'a9b060'),(.9,'8fae57')],2,-2.4,.9,.1),[(lambda x,y:bed(x,y)-.5,SOIL('b98050')),(lambda x,y:-2.75,ROCK('8a7f78'))],180,60)
    th=lambda x:-.02-.62*smooth(-1.5,.9,x); wa=mat('3aa6d6',rough=.08,alpha=.9); warm=mat('f2a65a',alpha=.78,rough=.3); cold=mat('0f5a96',alpha=.78,rough=.3); n=120; X=[-1.72+6.02*i/n for i in range(n+1)]; X=[x for x in X if bed(x,-1.4)<-.0]
    n=len(X)-1; mesh([(x,-1.4+3.3*j/10,.01*fbm(x,j,2)) for j in range(11) for x in X],[(j*(n+1)+i,j*(n+1)+i+1,(j+1)*(n+1)+i+1,(j+1)*(n+1)+i) for j in range(10) for i in range(n)],wa,True)
    for m,f1,f0 in((warm,lambda x:0,lambda x:max(th(x),bed(x,-1.4))),(cold,lambda x:max(th(x),bed(x,-1.4)),lambda x:bed(x,-1.4))): v=[]; [v.extend([(x,-1.41,f1(x)),(x,-1.41,f0(x))]) for x in X]; mesh(v,[(2*i,2*i+1,2*i+3,2*i+2) for i in range(n)],m)
    y=-1.6; og=mat('f0761e',emit=.1); bl=mat('7fd0ff',emit=.35); arrow((-.2,y,-.2),(1.4,y,-.2),.055,og); arrow((1.9,y,-.24),(3.5,y,-.24),.055,og); curve_arrow([(3.3,y,-1.55),(1.3,y,-1.7),(-.3,y,-1.55),(-1.05,y,-.95),(-1.3,y,-.18)],.075,bl)
    wi=mat('ffffff',emit=.35,alpha=.95); fx,fy=2.6,-1.2; mesh([(fx-.2,fy,.06),(fx+.2,fy,.06),(fx+.2,fy+1.7,.06),(fx+.55,fy+1.7,.06),(fx,fy+2.9,.06),(fx-.55,fy+1.7,.06),(fx-.2,fy+1.7,.06)],[(0,1,2,6),(5,3,4)],wi,False); gr=mat('35b04a',emit=.15); rng=random.Random(5)
    for _ in range(160): ball(rng.uniform(.02,.045),(rng.uniform(-1.4,.35),rng.uniform(-1.45,1.4),rng.uniform(-.06,.05)),gr)
    fs=mat('c9d6e2',metal=.5,rough=.3)
    for i in range(14): x,z=-.55+rng.uniform(-.45,.5),-.62+rng.uniform(-.25,.25); blob([((x,-1.5,z),(.085,.03,.036))],fs,.01,2); cone((x+.14,-1.5,z),(x+.07,-1.5,z),.035,.004,fs)
    for _ in range(40): ball(.016,(rng.uniform(.2,4.1),-1.43,rng.uniform(-2.0,-.8)),mat('c9c2b0') if 0 else G.setdefault('bit',mat('d8d2c2')))
    wb=mat('ffffff'); [tube([(x-.16,.3,z+.07),(x-.07,.3,z+.1),(x,.3,z),(x+.07,.3,z+.1),(x+.16,.3,z+.07)],.016,mat('3a4452')) for x,z in((-.9,1.35),(-.45,1.55))]
    P.update(wind=(2.6,.2,.06),off=(1.9,y,-.2),up=(.6,y,-1.62),pl=(-.6,0,0),warm=(3.7,-1.4,-.25),cold=(3.2,-1.4,-1.1),land=(-3.3,-1.4,-.5)); cam((0,-14,5.2),(0,0,-.55),9.2)
if K=='polyp':
    day(.8,2.3); lim=mat('f6f2e6',rough=.9); lim2=mat('ddd4bd',rough=.9); body=mat('f2b48c',alpha=.62,rough=.35); ins=mat('f7cfae',rough=.5); al=mat('a8661c',rough=.35); wh=mat('ffffff',emit=.3); rng=random.Random(7)
    def one(cx,s,cutaway):
        R=1.0*s; N=72; a0=-math.pi/2-.95; a1=-math.pi/2+.95
        ang=[a1+(2*math.pi-1.9)*i/N for i in range(N+1)] if cutaway else [2*math.pi*i/N for i in range(N+1)]
        def wall(r0,z0,r1,z1,m,sm=True): v=[]; [v.extend([(cx+r0*math.cos(a),r0*math.sin(a),z0),(cx+r1*math.cos(a),r1*math.sin(a),z1)]) for a in ang]; mesh(v,[(2*i,2*i+1,2*i+3,2*i+2) for i in range(N)],m,sm)
        wall(R*1.0,-2.0,R*1.0,-.3,lim); wall(R*.84,-.35,R*.84,-.3,lim); wall(R*1.0,-.3,R*.84,-.3,lim,False)
        for zf in(-2.0,-1.62,-1.28,-.95): mesh([(cx,0,zf)]+[(cx+R*math.cos(a),R*math.sin(a),zf) for a in ang],[(0,i+1,i+2) for i in range(N)],lim2 if zf<-.96 else lim)
        for i in range(24):
            a=i/24*2*math.pi
            if cutaway and abs((a+math.pi/2+math.pi)%(2*math.pi)-math.pi)<.97: continue
            c,d=math.cos(a),math.sin(a); mesh([(cx+R*c,R*d,-.95),(cx+R*.45*c,R*.45*d,-.95),(cx+R*.5*c,R*.5*d,-.62),(cx+R*c,R*d,-.3)],[(0,1,2,3)],lim2)
        if cutaway:
            for a in(a0,a1):
                c,d=math.cos(a),math.sin(a); q=lambda r,z:(cx+r*c,r*d,z); mesh([q(R,-2),q(R*.84,-2),q(R*.84,-.3),q(R,-.3)],[(0,1,2,3)],lim)
                # tissue section
                pts=[q(R*.86,-.55),q(R*.9,1.0),q(R*.62,1.18),q(R*.2,1.1),q(R*.16,.55),q(R*.24,.55),q(R*.3,.95),q(R*.62,1.0),q(R*.72,.9),q(R*.7,-.42),q(R*.0,-.6),q(R*.0,-.75)]; mesh(pts,[(0,1,8,9),(1,2,7,8),(2,3,6,7),(3,4,5,6),(0,9,10,11)],mat('f08f62',rough=.5))
                for _ in range(22): t=rng.random(); ball(.045,V(q(R*.79,-.4+1.35*t))+V((0,-.03,0)),al)
        wall(R*.86,-.55,R*.9,1.0,body); wall(R*.9,1.0,R*.62,1.2,body); wall(R*.62,1.2,R*.2,1.1,body)
        if cutaway: wall(R*.7,-.42,R*.72,.9,ins); wall(R*.2,1.1,R*.18,.55,ins)
        for i in range(12):
            a=i/12*2*math.pi+.13
            if cutaway and abs((a+math.pi/2+math.pi)%(2*math.pi)-math.pi)<.8: continue
            c,d=math.cos(a),math.sin(a); p=[(cx+R*.75*c,R*.75*d,1.05),(cx+R*1.1*c,R*1.1*d,1.45),(cx+R*1.35*c,R*1.35*d,1.95),(cx+R*(1.38+.12*math.sin(i*2))*c,R*1.4*d,2.35)]; taper(p,.15*s,.055*s,mat('f0a077',alpha=.85,rough=.35) if i%2 else G.setdefault('tn',mat('f3b189',alpha=.85,rough=.35)))
            for j,(x,y_,z) in enumerate([V(p[1]).lerp(V(p[2]),t) for t in(0,.5,1)]+[V(p[2]).lerp(V(p[3]),.5)]): ball(.04*s,(x+rng.uniform(-.05,.05),y_-.1*s,z),al)
            for e in range(6): u=rng.uniform(0,6.28); ball(.026*s,V(p[3])+V((.055*s*math.cos(u),-.03,.055*s*math.sin(u))),wh)
            if i==11: P['tent']=p[2]; P['tip']=p[3]
    one(0,1.25,True); one(-3.1,.95,False); one(3.1,.95,False)
    for s in(-1,1): blob([((s*1.72,.1,-.42),(.6,.55,.11))],body,.04)
    sk=MUD('ece3cc',.6); land(-4.4,4.4,-1.3,1.3,lambda x,y:-2.0+.04*fbm(x,y,2),sk,[(lambda x,y:-2.35,sk)],100,20)
    for x in(3.5,2.9,2.3): arrow((x+.6,.3,3.5),(x,.3,2.75),.04,mat('ffc02a',emit=.6))
    sh=mat('e0603c',rough=.4); taper([(-1.9,-.9,2.5),(-1.72,-.9,2.6),(-1.55,-.9,2.5),(-1.5,-.9,2.35)],.07,.025,sh); [tube([(-1.85+.07*i,-.92,2.5),(-1.88+.07*i,-.95,2.32)],.008,sh) for i in range(5)]
    P.update(mouth=(0,-.25,1.38),stom=(0,-.3,.2),alg=(-.72,-.75,.3),cup=(.75,-.95,-.45),floors=(.0,-.6,-1.35),skel=(-3.1,-.9,-1.3)); P['mouth']=(0,0,1.15); cam((0,-14,4.6),(0,0,.52),9.4)
if K=='heights':
    day(.72,2.6); k=1/2.45; zb=-5.9*k; rng=random.Random(4)
    mk=lambda x,y:zb+10.2*k*math.exp(-(math.hypot((x-2.35),(y-.55)*1.1)/1.02)**1.45); 
    def hr(x,y):
        land_=.06; ev=(8.85*k)*math.exp(-(math.hypot(x+2.65,(y-.55)*1.1)/.74)**1.25); dm=(5.61*k)*math.exp(-(math.hypot(x+.55,(y-.55)*1.1)/.50)**1.3); r=max(ev,dm)+.35*math.exp(-((x+3.9)/.5)**2); return (land_+r*(1+.07*fbm(x,y,2.6,5)))
    g=lambda x,y:hr(x,y)*smooth(.62,.35,x)+ (mk(x,y)+.03*fbm(x,y,2,2))*smooth(.35,.95,x) if x>.35 else hr(x,y)
    col=hmat([(-2.5,'6b6f7a'),(-.05,'7d7467'),(.05,'8fbf57'),(.5,'7d9a50'),(1.0,'8d7a62'),(1.75,'8a7f78'),(2.1,'ffffff'),(3.7,'ffffff')],2,-2.5,3.7,.25)
    land(-4.5,4.5,0,2.0,g,col,[(lambda x,y:-2.75,ROCK('9a7a62'))],300,80); water(.45,4.5,0,2.0,0,g,'3aa6d6','1670aa',140,.68)
    rd=mat('d8342a',emit=.15); y=-.15
    for x,a,b in((2.35,zb,mk(2.35,.55)),(-2.65,0,8.85*k),(-.55,0,5.61*k)): arrow((x,y,(a+b)/2),(x,y,b),.03,rd); arrow((x,y,(a+b)/2),(x,y,a),.03,rd)
    dash([(-4.5,-.08,0),(4.5,-.08,0)],.016,mat('ffffff',emit=.5)); P.update(mk=(2.35,y,4.2*k),ev=(-2.65,y,8.85*k),dm=(-.55,y,5.61*k),sl=(1.25,-.08,0),mkm=(2.35,y,-1.0),evm=(-2.65,y,1.6),dmm=(-.55,y,.9),fl=(3.9,0,-2.4)); cam((0,-14,1.6),(0,0,.55),9.4)
if K=='drift':
    day(.75,2.7,(-6,-5,10)); gx=-1.35; line=lambda x:(.35-.95*smooth(-4.4,0,-x-0)*0)+( -.75*smooth(gx+2.6,gx+.15,x) if x>gx else .62*smooth(gx-2.6,gx-.1,x)); 
    h=lambda x,y:.16*(y-line(x)*(1-smooth(.75,1.35,y)))+ (.35*smooth(1.35,2.3,y)*(1+.35*fbm(x,y,1.6,2))) ; top=MUD('f2dba2',.5); land(-4.4,4.4,-2.3,2.5,lambda x,y:max(-.5,h(x,y)),top,[(lambda x,y:-.62,SOIL('dcb878'))],200,110)
    gr=GRASS('7fae50'); mesh([(x,1.75+.12*math.sin(x*2.3)+j*(.75-.12*math.sin(x*2.3)),h(x,1.75+.12*math.sin(x*2.3)+j*(.75-.12*math.sin(x*2.3)))+.02) for j in(0,.33,.66,1) for x in[-4.4+.1*i for i in range(89)]],[(j*89+i,j*89+i+1,(j+1)*89+i+1,(j+1)*89+i) for j in range(3) for i in range(88)],gr,True)
    water(-4.4,4.4,-2.3,2.0,0,h,'4fb6dc','1670aa',180,.8); wh=mat('ffffff',rough=.9,emit=.2)
    for d in(.25,.8,1.4,2.0,2.6):
        w_=max(0,1-d/1.5); f=lambda x:line(x)*w_-d+.16*(x-4.4)*min(1,d/1.2)
        for lo,hi in((-4.35,gx-.2),(gx+.2,4.35)):
            pts=[(x,f(x),.035) for x in[lo+(hi-lo)*i/50 for i in range(51)] if -2.25<f(x)<line(x)-.1]
            if len(pts)>3: tube(pts,.04 if d>.3 else .03,wh)
    st=ROCK('7d7a78',1.2); rng=random.Random(3)
    for i in range(60): yy=1.25-2.55*i/59; rock(rng.uniform(.13,.2),(gx+rng.uniform(-.1,.1),yy,max(.0,h(gx+.2,yy))+rng.uniform(.0,.14)),st)
    og=mat('f0761e',emit=.1); bl=mat('1f6fd0',emit=.1); b0=lambda x:line(x)-.05; x=4.0
    for i in range(6):
        a=V((x,b0(x)-.12,h(x,b0(x)-.12)+.1)); b=V((x-.42,b0(x)+.55,h(x-.42,b0(x)+.55)+.1)); c=V((x-.47,b0(x-.47)-.12,h(x-.47,b0(x-.47)-.12)+.1)); arrow(a,b,.035,og); arrow(b,c,.03,bl); ball(.07,b,mat('ffffff') if 0 else G.setdefault('gr',mat('b5651d'))); P[f'z{i}']=b; P[f'y{i}']=(b+c)/2; x-=.5
    house(-2.35,1.45,h(-2.35,1.45),.42); arrow((3.6,1.45,h(3.6,1.45)+.25),(.3,1.45,h(.3,1.45)+.25),.07,mat('c9581c'))
    P.update(wave=(2.6,line(2.6)-1.9,.04),wall=(gx,-1.1,.15),wide=(gx+.75,.5,h(gx+.7,.5)),thin=(gx-.9,1.2,.1),way=(1.9,1.45,h(1.9,1.45)+.25)); cam((0,-10,10),(0,.1,0),9.3)
if K=='twoice':
    day(.72,2.7); rng=random.Random(8); sn=SNOW(); ic=mat('7fc0ea',rough=.25); rkf=lambda x,y=0:-2.3+2.1*smooth(1.9,4.3,x)+.05*fbm(x,y,1.5,2); land(-4.5,4.5,0,1.9,rkf,ROCK('8b8884'),[(lambda x,y:-2.65,ROCK('8b8884'))],160,40); water(-4.5,4.5,0,1.9,0,rkf,'3aa6d6','0f5a96',160,.62)
    gt=lambda x,y=0:.18+1.35*smooth(1.75,4.4,x)**1.2+.03*fbm(x,y,3,4)-(.14*max(0,math.sin(x*14))**10 if x<3.2 else 0); gb=lambda x:max(rkf(x),-1.25+.0) if x<3.1 else rkf(x); X=[1.72+2.78*i/120 for i in range(121)]
    mesh([(x,1.9*j/14,gt(x,1.9*j/14)) for j in range(15) for x in X],[(j*121+i,j*121+i+1,(j+1)*121+i+1,(j+1)*121+i) for j in range(14) for i in range(120)],sn,True)
    def st(f1,f0,m): v=[]; [v.extend([(x,-.02,f1(x)),(x,-.02,f0(x))]) for x in X]; mesh(v,[(2*i,2*i+1,2*i+3,2*i+2) for i in range(120)],m)
    st(gt,lambda x:gt(x)-.12,mat('e6eef6')); st(lambda x:gt(x)-.12,gb,ic); mesh([(1.72,-.02,gt(1.72)),(1.72,1.9,gt(1.72)),(1.72,1.9,-1.25),(1.72,-.02,-1.25)],[(0,1,2,3)],ic)
    for q in(.3,.55,.8): tube([(x,-.04,gt(x)*(1-q)+gb(x)*q) for x in X],.009,mat('3f86c4'))
    # iceberg: one tenth of its area above water
    b=[(-.62,0),(-.42,.12),(-.2,.19),(.02,.34),(.2,.17),(.5,.1),(.66,0)]; u=[(.9,-.3),(.95,-.85),(.55,-1.45),(.05,-1.95),(-.45,-1.6),(-.85,-.95),(-.86,-.3)]; cx=.35
    def solid(pts,y0,y1,m): n=len(pts); import bmesh; bm=bmesh.new(); A=[bm.verts.new((cx+x,y0,z)) for x,z in pts]; B_=[bm.verts.new((cx+x*.8,y1,z*.85)) for x,z in pts]; bm.faces.new(A); bm.faces.new(B_[::-1]); [bm.faces.new((A[i],B_[i],B_[(i+1)%n],A[(i+1)%n])) for i in range(n)]; bmesh.ops.recalc_face_normals(bm,faces=bm.faces); me=bpy.data.meshes.new('b'); bm.to_mesh(me); o=bpy.data.objects.new('b',me); S.collection.objects.link(o); me.materials.append(m); return o
    ar=lambda p:abs(sum(p[i][0]*p[(i+1)%len(p)][1]-p[(i+1)%len(p)][0]*p[i][1] for i in range(len(p))))/2; kk=ar([(-.62,0),(.66,0)]+u)/9/ar(b); b=[(x,z*kk) for x,z in b]; print('BERG',kk); solid(b,-.05,.3,mat('ffffff',rough=.5,emit=.1)); solid([(-.62,0),(.66,0)]+u,-.05,.3,mat('a5dcf7',rough=.2,emit=.05))
    # sea ice
    flo=mat('d3e6f4',rough=.6); 
    for x0,x1 in((-4.48,-3.35),(-3.3,-2.2),(-2.15,-1.5)): box(((x0+x1)/2,.93,.0),(x1-x0,1.94,.15),flo,bevel=.02); box(((x0+x1)/2,-.045,.0),(x1-x0-.02,.01,.15),G.setdefault('ed',mat('ffffff',emit=.1)))
    for x,y,r in((-1.15,.4,.2),(-1.2,.95,.24),(-1.1,1.5,.2),(-.85,.7,.13)): cone((x,y,-.05),(x,y,.06),r,r*.95,flo)
    br=mat('ffffff',emit=.35)
    for _ in range(70): ball(.022,(rng.uniform(-4.3,-1.6),-.06,-.15-1.25*rng.random()**1.5),br)
    for x in(-3.9,-3.0,-2.1): curve_arrow([(x,-.1,-.2),(x+.03,-.1,-.6),(x,-.1,-1.15)],.03,br)
    pb=mat('fbf3da',rough=.8); px,py,pz=-3.0,.7,.08; blob([((px,py,pz+.33),(.33,.15,.17)),((px-.3,py,pz+.4),(.13,.1,.1)),((px-.42,py,pz+.37),(.09,.06,.05))]+[((px+dx,py+dy,pz+.14),(.055,.055,.17)) for dx in(-.2,.24) for dy in(-.07,.07)],pb,.02,4); ball(.018,(px-.5,py-.02,pz+.38),mat('1a1410'))
    P.update(gl=(3.4,0,gt(3.4)-.5),berg=(cx,0,-.95),tip=(cx+.02,0,.34),ice=(-2.0,0,.08),salt=(-3.45,-.1,-.8),sea=(-1.0,0,-1.9),rock=(3.9,0,-1.6)); cam((0,-14,3.2),(0,0,-.32),9.3)
if K=='vent':
    day(.62,2.3); rng=random.Random(6); g=lambda x,y:-.2+.16*fbm(x,y,1.1,3)+.1*abs(math.sin(x*3.1+y)); bas=ROCK('5d6473'); land(-4.3,4.3,0,1.9,g,ROCK('4a505e'),[(lambda x,y:-1.9,bas),(lambda x,y:-2.9,ROCK('7a5f58'))],200,60)
    for _ in range(46): x,y=rng.uniform(-4.1,4.1),rng.uniform(.1,1.8); (blob([((x,y,g(x,y)+.03),(rng.uniform(.12,.24),.14,.1))],G.setdefault('pil',mat('3d4350',rough=.5)),.03) if abs(x)>.75 else None)
    dk=mat('20242e'); [tube([(x+.07*math.sin(z*7+x*3),-.02,-.25-z) for z in[.08*i for i in range(21)]],.018,dk) for x in(-3.9,-3.3,-2.7,-2.1,2.1,2.7,3.3,3.9)]
    blob([((0,-.02,-2.45),(1.9,.2,.3))],LAVA(1.1),.05); ch=mat('e0452c',emit=.5); tube([(.05*math.sin(z*4),-.03,-2.1+z) for z in[.1*i for i in range(21)]],.17,ch)
    def grad(p):
        c=['3fa0f0','6f7fe0','a05fc0','d0507a','e0452c']; q=[V(a) for a in p]; out=[]; e=[q[0]*2-q[1]]+q+[q[-1]*2-q[-2]]
        for i in range(1,len(e)-2):
            for k in range(10): t=k/10; a,b,c_,d=e[i-1:i+3]; out.append(.5*((2*b)+(c_-a)*t+(2*a-5*b+4*c_-d)*t*t+(3*b-a-3*c_+d)*t**3))
        out.append(q[-1]); n=len(out); [tube(out[j*(n-1)//5:(j+1)*(n-1)//5+1],.055,mat(c[j],emit=.35)) for j in range(5)]; cone(out[-1],out[-1]+(out[-1]-out[-2]).normalized()*.25,.15,0,mat(c[-1],emit=.35))
    for s in(-1,1): grad([(s*3.3,-.1,.55),(s*3.3,-.1,-.7),(s*2.8,-.1,-1.6),(s*1.6,-.1,-1.95),(s*.42,-.1,-1.75)]); grad([(s*2.1,-.1,.5),(s*2.1,-.1,-.6),(s*1.6,-.1,-1.3),(s*.42,-.1,-1.25)])
    gd=mat('f0c030',metal=.7,rough=.3); [ball(.03,(rng.choice((-1,1))*rng.uniform(.17,.26),-.15,rng.uniform(-1.8,-.1)),gd) for _ in range(46)]
    cm=ROCK('6b5a50',1.3)
    for x,y,hh,r in((0,.3,1.75,.34),(-.38,.45,1.15,.26),(.4,.5,1.35,.27)): [blob([((x+rng.uniform(-.05,.05),y,-.1+hh*i/6),(r*(1.15-.07*i),r*(1.1-.07*i),.22))],cm,.04,3) for i in range(7)]
    for i in range(6): cloud((.05+.16*i,.35,1.85+.34*i),(.26+.11*i,.25+.06*i,.26),['2a2c33','33363e','3d4049','484b55','555863','636672'][i],14,i+2,False,1,0)
    wt,rt=mat('fbf7ee'),mat('d8342a')
    for cx in(-1.35,1.3):
        for _ in range(15): x=cx+rng.uniform(-.4,.4); y=rng.uniform(.05,.6); hh=rng.uniform(.45,.85); dx=rng.uniform(-.15,.15); taper([(x,y,-.15),(x+dx*.5,y,hh*.5),(x+dx,y,hh)],.04,.045,wt); taper([(x+dx,y,hh),(x+dx*1.2,y,hh+.16)],.05,.03,rt)
    for x,y in((-.75,-.05),(.8,-.05),(2.4,.3)): blob([((x,y,.0),(.13,.09,.06))],wt,.02); [tube([(x,y,.0),(x+s*.15,y-.02,.07),(x+s*.22,y-.03,-.04)],.014,wt) for s in(-1,1)]
    P.update(down=(3.3,-.1,-.7),mag=(0,-.2,-2.45),rise=(0,-.2,-1.0),tower=(.35,.3,.9),plume=(.75,.3,3.1),worm=(-1.35,.3,.8),bas=(-2.75,0,-1.15)); cam((0,-14,3.2),(0,0,.52),9.0)
done()
