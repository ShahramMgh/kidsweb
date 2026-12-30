"""Static models: trees, houses, corals, flowers, rocks. Trees put sway amount in their height; tintable parts are painted white."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
R = np.random.RandomState(11)
def leaves(m, C, N, size, base, tip, mat='leaf', ratio=.55, inner=None, seed=1, droop=.25):
    """each leaf is a folded 4-triangle blade; normals follow the crown so light rolls over it softly"""
    r=np.random.RandomState(seed); V=[];M=[];I=[];K=[]
    for i,(c,n) in enumerate(zip(C,N)):
        s=size*r.uniform(.7,1.3); d=unit(n*.55+r.normal(size=3)*.6-np.array([0,droop,0])); a=unit(np.cross(d,r.normal(size=3))); u=np.cross(a,d); k=len(V); w=s*ratio; V+= [c-d*s*.5, c+a*w-u*w*.35, c+d*s*.75, c-a*w-u*w*.35, c+d*s*.05]; I+=[(k,k+1,k+4),(k+1,k+2,k+4),(k+2,k+3,k+4),(k+3,k,k+4)]; nn=unit(n+d*.15+r.normal(size=3)*.12); M+=[nn]*5; q=(inner[i] if inner is not None else 1.)*r.uniform(.82,1.15); K+= [mix(hexc(base),hexc(tip),t)*q for t in (.1,.6,1.,.6,.35)]
    m.add((np.array(V),np.array(M),np.array(I)),np.clip(np.array(K),0,1),mat)
def wood(m, pts, col, seg=8, sub=4, mat='bark'):
    V,N,T=loft(pts,seg,sub); m.add((V,N,T),np.clip(hexc(col)*(.72+.5*noise(V*(14,3,14),1.))[:,None],0,1),mat)
def tree():
    m=Model('tree'); wood(m,[(0,-.03,0,.085),(.01,.12,0,.05),(-.01,.35,.01,.04),(.02,.6,0,.028)],'#6d4a33')
    blobs=[(0,.72,0,.27),(.2,.6,.06,.2),(-.2,.62,.05,.2),(.03,.58,-.2,.19),(-.04,.58,.2,.19),(.08,.9,-.03,.18),(-.1,.86,.06,.15)]
    for x,y,z,_ in blobs[1:5]: wood(m,[(0,.32,0,.026),(x*.6,y*.86,z*.6,.016),(x,y,z,.006)],'#6d4a33',6,3)
    C=[];N=[];K=[]; r=np.random.RandomState(2)
    for x,y,z,q in blobs:
        for i in range(int(95*(q/.2)**2)): d=unit(r.normal(size=3)); t=r.uniform(.72,1.03); p=np.array([x,y,z])+d*q*t; C.append(p); N.append(unit(d+unit(p-(0,.66,0))*.7)); K.append(min(1.08,.42+.62*np.linalg.norm((p-(0,.66,0))/(.42,.36,.42))))
    leaves(m,C,N,.075,'#b9b9b9','#ffffff',inner=K); return m
def pine():
    m=Model('pine'); wood(m,[(0,-.03,0,.06),(0,.3,0,.035),(0,1.02,0,.006)],'#5d4130',7,3); r=np.random.RandomState(3); V=[];M=[];I=[];K=[]
    n=13
    for w in range(n):
        t=w/(n-1); y=.2+.84*t; L=.36*(1-t)**.85+.035; k=max(5,int(13*(1-t*.6)))
        for i in range(k):
            a=(i+.5*(w%2)+r.uniform(-.2,.2))/k*2*math.pi; l=L*r.uniform(.85,1.12); d=np.array([math.cos(a),0,math.sin(a)]); s=np.array([-d[2],0,d[0]]); b=np.array([0,y,0]); p=len(V); wd=.36*l+.018
            V+=[b+(0,.035,0), b+d*l*.5+s*wd*.55-(0,l*.16,0), b+d*l-(0,l*.42,0), b+d*l*.5-s*wd*.55-(0,l*.16,0), b+d*l*.55-(0,l*.05-.02,0)]; I+=[(p,p+4,p+1),(p+1,p+4,p+2),(p+2,p+4,p+3),(p+3,p+4,p)]; nn=unit(d+np.array([0,.75,0])); M+=[nn,unit(nn+s*.5),nn,unit(nn-s*.5),nn]; q=r.uniform(.85,1.12); K+=[np.ones(3)*x*q for x in (.3,.75,1.05,.75,.72)]
    m.add((np.array(V),np.array(M),np.array(I)),np.clip(np.array(K),0,1),'leaf'); return m
def palm():
    m=Model('palm'); pts=[(.0,-.03,0,.07),(.015,.15,0,.05),(.05,.45,.01,.04),(.06,.75,.01,.036),(.03,.97,0,.045)]; V,N,T=loft(pts,9,14); ring=np.sin(V[:,1]*95); V=V+N*.006*ring[:,None]; m.add((V,normals(V,T),T),hexc('#a07a4c')*(.7+.3*ring)[:,None]*(.8+.35*noise(V,20))[:,None],'bark'); r=np.random.RandomState(4); V=[];M=[];I=[];K=[]; top=np.array([.03,.98,0])
    for f in range(11):
        a=f*2.399; el=.75-.09*f; L=r.uniform(.5,.6); d=np.array([math.cos(a),0,math.sin(a)]); s=np.array([-d[2],0,d[0]]); P=lambda t:top+d*L*t*math.cos(el*.6)+np.array([0,L*(math.sin(el)*t-1.05*t*t),0])
        for i in range(1,17):
            t=i/16; c=P(t); fw=unit(P(min(1,t+.02))-P(t-.02)); l=.2*math.sin(t*2.75+.3)**.8
            for sd in (1,-1):
                q=unit(s*sd+fw*.75+np.array([0,-.35,0])); p=len(V); w=fw*.022; V+=[c-w,c+w,c+q*l]; I.append((p,p+1,p+2)); nn=unit(np.array([0,1.,0])+s*sd*.45+d*.2); M+=[nn]*3; e=r.uniform(.85,1.1); K+=[np.ones(3)*x*e for x in (.5,.5,1.05)]
    m.add((np.array(V),np.array(M),np.array(I)),np.clip(np.array(K),0,1),'leaf')
    for a in (0,2,4): m.add(ball((.03+math.cos(a)*.05,.925,math.sin(a)*.05),.034,7,10),'#6b4326','bark')
    return m
def bx(m, c, s, col, mat='detail', b=.012, rot=None):
    """bevelled box"""
    hx,hy,hz=[x/2 for x in s]; b=min(b,hx*.6,hy*.6,hz*.6); V=[];N=[];I=[]
    for ax in range(3):
        for sg in (1,-1):
            u,v=[k for k in range(3) if k!=ax]; h=(hx,hy,hz); k=len(V)
            for i,(p,q) in enumerate(((-1,-1),(1,-1),(1,1),(-1,1))):
                P=[0,0,0]; P[ax]=sg*h[ax]; P[u]=p*(h[u]-b); P[v]=q*(h[v]-b); V.append(P); n=[0,0,0]; n[ax]=sg; N.append(n)
            I+=[(k,k+1,k+2),(k,k+2,k+3)]
    V=np.array(V,float); N=np.array(N,float); h=(hx,hy,hz); key={}
    # bevel strips + corners through a hull-like stitch
    for a in range(24):
        for c2 in range(a+1,24):
            if (np.abs(np.sign(V[a])-np.sign(V[c2]))<1e-6).all(): key.setdefault(tuple(np.sign(V[a]).astype(int)),set()).update((a,c2))
    for ks in key.values(): I.append(tuple(ks))
    for ax in range(3):
        for s1 in (1,-1):
            for s2 in (1,-1):
                u,v=[k for k in range(3) if k!=ax]; q=[i for i in range(24) if np.sign(V[i][u])==s1 and np.sign(V[i][v])==s2 and N[i][ax]==0]; lo=[i for i in q if V[i][ax]<0]; hi=[i for i in q if V[i][ax]>0]; lo.sort(key=lambda i:abs(N[i][u])); hi.sort(key=lambda i:abs(N[i][u])); I+=[(lo[0],lo[1],hi[1]),(lo[0],hi[1],hi[0])]
    I=np.array(I); f=np.cross(V[I[:,1]]-V[I[:,0]],V[I[:,2]]-V[I[:,0]]); cen=V[I].mean(1); fl=(f*cen).sum(1)<0; I[fl]=I[fl][:,::-1]
    if rot is not None: V=V@rot.T; N=N@rot.T
    m.add((V+np.array(c),N,I),col,mat)
def house():
    m=Model('house'); bx(m,(0,.03,0),(.68,.08,.58),'#9a8f88'); bx(m,(0,.25,0),(.6,.42,.5),'#ffffff','wall',.018)
    # gable ends
    for z in (.249,-.249):
        V=np.array([(-.3,.45,z),(.3,.45,z),(0,.72,z)]); n=np.array([[0,0,np.sign(z)]]*3,float); m.add((V,n,np.array([(0,1,2) if z>0 else (0,2,1)])),'#ffffff','wall')
    # clay tiles, row by row
    sl=math.atan2(.31,.36); L=math.hypot(.31,.36)
    for sd in (1,-1):
        M=rotm(rz=-sl*sd); bx(m,(sd*.18,.60,0),(L+.02,.02,.64),'#8d8d8d','roof',.004,M)
        for r in range(6):
            for k in range(11):
                t=(r+.5)/6; x=sd*(.005+t*.36); y=.765-t*.31; z=-.3+k*.06; w=.034; V=[];I=[]; e=np.array([sd*math.cos(sl),-math.sin(sl),0]); up=np.array([sd*math.sin(sl),math.cos(sl),0]); le=L/6*.62
                for q,(o,h) in enumerate(((-1,.0),(1,.012))):
                    for j in range(6): a=math.pi*j/5; V.append(np.array([x,y,z])+e*le*o+up*(math.sin(a)*w*.62+h)+np.array([0,0,math.cos(a)*w]))
                for j in range(5): I+=[(j,j+1,j+7),(j,j+7,j+6)]
                k0=len(V); V.append(np.array([x,y,z])+e*le+up*.0); I+=[(k0,6+j,7+j) for j in range(5)]; V=np.array(V); I=np.array(I); f=np.cross(V[I[:,1]]-V[I[:,0]],V[I[:,2]]-V[I[:,0]]); I=np.where((f@(up+e*.4)<0)[:,None],I[:,::-1],I); N=normals(V,I); m.add((V,N,I),np.ones(3)*R.uniform(.78,1.05),'roof')
    m.add(loft([(0,.785,-.34,.03),(0,.785,.34,.03)],10,1),'#cfcfcf','roof'); bx(m,(.17,.8,-.12),(.1,.24,.1),'#a8644a'); bx(m,(.17,.925,-.12),(.13,.03,.13),'#7d4a38')
    def window(x,y,face=1,s=.13):
        z=.25*face; bx(m,(x,y,z),(s+.035,s+.035,.03),'#ffffff'); bx(m,(x,y,z+.012*face),(s,s,.02),'#5f9fc4','gloss',.003); bx(m,(x,y,z+.024*face),(.012,s,.01),'#ffffff'); bx(m,(x,y,z+.024*face),(s,.012,.01),'#ffffff'); bx(m,(x,y-s*.62,z+.025*face),(s+.06,.02,.05),'#8a5a3c')
        for q in (1,-1): bx(m,(x+q*(s*.5+.045),y,z+.008*face),(.05,s+.03,.016),'#4f7f6a')
    window(-.15,.29); window(-.16,.29,-1); window(.14,.29,-1); bx(m,(.13,.19,.25),(.16,.29,.03),'#ffffff'); bx(m,(.13,.18,.262),(.12,.25,.025),'#7a4a30'); m.add(ball((.17,.18,.282),.01,5,8),'#ffcf4a','gloss'); bx(m,(.13,.03,.31),(.2,.045,.12),'#b5aaa2'); m.add(ball((0,.585,.25),(.045,.045,.012),8,16),'#5f9fc4','gloss')
    for x,z in ((-.22,.33),(-.12,.34),(-.31,.33)):
        r=np.random.RandomState(int(x*-100)); C=[];N=[]
        for i in range(34): d=unit(r.normal(size=3)); C.append(np.array([x,.09,z])+d*.055); N.append(d)
        leaves(m,C,N,.035,'#3d7a35','#6fb04a','plant',seed=i)
    return m
def rock():
    m=Model('rock'); S=Sculpt(.045,(-1.4,-1.1,-1.4),(1.4,1.2,1.4)); S.ell((0,0,0),(.95,.72,.8),.1); r=np.random.RandomState(6)
    pl=[(unit(r.normal(size=3)),r.uniform(.52,.72)) for _ in range(15)]
    def f(P,d):
        for n,o in pl: d=-smin(-d,-(P@n.astype(F)-o),.05)
        return d-.09*(fbm(P,1.7)-.5)-.03*(fbm(P,6.)-.5)
    S.apply(f,.6); V,N,T=S.mesh(2600); m.add((V,N,T),np.clip(np.ones(V.shape)*(.62+.6*fbm(V,2.5))[:,None]*(.5+.5*ao(V,N,T))[:,None],0,1),'rock'); return m
def coral_branch():
    m=Model('coral_branch'); S=Sculpt(.024,(-1.1,-.08,-.9),(1.1,1.75,.9)); r=np.random.RandomState(8); tips=[]
    def br(p,a,b,l,w,n):
        q=(p[0]+math.sin(a)*l,p[1]+math.cos(a)*math.cos(b)*l,p[2]+math.sin(b)*l); mid=[(x+y)/2+r.uniform(-.03,.03) for x,y in zip(p,q)]; S.chain([(*p,w),(*mid,w*.88),(*q,w*.84)],.07)
        if n:
            for s in (-1,1): br(q,a+s*r.uniform(.25,.55),b+r.uniform(-.6,.6),l*.8,w*.82,n-1)
        else: tips.append(q)
    for a in (-.65,-.2,.25,.7): br((a*.12,0,r.uniform(-.06,.06)),a,r.uniform(-.55,.55),.42,.082,2)
    S.apply(lambda P,d:d+.016*sst(.45,.1,cells(P,13.)[0]),.09); V,N,T=S.mesh(12000); t=np.array(tips); e=np.sqrt(((V[:,None]-t)**2).sum(-1)).min(1); m.add((V,N,T),np.clip(mix(np.ones(V.shape)*.62,np.ones(3),sst(.35,.02,e))*(.5+.5*ao(V,N,T,20,.5))[:,None],0,1),'coral'); return m
def coral_brain():
    m=Model('coral_brain'); S=Sculpt(.03,(-1.15,-.35,-1.15),(1.15,.95,1.15)); S.ell((0,0,0),(1,.78,1),.1)
    def f(P,d): q=P*(1,1.2,1)+.22*np.stack([noise(P,3.),noise(P,3.,7),noise(P,3.,13)],-1); w=np.abs(np.sin(9.5*(noise(q,2.4)+.45*noise(q,4.6,5.))*1.5)); return d+.075*sst(.55,.0,w)
    S.apply(f,.12); V,N,T=S.mesh(17000); q=V*(1,1.2,1)+.22*np.stack([noise(V,3.),noise(V,3.,7),noise(V,3.,13)],-1); w=np.abs(np.sin(9.5*(noise(q,2.4)+.45*noise(q,4.6,5.))*1.5)); m.add((V,N,T),np.clip(np.ones(V.shape)*(.32+.7*sst(.05,.6,w))[:,None],0,1),'coral'); return m
def coral_fan():
    m=Model('coral_fan'); r=np.random.RandomState(9); m.add(loft([(0,-.05,0,.075),(0,.18,0,.05),(0,.32,0,.045)],8,3),'#a8a8a8','coral')
    def g(p,a,l,w,n):
        q=(p[0]+math.sin(a)*l,p[1]+math.cos(a)*l,p[2]+r.uniform(-.03,.03)); m.add(loft([(*p,w),((p[0]+q[0])/2+r.uniform(-.015,.015),(p[1]+q[1])/2,(p[2]+q[2])/2,w*.88),(*q,w*.78)],5,2),np.ones(3)*(.62+.38*(1-n/6)),'coral')
        if n:
            for s in (-1,1): g(q,a*.93+s*r.uniform(.16,.34),l*.86,w*.76,n-1)
    for a in (-.75,-.25,.25,.75): g((a*.05,.3,0),a,.27,.034,5)
    return m
def coral_tube():
    m=Model('coral_tube'); r=np.random.RandomState(10)
    for i in range(9):
        a=i*2.4; d=.07*math.sqrt(i)*1.25; h=r.uniform(.35,.85); x,z=math.cos(a)*d,math.sin(a)*d; w=.078; lean=.16; V,N,T=loft([(x,-.05,z,w*.75),(x*(1+lean),h*.5,z*(1+lean),w*.95),(x*(1+lean*2),h,z*(1+lean*2),w*1.2),(x*(1+lean*2),h+.012,z*(1+lean*2),w*.95),(x*(1+lean*2),h-.06,z*(1+lean*2),w*.7),(x*(1+lean*1.8),h-.2,z*(1+lean*1.8),w*.6)],16,5,cap=False); t=np.repeat(np.arange(len(V)//16),16)/(len(V)//16); m.add((V,N,T),(np.where(t<.62,.6+.4*t/.62,np.where(t<.8,.8,.22)))[:,None]*np.ones(3)*(.9+.1*np.sin(np.arange(len(V))%16*math.pi))[:,None],'coral')
    return m
def anemone():
    m=Model('anemone'); m.add(loft([(0,-.06,0,.3),(0,.1,0,.26),(0,.2,0,.34),(0,.22,0,.2)],20,3),'#a8527a','coral')
    for i in range(70):
        a=i*2.399; d=.036*math.sqrt(i); x,z=math.cos(a)*d,math.sin(a)*d; o=.3+d*1.5; l=.52-.2*d; V,N,T=loft([(x,.16,z,.03),(x*(1+o*.3),.16+l*.5,z*(1+o*.3),.03),(x*(1+o*.8),.16+l*.9,z*(1+o*.8),.026),(x*(1+o*.9),.16+l,z*(1+o*.9),.036)],7,3); m.add((V,N,T),mix(np.broadcast_to(hexc('#e88aa8'),V.shape),hexc('#fff0d8'),sst(.16+l*.55,.16+l,V[:,1])),'tentacle')
    return m
def flower():
    m=Model('flower'); wood(m,[(0,-.03,0,.022),(.02,.3,0,.018),(0,.62,0,.016)],'#4f9a44',6,3,'plant')
    for s,y in ((1,.16),(-1,.28)): m.add(loft([(0,y,0,.012),(.1*s,y+.09,.03,.045),(.24*s,y+.1,.05,.004)],6,4,.25),'#5cab4a','plant')
    for ring,(n,l,el) in enumerate(((13,.2,.12),(8,.14,.55))):
        for i in range(n):
            a=(i+.5*ring)/n*2*math.pi; d=np.array([math.cos(a),0,math.sin(a)]); s=np.array([-d[2],0,d[0]]); V=[];I=[];K=[]
            for u in range(5):
                t=u/4; c=np.array([0,.63,0])+d*(.03+l*t)+np.array([0,math.sin(el)*l*t+.05*math.sin(t*2.6),0]); w=l*.27*math.sin(t*2.5+.42)
                for v in (-1,0,1): V.append(c+s*w*v+np.array([0,.018*abs(v),0])); K.append(np.ones(3)*(.62+.38*t))
            for u in range(4):
                for v in range(2): q=u*3+v; I+=[(q,q+3,q+1),(q+1,q+3,q+4)]
            V=np.array(V); I=np.array(I); N=normals(V,I); N=np.where((N[:,1]<0)[:,None],-N,N); m.add((V,N,I),np.array(K),'petal')
    m.add(ball((0,.65,0),(.062,.045,.062),9,14),'#f2a81e','plant')
    for i in range(46): a=i*2.399; d=.058*math.sqrt(i/46); m.add(ball((math.cos(a)*d,.65+.045*math.sqrt(max(0,1-(d/.062)**2)),math.sin(a)*d),.0085,3,5),'#c9741a' if i%3 else '#ffd24a','plant')
    return m
def grass():
    m=Model('grass'); r=np.random.RandomState(21); V=[];M=[];I=[];K=[]
    for i in range(15):
        a=r.uniform(0,6.28); d=np.array([math.cos(a),0,math.sin(a)]); s=np.array([-d[2],0,d[0]]); b=d*r.uniform(0,.05); l=r.uniform(.09,.2); w=.011; k=len(V); q1=b+d*l*.18+(0,l*.6,0); V+=[b-s*w,b+s*w,q1-s*w*.8,q1+s*w*.8,b+d*l*.55+(0,l,0)]; I+=[(k,k+1,k+3),(k,k+3,k+2),(k+2,k+3,k+4)]; M+=[unit(np.array([0,1.,0])+d*.35)]*5; e=r.uniform(.85,1.15); K+=[np.ones(3)*x*e for x in (.5,.5,.8,.8,1.1)]
    m.add((np.array(V),np.array(M),np.array(I)),np.clip(np.array(K),0,1),'leaf'); return m
ALL={f.__name__:f for f in (grass,tree,pine,palm,house,rock,coral_branch,coral_brain,coral_fan,coral_tube,anemone,flower)}
if __name__=='__main__':
    args=sys.argv[sys.argv.index('--')+1:]; out=args[0]
    for n in [a for a in args[1:] if a != 'nopreview'] or ALL:
        reset(); m=ALL[n](); m.write(); V=np.vstack([p[0] for p in m.parts]); lo,hi=V.min(0),V.max(0); m.to_blender(); preview(f'{out}/{n}.png',(lo+hi)/2,2.5*max(hi[0]-lo[0],(hi[1]-lo[1])*1.45,hi[2]-lo[2]))
