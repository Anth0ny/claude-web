# painterly / sepia treatment of the two backstory portraits
from PIL import Image, ImageFilter, ImageOps
import numpy as np
rg=np.random.default_rng(1)
def paint(src,out,tone):
    a=Image.open(src).convert('RGB').crop((100,170,620,820)).resize((720,900)); b=a.filter(ImageFilter.ModeFilter(7)); b=Image.blend(a,b,.75); x=np.asarray(b).astype(float); h,w=x.shape[:2]
    if tone=='sepia': g=x@[.3,.59,.11]; x=np.stack([g*1.06+16,g*.93+10,g*.74+4],2)
    n=np.asarray(Image.fromarray((rg.random((h//2,w//10))*255).astype('uint8')).resize((w,h),Image.BICUBIC))/255
    x*=(.92+.16*n[...,None]); yy,xx=np.mgrid[0:h,0:w]; v=1-.55*(((xx/w-.5)**2+(yy/h-.5)**2)*2)**1.2; Image.fromarray(np.clip(x*v[...,None],0,255).astype('uint8')).save(out,quality=92)
paint('tex/p_thorne_raw.png','tex/thorne.jpg','oil'); paint('tex/p_cordelia_raw.png','tex/cordelia.jpg','sepia')
