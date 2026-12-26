import sys,time,json,os,math; sys.path.insert(0,'.'); t0=time.time()
import kit,rooms,bpy,numpy as np; from mathutils import Vector
def scene(name,W,H,S,threads=0):
    T=rooms.TALK[name]; kit.reset(); f=getattr(rooms,T['room']); f(dict(people=0)); room=[o for o in bpy.context.scene.objects]; from cast import TPOSE; c=rooms.person(name,T['at'],T['rz'],TPOSE[name]); bpy.context.view_layer.update()
    ey=c.empty.matrix_world@Vector(c.posed[14598:14700].mean(0).tolist()); E=Vector((T['at'][0],T['at'][1],ey.z)); p=E+T['f']*T['dist']+Vector((0,0,.02)); tgt=E+Vector((0,0,T['dz'])); cam=kit.camera(p,tgt,T['lens'],T['dist'],1.6)
    side=T['f'].cross(Vector((0,0,1))); k=kit.area(E+T['f']*1.1+side*-.9+Vector((0,0,.75)),E,.6,17,(1,.82,.62)); kit.area(E+T['f']*1.2+side*1.1+Vector((0,0,.1)),E,1.0,5,(.75,.85,1)); kit.area(E-T['f']*.9+side*.7+Vector((0,0,.8)),E,.4,12,(.8,.88,1))
    sc=kit.setup(W,H,S); 
    if threads: sc.render.threads_mode='FIXED'; sc.render.threads=threads
    mine=set(c.objs); return sc,c,cam,[o for o in sc.objects if o not in mine and o.type in('MESH','CURVE','CURVES')],mine
def mode(sc,room,mine,m):
    for o in mine: o.hide_render=(m=='bg')
    for o in room: o.visible_camera=(m=='bg')
    sc.render.film_transparent=(m!='bg'); sc.camera.data.dof.use_dof=(m=='bg'); sc.render.image_settings.color_mode='RGB' if m=='bg' else 'RGBA'
def shot(sc,path): sc.render.filepath=os.path.abspath(path); bpy.ops.render.render(write_still=True)
if __name__=='__main__':
    n=sys.argv[1]; W,H,S=map(int,sys.argv[2:5]); sc,c,cam,room,mine=scene(n,W,H,S,2)
    mode(sc,room,mine,'bg'); shot(sc,f'pv/t_{n}_bg.png'); mode(sc,room,mine,'ch'); shot(sc,f'pv/t_{n}_ch.png'); from PIL import Image
    a=Image.open(f'pv/t_{n}_bg.png').convert('RGB'); b=Image.open(f'pv/t_{n}_ch.png'); a.paste(b,(0,0),b); a.save(f'pv/t_{n}.png'); print(n,round(time.time()-t0,1))
