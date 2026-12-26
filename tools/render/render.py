import sys,time,json,os; sys.path.insert(0,'.'); t0=time.time()
import kit,rooms,bpy
name,out,W,H,S=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]); st=json.loads(sys.argv[6]) if len(sys.argv)>6 else {}
f,c=rooms.V[name]; c=dict(c); c.update(st.pop('cam',{})); kit.reset(); exp=c.pop('exp',0); st={**c.pop('st',{}),**st}; f(st); S=min(S,20) if name.startswith('c_') else min(S,26); cam=kit.camera(**c); sc=kit.setup(W,H,S,exp)
if st.get('threads'): sc.render.threads_mode='FIXED'; sc.render.threads=st['threads']
json.dump(kit.hotspots(cam),open(f'out/{name}.json','w')); t1=time.time()
sc.render.filepath=os.path.abspath(out); bpy.ops.render.render(write_still=True); print(name,'build',round(t1-t0,1),'render',round(time.time()-t1,1))
