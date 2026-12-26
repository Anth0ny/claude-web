import sys,bpy,math; sys.path.insert(0,'.'); import mhlib as M, kit as K; from cast import arms; from mathutils import Vector
who=sys.argv[1]; K.reset(); E=('eyelashes','eyelashes02',{})
S={'cordelia':dict(age=.53,race={'caucasian':1},weight=.4,height=.5,cup=.4,eyes='brown',pose=arms(),skin=dict(tex='skin_young_caucasian_female.jpg'),wear=[('hair','rehmanpolanski_hair_bun_brown',{}),('eyebrows','eyebrow001',{}),E,('outfits','female_elegantsuit01',dict(solid='#cfc4ac'))],t={'head/head-oval':.6}),
 'thorne':dict(gender=1,age=.86,race={'caucasian':1},weight=.62,muscle=.5,height=.6,eyes='grey',pose=arms(),skin=dict(tex='skin_old_caucasian_male.jpg'),wear=[('hair','short04',dict(color='#c9c4bc')),('eyebrows','eyebrow008',dict(color='#b9b2a8')),E,('outfits','toigo_suit_with_jacket_and_bowtie',{})],t={'head/head-square':.4})}[who]
c=M.Char(S); c.strands=[]
if who=='thorne': 
    c2=M.extras; 
    import numpy as np
    c=M.extras(c,'anthony'); [setattr(q,'len',q.len*2.4) for q in c.strands]; c.strands[0].ob.data.materials[0]=M.m_hair('#b5b0a8',.4,.2)
c.set({'mouth-corner-puller':.25} if who=='cordelia' else {'eyebrows-left-down':.4,'eyebrows-right-down':.4}); e=c.posed[14598:14700].mean(0); z=e[2]
K.world('#1a1410',.6); K.plane(0,1.2,z,4,4,K.paint('#2c2118' if who=='thorne' else '#33302a',.9)); K.area((-1,-1.2,z+.7),(0,0,z),.6,34,(1,.84,.62)); K.area((1.2,-.8,z),(0,0,z),1,5,(.8,.85,1))
K.camera((.25,-1.5,z+.02),(0,0,z-.09),62); K.setup(720,900,48); bpy.context.scene.render.filepath=M.os.path.abspath(f'tex/p_{who}_raw.png'); bpy.ops.render.render(write_still=True)
