# Renders each character's conversation pictures. Safe to stop and restart, and to run twice at once: finished files are kept and each file is claimed by one worker.
import sys,json,time,os; sys.path.insert(0,'.'); import talk,faces,bpy; from PIL import Image
from bpy_extras.object_utils import world_to_camera_view as w; from mathutils import Vector
th=int(sys.argv[1]); os.makedirs('claim',exist_ok=True)
def ok(p):
    try: Image.open(p).load(); return True
    except Exception: return False
def claim(p):
    if os.path.exists(p) and ok(p): return False
    try: os.close(os.open('claim/'+os.path.basename(p),os.O_CREAT|os.O_EXCL)); return True
    except FileExistsError: return False
def shot(sc,p): talk.shot(sc,p[:-4]+'_part.png'); os.replace(p[:-4]+'_part.png',p)
for n in sys.argv[2:]:
    names=[f'out/t_{n}_bg.png',f'out/t_{n}_ch.png']+[f'out/f_{n}_{m}{v}.png' for m in 'nhws' for v in '01234b']
    if all(os.path.exists(p) for p in names): continue
    t=time.time(); sc,c,cam,room,mine=talk.scene(n,1920,1080,26,th); r=sc.render; x0,x1,y0,y1=faces.region(sc,c,cam)
    px=[round(x0*1920),round((1-y1)*1080),round(x1*1920),round((1-y0)*1080)]; q=w(sc,cam,c.empty.matrix_world@Vector(c.posed[14598:14700].mean(0).tolist())); J=f'out/t_{n}.json'
    if not os.path.exists(J): json.dump(dict(box=px,eye=[q.x*1920,(1-q.y)*1080]),open(J,'w'))
    else: assert json.load(open(J))['box']==px,(n,px)
    if claim(names[0]): talk.mode(sc,room,mine,'bg'); shot(sc,names[0])
    talk.mode(sc,room,mine,'ch')
    if claim(names[1]): sc.cycles.samples=40; shot(sc,names[1])
    r.use_border=r.use_crop_to_border=True; r.border_min_x,r.border_max_x,r.border_min_y,r.border_max_y=px[0]/1920,px[2]/1920,1-px[3]/1080,1-px[1]/1080; sc.cycles.samples=24; k=0
    for m in 'nhws':
        for v in '01234b':
            p=f'out/f_{n}_{m}{v}.png'
            if claim(p): c.set(faces.ex(n,m,'0' if v=='b' else v,v=='b')); shot(sc,p); k+=1
    print(n,'worker',th,'made',k,'faces in',round(time.time()-t),flush=True)
