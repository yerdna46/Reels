import onnxruntime as rt,numpy as np
from PIL import Image,ImageDraw
from scipy.ndimage import maximum_filter,minimum_filter, map_coordinates
o=rt.SessionOptions();o.intra_op_num_threads=3
s,l=[rt.InferenceSession(file+'.onnx',sess_options=o,providers=['CPUExecutionProvider']) for file in ('depth','lama')]
from pathlib import Path
out=Path(__file__).resolve().parent/'глубина'
for k in [1,3,7,9,26,27]:
 im=Image.open(out.parent.parent/'кадры'/f'К{k:02}.png').convert('RGB').resize((288,512))
 a=np.array(im.resize((294,518)))/255
 z=s.run(None,{'pixel_values':((a-[.485,.456,.406])/[.229,.224,.225]).transpose(2,0,1)[None].astype('f')})[0][0]
 z=np.asarray(Image.fromarray(z).resize(im.size));z=np.clip((z-np.percentile(z,3))/(np.percentile(z,97)-np.percentile(z,3)),0,1)
 a=np.array(im);p=np.pad(a,((0,0),(112,112),(0,0)),mode='reflect')
 mask=(z-minimum_filter(z,9)>.15)
 b=l.run(None,{'image':p.transpose(2,0,1)[None].astype('f')/255,'mask':np.pad(maximum_filter(mask,3),((0,0),(112,112)))[None,None].astype('f')})[0][0].transpose(1,2,0)[:,112:400].clip(0,255).astype('uint8')

 if k in [1,3,7]:
  z[:95]*=np.clip((np.arange(95)[:,None]-38)/57,0,1)
 Image.fromarray((z*255).astype('uint8')).save(out/f'd{k:02}.png')
 Image.fromarray(b).save(out/f'b{k:02}.jpg',quality=97)
 print(k,flush=True)
