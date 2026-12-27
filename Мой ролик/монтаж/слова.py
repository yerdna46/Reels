from pathlib import Path
import json,re,difflib,os,sys,numpy as np
from PIL import ImageFont
p=Path(__file__).resolve().parent
r=p.parent
src=Path(os.environ.get('ASR_DIR','/workspace/scratch/asrblocks'))
meta=json.loads((p/'блоки.json').read_text())
scripts=dict(re.findall(r'### (\S+)\s+([^\n]+)',(r/'Текст для озвучки.md').read_text()))
scripts['1-B01']=' '.join(re.findall('^> (.+)',(r/'Крючок.md').read_text(),re.M)[:2])
font=ImageFont.truetype(str(r/'схема'/'OpenSans-CondBold.ttf'),80)
def norm(w):return re.sub('[^0-9а-я]','',w.lower().replace('ё','е'))
def align(words,asr,m):
 a=[v for v in asr if norm(v['text'])]
 dt=m['dt']
 times=[max(.0,min(dt-.05,(v['start']-m['trim'])*m['scale'])) for v in a]+[dt-.06]
 vals=[]
 for op,i,j,k,l in difflib.SequenceMatcher(None,list(map(norm,words)),[norm(x['text']) for x in a],autojunk=False).get_opcodes():
  if i==j:continue
  if j-i==l-k:vals+=times[k:l];continue
  left=times[k] if k<l else (times[k-1]+times[k])/2 if k else 0
  weights=np.array([max(2,len(norm(w))) for w in words[i:j]])
  vals.extend((left+(times[l]-left)*np.r_[0,np.cumsum(weights[:-1])]/weights.sum()).tolist())
 for i in range(len(vals)-1,-1,-1):vals[i]=min(vals[i],vals[i+1]-.06 if i+1<len(vals) else dt-.1)
 return [round(max(x,0),3) for x in vals]
def caption(w,t):
 # Dynamic programming, grouping only script words.
 n=len(w);dp={0:(0,[])}
 for j in range(2,n+1):
  cand=[]
  for k in (2,3,4):
   if j-k not in dp:continue
   v,arr=dp[j-k];line=' '.join(w[j-k:j]);wide=font.getlength(line)
   cost=v+1+max(0,(wide-770)/100)**2+(.6 if k==2 else 0)+(3 if norm(w[j-1]) in ['в','на','об','из','и','к','по','у','до','о','с','а','за','во','со','под','от','но'] else 0)+sum(2 for q in w[j-k:j-1] if q[-1] in '.?!')
   cand.append((cost,arr+[(j-k,line,wide)]))
  if cand:dp[j]=min(cand)
 rows=dp[n][1];result=[]
 while rows:
  i,a,width=rows.pop(0)
  if rows and (not rows[0][1].startswith('Вернёмся')) and (a[-1] not in '.?!' or t[rows[0][0]]-t[i]<.8):
   _,b,bw=rows.pop(0);a+='\n'+b;width=max(width,bw)
  result.append([t[i],a,min(82,int(80*785/width))])
 return result
parts={a:[] for a in '123'}
for bid,m in sorted(meta.items()):
 w=[]
 for token in scripts[bid].replace('́','').split():
  if norm(token):w.append(token)
  elif w:w[-1]+=' '+token
 f=src/bid/'transcript.json'
 if f.exists():
  raw=json.loads(f.read_text());t=align(w,raw,m)
 elif '--draft' in sys.argv:t=list(np.linspace(.05,m['dt']-.35,len(w)))
 else:raise FileNotFoundError(f)
 caps=caption(w,t)
 if bid=='1-B01':
  cuts=[0,w.index('Гоночных'),w.index('Заряженных?'),w.index('На'),w.index('«Четыре')]
  caps=sum([caption(w[a:b],t[a:b]) for a,b in zip(cuts,cuts[1:])],[])
  j=w.index('Заряженных?')
  caps=[q for q in caps if q[0]!=t[j]]
  caps.append([t[j+1],'Заряженных? Ноль.',82]);caps.sort()
 b={'id':bid,'start':m['start'],'dt':m['dt'],'w':list(zip(t,w)),'caps':caps}
 parts[bid[0]].append(b)
 print(bid,' '.join(f'{a:.2f} {v}' for a,v in b['w']))
for i,blocks in parts.items():(p/'тайминг'/(i+'.json')).write_text(json.dumps(blocks,ensure_ascii=False,indent=1))
