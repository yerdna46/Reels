from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
import json,sys,os
p=Path(__file__).resolve().parent
src=Path(os.environ.get('HF_STAGE','/workspace/scratch/hf')).parent
dest=p.parent/'рендеры'/'проверка'
dest.mkdir(exist_ok=True,parents=True)
font=lambda n:ImageFont.truetype(str(p.parent/'схема'/'OpenSans-CondBold.ttf'),n)
mask=Image.new('RGBA',(1080,1920),(255,22,44,109))
md=ImageDraw.Draw(mask)
md.polygon([(48,252),(1031,252),(1031,784),(884,784),(884,1555),(48,1555)],fill=(0,0,0,0),outline=(255,42,52,216),width=3)
w,h=324,576
W=5*(w+18)+18
sheets=[]
for n in sys.argv[1:] or '123':
 blocks=json.loads((p/'тайминг'/(n+'.json')).read_text())
 times=(src/'hf'/n/'stills.txt').read_text().split(',')
 sheet=Image.new('RGB',(W,130+((len(blocks)+4)//5)*(h+68)),'#0b1828')
 draw=ImageDraw.Draw(sheet)
 draw.text((20,16),'ЧАСТЬ '+n+'    /    ЧЕТЫРЕ ПУСТЫХ МАГАЗИНА. ПЯТЬ ИЗ ПЯТИ. ЗВЁЗДОЧКА',font=font(43),fill='white')
 draw.text((22,77),'Красная зона скрыта интерфейсом Reels     •     '+str(len(blocks))+' блоков     •     Время от начала части',font=font(26),fill='#ffa7a7')
 for i,(b,t) in enumerate(zip(blocks,times,strict=True)):
  f=next((src/('shots'+n)).glob(f'frame-{i:02}-at-*s.png'))
  assert abs(float(f.stem.split('-at-')[1][:-1])-float(t))<.002
  im=Image.open(f).convert('RGBA')
  assert im.size==mask.size
  x=18+(i%5)*(w+18);y=130+(i//5)*(h+68)
  sheet.paste(Image.alpha_composite(im,mask).resize((w,h),Image.Resampling.LANCZOS),(x,y))
  draw.text((x+1,y+h+6),b['id'],font=font(28),fill='#ffc42b')
  t=float(t)
  draw.text((x+w-3,y+h+7),f'{int(t//60):02}:{t%60:05.2f}',font=font(25),fill='#c7ddea',anchor='ra')
 sheet.save(dest/(n+'.jpg'),quality=94,subsampling=0)
 sheets.append(sheet)
if len(sheets)==3:
 out=Image.new('RGB',(W,sum(s.height for s in sheets)))
 y=0
 for s in sheets:out.paste(s,(0,y));y+=s.height
 out.save(dest/'Лист.jpg',quality=92,subsampling=0)
