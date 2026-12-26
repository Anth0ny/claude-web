import numpy as np, math; from PIL import Image, ImageDraw, ImageFont, ImageFilter
r=np.random.default_rng(1911); S=1200
stars=[(r.uniform(40,S-40),r.uniform(40,S-40),min(9,.9+r.pareto(2.1)*1.1)) for _ in range(620)]
def spot(a,x,y,q,g):
    R=int(q*5+4); x0,y0=int(x),int(y); ys,xs=np.mgrid[-R:R+1,-R:R+1]; d2=(xs-(x-x0))**2+(ys-(y-y0))**2; v=g*np.exp(-d2/(2*q*q*.5))
    Y0,Y1,X0,X1=max(0,y0-R),min(S,y0+R+1),max(0,x0-R),min(S,x0+R+1)
    if Y1>Y0 and X1>X0: a[Y0:Y1,X0:X1]+=v[Y0-y0+R:Y1-y0+R,X0-x0+R:X1-x0+R]
def plate(comet,lab,seed,msg=None):
    q=np.random.default_rng(seed); a=np.zeros((S,S)); ys,xs=np.mgrid[0:S,0:S]
    neb=np.asarray(Image.fromarray((q.random((9,9))*255).astype('uint8')).resize((S,S),Image.BICUBIC))/255.; a+=.05+.10*neb
    for x,y,m in stars: spot(a,x+q.normal(0,.3),y+q.normal(0,.3),.8+m*.55,min(1.3,.35+m*.22))
    cx,cy=comet; spot(a,cx,cy,3.6,.85); spot(a,cx,cy,10,.22)
    for k in range(70): t=k/70; spot(a,cx+t*34+q.normal(0,1+t*4),cy-t*20+q.normal(0,1+t*4),4+4*t,.035*(1-t))
    a+=q.normal(0,.028,(S,S)); d=np.hypot(xs-S/2,ys-S/2)/(S*.72); a*=1-.35*np.clip(d,0,1)**3; a=np.clip(a,0,1)**.9
    rgb=np.stack([a*225+13,a*232+18,a*225+30],2); im=Image.fromarray(np.clip(rgb,0,255).astype('uint8')); d=ImageDraw.Draw(im,'RGBA'); f=ImageFont.truetype('fonts/hand.ttf',46); d.text((46,S-92),lab,font=f,fill=(236,230,205,215))
    if msg: d.multiline_text((46,34),msg,font=ImageFont.truetype('fonts/hand.ttf',38),fill=(236,230,205,205),spacing=2)
    for _ in range(5): x,y=q.uniform(0,S,2); l=q.uniform(30,120); an=q.uniform(0,3); d.line([x,y,x+l*math.cos(an),y+l*math.sin(an)],fill=(230,235,230,38),width=1)
    return im
A=(690,520); B=(560,612)
a=plate(A,'C.V.   19 October 1911',5,'Set the planets as they stand tonight,\nand I will tell you the rest.'); b=plate(B,'C.V.   22 October 1911',6); a.save('out/plate_a.jpg',quality=86); b.save('out/plate_b.jpg',quality=86)
s=Image.new('RGB',(1600,800)); s.paste(a.resize((800,800)),(0,0)); s.paste(b.resize((800,800)),(800,0)); s.save('pv/plates.png')
