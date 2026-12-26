import sys,json,time; sys.path.insert(0,'.'); import talk,faces,bpy; t=time.time()
n=sys.argv[1]; sc,c,cam,room,mine=talk.scene(n,1920,1080,26,int(sys.argv[2]) if len(sys.argv)>2 else 3); r=sc.render
talk.mode(sc,room,mine,'bg'); talk.shot(sc,f'out/t_{n}_bg.png'); talk.mode(sc,room,mine,'ch'); sc.cycles.samples=40; talk.shot(sc,f'out/t_{n}_ch.png')
x0,x1,y0,y1=faces.region(sc,c,cam); px=[round(x0*1920),round((1-y1)*1080),round(x1*1920),round((1-y0)*1080)]; r.use_border=r.use_crop_to_border=True; r.border_min_x,r.border_max_x,r.border_min_y,r.border_max_y=px[0]/1920,px[2]/1920,1-px[3]/1080,1-px[1]/1080; sc.cycles.samples=24
from bpy_extras.object_utils import world_to_camera_view as w; from mathutils import Vector; q=w(sc,cam,c.empty.matrix_world@Vector(c.posed[14598:14700].mean(0).tolist())); json.dump(dict(box=px,eye=[q.x*1920,(1-q.y)*1080]),open(f'out/t_{n}.json','w'))
for m in 'nhws':
    for v in '01234b': c.set(faces.ex(n,m,'0' if v=='b' else v,v=='b')); talk.shot(sc,f'out/f_{n}_{m}{v}.png')
print(n,'done',round(time.time()-t))
