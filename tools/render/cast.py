# The six characters: invented looks, all built from CC0 parts.
def arms(d=36,f=8,e=14): return {'clavicle.L':[((0,0,1),-6)],'clavicle.R':[((0,0,1),6)],'upperarm01.L':[((0,0,1),-d),((0,1,0),-f)],'upperarm01.R':[((0,0,1),d),((0,1,0),f)],'lowerarm01.L':[((1,0,0),-e)],'lowerarm01.R':[((1,0,0),-e)]}
B=lambda n,c=None:('eyebrows',n,dict(color=c) if c else {}); E=('eyelashes','eyelashes02',{})
CAST={
 'emily':dict(age=.5,race={'caucasian':1},weight=.42,height=.45,cup=.4,eyes='green',pose=arms(),skin=dict(tex='skin_young_caucasian_female.jpg'),
   wear=[('hair','toigo_blunt_bob_with_bangs',dict(color='#9a4a28')),B('eyebrow001','#8a4a2c'),E,('outfits','toigo_female_suit',dict(val=1.9)),('shoes','shoes02',{})],t={'head/head-oval':.6,'*eyes/?-eye-scale-incr':.35,'nose/nose-scale-vert-decr':.3}),
 'julie':dict(age=.72,race={'caucasian':1},weight=.55,height=.5,cup=.5,eyes='grey',pose=arms(),skin=dict(tex='skin_middleage_caucasian_female.jpg'),
   wear=[('hair','toigo_curled_under_bob',dict(color='#d8d3ce')),B('eyebrow001','#a59a90'),E,('outfits','female_elegantsuit01',dict(solid='#5a2740')),('shoes','shoes02',{})],t={'head/head-square':.25,'*cheek/?-cheek-volume-incr':.3}),
 'kayla':dict(age=.5,race={'african':1},weight=.45,height=.55,cup=.45,eyes='brown',pose=arms(),skin=dict(tex='skin_young_african_female.jpg',val=1.25),
   wear=[B('eyebrow001','#1a100c'),E,('outfits','male_casualsuit05',dict(val=1.35,sat=1.15)),('shoes','shoes04',{})],t={'head/head-round':.4,'*cheek/?-cheek-bones-incr':.4}),
 'mariah':dict(age=.52,race={'caucasian':.55,'asian':.2,'african':.25},weight=.5,height=.5,cup=.55,eyes='brown',pose=arms(),skin=dict(tex='skin_young_caucasian_female2.jpg',tint='#ecd2bd'),
   wear=[('hair','culturalibre_hair_01',{}),B('eyebrow009','#2a1a16'),E,('outfits','mindfront_kimono',dict(solid='#4a2378',rough=.45,sheen=.5)),('shoes','shoes02',{})],t={'mouth/mouth-upperlip-volume-incr':.4,'mouth/mouth-lowerlip-volume-incr':.4,'head/head-diamond':.4}),
 'olivia':dict(age=.55,race={'asian':1},weight=.42,height=.6,cup=.4,eyes='brown',pose=arms(),skin=dict(tex='skin_young_asian_female.jpg'),
   wear=[('hair','toigo_inverted_bob',dict(color='#1d1614')),B('eyebrow001','#241a18'),E,('outfits','toigo_female_double-breasted_suit',dict(val=1.25)),('shoes','shoes02',{})],t={'head/head-oval':.5,'chin/chin-width-decr':.3}),
 'anthony':dict(gender=1,age=.56,race={'caucasian':1},weight=.55,muscle=.6,height=.6,eyes='brownlight',pose=arms(),skin=dict(tex='skin_young_caucasian_male2.jpg',tint='#f6dcc8'),
   wear=[('hair','culturalibre_hair_02',{}),B('eyebrow008','#3a281e'),('eyelashes','eyelashes01',{}),('outfits','male_casualsuit01',{}),('shoes','shoes04',{})],t={'chin/chin-width-incr':.3,'head/head-square':.2}),
}

def tpose(t,tilt=3): return {'spine03':[((0,1,0),t*.5)],'spine01':[((0,1,0),t*.5)],'neck02':[((0,1,0),-t*.45)],'head':[((0,1,0),-t*.55),((0,0,1),tilt)]}
TPOSE={'emily':tpose(15,4),'julie':tpose(-13,-2),'kayla':tpose(-15,-4),'mariah':tpose(16,5),'olivia':tpose(14,2),'anthony':tpose(-13,-3)}
