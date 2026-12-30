import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *

def finish(m, S, paint, tris, over=None, bones=None):
    V, N, T = S.mesh(tris); A = ao(V, N, T); c = paint(V, N); c = c * (.45 + .55 * A ** 1.1)[:, None]; W = m.heat(V, T, bones)
    if over: W = over(V, N, W)
    m.add((V, N, T), np.clip(c, 0, 1), 'hide', w=W); return V, N, T
def claws(m, tip, d, bone, r=.035, l=.13, mir=True, col='#2f2620', drop=.05):
    for s, L in ((1, 'L'), (-1, 'R')) if mir else ((1, ''),):
        a = np.array(tip, float) * (1, 1, s); d2 = unit(np.array(d, float) * (1, 1, s)); m.add(loft([(*(a - d2 * r), r), (*(a + d2 * l * .5 + (0, .012, 0)), r * .72), (*(a + d2 * l - (0, drop, 0)), r * .12)], 8, 4), col, 'gloss', bone + L)
def spine(m, names, pts, parent=None):
    for n, p in zip(names, pts): m.joint(n, parent, p); parent = n
def leg(m, n, parent, hip, knee, ankle, toe, tip):
    for s, L in ((1, 'L'), (-1, 'R')):
        q = lambda p: (p[0], p[1], p[2] * s); m.joint(n+'A'+L, parent, q(hip)); m.joint(n+'B'+L, n+'A'+L, q(knee)); m.joint(n+'C'+L, n+'B'+L, q(ankle)); m.joint(n+'D'+L, n+'C'+L, q(toe), q(tip))
def skin(P, N, base, belly, stripe, f=2.2, amt=.7, cut=(-.15, -.6), side=None):
    b = hexc(base) * (.82 + .36 * fbm(P, 3.))[..., None]; n = fbm(P * (1, .45, 1), f, 4.); st = sst(.50, .60, n) * sst(-.35, .35, N[:, 1]); c = mix(b, hexc(stripe) * (.85 + .3 * fbm(P, 5.))[..., None], st * amt); return mix(c, hexc(belly) * (.88 + .2 * fbm(P, 4., 2.))[..., None], sst(cut[0], cut[1], N[:, 1] + .25 * (fbm(P, 2.5, 8.) - .5)))

def trex(name='trex', base='#6f8a45', belly='#ead6a2', stripe='#2d4a2c', slim=1., tris=17000):
    m = Model(name); S = Sculpt(.034, (-3.9, -.1, -1), (3.2, 3.5, 1)); k = slim
    S.chain([(-3.7,1.86,0,.03),(-2.9,1.76,0,.105),(-2.1,1.74,0,.2),(-1.2,1.8,0,.36*k),(-.4,1.86,0,.55*k),(.3,1.92,0,.62*k),(.9,2.1,0,.54*k),(1.3,2.42,0,.38*k),(1.58,2.76,0,.33)], .1, .84)
    S.chain([(1.66,2.95,0,.335),(2.05,2.99,0,.31),(2.45,2.98,0,.275),(2.72,2.95,0,.235)], .16, .74); S.ell((2.72,2.92,0),(.17,.16,.16),.1)      # skull
    S.chain([(1.66,2.72,0,.22),(2.05,2.64,0,.165),(2.45,2.62,0,.135),(2.74,2.63,0,.1)], .05, .95)    # jaw
    S.ell((2.02,3.2,.17),(.21,.1,.09), .06, rz=-.14, mir=True); S.ell((2.5,3.12,.08),(.16,.05,.05), .06, rz=-.1, mir=True); S.ell((1.72,2.86,.24),(.17,.2,.1), .1, mir=True)
    S.ell((2.86,3.0,.1),(.045,.03,.03), .03, mir=True, cut=True)
    S.apply(lambda P, d: -smin(-d, np.maximum(np.maximum(np.abs(P[...,1]-2.765+(P[...,0]-1.95)*.0) - .004 - .055*sst(1.9,2.9,P[...,0]), 1.9-P[...,0]), np.abs(P[...,2])-.5), .03)) # mouth
    S.chain([(-.02,1.72,.33,.42*k),(.24,1.4,.42,.33*k),(.42,1.08,.45,.2)], .16, .85, True); S.chain([(.42,1.08,.45,.19),(.16,.82,.46,.15),(-.08,.54,.46,.095),(.02,.3,.46,.085),(.14,.12,.46,.1)], .09, 1, True)
    for a, l in ((0, .42), (.5, .33), (-.45, .33)): S.chain([(.1,.09,.46,.085),(.14+math.cos(a)*l*.6,.085,.46+math.sin(a)*l*.6,.072),(.14+math.cos(a)*l,.055,.46+math.sin(a)*l,.05)], .05, 1, True)
    S.chain([(1.02,1.92,.36,.13),(1.16,1.68,.48,.09),(1.34,1.62,.48,.06),(1.46,1.7,.45,.05)], .09, 1, True); S.chain([(1.44,1.7,.45,.045),(1.55,1.66,.49,.028)], .03, 1, True); S.chain([(1.44,1.7,.45,.045),(1.56,1.7,.41,.028)], .03, 1, True)
    S.apply(lambda P,d:d + .012*(np.sin(P[...,0]*26+P[...,1]*9)*sst(.6,1.2,P[...,0])*sst(1.75,1.4,P[...,0])) - .02*(fbm(P,3.)-.5), .1); S.soften(1)
    spine(m, ['pelvis','chest','neck','head'], [(-.1,1.85,0),(.65,2.02,0),(1.22,2.38,0),(1.62,2.8,0)]); m.tail['head']=(2.8,2.95,0); spine(m, ['t1','t2','t3','t4','t5'], [(-.75,1.84,0),(-1.4,1.78,0),(-2.05,1.74,0),(-2.65,1.75,0),(-3.2,1.8,0)], 'pelvis'); m.tail['t5']=(-3.7,1.86,0)
    m.joint('jaw','head',(1.78,2.72,0),(2.7,2.63,0)); leg(m,'l','pelvis',(-.02,1.72,.38),(.42,1.08,.45),(-.08,.54,.46),(.14,.1,.46),(.5,.06,.46))
    for s, L in ((1,'L'),(-1,'R')): m.joint('arm'+L,'chest',(1.02,1.92,.36*s),(1.18,1.66,.48*s)); m.joint('hand'+L,'arm'+L,(1.18,1.66,.48*s),(1.5,1.7,.45*s))
    def paint(P, N):
        c = skin(P, N, base, belly, stripe); inm = (P[:,0]>1.93)&(np.abs(P[:,1]-2.765)<.075)&(np.abs(N[:,1])>.55)&(np.abs(P[:,2])<.3); c[inm] = hexc('#a8433f'); ey = np.exp(-(((P-(2.1,3.06,0))*(1,1,0))**2).sum(1)/.018)*sst(.12,.2,np.abs(P[:,2])); return mix(c, hexc(stripe)*.6, ey*.6)
    def over(V, N, W):
        low = sst(2.775,2.735,V[:,1]) * sst(1.72,1.95,V[:,0]) * (V[:,1]>2.3)*(V[:,0]>1.6); up = sst(2.75,2.79,V[:,1])*sst(1.75,1.95,V[:,0])
        for n in W: W[n] = W[n]*(1-low)*(1-up)
        W['jaw'] += low; W['head'] += up; return W
    finish(m, S, paint, tris, over, [n for n in m.J])
    for s in (1,-1):
        for i in range(9):
            x = 2.05+i*.085; z = s*(.215-.0135*i-.0022*i*i*.5); l = (.12,.15,.11,.16,.13,.15,.11,.12,.1)[i]; m.add(loft([(x,2.80,z,.03),(x-.006,2.80-l*.6,z*1.02,.021),(x-.03,2.80-l,z,.004)],7,3), '#fffaf0','gloss','head')
            if i < 8: m.add(loft([(x+.03,2.70,z*.88,.024),(x+.02,2.70+l*.75,z*.88,.004)],6,1), '#fff6e2','gloss','jaw')
    m.add(ball((2.25,2.695,0),(.36,.035,.1),8,14), '#d9736e','gloss','jaw'); m.eye((2.1,3.075,.205),.082,'head',iris='#f0a92a',skin=stripe)
    for a in (0,.5,-.45): claws(m, (.14+math.cos(a)*(.42 if a==0 else .33),.055,.46+math.sin(a)*(.42 if a==0 else .33)), (math.cos(a),0,math.sin(a)), 'lD', .042,.14)
    claws(m,(1.55,1.66,.49),(1,-.3,.2),'hand',.022,.08); claws(m,(1.56,1.7,.41),(1,-.1,-.2),'hand',.022,.08)
    m.extra = {'legs':[['lA','lB','lC','lD',1]],'tail':['t1','t2','t3','t4','t5'],'neck':['neck','head']}; return m


def coelo():
    m = Model('coelo'); S = Sculpt(.03, (-3.4,-.1,-.7),(2.9,3.2,.7)); b,be,st='#c4703a','#f3dfae','#6b3018'
    S.chain([(-3.2,1.75,0,.02),(-2.4,1.66,0,.055),(-1.6,1.64,0,.11),(-.8,1.68,0,.21),(-.1,1.72,0,.34),(.5,1.76,0,.35),(.95,1.92,0,.24),(1.25,2.25,0,.145),(1.45,2.55,0,.13),(1.68,2.74,0,.14)],.08,.85)
    S.chain([(1.68,2.78,0,.155),(1.95,2.78,0,.135),(2.25,2.72,0,.085),(2.45,2.69,0,.05)],.08,.8); S.chain([(1.7,2.65,0,.08),(2.05,2.62,0,.06),(2.4,2.62,0,.035)],.03,.9)
    S.apply(lambda P,d: -smin(-d,np.maximum(np.maximum(np.abs(P[...,1]-2.665)-.012,1.85-P[...,0]),np.abs(P[...,2])-.3),.02))
    S.chain([(-.02,1.62,.2,.25),(.24,1.3,.26,.17),(.4,1.02,.28,.1)],.1,.85,True); S.chain([(.4,1.02,.28,.095),(.1,.74,.29,.07),(-.12,.46,.29,.05),(.0,.24,.29,.045),(.1,.08,.29,.055)],.06,1,True)
    for a,l in ((0,.36),(.45,.27),(-.45,.27)): S.chain([(.08,.07,.29,.05),(.1+math.cos(a)*l*.6,.055,.29+math.sin(a)*l*.6,.038),(.1+math.cos(a)*l,.035,.29+math.sin(a)*l,.026)],.03,1,True)
    S.chain([(.75,1.68,.2,.08),(.9,1.42,.27,.055),(1.1,1.3,.27,.04),(1.24,1.32,.25,.032)],.06,1,True); S.soften(1)
    spine(m,['pelvis','chest','neck','neck2','head'],[(-.1,1.72,0),(.5,1.76,0),(.98,1.96,0),(1.28,2.3,0),(1.62,2.72,0)]); m.tail['head']=(2.4,2.7,0); spine(m,['t1','t2','t3','t4','t5'],[(-.55,1.7,0),(-1.1,1.66,0),(-1.65,1.64,0),(-2.2,1.65,0),(-2.7,1.69,0)],'pelvis'); m.tail['t5']=(-3.2,1.75,0)
    m.joint('jaw','head',(1.76,2.65,0),(2.4,2.62,0)); leg(m,'l','pelvis',(-.02,1.6,.22),(.4,1.02,.28),(-.12,.46,.29),(.1,.07,.29),(.45,.04,.29))
    for s,L in ((1,'L'),(-1,'R')): m.joint('arm'+L,'chest',(.75,1.68,.22*s),(.9,1.42,.27*s)); m.joint('hand'+L,'arm'+L,(.9,1.42,.27*s),(1.24,1.32,.25*s))
    def over(V,N,W):
        low=sst(2.675,2.655,V[:,1])*sst(1.7,1.88,V[:,0])*(V[:,1]>2.4)
        for n in W: W[n]=W[n]*(1-low)
        W['jaw']+=low; return W
    finish(m,S,lambda P,N: skin(P,N,b,be,st,3.2,.8),11000,over); m.eye((1.88,2.83,.1),.058,'head',iris='#f2c037',skin=st)
    for s in (1,-1):
        for i in range(9): m.add(loft([(1.92+i*.055,2.685,s*(.1-.007*i),.011),(1.91+i*.055,2.64,s*(.1-.007*i),.002)],5,1),'#fffaf0','gloss','head')
    for a in (0,.45,-.45): claws(m,(.1+math.cos(a)*(.35 if a==0 else .26),.035,.29+math.sin(a)*(.35 if a==0 else .26)),(math.cos(a),0,math.sin(a)),'lD',.022,.08,drop=.03)
    claws(m,(1.24,1.32,.25),(1,-.4,.1),'hand',.018,.07); m.extra={'legs':[['lA','lB','lC','lD',1]],'tail':['t1','t2','t3','t4','t5'],'neck':['neck','neck2','head']}; return m

def quad_leg(S, n, hip, knee, ankle, toe, r, k=.12):
    S.chain([(*hip,r[0]),(*[(a+b)/2 for a,b in zip(hip,knee)],(r[0]+r[1])/2),(*knee,r[1])],k,.9,True); S.chain([(*knee,r[1]),(*ankle,r[2]),(toe[0],toe[1]+r[3]*.55,toe[2],r[3])],k*.6,1,True); S.ell((toe[0]+r[3]*.25,r[3]*.45,toe[2]),(r[3]*1.2,r[3]*.5,r[3]*1.05),.05,mir=True)
def toes(m, toe, r, bone, col='#efe3c6', n=3, s0=.32):
    for i in range(n): a=(i-(n-1)/2)*.62; 
    for i in range(n):
        a=(i-(n-1)/2)*.62
        for s,L in ((1,'L'),(-1,'R')): m.add(ball((toe[0]+r*.25+math.cos(a)*r*1.12,r*.3,(toe[2]+math.sin(a)*r*.98)*s),(r*s0,r*.3,r*s0),7,10),col,'gloss',bone+L)

def trike():
    m=Model('trike'); S=Sculpt(.036,(-2.9,-.1,-1.25),(3.0,2.75,1.25)); b,be,st='#a8683f','#efd9ab','#5d3522'
    S.chain([(-2.75,.75,0,.035),(-2.2,.95,0,.13),(-1.55,1.18,0,.32),(-.7,1.42,0,.68),(.15,1.46,0,.74),(.85,1.4,0,.56),(1.25,1.4,0,.42)],.12,.92)
    S.ell((1.2,1.98,0),(.125,.8,.92),.12,rz=.52); S.ell((1.0,2.02,0),(.09,.66,.76),.08,rz=.52,cut=True)      # frill, dished at the back
    S.chain([(1.25,1.45,0,.4),(1.7,1.4,0,.37),(2.1,1.2,0,.26),(2.4,1.03,0,.15),(2.52,.9,0,.07)],.14,.78); S.chain([(1.5,1.18,0,.24),(1.95,.98,0,.16),(2.3,.88,0,.08)],.05,.9); S.ell((1.72,1.36,.3),(.24,.17,.1),.1,rz=-.5,mir=True); S.ell((1.76,1.66,.23),(.14,.12,.1),.08,mir=True)
    S.apply(lambda P,d: -smin(-d,np.maximum(np.maximum(np.abs(P[...,1]-(1.06-(P[...,0]-1.95)*.30))-.014,1.85-P[...,0]),np.abs(P[...,2])-.5),.03)); S.ell((2.3,1.28,.15),(.06,.05,.05),.03,mir=True,cut=True)
    H=((-.85,1.35,.42),(-.62,.85,.5),(-.84,.42,.5),(-.78,.08,.5)); Fr=((.8,1.2,.42),(.66,.72,.52),(.82,.36,.5),(.86,.07,.5)); quad_leg(S,'h',*H,(.46,.27,.19,.21)); quad_leg(S,'f',*Fr,(.33,.21,.16,.19)); S.apply(lambda P,d:d-.025*(fbm(P,3.)-.5)+.007*np.minimum(1,cells(P,7.)[0]), .1); S.soften(1)
    spine(m,['pelvis','chest','head'],[(-.7,1.45,0),(.45,1.48,0),(1.28,1.48,0)]); m.tail['head']=(2.4,1.0,0); spine(m,['t1','t2','t3'],[(-1.35,1.24,0),(-1.85,1.07,0),(-2.3,.92,0)],'pelvis'); m.tail['t3']=(-2.75,.75,0); m.joint('jaw','head',(1.72,1.1,0),(2.3,.88,0)); leg(m,'h','pelvis',*H,(-.5,.05,.5)); leg(m,'f','chest',*Fr,(1.12,.05,.5))
    def paint(P,N):
        c=skin(P,N,b,be,st,2.4,.75); fr=sst(.12,.0,np.abs((P[:,0]-1.2)*math.cos(.52)+(P[:,1]-1.98)*math.sin(.52))-.05)*sst(1.6,1.85,P[:,1]); r=np.hypot((P[:,1]-1.98)*1.1,P[:,2]); ring=np.exp(-((r-.62)/.09)**2); return mix(mix(c,hexc('#d98a3e'),fr*.75),hexc('#7a2f1c'),fr*ring*.8*(.4+.6*sst(-.3,.3,np.sin(np.arctan2(P[:,2],P[:,1]-1.98)*11))))
    def over(V,N,W):
        ln=1.06-(V[:,0]-1.95)*.30; low=sst(ln+.02,ln-.02,V[:,1])*sst(1.62,1.88,V[:,0]); hd=sst(1.1,1.3,V[:,0]+.35*(V[:,1]>1.75))*(V[:,1]>1.15)*(1-low)
        for n in W: W[n]=W[n]*(1-low)*(1-hd)
        W['jaw']+=low; W['head']+=hd; return W
    finish(m,S,paint,17000,over); bone='#f4e6c4'
    for i in range(-6,7):
        a=i*.27; q=(1.2-math.cos(a)*.78*math.sin(.52),1.98+math.cos(a)*.78*math.cos(.52),math.sin(a)*.9); m.add(loft([(*q,.075),(q[0]-math.cos(a)*.1*.5,q[1]+math.cos(a)*.14,q[2]+math.sin(a)*.15,.012)],7,2),bone,'gloss','head')
    for s in (1,-1): m.add(loft([(1.68,1.72,.24*s,.115),(1.95,2.0,.31*s,.09),(2.3,2.16,.36*s,.058),(2.72,2.2,.37*s,.008)],12,6),np.array(hexc(bone)),'gloss','head')
    m.add(loft([(2.2,1.36,0,.085),(2.32,1.5,0,.055),(2.42,1.62,0,.008)],10,4),bone,'gloss','head'); m.add(loft([(2.28,1.12,0,.15),(2.46,1.0,0,.095),(2.55,.82,0,.012)],10,5,.6),'#6b5846','gloss','head')
    m.eye((1.82,1.5,.275),.07,'head',iris='#c9842c',skin=st); toes(m,H[3],.21,'hD'); toes(m,Fr[3],.19,'fD'); m.extra={'legs':[['hA','hB','hC','hD',1],['fA','fB','fC','fD',-1]],'tail':['t1','t2','t3'],'neck':['head']}; return m

def brachio():
    m=Model('brachio'); S=Sculpt(.052,(-4.7,-.1,-1.35),(4.1,7.2,1.35)); b,be,st='#6f8894','#dcd9c2','#43606e'
    S.chain([(-4.4,.75,0,.04),(-3.6,1.15,0,.12),(-2.6,1.75,0,.24),(-1.5,2.25,0,.56),(-.4,2.6,0,.95),(.6,2.95,0,.98),(1.25,3.3,0,.7),(1.8,4.0,0,.42),(2.2,4.85,0,.30),(2.55,5.7,0,.24),(2.85,6.3,0,.22)],.2,.86)
    S.chain([(2.85,6.4,0,.23),(3.1,6.46,0,.25),(3.4,6.36,0,.19),(3.72,6.28,0,.15)],.1,.88); S.ell((3.08,6.66,0),(.2,.13,.11),.1); S.chain([(2.95,6.2,0,.13),(3.3,6.14,0,.1),(3.66,6.14,0,.09)],.04,.95); S.apply(lambda P,d:-smin(-d,np.maximum(np.maximum(np.abs(P[...,1]-6.225)-.012,3.15-P[...,0]),np.abs(P[...,2])-.4),.03))
    H=((-.75,2.2,.52),(-.45,1.2,.6),(-.74,.55,.6),(-.68,.1,.6)); Fr=((.95,2.75,.52),(.72,1.45,.62),(.94,.7,.6),(.98,.1,.6)); quad_leg(S,'h',*H,(.56,.33,.25,.3),.2); quad_leg(S,'f',*Fr,(.45,.29,.23,.28),.2); S.apply(lambda P,d:d-.05*(fbm(P,1.6)-.5)+.014*np.sin(P[...,1]*24+P[...,0]*6)*sst(3.4,4.2,P[...,1])*sst(6.2,5.8,P[...,1]), .1); S.soften(1)
    spine(m,['pelvis','chest','n1','n2','n3','head'],[(-.6,2.5,0),(.6,2.95,0),(1.45,3.55,0),(2.02,4.45,0),(2.42,5.4,0),(2.8,6.3,0)]); m.tail['head']=(3.7,6.25,0); spine(m,['t1','t2','t3','t4','t5'],[(-1.4,2.28,0),(-2.05,2.02,0),(-2.7,1.7,0),(-3.3,1.32,0),(-3.85,1.02,0)],'pelvis'); m.tail['t5']=(-4.4,.75,0); m.joint('jaw','head',(3.0,6.24,0),(3.66,6.14,0)); leg(m,'h','pelvis',*H,(-.3,.05,.6)); leg(m,'f','chest',*Fr,(1.35,.05,.6))
    def over(V,N,W):
        low=sst(6.24,6.21,V[:,1])*sst(2.95,3.18,V[:,0])*(V[:,1]>5.9)
        for n in W: W[n]=W[n]*(1-low)
        W['jaw']+=low; return W
    finish(m,S,lambda P,N:skin(P,N,b,be,st,1.3,.65),17000,over); m.eye((3.2,6.52,.175),.07,'head',iris='#c98a34',skin=st); toes(m,H[3],.3,'hD'); toes(m,Fr[3],.28,'fD'); m.extra={'legs':[['hA','hB','hC','hD',1],['fA','fB','fC','fD',-1]],'tail':['t1','t2','t3','t4','t5'],'neck':['n1','n2','n3','head']}; return m

def stego():
    m=Model('stego'); S=Sculpt(.034,(-3.1,-.1,-.95),(2.6,2.6,.95)); b,be,st='#7d8a44','#e6dba6','#454f28'
    S.chain([(-2.95,1.05,0,.04),(-2.4,1.12,0,.12),(-1.7,1.3,0,.24),(-.9,1.62,0,.5),(-.2,1.68,0,.62),(.5,1.45,0,.54),(1.05,1.12,0,.32),(1.45,.98,0,.19),(1.7,.98,0,.16)],.1,.86); S.chain([(1.7,1.0,0,.165),(1.95,.98,0,.14),(2.2,.9,0,.09),(2.3,.86,0,.07)],.08,.85); S.chain([(1.75,.88,0,.09),(2.0,.83,0,.075),(2.25,.8,0,.05)],.03,.9)
    S.apply(lambda P,d:-smin(-d,np.maximum(np.maximum(np.abs(P[...,1]-.86)-.01,1.92-P[...,0]),np.abs(P[...,2])-.3),.02)); H=((-.72,1.45,.36),(-.42,.86,.42),(-.72,.4,.42),(-.64,.07,.42)); Fr=((.72,1.1,.34),(.55,.62,.42),(.7,.3,.4),(.74,.07,.4)); quad_leg(S,'h',*H,(.42,.23,.15,.17)); quad_leg(S,'f',*Fr,(.27,.17,.13,.15)); S.apply(lambda P,d:d-.02*(fbm(P,3.)-.5)+.006*np.minimum(1,cells(P,8.)[0]), .1); S.soften(1)
    spine(m,['pelvis','chest','neck','head'],[(-.6,1.6,0),(.4,1.48,0),(1.1,1.1,0),(1.62,.98,0)]); m.tail['head']=(2.3,.86,0); spine(m,['t1','t2','t3','t4'],[(-1.2,1.48,0),(-1.7,1.3,0),(-2.15,1.17,0),(-2.55,1.1,0)],'pelvis'); m.tail['t4']=(-2.95,1.05,0); m.joint('jaw','head',(1.8,.87,0),(2.25,.8,0)); leg(m,'h','pelvis',*H,(-.35,.05,.42)); leg(m,'f','chest',*Fr,(1.0,.05,.4))
    def over(V,N,W):
        low=sst(.868,.85,V[:,1])*sst(1.78,1.94,V[:,0])*(V[:,1]>.7)
        for n in W: W[n]=W[n]*(1-low)
        W['jaw']+=low; return W
    V,N,T=finish(m,S,lambda P,N:skin(P,N,b,be,st,2.6,.75),15000,over); m.eye((1.95,1.04,.105),.045,'head',iris='#d99a30',skin=st)
    for i in range(17):
        x=-2.35+i*.215; z=(.09 if i%2 else -.09); near=V[(np.abs(V[:,0]-x)<.09)&(np.abs(V[:,2]-z)<.08)]; 
        if not len(near): continue
        y=near[:,1].max(); s=.14+.42*math.sin((i+.7)/17.5*math.pi)**1.3; an=.18-(x+.4)*.10; pr=[(0,.42),(.18,.72),(.42,.98),(.62,.86),(.82,.5),(1,.04)]; V2=[];I2=[]; nn=9; L=len(pr)
        for sd in (1,-1):
            o=len(V2)
            for t,w in pr:
                for j in range(nn): u=j/(nn-1)*2-1; V2.append((x+u*w*s*.62+t*s*math.sin(an)*1.2, y-.06+t*s*1.28, z*(1+t*.9)+sd*.045*s**.3*(1-u*u)*(1-t*.6)+sd*.004))
            for r in range(L-1):
                for j in range(nn-1): a=o+r*nn+j; I2+= [(a,a+1,a+nn+1),(a,a+nn+1,a+nn)] if sd>0 else [(a,a+nn+1,a+1),(a,a+nn,a+nn+1)]
        V2=np.array(V2); I2=np.array(I2); t=np.clip((V2[:,1]-y)/(s*1.28),0,1); c=mix(np.broadcast_to(hexc('#8a3a1e'),V2.shape),hexc('#ee8a3c'),sst(.05,.8,t)*(.7+.5*noise(V2,9.))); bone='chest' if x>.3 else 'pelvis' if x>-1.1 else 't1' if x>-1.6 else 't2' if x>-2.05 else 't3'; m.add((V2,normals(V2,I2),I2),np.clip(c,0,1),'skin',bone)
    for x in (-2.5,-2.75):
        for s in (1,-1): m.add(loft([(x,1.1,.05*s,.055),(x-.1,1.25,.28*s,.042),(x-.24,1.42,.5*s,.005)],8,4),'#f4e6c4','gloss','t4')
    toes(m,H[3],.17,'hD'); toes(m,Fr[3],.15,'fD'); m.extra={'legs':[['hA','hB','hC','hD',1],['fA','fB','fC','fD',-1]],'tail':['t1','t2','t3','t4'],'neck':['neck','head']}; return m

def sheet(f, nu, nv, col, thick=.006):
    """two-sided surface f(u,v)->xyz; returns geo + colours"""
    U,W=np.meshgrid(np.linspace(0,1,nu),np.linspace(0,1,nv),indexing='ij'); P=np.stack(f(U.ravel(),W.ravel()),-1); I=np.array([q for i in range(nu-1) for j in range(nv-1) for a in [i*nv+j] for q in ((a,a+nv,a+1),(a+1,a+nv,a+nv+1))]); N=normals(P,I); C=col(U.ravel(),W.ravel(),P); return (np.vstack([P+N*thick,P-N*thick]),np.vstack([N,-N]),np.vstack([I,I[:,::-1]+len(P)])),np.vstack([C,C]),np.concatenate([U.ravel(),U.ravel()]),np.concatenate([W.ravel(),W.ravel()])
def lin(xs, ys, t): return np.interp(t, xs, ys)

def ptero():
    m=Model('ptero'); S=Sculpt(.022,(-1,-.5,-.5),(2.1,1.0,.5)); S.chain([(-.75,0,0,.04),(-.35,0,0,.13),(.05,.02,0,.2),(.4,.08,0,.16),(.62,.2,0,.1),(.8,.3,0,.105)],.08,.95); S.chain([(.78,.32,0,.11),(.98,.33,0,.105),(1.15,.3,0,.07)],.08,.8); S.chain([(-.5,-.05,.08,.05),(-.75,-.1,.12,.03),(-1.0,-.08,.13,.02)],.04,1,True); S.soften(1)
    spine(m,['body','neck','head'],[(0,.02,0),(.5,.12,0),(.82,.32,0)]); m.tail['head']=(1.3,.3,0)
    for s,L in ((1,'L'),(-1,'R')): m.joint('w1'+L,'body',(.25,.1,.12*s),(.3,.12,.9*s)); m.joint('w2'+L,'w1'+L,(.38,.12,.95*s),(.1,.12,2.9*s))
    finish(m,S,lambda P,N:skin(P,N,'#c96f43','#f2dfba','#7a3a24',3,.6),7000,None,['body','neck','head']); m.add(loft([(1.1,.3,0,.075),(1.4,.25,0,.05),(1.75,.2,0,.028),(2.05,.17,0,.004)],10,5,.7),'#e8a63e','gloss','head'); m.add(loft([(.92,.4,0,.07),(.65,.55,0,.055),(.35,.74,0,.03),(.12,.86,0,.004)],10,5,.35),'#d9482f','skin','head'); m.eye((1.0,.36,.078),.034,'head',iris='#ffd34a',skin='#7a3a24',lid=False)
    for s,L in ((1,'L'),(-1,'R')):
        le=lambda t:lin([0,.12,.33,.45,1],[.3,.42,.42,.36,-.35],t); te=lambda t:lin([0,.15,.33,.6,1],[-.62,-.42,-.3,-.35,-.42],t)
        g,c,u,v=sheet(lambda u,v:(le(u)+(te(u)-le(u))*v,.1+.03*np.sin(v*math.pi)*(1-u)+.05*np.sin(u*math.pi),(.05+u*2.85)*s),26,8,lambda u,v,P:mix(mix(np.broadcast_to(hexc('#c96f43'),P.shape),hexc('#f0b98a'),sst(.1,.9,v)*.8),hexc('#7a3a24'),.5*sst(.3,.7,np.sin(u*46+v*4)*.5+.5)*v))
        z=np.abs(g[0][:,2]); w2=sst(.8,1.1,z); w0=sst(.3,.08,z); m.add(g,c,'skin',w={'body':w0,'w1'+L:(1-w0)*(1-w2),'w2'+L:w2}); m.add(loft([(.25,.1,.08*s,.05),(.4,.13,.55*s,.036),(.4,.13,.95*s,.034)],8,3),'#a9552f','skin','w1'+L); m.add(loft([(.4,.13,.95*s,.034),(.14,.13,1.9*s,.022),(-.36,.1,2.9*s,.004)],8,4),'#a9552f','skin','w2'+L)
    m.extra={'wings':1}; return m

def bird():
    m=Model('bird'); S=Sculpt(.018,(-.75,-.45,-.4),(1.0,.75,.4)); S.chain([(-.6,.02,0,.05),(-.3,.0,0,.16),(.05,.02,0,.25),(.35,.12,0,.22),(.5,.26,0,.17)],.1,.92); S.ell((.55,.32,0),(.19,.175,.165),.1); S.soften(1); spine(m,['body','head'],[(0,.02,0),(.42,.22,0)]); m.tail['head']=(.75,.32,0); m.joint('tail','body',(-.45,.02,0),(-.7,.02,0))
    for s,L in ((1,'L'),(-1,'R')): m.joint('w1'+L,'body',(.15,.12,.18*s),(.15,.14,.7*s)); m.joint('w2'+L,'w1'+L,(.2,.14,.62*s),(0,.14,1.4*s))
    # white base: the scene tints the back ('coat')
    def paint(P,N): return mix(np.broadcast_to(np.array([.9,.9,.9]),P.shape).copy()*(.86+.25*noise(P,14))[...,None],hexc('#ffe9c8'),sst(.05,-.35,N[:,1]))
    V,N,T=S.mesh(5000); A=ao(V,N,T,24); W=m.heat(V,T,['body','head','tail']); m.add((V,N,T),np.clip(paint(V,N)*(.5+.5*A)[:,None],0,1),'coat',w=W)
    m.add(loft([(.69,.31,0,.06),(.8,.29,0,.035),(.9,.265,0,.004)],8,3),'#f2a12e','gloss','head'); m.eye((.62,.37,.125),.04,'head',iris='#20130c',skin='#444444',lid=False,white='#20130c')
    for s,L in ((1,'L'),(-1,'R')):
        sw=lambda u:.5+.5*np.sign(np.sin(u*60)); le=lambda t:lin([0,.2,.45,1],[.3,.36,.34,-.18],t); te=lambda t:lin([0,.3,.6,.9,1],[-.22,-.24,-.3,-.44,-.3],t)
        g,c,u,v=sheet(lambda u,v:(le(u)+(te(u)-.035*np.abs(np.sin(u*28))-le(u))*v,.12+.05*np.sin(v*math.pi)*(1-u*.7)+.05*np.sin(u*math.pi),(.1+u*1.28)*s),44,8,lambda u,v,P:np.broadcast_to(np.array([.9,.9,.9]),P.shape)*np.where(v>.66,.38,np.where(v>.4,.7,1.))[:,None]*(.78+.22*np.abs(np.sin(u*28)))[:,None])
        z=np.abs(g[0][:,2]); w2=sst(.5,.78,z); w0=sst(.22,.1,z); m.add(g,c,'coat',w={'body':w0,'w1'+L:(1-w0)*(1-w2),'w2'+L:w2})
        m.add(loft([(-.02,-.2,.07*s,.014),(-.12,-.3,.07*s,.01),(-.24,-.3,.07*s,.006)],5,2),'#e08a3a','skin','body')
    g,c,_,_=sheet(lambda u,v:(-.4-.5*v+.06*np.abs(u-.5)*2*v,.03+.0*u,(u-.5)*(.12+.42*v)),13,5,lambda u,v,P:np.broadcast_to(np.array([.9,.9,.9]),P.shape)*(.45+.25*np.abs(np.sin(u*19)))[:,None]); m.add(g,c,'coat','tail'); m.extra={'wings':1}; return m

import fauna; from fauna import *
ALL = {f.__name__: f for f in (trex, coelo, trike, brachio, stego, ptero, bird, mammoth, ichthyo, ichthyobone, clownfish, tang, turtle, butterfly, caterpillar, child)}
if __name__ == '__main__':
    args = sys.argv[sys.argv.index('--')+1:]; out = args[0]; names = [a for a in args[1:] if a != 'nopreview'] or list(ALL)
    import time
    for n in names:
        t = time.time(); reset(); m = ALL[n](); m.write(); V = np.vstack([p[0] for p in m.parts]); lo, hi = V.min(0), V.max(0); print('  bounds', lo.round(2), hi.round(2)); m.to_blender(); c = (lo+hi)/2; preview(f'{out}/{n}.png', c, 2.15*max(hi[0]-lo[0], (hi[1]-lo[1])*1.5, .8*(hi[2]-lo[2]))); print('  time', round(time.time()-t))
