import sys; sys.path.insert(0,'.'); import talk,bpy
sc,c,cam,room,mine=talk.scene('emily',2560,1440,16,2); talk.mode(sc,room,mine,'ch'); r=sc.render; r.use_border=r.use_crop_to_border=True; r.border_min_x,r.border_max_x,r.border_min_y,r.border_max_y=.40,.60,.30,.62; talk.shot(sc,'pv/brooch.png')
