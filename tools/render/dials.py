import math; from PIL import Image, ImageDraw, ImageFont
def dial(name,marks,ang,minor):
    S=1280; im=Image.new('RGB',(S,S),(141,106,48)); d=ImageDraw.Draw(im); c=S/2
    for r,col in((640,(122,90,40)),(618,(232,200,128)),(598,(120,88,38)),(584,(240,230,205))): d.ellipse([c-r,c-r,c+r,c+r],fill=col)
    for a in minor: q=math.radians(a); d.line([c+572*math.sin(q),c-572*math.cos(q),c+540*math.sin(q),c-540*math.cos(q)],fill=(60,44,24),width=5)
    F=ImageFont.truetype('fonts/cinzel.ttf',76)
    for t,a in marks:
        q=math.radians(a); d.line([c+572*math.sin(q),c-572*math.cos(q),c+512*math.sin(q),c-512*math.cos(q)],fill=(40,28,14),width=11); d.text((c+438*math.sin(q),c-438*math.cos(q)),t,font=F,fill=(40,28,14),anchor='mm')
    d.ellipse([c-300,c-300,c+300,c+300],outline=(170,136,76),width=4); d.ellipse([c-44,c-44,c+44,c+44],fill=(190,150,80),outline=(90,64,26),width=6); im.resize((640,640),Image.LANCZOS).save(f'out/{name}.png')
dial('dial_ra',[(str(h),h*15) for h in range(0,24,3)],0,[h*15 for h in range(24)])
dial('dial_dec',[(('+' if v>0 else '\u2212' if v<0 else '')+str(abs(v)),(v+30)/120*300-150) for v in range(-30,91,15)],0,[(v+30)/120*300-150 for v in range(-30,91,5)])
