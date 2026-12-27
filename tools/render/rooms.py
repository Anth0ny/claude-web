import math, bpy, numpy as np
from mathutils import Vector
from kit import *
import mhlib as M
from cast import CAST
PI=math.pi
def person(name,loc,rz,pose=None,ex=None):
    sp=dict(CAST[name]); 
    if pose: sp['pose']={**sp['pose'],**pose}
    c=M.extras(M.Char(sp),name); c.set({**M.BASE[name],**(ex or {})}); M.place(c,loc,rz); c.name=name; tag(name,c.parts[0][0],*[p[0] for p in c.parts if p[0].name.startswith(('outfits','hair'))]); return c
def ringwall(r,z0,z1,m,a0,a1,seg=64,uv=(1,1),name='wall',inside=True):
    V=[];F=[];n=max(2,int(seg*abs(a1-a0)/(2*PI))); U=[]
    for i in range(n+1):
        a=a0+(a1-a0)*i/n; V+= [(r*math.cos(a),r*math.sin(a),z0),(r*math.cos(a),r*math.sin(a),z1)]
    for i in range(n): F.append((i*2,i*2+1,i*2+3,i*2+2)); u0,u1=r*(a1-a0)*i/n*uv[0],r*(a1-a0)*(i+1)/n*uv[0]; U+= [(u0,z0*uv[1]),(u0,z1*uv[1]),(u1,z1*uv[1]),(u1,z0*uv[1])]
    o=mesh(name,V,F,m,True); u=o.data.uv_layers.new(name='uv'); u.data.foreach_set('uv',np.array(U,np.float32).ravel()); return o
def flat(x,y,z,w,h,m,rz=0,uv=(1,1),name='wall'):
    """wall panel facing -Y (before rz), UV in metres"""
    o=plane(x,y,z+h/2,w,h,m,(0,0,rz),name); u=o.data.uv_layers['uv']
    for i,c in enumerate(((0,0),(w,0),(w,h),(0,h))): u.data[i].uv=(c[0]*uv[0],c[1]*uv[1])
    return o
def ground(w,d,m,uv=None,x=0,y=0,z=0,name='floor'):
    o=mesh(name,[(-w/2,-d/2,0),(w/2,-d/2,0),(w/2,d/2,0),(-w/2,d/2,0)],[(0,1,2,3)],m); u=o.data.uv_layers.new(name='uv'); uv=uv or (1,1)
    for i,c in enumerate(((0,0),(uv[0],0),(uv[0],uv[1]),(0,uv[1]))): u.data[i].uv=c
    o.location=(x,y,z); return o
def wainscot(x,y,w,rz,m,h=1.05,z=0):
    c,s=math.cos(rz),math.sin(rz); P=lambda a,b:(x+a*c-b*s,y+a*s+b*c); box(*P(0,-.015),z,w,.03,h,m,rz,bev=0); box(*P(0,-.035),z+h,w,.08,.05,m,rz,bev=.015); box(*P(0,-.03),z,w,.06,.16,m,rz,bev=.012); n=max(1,round(w/.62)); q=w/n
    for i in range(n): a=-w/2+q*(i+.5); box(*P(a,-.032),z+.26,q-.16,.018,h-.38,m,rz,bev=.012)
def orrery(x,y,z,s=1,angles=(0.4,1.6,2.9,4.1,5.2,5.9)):
    b=brass('#c4934a',.16); b2=brass('#8a6428',.3); o=[]
    o.append(lathe(x,y,z,[(.06*s,0),(.06*s,.02),(.03*s,.05*s),(.02*s,.2*s),(.045*s,.24*s),(.018*s,.28*s),(.018*s,.62*s)],b)); o.append(sph(x,y,z+.72*s,.12*s,glow('#ffb84a',7.)))
    P=[(.24,.026,'#9a8a7a'),(.36,.04,'#c98a4a'),(.50,.045,'#2f6fa8'),(.64,.035,'#b0452a'),(.84,.09,'#c09a6a'),(1.08,.075,'#d8c08a')]
    for i,((r,q,c),a) in enumerate(zip(P,angles)):
        r*=s;q*=s; h=z+(.36+.055*i)*s; X,Y=x+r*math.cos(a),y+r*math.sin(a); o.append(rod((x,y,h),(X,Y,h),.008*s,b)); o.append(rod((X,Y,h),(X,Y,z+.72*s-q*.6),.006*s,b)); o.append(torus(x,y,h,r,.003*s,b2)); k=N('planet'); n=k.n('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=18; k.l(_co(k,(1,1,5)),n.inputs['Vector']); d='#%02x%02x%02x'%tuple(int(int(c[j:j+2],16)*.55) for j in(1,3,5)); k.l(_ramp(k,n.outputs[0],[(.3,d),(.65,c)]),k.b.inputs['Base Color']); k.b.inputs['Roughness'].default_value=.3; k.b.inputs['Coat Weight'].default_value=.6
        o.append(sph(X,Y,z+.72*s,q,k.m)); o.append(cyl(x,y,h-.012*s,.04*s-.003*i*s,.024*s,b))
        if i==5: o.append(torus(X,Y,z+.72*s,q*1.7,q*.16,b2,(.4,.2,0)))
    return o
from kit import _co,_ramp,_bump
def ceiling_lamp(x,y,z,r=.55,n=8,e=26,drop=1.6):
    b=brass('#c4934a',.2); rod((x,y,z),(x,y,z+drop),.014,b); torus(x,y,z,r,.018,b); torus(x,y,z+.28,r*.45,.012,b); sph(x,y,z-.05,.07,b)
    for i in range(n):
        a=2*PI*i/n; X,Y=x+r*math.cos(a),y+r*math.sin(a); rod((x,y,z+.28),(X,Y,z),.007,b); cyl(X,Y,z,.03,.05,b); lathe(X,Y,z+.05,[(.02,0),(.045,.05),(.05,.1),(.03,.15)],glow('#ffc070',7.),20,cap=False)
    point((x,y,z-.25),e*3,(1,.72,.42),.3); point((x,y,z+.6),e,(1,.72,.42),.3)
def hall(st):
    Rr=5.2; H=5.6; wd=wood('#2a130a','#5a2e18'); wp=pic('wp_navy.png',.75,(1.25,1.25)); world('#0a1226',.5)
    ground(10.6,10.6,pic('floor_hall.jpg',.16,coat=.3),(1,1)); ringwall(Rr,1.05,H,wp,-.2,2*PI-.2)
    for k in range(32):
        a=2*PI*(k+.5)/32; w=2*Rr*math.tan(PI/32)+.01; wainscot(Rr*math.cos(a)*.997,Rr*math.sin(a)*.997,w,a-PI/2,wd)
    ringwall(Rr-.05,H-.35,H-.05,wood('#1c0e07','#40210f'),0,2*PI); torus(0,0,H-.35,Rr-.06,.05,brass()); lathe(0,0,H-.05,[(Rr,0),(Rr*.86,.55),(Rr*.6,1.),(Rr*.3,1.25),(.01,1.3)],paint('#1a2748',.8),64,cap=False)
    # stair to the dome: straight ahead
    for i in range(9): box(0,3.05+i*.27,0,2.3-0*i,.28,.18*(i+1),wd,bev=.012); box(0,3.05+i*.27-.005,.18*(i+1)-.001,1.3,.285,.012,fabric('#6a1f26'),bev=0)
    for sg in(-1,1):
        rod((sg*1.18,2.95,1.0),(sg*1.18,5.2,2.6),.035,wd); [rod((sg*1.18,3.05+i*.27,.18*(i+1)),(sg*1.18,3.05+i*.27,1.05+i*.185),.016,brass()) for i in range(9)]; box(sg*1.18,2.92,0,.14,.14,1.12,wd,bev=.02); sph(sg*1.18,2.92,1.2,.085,brass())
    d=door(0,5.02,0,1.25,2.35,sign='dome'); [setattr(o,'location',o.location+Vector((0,0,1.62))) for o in d]; tag('to_dome',*d[:1])
    lathe(0,5.12,4.15,[(.01,0),(.5,.0),(.5,.02)],brass(),40,rot=(PI/2,0,0))
    def on(a,r=Rr-.08): return (r*math.cos(a),r*math.sin(a))
    if st.get('west'):
        ca=PI*.99; cx,cy=on(ca,Rr-.38); rz=ca-PI/2; hw=wood('#3a1a0c','#7a4422'); C=[box(0,0,0,.62,.4,.5,hw,bev=.02),box(0,.02,.5,.46,.32,1.05,hw,bev=.012),box(0,0,1.55,.62,.4,.62,hw,bev=.02),box(0,0,2.17,.7,.46,.07,hw,bev=.02),disc(0,-.206,1.86,.235,pic('clock1110.png',.4),(0,0,0)),torus(0,-.21,1.86,.245,.016,brass(),(PI/2,0,0)),box(0,-.142,.6,.26,.012,.82,glow('#000000',0.),bev=0),rod((0,-.16,.75),(0,-.16,1.4),.008,brass()),lathe(0,-.17,.74,[(.0,-.075),(.075,0),(.0,.075)],brass())]
        e=bpy.data.objects.new('hallclock',None); link(e); e.location=(cx,cy,0); e.rotation_euler=(0,0,rz)
        for o in C: o.parent=e
        tag('hallclock',*C[:4]); area((-.6,-2.2,3.2),(-3.8,-1.0,1.2),1.2,60,(1,.8,.58)); [sconce(*on(q,Rr-.1),1.95,q-PI/2,34) for q in(PI*1.05,PI*.93)]
    x,y=on(PI*.86,Rr-.12); tag('to_library',door(x,y,PI*.86-PI/2)[0]); x,y=on(PI*.14,Rr-.12); tag('to_lounge',door(x,y,PI*.14-PI/2)[0]); x,y=on(PI*1.12,Rr-.12); tag('to_workshop',door(x,y,PI*1.12-PI/2)[0])
    a=PI*.69; x,y=on(a); fr=frame_pic(x,y,2.75,1.0,1.25,'thorne.jpg',a-PI/2); tag('portrait',fr[0]); spot((x*.6,y*.6,4.4),(x,y,2.7),150,(1,.85,.62),34)
    a=PI*.31; x,y=on(a); cb=plane(*on(a,Rr-.1),1.9,1.5,.85,pic('chalk.jpg',.85),(0,0,a-PI/2)); tag('chalkboard',cb); q=wood('#3a1c0e','#7a4423'); c,s=math.cos(a-PI/2),math.sin(a-PI/2); [box(x-0*s,y,zz,1.62,.05,.06,q,a-PI/2) for zz in(1.42,2.32)]; [box(x+sg*.78*c,y+sg*.78*s,1.42,.06,.05,.95,q,a-PI/2) for sg in(-1,1)]; spot((x*.6,y*.6,4.2),(x,y,1.9),110,(1,.85,.65),32)
    for a in(PI*.78,PI*.60,PI*.40,PI*.22): x,y=on(a,Rr-.05); sconce(x,y,2.0,a-PI/2,34)
    # orrery on its plinth
    lathe(0,0,0,[(1.0,0),(1.0,.1),(.84,.16),(.78,.22),(.76,.7),(.86,.78),(.92,.8),(.92,.86),(.0,.86)],wd,64); torus(0,0,.8,.92,.02,brass()); tag('orrery',*orrery(0,0,.86,.95))
    # reception desk
    m=wood('#2a130a','#5e3018','x'); lathe(2.75,.35,0,[(1.25,0),(1.25,1.0),(1.32,1.02),(1.32,1.08),(.85,1.08),(.85,1.02),(.92,1.0),(.92,0)],wd,40,ang=PI*.95,rot=(0,0,PI*.72),cap=False); lamp(1.72,.15,1.08,'#1f6b45',20)
    tag('ledger',box(1.98,-.42,1.085,.36,.27,.035,paint('#5a1f1c',.6),.95),box(1.98,-.42,1.121,.34,.25,.012,paint('#e8dcc0',.9,.02),.95)); tag('phone',lathe(1.55,.75,1.08,[(.09,0),(.09,.03),(.05,.09),(.04,.1)],paint('#16161a',.25)),box(1.55,.75,1.19,.24,.06,.05,paint('#16161a',.25),1.7,bev=.02))
    # clock
    a=PI*.5+.52; a=PI*.955; 
    ceiling_lamp(0,0,3.9,.8,10,75,2.6)
    # bench, plants, coat stand
    x,y=on(-PI*.02,Rr-.4); chair(x,y,PI/2*-1); 
    area((-3,-4,4.4),(0,1.5,1),2.6,130,(1,.76,.54)); area((3.4,-2.6,3.4),(2.7,.4,1.4),1.2,60,(1,.82,.62))
    if st.get('people',1): person('julie',(2.72,.62,0),-32)

def shell(x0,x1,y0,y1,H,wp,fl,ce='#6a6258',wm=None,uv=(1.2,1.2),fuv=None,wh=1.05,skip=''):
    """rectangular room; walls n,s,e,w, optional wainscot"""
    w,d=x1-x0,y1-y0; X,Y=(x0+x1)/2,(y0+y1)/2; ground(w,d,fl,fuv or (w/2.4,d/2.4),X,Y); c=ground(w,d,paint(ce,.9),None,X,Y,H,'ceil'); c.rotation_euler=(PI,0,0)
    for k,(x,y,L_,rz) in dict(n=(X,y1,w,0),s=(X,y0,w,PI),e=(x1,Y,d,-PI/2),w=(x0,Y,d,PI/2)).items():
        if k in skip: continue
        flat(x,y,0,L_,H,wp,rz,uv)
        if wm: wainscot(x,y,L_,rz,wm,wh); q=math.cos(rz),math.sin(rz); box(x+.06*q[1],y-.06*q[0],H-.16,L_,.12,.16,wm,rz,bev=.03)
def library(st):
    wd=wood('#2a130a','#643620'); wx=wood('#2a130a','#6a3a20','x'); world('#0a1226',.6); shell(-4,4,-3.2,3.6,3.5,pic('wp_green.png',.75,(1.1,1.1)),pic('parquet.jpg',.3,coat=.3),wm=wd,fuv=(3.4,3))
    for i,x in enumerate((-3.05,-1.35)): shelf(x,3.4,1.6,3.05,.36,0,7,wd)
    shelf(3.1,3.4,1.6,3.05,.36,0,7,wd); window(1.12,3.56,1.0,0,1.25,1.95,curtain=fabric('#5a2028'),e=1.6)
    for y in(2.0,.35): shelf(-3.8,y,1.55,3.05,.36,PI/2,7,wd)
    a=(-2.5,2.75); m=wood('#3a1c0e','#8a5228'); 
    for dx in(-.24,.24): rod((a[0]+dx,a[1]-.05,0),(a[0]+dx,3.16,3.0),.024,m)
    for i in range(9): f=(i+1)/10; rod((a[0]-.24,a[1]-.05+f*.46,3.0*f),(a[0]+.24,a[1]-.05+f*.46,3.0*f),.016,m)
    # plate cabinet (many small drawers) on the right wall
    cx,cy=3.72,1.0; box(cx,cy,0,.5,1.7,1.72,wd,bev=.012); box(cx-.02,cy,1.72,.58,1.8,.06,wd,bev=.018); tag('cabinet',box(cx-.255,cy,.1,.012,1.6,1.55,wd,bev=0))
    for i in range(8):
        for j in range(6): yy=cy-.67+j*.268; zz=.16+i*.187; box(cx-.265,yy,zz,.02,.25,.17,wx,bev=.006); box(cx-.277,yy,zz+.085,.004,.11,.045,paint('#e6dcc0',.8,.01),bev=0); torus(cx-.285,yy,zz+.045,.014,.003,brass(),(0,PI/2,0),20,8)
    sph(cx-.05,cy-.4,2.0,.17,pic('starchart.jpg',.3,coat=.5),40); lathe(cx-.05,cy-.4,1.78,[(.12,0),(.1,.02),(.02,.04),(.02,.06)],brass()); 
    # big work table with comparator
    ground(4.4,3.0,pic('rug_blue.jpg',.95),None,-.1,-.2,.006); desk(.1,.25,2.9,1.15,.77,0,wx); lamp(-.95,.45,.77,'#1f6b45',44); lamp(1.2,.5,.77,'#1f6b45',44); chair(-.35,-.72,PI); 
    bx=.12; k=[box(bx,.22,.77,.62,.42,.05,wx,bev=.01),box(bx,.34,.82,.56,.16,.36,wx,bev=.012)]; [k.append(o) for sg in(-1,1) for o in(box(bx+sg*.17,.12,.825,.24,.2,.02,brass('#8a6428',.3)),box(bx+sg*.17,.12,.846,.19,.15,.004,glow('#cfe0ff',1.6)))]
    k+= [cyl(bx,.3,1.12,.045,.2,brass(),rot=(.95,0,0)),cyl(bx,.13,1.235,.058,.03,paint('#16161a',.3),rot=(.95,0,0)),cyl(bx,.3,1.1,.07,.06,brass('#8a6428',.3),rot=(.95,0,0)),cyl(bx+.29,.34,.98,.035,.05,brass(),rot=(0,PI/2,0))]; tag('comparator',*k)
    for i in range(5): box(-1.0+R.uniform(-.1,.1),0+R.uniform(-.05,.05),.772+i*.004,.21,.3,.003,paint('#e6dcc4',.8,.02),R.uniform(-.5,.5),bev=0)
    tag('papers',box(-.95,0,.772,.4,.38,.002,paint('#e2d6b8',.8,.02),.1,bev=0)); [box(.85+R.uniform(-.02,.02),.1,.77+i*.045,.26,.19,.042,paint(R.choice(SPINES),.6),R.uniform(-.15,.15)) for i in range(4)]
    # typewriter desk by the left foreground
    desk(-2.55,-1.35,1.15,.62,.74,PI/2,wx); T=typewriter(-2.5,-1.35,.74,PI/2); area((-1.7,-1.9,2.3),(-2.5,-1.35,.9),.5,16,(1,.84,.64)); tag('typewriter',*T); chair(-1.82,-1.4,PI/2*3+.2)
    if st.get('side')=='w': frame_pic(-3.86,-1.35,2.1,.62,.8,'cometsky.png',PI/2); area((-.8,-2.2,2.6),(-2.7,-1.4,1.0),.9,42,(1,.8,.56)); lamp(-2.62,-.98,.74)
    if st.get('side')=='e': area((1.2,-2.4,2.7),(3.6,-.4,1.1),1.0,60,(1,.8,.58))
    d=door(3.94,-1.35,-PI/2); tag('to_darkroom',d[0]); lathe(3.8,-1.35,2.62,[(.02,-.05),(.06,-.03),(.07,.03),(.02,.06)],glow('#ff2a1a',14.),20); point((3.6,-1.35,2.6),14,(1,.1,.06),.06)
    fr=frame_pic(2.2,3.5,2.3,.0001+.44,.55,'cordelia.jpg',0); tag('cordelia',fr[0]); sconce(2.2,3.55,1.62,0,20); sconce(-.18,3.55,2.1,0,30)
    lathe(-.1,-.1,3.1,[(.03,.4),(.03,.1),(.28,.02),(.34,-.05),(.3,-.09)],glow('#ffd9a0',3.),40,cap=False); point((-.1,-.1,2.85),150,(1,.78,.52),.2); area((0,-3,3.2),(0,1,1),2.2,75,(1,.8,.6)); area((1.1,3.2,2.4),(.4,0,.8),1.1,30,(.5,.65,1))
    area((.6,-1.2,2.6),(1.0,1.2,1.4),.8,26,(1,.84,.66)); 
    if st.get('people',1): person('emily',(1.0,1.22,0),-8)
def typewriter(x,y,z,rz,s=1,paper=True):
    c,sn=math.cos(rz),math.sin(rz); P=lambda a,b,h=0:(x+(a*c-b*sn)*s,y+(a*sn+b*c)*s,z+h*s); bk=paint('#1a1c20',.22,.02); o=[box(*P(0,0,.02),.34*s,.34*s,.07*s,bk,rz,bev=.02*s),box(*P(0,.08,.08),.32*s,.17*s,.1*s,bk,rz,bev=.03*s)]
    q=cyl(0,0,0,.024*s,.42*s,paint('#26282c',.5,.02)); q.rotation_euler=(0,PI/2,rz); q.location=P(-.21,.1,.2); o.append(q)
    for a in(-.225,.215): t=cyl(0,0,0,.026*s,.02*s,bk); t.rotation_euler=(0,PI/2,rz); t.location=P(a-.005,.1,.2); o.append(t)
    for r in range(4):
        for i in range(10): X,Y,Zz=P(-.135+i*.028+r*.007,-.145+r*.03,.095+r*.014); o.append(cyl(X,Y,Zz,.0105*s,.006*s,paint('#e8e0c8',.4,.01),14)); o.append(torus(X,Y,Zz+.005*s,.0105*s,.0014*s,brass(),(0,0,0),14,6))
    o.append(box(*P(0,-.175,.075),.16*s,.018*s,.012*s,bk,rz,bev=.004*s))
    for sg in(-1,1): o.append(cyl(*P(sg*.09,.07,.18),.045*s,.02*s,brass('#8a8f96',.25,0)))
    if paper: pp=plane(*P(0,.125,.3),.2*s,.22*s,paint('#efe6cf',.8,.01),(-.18,0,rz)); o.append(pp)
    return o
def sofa(x,y,rz,w=1.9,col='#6a2428'):
    f=fabric(col); wd=wood('#1c0e07','#40210f'); c,s=math.cos(rz),math.sin(rz); P=lambda a,b:(x+a*c-b*s,y+a*s+b*c); box(*P(0,0),.12,w,.82,.26,f,rz,bev=.05,)
    n=2 if w>1.4 else 1
    for i in range(n): box(*P(-w/2+.16+(w-.32)/n*(i+.5),-.06),.36,(w-.34)/n,.66,.17,f,rz,bev=.07)
    b=box(*P(0,.34),.3,w,.2,.72,f,rz,bev=.09); b.rotation_euler=(-.12,0,rz)
    for sg in(-1,1): box(*P(sg*(w/2-.06),0),.14,.2,.86,.5,f,rz,bev=.09)
    for sx in(-1,1):
        for sy in(-1,1): cyl(*P(sx*(w/2-.1),sy*.34),0,.03,.13,wd)
def fireplace(x,y,rz,st=1):
    c,s=math.cos(rz),math.sin(rz); P=lambda a,b:(x+a*c-b*s,y+a*s+b*c); mb=paint('#8f8a84',.3,.05,9); bk=brick('#4a2f26','#2f1f1a','#141010',5)
    for sg in(-1,1): box(*P(sg*.82,-.14),0,.34,.3,1.22,mb,rz,bev=.02); box(*P(sg*.82,-.3),.2,.2,.04,.8,mb,rz,bev=.015)
    box(*P(0,-.15),.985,2.0,.34,.255,mb,rz,bev=.02); box(*P(0,-.18),1.24,2.24,.44,.08,mb,rz,bev=.025); box(*P(0,-.3),0,2.2,.7,.04,paint('#3a3836',.4),rz)
    o=flat(*P(0,-.005),0,1.3,1.0,bk,rz); 
    G=[]
    for i,(a,b,h,r) in enumerate(((-.2,-.14,.12,.06),(.18,-.12,.12,.055),(.0,-.2,.13,.06),(-.05,-.14,.24,.05))): l=cyl(0,0,0,r,.55,paint('#1f1410',.9)); l.rotation_euler=(0,PI/2,rz+(-.2+.17*i)); l.location=(*P(a-.25,b),h); G.append(l)
    for a in range(-5,6): rod((*P(a*.075,-.3),.05),(*P(a*.075,-.3),.2),.008,iron())
    k=N('fire'); k.t.nodes.remove(k.b); e=k.n('ShaderNodeEmission'); n=k.n('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=5; n.inputs['Distortion'].default_value=1.5; tc=k.n('ShaderNodeTexCoord'); mp=k.n('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(2.2,1,.8); k.l(tc.outputs['UV'],mp.inputs[0]); k.l(mp.outputs[0],n.inputs['Vector']); sx=k.n('ShaderNodeSeparateXYZ'); k.l(tc.outputs['UV'],sx.inputs[0]); m1=k.n('ShaderNodeMath',operation='SUBTRACT'); k.l(n.outputs[0],m1.inputs[0]); m2=k.n('ShaderNodeMath',operation='MULTIPLY'); m2.inputs[1].default_value=.62; k.l(sx.outputs[1],m2.inputs[0]); k.l(m2.outputs[0],m1.inputs[1])
    k.l(_ramp(k,m1.outputs[0],[(.1,'#8a1a04'),(.24,'#ff6a10'),(.42,'#ffd060')]),e.inputs[0]); e.inputs[1].default_value=4.2; a_=k.n('ShaderNodeValToRGB'); a_.color_ramp.elements[0].position=.1; a_.color_ramp.elements[1].position=.2; k.l(m1.outputs[0],a_.inputs[0]); tr=k.n('ShaderNodeBsdfTransparent'); mx=k.n('ShaderNodeMixShader'); k.l(a_.outputs[0],mx.inputs[0]); k.l(tr.outputs[0],mx.inputs[1]); k.l(e.outputs[0],mx.inputs[2]); k.l(mx.outputs[0],k.o.inputs[0])
    for b in(-.1,-.17,-.24): plane(*P(R.uniform(-.05,.05),b),.52,.86,.72,k.m,(0,0,rz))
    point((*P(0,-.4),.45),150,(1,.42,.12),.2); area((*P(0,-.42),.5),(*P(0,-2),.7),.7,120,(1,.45,.16)); return o
def radio(x,y,z,rz,s=1):
    c,sn=math.cos(rz),math.sin(rz); P=lambda a,b,h=0:(x+(a*c-b*sn)*s,y+(a*sn+b*c)*s,z+h*s); w=wood('#3a1a0c','#8a4a22',coat=.8,rough=.25); o=[box(*P(0,0),.56*s,.26*s,.36*s,w,rz,bev=.05*s)]; o.append(box(*P(0,-.132,.17),.44*s,.008*s,.14*s,fabric('#b08a4a',.9),rz,bev=0))
    for i in range(7): o.append(box(*P(-.18+i*.06,-.138,.165),.012*s,.012*s,.15*s,w,rz,bev=.003*s))
    o.append(box(*P(0,-.134,.085),.3*s,.008*s,.06*s,glow('#ffc878',2.2),rz,bev=0)); [o.append(cyl(*P(a,-.13,.05),.024*s,.03*s,brass(),rot=(PI/2,0,rz))) for a in(-.2,.2)]; return o
def tripod(x,y,z=1.35,rz=0):
    bk=paint('#1b1d21',.4,.02); [rod((x,y,z-.12),(x+.42*math.cos(a),y+.42*math.sin(a),0),.012,bk) for a in(.3,2.4,4.5)]; c,s=math.cos(rz),math.sin(rz); o=[box(x,y,z-.1,.13,.2,.14,bk,rz,bev=.015)]; l=cyl(x+.1*s,y-.1*c,z-.03,.045,.12,bk,rot=(PI/2,0,rz)); o.append(l); o.append(cyl(x+.222*s,y-.222*c,z-.03,.038,.003,glass(),rot=(PI/2,0,rz))); sph(x+.05*c,y+.05*s-.09,z+.02,.006,glow('#ff2010',30.)); return o
def lounge(st):
    wd=wood('#2a130a','#5e3018'); world('#0a1226',.6); shell(-3.8,3.8,-3.2,3.4,3.3,pic('wp_red.png',.8,(1.1,1.1)),pic('parquet.jpg',.3,coat=.3),wm=wd,fuv=(3.2,2.8))
    tag('fireplace',fireplace(-.1,3.38,0)); fr=frame_pic(-.1,3.36,2.12,1.3,.86,'starchart.jpg',0); tag('starchart',fr[0]); [lathe(-.1+sg*.86,3.16,1.32,[(.05,0),(.05,.02),(.015,.05),(.015,.22),(.03,.24)],brass()) for sg in(-1,1)]; [cyl(-.1+sg*.86,3.16,1.56,.012,.14,paint('#efe6d2',.5,.01)) for sg in(-1,1)]; cl=cyl(-.1,3.2,1.42,.11,.1,wd,rot=(PI/2,0,0)); disc(-.1,3.095,1.42,.095,pic('clock1110.png',.4)); box(-.1,3.16,1.3,.2,.12,.05,wd)
    ground(3.6,2.5,pic('rug_red.jpg',.95),None,-.1,1.0,.006); sofa(-2.35,1.0,PI/2,1.9,'#2f4a44'); sofa(1.75,1.55,-PI/2-.35,1.0,'#7a4a24')
    lathe(-.2,.75,0,[(.24,0),(.24,.03),(.05,.07),(.05,.4),(.46,.42),(.46,.45)],wd); lathe(-.36,.7,.45,[(.0001,0),(.06,.0),(.075,.012)],paint('#e8e2d4',.2,.01)); lathe(-.36,.7,.462,[(.022,0),(.036,.03),(.038,.055)],paint('#e8e2d4',.2,.01)); tag('magazine',box(-.05,.78,.45,.21,.28,.012,paint('#2a4a6a',.3),.4),)
    window(-2.6,3.36,1.0,0,1.05,1.75,curtain=fabric('#33463c'),e=1.6); window(2.45,3.36,1.0,0,1.05,1.75,curtain=fabric('#33463c'),e=1.6)
    # radio cabinet on the right wall
    box(3.45,.35,0,.5,1.25,.82,wd,bev=.015); [box(3.19,.35+q,.1,.02,.52,.62,wd,bev=.012) for q in(-.3,.3)]; tag('radio',*radio(3.45,.3,.82,-PI/2,1.15)); lathe(3.45,.83,.82,[(.07,0),(.09,.1),(.05,.2),(.06,.24)],paint('#2c5a6a',.15,.02))
    # Mariah's filming corner
    tag('camera',*tripod(-1.55,-.75,1.3,2.5)); l=box(-3.0,-.55,0,.04,.04,.0001,wd); rod((-3.1,-.3,0),(-3.1,-.3,2.1),.014,iron()); q=box(-3.05,-.3,1.95,.05,.42,.3,paint('#1b1d21',.4),.0,bev=.01); plane(-3.02,-.3,2.1,.38,.26,glow('#fff0dc',5.),(0,0,PI/2)); area((-3.0,-.3,2.1),(-1.4,.4,1.3),.4,60,(1,.93,.84))
    tag('trunk',box(3.1,-1.2,0,.9,.55,.45,paint('#2a2c30',.5),PI/2,bev=.02),box(3.1,-1.2,.45,.92,.57,.1,paint('#2a2c30',.5),PI/2,bev=.02)); [box(2.81,-1.2+q,.36,.012,.08,.1,brass(),bev=.003) for q in(-.28,.28)]
    area((2.2,-2.4,2.4),(3,-1.2,.4),.6,30,(1,.82,.6)); d=door(-3.74,-1.6,PI/2); tag('to_hall',d[0]); [sconce(x,3.36,2.05,0,30) for x in(-1.55,1.35)]; point((0,.2,2.9),160,(1,.74,.46),.35); area((.6,-3,3),(0,1.4,1),2,95,(1,.8,.6)); fr=frame_pic(3.75,1.75,1.95,.9,.7,'extsky.png',-PI/2)
    lathe(2.75,2.6,0,[(.17,0),(.17,.02),(.02,.05),(.02,1.45)],brass()); lathe(2.75,2.6,1.42,[(.24,0),(.15,.28)],glow('#ffd49a',2.4),32,cap=False); point((2.75,2.6,1.5),60,(1,.75,.45),.1)
    if st.get('people',1): person('olivia',(1.0,2.25,0),-6); person('mariah',(-1.05,.35,0),14)

def telescope(px,py,pz,az,alt,L_=6.2,s=1):
    """refractor on a pier. az,alt in degrees; az 0 = +y"""
    b=brass('#c4934a',.17); dk=brass('#7a5a26',.3); wh=paint('#e4dcc8',.32,.02); o=[]
    e=bpy.data.objects.new('tube',None); link(e); e.location=(px,py,pz); e.rotation_euler=(math.radians(alt)-PI/2,0,math.radians(-az)) ; 
    def T(z,prof,m,x=0,y=0,seg=56): q=lathe(x,y,z,prof,m,seg); q.parent=e; o.append(q); return q
    T(-2.3,[(.17,0),(.19,.05),(.20,.1),(.24,4.7),(.24,4.75)],wh); T(2.4,[(.27,0),(.27,.06),(.255,.08),(.255,1.0),(.285,1.02),(.285,1.12)],b); T(3.5,[(.0,.0),(.235,.0)],glass(),seg=48)
    for z in(-2.32,-1.2,-.1,1.1): T(z,[(.225,0),(.265,.015),(.265,.07),(.225,.085)],b)
    T(-3.25,[(.05,0),(.055,.02),(.055,.3),(.09,.33),(.09,.62),(.12,.65),(.12,.8),(.2,.86),(.2,.96)],b); T(-3.38,[(.045,0),(.06,.02),(.06,.13),(.05,.15)],paint('#16161a',.3)); T(-2.9,[(.028,0),(.028,1.7),(.045,1.72),(.045,1.95)],b,.3,.0); 
    for z in(-2.2,-1.3): T(z,[(.012,0),(.012,.09)],b,.26,0)
    for r in range(3): w=torus(0,0,-2.65+r*.001,.17,.011,dk); w.parent=e; w.rotation_euler=(0,0,0); w.location=(0,0,-2.62); o.append(w); break
    # mount: polar head, declination axis, circles, counterweight
    m=[sph(px,py,pz,.3,dk),cyl(px-.95,py,pz,.13,1.9,dk,rot=(0,PI/2,0)),cyl(px-1.42,py,pz,.3,.34,iron('#2c3036',.4),rot=(0,PI/2,0)),cyl(px+.36,py,pz,.44,.03,b,rot=(0,PI/2,0),bev=.006),cyl(px-.62,py,pz,.40,.03,b,rot=(0,PI/2,0),bev=.006)]
    return o+m
def star3(x,y,z,r,m=None):
    V=[(0,-.012,0)]+[((r if k%2==0 else r*.38)*math.sin(k*PI/8),0,(r if k%2==0 else r*.38)*math.cos(k*PI/8)) for k in range(16)]; o=mesh('star',V,[(0,k+1,(k+1)%16+1) for k in range(16)],m or brass('#c4934a',.2)); o.location=(x,y,z); return o
def dome(st):
    R0=5.4; Hw=2.5; world('#0a1430',.8); fl=wood('#2a1a10','#5a3a24','y',.4); ground(11,11,pic('parquet.jpg',.35,coat=.2),(5,5)); wl=wood('#1f130c','#4a2c1a','z',.5); ringwall(R0,0,Hw,paint('#4a6a7c',.7),0,2*PI,96)
    wd=wood('#2a130a','#5e3018')
    for k in range(36): a=2*PI*(k+.5)/36; w=2*R0*math.tan(PI/36)+.01; wainscot(R0*math.cos(a)*.997,R0*math.sin(a)*.997,w,a-PI/2,wd,1.0)
    torus(0,0,Hw,R0-.02,.07,brass('#8a6428',.35),seg=96); torus(0,0,Hw+.16,R0-.05,.04,iron(),seg=96)
    # dome shell with an open slit looking +y
    slit=.72; V=[];F=[]; nA,nE=96,22; pl=paint('#7c8c98',.6,.05,12)
    for i in range(nE+1):
        el=PI/2*i/nE
        for j in range(nA): a=2*PI*j/nA; V.append((R0*math.cos(el)*math.cos(a),R0*math.cos(el)*math.sin(a),Hw+.18+R0*.92*math.sin(el)))
    for i in range(nE):
        for j in range(nA):
            q=(i*nA+j,i*nA+(j+1)%nA,(i+1)*nA+(j+1)%nA,(i+1)*nA+j); cx=sum(V[k][0] for k in q)/4; cy=sum(V[k][1] for k in q)/4
            if cy>-.4 and abs(cx)<slit: continue
            F.append(q)
    mesh('dome',V,F,pl,True); rib=iron('#39424a',.5)
    for k in range(24):
        a=2*PI*k/24+.13; 
        if abs(math.cos(a))*R0<slit+.12 and math.sin(a)>0: continue
        tube([(.985*R0*math.cos(e)*math.cos(a),.985*R0*math.cos(e)*math.sin(a),Hw+.18+.985*R0*.92*math.sin(e)) for e in np.linspace(0,PI/2*.97,16)],.035,rib)
    for el in(.35,.75,1.12): tube([(.985*R0*math.cos(el)*math.cos(a),.985*R0*math.cos(el)*math.sin(a),Hw+.18+.985*R0*.92*math.sin(el)) for a in np.linspace(PI/2+.2/math.cos(el)*.9,PI/2+2*PI-.2/math.cos(el)*.9,60)],.03,rib)
    for sg in(-1,1): tube([(sg*(slit+.03),R0*math.cos(e),Hw+.18+R0*.92*math.sin(e)) for e in np.linspace(.0,PI/2,24)],.06,brass('#8a6428',.35))
    sk=plane(0,14,9,26,17,pic('cometsky.png',emit=2.4),(.5,0,0)); 
    # brick pier
    bm=brick('#6a4a3c','#4a332a','#2a221e',1.0); P=[(1.0,0),(1.0,.22),(.86,.26),(.72,1.9),(.8,1.96),(.8,2.1),(.0,2.1)]; pr=lathe(0,.2,0,[(.72,.26),(.6,1.9)],bm,8,cap=False,smooth=False); u=pr.data.uv_layers.new(name='uv')
    for pf in pr.data.polygons:
        for li in pf.loop_indices: v=pr.data.vertices[pr.data.loops[li].vertex_index].co; a=pf.index*.62; u.data[li].uv=((v.z*0+a+(.55 if v.xy.length and (math.atan2(v.y,v.x)%(2*PI)) > (pf.index+.5)*PI/4 else 0))*4.2,v.z*4.2)
    lathe(0,.2,0,[(.92,0),(.92,.2),(.76,.26),(.0,.26)],paint('#5a5650',.7),8,smooth=False); lathe(0,.2,1.9,[(.6,0),(.72,.04),(.72,.16),(.3,.2),(.24,.5)],iron('#3a4248',.45),40)
    tag('telescope',*telescope(0,.2,2.62,4,50)[:8])
    # clock drive cabinet on the front of the pier
    def turn(obs,a,cx=0,cy=.2):
        for o in obs:
            if o.parent: continue
            v=o.location-Vector((cx,cy,0)); o.location=Vector((cx+v.x*math.cos(a)-v.y*math.sin(a),cy+v.x*math.sin(a)+v.y*math.cos(a),v.z)); o.rotation_mode='QUATERNION'; from mathutils import Quaternion; o.rotation_mode='XYZ'; o.rotation_euler=(Quaternion((0,0,1),a)@o.rotation_euler.to_quaternion()).to_euler()
    k=[box(0,-.64,.78,.56,.26,.74,wood('#3a1a0c','#7a4422'),bev=.015),box(0,-.775,.84,.46,.012,.62,brass('#8a6428',.3),bev=.004)]; g=gear(-.08,-.79,1.26,.115,18,.012,brass('#c4934a',.2),(PI/2,0,0))+gear(.1,-.79,1.08,.08,12,.012,brass('#b5853a',.25),(PI/2,0,0))+gear(-.09,-.792,1.0,.06,10,.012,brass('#8a6428',.25),(PI/2,0,0)); tag('drive',*k); turn(k+g,.42)
    # floor hatch (sealed iron door) at the pier base, to the right
    h=[box(0,-.66,.27,.6,.06,.95,iron('#4a525c',.45),bev=.012),torus(0,-.7,.8,.13,.016,brass(),(PI/2,0,0)),star3(0,-.7,.8,.1)]; h+=[sph(a,-.7,z,.022,iron('#2a2e34'),12) for a in(-.25,.25) for z in(.34,.6,.88,1.15)]; tag('hatch',h[0]); turn(h,1.22)
    if st.get('hatch'):
        for o in h: o.location.x+=.30; o.location.y+=.62
        bk=[box(0,-.605,.27,.58,.05,.93,glow('#000000',0.),bev=0)]+[rod((q,-.64,.3),(q,-.64,.75),.018,iron('#6a7480',.4)) for q in(-.16,.16)]+[rod((-.16,-.64,z),(.16,-.64,z),.013,iron('#6a7480',.4)) for z in(.38,.52,.66)]; turn(bk,1.22); gl=point((0,0,0),7,(.35,.5,1),.05); gl.location=(.2+0,-.74,.36); turn([gl],1.22)
    # setting dials on a post
    DX,DY=-2.15,-1.35; lathe(DX,DY+.03,0,[(.2,0),(.2,.03),(.05,.08),(.045,1.0)],iron(),32); tag('dials',box(DX,DY,1.0,.62,.12,.36,wood('#3a1a0c','#7a4422'),0,rx=-.25,bev=.012),*[cyl(DX+q,DY-.08,1.19,.125,.02,brass('#c4934a',.2),rot=(PI/2-.25,0,0)) for q in(-.15,.15)]); [disc(DX+q,DY-.109,1.195,.108,pic('dialface.png',.4),(-.25,0,0)) for q in(-.15,.15)]
    # Kayla's console
    desk(2.75,.95,1.7,.75,.78,-PI/2+.55,wood('#2a130a','#5e3018','x')); cx,cy=2.62,1.0; r=-PI/2+.55; c,s=math.cos(r),math.sin(r); lp=[box(cx,cy,.78,.36,.25,.018,paint('#8a8f98',.3,.01),r)]; sc=plane(cx-.13*-s*-1,cy+.13*c,.92,.36,.23,pic('screen.png',.3,emit=2.2),(-.22,0,r)); lp.append(sc); tag('laptop',*lp); area((cx-.1,cy,.95),(cx-.9,cy-.4,1.3),.35,9,(.5,.75,1)); lamp(2.9,1.65,.78,'#7a2a20',30); [box(2.95,.45,.78+i*.04,.24,.18,.036,paint(R.choice(SPINES),.6),r+R.uniform(-.2,.2)) for i in range(3)]
    # observing ladder chair
    m=wood('#3a1c0e','#8a5228'); [rod((-3.0+q,.2,0),(-3.0+q,1.25,2.3),.03,m) for q in(-.3,.3)]; [box(-3.0,.2+1.05*f,2.3*f,.6,.16,.03,m) for f in np.linspace(.12,.98,8)]; [rod((-3.0+q,1.35,0),(-3.0+q,1.2,2.2),.025,m) for q in(-.3,.3)]
    # dome crank wheel
    wx_,wy=-4.7,1.6; a=math.atan2(wy,wx_); torus(wx_*.98,wy*.98,1.5,.32,.02,iron(),(PI/2,0,a-PI/2)); [rod((wx_*.98-.3*math.sin(a)*math.cos(t),wy*.98+.3*math.cos(a)*math.cos(t),1.5+.3*math.sin(t)),(wx_*.98+.3*math.sin(a)*math.cos(t),wy*.98-.3*math.cos(a)*math.cos(t),1.5-.3*math.sin(t)),.012,iron()) for t in(0,PI/3,2*PI/3)]
    x,y=5.28*math.cos(PI*1.02),5.28*math.sin(PI*1.02); a=2.35; x,y=(R0-.12)*math.cos(a),(R0-.12)*math.sin(a); tag('to_hall',door(x,y,a-PI/2,1.0,2.15)[0])
    for a in(1.0,2.0,2.75,.35): x,y=(R0-.06)*math.cos(a),(R0-.06)*math.sin(a); sconce(x,y,1.75,a-PI/2,42)
    lt=lantern(-2.35,1.9,0,.9); box(-2.35,1.9,0,.5,.5,.6,wood('#3a1c0e','#7a4423')); [setattr(o,'location',o.location+Vector((0,0,.6))) for o in lt if o.parent is None]; tag('lantern',lt[0],lt[1])
    area((0,4.4,7),(0,-.5,1),1.4,420,(.5,.66,1),3.2); area((-2,-4.6,3.6),(.4,.5,1.4),2.4,330,(1,.76,.52)); area((3.4,-3.2,3),(1.6,0,1.2),1.2,130,(1,.8,.6)); point((0,-1.8,3.4),70,(1,.75,.5),.3)
    if st.get('people',1): person('kayla',(2.0,-.15,0),0)
def lantern(x,y,z,s=1,col='#3a78ff',lit=1):
    b=brass('#8a6428',.3); o=[lathe(x,y,z,[(.1*s,0),(.11*s,.02*s),(.11*s,.07*s),(.075*s,.09*s)],b,32),lathe(x,y,z+.09*s,[(.07*s,0),(.085*s,.09*s),(.06*s,.2*s)],glow(col,3. if lit else .15),32,cap=False),lathe(x,y,z+.29*s,[(.075*s,0),(.08*s,.02*s),(.045*s,.07*s),(.05*s,.1*s),(.0,.11*s)],b,32),torus(x,y,z+.42*s,.05*s,.006*s,b,(PI/2,0,0),32,8)]
    [o.append(rod((x+.088*s*math.cos(a),y+.088*s*math.sin(a),z+.07*s),(x+.078*s*math.cos(a),y+.078*s*math.sin(a),z+.31*s),.005*s,b,8)) for a in np.linspace(0,5.24,6)]
    if lit: point((x,y,z+.2*s),26,(.3,.5,1),.05)
    return o
def workshop(st):
    st_=brick('#6a625a','#4c4640','#2a2622',2.2); world('#0a1226',.5); shell(-3.4,3.4,-2.8,3.0,2.9,st_,pic('floor_stone.jpg',.6),'#3a322a',fuv=(2.4,2)); wd=wood('#2f1a0e','#74482a','x',.55,coat=0); wz=wood('#2f1a0e','#74482a','z',.55,coat=0)
    [box(x,0.1,2.72,.18,5.8,.18,wood('#1c0e07','#4a2c18','y',.6,coat=0),bev=.01) for x in(-2.4,-.8,.8,2.4)]
    # bench
    box(-.35,2.55,.84,3.6,.8,.09,wd,bev=.012); [box(x,y,0,.12,.12,.84,wz) for x in(-2.05,1.35) for y in(2.25,2.85)]; box(-.35,2.6,.25,3.4,.6,.04,wd); [box(-1.7+i*.62,2.6,.29,.5,.4,.28,paint(c,.7),bev=.008) for i,c in enumerate(('#4a3a2a','#2f4a44','#5a2a22','#3a3a3e','#4a3a2a'))]
    peg=box(-.35,2.96,1.2,3.2,.03,1.1,wood('#5a3a22','#9a6a40','x',.7,coat=0)); ir=iron('#5a6068',.35)
    for i in range(9): x=-1.75+i*.2; l=.2+.05*(i%4); rod((x,2.92,2.05),(x,2.92,2.05-l),.008+.002*(i%3),ir); cyl(x,2.92,2.05-l-.12,.015,.12,wood('#6a2a14','#a8542a'))
    for i,(x,z,r,t) in enumerate(((.35,1.95,.13,20),(.66,1.82,.17,26),(1.0,2.0,.11,16),(.42,1.6,.09,14),(.95,1.56,.14,22))): gear(x,2.92,z,r,t,.02,brass(('#c4934a','#8a6428','#a8803a')[i%3],.3),(PI/2,0,0),a0=i)
    tag('gears',box(.72,2.5,.93,.5,.34,.07,wood('#4a2c18','#8a5a34','x',.6,coat=0),bev=.006),*[g for i,(a,b,r,t) in enumerate(((.6,2.5,.075,14),(.78,2.44,.055,10),(.86,2.56,.065,12))) for g in gear(a,b,1.02,r,t,.015,brass('#c4934a',.2),(0,0,0),a0=i)[:1]])
    box(-1.75,2.4,.93,.2,.16,.16,iron('#2f4a5a',.5),bev=.015); box(-1.75,2.25,.97,.18,.04,.12,iron('#2f4a5a',.5)); rod((-1.9,2.21,1.02),(-1.6,2.21,1.02),.01,ir)
    tag('clockwork',box(-.75,2.55,.93,.42,.3,.06,wd),*gear(-.82,2.5,1.16,.14,22,.018,brass(),(PI/2,0,0)),*gear(-.62,2.5,1.06,.09,14,.018,brass('#8a6428',.3),(PI/2,0,0),a0=.2),rod((-.95,2.58,.98),(-.95,2.58,1.42),.012,ir),rod((-.5,2.58,.98),(-.5,2.58,1.42),.012,ir),rod((-.95,2.58,1.42),(-.5,2.58,1.42),.012,ir)); lamp(.12,2.62,.93,'#7a2a20',46)
    # clocks on the left wall
    for i,(y,z,r,t) in enumerate(((1.9,1.95,.27,'clock1110.png'),(1.15,2.2,.2,'clock745.png'),(1.2,1.62,.23,'clock320.png'),(.4,1.95,.3,'clock915.png'),(-.35,1.7,.2,'clock1110.png'),(-.3,2.25,.17,'clock745.png'))): cyl(-3.4,y,z,r,.08,wood('#2a130a','#7a4422'),rot=(0,PI/2,0),bev=.02); torus(-3.31,y,z,r*.88,.014,brass(),(0,PI/2,0)); q=disc(-3.312,y,z,r*.87,pic(t,.4),(0,0,PI/2)); 
    # cot and personal corner (Anthony has been sleeping here)
    box(2.65,1.4,.3,.9,2.0,.14,fabric('#4a5a6a'),bev=.05); box(2.65,1.4,.1,.94,2.05,.2,wood('#2f1a0e','#74482a','y',.6,coat=0)); tag('cot',box(2.65,.95,.44,.92,1.15,.05,fabric('#7a2f28'),bev=.02),box(2.65,2.1,.44,.6,.34,.12,fabric('#d8d0c0'),bev=.05)); fr=frame_pic(3.36,1.75,1.55,.3,.37,'cordelia.jpg',-PI/2,b=.035); tag('photo',fr[0],*fr[1:])
    # boiler
    bo=iron('#3a2a24',.5); lathe(2.7,-1.1,0,[(.42,0),(.45,.05),(.45,1.35),(.36,1.55),(.1,1.62),(.1,2.9)],bo,48); [torus(2.7,-1.1,z,.455,.012,brass('#8a6428',.4)) for z in(.3,1.2)]; cyl(2.36,-1.1,.55,.13,.06,iron(),rot=(0,-PI/2,.15)); point((2.1,-1.0,.6),16,(1,.4,.1),.08); torus(2.28,-1.1,.55,.1,.012,glow('#ff6a1a',10.),(0,PI/2,0))
    rod((3.3,-2.6,2.5),(3.3,2.9,2.5),.05,brass('#a8623a',.35)); rod((-3.3,2.92,2.6),(3.3,2.92,2.6),.035,brass('#a8623a',.35))
    d=door(-3.34,-1.5,PI/2,m=wz); tag('to_hall',d[0]); ceiling=lathe(-.4,.6,2.2,[(.02,.3),(.03,.12),(.2,0)],paint('#23443a',.4),40,cap=False); sph(-.4,.6,2.22,.05,glow('#ffd9a0',30.)); rod((-.4,.6,2.45),(-.4,.6,2.9),.006,iron()); point((-.4,.6,2.12),130,(1,.76,.48),.08); area((0,-2.6,2.5),(0,1.5,1),1.8,60,(1,.8,.6)); area((1.0,-1.6,2.3),(1.35,1.4,1.4),.8,60,(1,.84,.66)); point((2.6,1.2,2.2),35,(1,.72,.45),.1)
    if st.get('people',1): person('anthony',(1.35,1.45,0),-10)
def darkroom(st):
    world('#050304',.3); shell(-1.7,1.7,-1.9,1.5,2.6,paint('#4a4a4a',.8),pic('floor_stone.jpg',.6),'#3a3a3a',fuv=(1.2,1.2)); wd=wood('#2a1a12','#5a3a28','x',.6,coat=0); red=(1,.07,.04)
    box(0,1.12,.86,3.3,.7,.06,paint('#6a6a68',.35),bev=.008); box(0,1.16,0,3.2,.6,.84,wd); [box(-1.2+i*.8,.85,.12,.7,.02,.62,wd,bev=.01) for i in range(4)]
    cs=['#7a4a2a','#d0d0c8','#a8b8c0','#4a6a8a']
    for i in range(4):
        x=-1.05+i*.52; tr=paint('#d8d4cc',.3,.01); T=[box(x,1.02,.92,.42,.34,.015,tr,bev=.004)]+[box(x+a,1.02,.92,.015,.34,.07,tr,bev=.004) for a in(-.21,.21)]+[box(x,1.02+b,.92,.42,.015,.07,tr,bev=.004) for b in(-.17,.17)]; k=N('liq'); k.b.inputs['Base Color'].default_value=lin(cs[i]); k.b.inputs['Roughness'].default_value=.03; T.append(box(x,1.02,.93,.4,.32,.03,k.m,bev=0)); tag('trays',*T[:1],T[-1])
    for i,(c,h) in enumerate((('#5a2a10',.24),('#e0dcc8',.2),('#b8c8c8',.22),('#5a2a10',.18),('#2a4a3a',.24))): lathe(-1.25+i*.2,1.34,.92,[(.05,0),(.055,.01),(.055,h*.65),(.02,h*.82),(.02,h),(.024,h+.02)],paint(c,.12,.01),28)
    # enlarger
    ir=iron('#2a2c30',.4); tag('enlarger',box(1.2,1.12,.92,.44,.4,.03,wd),rod((1.2,1.3,.92),(1.2,1.3,1.75),.022,ir),lathe(1.2,1.08,1.42,[(.05,0),(.09,.08),(.11,.12),(.11,.3),(.05,.36)],ir)); 
    fr=plane(-.05,1.485,1.72,.5,.66,pic('darkchart.jpg',.8)); tag('chart',fr)
    rod((-1.65,.9,2.05),(1.65,.9,2.05),.003,paint('#a0a0a0',.6)); [ (plane(-1.3+i*.42,.9,1.89,.22,.28,pic(t,.4),(.04*(i%3),0,.1*(i%2)-.05)),box(-1.3+i*.42,.9,2.02,.012,.012,.05,wd)) for i,t in enumerate(('extsky.png','cordelia.jpg','starchart.jpg','cometsky.png','thorne.jpg','extsky.png','starchart.jpg')) if i!=3]
    lathe(.95,1.45,2.05,[(.05,0),(.08,.03),(.08,.14),(.05,.17)],glow('#ff1a0c',22.),28); point((.95,1.25,2.1),85,red,.08); point((-.9,.2,2.3),55,red,.15); area((0,-1.7,2.2),(0,1,1),1.2,45,(1,.12,.07)); d=door(1.66,-.6,-PI/2,.9,2.05); tag('to_library',d[0])
def pallasite(x,y,z,r=.2,seed=3):
    """the Vesper Stone: a cut and polished slab of stony-iron meteorite, its golden-green crystals set in a web of metal and lit from within"""
    k=N('vesper'); b=k.b; co=_co(k); w=k.n('ShaderNodeTexNoise'); w.inputs['Scale'].default_value=22; w.inputs['Detail'].default_value=3; k.l(co,w.inputs['Vector'])
    mx=k.n('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='LINEAR_LIGHT'; mx.inputs[0].default_value=.017; k.l(co,mx.inputs[6]); k.l(w.outputs['Color'],mx.inputs[7]); P=mx.outputs[2]
    def vor(feat,sc=27):
        v=k.n('ShaderNodeTexVoronoi'); v.feature=feat; v.inputs['Scale'].default_value=sc; v.inputs['Randomness'].default_value=.92; k.l(P,v.inputs['Vector']); return v
    e=vor('DISTANCE_TO_EDGE'); f=vor('F1'); sep=k.n('ShaderNodeSeparateColor'); k.l(f.outputs['Color'],sep.inputs[0])
    mask=_ramp(k,e.outputs['Distance'],[(.055,0.),(.095,1.)]); deep=_ramp(k,e.outputs['Distance'],[(.07,.06),(.24,.34),(.5,1.)])
    tint=_ramp(k,sep.outputs[0],[(0.,'#3a5606'),(.36,'#77860a'),(.72,'#c39a0a'),(1.,'#c67e06')])
    base=k.n('ShaderNodeMix'); base.data_type='RGBA'; k.l(mask,base.inputs[0]); base.inputs[6].default_value=(.36,.36,.39,1); k.l(tint,base.inputs[7]); k.l(base.outputs[2],b.inputs['Base Color'])
    inv=k.n('ShaderNodeMath'); inv.operation='SUBTRACT'; inv.inputs[0].default_value=1; k.l(mask,inv.inputs[1]); k.l(inv.outputs[0],b.inputs['Metallic'])
    ro=k.n('ShaderNodeMapRange'); k.l(mask,ro.inputs[0]); ro.inputs[3].default_value=.3; ro.inputs[4].default_value=.05; k.l(ro.outputs[0],b.inputs['Roughness'])
    k.l(tint,b.inputs['Emission Color']); m1=k.n('ShaderNodeMath'); m1.operation='MULTIPLY'; k.l(mask,m1.inputs[0]); k.l(deep,m1.inputs[1]); m2=k.n('ShaderNodeMath'); m2.operation='MULTIPLY'; k.l(m1.outputs[0],m2.inputs[0]); vr=k.n('ShaderNodeMapRange'); k.l(sep.outputs[1],vr.inputs[0]); vr.inputs[3].default_value=.5; vr.inputs[4].default_value=1.7; k.l(vr.outputs[0],m2.inputs[1]); k.l(m2.outputs[0],b.inputs['Emission Strength'])
    b.inputs['Coat Weight'].default_value=.25; b.inputs['Coat Roughness'].default_value=.08; _bump(k,mask,.5,.006)
    V=[];F=[]; S=72; T=[(-.036,.965),(-.026,1.),(.030,1.),(.044,.955)]
    for i in range(S):
        a=2*PI*i/S; q=r*(1+.10*math.sin(3*a+1)+.055*math.sin(5*a)+.018*math.sin(11*a+2)+.010*math.sin(17*a))
        V+=[(q*t*math.cos(a),d,q*t*math.sin(a)) for d,t in T]
    for i in range(S):
        j=(i+1)%S; F+=[(i*4+n,i*4+n+1,j*4+n+1,j*4+n) for n in range(3)]
    F+=[tuple(i*4 for i in range(S)),tuple(i*4+3 for i in reversed(range(S)))]; m=mesh('stone',V,F,k.m); m.location=(x,y,z+r*.97); m.rotation_euler=(-.10,0,0); return [m]
def chamber(st):
    Rr=2.3; world('#06080e',.4); bm=brick('#7a5a48','#54392e','#241c18',2.6); ground(5,5,pic('floor_stone.jpg',.55),(1.6,1.6)); ringwall(Rr,0,3.2,bm,0,2*PI,72); lathe(0,0,3.2,[(Rr,0),(Rr*.7,.35),(Rr*.35,.5),(.4,.52)],bm,48,cap=False)
    # niche shelf with the stone
    wd=wood('#2a130a','#6a3a1c','x'); st2=paint('#8a8478',.7,.3,14); box(0,1.95,.0,1.5,.7,.92,st2,bev=.03); box(0,1.9,.92,1.7,.8,.08,st2,bev=.025); [lathe(sg*.72,1.98,1.0,[(.09,0),(.09,.06),(.06,.1),(.055,1.0),(.09,1.05),(.09,1.12)],st2,32) for sg in(-1,1)]
    tube([(.72*math.cos(a),1.98,2.12+.62*math.sin(a)) for a in np.linspace(0,PI,24)],.075,st2)
    if st.get('stone',1): lathe(0,1.85,1.0,[(.16,0),(.16,.03),(.05,.06),(.05,.1),(.1,.13)],brass('#c4934a',.2)); tag('stone',*pallasite(0,1.85,1.13,.21)); point((0,1.35,1.75),5,(1,.88,.5),.1)
    else: lathe(0,1.85,1.0,[(.16,0),(.16,.03),(.05,.06),(.05,.1),(.1,.13)],brass('#c4934a',.2))
    tag('letter',box(-.42,1.68,1.0,.24,.32,.004,paint('#e6dabc',.8,.02),.25,bev=0),box(-.42,1.68,1.005,.23,.12,.003,paint('#d8c9a2',.8,.02),.25,bev=0)); lantern(.5,1.75,1.0,.85)
    # her little desk & star map
    desk(-1.55,.35,.95,.5,.74,PI/2-.1,wd); box(-1.55,.3,.75,.3,.4,.03,paint('#2a3a5a',.6),.2); lathe(-1.6,.72,.74,[(.06,0),(.06,.01),(.012,.02),(.012,.05)],brass()); cyl(-1.6,.72,.77,.014,.13,paint('#efe6d2',.5,.01)); q=sph(-1.6,.72,.93,.012,glow('#ffb040',40.),16,(1,1,2)); point((-1.55,.72,1.0),40,(1,.6,.25),.03); plane(-2.12,.62,1.6,.8,.6,pic('starchart.jpg',.8),(0,0,PI/2-.28)); chair(-.95,.2,-PI/2+.3)
    # counterweight lift on the right
    ir=iron('#3a3f46',.4); b=brass('#c4934a',.2); tag('scale',cyl(1.18,1.2,0,.3,.06,ir),rod((1.18,1.2,0),(1.18,1.2,1.5),.03,ir),rod((.8,1.32,1.5),(1.56,1.08,1.5),.022,b),*[lathe(1.18+s*.35,1.2-s*.11,.98,[(.0001,0),(.13,.02),(.16,.05)],b) for s in(-1,1)]); [rod((1.18+s*.35,1.2-s*.11,1.5),(1.18+s*.35+.14*math.cos(a),1.2-s*.11+.14*math.sin(a),1.02),.003,b,6) for s in(-1,1) for a in(0,2.1,4.2)]
    [cyl(.62+.17*i,.72-.02*i,0,.05+.012*i,.09+.025*i,b,bev=.01) for i in range(5)]
    # ladder up to the hatch
    [rod((1.72+.1*c,.35-.42*c,0),(1.72+.1*c,.35-.42*c,3.4),.025,ir) for c in(-.5,.5)]; [rod((1.67,.56,.3*i),(1.77,.14,.3*i),.016,ir) for i in range(1,11)]; tag('ladder',rod((1.67,.56,.0),(1.67,.56,2.6),.025,ir),rod((1.77,.14,0),(1.77,.14,2.6),.025,ir))
    area((.6,-.6,2.5),(1.2,1.2,.6),.6,34,(1,.8,.56)); area((0,-1.9,2.7),(0,1.4,1.1),1.2,46,(1,.74,.5)); point((0,.2,2.8),26,(.6,.72,1),.3)
def exterior(st):
    world('#1a2850',1.0); sk=plane(0,60,17,150,62,pic('extsky.png',emit=1.15)); sn=paint('#dfe8f6',.75,.25,3); 
    n=70; V=[];F=[]
    for i in range(n+1):
        for j in range(n+1): x=-32+64*i/n; y=-14+56*j/n; d=math.hypot(x,y-8); V.append((x,y,(-.02*max(0,d-9)**1.5)+.22*math.sin(x*.7)*math.cos(y*.5)*min(1,abs(d-7)/6)*(d>7)))
    for i in range(n):
        for j in range(n): F.append((i*(n+1)+j,(i+1)*(n+1)+j,(i+1)*(n+1)+j+1,i*(n+1)+j+1))
    mesh('snow',V,F,sn,True); wl=brick('#8a8074','#6a6056','#3a342e',1.2); tr=paint('#2a2f38',.6); cp=paint('#4f8578',.42,.2,3); win=glow('#ff8c24',1.7)
    ringwall(4.2,0,5.0,wl,0,2*PI,64,inside=False)[0:0] if 0 else ringwall(4.2,0,5.0,wl,0,2*PI,64).__setattr__('location',(0,8,0)); [torus(0,8,z,4.24,.14,tr,seg=96) for z in(5.0,2.7)]; lathe(0,8,5.0,[(4.45,0),(4.45,.35),(4.1,.4)],tr,96)
    dm=lathe(0,8,5.35,[(4.1*math.cos(e),4.0*math.sin(e)) for e in np.linspace(0,PI/2-.01,26)],cp,96); [tube([(4.13*math.cos(e)*math.cos(a),8+4.13*math.cos(e)*math.sin(a),5.35+4.03*math.sin(e)) for e in np.linspace(0,PI/2,16)],.05,tr) for a in np.linspace(PI+.2,2*PI-.2,9)]; sph(0,8,9.4,.2,brass())
    # open slit facing up-right with the tube glowing
    a0=-PI/2+.32; S=[];G=[]
    for e in np.linspace(.12,1.35,18):
        for s in(-1,1): w=.62; S.append((4.16*math.cos(e)*math.cos(a0)-s*w*math.sin(a0)*-1,8+4.16*math.cos(e)*math.sin(a0)+s*w*math.cos(a0),5.35+4.06*math.sin(e)))
    for i in range(17): G.append((i*2,i*2+1,i*2+3,i*2+2))
    mesh('slit',S,G,glow('#ff8a22',1.4)); 
    for sg in(-1,1):
        box(sg*7.2,8.6,0,7.2,4.6,3.6,wl_flat(),bev=.02); 
        r=mesh('roof',[(sg*7.2-3.9,6.0,3.6),(sg*7.2+3.9,6.0,3.6),(sg*7.2+3.9,11.2,3.6),(sg*7.2-3.9,11.2,3.6),(sg*7.2-3.6,8.6,5.3),(sg*7.2+3.6,8.6,5.3)],[(0,1,5,4),(2,3,4,5),(1,2,5),(3,0,4)],sn,bev=.12); box(sg*7.2,6.02,3.5,7.9,.12,.16,tr)
        for i in range(3): x=sg*7.2-2.3+i*2.3; plane(x,6.27,1.75,1.0,1.6,win); [box(x+q,6.24,.95,.08,.08,1.65,tr) for q in(-.52,0,.52)]; [box(x,6.24,q,1.12,.1,.08,tr) for q in(.92,1.75,2.56)]; box(x,6.2,2.62,1.3,.24,.09,sn,bev=.03); point((x,5.7,1.6),26,(1,.62,.3),.3)
        lathe(sg*10.0,8.6,4.2,[(.32,0),(.32,1.9),(.4,1.95),(.4,2.1)],wl_flat(),4,smooth=False)
    for a in(-PI/2-.62,-PI/2+.62): x,y=4.24*math.cos(a),8+4.24*math.sin(a); plane(x,y,3.9,.9,1.3,win,(0,0,a+PI/2)); c,sn_=math.cos(a+PI/2),math.sin(a+PI/2); [box(x+q*c+.02*sn_,y+q*sn_-.02*c,3.22,.07,.08,1.36,tr,a+PI/2) for q in(-.46,0,.46)]; [box(x+.02*sn_,y-.02*c,z,1.0,.1,.07,tr,a+PI/2) for z in(3.2,3.88,4.54)]; 
    d=door(0,3.72,0,1.5,2.5,wood('#4a1c10','#8a3a22')); tag('door',*d[:1]); mesh('fan',[(0,3.62,2.72)]+[(.85*math.cos(a),3.62,2.72+.62*math.sin(a)) for a in np.linspace(0,PI,24)],[(0,k+1,k+2) for k in range(23)],glow('#ff8a22',1.7)); tube([(.88*math.cos(a),3.6,2.72+.65*math.sin(a)) for a in np.linspace(0,PI,24)],.05,tr); [rod((0,3.6,2.72),(.86*math.cos(a),3.6,2.72+.63*math.sin(a)),.022,tr) for a in(PI/4,PI/2,3*PI/4)]; [box(0,3.4-i*.36,-.02+0*i,2.6+i*.5,.4,.36-i*.12,wl_flat(),bev=.03) for i in range(3)]
    for sg in(-1,1): rod((sg*1.5,2.2,0),(sg*1.5,2.2,1.9),.05,tr); lantern(sg*1.5,2.2,1.9,1.4,'#ffb050'); point((sg*1.5,1.95,2.2),80,(1,.62,.3),.12)
    pt=paint('#c8d4ea',.8,.3,5); mesh('path',[(-1.1,-14,.05),(1.1,-14,.05),(.9,2.5,.06),(-.9,2.5,.06)],[(0,1,2,3)],pt); tag('sign',box(3.4,-1.2,.75,1.9,.08,.75,wood('#2a130a','#5e3018','x'),-.22,bev=.02)); [box(3.4+q,-1.2-q*.2,-.2,.1,.1,1.2,wood(),-.22) for q in(-.8,.8)]; plane(3.4-.012,-1.262,1.13,1.76,.62,pic('sign.png',.6),(0,0,-.22)); box(3.4,-1.2,1.49,2.0,.2,.08,sn,-.22,bev=.03); spot((3.2,-3.6,2.8),(3.4,-1.2,1.1),70,(1,.84,.6),36)
    gr=paint('#1a3a30',.8,.3,8)
    for x,y,h in[(-13,9,6.5),(-15.5,14,8),(-11.8,4,5.2),(13.5,8,6.6),(16,13,8.4),(12,2.6,5),(-18,6,6.4),(18.5,5.5,7),(-9.4,-1,4.2),(9.8,-1.6,4.4),(-14,-3,5.4),(15,-3,5.8),(-21,12,8),(22,12,8)]:
        z0=-.02*max(0,math.hypot(x,y-8)-9)**1.5; cyl(x,y,z0-.4,.16,1.2,wood()); K=6
        for i in range(K): r=h*.24*(1-i/K)+.16; z=z0+.6+h*.86*i/K; t=lathe(x,y,z,[(r,0),(r*.52,h*.12),(.04,h*.26)],gr,14,smooth=False,ang=2*PI); t.rotation_euler=(0,0,i+x); q=lathe(x,y,z+h*.028,[(r*.86,0),(r*.5,h*.11),(.03,h*.25)],sn,14,smooth=False); q.rotation_euler=(.05,.04,i*1.7+y)
    area((14,-10,16),(0,8,2),6,2600,(.55,.68,1)); area((-9,-12,7),(0,6,2),6,420,(.7,.8,1))
@cached
def wl_flat():
    return paint('#8a7f72',.9,.5,7)

def TK(name,room,at,face,dist=1.3,side=.0,lens=50,dz=-.085,**k):
    """talking close-up: camera stands dist in front of a person at `at` who faces `face` degrees (0 = toward -y)"""
    a=math.radians(face); f=Vector((math.sin(a),-math.cos(a),0)); return dict(room=room,at=at,rz=face,name=name,dist=dist,lens=lens,f=f,dz=dz,side=side)
TALK={'julie':TK('julie','hall',(2.62,.5,0),-38),'emily':TK('emily','library',(1.1,1.35,0),4),'olivia':TK('olivia','lounge',(.95,2.0,0),12),'mariah':TK('mariah','lounge',(-1.3,.6,0),-10),'kayla':TK('kayla','dome',(2.0,-.15,0),-16),'anthony':TK('anthony','workshop',(1.1,1.45,0),6)}
def gather(st):
    hall(dict(people=0))
    for n,x,y,rz in(('julie',1.62,-.35,-22),('emily',2.35,-1.0,-34),('olivia',-1.68,-.2,22),('mariah',-2.35,-.95,34),('kayla',.78,1.35,-10),('anthony',-.82,1.4,10)): person(n,(x,y,0),rz)
    area((0,-4.4,3.0),(0,0,1.4),2.2,120,(1,.82,.62))
def cloak(x,y,z,rz=0,s=1):
    f=fabric('#1a1c24',.95,.3); V=[];F=[]; n=64; P=[(.44,0),(.40,.35),(.33,.8),(.27,1.15),(.235,1.36),(.13,1.47)]
    for i in range(n):
        a=2*PI*i/n
        for k,(q,h) in enumerate(P): w=1+.10*math.sin(a*9)*(1-k/6); V.append((q*w*math.cos(a),q*.72*w*math.sin(a),h))
    for i in range(n):
        for k in range(5): j=(i+1)%n; F.append((i*6+k,j*6+k,j*6+k+1,i*6+k+1))
    o=mesh('cloak',V,F,f,True); o.location=(x,y,z); o.rotation_euler=(0,0,rz); H=lathe(0,0,1.40,[(.10,0),(.155,.06),(.175,.16),(.15,.27),(.09,.35),(.0,.38)],f,40,cap=False); H.parent=o; H.scale=(.86,1.05,1); b=sph(0,-.105,1.56,.112,glow('#000000',0.),24,(.86,.75,1.18)); b.parent=o; t=torus(0,-.13,1.56,.125,.026,f,(PI/2,0,0),40); t.parent=o; t.scale=(.82,1.2,1); return o
def hood(st):
    chamber(dict(people=0,stone=0)); cloak(1.28,-.1,0,-.93); lt=lantern(.86,-.30,.74,.8,'#ffb050'); area((-.8,-1.8,2.2),(1.2,-.2,1),.8,14,(.6,.72,1)); point((1.7,.9,1.9),46,(.45,.6,1),.12)
def hatch_open(st):
    dome(dict(people=0,hatch=1))
NP=dict(st=dict(people=0))
V={
 'hall':(hall,dict(loc=(-.35,-4.6,1.72),to=(.12,2,1.62),lens=21)),
 'library':(library,dict(loc=(-.55,-3.0,1.62),to=(.45,1.5,1.22),lens=20)),
 'lounge':(lounge,dict(loc=(.35,-3.0,1.62),to=(.05,1.5,1.2),lens=20)),
 'dome':(dome,dict(loc=(1.15,-4.9,1.62),to=(-.1,1.2,2.2),lens=18.5)),
 'workshop':(workshop,dict(loc=(-.1,-2.65,1.6),to=(.05,2,1.35),lens=19)),
 'darkroom':(darkroom,dict(loc=(-.1,-1.6,1.6),to=(-.02,1,1.33),lens=21)),
 'chamber':(chamber,dict(loc=(.05,-2.05,1.55),to=(.0,1.3,1.35),lens=18)),
 'exterior':(exterior,dict(loc=(.9,-10.5,1.7),to=(.3,8,3.9),lens=25)),
 'hall_w':(hall,dict(loc=(1.3,-2.6,1.68),to=(-4.0,-1.35,1.45),lens=24,st=dict(people=0,west=1))),
 'library_w':(library,dict(loc=(.9,-1.0,1.6),to=(-2.7,-1.35,1.2),lens=27,st=dict(people=0,side='w'))),
 'library_e':(library,dict(loc=(-.9,-1.9,1.6),to=(3.8,-.35,1.3),lens=22,st=dict(people=0,side='e'))),
 'lounge_e':(lounge,dict(loc=(-.6,-1.9,1.6),to=(3.4,-.25,.95),lens=23,**NP)),
 'c_portrait':(hall,dict(loc=(-1.5,2.2,2.2),to=(-2.88,4.24,2.62),lens=40,**NP)),
 'c_chalk':(hall,dict(loc=(1.35,2.1,1.8),to=(2.88,4.24,1.88),lens=42,**NP)),
 'c_desk':(hall,dict(loc=(1.25,-.95,1.62),to=(1.95,.1,1.1),lens=34,**NP)),
 'c_orrery':(hall,dict(loc=(-.9,-1.75,1.75),to=(0,0,1.3),lens=30,**NP)),
 'c_comparator':(library,dict(loc=(.12,-.72,1.42),to=(.12,.25,.98),lens=38,**NP)),
 'c_typewriter':(library,dict(loc=(-1.72,-1.35,1.32),to=(-2.55,-1.35,.92),lens=42,**NP)),
 'c_cabinet':(library,dict(loc=(2.15,1.0,1.0),to=(3.6,1.0,.93),lens=27,**NP)),
 'c_radio':(lounge,dict(loc=(2.35,.3,1.12),to=(3.45,.3,1.02),lens=40,**NP)),
 'c_camera':(lounge,dict(loc=(-1.95,-1.45,1.5),to=(-1.52,-.72,1.27),lens=42,**NP)),
 'c_trunk':(lounge,dict(loc=(1.9,-1.75,1.25),to=(3.0,-1.2,.42),lens=36,**NP)),
 'c_drive':(dome,dict(loc=(.95,-1.55,1.24),to=(.33,-.42,1.15),lens=40,**NP)),
 'c_dials':(dome,dict(loc=(-2.15,-2.2,1.42),to=(-2.15,-1.4,1.17),lens=40,**NP)),
 'c_hatch':(dome,dict(loc=(2.1,-.5,1.15),to=(.7,0,.78),lens=36,**NP)),
 'c_hatch_open':(hatch_open,dict(loc=(2.1,-.5,1.15),to=(.7,0,.78),lens=36)),
 'gather':(gather,dict(loc=(0,-4.75,1.62),to=(0,.4,1.36),lens=24)),
 'hood':(hood,dict(loc=(-.9,-1.75,1.45),to=(1.15,.0,1.3),lens=32)),
 'c_laptop':(dome,dict(loc=(1.9,.55,1.35),to=(2.68,1.05,.92),lens=40,**NP)),
 'c_bench':(workshop,dict(loc=(.45,1.45,1.55),to=(.6,2.6,1.02),lens=34,**NP)),
 'c_photo':(workshop,dict(loc=(2.35,1.7,1.6),to=(3.4,1.75,1.53),lens=52,**NP)),
 'c_trays':(darkroom,dict(loc=(-.28,.0,1.62),to=(-.28,1.08,1.05),lens=22,**NP)),
 'c_shelf':(chamber,dict(loc=(.02,.75,1.42),to=(.02,1.9,1.2),lens=32,**NP)),
 'c_shelf0':(chamber,dict(loc=(.02,.75,1.42),to=(.02,1.9,1.2),lens=32,st=dict(people=0,stone=0))),
 'chamber0':(chamber,dict(loc=(.05,-2.05,1.55),to=(.0,1.3,1.35),lens=18,st=dict(people=0,stone=0))),
 'c_scale':(chamber,dict(loc=(.75,-1.15,1.5),to=(1.1,1.2,.78),lens=27,st=dict(people=0,stone=0))),
}
