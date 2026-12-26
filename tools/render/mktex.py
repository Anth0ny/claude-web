import numpy as np, math, glob, os, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from fontTools.ttLib import TTFont
R=random.Random(4); rg=np.random.default_rng(4); D='tex/'
for f,w,o in [('special-elite',400,'type'),('cinzel',700,'cinzel'),('im-fell-english',400,'fell'),('caveat',600,'caveat'),('cormorant-garamond',600,'corm'),('homemade-apple',400,'hand'),('spectral',500,'spectral')]:
    g=glob.glob(f'../dl/npm/x_fontsource-{f}-*/package/files/{f}-latin-{w}-normal.woff2'); assert g,(f,w); t=TTFont(g[0]); t.flavor=None; t.save(f'fonts/{o}.ttf')
F=lambda n,s:ImageFont.truetype(f'fonts/{n}.ttf',s)
def noise(w,h,s,oct=5):
    a=np.zeros((h,w)); amp=1; tot=0
    for i in range(oct):
        q=Image.fromarray((rg.random((max(2,int(h/s)+2),max(2,int(w/s)+2)))*255).astype('uint8')).resize((w,h),Image.BICUBIC); a+=np.asarray(q)/255*amp; tot+=amp; amp*=.5; s=max(2,s/2)
    return a/tot
def stars(w,h,n,mx=2.2):
    im=Image.new('RGB',(w*2,h*2)); d=ImageDraw.Draw(im)
    for _ in range(n):
        x,y=rg.random()*w*2,rg.random()*h*2; r=.5+mx*rg.random()**7*2; b=int(90+165*rg.random()); c=R.choice([(b,b,b),(b,int(b*.92),int(b*.78)),(int(b*.8),int(b*.9),b)]); d.ellipse([x-r,y-r,x+r,y+r],fill=c)
    im=im.resize((w,h),Image.LANCZOS); g=im.filter(ImageFilter.GaussianBlur(4)); return np.clip(np.asarray(im).astype(float)*1.5+np.asarray(g).astype(float)*2.2,0,255)
def nightsky(w,h,n=1500,hor=.8,comet=None,cloud=.5):
    y=np.linspace(0,1,h)[:,None,None]; a=np.array([10,16,42.])*(1-y)+np.array([42,62,104.])*y; a=np.broadcast_to(a,(h,w,3)).copy(); a+=stars(w,h,n); mw=noise(w,h,260)[...,None]; a+=np.clip(mw-.5,0,1)*np.array([90,80,130.])*1.2
    if comet:
        cx,cy,L,ang=comet; yy,xx=np.mgrid[0:h,0:w]; dx,dy=xx-cx*w,yy-cy*h; u=dx*math.cos(ang)+dy*math.sin(ang); v=-dx*math.sin(ang)+dy*math.cos(ang); t=np.clip(u/(L*w),0,1); wd=6+t*70*w/1600; tail=np.exp(-(v/wd)**2)*(1-t)**1.6*(u>0); tail*=.75+.5*noise(w,h,60); hd=np.exp(-(dx**2+dy**2)/(2*(w*.006)**2))+.5*np.exp(-(dx**2+dy**2)/(2*(w*.018)**2)); a+=tail[...,None]*np.array([120,200,235.])+hd[...,None]*np.array([255,255,240.])
    if hor<1:
        for k,(col,base,amp) in enumerate([((58,74,112),hor-.07,.12),((34,46,78),hor,.09),((14,20,38),hor+.09,.05)]):
            n1=noise(w,8,180/(k+1),6)[4]; top=(base-(n1-.5)*2*amp)*h; yy=np.arange(h)[:,None]; m=(yy>top[None])[...,None]; sn=np.clip(1-(yy-top[None])/(h*.05),0,1)[...,None]*(noise(w,h,30)[...,None]>.45); a=np.where(m,np.array(col)+sn*np.array([70,80,95]),a)
    return Image.fromarray(np.clip(a,0,255).astype('uint8'))
nightsky(900,1400,900,.72).save(D+'sky.png'); nightsky(2400,1600,5200,1,(.62,.30,.34,-.62)).save(D+'cometsky.png'); nightsky(3000,1200,5200,.86,(.70,.24,.22,-.5)).save(D+'extsky.png')
# wallpaper: navy with gold stars and sprigs
def star(d,x,y,r,c,n=8,i=.4,a0=-math.pi/2): d.polygon([(x+(r if k%2==0 else r*i)*math.cos(a0+k*math.pi/n),y+(r if k%2==0 else r*i)*math.sin(a0+k*math.pi/n)) for k in range(2*n)],fill=c)
def paper(name,bg,fg,fg2):
    S=512; im=Image.new('RGB',(S,S),bg); d=ImageDraw.Draw(im)
    for ox,oy in((0,0),(S/2,S/2)):
        for sx in(0,S):
            for sy in(0,S):
                x,y=ox+sx,oy+sy; star(d,x,y,58,fg,8,.38); star(d,x,y,30,bg,8,.4); star(d,x,y,17,fg2,4,.35); d.ellipse([x-82,y-82,x+82,y+82],outline=fg,width=3)
                for q in range(16): a=q*math.pi/8; d.ellipse([x+96*math.cos(a)-4,y+96*math.sin(a)-4,x+96*math.cos(a)+4,y+96*math.sin(a)+4],fill=fg2)
    for ox,oy in((S/2,0),(0,S/2)):
        for sx in(0,S):
            for sy in(0,S): star(d,ox+sx,oy+sy,22,fg,4,.3); d.arc([ox+sx-46,oy+sy-46,ox+sx+46,oy+sy+46],200,340,fill=fg2,width=3); d.arc([ox+sx-46,oy+sy-46,ox+sx+46,oy+sy+46],20,160,fill=fg2,width=3)
    a=np.asarray(im).astype(float)*(.86+.28*noise(S,S,120)[...,None]); Image.fromarray(np.clip(a,0,255).astype('uint8')).save(D+name)
paper('wp_navy.png',(40,62,104),(176,138,70),(120,104,74)); paper('wp_green.png',(44,84,72),(104,132,92),(170,142,84)); paper('wp_red.png',(104,34,44),(160,66,60),(186,140,80))
# marble compass floor, 10m square
S=2400; im=Image.new('RGB',(S,S),(205,198,186)); d=ImageDraw.Draw(im); n=20; q=S/n
for i in range(n):
    for j in range(n):
        if (i+j)%2: d.rectangle([i*q,j*q,i*q+q,j*q+q],fill=(38,40,48))
c=S/2
for r,co in((620,(150,112,58)),(600,(28,34,52)),(520,(150,112,58)),(508,(210,202,188))): d.ellipse([c-r,c-r,c+r,c+r],fill=co)
star(d,c,c,500,(28,34,52),8,.55,-math.pi/2+math.pi/8); star(d,c,c,505,(150,112,58),4,.2,-math.pi/4); star(d,c,c,500,(120,40,36),4,.16)
for k in range(48): a=k*math.pi/24; star(d,c+560*math.cos(a),c+560*math.sin(a),14 if k%4 else 26,(190,150,84),4,.35)
for i in range(n+1): d.line([i*q,0,i*q,S],fill=(90,84,76),width=2); d.line([0,i*q,S,i*q],fill=(90,84,76),width=2)
v=noise(S,S,300,7); ve=np.exp(-((v-.5)/.012)**2); a=np.asarray(im).astype(float)*(.82+.3*noise(S,S,90)[...,None]); a=a*(1-.35*ve[...,None])+ve[...,None]*.35*150; Image.fromarray(np.clip(a,0,255).astype('uint8')).save(D+'floor_hall.jpg',quality=92)
# parquet
W=1600; im=Image.new('RGB',(W,W)); d=ImageDraw.Draw(im)
for r in range(20):
    x=-R.random()*300
    while x<W: l=R.uniform(260,420); b=R.uniform(.7,1.1); d.rectangle([x,r*80,x+l,r*80+80],fill=(int(92*b),int(54*b),int(30*b)),outline=(26,14,8),width=2); x+=l
g=np.asarray(Image.fromarray((rg.random((W,60))*255).astype('uint8')).resize((W,W),Image.BICUBIC))/255; a=np.asarray(im).astype(float)*(.72+.5*g[...,None]*1); Image.fromarray(np.clip(a,0,255).astype('uint8')).save(D+'parquet.jpg',quality=92)
# rugs
def rug(name,w,h,a,b,c_,e):
    im=Image.new('RGB',(w,h),a); d=ImageDraw.Draw(im); d.rectangle([24,24,w-24,h-24],fill=b); d.rectangle([44,44,w-44,h-44],fill=e); d.rectangle([110,110,w-110,h-110],fill=c_); d.rectangle([124,124,w-124,h-124],fill=a)
    for x in range(77,w-60,66): 
        for y in(77,h-77): star(d,x,y,24,c_,4,.45); star(d,x,y,9,b,4,.5)
    for y in range(77,h-60,66):
        for x in(77,w-77): star(d,x,y,24,c_,4,.45); star(d,x,y,9,b,4,.5)
    for i,x in enumerate(range(200,w-150,130)):
        for j,y in enumerate(range(200,h-150,130)): star(d,x,y,34,b if (i+j)%2 else e,8,.5); star(d,x,y,16,c_,4,.4)
    X,Y=w/2,h/2
    for r,co in((min(w,h)*.27,c_),(min(w,h)*.25,e),(min(w,h)*.2,b),(min(w,h)*.12,c_)): star(d,X,Y,r,co,8,.72)
    q=np.asarray(im).astype(float)*(.7+.5*noise(w,h,60)[...,None])*(.88+.24*rg.random((h,w,1))); Image.fromarray(np.clip(q,0,255).astype('uint8')).save(D+name,quality=90)
rug('rug_red.jpg',1500,1000,(104,28,30),(30,36,60),(176,140,84),(66,20,24)); rug('rug_blue.jpg',1500,1000,(30,44,78),(104,34,34),(180,150,98),(18,26,48))
# old paper
def oldpaper(w,h,base=(222,204,164)):
    n=noise(w,h,260); m=noise(w,h,40); yy,xx=np.mgrid[0:h,0:w]; e=np.minimum(np.minimum(xx,w-xx),np.minimum(yy,h-yy))/60; a=np.array(base)*(.84+.24*n[...,None])*(.95+.1*m[...,None]); a*=np.clip(.72+.28*np.clip(e,0,1),0,1)[...,None]; return Image.fromarray(np.clip(a,0,255).astype('uint8'))
oldpaper(1200,1600).save(D+'paper.jpg',quality=88)
# clock faces
def clock(name,hh,mm,bg=(232,222,196)):
    S=512; im=Image.new('RGB',(S,S),bg); d=ImageDraw.Draw(im); d.ellipse([8,8,504,504],outline=(40,30,20),width=6)
    for k in range(60): a=k*math.pi/30; r=232 if k%5 else 222; d.line([256+r*math.sin(a),256-r*math.cos(a),256+242*math.sin(a),256-242*math.cos(a)],fill=(30,24,20),width=5 if k%5==0 else 2)
    for k,t in enumerate('XII I II III IV V VI VII VIII IX X XI'.split()): a=k*math.pi/6; d.text((256+186*math.sin(a),256-186*math.cos(a)),t,font=F('cinzel',46),fill=(30,24,20),anchor='mm')
    for a,l,w in((((hh%12)+mm/60)*math.pi/6,110,13),(mm*math.pi/30,168,8)): d.line([256-26*math.sin(a),256+26*math.cos(a),256+l*math.sin(a),256-l*math.cos(a)],fill=(20,16,14),width=w)
    d.ellipse([242,242,270,270],fill=(20,16,14)); im.save(D+name)
clock('clock1110.png',11,10); clock('clock745.png',7,45); clock('clock320.png',3,20); clock('clock915.png',9,15,(210,216,214))
# star chart
w,h=1600,1200; im=Image.new('RGB',(w,h),(16,28,52)); d=ImageDraw.Draw(im)
for r in(520,410,300,190,80): d.ellipse([w/2-r,h/2-r,w/2+r,h/2+r],outline=(96,112,140),width=2)
for k in range(24): a=k*math.pi/12; d.line([w/2+80*math.cos(a),h/2+80*math.sin(a),w/2+520*math.cos(a),h/2+520*math.sin(a)],fill=(60,76,108),width=1); d.text((w/2+555*math.sin(a),h/2-555*math.cos(a)),str(k)+'h',font=F('fell',26),fill=(196,176,120),anchor='mm')
for _ in range(700): a=R.random()*6.28; r=520*math.sqrt(R.random()); s=.8+3.6*R.random()**5; x,y=w/2+r*math.cos(a),h/2+r*math.sin(a); d.ellipse([x-s,y-s,x+s,y+s],fill=(236,228,200))
for _ in range(16):
    a=R.random()*6.28; r=60+400*R.random(); x,y=w/2+r*math.cos(a),h/2+r*math.sin(a); P=[(x,y)]
    for k in range(R.randint(3,6)): x+=R.uniform(-80,80); y+=R.uniform(-80,80); P.append((x,y))
    d.line(P,fill=(196,160,90),width=2); [star(d,p[0],p[1],9,(250,236,190),4,.35) for p in P]
d.text((w/2,40),'THE NORTHERN SKY',font=F('cinzel',44),fill=(214,186,120),anchor='mm'); d.rectangle([12,12,w-12,h-12],outline=(196,160,90),width=5); im.save(D+'starchart.jpg',quality=90)
# chalkboard
w,h=1600,900; a=np.array([34,48,44])*(.8+.5*noise(w,h,200)[...,None])+18*noise(w,h,30)[...,None]; im=Image.fromarray(np.clip(a,0,255).astype('uint8')); d=ImageDraw.Draw(im)
f=F('caveat',58); [d.text((90,70+i*72),t,font=f,fill=(150,164,156)) for i,t in enumerate(['Comet Thorne  P = 115.2 yr','q = 0.94 AU   e = 0.960','perihelion Sat 23:10','seeing: poor, snow'])]
for r in(90,170,250): d.ellipse([1240-r*1.3,250-r*.62,1240+r*1.3,250+r*.62],outline=(120,136,128),width=4)
ov=Image.new('L',(w,h),0); q=ImageDraw.Draw(ov); q.text((w/2,620),'SHE SAW IT FIRST',font=F('caveat',214),fill=240,anchor='mm'); ch=(np.asarray(ov)/255*(.6+.6*(rg.random((h,w))>.25)))[...,None]; b=np.asarray(im).astype(float); b=b*(1-ch*.95)+np.array([240,238,226])*ch*.95; Image.fromarray(np.clip(b,0,255).astype('uint8')).save(D+'chalk.jpg',quality=92)
# darkroom chart
im=oldpaper(900,1200,(226,214,184)); d=ImageDraw.Draw(im); d.text((450,90),'PLATE PROCESSING',font=F('cinzel',58),fill=(40,24,18),anchor='mm')
for i,(t,s) in enumerate([('DEVELOP','brown bottle'),('STOP','vinegar smell'),('FIX','clear crystals'),('WASH','cold water')]): d.text((110,250+i*210),str(i+1),font=F('cinzel',120),fill=(130,40,30),anchor='mm'); d.text((210,215+i*210),t,font=F('cinzel',62),fill=(40,24,18)); d.text((210,290+i*210),s,font=F('fell',44),fill=(70,50,40))
im.save(D+'darkchart.jpg',quality=88)

# stone floor
S=1200; im=Image.new('RGB',(S,S),(40,36,32)); d=ImageDraw.Draw(im); y=0
while y<S:
    h=R.choice([150,200,240]); x=-R.random()*120
    while x<S: w=R.uniform(180,360); b=R.uniform(.75,1.15); d.rounded_rectangle([x+4,y+4,x+w-4,y+h-4],14,fill=(int(104*b),int(98*b),int(90*b))); x+=w
    y+=h
a=np.asarray(im).astype(float)*(.6+.75*noise(S,S,70,7)[...,None]); Image.fromarray(np.clip(a,0,255).astype('uint8')).save(D+'floor_stone.jpg',quality=90)
# telescope dial face
im=Image.new('RGB',(512,512),(196,150,80)); d=ImageDraw.Draw(im); d.ellipse([6,6,506,506],fill=(236,226,196),outline=(90,60,24),width=8)
for k in range(72): a=k*math.pi/36; r=220 if k%6 else 196; d.line([256+r*math.sin(a),256-r*math.cos(a),256+240*math.sin(a),256-240*math.cos(a)],fill=(30,24,20),width=6 if k%6==0 else 3)
d.line([256,256,360,120],fill=(130,30,24),width=14); d.ellipse([236,236,276,276],fill=(60,40,20)); im.save(D+'dialface.png')
# laptop screen
w,h=960,600; im=nightsky(w,h,500,1,(.56,.42,.28,-.5)); d=ImageDraw.Draw(im); d.rectangle([0,0,w,44],fill=(24,40,66)); d.text((18,8),'ORBIT SOLVER',font=F('spectral',26),fill=(190,220,255))
for r in(110,200,300): d.ellipse([w/2-r*1.3,330-r*.6,w/2+r*1.3,330+r*.6],outline=(90,170,230),width=3)
[d.line([40,90+i*30,40+rg.integers(80,190),90+i*30],fill=(120,230,190),width=6) for i in range(14)]; im.save(D+'screen.png')
im=Image.new('RGB',(1400,500),(52,28,16)); a=np.asarray(im).astype(float)*(.8+.5*noise(1400,500,60)[...,None]); im=Image.fromarray(np.clip(a,0,255).astype('uint8')); d=ImageDraw.Draw(im); d.rectangle([24,24,1376,476],outline=(214,170,92),width=8); d.text((700,175),'VESPER',font=F('cinzel',170),fill=(232,196,120),anchor='mm'); d.text((700,340),'OBSERVATORY',font=F('cinzel',116),fill=(232,196,120),anchor='mm'); im.save(D+'sign.png')
print(os.listdir(D))
