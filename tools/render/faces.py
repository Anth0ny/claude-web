MOOD={'n':{},'h':{'mouth-corner-puller':.55,'mouth-upward-retraction':.12,'eye-left-slit':.18,'eye-right-slit':.18,'eyebrows-left-up':.15,'eyebrows-right-up':.15},
 'w':{'mouth-corner-puller':-.3,'mouth-depression':.35,'eyebrows-left-inner-up':.8,'eyebrows-right-inner-up':.8},
 's':{'mouth-corner-puller':-.35,'mouth-compression':.25,'eyebrows-left-down':.55,'eyebrows-right-down':.55,'eyebrows-left-up':-.3,'eyebrows-right-up':-.3,'eye-left-slit':.22,'eye-right-slit':.22}}
VIS={'0':{},'1':{'mouth-open':.18},'2':{'mouth-open':.5},'3':{'mouth-open':.26,'mouth-retraction':.4},'4':{'mouth-open':.3,'mouth-pursing':.45,'mouth-protusion':.3}}
BL={'eye-left-closure':1,'eye-right-closure':1}
def ex(name,m,v,bl=0):
    import mhlib; e=dict(mhlib.BASE[name])
    for d in(MOOD[m],VIS[v],BL if bl else {}):
        for k,x in d.items(): e[k]=e.get(k,0)+x
    return {k:max(0,x) for k,x in e.items()}
def region(sc,c,cam):
    import numpy as np; from mathutils import Vector; from bpy_extras.object_utils import world_to_camera_view as w
    import mhlib; B=mhlib.L('base.pack')[1]['positions'].reshape(-1,3)[:13380]; ix=[i for i in range(0,13380,3) if 6.1<B[i,1]<8.05 and B[i,2]>.75]; P=[w(sc,cam,c.empty.matrix_world@Vector(c.posed[i].tolist())) for i in ix]
    x=[p.x for p in P]; y=[p.y for p in P]; return max(0,min(x)-.006),min(1,max(x)+.006),max(0,min(y)-.045),min(1,max(y)+.01)
