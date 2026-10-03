#!/usr/bin/env python3
"""Original, captioned schematic videos. Pillow RAQM handles Arabic; ffmpeg encodes H.264."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import math, subprocess
ROOT=Path(__file__).resolve().parent.parent
OUT=ROOT/'media'; OUT.mkdir(exist_ok=True)
W,H,FPS,DURATION=960,540,20,30
FONT='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
BOLD='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
BG='#071f33'; INK='#edf8ff'; BLUE='#66d9ed'; LIME='#c6eb88'; GOLD='#ffd69a'; PURPLE='#b6a6ff'
def text(d,xy,s,size=24,fill=INK,bold=False,anchor='ra'):
 d.text(xy,s,font=ImageFont.truetype(BOLD if bold else FONT,size),fill=fill,anchor=anchor,direction='rtl')
def line(d,a,b,color=BLUE,width=3):
 d.line([a,b],fill=color,width=width)
 dx,dy=b[0]-a[0],b[1]-a[1];v=math.hypot(dx,dy) or 1;ux,uy=dx/v,dy/v
 d.polygon([b,(b[0]-ux*12-uy*6,b[1]-uy*12+ux*6),(b[0]-ux*12+uy*6,b[1]-uy*12-ux*6)],fill=color)
def circle(d,x,y,r,fill,outline=None,width=3):d.ellipse((x-r,y-r,x+r,y+r),fill=fill,outline=outline,width=width)
def base(title,phase,t,kind):
 im=Image.new('RGB',(W,H),BG);d=ImageDraw.Draw(im)
 text(d,(914,28),'الأحياء  •  السادس الإعدادي',17,fill='#9ab5c8')
 text(d,(914,59),title,32,bold=True)
 d.rounded_rectangle((40,116,920,424),radius=24,fill='#0c2b43',outline='#2a4c63',width=2)
 d.rounded_rectangle((45,452,915,500),radius=15,fill='#164359')
 text(d,(889,462),phase,24,fill=LIME,bold=True)
 text(d,(914,515),'رسم تعليمي مبسّط • الحركة مُبطّأة ولا تمثّل الزمن الحقيقي',13,fill='#96b4c7')
 d.rounded_rectangle((40,432,920,437),radius=2,fill='#234257')
 d.rounded_rectangle((40,432,40+880*t/DURATION,437),radius=2,fill=BLUE if kind=='contractile' else GOLD)
 return im,d

def contractile(t):
 stage=min(int(t/10),2);p=(t-stage*10)/10
 titles=['تجمع الفجوة الماء الزائد من السايتوبلازم','تطرح الفجوة محتواها إلى خارج الخلية','يتكرر الامتلاء والطرح باستمرار']
 im,d=base('الفجوة المتقلّصة: دورة تنظيم الماء',titles[stage],t,'contractile')
 d.ellipse((335,152,833,390),fill='#124858',outline='#71b9bf',width=4)
 circle(d,472,294,44,'#645388',PURPLE);text(d,(516,347),'النواة',17,fill=PURPLE)
 text(d,(635,346),'السايتوبلازم',18,fill='#badbdc')
 cx,cy=743,257
 r=(15+40*p) if stage==0 else (55*(1-max(0,(p-.15)/.7)) if stage==1 else 10+45*p)
 r=max(9,r)
 for k in range(6):
  a=math.pi*.43+k*math.pi/3
  end=(cx+84*math.cos(a),cy+84*math.sin(a))
  mid=(cx+max(15,r)*math.cos(a),cy+max(15,r)*math.sin(a))
  d.line([end,mid],fill='#4c9fad',width=3)
  if stage!=1:
   q=(p*3+k*.15)%1;x=end[0]+(mid[0]-end[0])*q;y=end[1]+(mid[1]-end[1])*q
   circle(d,x,y,4,BLUE)
 circle(d,cx,cy,r,'#277d94',BLUE,4)
 text(d,(324,161),'ماء زائد',22,fill=BLUE,bold=True)
 text(d,(324,204),'يتجمع داخل',19)
 text(d,(324,236),'الفجوة المتقلّصة',19)
 line(d,(308,240),(cx-102,cy-40),BLUE,2)
 if stage==1:
  line(d,(793,257),(897,257),LIME,4)
  x=810+80*((p*2)%1);circle(d,x,257,8,BLUE)
  text(d,(907,297),'خارج الخلية',15,fill=LIME)
 text(d,(904,137),['المرحلة الأولى','المرحلة الثانية','المرحلة الثالثة'][stage],16,fill=BLUE)
 return im

def food(t):
 stage=min(int(t/10),2);p=(t-stage*10)/10
 titles=['يتكوّن كيس غشائي يحيط بالغذاء','تصل إنزيمات الهضم إلى الفجوة الغذائية','يتحوّل الغذاء إلى مواد بسيطة تستفيد منها الخلية']
 im,d=base('الفجوة الغذائية: من الغذاء إلى الهضم',titles[stage],t,'food')
 d.rounded_rectangle((336,158,862,391),radius=100,fill='#154254',outline='#71b9bf',width=4)
 circle(d,433,323,35,'#645388',PURPLE)
 cx,cy=686,267
 if stage==0:
  circle(d,cx,cy,17,GOLD,'#eea962')
  if p>.1:d.arc((cx-65,cy-65,cx+65,cy+65),0,max(1,int(360*min(1,(p-.1)/.7))),fill=BLUE,width=5)
  line(d,(782,181),(737,214),GOLD,3)
  text(d,(330,169),'غذاء',25,fill=GOLD,bold=True)
  text(d,(330,212),'يُحاط بغشاء',20)
  text(d,(330,245),'فتتكوّن فجوة غذائية',18)
 elif stage==1:
  circle(d,cx,cy,65,'#16586b',BLUE,4);circle(d,cx,cy,17,GOLD,'#eea962')
  lx=520+95*min(1,p*1.7);ly=196+30*min(1,p*1.7)
  if p<.65:circle(d,lx,ly,20,'#66508e',PURPLE,3)
  for k in range(7):
   a=k*math.pi*2/7;q=min(1,p*1.8)
   ex=585+(cx-585)*q+25*math.cos(a);ey=208+(cy-208)*q+25*math.sin(a)
   circle(d,ex,ey,4,PURPLE)
  text(d,(330,164),'إنزيمات هاضمة',22,fill=PURPLE,bold=True)
  text(d,(330,210),'تفرزها الجسيمات الحالة',17)
  text(d,(330,246),'وتعمل داخل الفجوة',18)
  line(d,(536,160),(585,188),PURPLE,2)
  text(d,(588,138),'جسيم حال',15,fill=PURPLE)
 else:
  circle(d,cx,cy,65,'#16586b',BLUE,4)
  for k in range(8):
   a=k*math.pi*2/8;radius=12+22*min(1,p*2)
   x=cx+radius*math.cos(a);y=cy+radius*math.sin(a)
   circle(d,x,y,6,GOLD)
  text(d,(330,164),'غذاء أبسط',24,fill=GOLD,bold=True)
  text(d,(330,211),'يصبح قابلاً للاستفادة',18)
  text(d,(330,246),'بعد الهضم داخل الفجوة',18)
 text(d,(808,355),'فجوة غذائية',17,fill=BLUE)
 text(d,(904,137),['المرحلة الأولى','المرحلة الثانية','المرحلة الثالثة'][stage],16,fill=GOLD)
 return im

def encode(name,render):
 out=OUT/(name+'.mp4')
 command=['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pixel_format','rgb24','-video_size',f'{W}x{H}','-framerate',str(FPS),'-i','-','-an','-c:v','libx264','-preset','fast','-crf','24','-pix_fmt','yuv420p','-movflags','+faststart',str(out)]
 proc=subprocess.Popen(command,stdin=subprocess.PIPE)
 for frame in range(FPS*DURATION):proc.stdin.write(render(frame/FPS).tobytes())
 proc.stdin.close()
 if proc.wait():raise RuntimeError('ffmpeg failed')
 render(5).save(OUT/(name+'-poster.jpg'),quality=90)
 print(out.name,out.stat().st_size,flush=True)
if __name__=='__main__':
 encode('contractile-vacuole',contractile)
 encode('food-vacuole',food)
