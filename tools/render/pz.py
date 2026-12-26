# puzzle pieces and inventory icons, rendered with transparent backgrounds
import sys,os,math; sys.path.insert(0,'.'); import bpy; from kit import *; import rooms; from mathutils import Vector
PI=math.pi; what=sys.argv[1]
def go(name,W,H,S=48,alpha=True,ortho=None,loc=(0,0,3),to=(0,0,0),lens=50):
    cam=camera(loc,to,lens)
    if ortho: cam.data.type='ORTHO'; cam.data.ortho_scale=ortho
    if loc[0]==to[0] and loc[1]==to[1]: cam.rotation_euler=(0,0,0)
    sc=setup(W,H,S); sc.render.film_transparent=alpha; sc.render.image_settings.color_mode='RGBA' if alpha else 'RGB'; sc.render.threads_mode='FIXED'; sc.render.threads=int(os.environ.get('T','2')); sc.render.filepath=os.path.abspath(f'out/{name}.png'); bpy.ops.render.render(write_still=True)
def lights(k=1): world('#1a1814',.55); area((-1.6,1.4,2.2),(0,0,0),1.0,60*k,(1,.86,.66)); area((1.8,-.6,1.8),(0,0,0),1.2,16*k,(.75,.85,1)); area((0,-2.2,1.4),(0,0,0),.8,14*k,(1,.9,.8))
if what=='orrery':
    from PIL import Image,ImageDraw,ImageFont; S=2048; im=Image.new('RGB',(S,S),(20,32,62)); d=ImageDraw.Draw(im); c=S/2; F=ImageFont.truetype('fonts/cinzel.ttf',58); g=(214,176,104)
    for r in(1010,868): d.ellipse([c-r,c-r,c+r,c+r],outline=g,width=8)
    for r in(200,330,460,590,740): d.ellipse([c-r,c-r,c+r,c+r],outline=(96,112,150),width=4)
    M='JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split()
    for k in range(12):
        a=k*PI/6; t=Image.new('L',(300,90),0); ImageDraw.Draw(t).text((150,45),M[k],font=F,fill=255,anchor='mm'); t=t.rotate(-math.degrees(a),expand=True,resample=Image.BICUBIC); x,y=c+940*math.sin(a),c-940*math.cos(a); im.paste(g,(int(x-t.width/2),int(y-t.height/2)),t); b=a+PI/12; d.line([c+868*math.sin(b),c-868*math.cos(b),c+1010*math.sin(b),c-1010*math.cos(b)],fill=g,width=5); d.line([c+150*math.sin(a),c-150*math.cos(a),c+868*math.sin(a),c-868*math.cos(a)],fill=(58,74,112),width=3)
    im.save('tex/orrery_dial.png'); reset(); lights(); disc(0,0,0,1,pic('orrery_dial.png',.45,coat=.4),(-PI/2,0,0),96); torus(0,0,0,1.02,.035,brass('#c4934a',.2),seg=128); torus(0,0,.0,.85,.008,brass(),seg=128); sph(0,0,.09,.085,glow('#ffb84a',3.2)); point((0,0,.3),6,(1,.75,.4),.05); go('pz_orrery',1000,1000,40,True,2.14)
    P=[(.16,.032,'#a89a8a'),(.29,.045,'#d89a50'),(.42,.05,'#2f6fa8'),(.55,.042,'#c04a2a'),(.71,.085,'#c8a472')]
    for i,(r,q,co) in enumerate(P):
        reset(); lights(1.2); b=brass('#d0a050',.2); o=rod((0,0,.05),(r,0,.05),.009,b); cyl(0,0,.03,.035-.003*i,.03,b); k=N('planet'); n=k.n('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=14; k.l(rooms._co(k,(1,1,5)),n.inputs['Vector']); dk='#%02x%02x%02x'%tuple(int(int(co[j:j+2],16)*.5) for j in(1,3,5)); k.l(rooms._ramp(k,n.outputs[0],[(.3,dk),(.65,co)]),k.b.inputs['Base Color']); k.b.inputs['Roughness'].default_value=.3; k.b.inputs['Coat Weight'].default_value=.6; sph(r,0,.09,q,k.m); go(f'pz_arm{i}',1000,1000,24,True,2.14)
if what=='gears':
    reset(); lights(); U=.055; box(0,0,-.12,3.2,2.0,.1,wood('#2a130a','#6a3a1e','x'),bev=.02); box(0,0,-.02,2.96,1.76,.03,brass('#7a6038',.42),bev=.01); [cyl(x,y,.0,.03,.03,brass(),20) for x in(-1.38,1.38) for y in(-.78,.78)]; go('pz_gearboard',1600,1000,40,False,3.2)
    for r in(6,8,10,12,14): reset(); lights(1.1); gear(0,0,.03,r*U*.5,r*2,.05,brass('#d0a050',.2) if r!=10 else brass('#a86a3a',.25),spokes=5 if r>7 else 4); cyl(0,0,.02,.022,.07,iron('#4a5058',.3),24); go(f'pz_gear{r}',512,512,32,True,2*(r*U*.5+.05))
if what=='icons':
    def ic(n,f,loc=(.0,-.62,.62),lens=62,to=(0,0,.03)): reset(); lights(.35); world('#403830',.7); f(); go('ic_'+n,320,320,40,True,loc=loc,to=to,lens=lens)
    ic('gear',lambda:gear(0,0,.02,.13,18,.03,brass('#d0a050',.2)))
    def glove(): f=paint('#f2efe8',.85,.3,90); o=mesh('scrap',[(x*.022+R.uniform(-.004,.004),y*.018+R.uniform(-.004,.004),.02+.02*math.sin(x*.9)*math.cos(y*.7)) for y in range(-5,6) for x in range(-5,6)],[(j*11+i,j*11+i+1,j*11+i+12,j*11+i+11) for j in range(10) for i in range(10) if (i-5)**2+(j-5)**2<22+R.uniform(-6,8)],f,True); o.modifiers.new('s','SOLIDIFY').thickness=.004
    ic('glove',glove)
    ic('plate',lambda:(box(0,0,0,.24,.3,.008,paint('#17161a',.06,.0)),plane(0,0,.009,.21,.27,pic('cometsky.png',.1),(-PI/2,0,0)),box(0,.152,0,.25,.012,.014,brass()),box(0,-.152,0,.25,.012,.014,brass())))
    def key(): b=brass('#d0a050',.18); rod((0,-.14,.02),(0,.06,.02),.011,b); s=rooms.star3(0,0,0,.075,b); s.rotation_euler=(-PI/2,0,0); s.location=(0,.11,.024); s.modifiers.new('s','SOLIDIFY').thickness=.012; torus(0,.11,.02,.085,.009,b); [box(.022,-.13+i*.03,.01,.04,.014,.016,b) for i in range(2)]
    ic('key',key)
    ic('letter',lambda:(box(0,0,0,.22,.29,.003,paint('#e6dabc',.85,.05,20),.15),box(.02,-.02,.006,.2,.13,.003,paint('#d8c9a2',.85,.05,20),.05),cyl(.03,-.03,.009,.022,.007,paint('#8a1f1c',.3,.05),24)))
    ic('typed',lambda:[box(0,0,0,.21,.29,.003,paint('#ece6d6',.85,.03,20),.1,bev=0)]+[box(-.01+R.uniform(-.004,.004),.1-i*.024,.0035,.14 if i%4 else .09,.006,.0006,paint('#2a2a30',.9),.1,bev=0) for i in range(8)])
    ic('diary',lambda:(box(0,0,0,.2,.27,.045,paint('#e8dcc0',.8,.1,60),.2),box(-.004,0,-.004,.215,.285,.006,paint('#23365a',.5),.2),box(-.004,0,.044,.215,.285,.006,paint('#23365a',.5),.2),box(-.02,.02,.051,.09,.09,.001,brass(),.2+PI/4,bev=0)))
    ic('speaker',lambda:(box(0,0,0,.2,.2,.07,paint('#1b1d21',.35),.3,bev=.015),torus(0,0,.072,.07,.008,iron('#6a7480',.3)),lathe(0,0,.05,[(.0,.0),(.065,.02)],paint('#2c2e34',.8),40,cap=False),rod((.08,.08,.05),(.13,.2,.3),.004,iron('#8a94a0',.2)),sph(-.07,-.085,.074,.008,glow('#ff2a1a',14.))),to=(0,0,.06))
    ic('photo',lambda:(box(0,0,0,.27,.2,.004,paint('#f0ebe0',.4,.01),.12,bev=0),(lambda p:p)(plane(0,0,.0055,.24,.17,pic('proof_small.png',.35),(-PI/2,0,.12)))))
    ic('phone',lambda:(box(0,0,0,.13,.27,.018,paint('#16171b',.2,0),.12,bev=.02),box(0,0,.018,.115,.245,.002,glow('#3a6ab0',1.2),.12,bev=.01)))
    ic('journal',lambda:(box(0,0,0,.2,.28,.04,paint('#efe6cf',.8,.05,60),-.12),box(0,0,-.005,.215,.295,.006,paint('#6a2a1e',.55),-.12),box(0,0,.039,.215,.295,.006,paint('#6a2a1e',.55),-.12),box(.07,0,.044,.014,.3,.004,paint('#1a1a1e',.6),-.12)))
if what=='stone':
    reset(); lights(.5); point((.0,-.4,.4),14,(1,.94,.7),.05); rooms.pallasite(0,0,0,.21); go('pz_stone',700,700,64,True,loc=(0,-1.2,.24),to=(0,0,.21),lens=74)
if what=='weights':
    for w in(2,3,5,7,11): reset(); lights(.6); r=.055+.006*w; lathe(0,0,0,[(r,0),(r,r*1.5),(r*.8,r*1.8),(r*.3,r*1.9),(r*.25,r*2.2),(r*.42,r*2.4),(r*.42,r*2.6),(0,r*2.75)],brass('#c4934a',.2)); go(f'pz_w{w}',256,256,24,True,loc=(0,-1.6,.42),to=(0,0,.15),lens=92)
