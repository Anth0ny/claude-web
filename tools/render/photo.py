import numpy as np, math; from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageOps
W,H=1400,1000; r=np.random.default_rng(3)
page=Image.new('L',(W,H),70); d=ImageDraw.Draw(page); d.rectangle([110,60,W-90,H+20],fill=214); d.rectangle([110,60,150,H+20],fill=176)
f=ImageFont.truetype('fonts/caveat.ttf',58); y=100
T=['13 November 1911','He has the plates, he has the ear of the newspapers,','and tomorrow he will have my comet.','If I speak, he says he will call me a thief.','','Very well. I have put the Stone and my proof','where the building does not shake, and I have','set her to guard the door...','','                                                               C. V.']
for t in T: d.text((200,y),t,font=f,fill=48); y+=82
page=page.rotate(-2.2,resample=Image.BICUBIC,fillcolor=62).filter(ImageFilter.GaussianBlur(.8)); a=np.asarray(page).astype(float)/255
b=Image.open('pv/brooch.png').convert('RGBA'); c=b.crop((150,285,470,460)); bg=Image.new('RGBA',c.size,(20,20,20,255)); bg.alpha_composite(c); g=ImageOps.mirror(bg.convert('L')).resize((960,525),Image.LANCZOS).filter(ImageFilter.GaussianBlur(2.4)); G=np.asarray(g).astype(float)/255
yy,xx=np.mgrid[0:525,0:960]; m=np.clip(1.25-np.hypot((xx-480)/430,(yy-290)/235),0,1); m=m*m*(3-2*m)
X,Y=470,430; reg=a[Y:Y+525,X:X+960]; w=(m*.50)[:reg.shape[0],:reg.shape[1]]; reg[:]=reg*(1-w)+(G[:reg.shape[0],:reg.shape[1]]*1.05)*w
# window glare across the glass
gy,gx=np.mgrid[0:H,0:W]; a+=.10*np.exp(-((gx*.8+gy*.6-420)/70.)**2)+.06*np.exp(-((gx*.8+gy*.6-600)/28.)**2)
v=np.hypot((gx-W/2)/W,(gy-H/2)/H); a=np.clip(a*(1.06-.75*v**2)+r.normal(0,.022,a.shape),0,1); a=a**1.08
im=np.stack([a*250+4,a*243+4,a*228+4],2); Image.fromarray(np.clip(im,0,255).astype('uint8')).save('out/photo.png')
