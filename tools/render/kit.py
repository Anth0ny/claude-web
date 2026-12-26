import bpy, math, random, numpy as np, os
from mathutils import Vector, Matrix
from mhlib import N, lin, metal, tube
HERE=os.path.dirname(os.path.abspath(__file__)); R=random.Random(7)
def link(o,m=None):
    bpy.context.scene.collection.objects.link(o)
    if m is not None and hasattr(o.data,'materials'): o.data.materials.append(m)
    return o
TAGS={}
def tag(name,*o):
    for x in o: TAGS.setdefault(name,[]).append(x)
    return o[0]
def mesh(name,V,F,m=None,smooth=False,bev=0,seg=2):
    me=bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in V],[],F); me.update()
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    o=link(bpy.data.objects.new(name,me),m)
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=seg; b.limit_method='ANGLE'; b.harden_normals=False
    return o
def box(x,y,z,w,d,h,m=None,rz=0,bev=.004,name='box',base=True,rx=0,ry=0):
    """centre x,y ; z is the bottom when base"""
    z0,z1=(0,h) if base else(-h/2,h/2); V=[(sx*w/2,sy*d/2,zz) for zz in(z0,z1) for sx,sy in((-1,-1),(1,-1),(1,1),(-1,1))]
    o=mesh(name,V,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],m,bev=min(bev,min(w,d,h)*.3)); o.location=(x,y,z); o.rotation_euler=(rx,ry,rz); return o
def lathe(x,y,z,prof,m=None,seg=48,name='lathe',rot=(0,0,0),smooth=True,cap=True,ang=2*math.pi):
    V=[];F=[];n=len(prof); full=abs(ang-2*math.pi)<1e-6; S=seg if full else seg+1
    for i in range(S):
        a=ang*i/seg
        for r,h in prof: V.append((r*math.cos(a),r*math.sin(a),h))
    for i in range(seg):
        j=(i+1)%S
        for k in range(n-1): F.append((i*n+k,j*n+k,j*n+k+1,i*n+k+1))
    if cap and full:
        if prof[0][0]>1e-5: F.append(tuple(i*n for i in reversed(range(S))))
        if prof[-1][0]>1e-5: F.append(tuple(i*n+n-1 for i in range(S)))
    o=mesh(name,V,F,m,smooth); o.location=(x,y,z); o.rotation_euler=rot
    if smooth: 
        e=o.modifiers.new('e','EDGE_SPLIT'); e.split_angle=math.radians(35)
    return o
def cyl(x,y,z,r,h,m=None,seg=40,bev=.003,rot=(0,0,0),name='cyl'): 
    b=min(bev,r*.3,h*.3); return lathe(x,y,z,[(r-b,0),(r,b),(r,h-b),(r-b,h)],m,seg,name,rot)
def rod(a,b,r,m,seg=16):
    a,b=Vector(a),Vector(b); d=b-a; o=cyl(0,0,0,r,d.length,m,seg,bev=0); o.location=a; o.rotation_euler=d.to_track_quat('Z','Y').to_euler(); return o
def sph(x,y,z,r,m,seg=32,sc=(1,1,1)):
    o=lathe(x,y,z,[(max(1e-6,r*math.sin(math.pi*i/seg*1.0)),-r*math.cos(math.pi*i/seg)) for i in range(seg+1)],m,seg,cap=False); o.scale=sc; return o
def torus(x,y,z,R0,r,m,rot=(0,0,0),seg=64,rs=14):
    o=lathe(x,y,z,[(R0+r*math.cos(2*math.pi*i/rs),r*math.sin(2*math.pi*i/rs)) for i in range(rs+1)],m,seg,cap=False,rot=rot); return o
def plane(x,y,z,w,h,m,rot=(0,0,0),name='plane'):
    """faces -Y when rot=0 ; UV mapped"""
    o=mesh(name,[(-w/2,0,-h/2),(w/2,0,-h/2),(w/2,0,h/2),(-w/2,0,h/2)],[(0,1,2,3)],m); u=o.data.uv_layers.new(name='uv')
    for i,c in enumerate(((0,0),(1,0),(1,1),(0,1))): u.data[i].uv=c
    o.location=(x,y,z); o.rotation_euler=rot; return o
def gear(x,y,z,r,teeth,th,m,rot=(0,0,0),hole=.18,spokes=5,a0=0):
    V=[];F=[]; pr=[]; t=2*math.pi/teeth; dp=2*math.pi*r/teeth*.36
    for i in range(teeth):
        for f,rr in((-.30,r-dp),(-.16,r+dp),(.16,r+dp),(.30,r-dp)): pr.append((rr,a0+(i+f)*t))
    n=len(pr); ri=r*.72; inn=[(ri,a) for _,a in pr]; hb=max(.12,hole)*r*1.6; hh=[(hb,a) for _,a in pr]; ho=[(hole*r*.7,a) for _,a in pr]
    P=lambda p,z:(p[0]*math.cos(p[1]),p[0]*math.sin(p[1]),z)
    def ring(A,B,z0,z1):
        b=len(V); V.extend([P(p,z0) for p in A]+[P(p,z0) for p in B]+[P(p,z1) for p in A]+[P(p,z1) for p in B])
        for i in range(n):
            j=(i+1)%n; F.extend([(b+2*n+i,b+2*n+j,b+3*n+j,b+3*n+i)[::-1],(b+i,b+j,b+n+j,b+n+i),(b+i,b+2*n+i,b+2*n+j,b+j)[::-1],(b+n+i,b+n+j,b+3*n+j,b+3*n+i)[::-1]])
    ring(pr,inn,-th/2,th/2); ring(hh,ho,-th*.75,th*.75); o=mesh('gear',V,F,m,bev=min(.0015,th*.12),seg=1); o.location=(x,y,z); o.rotation_euler=rot; out=[o]
    for k in range(spokes):
        a=a0+2*math.pi*k/spokes; L=ri-hb; s=box(0,0,0,L*1.12,r*.13,th*.7,m,base=False,bev=th*.1); s.parent=o; s.location=((hb+L/2)*math.cos(a),(hb+L/2)*math.sin(a),0); s.rotation_euler=(0,0,a); out.append(s)
    return out
# ---------- materials ----------
C={}
def cached(f):
    def g(*a,**k):
        key=(f.__name__,a,tuple(sorted(k.items())))
        if key not in C: C[key]=f(*a,**k)
        return C[key]
    return g
def reset(): 
    C.clear(); TAGS.clear(); bpy.ops.wm.read_factory_settings(use_empty=True); R.seed(7)
def _bump(k,h,st=.3,dist=.004):
    b=k.n('ShaderNodeBump'); b.inputs['Strength'].default_value=st; b.inputs['Distance'].default_value=dist; k.l(h,b.inputs['Height']); k.l(b.outputs[0],k.b.inputs['Normal'])
def _ramp(k,f,stops):
    r=k.n('ShaderNodeValToRGB'); e=r.color_ramp.elements
    while len(e)<len(stops): e.new(.5)
    for q,(p,c) in zip(e,stops): q.position=p; q.color=lin(c) if isinstance(c,str) else (c,c,c,1)
    k.l(f,r.inputs[0]); return r.outputs[0]
def _co(k,scale=(1,1,1),rot=(0,0,0),kind='Object'):
    t=k.n('ShaderNodeTexCoord'); m=k.n('ShaderNodeMapping'); m.inputs['Scale'].default_value=scale; m.inputs['Rotation'].default_value=rot; k.l(t.outputs[kind],m.inputs[0]); return m.outputs[0]
@cached
def wood(dark='#2a150b',light='#6b3a1c',axis='z',rough=.38,s=1,coat=.25):
    k=N('wood'); sc={'x':(1.2*s,14*s,14*s),'y':(14*s,1.2*s,14*s),'z':(14*s,14*s,1.2*s)}[axis]; v=_co(k,sc); n=k.n('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=1.6; n.inputs['Detail'].default_value=8; n.inputs['Distortion'].default_value=1.2; k.l(v,n.inputs['Vector'])
    c=_ramp(k,n.outputs[0],[(.32,dark),(.52,light),(.7,dark)]); k.l(c,k.b.inputs['Base Color']); r=_ramp(k,n.outputs[0],[(.3,rough+.12),(.7,rough-.06)]); k.l(r,k.b.inputs['Roughness']); _bump(k,n.outputs[0],.12,.002); k.b.inputs['Coat Weight'].default_value=coat; k.b.inputs['Coat Roughness'].default_value=.25; return k.m
@cached
def paint(col='#20303a',rough=.6,bump=.08,scale=40):
    k=N('paint'); n=k.n('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=scale; n.inputs['Detail'].default_value=5; k.l(_co(k),n.inputs['Vector']); c=lin(col); k.l(_ramp(k,n.outputs[0],[(.3,'#%02x%02x%02x'%tuple(int(int(col[i:i+2],16)*.86) for i in(1,3,5))),(.7,col)]),k.b.inputs['Base Color']); k.b.inputs['Roughness'].default_value=rough; _bump(k,n.outputs[0],bump,.003); return k.m
@cached
def brass(col='#b5853a',rough=.24,wear=1):
    k=N('brass'); n=k.n('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=9; n.inputs['Detail'].default_value=6; k.l(_co(k),n.inputs['Vector']); d='#%02x%02x%02x'%tuple(int(int(col[i:i+2],16)*(.62 if wear else .95)) for i in(1,3,5))
    k.l(_ramp(k,n.outputs[0],[(.35,d),(.6,col)]),k.b.inputs['Base Color']); k.b.inputs['Metallic'].default_value=1; k.l(_ramp(k,n.outputs[0],[(.3,min(1,rough+.22)),(.65,rough)]),k.b.inputs['Roughness']); return k.m
def iron(col='#23262a',r=.45): return brass(col,r)
@cached
def glow(col='#ffb45a',e=8.):
    k=N('glow'); k.b.inputs['Emission Color'].default_value=lin(col); k.b.inputs['Emission Strength'].default_value=e; k.b.inputs['Base Color'].default_value=lin(col); return k.m
@cached
def glass(col='#ffffff',rough=.02,thin=True):
    k=N('glass'); k.t.nodes.remove(k.b); t=k.n('ShaderNodeBsdfTransparent'); t.inputs[0].default_value=lin(col); g=k.n('ShaderNodeBsdfGlossy'); g.inputs['Roughness'].default_value=rough; f=k.n('ShaderNodeFresnel'); f.inputs[0].default_value=1.45; m=k.n('ShaderNodeMixShader'); k.l(f.outputs[0],m.inputs[0]); k.l(t.outputs[0],m.inputs[1]); k.l(g.outputs[0],m.inputs[2]); k.l(m.outputs[0],k.o.inputs[0]); return k.m
@cached
def fabric(col='#5a1f28',rough=.9,sheen=.4,scale=260):
    k=N('fabric'); w=k.n('ShaderNodeTexNoise'); w.inputs['Scale'].default_value=scale; k.l(_co(k),w.inputs['Vector']); k.l(_ramp(k,w.outputs[0],[(.3,'#%02x%02x%02x'%tuple(int(int(col[i:i+2],16)*.7) for i in(1,3,5))),(.7,col)]),k.b.inputs['Base Color']); k.b.inputs['Roughness'].default_value=rough; k.b.inputs['Sheen Weight'].default_value=sheen; _bump(k,w.outputs[0],.35,.002); return k.m
@cached
def brick(a='#5b4a40',b='#3b2f29',m='#1d1815',scale=4.2,rough=.9,cyl=0):
    k=N('brick'); t=k.n('ShaderNodeTexBrick'); t.inputs['Color1'].default_value=lin(a); t.inputs['Color2'].default_value=lin(b); t.inputs['Mortar'].default_value=lin(m); t.inputs['Scale'].default_value=scale; t.inputs['Mortar Size'].default_value=.018; t.inputs['Bias'].default_value=-.2
    k.l(k.n('ShaderNodeTexCoord').outputs['UV'],t.inputs['Vector']); n=k.n('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=14; n.inputs['Detail'].default_value=8; k.l(_co(k),n.inputs['Vector']); x=k.n('ShaderNodeMix',data_type='RGBA',blend_type='MULTIPLY'); x.inputs[0].default_value=.75; k.l(t.outputs[0],x.inputs[6]); k.l(_ramp(k,n.outputs[0],[(.25,.35),(.7,1.)]),x.inputs[7]); k.l(x.outputs[2],k.b.inputs['Base Color']); k.b.inputs['Roughness'].default_value=rough
    ma=k.n('ShaderNodeMath',operation='SUBTRACT'); k.l(n.outputs[0],ma.inputs[0]); k.l(t.outputs[1],ma.inputs[1]); _bump(k,ma.outputs[0],.8,.012); return k.m
def image(path,cs='sRGB'):
    i=bpy.data.images.load(path if os.path.isabs(path) else HERE+'/tex/'+path,check_existing=True); i.colorspace_settings.name=cs; return i
@cached
def pic(path,rough=.7,scale=(1,1),emit=0,kind='UV',spec=.4,bump=0,tint=None,coat=0):
    k=N('pic'); t=k.n('ShaderNodeTexImage',image=image(path)); k.l(_co(k,(scale[0],scale[1],1),kind=kind),t.inputs[0]); c=t.outputs[0]
    if tint: x=k.n('ShaderNodeMix',data_type='RGBA',blend_type='MULTIPLY'); x.inputs[0].default_value=1; x.inputs[7].default_value=lin(tint); k.l(c,x.inputs[6]); c=x.outputs[2]
    k.l(c,k.b.inputs['Base Color']); k.b.inputs['Roughness'].default_value=rough; k.b.inputs['Specular IOR Level'].default_value=spec; k.b.inputs['Coat Weight'].default_value=coat
    if emit: k.l(c,k.b.inputs['Emission Color']); k.b.inputs['Emission Strength'].default_value=emit
    if bump: _bump(k,t.outputs[0],bump,.003)
    return k.m
# ---------- lights and camera ----------
def area(loc,to,size,e,col=(1,1,1),sy=None,vis=False):
    l=bpy.data.lights.new('a','AREA'); l.size=size; l.energy=e; l.color=col
    if sy: l.shape='RECTANGLE'; l.size_y=sy
    o=link(bpy.data.objects.new('a',l)); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); o.visible_camera=vis; return o
def point(loc,e,col=(1,.72,.42),r=.05):
    l=bpy.data.lights.new('p','POINT'); l.energy=e; l.color=col; l.shadow_soft_size=r; o=link(bpy.data.objects.new('p',l)); o.location=loc; o.visible_camera=False; return o
def spot(loc,to,e,col=(1,.8,.55),ang=50,r=.05,blend=.6):
    l=bpy.data.lights.new('s','SPOT'); l.energy=e; l.color=col; l.spot_size=math.radians(ang); l.spot_blend=blend; l.shadow_soft_size=r; o=link(bpy.data.objects.new('s',l)); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
def world(col='#0a1020',e=1.):
    w=bpy.data.worlds.new('w'); bpy.context.scene.world=w; w.use_nodes=True; b=w.node_tree.nodes['Background']; b.inputs[0].default_value=lin(col); b.inputs[1].default_value=e; return w
def camera(loc,to,lens=26,dof=None,f=2.8,shift=(0,0)):
    c=bpy.data.cameras.new('c'); c.lens=lens; c.sensor_width=36; c.shift_x,c.shift_y=shift; o=link(bpy.data.objects.new('c',c)); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); c.clip_start=.02
    if dof: c.dof.use_dof=True; c.dof.focus_distance=dof; c.dof.aperture_fstop=f
    bpy.context.scene.camera=o; bpy.context.view_layer.update(); return o
def setup(w=1920,h=1080,s=64,exposure=0,look='AgX - Medium High Contrast'):
    sc=bpy.context.scene; sc.render.engine='CYCLES'; c=sc.cycles; c.samples=s; c.use_adaptive_sampling=True; c.adaptive_threshold=.035; c.use_denoising=True; c.max_bounces=7; c.diffuse_bounces=4; c.glossy_bounces=4; c.transmission_bounces=6; c.transparent_max_bounces=20; c.caustics_reflective=False; c.caustics_refractive=False; c.sample_clamp_indirect=4; c.use_light_tree=True
    sc.render.resolution_x,sc.render.resolution_y=w,h; sc.render.resolution_percentage=100; sc.view_settings.view_transform='AgX'; sc.view_settings.look=look; sc.view_settings.exposure=exposure; sc.render.use_persistent_data=True; return sc
# ---------- furniture ----------
SPINES=['#5a1f1c','#1f3a34','#23304f','#6b4a22','#3a2440','#4a4436','#7a2f22','#20433f','#2f2a26','#6a5a3a','#8a6a3a','#402018']
def books(x,y,z,w,depth=.2,h=.27,rz=0,m=None):
    """a row of books standing on a shelf, spines toward -Y before rotation"""
    e=bpy.data.objects.new('books',None); link(e); e.location=(x,y,z); e.rotation_euler=(0,0,rz); u=-w/2
    while u<w/2-.02:
        if R.random()<.05: u+=R.uniform(.03,.1); continue
        t=R.uniform(.018,.05); hh=h*R.uniform(.72,1); d=depth*R.uniform(.8,1); col=R.choice(SPINES); b=box(u+t/2,d/2-depth/2,0,t*.96,d,hh,paint(col,.62,.12,60),bev=.004); b.parent=e
        if R.random()<.6:
            for q in(.12,.86): g=box(u+t/2,d/2-depth/2,hh*q,t*.98,d*1.004,.004,brass('#a8803a',.4,0),bev=0); g.parent=e
        if R.random()<.08: b.rotation_euler=(0,-.12,0)
        u+=t
    return e
def shelf(x,y,w,h,depth=.32,rz=0,n=6,m=None,fill=True,skip=()):
    m=m or wood(); c,s=math.cos(rz),math.sin(rz); P=lambda a,b:(x+a*c-b*s,y+a*s+b*c); o=[]
    for a in(-w/2,w/2): o.append(box(*P(a,0),0,.05,depth,h,m,rz))
    o.append(box(*P(0,depth/2-.01),0,w,.02,h,m,rz)); o.append(box(*P(0,-.02),h,w+.14,depth+.08,.08,m,rz,bev=.02)); o.append(box(*P(0,-.01),0,w+.06,depth+.04,.14,m,rz,bev=.01))
    st=(h-.16)/n
    for i in range(n):
        z=.14+i*st; o.append(box(*P(0,0),z,w,depth-.02,.028,m,rz))
        if fill and i not in skip: books(*P(0,.02),z+.028,w-.08,depth*.72,st*.82,rz)
    return o
def door(x,y,rz,w=1.05,h=2.3,m=None,frame=None,arch=False,sign=None):
    m=m or wood('#2a130a','#5a2e18'); frame=frame or wood('#1c0e07','#40210f'); c,s=math.cos(rz),math.sin(rz); P=lambda a,b:(x+a*c-b*s,y+a*s+b*c); o=[box(*P(0,0),0,w,.05,h,m,rz)]
    for zz,hh in((.2,.8),(1.15,.95)):
        for a in(-w*.23,w*.23): o.append(box(*P(a,-.03),zz,w*.34,.03,hh,m,rz,bev=.012)); o.append(box(*P(a,-.045),zz+.06,w*.24,.02,hh-.12,m,rz,bev=.01))
    for a in(-w/2-.06,w/2+.06): o.append(box(*P(a,-.03),0,.12,.14,h+.02,frame,rz,bev=.015))
    o.append(box(*P(0,-.03),h,w+.36,.16,.16,frame,rz,bev=.02)); q=P(w*.4,-.07); o.append(sph(*q,1.02,.032,brass())); o.append(cyl(*P(w*.4,-.03),1.02,.012,.05,brass(),rot=(math.pi/2,0,rz)))
    return o
def sconce(x,y,z,rz,e=34,col=(1,.66,.34)):
    c,s=math.cos(rz),math.sin(rz); P=lambda a,b:(x+a*c-b*s,y+a*s+b*c); b=brass(); cyl(*P(0,-.005),z,.055,.02,b,rot=(math.pi/2,0,rz)); tube([(*P(0,-.02),z),(*P(0,-.1),z-.05),(*P(0,-.14),z),(*P(0,-.14),z+.06)],.008,b); lathe(*P(0,-.14),z+.06,[(.02,0),(.045,.012),(.05,.03)],b,24); lathe(*P(0,-.14),z+.09,[(.03,0),(.05,.05),(.045,.11),(.03,.15)],glow('#ffc070',5.),24,cap=False); point((*P(0,-.2),z+.17),e,col,.06)
def window(x,y,z,rz,w=1.1,h=1.9,sky='sky.png',m=None,panes=(3,4),curtain=None,e=1.,off=(0,0)):
    m=m or wood('#1c0e07','#40210f'); c,s=math.cos(rz),math.sin(rz); P=lambda a,b:(x+a*c-b*s,y+a*s+b*c); plane(*P(0,.025),z+h/2,w,h,pic(sky,emit=e),(0,0,rz)); plane(*P(0,.0),z+h/2,w,h,glass(),(0,0,rz))
    for a in(-w/2,w/2): box(*P(a,-.02),z-.04,.09,.12,h+.08,m,rz,bev=.01)
    for zz in(z-.08,z+h): box(*P(0,-.03),zz,w+.2,.16,.09,m,rz,bev=.015)
    for i in range(1,panes[0]): box(*P(-w/2+w*i/panes[0],-.005),z,.025,.03,h,m,rz)
    for i in range(1,panes[1]): box(*P(0,-.005),z+h*i/panes[1],w,.03,.025,m,rz)
    if curtain:
        for sg in(-1,1):
            V=[];F=[];n=40; cw=w*.34
            for i in range(n+1):
                u=i/n; a=sg*(w/2+.16-cw*u); d=-.1-.045*math.sin(u*28); V+= [(*P(a,d),z-.35),(*P(a*(1-.0),d*1.1),z+h*.5),(*P(a,d),z+h+.18)]
            for i in range(n):
                for k in(0,1): F.append((i*3+k,i*3+3+k,i*3+4+k,i*3+1+k))
            q=mesh('curtain',V,F,curtain,True); q.modifiers.new('s','SOLIDIFY').thickness=.006
        rod((*P(-w/2-.35,-.12),z+h+.16),(*P(w/2+.35,-.12),z+h+.16),.016,brass())
        for sg in(-1,1): sph(*P(sg*(w/2+.36),-.12),z+h+.16,.032,brass())
def disc(x,y,z,r,m,rot=(0,0,0),n=48):
    V=[(r*math.cos(2*math.pi*i/n),0,r*math.sin(2*math.pi*i/n)) for i in range(n)]; o=mesh('disc',V,[tuple(range(n))],m); u=o.data.uv_layers.new(name='uv')
    for i in range(n): u.data[i].uv=(.5+.5*math.cos(2*math.pi*i/n),.5+.5*math.sin(2*math.pi*i/n))
    o.location=(x,y,z); o.rotation_euler=rot; return o
def frame_pic(x,y,z,w,h,tex,rz=0,fr='#8a6428',b=.07,tilt=0):
    c,s=math.cos(rz),math.sin(rz); P=lambda a,q:(x+a*c-q*s,y+a*s+q*c); m=brass(fr,.38); o=[plane(*P(0,-.02),z,w,h,pic(tex,rough=1.0,coat=0,spec=.02),(0,0,rz))]
    for a in(-w/2-b/2,w/2+b/2): o.append(box(*P(a,-.02),z-h/2-b,b,.05,h+2*b,m,rz,bev=.016))
    for q in(z-h/2-b,z+h/2): o.append(box(*P(0,-.02),q,w+.01,.05,b,m,rz,bev=.016))
    return o
def desk(x,y,w=1.8,d=.85,h=.76,rz=0,m=None,top=None):
    m=m or wood('#2a130a','#5e3018','x'); c,s=math.cos(rz),math.sin(rz); P=lambda a,b:(x+a*c-b*s,y+a*s+b*c); o=[box(*P(0,0),h-.05,w,d,.05,top or m,rz,bev=.012)]
    for sg in(-1,1):
        o.append(box(*P(sg*(w/2-.24),0),.06,.42,d-.1,h-.11,m,rz,bev=.006))
        for i in range(3): o.append(box(*P(sg*(w/2-.24),-d/2+.045),.1+i*.2,.36,.02,.175,m,rz,bev=.008)); o.append(sph(*P(sg*(w/2-.24),-d/2+.02),.19+i*.2,.014,brass()))
    o.append(box(*P(0,d/2-.1),.3,w-.5,.02,h-.35,m,rz)); return o
def lamp(x,y,z,col='#1f6b45',e=34):
    b=brass(); lathe(x,y,z,[(.085,0),(.085,.012),(.03,.03),(.012,.05),(.012,.32)],b); k=N('shade'); k.b.inputs['Base Color'].default_value=lin(col); k.b.inputs['Roughness'].default_value=.15; k.b.inputs['Coat Weight'].default_value=1; k.b.inputs['Emission Color'].default_value=lin(col); k.b.inputs['Emission Strength'].default_value=.6
    lathe(x,y,z+.3,[(.13,0),(.125,.03),(.09,.075),(.035,.1),(.012,.105)],k.m,cap=False).modifiers.new('s','SOLIDIFY').thickness=.004; sph(x,y,z+.325,.026,glow('#ffd9a0',12.)); point((x,y,z+.285),e,(1,.74,.44),.04)
def chair(x,y,rz=0,m=None,seat=None,h=.46):
    m=m or wood('#2a130a','#5e3018'); seat=seat or fabric('#5a1f28'); c,s=math.cos(rz),math.sin(rz); P=lambda a,b:(x+a*c-b*s,y+a*s+b*c)
    box(*P(0,0),h-.05,.46,.44,.05,m,rz,bev=.01); box(*P(0,-.01),h,.42,.4,.05,seat,rz,bev=.022)
    for a in(-.2,.2): rod((*P(a,-.19),0),(*P(a,-.19),h-.03),.02,m); rod((*P(a,.2),0),(*P(a,.27),1.02),.019,m)
    box(*P(0,.262),.84,.44,.03,.17,m,rz,bev=.012)
    for a in(-.09,0,.09): rod((*P(a,.205),h),(*P(a,.258),.86),.009,m)
def hotspots(cam,w=1920,h=1080):
    from bpy_extras.object_utils import world_to_camera_view as w2c
    sc=bpy.context.scene; dg=bpy.context.evaluated_depsgraph_get(); out={}
    for n,obs in TAGS.items():
        P=[]
        for o in obs:
            if o.type not in('MESH','CURVE','CURVES'): continue
            M=o.matrix_world
            for v in o.bound_box:
                q=w2c(sc,cam,M@Vector(v))
                if q.z>0: P.append((q.x*100,(1-q.y)*100))
        if P:
            x0,x1=min(p[0] for p in P),max(p[0] for p in P); y0,y1=min(p[1] for p in P),max(p[1] for p in P); x0,y0,x1,y1=max(0,x0),max(0,y0),min(100,x1),min(100,y1)
            if x1-x0>.3 and y1-y0>.3: out[n]=[round(x0,1),round(y0,1),round(x1-x0,1),round(y1-y0,1)]
    return out
