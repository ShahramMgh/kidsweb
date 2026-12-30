from lib import *
import __main__ as C  # helpers from creatures.py

def strands(m, V, N, W, pick, L, base, tip, r=.045, seed=3, n=600, flow=(0,-1,0), mat='fur'):
    R=np.random.RandomState(seed); p=np.clip(pick(V,N),0,1); p=p/p.sum()
    ids=R.choice(len(V),n,p=p); nr=N[ids]; f=np.array(flow,float); l=np.array([L(v) for v in V[ids]])*R.uniform(.7,1.25,n); l=l[:,None]
    d1=unit(nr*.55+f*.7+R.normal(size=(n,3))*.12); d2=unit(nr*.12+f+R.normal(size=(n,3))*.16); q0=V[ids]-nr*.03; q1=q0+d1*l*.45; q2=q1+d2*l*.55
    side=unit(np.cross(d1,nr+R.normal(size=(n,3))*.05)); out=unit(np.cross(side,d1)); VV=[]; NN=[]
    for c,w in ((q0,r),(q1,r*.8),(q2,.003)): # three rings of four: a flat, tapering lock
        for x,y in ((1,0),(0,.5),(-1,0),(0,-.5)): VV.append(c+side*w*x+out*w*y); NN.append(unit((side*x+out*y*2)*.5+nr*.7))
    VV=np.stack(VV,1).reshape(-1,3); NN=np.stack(NN,1).reshape(-1,3); base_i=np.array([t for k in (0,4) for j in range(4) for t in ((k+j,k+(j+1)%4,k+4+(j+1)%4),(k+j,k+4+(j+1)%4,k+4+j))]); II=(base_i[None]+12*np.arange(n)[:,None,None]).reshape(-1,3); I0=II.copy(); fn=np.cross(VV[II[:,1]]-VV[II[:,0]],VV[II[:,2]]-VV[II[:,0]]); 
    if (fn*NN[II[:,0]]).sum()<0: II=II[:,::-1]
    t=np.tile(np.repeat([0,.5,1.],4),n); tone=np.repeat(R.uniform(.75,1.25,n),12)[:,None]; CC=mix(np.broadcast_to(hexc(base)*.55,(len(t),3)),hexc(tip)*tone,t); src=np.repeat(ids,12)
    m.add((VV,NN,II),np.clip(CC,0,1),mat,w={k:w[src] for k,w in W.items()})

def mammoth():
    m=Model('mammoth'); S=Sculpt(.032,(-1.95,-.1,-1.05),(2.9,3.3,1.05)); b,d='#8a5433','#4d2c1a'
    S.chain([(-1.5,1.25,0,.2),(-1.15,1.5,0,.55),(-.5,1.72,0,.72),(.2,1.95,0,.78),(.75,2.05,0,.62),(1.1,2.05,0,.44)],.14,.88); S.ell((.35,2.5,0),(.5,.32,.34),.25)
    S.chain([(1.15,2.2,0,.44),(1.45,2.2,0,.42),(1.65,2.0,0,.33)],.16,.9); S.ell((1.3,2.66,0),(.3,.3,.28),.16); S.chain([(1.62,2.0,0,.27),(1.86,1.62,0,.2),(1.95,1.15,0,.155),(1.93,.7,0,.12),(2.05,.42,0,.095),(2.22,.36,0,.075)],.12)
    S.ell((1.12,2.18,.45),(.2,.26,.06),.06,ry=-.5,mir=True)
    H=((-.95,1.45,.36),(-.72,.86,.4),(-.92,.42,.4),(-.88,.08,.4)); Fr=((.7,1.5,.38),(.58,.86,.42),(.7,.42,.42),(.73,.08,.42)); C.quad_leg(S,'h',*H,(.42,.27,.21,.22)); C.quad_leg(S,'f',*Fr,(.4,.27,.21,.23)); S.apply(lambda P,q:q-.03*(fbm(P*(1,.5,1),5.)-.5), .1); S.soften(1)
    C.spine(m,['pelvis','chest','head'],[(-.8,1.6,0),(.35,1.95,0),(1.1,2.2,0)]); m.tail['head']=(1.5,2.4,0); C.spine(m,['k1','k2','k3','k4'],[(1.68,1.92,0),(1.88,1.5,0),(1.95,1.05,0),(1.94,.65,0)],'head'); m.tail['k4']=(2.22,.36,0); m.joint('t1','pelvis',(-1.55,1.45,0),(-1.7,.8,0)); C.leg(m,'h','pelvis',*H,(-.6,.05,.4)); C.leg(m,'f','chest',*Fr,(1.02,.05,.42))
    for s,L in ((1,'L'),(-1,'R')): m.joint('ear'+L,'head',(1.2,2.3,.38*s),(1.0,2.1,.55*s))
    V,N,T=S.mesh(12000); A=ao(V,N,T); W=m.heat(V,T); c=mix(np.broadcast_to(hexc(b)*.55,V.shape),hexc(d)*.7,sst(1.3,.5,V[:,1])*.8+(V[:,0]>1.72)*0)*(1.+.7*(V[:,0]>1.72)*(V[:,1]<1.8))[:,None]*(.7+.6*fbm(V*(1,.3,1),6.))[:,None]*(.45+.55*A)[:,None]; m.add((V,N,T),np.clip(c,0,1),'fur',w=W); X,Y,Z=V.T
    trunk=(X>1.72)&(Y<1.8)
    strands(m,V,N,W,lambda V,N:(~trunk)*sst(-.9,.4,N[:,1]+.8)*(Y>.95),lambda p:.42,b,'#b0764a',.032,3,1300)
    strands(m,V,N,W,lambda V,N:(~trunk)*sst(-.1,-.6,N[:,1])*(Y>.85)*(X<1.3)+(~trunk)*(np.abs(Z)>.38)*(Y>.95)*(Y<1.6)*.8,lambda p:.62,d,'#7d4a2b',.036,5,950)
    strands(m,V,N,W,lambda V,N:(Y<.95)*(Y>.3)*(X<1.4)*1.,lambda p:.24,d,'#6b3f26',.028,7,420); strands(m,V,N,W,lambda V,N:sst(2.62,2.85,Y)*1.,lambda p:.34,d,'#8a5433',.03,9,260,(-.4,-.55,0))
    m.add(loft([(-1.55,1.45,0,.05),(-1.68,1.1,0,.04),(-1.72,.75,0,.05),(-1.7,.5,0,.01)],6,3),d,'fur','t1')
    for s in (1,-1): m.add(loft([(1.58,1.86,.22*s,.095),(1.8,1.45,.36*s,.092),(2.2,1.1,.5*s,.08),(2.62,1.2,.46*s,.062),(2.75,1.6,.3*s,.042),(2.6,1.95,.16*s,.008)],12,7),'#f3e6c8','gloss','head')
    m.eye((1.5,2.26,.345),.052,'head',iris='#4a2a16',skin=d); C.toes(m,H[3],.22,'hD','#cdb894'); C.toes(m,Fr[3],.23,'fD','#cdb894'); m.extra={'legs':[['hA','hB','hC','hD',1],['fA','fB','fC','fD',-1]],'tail':['t1'],'neck':['head'],'trunk':['k1','k2','k3','k4']}; return m

def finsheet(m, f, nu, nv, c0, c1, bone, w=None, rays=0, mat='skin'):
    g,c,u,v=C.sheet(f,nu,nv,lambda u,v,P:mix(np.broadcast_to(hexc(c0),P.shape),hexc(c1),v)*(1-.22*(rays>0)*(.5+.5*np.sin(u*rays)))[:,None]); m.add(g,np.clip(c,0,1),mat,bone if w is None else None,None if w is None else w(g[0],u,v))

def ichthyo():
    m=Model('ichthyo'); S=Sculpt(.026,(-2.5,-1.0,-.95),(2.4,.95,.95)); S.chain([(-2.2,.06,0,.07),(-1.7,.05,0,.13),(-1.1,.02,0,.3),(-.3,0,0,.47),(.5,0,0,.5),(1.05,.03,0,.36),(1.35,.05,0,.27)],.1,.76); S.chain([(1.3,.06,0,.27),(1.55,.02,0,.16),(1.85,-.02,0,.085),(2.25,-.04,0,.045)],.08,.8); S.apply(lambda P,d:-smin(-d,np.maximum(np.maximum(np.abs(P[...,1]+.035)-.006,1.48-P[...,0]),np.abs(P[...,2])-.4),.012))
    S.ell((-.05,.55,0),(.17,.42,.04),.12,rz=.75); S.ell((-2.38,.38,0),(.13,.5,.03),.06,rz=.45); S.ell((-2.36,-.3,0),(.13,.5,.03),.06,rz=-.45); S.ell((.62,-.52,.5),(.2,.42,.045),.08,rz=-.5,rx=-.75,mir=True); S.ell((-1.05,-.36,.28),(.12,.24,.035),.06,rz=-.5,rx=-.7,mir=True); S.soften(1)
    C.spine(m,['body','s1','s2','s3'],[(.4,0,0),(-.4,0,0),(-1.1,.02,0),(-1.75,.05,0)]); m.tail['s3']=(-2.4,.05,0); m.joint('head','body',(1.05,.04,0),(2.2,0,0))
    for s,L in ((1,'L'),(-1,'R')): m.joint('fin'+L,'body',(.68,-.28,.3*s),(.55,-.8,.75*s))
    C.finish(m,S,lambda P,N:C.skin(P,N,'#3f6f8f','#dfe9e6','#1f4258',2.4,.7,(.05,-.45)),13000); m.eye((1.36,.12,.17),.085,'head',iris='#e8c04a',skin='#1f4258',out=(.1,.1,1),lid=False,iris_a=.95)
    m.extra={'swim':['s1','s2','s3']}; return m

def ichthyobone():
    m=Model('ichthyobone'); W='#ffffff'; R=np.random.RandomState(2)
    for i in range(34):
        x=1.0-i*.093; y=.1-(.10*(i-28)*.35 if i>28 else 0); r=.07-i*.0014; V,N,T=loft([(x+.034,y,0,r),(x+.012,y,0,r*.72),(x-.012,y,0,r*.72),(x-.034,y,0,r)],10,1); m.add((V,N,T),W,'bone')
        if i<30: m.add(loft([(x,y+r*.8,0,.026),(x-.04,y+.16,0,.018),(x-.07,y+.25-.004*i,0,.008)],5,2,1.6),W,'bone')
    for i in range(18):
        x=.86-i*.093; s=math.sin((i+2.2)/20.5*math.pi)
        for sd in (1,-1): m.add(loft([(x,.1,.04*sd,.022),(x-.05,.09-.05*s,.24*s*sd,.02),(x-.14,-.16*s,.36*s*sd,.017),(x-.2,-.42*s,.24*s*sd,.012),(x-.22,-.5*s,.1*s*sd,.006)],5,3),W,'bone')
    S=Sculpt(.016,(.85,-.3,-.35),(2.35,.45,.35)); S.chain([(1.05,.1,0,.16),(1.3,.12,0,.235),(1.5,.06,0,.16),(1.8,.0,0,.07),(2.25,-.03,0,.028)],.06,.8); S.chain([(1.1,-.1,.1,.05),(1.5,-.12,.07,.045),(1.85,-.075,.03,.03),(2.22,-.075,.01,.02)],.02,1,True); S.ell((1.3,.13,.2),(.115,.115,.12),.02,mir=True,cut=True); S.ell((1.1,.16,.15),(.05,.07,.08),.02,mir=True,cut=True); S.ell((1.55,.09,.12),(.06,.025,.05),.02,mir=True,cut=True); S.apply(lambda P,d:d+.01*(fbm(P,9.)-.5), .1); V,N,T=S.mesh(6000); m.add((V,N,T),np.clip(np.ones(V.shape)*(.35+.65*ao(V,N,T,30,.4))[:,None],0,1),'bone')
    for sd in (1,-1):
        for i in range(14): a=i/14*2*math.pi; m.add(ball((1.3+math.cos(a)*.083,.13+math.sin(a)*.083,.175*sd),(.024,.024,.012),5,7),W,'bone')
        for i in range(24): m.add(loft([(1.56+i*.028,-.012-.0008*i,.045*sd*(1-i/30),.008),(1.56+i*.028,-.05,.045*sd*(1-i/30),.001)],4,1),W,'bone')
        for (fx,fy,k,nr) in ((.62,-.42,1,8),(-.72,-.36,.62,6)):
            for r in range(nr):
                for c in range(4):
                    q=.052*k*(1-r*.09); m.add(ball((fx-r*.075*k+(c-1.5)*.095*k*(1-r*.05),fy-r*.085*k-(c-1.5)*.05*k,(.2+.02*r)*sd),(q,q*.86,q*.5),5,7),W,'bone')
        m.add(loft([(.72,-.1,.2*sd,.045),(.66,-.36,.2*sd,.05)],7,2),W,'bone')
    for s in (1,-1):
        for i in range(7): x=-2.12-i*.035; m.add(loft([(x,.02+s*.05,0,.016),(x-.1-.02*i,.02+s*(.2+i*.065),0,.006)],5,1),W,'bone')
    return m

def fish(name, base, belly, paintf, deep=1., fin='#ff8a1f', edge='#20130c'):
    m=Model(name); C.spine(m,['body','s1','tail'],[(.12,0,0),(-.14,0,0),(-.36,0,0)]); m.tail['tail']=(-.6,0,0)
    xs=np.linspace(-.47,.47,120); kx=[-.47,-.4,-.3,-.18,-.02,.14,.28,.38,.44,.47]; from_r=lambda k:np.interp(xs,kx,k); sm=lambda r:np.convolve(np.pad(r,4,'edge'),np.ones(9)/9,'valid'); ry=sm(from_r([.05,.055,.1*deep,.165*deep,.215*deep,.21*deep,.155*deep,.095*deep,.055,.012])); rz=sm(from_r([.02,.024,.05,.082,.108,.112,.09,.06,.036,.01])); sg=24; V=[];I=[]
    for i,x in enumerate(xs):
        for j in range(sg): t=j/sg*2*math.pi; V.append((x,ry[i]*math.cos(t),rz[i]*math.sin(t)))
    for i in range(len(xs)-1):
        for j in range(sg): q=i*sg+j; w=i*sg+(j+1)%sg; I+=[(q,w,w+sg),(q,w+sg,q+sg)]
    for r,x in ((0,-.475),(len(xs)-1,.475)): k=len(V); V.append((x,0,0)); I+=[((k,r*sg+(j+1)%sg,r*sg+j) if r==0 else (k,r*sg+j,r*sg+(j+1)%sg)) for j in range(sg)]
    V,N,T=fix(np.array(V),np.array(I)); X=V[:,0]; w0=sst(-.12,.1,X); w2=sst(-.24,-.4,X); W={'body':w0,'s1':(1-w0)*(1-w2),'tail':w2}; c=mix(np.broadcast_to(hexc(base),V.shape),hexc(belly),sst(-.1,-.8,N[:,1])*.5); m.add((V,N,T),np.clip(paintf(V,c)*(.72+.28*sst(-.9,.3,N[:,1]))[:,None],0,1),'gloss',w=W); d=deep
    finsheet(m,lambda u,v:(-.42-.24*v*(1-.35*np.sin(u*math.pi)),(u-.5)*(.09+.42*v),0*u),13,6,fin,edge if edge else fin,'tail',rays=38)
    finsheet(m,lambda u,v:(.2-.5*u-.08*v,lin3(u,.19*d,.21*d,.07)+v*(.05+.09*np.sin(u*math.pi*.9+.35)),0*u),18,5,fin,edge,'body',lambda P,u,v:{'body':sst(-.25,.05,P[:,0]),'s1':1-sst(-.25,.05,P[:,0])},60)
    finsheet(m,lambda u,v:(-.02-.3*u-.07*v,-lin3(u,.2*d,.16*d,.07)-v*.1*np.sin(u*math.pi*.8+.5),0*u),12,4,fin,edge,'s1',rays=40)
    for s,L in ((1,'L'),(-1,'R')): m.joint('fin'+L,'body',(.16,-.05*d,.1*s),(-.05,-.1,.2*s)); finsheet(m,lambda u,v:(.17-.2*v,-.06*d+(u-.5)*(.03+.17*v),(.1+.10*v)*s),9,5,fin,edge,'fin'+L,rays=30)
    m.eye((.345,.055*d,.062),.036,'body',iris='#20130c',lid=False,out=(.35,.05,1),pupil=.3,iris_a=.85); m.extra={'swim':['s1','tail']}; return m
def lin3(u,a,b,c): return np.interp(u,[0,.4,1],[a,b,c])
def clownfish():
    def p(V,c):
        for x,w in ((.2,.05),(-.06,.055),(-.345,.03)):
            q=np.abs(V[:,0]-x); c=mix(c,hexc('#20130c'),1.*(q<w+.018)); c=mix(c,hexc('#ffffff'),1.*(q<w))
        return c
    return fish('clownfish','#ff7a14','#ffb04a',p)
def tang():
    def p(V,c): # white so the scene can tint it, with a dark swoosh
        q=np.abs(V[:,1]-.1*np.cos(V[:,0]*6)-.02); return mix(c,np.array([.03,.03,.06]),sst(.06,.04,q)*sst(.2,.1,V[:,0])*.9)
    return fish('tang','#ffffff','#ffffff',p,1.28,'#ffffff','#dddddd')

def turtle():
    m=Model('turtle'); S=Sculpt(.024,(-1.0,-.4,-1.35),(1.15,.5,1.35)); S.ell((0,-.02,0),(.64,.13,.52),.06); S.chain([(.5,.0,0,.1),(.72,.05,0,.115),(.92,.06,0,.13)],.08); S.ell((.98,.05,0),(.13,.105,.1),.05); S.chain([(-.55,-.02,0,.05),(-.72,-.03,0,.02)],.04)
    S.chain([(.36,-.02,.3,.09),(.44,-.03,.55,.075),(.42,-.03,.75,.05)],.08,1,True); S.ell((.34,-.03,.86),(.16,.042,.44),.09,ry=-.45,mir=True); S.chain([(-.42,-.02,.22,.07),(-.55,-.03,.42,.045)],.06,1,True); S.ell((-.6,-.04,.5),(.12,.036,.24),.07,ry=-.6,mir=True); S.soften(1); C.spine(m,['body','head'],[(0,0,0),(.6,.03,0)]); m.tail['head']=(1.05,.06,0)
    for s,L in ((1,'L'),(-1,'R')): m.joint('fA'+L,'body',(.4,-.02,.4*s),(.35,-.02,.8*s)); m.joint('fB'+L,'fA'+L,(.33,-.02,.8*s),(.15,-.03,1.2*s)); m.joint('hA'+L,'body',(-.45,-.02,.32*s),(-.7,-.04,.7*s))
    def paint(P,N): a,b=cells(P,9.); e=sst(.03,.16,b-a); return mix(np.broadcast_to(hexc('#e9dfae'),P.shape),mix(np.broadcast_to(hexc('#4d6b3c'),P.shape),hexc('#7d8f4a'),noise(P,5)),e*sst(-.5,.0,N[:,1]))
    C.finish(m,S,paint,9000)
    S=Sculpt(.02,(-.8,-.15,-.68),(.8,.52,.68)); S.ell((0,.06,0),(.66,.3,.54),.05); S.ell((0,.03,0),(.7,.06,.585),.05); S.apply(lambda P,d:np.maximum(d,-.02-P[...,1])); cc=np.array([(x,0,0) for x in (-.42,-.14,.16,.44)]+[(x,0,z*s) for x,z in ((-.42,.3),(-.14,.36),(.16,.36),(.42,.3)) for s in (1,-1)])
    def scute(P):
        d=np.sqrt(((P[...,None,:]-cc)*(1,0,1)) [...,[0,2]]**2 @ np.ones(2)); q=np.sort(d,-1); return q[...,1]-q[...,0],q[...,0]
    S.apply(lambda P,d:d+.02*sst(.05,.0,scute(P)[0])*sst(.62,.5,np.abs(P[...,0])), .1); V,N,T=S.mesh(8000); e,r=scute(V); c=mix(np.broadcast_to(hexc('#2e3a1e'),V.shape),mix(np.broadcast_to(hexc('#8a6a34'),V.shape),hexc('#4f5f2c'),sst(.02,.2,r)*(.6+.5*noise(V,12))),sst(.015,.06,e)); m.add((V,N,T),np.clip(c*(.5+.5*ao(V,N,T))[:,None],0,1),'gloss','body'); m.eye((1.03,.1,.085),.032,'head',iris='#1a120c',skin='#4d6b3c',lid=False); m.extra={'flippers':1}; return m

def butterfly():
    m=Model('butterfly'); S=Sculpt(.009,(-.6,-.15,-.15),(.5,.2,.15)); S.chain([(-.54,-.02,0,.03),(-.35,-.01,0,.055),(-.12,0,0,.06),(.02,.01,0,.08),(.16,.02,0,.085),(.28,.03,0,.05)],.03); S.ell((.33,.035,0),(.065,.06,.065),.02); C.spine(m,['body'],[(0,0,0)]); m.tail['body']=(.3,0,0); V,N,T=S.mesh(3000); c=mix(np.broadcast_to(hexc('#1c1612'),V.shape),hexc('#ffffff'),sst(.62,.72,noise(V,46))*(V[:,0]>-.02)); m.add((V,N,T),c,'skin','body')
    for s in (1,-1): m.add(ball((.355,.05,.045*s),.03,7,10),'#3a2418','gloss','body'); m.add(loft([(.36,.08,.03*s,.007),(.52,.2,.1*s,.005),(.66,.27,.17*s,.005),(.69,.275,.18*s,.014)],5,4),'#1c1612','skin','body')
    R=np.random.RandomState(4)
    def wing(poly, a0, a1, root, veins, s, joint, y):
        poly=np.array(poly,float); an=np.arctan2(poly[:,1],poly[:,0]); rr=np.hypot(poly[:,0],poly[:,1]); o=np.argsort(an); fr=lambda a:np.interp(a,an[o],rr[o])
        def f(u,v): a=a0+(a1-a0)*u; r=fr(a)*v*(1+.018*np.sin(u*46)*v); return root[0]+r*np.cos(a), y+.03*np.sin(v*2.6), (.05+r*np.sin(a))*s
        def col(u,v,P):
            c=mix(np.broadcast_to(hexc('#ff9a1f'),P.shape),hexc('#e0560f'),v*.75); ve=np.min(np.abs(u[:,None]-np.array(veins)),1)*fr(a0+(a1-a0)*u)*v*(a1-a0); c=mix(c,hexc('#17110e'),sst(.022,.012,ve)); ed=np.minimum(u,1-u)*fr(a0+(a1-a0)*u)*v*(a1-a0); c=mix(c,hexc('#17110e'),sst(.05,.035,ed)); c=mix(c,hexc('#17110e'),sst(.80,.84,v+.03*np.sin(u*30))); k=u*24; dot=np.hypot((k-np.floor(k)-.5)*.06,np.minimum(np.abs(v-.88),np.abs(v-.95))*1.); return mix(c,hexc('#ffffff'),sst(.021,.014,dot))
        g,c,u,v=C.sheet(f,97,44,col,.003); m.add(g,np.clip(c,0,1),'wing',joint)
    for s,L in ((1,'L'),(-1,'R')):
        m.joint('w'+L,'body',(.12,.03,.04*s),(.3,.03,.8*s)); m.joint('h'+L,'body',(-.02,.02,.04*s),(-.2,.02,.8*s))
        wing([(.55,.02),(.95,.42),(1.12,.86),(1.02,1.22),(.7,1.2),(.32,.98),(.02,.8),(-.22,.62)],.12,1.86,(.12,),[.14,.3,.46,.6,.74,.88],s,'w'+L,.045); wing([(.2,.62),(-.02,.86),(-.38,.94),(-.72,.78),(-.86,.44),(-.66,.1)],1.32,2.98,(-.02,),[.12,.27,.42,.57,.72,.87],s,'h'+L,.02)
    m.extra={'wings':1}; return m

def caterpillar():
    m=Model('caterpillar'); n=12; X=[(i-5.5)*.19 for i in range(n)]; xs=np.linspace(X[0]-.17,X[-1]+.2,330); q=(xs-X[0])/.19; env=np.sqrt(np.clip(1-((xs-(xs[0]+xs[-1])/2)/((xs[-1]-xs[0])/2))**14,0,1)); rr=np.maximum(env*(.158+.016*np.cos((q)*2*math.pi)*(q<n-1.4)),.004); sg=26; V=[];I=[]
    for i,x in enumerate(xs):
        for j in range(sg): t=j/sg*2*math.pi; V.append((x,rr[i]*math.cos(t),rr[i]*.96*math.sin(t)))
    for i in range(len(xs)-1):
        for j in range(sg): a=i*sg+j; w=i*sg+(j+1)%sg; I+=[(a,w,w+sg),(a,w+sg,a+sg)]
    V,N,T=fix(np.array(V),np.array(I))
    for i,x in enumerate(X): m.joint(f'c{i}',None,(x,0,0))
    q=(V[:,0]-X[0])/.19+.5; f=q-np.floor(q); y,b,w=hexc('#f7d02c'),hexc('#1d1714'),hexc('#fffbea'); c=np.where(((f>.06)&(f<.26))[:,None],b,np.where(((f>.40)&(f<.60))[:,None],y,np.where(((f>.74)&(f<.88))[:,None],b,w))); hd=V[:,0]>X[-1]-.02; c=np.where(hd[:,None],np.where((np.abs(np.arctan2(V[:,2],V[:,1])%.9-.45)>.28)[:,None],y,b),c)
    def wt(V): q=np.clip((V[:,0]-X[0])/.19,0,n-1); k=np.minimum(q.astype(int),n-2); t=sst(0,1,q-k); W={f'c{i}':np.zeros(len(V)) for i in range(n)}; [W[f'c{i}'].__setitem__(k==i,(1-t)[k==i]) for i in range(n)]; [W[f'c{i+1}'].__setitem__(k==i,W[f'c{i+1}'][k==i]+t[k==i]) for i in range(n-1)]; return W
    m.add((V,N,T),np.clip(c*(.62+.38*sst(-1,.2,N[:,1]))[:,None],0,1),'gloss',w=wt(V))
    for i in (1,3,4,5,6,9,10,11):
        for s in (1,-1): m.add(loft([(X[i],-.1,.08*s,.045),(X[i],-.17,.1*s,.036),(X[i]+.02,-.2,.1*s,.03)],7,2),'#1d1714','gloss',f'c{i}')
    for i,l,dx in ((10,.42,.16),(1,.26,-.14)):
        for s in (1,-1): m.add(loft([(X[i],.12,.06*s,.02),(X[i]+dx*.6,.12+l*.6,.12*s,.014),(X[i]+dx*1.4,.12+l,.15*s,.006)],6,4),'#1d1714','gloss',f'c{i}')
    m.eye((X[-1]+.15,.045,.075),.034,'c11',iris='#20130c',lid=False,out=(.9,.15,.5),iris_a=.8); return m

def child():
    m=Model('child'); k=.5; sk='#c98a62'; S=Sculpt(.02,(-.35,-.02,-.75),(.4,1.62,.75))
    # body
    S.chain([(0,.62,0,.15),(0,.78,0,.165),(0,.95,0,.14),(0,1.04,0,.07)],.05,1.12); S.chain([(0,.62,.085,.095),(.012,.36,.1,.075),(0,.12,.1,.062)],.05,1,True); S.ell((.05,.055,.1),(.115,.055,.068),.04,mir=True); S.chain([(0,.97,.14,.06),(.0,.8,.27,.05),(.05,.63,.33,.045)],.05,1,True); S.ell((.065,.585,.34),(.045,.055,.04),.02,mir=True); S.chain([(0,1.0,0,.06),(0,1.12,0,.06)],.03)
    S.ell((0,1.3,0),(.225,.235,.225),.04); S.ell((.03,1.2,0),(.185,.13,.17),.08); S.ell((.225,1.265,0),(.028,.024,.026),.02); S.ell((0,1.28,.225),(.035,.05,.02),.02,mir=True); S.soften(1)
    C.spine(m,['hips','spine','head'],[(0,.62,0),(0,.78,0),(0,1.1,0)]); m.tail['head']=(0,1.5,0)
    for s,L in ((1,'L'),(-1,'R')): m.joint('armA'+L,'spine',(0,.97,.14*s)); m.joint('armB'+L,'armA'+L,(0,.8,.27*s),(.065,.58,.34*s)); m.joint('lA'+L,'hips',(0,.6,.09*s)); m.joint('lB'+L,'lA'+L,(.012,.36,.1*s),(0,.05,.1*s))
    V,N,T=S.mesh(12000); A=ao(V,N,T); W=m.heat(V,T); hd=(V[:,1]>1.06); X,Y,Z=V.T; arm=np.abs(Z)>np.where(Y<.63,.235,np.where(Y<.84,.205,.165+.03*(Y>.9)))
    for n in W: W[n]=np.where(hd,1. if n=='head' else 0.,W[n])
    shirt=(Y>.60)&(Y<1.02)&~(arm&(Y<.80)); pants=(Y<=.60)&(Y>.11)&~arm; shoe=Y<=.11
    c=np.where(pants[:,None],hexc('#34508c'),np.where(shoe[:,None],np.where((Y<.03)[:,None],hexc('#ffffff'),hexc('#d9483a')),hexc(sk))); chk=np.exp(-(((V-(.17,1.215,0))*(1,1,0))**2).sum(1)/.0018-((np.abs(Z)-.12)/.045)**2); c=mix(c,hexc('#e0705a'),chk*.6); c=c*(.55+.45*A)[:,None]
    fs=shirt[T].all(1); 
    for sel,mt,cc in ((~fs,'skin',c),(fs,'shirt',np.ones(V.shape)*(.5+.5*A)[:,None]*(.94+.06*np.sin(Y*150))[:,None])):
        u=np.unique(T[sel]); r=np.zeros(len(V),int); r[u]=np.arange(len(u)); m.add((V[u]+(N[u]*.008 if mt=='shirt' else 0),N[u],r[T[sel]]),np.clip(cc[u],0,1),mt,w={n:w[u] for n,w in W.items()})
    H=Sculpt(.017,(-.35,1.0,-.35),(.35,1.68,.35)); H.ell((-.02,1.335,0),(.247,.245,.247),.02); H.ell((.16,1.17,0),(.21,.2,.24),.03,cut=True); H.ell((.19,1.28,0),(.12,.12,.16),.05,cut=True); H.chain([(.1,1.52,-.1,.06),(.2,1.47,.02,.055),(.2,1.42,.13,.04)],.05); H.chain([(-.02,1.55,0,.05),(-.06,1.62,.02,.025)],.04); H.apply(lambda P,d:d+.011*np.sin(np.arctan2(P[...,2],P[...,0])*26+P[...,1]*12)); hv,hn,ht=H.mesh(3500); m.add((hv,hn,ht),np.clip(np.broadcast_to(hexc('#33201a'),hv.shape)*(.6+.8*noise(hv*(6,30,6),1.))[:,None],0,1),'hair','head')
    m.eye((.192,1.305,.082),.036,'head',iris='#5b3a22',skin=sk,out=(1,.0,.22),pupil=.42,iris_a=.98); m.add(loft([(.196,1.185,-.055,.004),(.214,1.168,-.02,.0085),(.214,1.168,.02,.0085),(.196,1.185,.055,.004)],6,4),'#8a2f2c','skin','head')
    for s in (1,-1): m.add(loft([(.185,1.365,.045*s,.004),(.19,1.38,.085*s,.01),(.168,1.37,.125*s,.004)],5,4),'#33201a','hair','head')
    for q in m.parts: q[0][:]*=k
    m.J={n:(p,tuple(np.array(x)*k)) for n,(p,x) in m.J.items()}; return m
