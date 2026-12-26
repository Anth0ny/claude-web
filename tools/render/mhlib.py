import bpy, numpy as np, math, os, functools
from mathutils import Matrix, Vector
from pack import load
A=os.path.join(os.path.dirname(os.path.abspath(__file__)),'A'); TX=A+'/textures/'
@functools.lru_cache(None)
def L(f): return load(A+'/'+f)
def target(name):
    m,a=L('targets.pack'); o,n,s=m['targets'][name]; sl=slice(o,o+n)
    def f(k):
        v=np.cumsum(a[k+'lo'][sl].astype(np.int64)|(a[k+'hi'][sl].astype(np.int64)<<8))%65536; return np.where(v>32767,v-65536,v)*s
    return np.cumsum(a['idx'][sl].astype(int)),np.stack([f('x'),f('y'),f('z')],1)
def tri(v):  # 0..1 -> min/avg/max
    return {'min':max(0,1-2*v),'average':1-abs(2*v-1),'max':max(0,2*v-1)}
def shape(spec):
    P=L('base.pack')[1]['positions'].reshape(-1,3).astype(np.float64).copy(); T=L('targets.pack')[0]['targets']
    g={'female':1-spec.get('gender',0),'male':spec.get('gender',0)}
    ag=spec.get('age',.5); age={'young':1-max(0,(ag-.5)*2),'old':max(0,(ag-.5)*2)}
    ra=spec.get('race',{'caucasian':1}); mu=tri(spec.get('muscle',.5)); we=tri(spec.get('weight',.5)); he=tri(spec.get('height',.5)); pr=spec.get('prop',.7)
    cup=tri(spec.get('cup',.5)); fi=tri(spec.get('firm',.6)); acc=[]
    for gn,gw in g.items():
        for an,aw in age.items():
            w=gw*aw
            if w<=0: continue
            for r,rw in ra.items(): acc.append((f'macrodetails/{r}-{gn}-{an}',w*rw))
            for mn,mw in mu.items():
                for wn,ww in we.items():
                    q=w*mw*ww
                    if q<=0: continue
                    b=f'{gn}-{an}-{mn}muscle-{wn}weight'
                    acc.append(('macrodetails/universal-'+b,q))
                    for hn in('min','max'): acc.append((f'macrodetails/height/{b}-{hn}height',q*he[hn]))
                    acc.append((f'macrodetails/proportions/{b}-idealproportions',q*max(0,2*pr-1)))
                    for cn,cw in cup.items():
                        for fn,fw in fi.items(): acc.append((f'breast/{b}-{cn}cup-{fn}firmness',q*cw*fw))
    for k,v in spec.get('t',{}).items():
        if k.startswith('*'):  acc+= [(k[1:].replace('?','l'),v),(k[1:].replace('?','r'),v)]
        else: acc.append((k,v))
    miss=set()
    for n,w in acc:
        if w==0: continue
        if n not in T:
            if not n.startswith(('breast','macro')): miss.add(n)
            continue
        i,d=target(n); P[i]+=d*w
    if miss: print('MISSING',miss)
    return P
def express(P,ex,race='caucasian'):
    P=P.copy(); T=L('targets.pack')[0]['targets']
    for k,v in ex.items():
        n=f'expression/units/{race}/{k}' if '/' not in k else k
        assert n in T,n; i,d=target(n); P[i]+=d*v
    return P
def bones(P):
    m,_=L('base.pack'); j=m['joints']; B={}
    for b in m['bones']: B[b['name']]=(b.get('parent'),P[j[b['head']]].mean(0))
    return m['bones'],B
def rot(ax,deg):
    ax=np.array(ax,float); ax/=np.linalg.norm(ax); a=math.radians(deg); K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]); return np.eye(3)+math.sin(a)*K+(1-math.cos(a))*K@K
def skinmats(P,pose):
    bl,B=bones(P); G={}
    def get(n):
        if n in G: return G[n]
        p,h=B[n]; M=np.eye(4)
        if n in pose:
            R=np.eye(3)
            for ax,d in pose[n]: R=rot(ax,d)@R
            M[:3,:3]=R; M[:3,3]=h-R@h
        G[n]=(get(p)@M) if p in B else M; return G[n]
    return np.stack([get(b['name']) for b in bl])
def weights(refs=None,rw=None):
    _,a=L('base.pack'); n=19158; W=np.zeros((n,len(L('base.pack')[0]['bones'])),np.float32)
    r=np.repeat(np.arange(n),np.diff(a['wOff'].astype(int))); np.add.at(W,(r,a['wBone']),a['wVal']); s=W.sum(1,keepdims=True); W/=np.where(s==0,1,s)
    if refs is None: return W
    return np.einsum('vk,vkb->vb',rw,W[refs])
def skin(V,W,M):
    H=np.c_[V,np.ones(len(V))]; X=np.einsum('vb,bij->vij',W,M); return np.einsum('vij,vj->vi',X,H)[:,:3]
def cv(V): return np.stack([V[:,0],-V[:,2],V[:,1]],1)*.1
def mkmesh(name,V,sizes,fv,uvs,fuv,mat,sub=0,mask=None):
    st=np.r_[0,np.cumsum(sizes)]
    faces=[fv[st[i]:st[i+1]].tolist() for i in range(len(sizes))]; keep=[i for i,f in enumerate(faces) if len(set(f))==len(f) and (mask is None or not all(mask[v] for v in f))]
    used=np.unique(np.concatenate([faces[i] for i in keep])); re=-np.ones(len(V),int); re[used]=np.arange(len(used))
    me=bpy.data.meshes.new(name); me.from_pydata(cv(V)[used].tolist(),[],[[int(re[v]) for v in faces[i]] for i in keep])
    ul=me.uv_layers.new(name='uv'); uv=uvs.reshape(-1,2); ul.data.foreach_set('uv',uv[np.concatenate([fuv[st[i]:st[i+1]] for i in keep])].astype(np.float32).ravel())
    me.materials.append(mat); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); me.update()
    ob=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(ob); ob['used']=used.tolist()
    if sub: s=ob.modifiers.new('s','SUBSURF'); s.levels=0; s.render_levels=sub
    return ob
def fit(P,meta,a):
    R=a['refs'].reshape(-1,3).astype(int); w=a['weights'].reshape(-1,3).astype(float); o=a['offsets'].reshape(-1,3).astype(float); s=np.ones(3)
    for k,sc in enumerate(meta['scale']):
        if sc: s[k]=abs(P[sc[0],k]-P[sc[1],k])/sc[2]
    return np.einsum('vk,vkc->vc',w,P[R])+o*s, R, w
def img(f,cs='sRGB'):
    i=bpy.data.images.load(TX+f,check_existing=True); i.colorspace_settings.name=cs; return i
class N:
    def __init__(s,name):
        s.m=bpy.data.materials.new(name); s.m.use_nodes=True; s.t=s.m.node_tree; s.b=s.t.nodes['Principled BSDF']; s.o=s.t.nodes['Material Output']
    def n(s,ty,**k):
        x=s.t.nodes.new(ty)
        for a,v in k.items():
            if a.startswith('_'): x.inputs[a[1:].replace('_',' ')].default_value=v
            else: setattr(x,a,v)
        return x
    def l(s,a,b): s.t.links.new(a,b)
def lin(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in(0,2,4)]; return [x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c]+[1]
def m_skin(tex,tint=None,sat=1,val=1,lips=None):
    k=N('skin'); t=k.n('ShaderNodeTexImage',image=img(tex)); h=k.n('ShaderNodeHueSaturation'); h.inputs['Saturation'].default_value=sat; h.inputs['Value'].default_value=val; k.l(t.outputs[0],h.inputs['Color']); c=h.outputs[0]
    if tint:
        x=k.n('ShaderNodeMix',data_type='RGBA',blend_type='MULTIPLY'); x.inputs[0].default_value=1; x.inputs[7].default_value=lin(tint); k.l(c,x.inputs[6]); c=x.outputs[2]
    k.l(c,k.b.inputs['Base Color']); b=k.b.inputs; b['Roughness'].default_value=.47; b['Subsurface Weight'].default_value=.18; b['Subsurface Radius'].default_value=(1,.35,.18); b['Subsurface Scale'].default_value=.008; b['Specular IOR Level'].default_value=.42
    no=k.n('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=900; no.inputs['Detail'].default_value=3; tc=k.n('ShaderNodeTexCoord'); k.l(tc.outputs['Object'],no.inputs['Vector']); bu=k.n('ShaderNodeBump'); bu.inputs['Strength'].default_value=.12; bu.inputs['Distance'].default_value=.0006; k.l(no.outputs[0],bu.inputs['Height']); k.l(bu.outputs[0],b['Normal'])
    return k.m
def m_tex(name,mt,color=None,solid=None,rough=None,alpha=False,sheen=0,normal=True,sat=1,val=1,mul=None,spec=.5):
    k=N(name); f=mt.get('solid') if solid else mt.get('dye') if color and mt.get('dye') else mt['diffuse']; color=solid or color; t=k.n('ShaderNodeTexImage',image=img(f)); c=t.outputs[0]
    if color:
        x=k.n('ShaderNodeMix',data_type='RGBA',blend_type='MULTIPLY'); x.inputs[0].default_value=1; x.inputs[7].default_value=lin(color) if isinstance(color,str) else color; k.l(c,x.inputs[6]); c=x.outputs[2]
    if sat!=1 or val!=1:
        h=k.n('ShaderNodeHueSaturation'); h.inputs['Saturation'].default_value=sat; h.inputs['Value'].default_value=val; k.l(c,h.inputs['Color']); c=h.outputs[0]
    k.l(c,k.b.inputs['Base Color']); k.b.inputs['Roughness'].default_value=rough if rough is not None else mt.get('roughness',.8); k.b.inputs['Specular IOR Level'].default_value=spec
    if alpha: k.l(t.outputs[1],k.b.inputs['Alpha'])
    if sheen: k.b.inputs['Sheen Weight'].default_value=sheen
    if normal and mt.get('normal'):
        ni=k.n('ShaderNodeTexImage',image=img(mt['normal'],'Non-Color')); nm=k.n('ShaderNodeNormalMap'); nm.inputs['Strength'].default_value=1; k.l(ni.outputs[0],nm.inputs['Color']); k.l(nm.outputs[0],k.b.inputs['Normal'])
    return k.m
import json
CAT=json.load(open(A+'/catalog.json')); 
def cat(kind,i): return next(x for x in CAT[kind] if x['id']==i)
class Char:
    """Build once, then set_expr() moves only the vertices."""
    def __init__(s,spec):
        s.spec=spec; s.P0=shape(spec); s.race=max(spec.get('race',{'caucasian':1}).items(),key=lambda x:x[1])[0]; s.parts=[]; W=weights(); s.W=W
        dele=np.zeros(19158,bool)
        px=[]
        for kind,i,kw in spec['wear']:
            c=cat(kind,i); meta,a=L(c['file']); px.append((kind,i,kw,c,meta,a))
            if kind in('outfits','shoes'): dele[a['deleteVerts'].astype(int)]=True
        _,ba=L('base.pack'); fv=ba['faceVerts'].astype(int); s.body=mkmesh('body',s.P0,np.full(len(fv)//4,4),fv,ba['uvs'],ba['faceUVs'].astype(int),m_skin(**spec['skin']),2,dele); s.parts.append((s.body,None,None,None))
        def addp(kind,meta,a,mat,sub):
            V,R,w=fit(s.P0,meta,a); fs=a['faceSizes'].astype(int); ob=mkmesh(kind,V,fs,a['faceVerts'].astype(int),a['uvs'],a['faceUVs'].astype(int),mat,sub); s.parts.append((ob,meta,a,weights(R,w))); return ob
        s.ob={}
        for kind,i,kw,c,meta,a in px:
            kw=dict(kw); sub=kw.pop('sub',1); mt=c['material']
            al=kind in('hair','eyebrows','eyelashes') or mt.get('alpha')=='mask'
            if kind=='hair': kw.setdefault('rough',.42); 
            s.ob[kind]=addp(kind+'_'+i,meta,a,m_tex(i,mt,alpha=al,**kw),sub)
            if kind=='outfits': q=s.ob[kind].modifiers.new('d','DISPLACE'); q.mid_level=0; q.strength=.0025
        # eyes, teeth, tongue
        meta,a=L(CAT['eyeMesh']); em=cat('eyes',spec['eyes'])['material']; k=N('eye'); t=k.n('ShaderNodeTexImage',image=img(em['diffuse'])); k.l(t.outputs[0],k.b.inputs['Base Color']); k.l(t.outputs[1],k.b.inputs['Alpha']); k.b.inputs['Roughness'].default_value=.12; k.b.inputs['Coat Weight'].default_value=1; k.b.inputs['Coat Roughness'].default_value=.02
        s.ob['eyes']=addp('eyes',meta,a,k.m,1)
        te=cat('teeth','teeth_base'); meta,a=L(te['file']); s.ob['teeth']=addp('teeth',meta,a,m_tex('teeth',dict(te['material']),alpha=True,rough=.25,val=1.35),1)
        to=CAT['tongue']; meta,a=L(to['file']); s.ob['tongue']=addp('tongue',meta,a,m_tex('tongue',to['material'],rough=.35),1)
        s.set({}, {})
    def set(s,ex,pose=None):
        pose={**s.spec.get('pose',{}),**(pose or {})}; P=express(s.P0,ex,s.race); M=skinmats(s.P0,pose); s.P=P; s.M=M
        for ob,meta,a,W in s.parts:
            V=skin(P,s.W,M) if meta is None else skin(fit(P,meta,a)[0],W,M)
            u=np.array(ob['used'],int); ob.data.vertices.foreach_set('co',cv(V)[u].astype(np.float32).ravel()); ob.data.update()
        s.posed=cv(skin(P,s.W,M))
# ---------- strand hair, attached to body triangles so it follows the face ----------
def m_hair(col,rough=.32,rnd=.25):
    k=N('strand'); k.t.nodes.remove(k.b); h=k.n('ShaderNodeBsdfHairPrincipled'); h.parametrization='COLOR'
    h.inputs['Color'].default_value=lin(col); h.inputs['Roughness'].default_value=rough; h.inputs['Radial Roughness'].default_value=.45; [h.inputs[q].__setattr__('default_value',v) for q,v in(('Random Color',rnd),('Random Roughness',.2)) if q in h.inputs]; k.l(h.outputs[0],k.o.inputs[0]); return k.m
class Strands:
    def __init__(s,c,mask,n,length,mat,curl=0,rad=.00006,lift=0,down=0,seed=1,pts=10,coils=3):
        r=np.random.default_rng(seed); s.c=c; f=L('base.pack')[1]['faceVerts'].astype(int).reshape(-1,4); f=f[:13378]; ok=mask[f].all(1); f=f[ok]; T=np.r_[f[:,[0,1,2]],f[:,[0,2,3]]]
        X=cv(c.P0)[T]; ar=np.linalg.norm(np.cross(X[:,1]-X[:,0],X[:,2]-X[:,0]),axis=1); t=r.choice(len(T),n,p=ar/ar.sum()); u=r.random((n,2)); fl=u.sum(1)>1; u[fl]=1-u[fl]
        s.T=T[t]; s.b=np.c_[1-u.sum(1),u]; s.len=length*(r.random(n)*.5+.75 if np.isscalar(length) else 1); s.ph=r.random(n)*6.28; s.rn=r.normal(size=(n,3)); s.curl,s.lift,s.down,s.pts,s.coils=curl,lift,down,pts,coils; s.n=n
        cu=bpy.data.hair_curves.new('strands'); cu.add_curves([pts]*n); s.ob=bpy.data.objects.new('strands',cu); bpy.context.scene.collection.objects.link(s.ob); cu.materials.append(mat); s.cu=cu
        ra=(rad*np.linspace(1,.35,pts))[None].repeat(n,0).ravel().astype(np.float32); at=cu.attributes.new('radius','FLOAT','POINT'); at.data.foreach_set('value',ra); s.update()
    def update(s):
        V=s.c.posed; X=V[s.T]; p=np.einsum('nk,nkc->nc',s.b,X); nr=np.cross(X[:,1]-X[:,0],X[:,2]-X[:,0]); nr/=np.linalg.norm(nr,axis=1,keepdims=True)
        d=nr+s.rn*.18+np.array([0,0,-1])*s.down+np.array([0,0,1])*s.lift; d/=np.linalg.norm(d,axis=1,keepdims=True); a=np.cross(d,[.3,.2,.9]); a/=np.linalg.norm(a,axis=1,keepdims=True); b=np.cross(d,a)
        t=np.linspace(0,1,s.pts)[None,:,None]; l=np.broadcast_to(s.len,(s.n,))[:,None,None]; w=s.ph[:,None,None]+t*6.28*s.coils
        q=p[:,None]+d[:,None]*t*l+(a[:,None]*np.cos(w)+b[:,None]*np.sin(w))*s.curl*np.minimum(1,t*4)+np.array([0,0,-1])*t**2*l*s.down*.5
        s.cu.attributes['position'].data.foreach_set('vector',q.astype(np.float32).ravel()); s.cu.update_tag()
def prim(kind,mat,loc,rot=(0,0,0),scale=(1,1,1),**k):
    getattr(bpy.ops.mesh,'primitive_%s_add'%kind)(location=loc,rotation=rot,**k); o=bpy.context.object; o.scale=scale; o.data.materials.append(mat); o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons)); return o
def metal(col,r=.25,m=1):
    k=N('metal'); k.b.inputs['Base Color'].default_value=lin(col); k.b.inputs['Metallic'].default_value=m; k.b.inputs['Roughness'].default_value=r; return k.m
def tube(pts,rad,mat,cyc=False):
    cu=bpy.data.curves.new('t','CURVE'); cu.dimensions='3D'; cu.bevel_depth=rad; cu.bevel_resolution=3; sp=cu.splines.new('POLY'); sp.points.add(len(pts)-1)
    for i,p in enumerate(pts): sp.points[i].co=(*p,1)
    sp.use_cyclic_u=cyc; o=bpy.data.objects.new('t',cu); cu.materials.append(mat); bpy.context.scene.collection.objects.link(o); return o
def eyes_of(c):
    u=next(p for p in c.parts if p[0].name.startswith('eyes'))[0]; v=np.zeros(len(u.data.vertices)*3); u.data.vertices.foreach_get('co',v); v=v.reshape(-1,3); l=v[v[:,0]>v[:,0].mean()]; r=v[v[:,0]<=v[:,0].mean()]; return l,r
def extras(c,name):
    """hair strands and accessories; returns objects added"""
    B=L('base.pack')[1]['positions'].reshape(-1,3); out=[]; c.strands=[]
    if name=='kayla':
        meta,a=L(cat('hair','afro01')['file']); H=cv(fit(c.P0,meta,a)[0]); from scipy.spatial import cKDTree
        d,_=cKDTree(H).query(cv(c.P0)[:13380]); m=np.zeros(19158,bool); m[:13380]=(d<.012)|((B[:13380,1]>7.35+1.0*np.maximum(0,B[:13380,2]-.55))&(d<.05)); hl=B[:,1]; m&=(hl>6.6)
        c.strands.append(Strands(c,m,34000,.05,m_hair('#120a07',.6,.15),curl=.0036,rad=.00013,lift=.1,pts=26,coils=4.5,seed=3))
    if name=='anthony':
        x,y,z=B[:,0],B[:,1],B[:,2]; mi,_=target('expression/units/caucasian/mouth-open'); m=np.zeros(19158,bool)
        bd=np.arange(19158)<13380; f=1.45-z
        m=bd&(z>.5)&(y<6.58+f*.5)&(y>6.13+f*.44)&~((abs(x)<.4)&(y>6.44)); m|=bd&(z>1.2)&(abs(x)<.42)&(y>6.735+.12*abs(x)*0)&(y<6.86-.3*np.maximum(0,abs(x)-.2)); m|=bd&(abs(x)>.55)&(abs(x)<.7)&(y>=6.8)&(y<7.2)&(z>.6)&(z<.82)
        c.strands.append(Strands(c,m,22000,.007,m_hair('#22160f',.4,.3),curl=.0004,rad=.00005,down=.7,pts=6,coils=.6,seed=5))
    if name=='emily':
        l,r=eyes_of(c); g=metal('#6b4a1e',.3); lens=N('lens'); lens.t.nodes.remove(lens.b); gl=lens.n('ShaderNodeBsdfGlossy'); gl.inputs[1].default_value=.02; tr=lens.n('ShaderNodeBsdfTransparent'); mx=lens.n('ShaderNodeMixShader'); mx.inputs[0].default_value=.045; lens.l(tr.outputs[0],mx.inputs[1]); lens.l(gl.outputs[0],mx.inputs[2]); lens.l(mx.outputs[0],lens.o.inputs[0]); P=[]
        for e in(l,r):
            q=e.mean(0); y=e[:,1].min()-.014; R=.0225; P.append((q,y)); an=np.linspace(0,6.283,40,endpoint=False); out.append(tube([(q[0]+R*math.cos(t),y+.003*abs(math.cos(t)),q[2]-.002+R*.94*math.sin(t)) for t in an],.0013,g,True)); out.append(prim('circle',lens.m,(q[0],y,q[2]-.002),(math.radians(90),0,0),(R,R*.94,1),vertices=40,radius=1,fill_type='NGON'))
            sg=1 if q[0]>r.mean(0)[0]+.001 else -1; out.append(tube([(q[0]+sg*R,y+.003,q[2]+.004),(q[0]+sg*(R+.012),y+.02,q[2]+.005),(q[0]+sg*(R+.017),y+.09,q[2]+.002)],.0011,g))
        a,b=P; x0,x1=sorted((a[0][0],b[0][0])); out.append(tube([(x0+.0222,a[1],a[0][2]+.004),((x0+x1)/2,a[1]-.004,a[0][2]+.009),(x1-.0222,a[1],a[0][2]+.004)],.0013,g))
    if name in('julie','mariah'):
        V=c.posed[:13380]; f=L('base.pack')[1]['faceVerts'].astype(int).reshape(-1,4); from mathutils.bvhtree import BVHTree
        t=BVHTree.FromPolygons(V.tolist(),f.tolist()); h=bones(c.P0)[1]['neck01'][1]; nz=(h[1])*.1; cy=-h[2]*.1; P=[]
        lo,hi,off=(.018,.012,.0045) if name=='julie' else (-.02,.03,.0015); n=46 if name=='julie' else 60
        for i in range(n):
            an=6.283*i/n; d=Vector((math.sin(an),-math.cos(an),0)); z=nz+hi*.5-(lo if True else 0)*(.5+.5*math.cos(an)); z-= (.045*(max(0,math.cos(an))**3) if name=='mariah' else .012*max(0,math.cos(an)))
            q=t.ray_cast(Vector((0,cy,z))+d*.3,-d); 
            if q[0] and abs(q[0].x)<.075: P.append(np.array(q[0])+np.array(d)*off)
        if name=='julie':
            k=N('pearl'); k.b.inputs['Base Color'].default_value=(.86,.8,.72,1); k.b.inputs['Roughness'].default_value=.18; k.b.inputs['Coat Weight'].default_value=1
            for p in P: out.append(prim('uv_sphere',k.m,p,segments=16,ring_count=10,radius=.0042))
        else:
            g=metal('#c9b27a',.25); out.append(tube([p for p in P],.0008,g,True)); p=min(P,key=lambda p:p[2]+0*p[1]); am=N('gem'); am.b.inputs['Base Color'].default_value=lin('#5a1fb0'); am.b.inputs['Roughness'].default_value=.05; am.b.inputs['Transmission Weight'].default_value=.6
            out.append(prim('uv_sphere',am.m,(p[0],p[1]-.004,p[2]-.012),scale=(.6,.4,1),segments=20,ring_count=12,radius=.012)); out.append(prim('torus',g,(p[0],p[1]-.003,p[2]-.012),(math.radians(90),0,0),(.62,1.03,1),major_radius=.012,minor_radius=.0012))
    c.add=out
    old=c.set
    def st(ex,pose=None):
        old(ex,pose)
        for q in c.strands: q.update()
    c.set=st; return c
BASE={'emily':{'mouth-corner-puller':.35,'eyebrows-left-inner-up':.35,'eyebrows-right-inner-up':.35},'julie':{'mouth-corner-puller':.4,'eyebrows-left-up':.35,'eyebrows-right-up':.35},'kayla':{'mouth-corner-puller':.45,'eyebrows-left-inner-up':.75,'eyebrows-right-inner-up':.75},'mariah':{'mouth-corner-puller':.35,'eyebrows-left-extern-up':.4,'eyebrows-right-extern-up':.4},'olivia':{'mouth-corner-puller':.25,'eyebrows-left-up':.45,'eyebrows-right-up':.45},'anthony':{'mouth-corner-puller':.35,'eyebrows-left-inner-up':.7,'eyebrows-right-inner-up':.7}}

def place(c,loc,rz=0):
    e=bpy.data.objects.new('char',None); bpy.context.scene.collection.objects.link(e); z=min((o.matrix_world@v.co).z for o,_,_,_ in c.parts for v in (o.data.vertices[i] for i in range(0,len(o.data.vertices),7)))
    obs=[p[0] for p in c.parts]+[q.ob for q in c.strands]+c.add
    for o in obs: o.parent=e
    e.location=(loc[0],loc[1],loc[2]-z); e.rotation_euler=(0,0,math.radians(rz)); c.objs=obs; c.empty=e; c.dz=-z; return c
