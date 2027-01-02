# exact.py: scientifically exact plates (globes from real data, sections from formulas)
# 1) python3 blender/exact.py paint NAME          paints the section faces, maps and height fields (numpy, scipy, PIL)
# 2) blender -b --factory-startup -P blender/exact.py -- NAME,W,H      renders NAME
# env EXACT = work folder (holds dl/ work/ raw/), EXACT_TX = folder with the textures; sources: EXACT/SOURCES.md
import os,sys,math,json
import numpy as np
EX=os.environ['EXACT']; TXD=os.environ['EXACT_TX']; WK=EX+'/work/'; DL=EX+'/dl/'
try: import bpy
except ImportError: bpy=None
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
ga=lambda x,c,w:np.exp(-((x-c)/w)**2)
# ---------------------------------------------------------------- shared geometry (units: see each scene)
def slab_path():
    """top of the sinking plate; 1 unit = 50 km. flat, then bends to 43 degrees"""
    s=np.linspace(0,11,2200); x=[-1.]; z=[-.27]; ds=s[1]-s[0]
    for q in s[1:]:
        a=math.radians(2*float(sm(2.2,3.4,q))+41*float(sm(3.3,6.6,q))); x.append(x[-1]+ds*math.cos(a)); z.append(z[-1]-ds*math.sin(a))
    return np.array(x),np.array(z)
SX,SZ=slab_path(); XV=float(np.interp(2.0,-SZ,SX)) # volcanoes stand where the plate top is 100 km deep
def fold(x,y): return 1.75*np.exp(-((x-6)/2.25)**2)*(1-.05*y)-.1*np.sin(x*.9)
FD=math.tan(math.radians(66)); THR=.5
xf=lambda z:6.0-z/FD
def vprof(r,t,H=3.5):
    """height of the cone surface when it had grown to the fraction t"""
    w=1.55*(.25+.75*t); return t*H*(1.10*np.exp(-r/w)-.10*np.exp(-r/(w*3)))+0*r
# ================================================================ PAINT
if bpy is None:
    from PIL import Image,ImageDraw,ImageFilter; from scipy import ndimage as nd; from scipy.spatial import cKDTree
    Image.MAX_IMAGE_PIXELS=None; os.makedirs(WK,exist_ok=True)
    def hx(h): return np.array([int(h[i:i+2],16)/255 for i in(0,2,4)],np.float32)
    def save(n,a): Image.fromarray((np.clip(a,0,1)*255).astype('uint8')).save(WK+n+'.png',compress_level=1)
    def fb(h,w,s,o=5,seed=0,g=.5):
        """fractal noise, about -1..1, first feature size s pixels"""
        r=np.random.default_rng(seed); out=np.zeros((h,w),np.float32); a=1; t=0
        for k in range(o):
            q=max(1.5,s/2**k); gh,gw=int(h/q)+4,int(w/q)+4; n=r.standard_normal((gh,gw)).astype('f4')
            yy=np.arange(h)/q+1+r.random()*.9; xx=np.arange(w)/q+1+r.random()*.9
            out+=a*nd.map_coordinates(nd.spline_filter(n,3),np.meshgrid(yy,xx,indexing='ij'),order=3,prefilter=False).astype('f4') if h*w<4e5 else a*big(n,yy,xx)
            t+=a*a; a*=g
        return out/math.sqrt(t)*.75
    def big(n,yy,xx):
        # separable cubic interpolation, fast for large pictures
        def W(c,m): i=np.floor(c).astype(int); f=(c-i).astype('f4'); return i,[((-f+2)*f-1)*f/2,((3*f-5)*f*f+2)/2,((-3*f+4)*f+1)*f/2,(f-1)*f*f/2]
        i,w=W(yy,0); a=sum(w[k][:,None]*n[np.clip(i+k-1,0,n.shape[0]-1)] for k in range(4)); j,v=W(xx,0); return sum(v[k][None]*a[:,np.clip(j+k-1,0,n.shape[1]-1)] for k in range(4))
    _T={}
    def ph(name,A,Z,s,col=False):
        """Poly Haven texture at s repeats per unit; grey: light and dark grain around 1"""
        if name not in _T:
            im=np.asarray(Image.open(f'{TXD}/{name}-d.jpg').convert('RGB'),np.float32)/255; L=im.mean(2); lo=nd.gaussian_filter(L,120,mode='wrap'); _T[name]=(im/lo[...,None]*lo.mean(),L/lo)
        im,L=_T[name]; n=L.shape[0]; p=[(Z*s*n)%n,(A*s*n)%n]
        if col: return np.stack([nd.map_coordinates(im[...,k],p,order=1,mode='grid-wrap') for k in range(3)],-1)
        return nd.map_coordinates(L,p,order=1,mode='grid-wrap')
    def grains(A,Z,size,seed=0,sq=1.0):
        """cells like packed grains: returns edge distance (0 at the gaps), id, and random value per grain"""
        r=np.random.default_rng(seed); x0,x1,z0,z1=A.min()-size,A.max()+size,Z.min()-size,Z.max()+size; nx=int((x1-x0)/size); nz=int((z1-z0)/size*sq)
        gx,gz=np.meshgrid(np.arange(nx)+.5,np.arange(nz)+.5); p=np.stack([x0+(gx+(gz.astype(int)%2)*.5+r.uniform(-.33,.33,gx.shape))*size,z0+(gz+r.uniform(-.33,.33,gx.shape))*size/sq],-1).reshape(-1,2)
        d,i=cKDTree(p*[1,sq]).query(np.stack([A,Z*sq],-1).reshape(-1,2),k=2,workers=4); return ((d[:,1]-d[:,0])/size).reshape(A.shape).astype('f4'),r.random(len(p))[i[:,0]].reshape(A.shape).astype('f4')
    class Sec:
        """one cut face. A = coordinate along the face, Z = height; paint layers, then save colour, bump, glow"""
        def __init__(s,name,a0,a1,z0,z1,res,seed=0):
            s.n=name; w,h=int((a1-a0)*res),int((z1-z0)*res); s.A,s.Z=np.meshgrid(np.linspace(a0,a1,w,dtype='f4'),np.linspace(z1,z0,h,dtype='f4')); s.res=res; s.c=np.zeros((h,w,3),'f4'); s.b=np.full((h,w),.5,'f4'); s.e=np.zeros((h,w,3),'f4'); s.seed=seed; json.dump([a0,a1,z0,z1],open(WK+name+'.json','w'))
        def fb(s,size,o=5,seed=0,g=.5,ax=1): h,w=s.A.shape; n=fb(h,w,size*s.res,o,seed+s.seed*100,g); return n
        def put(s,m,c,tex=None,ts=.3,amt=.8,bed=None,bedn=0,bs=1,glow=0,tint=None):
            """m = mask 0..1; c = colour hex or array; bed = layer coordinate 0..1 for fine bedding lines"""
            k=hx(c)[None,None]*np.ones_like(s.c) if isinstance(c,str) else c; L=np.ones_like(s.b)
            if tex:
                # two turned copies mixed by noise, so that the photo never repeats visibly
                u=sm(-.18,.18,s.fb(1.1,4,77)); L=1+(ph(tex,s.A,s.Z,ts)*(1-u)+ph(tex,s.A*.8+s.Z*.6+.37,s.Z*.8-s.A*.6+.21,ts*.9)*u-1)*amt
            if bed is not None:
                r=np.random.default_rng(bedn+7); l=np.convolve(r.random(260),[.25,.5,.25],'same'); u=np.clip(bed+.012*s.fb(.6,3,bedn+3),0,1); B=np.interp(u.ravel(),np.linspace(0,1,260),l).reshape(u.shape); L=L*(.86+.28*B); k=k*(1+(s.fb(1.6,3,bedn+5)*.06)[...,None])
            q=m[...,None]; s.c=s.c*(1-q)+k*L[...,None]*q; s.b=s.b*(1-m)+(.5+(L-1)*.35*bs)*m; s.e=s.e*(1-q)+k*L[...,None]*glow*q
        def line(s,d,w,c='2a211c',a=.6):
            m=np.clip(1-np.abs(d)/w,0,1)*a; s.c=s.c*(1-m[...,None])+hx(c)*m[...,None]; s.b-=m*.15
        def plastic(s,col,glow,k=1.):
            """hot, slowly flowing rock: no cracks, only soft streaks"""
            h,w=s.A.shape; a=fb(h,w,1.3*s.res,7,s.seed+60,.6); b=1-np.abs(fb(h,w,.55*s.res,6,s.seed+61,.6)); s.put(np.ones_like(s.A),col*(1+k*(.09*a+.15*(b-.6)))[...,None],'dark_rock',.5,.12*k,glow=glow); s.b+=.10*a+.08*b
        def done(s): save(s.n,s.c); save(s.n+'-b',s.b); save(s.n+'-e',s.e)
    def meadow(x,y,s): c=ph('aerial_grass_rock',x,y,s,True); L=c.mean(2,keepdims=True); L=L/L.mean(); return (hx('8a9f52')*L*.75+c*hx('dcefb0')*.42*.9).astype('f4')
    AA=lambda d,res:np.clip(d*res+.5,0,1)
    def flow(H,dx):
        """steepest descent receivers and drained area"""
        h,w=H.shape; best=np.zeros(H.shape); rec=np.arange(h*w).reshape(h,w); idx=rec.copy(); P=np.pad(H,1,constant_values=1e9); I=np.pad(idx,1)
        for dy in(-1,0,1):
            for dx_ in(-1,0,1):
                if dy or dx_:
                    q=P[1+dy:h+1+dy,1+dx_:w+1+dx_]; s=(H-q)/math.hypot(dy,dx_)/dx; m=s>best; best[m]=s[m]; rec[m]=I[1+dy:h+1+dy,1+dx_:w+1+dx_][m]
        o=np.argsort(-H.ravel()).tolist(); R=rec.ravel().tolist(); A=[1.]*(h*w)
        for i in o:
            j=R[i]
            if j!=i: A[j]+=A[i]
        return best,np.array(A).reshape(h,w)*dx*dx
    def erode(H,dx,n,K,base,D=.0,up=0,seed=1,pw=.45):
        H=H+np.random.default_rng(seed).normal(0,.004,H.shape)
        for i in range(n):
            s,A=flow(H,dx); e=np.minimum(K*A**pw*s,.35*s*dx); H=np.where(H>base,np.maximum(H-e,base-.02),H)+D*nd.laplace(H); 
        return H
    def shade(H,dx,z=1): gy,gx=np.gradient(H,dx); return np.hypot(gx,gy)*z
    def topimg(name,X0,X1,Y0,Y1,H,col): save(name,col[::-1]); np.save(WK+name+'.npy',np.asarray(H,'f4')); json.dump([X0,X1,Y0,Y1],open(WK+name+'.json','w'))
    def grid(X0,X1,Y0,Y1,n): x=np.linspace(X0,X1,n); m=int(n*(Y1-Y0)/(X1-X0)); return np.meshgrid(x,np.linspace(Y0,Y1,m))
    up=lambda a,w,h:nd.zoom(a,(h/a.shape[0],w/a.shape[1])+((1,) if a.ndim==3 else ()),order=1)
    def mix(a,b,m): return a*(1-m[...,None])+b*m[...,None]
    def ramp(v,st): xs=[q[0] for q in st]; cs=np.array([hx(q[1]) for q in st]); return np.stack([np.interp(v,xs,cs[:,k]) for k in range(3)],-1).astype('f4')
    def dem(t): return np.load(f'{WK}/dem{t}.npy') # PALEOMAP 6 arc minute relief, row 0 = north pole (converted from NetCDF once, see SOURCES.md)
    def hill(z,k=1.0,el=45):
        la=np.linspace(90,-90,z.shape[0]); gy,gx=np.gradient(z); gx=gx/np.maximum(np.cos(np.radians(la)),.15)[:,None]; d=11100.; nx,ny=-gx/d*k,gy/d*k; L=(-nx*-.6*-1+ny*.6+.75)/np.sqrt(nx*nx+ny*ny+1)/.75; return np.clip(L,.35,1.6)
    GW,GH=8192,4096
    def ll(p): return [((a+180)/360*GW,(90-b)/180*GH) for a,b in p]
    def rings(f):
        for F in json.load(open(f))['features']:
            g=F['geometry']
            for P in(g['coordinates'] if g['type'].startswith('Multi') else [g['coordinates']]): yield F['properties'] if 'properties' in F else {},P
    def sea(z): return ramp(z,[(-7000,'0a2a5c'),(-5200,'12427f'),(-4000,'1c5b9f'),(-2800,'3580bd'),(-1000,'57a3d3'),(-200,'86cbe2'),(0,'a9e0e6')])
    def earthmap(mixdem=True):
        e=np.asarray(Image.open(TXD+'/earth.jpg').convert('RGB').resize((GW,GH),3),np.float32)/255; z=up(dem(0),GW,GH); h=up(hill(dem(0),3),GW,GH); ne=Image.new('L',(GW,GH),0); d=ImageDraw.Draw(ne)
        for _,P in rings(DL+'ne/c.json'): d.polygon(ll(P[0]),fill=255); [d.polygon(ll(q),fill=0) for q in P[1:]]
        # small islands and the exact coast come from Natural Earth, the sea floor from the relief model
        land=np.asarray(ne.filter(ImageFilter.GaussianBlur(.8)),np.float32)/255; L=np.clip((e**.85)*1.16,0,1)*(.75+.25*h[...,None]); W=sea(np.minimum(z,-20))*(.55+.45*h[...,None]); cas=(e[...,2]>e[...,0]+.02)&(e.sum(2)<.25); W2=mix(L,np.ones_like(L)*hx('2c6ea8'),nd.gaussian_filter(cas.astype('f4'),.7)); return mix(W,W2,land),land
    def outline(ring,w,img,c,a=1):
        k=Image.new('L',(GW,GH),0); ImageDraw.Draw(k).line(ll(ring+ring[:1]),fill=255,width=w,joint='curve'); return mix(img,np.ones_like(img)*hx(c),np.asarray(k.filter(ImageFilter.GaussianBlur(.7)),np.float32)/255*a)
    N=sys.argv[2]
    if N=='layers':
        im,_=earthmap(); im=outline(json.load(open(DL+'ne/iran.json'))['ring'],5,im,'ffffff',.9); save('earth',im)
        def disc(name,n,r1,seed,full=0):
            # half disc in polar paint: u = angle 0..pi from north pole, here as a flat picture x=0..r1, z=-r1..r1
            s=Sec(name,-r1 if full else 0,r1,-r1,r1,n,seed); r=np.hypot(s.A,s.Z); th=np.arctan2(s.Z,s.A); km=r*6371; wp=s.fb(.16,5,1); w2=s.fb(.07,5,2); px=6371/n
            man=ramp(km+110*wp,[(3480,'f07a2c'),(3900,'d9591f'),(4700,'b8401b'),(5700,'93311a'),(6371,'7a2a1a')]); rk=fb(*r.shape,420,7,31+seed,.62); rk2=1-np.abs(fb(*r.shape,160,6,41+seed,.6)); man=man*(1+.10*rk+.16*(rk2-.6))[...,None]; s.put(np.ones_like(r),man,'dark_rock',1.7,.13,glow=.30); s.b+=.12*rk+.10*rk2
            s.line(km-5711,16,'5c1f14',.45)
            oc=ramp(km+500*wp+260*np.sin(6*wp+2*w2+r*14),[(1000,'ffd75e'),(1900,'ffb02e'),(2900,'ff8a14'),(3900,'f56a08')]); s.put(np.clip((3480-km)/px+.5,0,1),oc,None,glow=.72); s.line(km-3480,14,'ffce7a',.7)
            s.put(np.clip((1220-km)/px+.5,0,1),'fff3c0',None,glow=.9)
            s.put(np.clip((km-(6371-36))/px+.5,0,1),'2b1b14',None); s.done()
        disc('discA',1500,1,1); disc('discB',1500,1,2); disc('discF',1900,.78,3,1)
    if N=='tectonics':
        im,land=earthmap(); G={'AF':'f2c230','SO':'f2c230','AR':'e8552d','EU':'5db04a','IN':'9a5fd0','NA':'3d7fd0','SA':'2fb3a0','AN':'e9eef5','AU':'e77fa8','SU':'b6a04a','AT':'8fc65a','AS':'8fc65a','YA':'5db04a','AM':'5db04a','BU':'b6a04a','CA':'d98b4a','SW':'2fb3a0','SC':'c9a0d8','OK':'3d7fd0'}
        t=np.zeros_like(im); a=Image.new('RGB',(GW,GH)); d=ImageDraw.Draw(a)
        for p,P in rings(DL+'pb2002/plates.json'): d.polygon(ll(P[0]),fill='#'+G.get(p['Code'],'8899aa'))
        t=np.asarray(a,np.float32)/255; L=im.mean(2,keepdims=True); k=np.where(land[...,None]>.5,.34,.46); tinted=np.where(land[...,None]>.5,t*(L*1.05+.34),(t*.78+.22)*(.50+1.15*L)); k=np.where(land[...,None]>.5,.30,.82); im=im*(1-k)+np.clip(tinted,0,1)*k; im=np.where(land[...,None]>.5,np.clip(im*1.14,0,1),im); im=outline(json.load(open(DL+'ne/iran.json'))['ring'],6,im,'14202e',.9)
        # the boundaries are painted on the map with the same width everywhere on the globe (wider in longitude near the poles)
        mc={'SO':'AF','YA':'EU','AM':'EU','OK':'EU','AS':'EU','AT':'EU','BU':'SU'}; A=Image.new('L',(GW,GH),0); B_=Image.new('L',(GW,GH),0); C=Image.new('L',(GW,GH),0); da,db,dc=map(ImageDraw.Draw,(A,B_,C)); u=lambda q:np.array([math.cos(math.radians(q[1]))*math.cos(math.radians(q[0])),math.cos(math.radians(q[1]))*math.sin(math.radians(q[0])),math.sin(math.radians(q[1]))])
        def dot(d,p,r):
            la=math.asin(max(-1,min(1,p[2]))); x=(math.degrees(math.atan2(p[1],p[0]))+180)/360*GW; y=(90-math.degrees(la))/180*GH; ry=r/math.pi*GH; rx=ry/max(.03,math.cos(la)); d.ellipse([x-rx,y-ry,x+rx,y+ry],fill=255)
        for F in json.load(open(DL+'boundaries/b.json'))['features']:
            p=F['properties']; minor=mc.get(p['PlateA'],p['PlateA'])==mc.get(p['PlateB'],p['PlateB']); g=F['geometry']
            for L_ in(g['coordinates'] if g['type'].startswith('Multi') else [g['coordinates']]):
                for q0,q1 in zip(L_,L_[1:]):
                    a_,b_=u(q0),u(q1); n_=max(1,int(np.linalg.norm(b_-a_)/.0012))
                    for i in range(n_+1):
                        v=a_+(b_-a_)*i/n_; v/=np.linalg.norm(v)
                        if minor: dot(dc,v,.0036)
                        else: dot(da,v,.0122); dot(db,v,.0080)
        for lay,col in((C,'8c1a1a'),(A,'fff8ea'),(B_,'e3181c')): im=mix(im,np.ones_like(im)*hx(col),np.asarray(lay.filter(ImageFilter.GaussianBlur(1.1)),np.float32)/255)
        save('plates',im)
    if N=='pangaea':
        z=nd.gaussian_filter(dem(250),.6); Z=up(z,GW,GH); Z=np.where(Z<-4000,Z+260*fb(GH,GW,500,6,8)+120*fb(GH,GW,60,4,9),Z)+np.where(Z>0,150*(np.abs(fb(GH,GW,110,7,10,.55))-.4),0)*sm(0,250,Z); n1=fb(GH,GW,240,6,3); n2=fb(GH,GW,40,5,4); la=np.abs(np.linspace(90,-90,GH))[:,None]+6*n1; lo=np.linspace(-180,180,GW)[None]
        dry=np.exp(-((la-22)/17)**2); land=ramp(la,[(0,'8a9a52'),(10,'b59a5a'),(24,'d3a066'),(38,'b79a5c'),(52,'7f9a54'),(66,'64854c'),(90,'8f9a7c')]); land=mix(land,ramp(Z,[(0,'9aa860'),(600,'b58e5c'),(1800,'8d6b4e'),(3000,'77604f'),(4200,'e8e6e0')]),sm(250,2200,Z+60*n2)*.75); land*=(1+.012*n2+.05*n1)[...,None]
        h=hill(nd.gaussian_filter(Z,1.5),11); mk=sm(-18,18,Z); im=mix(sea(np.minimum(Z,-5))*(.6+.4*h[...,None]),land*(.45+.55*h[...,None]),mk); co=np.abs(Z)<0; 
        # today's coastlines, carried back by the same model; cuts inside one continent are closed, only outer edges are drawn
        PC=json.load(open(WK+'pcoast.json')); e=np.zeros((GH,GW),'f4') # [today's continent, ring at 250 million years]
        for ct in sorted({c for c,_ in PC}):
            k=Image.new('L',(GW,GH),0); d=ImageDraw.Draw(k)
            for c,P in PC:
                if c==ct and max(q[0] for q in P)-min(q[0] for q in P)<300: d.polygon(ll(P),fill=255); d.line(ll(P),fill=255,width=3)
            m=nd.binary_erosion(np.asarray(k)>0,iterations=2); m=nd.gaussian_filter(m.astype('f4'),2)>.5; q=nd.gaussian_gradient_magnitude(m.astype('f4'),1.6); e=np.maximum(e,np.clip(q/(q.max()+1e-6)*1.9,0,1))
        im=mix(im,np.ones_like(im)*hx('fffdf2'),e*.95)
        # central Iran block: today's Iran points that the model moves with the Iran block only
        O=json.load(open(DL+'gplates/PALEOMAP/iran250.json')); g=Image.new('L',(GW,GH),0); d=ImageDraw.Draw(g)
        pts=[p for p in O if p and abs(p[0])<=180 and p[1]>-5]; print('iran block',len(pts),min(p[0] for p in pts),max(p[0] for p in pts),min(p[1] for p in pts),max(p[1] for p in pts))
        for x,y in ll(pts): d.ellipse([x-8,y-8,x+8,y+8],fill=255)
        q=nd.gaussian_filter(nd.binary_closing(np.asarray(g)>0,iterations=22).astype('f4'),9); f=sm(.45,.55,q); im=mix(im,np.ones_like(im)*hx('e3262e')*(.75+.25*h[...,None]),f); im=mix(im,np.ones_like(im)*hx('ffffff'),np.clip(1-np.abs(q-.5)/.28,0,1)*.0); save('pangaea',im); np.save(WK+'pangaea-h.npy',z[::2,::2].astype('f4'))
    if N=='subduction':
        X1,D,ZB=12.,3.4,-3.7; x,y=grid(0,X1,0,D,1000); oc=np.interp(x,SX,SZ); n=fb(*x.shape,70,6,1); n2=fb(*x.shape,24,5,2); xt=float(np.interp(.56,-SZ,SX))+.08*np.sin(y*1.6); print('trench',xt[0,0],'volcano',XV)
        cont=-1.02+1.02*sm(xt-.50,xt+.72,x)+.10*sm(xt+.6,xt+1.5,x)+.05*n*sm(xt+.3,xt+1.4,x)
        H=np.maximum(oc+.010*n2,cont+.04*n2*sm(.3,1.1,x-xt)+.012*n2); H=nd.gaussian_filter(H,2)
        rg=.34*ga(x,XV+.1,.95)*(1+.35*n); H=H+rg*(x>xt)
        for cy,h_ in((0,.80),(1.35,.72),(2.65,.78)): r=np.hypot(x-XV,y-cy); H=H+(h_-.25)*1.22*np.exp(-r/.33); H=np.where(r<.065,np.minimum(H,h_*.98),H)
        W=np.where(H>.0,H,0); He=erode(H.copy(),12/1000,26,.10,.01,.02); H=np.where(x>xt+.5,He,H); H=np.where(x>xt+1.1,.045+np.maximum(H-.045,0)+.3*np.minimum(H-.045,0).clip(-.05),H); s=shade(H,.012)
        c=ramp(H+.03*n2,[(-.7,'23415e'),(-.1,'5b8c94'),(.0,'d8c89a'),(.03,'93a066'),(.16,'72854c'),(.34,'7a7454'),(.50,'6d5a50'),(.68,'5d4d48'),(.76,'f4f6f8'),(1,'ffffff')]); c=up(c.astype('f4'),3000,int(3000*D/X1)); xx,yy=np.meshgrid(np.linspace(0,X1,c.shape[1]),np.linspace(0,D,c.shape[0])); c*=(.7+.3*ph('aerial_grass_rock',xx,yy,.45))[...,None]; topimg('subduction-top',0,X1,0,D,H,c)
        P=np.stack([SX,SZ],-1); T=cKDTree(P)
        def face(nm,ax,a0,a1,res,seed):
            s=Sec(nm,a0,a1,ZB,1.3,res,seed); xx=s.A if ax=='x' else np.full_like(s.A,X1 if ax=='r' else 0); zz=s.Z; n=s.fb(.9,5,1); n2=s.fb(.2,4,2)
            d,i=T.query(np.stack([xx,zz],-1).reshape(-1,2),workers=4); d=d.reshape(xx.shape); i=i.reshape(xx.shape); tx,tz=np.gradient(SX)[i],np.gradient(SZ)[i]; nn=np.hypot(tx,tz); sd=((xx-SX[i])*-tz+(zz-SZ[i])*tx)/nn # + above the plate
            dep=-zz+.10*n; ast=ramp(dep,[(.8,'d9683a'),(1.8,'e0642c'),(2.8,'cf4f22'),(3.7,'b23f1e')]); s.plastic(ast,.22,.6)
            hot=ga(xx,XV+.1,.55)*sm(-2.1,-1.5,zz)*sm(-.8,-1.2,zz)*(sd>0); s.c=mix(s.c,np.ones_like(s.c)*hx('ff9a3a'),hot*.55); s.e=mix(s.e,np.ones_like(s.c)*hx('ff8a2a')*.4,hot*.6)
            # upper plate: crust (35 km) and the cold stiff mantle below it
            lm=-1.45+.45*ga(xx,XV,.9)+.02*n; above=AA(sd,res); s.put(AA(zz-lm,res)*above*sm(3.4,3.5,xx),'7d6a55','dark_rock',.3,.5); s.line(np.where((sd>0)&(xx>4),zz-lm,9),.012,'4a2f22',.6)
            mo=-.70-.18*ga(xx,XV,1.1)+.015*n; cr=AA(zz-mo,res)*above*(xx>3.5); s.put(cr,np.ones_like(s.c)*hx('bd9f84')*(1+.05*n+.05*n2)[...,None],'dark_rock',.5,.65); s.line(np.where((sd>0)&(xx>4),zz-mo,9),.012,'4a3a30',.7)
            s.put(AA(sd,res)*AA(3.92-xx,res),'70747a','dark_rock',.5,.5)
            # ocean plate: 60 km thick, its crust 7 km
            pl=AA(-sd,res)*AA(sd+1.2+.01*n,res); s.put(pl,ramp(-sd,[(0,'4c5a6c'),(.7,'566171'),(1.2,'6a6468')]),'dark_rock',.3,.9); s.line(np.where(sd<0,sd+1.2,9),.014,'30241f',.6); s.put(AA(-sd,res)*AA(sd+.14,res),'232a35','dark_rock',.6,.8); s.line(sd+.14,.008,'0f1318',.5); s.line(np.where(xx>3.9,sd,9),.014,'0c0f14',.9); s.done()
        face('subduction-front','x',0,X1,300,1); face('subduction-right','r',0,D,220,2)
    if N=='oil':
        X1,D,ZB=12.,3.4,-4.3; x,y=grid(0,X1,0,D,900); n=fb(*x.shape,160,6,3); H=.25+.32*ga(x,5.6,3.4)+.16*n+.05*fb(*x.shape,30,4,8); H=erode(H,12/900,30,.10,-9,.03); s=shade(H,.0133); xx,yy=np.meshgrid(np.linspace(0,X1,3000),np.linspace(0,D,850)); k=ph('aerial_rocks_02',xx,yy,.28); g=sm(-.05,.5,up(n,3000,850)+.25*fb(850,3000,50,4,9)-up(s,3000,850)*.5); c=mix(np.ones((850,3000,3))*hx('cfae7c')*k[...,None],meadow(xx,yy,.5),g*.7); topimg('oil-top',0,X1,0,D,H,c)
        # bottoms of the layers below the folded reference surface; the reservoir is layer 4
        LB=[('d2a868',.55,'excavated_soil_wall'),('b9694a',1.0,'aerial_rocks_02'),('c9b28a',1.45,'excavated_soil_wall'),('5b6674',1.95,'dark_rock'),('e6d3a0',3.25,None),('3b3634',3.85,'dark_rock'),('8d8378',4.5,'dark_rock'),('776f6a',9,'dark_rock')]
        ZG,ZO=-1.66,-2.10
        def face(nm,ax,a0,a1,res,seed):
            s=Sec(nm,a0,a1,ZB,1.3,res,seed); xx=s.A if ax else np.full_like(s.A,X1); yy=np.zeros_like(s.A) if ax else s.A; zz=s.Z; u=fold(xx,yy)+.02*s.fb(2.5,2,9)-zz-1.05; pv=-9
            for i,(c,b,t) in enumerate(LB):
                m=AA(u-pv,res)
                if i!=4: s.put(m,c,t,.33,.75,np.clip((u-max(pv,-1.2))/(b-max(pv,-1.2)),0,1),i)
                else:
                    e,r=grains(xx if ax else yy,zz,.055,5,1.15); w=.30+.06*s.fb(.3,3,8); po=np.clip((w-e)/.10,0,1); body=(.80+.28*r)*(.80+.28*np.clip(e*1.4,0,1)); gr=hx('ecdcb4')*body[...,None]
                    fl=mix(mix(np.ones_like(s.c)*hx('1f78c4'),np.ones_like(s.c)*hx('3a1c0c'),AA(zz-ZO,res)),np.ones_like(s.c)*hx('ffdf3a'),AA(zz-ZG,res)); tint=mix(mix(np.ones_like(s.c)*hx('a9cfe8'),np.ones_like(s.c)*hx('8a5632'),AA(zz-ZO,res)),np.ones_like(s.c)*hx('fbe98a'),AA(zz-ZG,res))
                    k=mix(gr*tint*1.12,fl,po); q=m[...,None]; s.c=s.c*(1-q)+k*q; s.b=s.b*(1-m)+(.30+.5*np.sqrt(np.clip(e,0,1)))*m
                s.line(np.where(pv>-9,u-pv,9),.014,'2b211b',.55); pv=b
            s.done()
        face('oil-front',1,0,X1,300,1); face('oil-right',0,0,D,300,2)
    if N=='groundwater':
        X1,D,ZB=12.,3.6,-5.; x,y=grid(0,X1,0,D,900); H=.10+.12*fb(*x.shape,220,5,5)*sm(0,.5,y+.2); xx,yy=np.meshgrid(np.linspace(0,X1,3000),np.linspace(0,D,900)); c=meadow(xx,yy,.55); topimg('groundwater-top',0,X1,0,D,H,c); R0=lambda x:-3.95+.13*np.sin(x*.8+1)+.06*np.sin(x*2.1)
        def face(nm,ax,a0,a1,res,seed):
            s=Sec(nm,a0,a1,ZB,.7,res,seed); xx=s.A if ax else np.full_like(s.A,X1)+s.A*.5; zz=s.Z; n=s.fb(.8,5,1); e,r=grains(s.A,zz,.032,3); 
            wl=-2.05; wet=AA(wl-zz,res); g=(.72+.4*r)*(.72+.35*np.clip(e*1.5,0,1)); dry=ramp(r,[(0,'b88f58'),(.5,'d6b27a'),(1,'e8cfa0')])*g[...,None]*(1+.06*n[...,None]); w=ramp(r,[(0,'2f6f9e'),(.5,'4a90bf'),(1,'78b2d2')])*g[...,None]; po=np.clip((.3-e)/.12,0,1); dry=mix(dry,np.ones_like(dry)*hx('6b4c2c'),po*.55); w=mix(w,np.ones_like(w)*hx('0f5ea8'),po*.95); k=mix(dry,w,wet); s.c=k.astype('f4'); s.b=(.3+.5*np.sqrt(np.clip(e,0,1))).astype('f4')
            so=AA(zz-(-.42+.05*n),res); s.put(so*1.,'6a4a30','excavated_soil_wall',.5,.9); s.line(zz-R0(xx),.02,'23272c',.8); s.put(AA(R0(xx)-zz,res),'868b92','dark_rock',.28,1.1,bs=1.6); s.done()
        face('groundwater-front',1,0,X1,300,1); face('groundwater-right',0,0,D,300,2)
    if N=='hotspot':
        X1,D,ZB=14.,4.6,-3.5; x,y=grid(0,X1,0,D,1100); n=fb(*x.shape,200,6,1); n2=fb(*x.shape,50,5,2); dx=14/1100; H=np.full(x.shape,-1.2)+.04*n
        def sh(cx,cy,h,R,ex=1,p=1.55):
            # broad dome above the sea, falling to the sea floor below it
            r=np.hypot((x-cx)/ex,y-cy)*(1+.05*n+.02*n2); u=h*(1-(r/R)**p); return np.where(r<R,u,-1.2*(1-np.exp(-np.maximum(r-R,0)*h*p/R/1.2-np.maximum(r-R,0)*.55)))
        def isl(cx,cy,h,w,it,K,ex=1,seed=1,nv=0,cutd=.5):
            q=sh(cx,cy,h,w,ex)+.07*h*(n2+n)*(1-np.hypot(x-cx,y-cy)/w/1.2).clip(0)
            if nv:
                # valleys of an old, rain-cut volcano: sharp ridges between deep radial valleys
                th=np.arctan2(y-cy,(x-cx)/ex)+.34*n+.07*n2; ro=np.hypot((x-cx)/ex,y-cy)/w; g=np.abs(np.sin(nv/2*th+seed+.9*np.sin(2*th+seed)+.5*np.sin(ro*4+th*3)))**.75; g2=np.abs(np.sin(nv*1.5*th+1.3*np.sin(ro*6)+seed))**.8; q=q-h*cutd*(1-g)*(.75+.45*np.sin(2*th+seed*2)*np.sin(3*th+seed))*sm(.02,.42,ro)*sm(1.25,.95,ro)-h*.16*(1-g2)*sm(.2,.6,ro)*sm(1.1,.8,ro)
            return erode(q,dx,it,K,-.01,.10 if nv else .012,seed=seed) if it else q
        A=isl(10.7,2.25,.76,2.0,5,.02,1.28); cr=np.hypot((x-10.7)/1.15,y-2.25); A=np.where(cr<.26,np.minimum(A,A[cr<.31].min()-.05),A)
        B=isl(6.55,2.45,.55,1.25,16,.06,1.12,2,11,.50); C=isl(3.75,2.6,.40,.92,22,.06,1.05,3,9,.62); E=isl(1.5,2.7,.26,.66,26,.06,1.05,4,7,.62)
        H=np.maximum.reduce([H,A,B,C,E]); age=np.select([H==A,H==B,H==C,H==E],[0,1,2,3],0); s=shade(H,dx)
        g=ramp(H+.03*n2,[(-.03,'d9c594'),(.015,'dcc793'),(.03,'6f9a48'),(.25,'4c7f3a'),(.5,'5a7a42'),(.8,'6a6a48')]); g=g*(.66+.34*sm(-.02,.02,H-nd.gaussian_filter(H,10)))[...,None]; g=mix(g,np.ones_like(g)*hx('6b5a42'),sm(1.0,2.4,s)*.45)
        d=np.hypot((x-10.7)/1.28,y-2.25); pn=np.maximum(fb(1500,700,46,5,21),-9); ti=((np.arctan2(y-2.25,x-10.7)+math.pi)/(2*math.pi)*1499); tp=nd.map_coordinates(pn,[ti+22*n,np.clip(d*60,0,699)],order=1,mode='grid-wrap'); tq=nd.map_coordinates(fb(1500,700,14,4,22),[ti+10*n,np.clip(d*90,0,699)],order=1,mode='grid-wrap'); H=H+np.where((age==0)&(H>.03)&(cr>.34),.030*tp+.012*tq,0)*sm(.30,.6,d); lava=ramp(tp+.4*tq,[(-1,'1f1b1a'),(-.3,'352d2a'),(.2,'4b3d36'),(.8,'6b5346'),(1.3,'7d6a5c')]); gr=sm(.1,.9,n+.5*n2+1.3*sm(.9,2.0,d)-.55+.9*sm(2.2,3.4,y)*sm(.6,1.5,d)); yc=mix(lava,np.ones_like(lava)*hx('5c7f3e')*(1+.15*n2[...,None]),gr*.9); c=np.where((age==0)[...,None],yc,g)
        # glowing flow: runs downhill to the sea on the near side
        fl=np.zeros(x.shape); rn=np.random.default_rng(6)
        def run(px,py,w):
            for i in range(900):
                j,k=int(py/dx),int(px/dx)
                if not(2<j<x.shape[0]-3 and 2<k<x.shape[1]-3) or H[j,k]<-.01: return px,py
                gy,gx=(Hs[j+2,k]-Hs[j-2,k]),(Hs[j,k+2]-Hs[j,k-2]); m=math.hypot(gx,gy)+1e-9; a=.25*math.sin(i*.05+w*90); ux,uy=-gx/m,-gy/m; px+=dx*.8*(ux-uy*a); py+=dx*.8*(uy+ux*a); np.maximum(fl,np.exp(-((x-px)**2+(y-py)**2)/w**2),out=fl) if i%2==0 else 0
            return px,py
        Hs=nd.gaussian_filter(H,9); ends=[run(10.85,1.92,.050),run(10.30,2.0,.034),run(11.15,2.1,.036)]; print('ends',ends); json.dump(ends,open(WK+'hotspot-ends.json','w')); fl=np.where(H>-.02,fl,0); hot=sm(.35,.75,fl+.12*n2); pool=sm(.17,.14,cr+.01*n2); hot=np.maximum(hot,pool); c=mix(c,np.ones_like(c)*hx('2a1a14'),sm(.1,.3,fl)); em=ramp(hot*(.8+.25*n2),[(0,'000000'),(.45,'c82a06'),(.75,'ff6a10'),(1,'ffc23c')])*(hot>.02)[...,None]; c=mix(c,em,hot)
        w,h=3300,int(3300*D/X1); c=up(c.astype('f4'),w,h); xx,yy=np.meshgrid(np.linspace(0,X1,w),np.linspace(0,D,h)); c*=(.60+.40*ph('dark_rock',xx,yy,.55))[...,None]; topimg('hotspot-top',0,X1,0,D,H,c); save('hotspot-top-e',up(em.astype('f4'),w,h)[::-1])
        sd=sm(-.42,-.01,H); wc=ramp(nd.gaussian_filter(sd,3),[(0,'0e4a86'),(.6,'1a66a4'),(.88,'2a88b4'),(1,'62b8c6')]); foam=ga(H,-.004,.008)*(.3+.7*sm(-.3,.5,n2)); wc=mix(wc,np.ones_like(wc),np.clip(foam,0,1)*.65); save('hotspot-sea',up(wc.astype('f4'),w,h)[::-1])
        def face(nm,ax,a0,a1,res,seed):
            s=Sec(nm,a0,a1,ZB,1.0,res,seed); xx=s.A if ax else np.full_like(s.A,X1); zz=s.Z; n=s.fb(.9,5,1); ht=ramp(-zz+.1*n,[(1.9,'dc6a38'),(3.4,'b9431f')]); s.plastic(ht,.2,.6)
            if ax:
                pc=10.7+.05*np.sin(zz*3); wd=.42+1.5*sm(-2.75,-2.05,zz)**2; pm=np.clip(1-np.abs(xx-pc)/wd,0,1)*sm(-1.78,-1.95,zz); k=sm(0,.7,pm+.08*n); s.c=mix(s.c,ramp(pm,[(0,'f0702a'),(1,'ffb640')]),k); s.e=mix(s.e,ramp(pm,[(0,'f0702a'),(1,'ffb640')])*.75,k)
            s.put(AA(zz+1.9+.02*n,res),'565c68','dark_rock',.3,.9); s.line(zz+1.9+.02*n,.014,'2a1c16',.6); s.put(AA(zz+1.36+.01*n,res),'39404c','dark_rock',.4,.9); s.line(zz+1.36+.01*n,.01,'15181d',.5)
            s.put(AA(zz+1.20+.01*n,res),'6a625c','dark_rock',.5,.9)
            if ax:
                for px,w0,tx in((10.7,.05,10.68),):
                    l=px+(tx-px)*sm(-1.9,.3,zz)+.05*np.sin(zz*5); pm=AA(w0-np.abs(xx-l),res)*AA(zz+2.0,res)*sm(-.42,-1.05,zz); s.put(pm,'ff9a22',None,glow=.95)
            s.done()
        face('hotspot-front',1,0,X1,240,1); face('hotspot-right',0,0,D,240,2)
    if N=='volcano':
        X0,X1,D,ZB=-5.6,5.6,4.6,-3.9; x,y=grid(X0,X1,0,D,1000); dx=11.2/1000; n=fb(*x.shape,140,6,1); n2=fb(*x.shape,30,5,2); r=np.hypot(x,y); H=np.maximum(vprof(r,1),0)+.05*n*sm(0,1.5,r)+.06; H=erode(H,dx,40,.075,.0,.03); H=nd.gaussian_filter(H,.7); rim=2.98; H=np.where(r<.34,np.minimum(H,rim-.55*(1-(r/.34)**2)),np.minimum(H,rim+.10*n2*0+.07)); s=shade(H,dx)
        rk=ramp(H+.25*n2,[(0,'77934f'),(.35,'6e8a4a'),(.9,'7a7656'),(1.5,'7d6a5a'),(2.4,'6a5a54'),(3.0,'54484a')]); rk=mix(rk,np.ones_like(rk)*hx('a39a92'),sm(.1,.8,n2)*sm(1.1,2.,H)*.45); rk=mix(rk,np.ones_like(rk)*hx('5a4a42'),sm(.9,1.9,s)*.5*sm(.3,1,H)); w,h=3000,int(3000*D/11.2); c=up(rk.astype('f4'),w,h); xx,yy=np.meshgrid(np.linspace(X0,X1,w),np.linspace(0,D,h)); c*=(.55+.45*ph('aerial_rocks_02',xx,yy,.4))[...,None]; topimg('volcano-top',X0,X1,0,D,H,c)
        def face(nm,ax,a0,a1,res,seed):
            s=Sec(nm,a0,a1,ZB,3.3,res,seed); xx=s.A if ax else np.full_like(s.A,X1); zz=s.Z; yy=0 if ax else s.A; rr=np.hypot(xx,yy); n=s.fb(1.,5,1); n2=s.fb(.25,4,2); i=0; und=.06*np.sin(xx*.9+1)
            # old bedrock the cone stands on
            for b,cx,t in((.06,'9a8468','excavated_soil_wall'),(-.75,'a88f74','dark_rock'),(-1.35,'8a7668','dark_rock'),(-2.1,'786a62','dark_rock'),(-3.0,'655b58','dark_rock')): s.put(AA(b+und-zz,res),cx,t,.3,.85,np.clip((b-zz)/.8,0,1),i); s.line(zz-b-und,.012,'3a2e28',.55); i+=1
            if ax:
                T=np.linspace(0,1.02,160); cols=s.A[0]; V=np.stack([vprof(np.abs(cols),t) for t in T]); tt=np.zeros_like(zz); zc=zz[:,0]; wob=.03*s.fb(1.2,3,11)
                V=np.maximum.accumulate(V+T[:,None]*1e-4,0)
                for j in range(len(cols)): tt[:,j]=np.interp(zc,V[:,j],T)
                tt=tt+wob*.5*tt; rn=np.random.default_rng(4); ed=[0]; 
                while ed[-1]<1.1: ed.append(ed[-1]+(rn.uniform(.040,.070) if len(ed)%2 else rn.uniform(.018,.034)))
                ed=np.array(ed); k=np.searchsorted(ed,tt.ravel()).reshape(tt.shape)-1; k=np.clip(k,0,len(ed)-2); fr=(tt-ed[k])/(ed[k+1]-ed[k]); ash=k%2==0
                # lava flows are tongues: each one stops somewhere on the flank
                side=(xx>0).astype(int); ln=rn.uniform(2.6,7.5,(len(ed),2))[k,side]; lav=(~ash)&(rr<ln*(.35+.65*tt)+.15*n2); v=rn.random(len(ed))[k]
                e,gr=grains(xx,zz,.045,8); ca=ramp(v,[(0,'b9aea2'),(.5,'cdbfae'),(1,'a79a90')])*(.82+.25*gr*(e>.2)+.06*n2)[...,None]; cl=ramp(v,[(0,'4e3630'),(.5,'5f3c34'),(1,'44383a')]); cone=AA(zz-.06-und,res)
                s.put(cone,ca,'excavated_soil_wall',.6,.3); s.put(cone*lav,cl,'dark_rock',.55,1.0); q=np.minimum(fr,1-fr)*(ed[k+1]-ed[k])*3.; s.line(np.where(zz>.06+und,q,9),.010,'2a2220',.5)
                # magma body in solid rock: glowing, with baked rock around it, and the narrow pipe
                mr=np.hypot(xx/1.75,(zz+2.35)/.72)+.10*n2*.8+.07*np.sin(xx*2.3+.6)+.05*n; pw=.058+.05*sm(-1.3,-1.9,zz)+.05*sm(2.25,2.5,zz)+.008*n2; pd=pw-np.abs(xx-.03*np.sin(zz*2.1)); pp=(zz>-2.2)&(zz<2.5)
                md=np.maximum((1-mr)*.7,np.where(pp,pd,-9)); dk=.030-np.abs((zz-(.15+.55*(xx-.02)+.045*np.sin(xx*4.3)+.02*np.sin(xx*9+1)))/1.14); dk=np.where((xx>0)&(xx<2.25),dk,-9); dm=AA(dk,res)
                hl=np.clip(1-np.maximum(-md,0)/.34,0,1)**1.6*(md<0); s.c=mix(s.c,np.ones_like(s.c)*hx('7a2413'),hl*.75); s.e=mix(s.e,np.ones_like(s.c)*hx('a03010')*.35,hl)
                hotc=ramp(np.clip(md,0,.5)+.05*n2+.03*n,[(0,'e84a0c'),(.05,'ff7414'),(.18,'ff9a26'),(.5,'ffd056')]); s.put(dm*.95,'f8701a',None,glow=.85); s.put(AA(md,res),hotc,None,glow=.9); s.line(np.where(md>-.1,md,9),.016,'4a140a',.7)
            s.done()
        face('volcano-front',1,X0,X1,300,1); face('volcano-right',0,0,D,300,2)
    if N=='earthquake':
        X1,D,ZB=12.,5.2,-3.7; rn=np.random.default_rng(2); LT=.62
        def hh(x,y): return .05*np.sin(x*.7+.4)+.04*np.sin(y*1.1+x*.3)
        w,h=3200,int(3200*D/X1); xx,yy=np.meshgrid(np.linspace(0,X1,w),np.linspace(0,D,h)); g=meadow(xx,yy,.5); n=fb(h,w,260,5,3); n2=fb(h,w,14,4,4); g*=(1+.10*n)[...,None]; g=g.astype('f4')
        for side in(0,1):
            o=LT*side; c=g.copy(); yr=yy-(1.75+o); a=np.abs(yr); wd=.40; ed=wd+.012*n2; verge=sm(.60,.44,a+.05*n2); c=mix(c,np.ones_like(c)*hx('b79a6c')*(1+.1*n2[...,None]),verge*.85); asp=ph('dark_rock',xx,yy,.9); c=mix(c,np.ones_like(c)*hx('565759')*(.8+.2*asp+.04*n2)[...,None],AA(ed-a,260)); c=mix(c,np.ones_like(c)*hx('ece9dd'),AA(.016-a,260)*((xx%.62)<.36)*.95); c=mix(c,np.ones_like(c)*hx('ece9dd'),AA(.010-np.abs(a-.345),260)*.9)
            nr=np.exp(-np.abs(xx-(xf(-THR) if side else 6))/.10)*(.5+.5*sm(-.2,.5,n2+.5*n)); c=mix(c,np.ones_like(c)*hx('5a3f28'),np.clip(nr,0,1)*(a>wd)*.8); save(f'quake-top{side}',c[::-1])
        lay=[('4f3722',.30,'excavated_soil_wall'),('a5713f',.95,'excavated_soil_wall'),('d9b87c',1.45,None),('9c5a3c',2.15,'aerial_rocks_02'),('7f858e',9,'dark_rock')]
        def face(nm,ax,a0,a1,res,seed):
            s=Sec(nm,a0,a1,ZB,.3,res,seed); xx=s.A if ax else np.full_like(s.A,X1); yy=np.zeros_like(xx) if ax else s.A; zz=s.Z; d=(xx-xf(zz))*math.sin(math.atan(FD)) if ax else np.ones_like(xx); rt=d>0; z2=zz+THR*rt; x2=xx-rt*THR/FD; u=hh(x2,yy)-z2; pv=-9; w2=.03*s.fb(1.5,3,9)
            for i,(c,b,t) in enumerate(lay):
                v=u-pv-(.06*np.sin(x2*.8+i*2) if i else 0)-(w2 if i else 0); m=AA(v,res)
                if t: s.put(m,c,t,.33,.95,np.clip((u-max(pv,0))/(b-max(pv,0)),0,1),i)
                else:
                    e,r=grains(s.A,zz,.10,5,1.25); k=ramp(r,[(0,'b08a5a'),(.5,'d3b98e'),(1,'a8a29a')])*(.55+.55*np.sqrt(np.clip(e*1.3,0,1)))[...,None]; q=m[...,None]; s.c=s.c*(1-q)+k*q; s.b=s.b*(1-m)+(.3+.5*np.sqrt(np.clip(e,0,1)))*m
                if i: s.line(v,.012,'2b211b',.5)
                pv=b
            if ax: s.c*=(1-.35*np.exp(-np.abs(d)/.05))[...,None]; s.line(d+.006*s.fb(.3,3,4),.022,'140d0a',.95)
            s.done()
        face('quake-front',1,0,X1,300,1); face('quake-right',0,0,D,300,2)
        s=Sec('quake-scarp',0,D,0,1,300,7); s.put(np.ones_like(s.A),'6b4a2e','excavated_soil_wall',.5,1.); s.put(AA(s.Z-.45,300),'4f3722','excavated_soil_wall',.5,1.); k=AA(.40-np.abs(s.A-1.75),300)*AA(s.Z-.80-.03*s.fb(.1,3,2),300); s.put(k,'3a3a3c','dark_rock',.8,1); s.c*=(.75+.25*sm(0,.5,s.Z))[...,None]; s.done()
    print('painted',N)
# ================================================================ RENDER
else:
    LIB=os.environ.get('EXACT_LIB') or os.path.join(os.path.dirname(os.path.abspath(__file__)),'diagrams','lib.py'); _n=sys.argv[-1]
    exec(open(LIB).read().replace("B=Path(LIB).parent","B=Path(EX)")); TX=Path(TXD); DR=bool(os.environ.get('DRAFT'))
    S.cycles.samples=24 if DR else 110; S.cycles.max_bounces=5; S.render.resolution_percentage=45 if DR else 100; S.cycles.transparent_max_bounces=12
    LD=lambda n:json.load(open(WK+n+'.json'))
    def img(n,data=False):
        i=bpy.data.images.load(WK+n+'.png',check_existing=True)
        if data: i.colorspace_settings.name='Non-Color'
        return i
    def imat(c,b=None,e=None,rough=.85,dist=.02,es=1.,cs=1.):
        m=bpy.data.materials.new(c); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; B_=n['Principled BSDF']; B_.inputs['Roughness'].default_value=rough; B_.inputs['Specular IOR Level'].default_value=.25
        def t(x,d=False): q=n.new('ShaderNodeTexImage'); q.image=img(x,d); q.interpolation='Cubic'; q.extension='EXTEND'; return q.outputs[0]
        l.new(t(c),B_.inputs['Base Color'])
        if b: u=n.new('ShaderNodeBump'); u.inputs['Distance'].default_value=dist; u.inputs['Strength'].default_value=.9; l.new(t(b,True),u.inputs['Height']); l.new(u.outputs[0],B_.inputs['Normal'])
        if e: l.new(t(e),B_.inputs['Emission Color']); B_.inputs['Emission Strength'].default_value=es
        return m
    def uvmesh(v,f,uv,m,smooth=True,name='g'):
        me=bpy.data.meshes.new(name); me.from_pydata(v,[],f); L=me.uv_layers.new(); ix=np.empty(len(me.loops),int); me.loops.foreach_get('vertex_index',ix); L.data.foreach_set('uv',np.asarray(uv,'f4')[ix].ravel()); me.materials.append(m); o=bpy.data.objects.new(name,me); S.collection.objects.link(o)
        if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
        return o
    def gridf(w,h): i=np.arange(w*h).reshape(h,w); return np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4).tolist()
    def sphere(r,m,lo0=-180,lo1=180,la0=-90,la1=90,n=720,disp=None,k=0):
        lo=np.linspace(lo0,lo1,int(n*(lo1-lo0)/360)+1); la=np.linspace(la0,la1,n//2+1); O,A=np.meshgrid(lo,la); R=np.full(O.shape,float(r))
        if disp is not None: h,w=disp.shape; R+=k*disp[np.clip(((90-A)/180*(h-1)).round().astype(int),0,h-1),np.clip(((O+180)/360*(w-1)).round().astype(int),0,w-1)]
        o,a=np.radians(O),np.radians(A); v=np.stack([R*np.cos(a)*np.cos(o),R*np.cos(a)*np.sin(o),R*np.sin(a)],-1).reshape(-1,3); uv=np.stack([(O+180)/360,(A+90)/180],-1).reshape(-1,2); return uvmesh(v.tolist(),gridf(len(lo),len(la)),uv,m)
    gp=lambda lo,la,r=1:V((r*math.cos(math.radians(la))*math.cos(math.radians(lo)),r*math.cos(math.radians(la))*math.sin(math.radians(lo)),r*math.sin(math.radians(la))))
    def view(lo,la,scale,to=(0,0,0),roll=0):
        at=V(to)+gp(lo,la,40); cam(at,to,scale); 
        if roll: S.camera.rotation_quaternion=S.camera.rotation_quaternion@__import__('mathutils').Quaternion((0,0,1),roll)
        bpy.context.view_layer.update(); M=S.camera.matrix_world; return lambda x,y,z:V(to)+(M.to_3x3()@V((x,y,z)))
    def top(n,rough=.9,e=None,bump=None,name=None,H=None,rng=None):
        X0,X1,Y0,Y1=rng or LD(n); H=np.load(WK+n+'.npy') if H is None else H; h,w=H.shape; x,y=np.meshgrid(np.linspace(X0,X1,w),np.linspace(Y0,Y1,h)); v=np.stack([x,y,H],-1).reshape(-1,3); uv=np.stack([(x-X0)/(X1-X0),(y-Y0)/(Y1-Y0)],-1).reshape(-1,2); uvmesh(v.tolist(),gridf(w,h),uv,imat(name or n,None,e,rough)); return H,(X0,X1,Y0,Y1)
    def cut(n,A,hs,zb,pos,dist=.03,rough=.9,es=1.):
        """cut face: A = coordinates along the face, hs = ground height there; pos(a,z) gives the 3D point"""
        a0,a1,z0,z1=LD(n); v=[];uv=[]
        for a,h in zip(A,hs):
            for z in(h,zb): v.append(tuple(pos(a,z))); uv.append(((a-a0)/(a1-a0),(z-z0)/(z1-z0)))
        return uvmesh(v,[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(A)-1)],uv,imat(n,n+'-b',n+'-e',rough,dist,es),False)
    def blk(n,zb,pre=None,rough=.9,e=None,dist=.03):
        H,(X0,X1,Y0,Y1)=top(pre+'-top' if pre else n+'-top',rough,e); h,w=H.shape; cut(n+'-front',np.linspace(X0,X1,w),H[0],zb,lambda a,z:(a,Y0,z),dist); cut(n+'-right',np.linspace(Y0,Y1,h),H[:,-1],zb,lambda a,z:(X1,a,z),dist); return H,(X0,X1,Y0,Y1)
    def blockcam(az,el,pad=1.03):
        """orthographic view, fitted to everything in the scene"""
        bpy.context.view_layer.update(); P_=[o.matrix_world@V(c) for o in S.objects if o.type in('MESH','CURVE') for c in o.bound_box]; C=sum(P_,V((0,0,0)))/len(P_); a,e=math.radians(az),math.radians(el); d=V((math.sin(a)*math.cos(e),-math.cos(a)*math.cos(e),math.sin(e))); cam(C+d*60,C,10); bpy.context.view_layer.update(); I=S.camera.matrix_world.inverted(); q=[I@p for p in P_]; x0,x1,y0,y1=min(p.x for p in q),max(p.x for p in q),min(p.y for p in q),max(p.y for p in q); M=S.camera.matrix_world.to_3x3(); S.camera.location+=M@V(((x0+x1)/2,(y0+y1)/2,0)); W_=(x1-x0)*pad; H_=(y1-y0)*pad; S.camera.data.ortho_scale=max(W_,H_); L=S.render.resolution_x; S.render.resolution_x,S.render.resolution_y=(L,int(L*H_/W_)) if W_>H_ else (int(L*W_/H_),L)
    def sun(az,el,e,size=.05): a,b=math.radians(az),math.radians(el); return light('SUN',(40*math.sin(a)*math.cos(b),-40*math.cos(a)*math.cos(b),40*math.sin(b)),e,size)
    def glow(c,e=1.): m=mat(c,emit=e); m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(0,0,0,1); return m
    def hotmat(c1='ff7a1a',c2='ffe08a',sc=6,e=1.):
        m=glow('ffffff',e); n=m.node_tree.nodes; l=m.node_tree.links; z=n.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value=sc; z.inputs['Detail'].default_value=7; z.inputs['Distortion'].default_value=1.1; r=n.new('ShaderNodeValToRGB'); q=r.color_ramp.elements; q[0].position=.36; q[0].color=hexc(c1); q[1].position=.64; q[1].color=hexc(c2); l.new(z.outputs[0],r.inputs[0]); l.new(r.outputs[0],n['Principled BSDF'].inputs['Emission Color']); return m
    def smoke(at,size,dens=3.,c=(.93,.94,.96),seed=0,emit=.25,sc=1.6,rot=(0,0,0)):
        """soft cloud as a real volume inside an ellipsoid"""
        bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=24,radius=1,location=at,rotation=rot); o=bpy.context.object; o.scale=size; m=bpy.data.materials.new('v'); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; n.remove(n['Principled BSDF']); p_=n.new('ShaderNodeVolumePrincipled'); p_.inputs['Color'].default_value=(*c,1); p_.inputs['Anisotropy'].default_value=.2; p_.inputs['Emission Color'].default_value=(*c,1); tc=n.new('ShaderNodeTexCoord'); ln=n.new('ShaderNodeVectorMath'); ln.operation='LENGTH'; l.new(tc.outputs['Object'],ln.inputs[0]); z=n.new('ShaderNodeTexNoise'); z.noise_dimensions='4D'; z.inputs['W'].default_value=seed; z.inputs['Scale'].default_value=sc; z.inputs['Detail'].default_value=8; z.inputs['Roughness'].default_value=.6; l.new(tc.outputs['Object'],z.inputs['Vector'])
        def M(op,a,b): q=n.new('ShaderNodeMath'); q.operation=op; [l.new(v,q.inputs[i]) if hasattr(v,'links') else setattr(q.inputs[i],'default_value',v) for i,v in enumerate((a,b))]; return q.outputs[0]
        # density = (1 - distance) + noise, clipped
        d=M('ADD',M('SUBTRACT',.78,ln.outputs['Value']),M('MULTIPLY',M('SUBTRACT',z.outputs[0],.5),2.6)); d=M('MAXIMUM',M('MINIMUM',M('MULTIPLY',d,2.2),1.),0.); l.new(M('MULTIPLY',d,dens),p_.inputs['Density']); l.new(M('MULTIPLY',d,emit*dens),p_.inputs['Emission Strength']); l.new(p_.outputs[0],n['Material Output'].inputs['Volume']); o.data.materials.append(m); o.visible_shadow=False; S.cycles.volume_bounces=2; return o
    def protos(kind):
        """trees and bushes made of many small leaves around a dark core"""
        r=random.Random(3); out=[]; pal=[mat(c,rough=.8) for c in(('5f7d38','4f6f33','738f45','3f5d2c') if kind=='leaf' else ('7f8a55','6b774a','939a66','5a6640'))]; br=mat('5b4331',rough=.95)
        for k in range(4):
            g=[((r.uniform(-.55,.55),r.uniform(-.55,.55),r.uniform(.9,1.9)) if kind=='leaf' else (r.uniform(-.6,.6),r.uniform(-.6,.6),r.uniform(.1,.4)),r.uniform(.42,.66)) for _ in range(9 if kind=='leaf' else 5)]; v=[];F=[];mi=[]
            for (x,y,z),q in g:
                for _ in range(520 if kind=='leaf' else 260):
                    n_=V((r.gauss(0,1),r.gauss(0,1),r.gauss(0,1))).normalized(); p=V((x,y,z))+n_*q*r.uniform(.72,1.05); a=V((r.gauss(0,1),r.gauss(0,1),r.gauss(0,1))).normalized(); u=(n_*.5+a).normalized(); w_=u.orthogonal().normalized(); t=u.cross(w_); l=r.uniform(.05,.085)*(1 if kind=='leaf' else 1.25); b=len(v); v+=[p-w_*l,p+t*l*.55,p+w_*l,p-t*l*.55]; F.append((b,b+1,b+2,b+3)); mi.append(min(3,int(r.random()*3+(.9 if p.z<z-.1 else 0))))
            o=mesh(v,F,pal+[br]); o.data.polygons.foreach_set('material_index',mi); S.collection.objects.unlink(o); obs=[o]
            for (x,y,z),q in g: bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=q*.74,location=(x,y,z)); c=bpy.context.object; c.data.materials.append(pal[3]); obs.append(c)
            if kind=='leaf': bpy.ops.mesh.primitive_cone_add(vertices=10,radius1=.12,radius2=.07,depth=1.3,location=(0,0,.5)); c=bpy.context.object; c.data.materials.append(br); obs.append(c)
            S.collection.objects.link(o); bpy.ops.object.select_all(action='DESELECT'); [x.select_set(True) for x in obs]; bpy.context.view_layer.objects.active=o; bpy.ops.object.join(); out.append(o.data); S.collection.objects.unlink(o)
        return out
    def plant(ps,x,y,z,s,r): o=bpy.data.objects.new('t',r.choice(ps)); o.location=(x,y,z); o.scale=(s*r.uniform(.8,1.2),s*r.uniform(.8,1.2),s*r.uniform(.8,1.3)); o.rotation_euler=(0,0,r.uniform(0,6)); S.collection.objects.link(o)
    def at(H,R,x,y): h,w=H.shape; return float(H[min(h-1,max(0,round((y-R[2])/(R[3]-R[2])*(h-1)))),min(w-1,max(0,round((x-R[0])/(R[1]-R[0])*(w-1))))])
    def halfdisc(n,lon,rs=1.,es=.95):
        # cut face: the half disc between the axis and the surface at this longitude
        u=gp(lon,0); N_=180; v=[(0,0,0)]; uv=[(0,.5)]
        for i in range(N_+1): a=-math.pi/2+math.pi*i/N_; p=u*math.cos(a)+V((0,0,math.sin(a))); v.append(tuple(p*rs)); uv.append((math.cos(a)*rs,.5+math.sin(a)/2*rs))
        return uvmesh(v,[(0,i+1,i+2) for i in range(N_)],uv,imat(n,n+'-b',n+'-e',.9,.012,es),False)
    if K=='layers':
        lo,a,b=90,72,177; BG.inputs[1].default_value=.55; P_=view(lo,17,2.06); light('SUN',P_(-20,18,30),2.7,.06); light('SUN',P_(25,2,20),.7,.3)
        sphere(1,imat('earth',None,None,.55),b-360,a,n=1440); halfdisc('discA',a); halfdisc('discB',b); sphere(1220/6371,hotmat('fff0b8','fffbe6',5,1.),n=300)
    if K=='inner-core':
        # closer look at the same cut: one flat section through the centre, the solid inner core stands out of it as a ball
        BG.inputs[1].default_value=.45; P_=view(16,13,1.50); light('SUN',P_(-20,20,30),1.6,.06); ro=3480/6371; ri=1220/6371
        m=imat('discF','discF-b','discF-e',.9,.02,.85); n=m.node_tree.nodes; l=m.node_tree.links; g=n.new('ShaderNodeNewGeometry'); q=n.new('ShaderNodeVectorMath'); q.operation='LENGTH'; l.new(g.outputs['Position'],q.inputs[0]); k=n.new('ShaderNodeMapRange'); k.interpolation_type='SMOOTHSTEP'; k.inputs[1].default_value=.655; k.inputs[2].default_value=.75; k.inputs[3].default_value=1; k.inputs[4].default_value=0; l.new(q.outputs['Value'],k.inputs[0]); l.new(k.outputs[0],n['Principled BSDF'].inputs['Alpha'])
        N_=300; v=[(0,0,0)]; uv=[(.5,.5)]
        for i in range(N_): a=2*math.pi*i/N_; v.append((0,.755*math.cos(a),.755*math.sin(a))); uv.append((.5+math.cos(a)*.755/1.56,.5+math.sin(a)*.755/1.56))
        uvmesh(v,[(0,i+1,(i+1)%N_+1) for i in range(N_)],uv,m,False); tube([(0,ro*math.cos(i/90*math.pi),ro*math.sin(i/90*math.pi)) for i in range(180)],.0035,glow('ffd98a',1),1)
        # pale in the middle, golden at the rim, so that it reads as a solid glowing ball
        b_=hotmat('fff6c2','fffef0',3,1.); n=b_.node_tree.nodes; l=b_.node_tree.links; w_=n.new('ShaderNodeLayerWeight'); w_.inputs[0].default_value=.42; x=n.new('ShaderNodeMix'); x.data_type='RGBA'; x.inputs[7].default_value=hexc('ffd84a'); r=n['Principled BSDF'].inputs['Emission Color'].links[0].from_socket; pw=n.new('ShaderNodeMath'); pw.operation='POWER'; pw.inputs[1].default_value=3.; l.new(w_.outputs['Facing'],pw.inputs[0]); l.new(pw.outputs[0],x.inputs[0]); l.new(r,x.inputs[6]); l.new(x.outputs[2],n['Principled BSDF'].inputs['Emission Color']); o=sphere(ri,b_,n=400); o.visible_shadow=False
    if K=='tectonics':
        BG.inputs[1].default_value=.62; P_=view(34,16,2.07); light('SUN',P_(-18,20,30),2.5,.06); sphere(1,imat('plates',None,None,.6),n=1440)
    if K=='pangaea':
        h=np.load(WK+'pangaea-h.npy'); BG.inputs[1].default_value=.6; P_=view(16,-10,2.07); light('SUN',P_(-18,20,30),2.7,.06); sphere(1,imat('pangaea',None,None,.65),n=1800,disp=np.maximum(h,0),k=5.5e-6)
    def drops(pts,c1='ff8a1e',c2='ffdf7a'):
        m=hotmat(c1,c2,5,1.)
        for x,z,r in pts:
            bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=20,radius=r,location=(x,-.02,z)); o=bpy.context.object; bpy.ops.object.shade_smooth(); o.data.materials.append(m); o.visible_shadow=False
            for v in o.data.vertices:
                t=(v.co.z/r+1)/2; f=1-.62*max(0,t-.45)**1.1*1.3; v.co.x*=f; v.co.y*=f*.55; v.co.z*=1+.55*max(0,t-.5)
    if K=='subduction':
        BG.inputs[1].default_value=.72; sun(-38,42,2.9); H,R=blk('subduction',-3.7); X=np.linspace(0,12,H.shape[1]); xc=float(X[np.argmax(H[0]>0)]); n=260
        # sea: top surface over the real bed, and a see-through face in front
        sea=mat('2c86bd',rough=.12); nn=sea.node_tree.nodes; z=nn.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value=9; z.inputs['Detail'].default_value=6; tc=nn.new('ShaderNodeTexCoord'); sea.node_tree.links.new(tc.outputs['Object'],z.inputs['Vector']); b_=nn.new('ShaderNodeBump'); b_.inputs['Distance'].default_value=.02; b_.inputs['Strength'].default_value=.5; sea.node_tree.links.new(z.outputs[0],b_.inputs['Height']); sea.node_tree.links.new(b_.outputs[0],nn['Principled BSDF'].inputs['Normal'])
        ys=np.linspace(0,3.4,40); v=[];F=[]
        for j,y in enumerate(ys):
            row=H[min(H.shape[0]-1,int(y/3.4*(H.shape[0]-1)))]; xe=float(X[np.argmax(row>.004)])+.03
            for i in range(61): v.append((xe*i/60,y,0))
        mesh(v,gridf(61,40),sea,True)
        f_=hmat([(-.75,'0b2f5e'),(-.3,'17588f'),(0,'3f9ccb')],2,-.75,0); f_.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.3; A=np.linspace(0,xc,n); v=[]
        for a in A: v+=[(a,-.006,0),(a,-.006,min(0,float(np.interp(a,X,H[0]))))]
        mesh(v,[(2*i,2*i+1,2*i+3,2*i+2) for i in range(n-1)],f_)
        pts=[(float(np.interp(-z,-SZ,SX))+g_+r_,z,r_) for z,g_,r_ in((-1.90,.10,.07),(-1.74,.42,.08),(-1.60,.08,.065),(-1.46,.36,.10),(-1.52,.80,.07),(-1.27,.74,.085),(-1.04,.98,.11))]; drops(pts,'ffb838','ffe38a')
        ho=hotmat('ff7a18','ffd560',5,1.); blob([((XV+.02,0,-.62),(.34,.05,.12)),((XV+.28,0,-.55),(.16,.05,.08)),((XV-.24,0,-.68),(.16,.05,.08))],ho,.02,5); taper([(XV+.02,-.012,-.6),(XV+.03,-.012,-.2),(XV-.01,-.012,.2),(XV,-.012,.78)],.05,.022,ho)
        for y,s_ in((0.02,1),(1.35,.9),(2.65,1)): smoke((XV+.10,y,1.08),(.24*s_,.20*s_,.30*s_),18,c=(.80,.80,.82),seed=y,emit=.12)
        blockcam(14,19)
    if K=='oil':
        BG.inputs[1].default_value=.74; sun(-38,45,2.8); H,R=blk('oil',-4.3,dist=.04); r=random.Random(4); ps=protos('bush')
        for _ in range(170):
            x,y=r.uniform(.1,11.9),r.uniform(.15,3.3)
            plant(ps,x,y,at(H,R,x,y),r.uniform(.025,.065),r)
        az,el=14,17; a,e=math.radians(az),math.radians(el); d=V((math.sin(a)*math.cos(e),-math.cos(a)*math.cos(e),math.sin(e))); rt=V((math.cos(a),math.sin(a),0)); up_=d.cross(rt); C=V((10.0,-.3,2.55)); Rr=1.5; f=lambda x,y,z=0:C+rt*x+up_*y+d*z
        # grains: circles pushed apart until they just touch, then given depth
        g=np.random.default_rng(3); N_=40; p=g.uniform(-1,1,(N_,2))*Rr; rad=g.uniform(.17,.33,N_)
        for it in range(900):
            dd=p[:,None]-p[None]; L=np.sqrt((dd**2).sum(-1))+np.eye(N_); ov=np.clip((rad[:,None]+rad[None])*1.05-L,0,9)*(1-np.eye(N_)); p+=(dd/L[...,None]*ov[...,None]).sum(1)*.28; p*=1-.0012
        ms=[vivid(c,'brown_mud_dry-d.jpg','brown_mud_dry-n.jpg',1.1,.8,1.15) for c in('ead39c','dfc184','f2e2b8','d3b27a')]
        for m in ms: m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.45
        for i in range(N_):
            if math.hypot(*p[i])>Rr+.30: continue
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=5,radius=rad[i],location=(0,0,0)); o=bpy.context.object; bpy.ops.object.shade_smooth(); o.data.materials.append(ms[i%4])
            for v in o.data.vertices: v.co*=1+.26*noise.noise(v.co/rad[i]*.9+V((i*3.1,0,0)))+.03*noise.noise(v.co/rad[i]*4+V((i,0,0)))
            o.location=f(p[i][0],p[i][1],-.1)
            # keep the grains inside the glass
            w_=o.modifiers.new('b','BOOLEAN'); w_.operation='INTERSECT'; w_.solver='EXACT'; G.setdefault('cut',[]).append(w_)
        bpy.ops.mesh.primitive_cylinder_add(vertices=128,radius=Rr*.985,depth=1.6); cy=bpy.context.object; cy.rotation_mode='QUATERNION'; cy.rotation_quaternion=d.to_track_quat('Z','Y'); cy.location=f(0,0,0); cy.hide_render=True; cy.hide_viewport=False
        for w_ in G['cut']: w_.object=cy
        oil=mat('5a2e0c',rough=.12,emit=.12); bpy.ops.mesh.primitive_circle_add(vertices=128,radius=Rr,fill_type='NGON',location=f(0,0,-.1)); o=bpy.context.object; o.rotation_mode='QUATERNION'; o.rotation_quaternion=d.to_track_quat('Z','Y'); o.data.materials.append(oil)
        st=mat('4b5563',rough=.28,metal=.7); bpy.ops.mesh.primitive_torus_add(major_segments=160,minor_segments=24,major_radius=Rr+.03,minor_radius=.10,location=f(0,0,.1)); o=bpy.context.object; o.rotation_mode='QUATERNION'; o.rotation_quaternion=d.to_track_quat('Z','Y'); bpy.ops.object.shade_smooth(); o.data.materials.append(st)
        bpy.ops.mesh.primitive_cylinder_add(vertices=128,radius=Rr+.05,depth=.3,location=f(0,0,-.3)); o=bpy.context.object; o.rotation_mode='QUATERNION'; o.rotation_quaternion=d.to_track_quat('Z','Y'); o.data.materials.append(st)
        # two thin lines from the glass to a small ring in the oil zone
        t_=V((6.35,-.03,-1.88)); wt=mat('20262e',rough=.5); bpy.ops.mesh.primitive_torus_add(major_segments=64,minor_segments=10,major_radius=.13,minor_radius=.022,location=t_,rotation=(math.pi/2,0,0)); bpy.context.object.data.materials.append(wt)
        q=S.render.resolution_x; u2=(t_-C)-d*((t_-C).dot(d)); u2.normalize(); pr=u2.cross(d); 
        for s_ in(-1,1): tube([t_+pr*s_*.13-V((0,.02,0)),C+pr*s_*(Rr+.03)+u2*.0+d*.0],.012,wt)
        for o in list(S.objects)[-9:]: o.visible_shadow=False
        blockcam(az,el)
    if K=='groundwater':
        BG.inputs[1].default_value=.74; sun(-38,45,2.8); H,R=top('groundwater-top'); X=np.linspace(0,12,H.shape[1]); xw,rw,wl=7.9,.62,-2.05; zb=-3.35; ZB=-5.
        m1=[imat('groundwater-front','groundwater-front-b','groundwater-front-e',.92,.03)]; a0,a1,z0,z1=LD('groundwater-front'); u_=lambda x,z:((x-a0)/(a1-a0),(z-z0)/(z1-z0))
        def fr(xa,xb,zt,zbt): A=np.linspace(xa,xb,160); v=[];uv=[]; [(v.extend([(a,0,zt(a)),(a,0,zbt)]),uv.extend([u_(a,zt(a)),u_(a,zbt)])) for a in A]; uvmesh(v,[(2*i,2*i+1,2*i+3,2*i+2) for i in range(159)],uv,m1[0],False)
        hf=lambda a:float(np.interp(a,X,H[0])); fr(0,xw-rw,hf,ZB); fr(xw+rw,12,hf,ZB); fr(xw-rw,xw+rw,lambda a:zb,ZB); cut('groundwater-right',np.linspace(0,3.6,H.shape[0]),H[:,-1],ZB,lambda a,z:(12,a,z))
        # the shaft, cut in half: stone lining, dry above, water below the same level as in the ground
        r=random.Random(2); sts=[vivid(c,'dark_rock-d.jpg','dark_rock-n.jpg',1.1) for c in('b3aca2','a39a8e','c2b9aa','948c82')]; wetm=[vivid(c,'dark_rock-d.jpg','dark_rock-n.jpg',1.1) for c in('5f7f95','557389','6b8da3','4c6a80')]
        nr=27; dz=(hf(xw)+.42-zb)/nr
        for k in range(nr):
            z=zb+dz*(k+.5); nb=11; full=z>hf(xw)+.02
            for j in range(nb*2 if full else nb+1):
                t=math.pi*(j+(k%2)*.5)/nb
                if not full and t>math.pi*1.02: continue
                bpy.ops.mesh.primitive_cube_add(size=1,location=(xw+(rw-.03)*math.cos(t),(rw-.03)*math.sin(t)+(.0 if not full else 0),z),rotation=(0,0,t)); o=bpy.context.object; o.scale=(.17,math.pi*rw/nb*.93,dz*.90); o.data.materials.append((wetm if z<wl else sts)[r.randrange(4)]); b_=o.modifiers.new('b','BEVEL'); b_.width=.018; b_.segments=2
        v=[];N_=40
        for i in range(N_+1): t=math.pi*i/N_; v+=[(xw+(rw-.13)*math.cos(t),(rw-.13)*math.sin(t),hf(xw)+.1),(xw+(rw-.13)*math.cos(t),(rw-.13)*math.sin(t),zb)]
        mesh([(x,y*1.08+.03,z) for x,y,z in v],[(2*i,2*i+1,2*i+3,2*i+2) for i in range(N_)],mat('3a342e'))
        wm=mat('2f86c6',rough=.08,alpha=.70); ww=mat('8fd0ef',rough=.05); ri=rw-.12; mesh([(xw-ri,.02,wl),(xw+ri,.02,wl),(xw+ri,.02,zb),(xw-ri,.02,zb)],[(0,1,2,3)],wm); mesh([(xw,.02,wl)]+[(xw+ri*math.cos(math.pi*i/40),.02+ri*math.sin(math.pi*i/40),wl) for i in range(41)],[(0,i+1,i+2) for i in range(40)],ww)
        mesh([(xw+(rw+.0)*math.cos(math.pi*i/40),(rw)*math.sin(math.pi*i/40),zb) for i in range(41)],[tuple(range(41))],sts[3])
        # pebbles standing out of the cut face: dry and sandy above the line, wet and blue below it
        g=np.random.default_rng(8); pts=[]; cells={}; n_=0
        def pebble(face,rr,tries):
            nonlocal_=0
            for _ in range(tries):
                a=g.uniform(.06,11.94) if face==0 else g.uniform(.06,3.54); z=g.uniform(-3.95,-.50); q=rr*g.uniform(.8,1.2)
                if z-q<-3.80+.10*math.sin(a*.8+1) or (face==0 and abs(a-xw)<rw+.10+q and z>zb-q-.05): continue
                c=(face,int(a/.3),int(z/.3)); ok=True
                for i in(-1,0,1):
                    for j in(-1,0,1):
                        for(a2,z2,q2) in cells.get((face,c[1]+i,c[2]+j),()):
                            if (a-a2)**2+(z-z2)**2<(q+q2)**2*.98: ok=False
                if ok: cells.setdefault(c,[]).append((a,z,q)); pts.append((face,a,z,q))
        for rr,t in((.135,1500),(.10,2600),(.07,6000),(.045,12000)): [pebble(f_,rr,t//(1 if f_==0 else 3)) for f_ in(0,1)]
        print('pebbles',len(pts)); dry=[vivid(c,'brown_mud_dry-d.jpg','brown_mud_dry-n.jpg',1.2,.8,1.2) for c in('c9a878','b3926a','ddc9a2','9f9284','c08f62')]; wet=[vivid(c,'brown_mud_dry-d.jpg','brown_mud_dry-n.jpg',1.2,.8,1.2) for c in('6d9dbb','5688ab','86b0c6','4a7896','7496a8')]; [setattr(m.node_tree.nodes['Principled BSDF'].inputs['Roughness'],'default_value',.25) for m in wet]; pr=[]
        for k in range(6):
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3,radius=1,location=(0,0,-99)); o=bpy.context.object; bpy.ops.object.shade_smooth()
            for v in o.data.vertices: v.co*=1+.28*noise.noise(v.co*.9+V((k*7.,0,0)))+.05*noise.noise(v.co*3+V((k*7.,0,0)))
            pr.append(o.data); S.collection.objects.unlink(o)
        MS={}
        for f_,a,z,q in pts:
            key=(int(g.integers(6)),int(g.integers(5)),z+q*.2<wl)
            if key not in MS: me=pr[key[0]].copy(); me.materials.clear(); me.materials.append((wet if key[2] else dry)[key[1]]); MS[key]=me
            o=bpy.data.objects.new('p',MS[key]); S.collection.objects.link(o); o.location=(a,0,z) if f_==0 else (12,a,z); t=g.uniform(-.5,.5); 
            if f_==0: o.scale=(q*1.08,q*.42,q*.84); o.rotation_euler=(0,t,0)
            else: o.scale=(q*.42,q*1.08,q*.84); o.rotation_euler=(t,0,0)
        # the water line, drawn thin on both faces
        lm=glow('d8f3ff',.7); tube([(0,-.012,wl),(xw-rw,-.012,wl)],.012,lm); tube([(xw+rw,-.012,wl),(12.012,-.012,wl),(12.012,3.6,wl)],.012,lm)
        wood=vivid('8a6242','brown_mud_dry-d.jpg','brown_mud_dry-n.jpg',1.5); g0=hf(xw)+.4
        for s_ in(-1,1): tube([(xw+s_*(rw+.02),.05,g0-.5),(xw+s_*(rw+.02),.05,g0+.95)],.05,wood)
        tube([(xw-rw-.15,.05,g0+.85),(xw+rw+.28,.05,g0+.85)],.055,wood); tube([(xw+rw+.28,.05,g0+.85),(xw+rw+.28,.05,g0+.62),(xw+rw+.45,.05,g0+.62)],.022,mat('50555c',metal=.6,rough=.4)); rp=mat('d8c48e'); tube([(xw-.12+i*.004,.05+.065*math.cos(i*.7),g0+.85+.065*math.sin(i*.7)) for i in range(60)],.014,rp); tube([(xw+.06,-.02,g0+.85),(xw+.06,.12,wl+.42)],.014,rp); cone((xw+.06,.12,wl+.02),(xw+.06,.12,wl+.28),.10,.13,mat('7d8791',metal=.6,rough=.4)); tube([(xw+.06+.13*math.cos(t/12*math.pi),.12,wl+.28+.14*math.sin(t/12*math.pi)) for t in range(13)],.010,mat('50555c'))
        ps=protos('leaf'); r=random.Random(11); [plant(ps,x,y,at(H,R,x,y)-.02,s_,r) for x,y,s_ in((1.5,2.2,.55),(2.7,2.8,.42),(.8,3.0,.40),(10.9,2.7,.50),(10.1,3.1,.36),(4.6,3.0,.34))]
        for _ in range(60):
            x,y=r.uniform(.2,11.8),r.uniform(.3,3.4)
            if abs(x-xw)>1.1: plant(ps,x,y,at(H,R,x,y)-.03,r.uniform(.03,.08),r)
        blockcam(18,20)
    if K=='hotspot':
        BG.inputs[1].default_value=.72; sun(-42,40,2.9); H,R=blk('hotspot',-3.4,e='hotspot-top-e'); X=np.linspace(0,14,H.shape[1]); m=imat('hotspot-sea',None,None,.14); nn=m.node_tree.nodes; z=nn.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value=5; z.inputs['Detail'].default_value=7; tc=nn.new('ShaderNodeTexCoord'); m.node_tree.links.new(tc.outputs['Object'],z.inputs['Vector']); b_=nn.new('ShaderNodeBump'); b_.inputs['Distance'].default_value=.03; b_.inputs['Strength'].default_value=.45; m.node_tree.links.new(z.outputs[0],b_.inputs['Height']); m.node_tree.links.new(b_.outputs[0],nn['Principled BSDF'].inputs['Normal'])
        uvmesh([(0,0,0),(14,0,0),(14,4.6,0),(0,4.6,0)],[(0,1,2,3)],[(0,0),(1,0),(1,1),(0,1)],m,False); f_=hmat([(-1.25,'0b2f5e'),(-.5,'17588f'),(0,'3f9ccb')],2,-1.25,0); f_.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.3
        for path,hs in(([(x,-.006) for x in X],H[0]),([(14.006,y) for y in np.linspace(0,4.6,H.shape[0])],H[:,-1])): v=[]; [v.extend([(x,y,0),(x,y,min(0,float(h)))]) for (x,y),h in zip(path,hs)]; mesh(v,[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(path)-1)],f_)
        for i,(x,y) in enumerate(json.load(open(WK+'hotspot-ends.json'))): smoke((x+.02,y-.10,.13),(.24,.15,.17),22,seed=i*3+1,emit=.1); smoke((x+.20,y-.05,.34),(.28,.18,.20),10,seed=i*3+2,emit=.1)
        ps=protos('leaf'); r=random.Random(7)
        for _ in range(5200):
            x,y=r.uniform(.3,8.4),r.uniform(.9,4.2); z=at(H,R,x,y)
            if .035<z and noise.noise(V((x*3,y*3,1)))>-.25: plant(ps,x,y,z-.008,r.uniform(.016,.030),r)
        blockcam(12,27)
    if K=='volcano':
        BG.inputs[1].default_value=.72; sun(-40,42,2.9); H,R=blk('volcano',-3.9); ps=protos('leaf'); r=random.Random(1)
        for _ in range(900):
            x,y=r.uniform(-5.5,5.5),r.uniform(.1,4.5); d=math.hypot(x,y)
            if d>3.3+r.uniform(-.3,1.2) and noise.noise(V((x*.8,y*.8,3)))>-.15: plant(ps,x,y,at(H,R,x,y)-.02,r.uniform(.05,.105),r)
        mesh([(.20*math.cos(math.pi*i/40),.20*math.sin(math.pi*i/40),2.50) for i in range(41)],[tuple(range(41))],hotmat('ff6a10','ffd860',8,1.))
        smoke((.08,.1,3.35),(.42,.40,.62),16,c=(.72,.72,.74),seed=2,emit=.09); smoke((.42,.25,4.15),(.75,.6,.66),12,c=(.76,.76,.78),seed=5,emit=.09); smoke((1.05,.4,4.85),(1.05,.75,.62),8,c=(.80,.80,.82),seed=8,emit=.10)
        blockcam(8,15)
    if K=='earthquake':
        BG.inputs[1].default_value=.74; sun(-46,42,2.8); D=5.2; LT=.62; hh=lambda x,y:.05*math.sin(x*.7+.4)+.04*math.sin(y*1.1+x*.3); xr=xf(-THR)
        for s_,(a,b) in enumerate(((0,6.),(xr,12.))):
            w,h=200,120; x,y=np.meshgrid(np.linspace(a,b,w),np.linspace(0,D,h)); x2=x-s_*THR/FD; z=.05*np.sin(x2*.7+.4)+.04*np.sin(y*1.1+x2*.3)-s_*THR; uvmesh(np.stack([x,y,z],-1).reshape(-1,3).tolist(),gridf(w,h),np.stack([x/12,y/D],-1).reshape(-1,2),imat(f'quake-top{s_}'))
        A=np.r_[np.linspace(0,6,120),np.linspace(6.0005,xr,20),np.linspace(xr+.0005,12,120)]; hs=[hh(x,0) if x<=6 else (hh(6,0)+(hh(6,0)-THR-hh(6,0))*(x-6)/(xr-6) if x<xr else hh(x-THR/FD,0)-THR) for x in A]; cut('quake-front',A,hs,-3.7,lambda a,z:(a,0,z)); Y=np.linspace(0,D,120); cut('quake-right',Y,[hh(12-THR/FD,y)-THR for y in Y],-3.7,lambda a,z:(12,a,z))
        v=[];uv=[]; [(v.extend([(6,y,hh(6,y)),(xr,y,hh(6,y)-THR)]),uv.extend([(y/D,1),(y/D,0)])) for y in Y]; uvmesh(v,[(2*i,2*i+1,2*i+3,2*i+2) for i in range(119)],uv,imat('quake-scarp','quake-scarp-b',None,.95,.05),False)
        gz=lambda x,y:hh(x,y) if x<=6 else hh(x-THR/FD,y)-THR
        wd=vivid('a57c55','brown_mud_dry-d.jpg','brown_mud_dry-n.jpg',1.6); r=random.Random(3); yf=3.05
        for s_,(a,b) in enumerate(((.15,5.95),(xr+.05,11.9))):
            y=yf+LT*s_; n_=12; xs=[a+(b-a)*i/(n_-1) for i in range(n_)]
            for x in xs: box((x,y,gz(x,y)+.19),(.055,.055,.46),wd,(r.uniform(-.03,.03),r.uniform(-.04,.04),0),.008)
            for h_ in(.16,.31): tube([(x,y-.035,gz(x,y)+h_) for x in np.linspace(a,b,60)],.020,wd)
        ps=protos('leaf')
        for x,y,s_ in((1.2,4.3,.42),(2.2,4.75,.34),(3.6,4.4,.38),(8.2,4.75,.36),(9.6,4.6,.42),(10.9,4.8,.34),(4.8,4.85,.30)): plant(ps,x,y,gz(x,y)-.02,s_,r)
        for _ in range(170):
            x,y=r.uniform(.1,11.9),r.uniform(.1,5.1)
            if abs(y-(1.75+LT*(x>6)))>.68 and not 5.9<x<xr+.1: plant(ps,x,y,gz(x,y)-.02,r.uniform(.02,.05),r)
        blockcam(20,25)
    S.render.filepath=EX+'/raw/'+K+'.png'; bpy.ops.render.render(write_still=True); print('DONE',K)
