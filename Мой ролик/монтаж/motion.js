const el=x=>document.getElementById(x),layer=el('hud'),sub=el('subs'),cv=el('depth'),ctx=cv.getContext('2d')
const fit=(x,y,n,s,col=paper,w=730,anchor='middle',font='Sport')=>{
 let size=Math.min(n,w/Math.max(1,String(s).length)/(font=='Atlas'?.78:.58))
 return '<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+col+'" text-anchor="'+anchor+'" font-family="'+font+'">'+s+'</text>'
}
const rule=(x,y,w,h,c=gold)=>rect(x,y,w,h,c)
const pulse=u=>Math.sin(Math.PI*clamp(u))
function starMark(x,y,r){return star(x,y,r)}
const plate=(x,y,w,h)=>rect(x+3,y+10,w,h,'#09233a33',6)+rect(x,y,w,h,navy,6)+rule(x,y,10,h,scarlet)
const easing=t=>clamp(1-Math.exp(-7*Math.max(0,t))*Math.cos(8*Math.max(0,t)))
let cache=null
function depthView(s,u){
 const W=720,H=1280,N=W*H
 if(cache?.shot!==s){
  const ims=[s.im,...s.depth].map(el)
  if(ims.some(a=>!a.complete||!a.naturalWidth))return false
  let [orig,dep,back]=ims.map(a=>{ctx.drawImage(a,0,0,W,H);return ctx.getImageData(0,0,W,H)})
  let planes=[[],[],[],[]]
  for(let i=0;i<N;i++)planes[dep.data[i*4]>>6].push(i)
  cache={shot:s,planes:planes.map(p=>Uint32Array.from(p)),dep:dep.data,orig:new Uint32Array(orig.data.buffer),back:new Uint32Array(back.data.buffer),out:ctx.createImageData(W,H)}
 }
 const {planes,dep,orig,back,out}=cache,buf=new Uint32Array(out.data.buffer)
 buf.set(back)
 let dx=(2*u-1)*(s.kind=='01'?7:12)
 for(const p of planes)for(let k=0;k<p.length;k++){
  const i=p[k],off=Math.round(dx*dep[4*i]/255)
  buf[i+off]=orig[i]
 }
 ctx.putImageData(out,0,0);return true
}
const worldMap=el('stadium')
worldMap.innerHTML='<g>'+field+'</g>'
const originalMap=mapView
mapView=(cam,body)=>{
 if(body!==field)return originalMap(cam,body)
 worldMap.style.display='block'
 worldMap.firstChild.setAttribute('transform','translate(540 820) scale('+(1080/cam.width)+') translate('+(-cam.x)+' '+(-cam.y)+')')
 return ''
}
let current=null
function media(s,t){
 let obj=null,trans='',u=t/s.d,move=(2*u-1)*.72+.28*(2*smooth(u)-1)
 if(s.im){
  let id=s.im
  if(s.v)id=t<s.t0?s.a:t<s.t0+s.vd?'wrap'+s.v.slice(1):s.z
  obj=el(id)
  if(s.depth&&depthView(s,u))obj=cv
  let amp=s.d<.4?0:s.v?58:86
  let x=amp*move,y=-move*amp*.95,scale=1+amp/480
  if(s.kind=='04'){scale=936/540;x=-((322+270)-468)*1080/540;y=-(76+480-832)*1080/540+58*move}
  if(s.kind=='09'){scale=936/675;x=193-14*move;y=-307+35*move}
  if(s.kind=='27'){scale=1.55;y=-440+58*move}
  if(s.kind=='25'&&s.repeat){scale=1.5;y=365;x=-65*move}
  if(s.kind=='08'||s.kind=='11'||s.kind=='13'){scale=1.12;x=-54*move;y=78*move}
  if(s.kind=='30'){scale=1.12;x=-35*move;y=-65}
  if(s.kind=='24'){x=32*move;y=-98-76*move;scale=1.19}
  if(s.kind=='01'){scale=1.03;y=23*move;x=14*move}
  trans='translate('+x+'px,'+y+'px) scale('+scale+')'
 }
 if(obj!==current){if(current)current.style.opacity=0;current=obj;if(obj)obj.style.opacity=1}
 if(obj)obj.style.transform=trans
}
const stamp=(who,where,colour=gold)=>plate(58,264,370,135)+fit(85,314,35,who,ice,319,'start')+fit(85,374,55,where,colour,322,'start')
function counter(value,t){
 let [a,b]=value.split('/')
 return plate(57,261,321,135)+rule(77,389,45+238*((t*.44)%1),4,gold)+fit(95,332,64,a,gold,108,'start','Atlas')+fit(209,330,55,'/',ice)+fit(250,332,64,b,paper,114,'start','Atlas')+fit(217,377,29,'ПАТРОНЫ   /   МИШЕНИ',paper,285)
}
function tag(label,value,y=1090,small=''){
 const h=small?202:155
 return plate(62,y,790,h)+fit(94,y+50,36,label,ice,727,'start')+fit(94,y+123,63,value,paper,725,'start')+(small?fit(94,y+175,36,small,gold,727,'start'):'')
}
function chips(n,full=0,top=1070){
 return repeat(n,i=>at(126+i%4*175,top+Math.floor(i/4)*112,1,rect(0,0,125,94,i<full?gold:navy,4)+rect(8,9,109,9,i<full?navy:scarlet)+repeat(5,j=>rect(15+j*20,27,13,51,i<full?navy:'#5c7285',5))))
}
function target(x,y,count,sz=1){
 return at(x,y,sz,rect(-355,-73,710,146,navy,9)+rect(-344,-61,688,122,paper,3)+repeat(5,i=>circle((i-2)*135,0,45,navy)+(i<count?circle((i-2)*135,0,40,paper):'')))
}
function globe(x,y,size){
 return at(x,y,size,circle(0,0,92,'#a4d5e9')+circle(0,0,81,'#efffff')+repeat(3,i=>'<ellipse rx="'+(22+i*23)+'" ry="78" fill="none" stroke="#408ab6" stroke-width="4"/>')+repeat(3,i=>stroke('M-65 '+(i-1)*40+'q65 24 130 0',blueInk,4))+circle(-30,-36,12,'white')+rect(-18,77,36,39,ice)+rect(-72,110,144,26,gold,4))
}
function ranks(title,rows,t,focus=0,y=632){
 let h=106+rows.length*113
 return plate(62,y,795,h)+fit(102,y+64,44,title,ice,722,'start')+repeat(rows.length,i=>{
 let [name,value]=rows[i],Y=y+89+i*113
 return rect(80,Y,761,104,i===focus?gold:'#203b56',2)+fit(102,Y+69,50,name,i===focus?navy:paper,403,'start')+fit(816,Y+69,55,value,i===focus?navy:paper,288,'end')
 })+rule(84,y+h-9,753,6,'#588297')+rule(84+685*((t*.19)%1),y+h-9,68,6)
}
function finish(b,t,word){
 const n=part+1,fin=part==3,now=word(fin?'подписывайся':'жми'),f=easing(t-now),a=t*1.6
 let h=rect(0,0,1080,1920,navy)+repeat(14,i=>stroke('M-250 '+(i*170+(t*66)%170-740)+'l1550 740','#173955',28))
 if(fin){
 return h+at(460,700+Math.sin(a)*16,1.9+.08*Math.sin(5*t),stroke('M0 65C-13 47 -110 -7 -65 -56Q-33 -86 0 -45Q42 -90 71 -47C103 4 20 57 0 65','none',0,scarlet))+
 fit(462,952,90,'СТАВЬ ЛАЙК',paper,786,'middle','Atlas')+(t>=now?at(462,1080,Math.max(.01,f),rect(-398,-75,796,147,gold,12)+fit(0,26,79,'ПОДПИСЫВАЙСЯ',navy,760,'middle','Atlas')):'')+(t>word('впереди')?fit(460,1260,54,'ВПЕРЕДИ НОВЫЕ ИСТОРИИ',ice):'')
 }
 return h+fit(471,348,57,'ПРОДОЛЖЕНИЕ · ЧАСТЬ '+n,paper,820,'middle','Atlas')+
 (t>=now?at(470,468,Math.max(.01,f),rect(-398,-69,796,138,gold,9)+fit(0,25,72,'ЖМИ НА КНОПКУ',navy,749,'middle','Atlas'))+
 at(540,603+15*Math.sin(5*t),1,stroke('M0 -37V62M-65 3L0 68L65 3',gold,26)):'')+
 rect(363,704,354,618,ice,8)+rect(370,711,340,604,navy)
}
function race(t,u,name1,name2,gap){
 let offset=u*1050,road='',a=341+Math.sin(u*2)*154,b=a-gap
 function y(x){return 894+Math.sin((x+offset)/310)*111}
 for(let i=-40;i<1200;i+=12)road+=(i==-40?'M':'L')+i+' '+y(i)
 const racer=(x,n,who,side)=>at(x,y(x),1,group('rotate(82)',at(0,0,1.26,skier(n,t*5)))+
 stroke('M0 '+side*48+'v'+(side*61),navy,4)+rect(-101,side*138-30,202,60,navy)+fit(0,side*138+14,36,who,n==14?gold:paper,193))
 return rect(0,0,1080,1920,'#c7e4f2')+repeat(28,i=>{
 let x=i*55-offset%55
 return stroke('M'+x+' 1140v-750','#abd2e7',2)+at(x,750+Math.sin((x+offset)/310)*111,1,stroke('M0 -140l-52 144H52Z','none',0,'#5e8eaa'))
 })+stroke(road+'L1200 1920H-50Z','none',0,paper)+stroke(road,navy,124)+stroke(road,'#e1eff8',112)+stroke(road,'#abc8db',5)+racer(a,name1=='Фуркад'?14:2,name1,-1)+racer(b,name2=='Фуркад'?14:1,name2,1)
}
function pathTrace(u){
 const xy=course.slice(0,Math.max(2,Math.round(course.length*clamp(u))))
 return at(393,815,1.21,stroke('M'+course.join('L'),'#fff',52)+stroke('M'+course.join('L'),navy,34)+stroke('M'+xy.join('L'),gold,19)+circle(...xy.at(-1),21,scarlet))
}
function art(b,t,s,total){
 const id=b.id,u=t/b.len,k=s.kind,stage=(a,b)=>a+(b-a)*smooth(u),word=(w,n=0)=>{
 let a=b.w.filter(x=>x[1].toLowerCase().replace(/[^а-яё-]/g,'')===w)
 return a.at(n)?.[0]??b.dt*.46
 },yes=(w,n)=>t>=word(w,n)
 let val='',g='',bg='',v='',header='',foot='',tagY=1080,top='',num=0
 if(k=='end')return finish(b,t,word)
 if(k=='hook'){
  frame(t)
  val=t<clock('empty')?'—/20':'0/20'
  let title=t>=clock('title')
  return counter(val,t)+(t<clock('start')?fit(1008,335,48,'19.03.2017',navy,355,'end','Atlas'):'')
 }
 if(k.startsWith('s')){
  if(['s1','s2','s4','s10','s11'].includes(k)||id=='2-B14')bg=mapView({x:stage(-15,12),y:stage(-17,-31),width:stage(98,72)},field)
  if(k=='s1'){
   let step=blocks.indexOf(b)-2
   let size=[1,1.17,.82,1.04,.96,.93,1][step]
   let offset=(total-blocks[2].start)*28
   bg+=repeat(30,i=>at(115+(i%6)*143+22*Math.sin(total*.68+i),282+((Math.floor(i/6)*240-offset+3600)%1200),size,skier(i,total*4+i)))
   if(step>0)bg+=rect(0,0,1080,1920,'#e1eff8aa')
  }
  if(k=='s3'||k=='s5'||k=='s7'&&id!='2-B14'){
   bg=at(540,867,1.12,at(-540+stage(-28,28)+23*Math.sin(t*.92),-867,1,k=='s3'&&id=='1-B09'&&yes('стоя')?lowering(0):drawProfile(0)))
  }
  if(k=='s6'||k=='s8'||k=='s9'){
   bg=k=='s9'?race(t,u,'Расторгуев','Эдер',182-35*u):race(t,u,k=='s8'?'Лессер':'Бейли','Фуркад',157-98*u)
  }
  svg.innerHTML=bg
  val=part==1?(k=='s4'?'0/20':'—/20'):part==2?(k=='s6'?'0/15':'10/10'):(['s8','s7'].includes(k)?'10/10':'0/0')
 }else{svg.innerHTML=''}
 switch(id){
 case '1-B02':header='КУБОК МИРА   /   БИАТЛОН';v='Мартен Фуркад  ·  № 1';break
 case '1-B03':g=tag(yes('норвегии')?'НОРВЕГИЯ   /   ОСЛО':'ОСЛО',yes('года')?'19 марта 2017':yes('марта')?'19 марта':'19',652,yes('норвегии')?'ХОЛМЕНКОЛЛЕН':'ВОСКРЕСЕНЬЕ');break
 case '1-B03a':{
 let sat=yes('субботу'),fri=yes('пятницу')
 g=ranks('ОСЛО   /   ДВА ФИНИША',[[yes('бё')?'17 марта · Бё':fri?'17 марта':'Пятница','1-е место'],[yes('фуркад')?'Фуркад':'—',yes('вторым')?'2-е место':''],[yes('шипулину')?'18 марта · Шипулин':sat?'18 марта':'Суббота','1-е место'],[yes('фуркад')?'Фуркад':'—',yes('вторым')?'2-е место':'']],t,sat?3:1,530)+rule(84,816,750,7)
 break}
 case '1-B04':g=globe(455,748+45*Math.cos(3*u),2.04);header='ЗАЧЁТ МАСС-СТАРТОВ';v='Малый хрустальный глобус';break
 case '1-B05':g=ranks('ДО ОСЛО   /   ОЧКИ',[[yes('шемпп')?'Шемпп':'Лидер',yes('опережает')?'210':''],[yes('фуркада')?'Фуркад':'—',yes('фуркада')?'188':'']],t);if(yes('двадцать'))g+=tag('ОТРЫВ ШЕМППА','22 очка',1030);break
 case '1-B05a':{
 let jan=yes('январе')
 g=ranks(jan?'ЯНВАРЬ   /   ОБЕРХОФ':'ДЕКАБРЬ   /   НОВЕ-МЕСТО',jan?[[yes('шемпп',1)?'Шемпп':'—','1-й'],[yes('фуркад',1)?'Фуркад':'—',yes('третьим')?'3-й':'']]:[[yes('фуркад')?'Фуркад':'—','1-й'],[yes('шемпп')?'Шемпп':'—','2-й']],t,jan?1:0)
 break}
 case '1-B05b':{
 let a=yes('золото'),f=yes('пятым')
 g=ranks(a?'ХОХФИЛЬЦЕН':'ПОСЛЕ АНТХОЛЬЦА',[['Шемпп',a?'150 + 60':'150'],['Фуркад',f?'148 + 40':'148']],t,a?0:1);header='РАЗРЫВ';v=yes('двадцать')?'22 очка':yes('два')?'2 очка':'До чемпионата мира';break}
 case '1-B06':g=ranks('ОЧКИ                         ОСТАЛСЯ ОСЛО',[['Шемпп','210      —'],['Фуркад',yes('фуркада')?'188      —':'—      —']],t,yes('фуркада')?1:0);break
 case '1-B07':g=pathTrace(u);header='13:30   /   МАСС-СТАРТ';v=yes('пятнадцать')?'15 км   ·   круг 3 км':'Общий старт';break
 case '1-B08':header='МАРТЕН ФУРКАД';v=yes('первая')?'Впереди первая стрельба':'Стартовый номер 1';break
 case '1-B09':g=repeat(4,i=>at(0,0,1,plate(68,456+118*i,780,108)+fit(96,527+118*i,48,i<2?'ЛЁЖА':'СТОЯ',i<2||yes('стоя')?paper:ice,210,'start')+target(575,508+118*i,yes('белым')&&i===0?1:0,.674)));break
 case '1-B10':g=at(477,753,1+.19*u,circle(0,0,240,paper)+circle(0,0,213,navy)+circle(0,0,84,yes('центр')?gold:ice)+rule(-86,-2,172,4,scarlet));header='ЗАЧЁТНАЯ ЗОНА   /   ЛЁЖА';v=yes('четыре')?'Ø 4,5 см':'Центр мишени';break
 case '1-B11':header='ДО ГОНКИ';v=yes('восемь')?'8 магазинов':'Пристрелка';g=yes('словам')?chips(8,Math.min(8,Math.floor((t-word('словам'))*8)),812):rule(96,970,655*smooth(t/4),8);break
 case '1-B12':header=yes('сменил')?'НА ГОНКУ':'НА ПРИСТРЕЛКУ';v=yes('забыл')?'Заряженных — ноль':'4 магазина';tagY=472;g=chips(4,yes('забыл')?0:4,785);if(yes('забыл'))val='0/20';break
 case '1-B13':val='0/20';header='МАРТЕН ФУРКАД';v='Конец первого круга';tagY=462;break
 case '1-B14':val='0/20';header='ПЕРВАЯ ЛЁЖКА';v=k=='06'?'Вход на рубеж':'Коврик № 1';break
 case '1-B15':{
 let judge=yes('судья'),risk=yes('напрямую')
 g=plate(60,613,804,397)+stroke('M187 766H743',ice,6)+repeat(3,i=>at(182+i*278,761,1,(i!=1||judge?circle(0,0,76,i==2?gold:blueInk)+circle(0,-18,20,paper)+rect(-32,8,64,33,paper,14):circle(0,0,66,'#486380'))+fit(0,159,38,['ТРЕНЕР','СУДЬЯ','ФУРКАД'][i],paper,231)))+circle(187+556*smooth(t/word('судья')),975,11,gold)
 header='ПЕРЕДАЧА МАГАЗИНА';v=risk?'Напрямую — риск снятия':'По правилам через судью';break}
 case '1-B16':val='0/20';header='ПЕРВАЯ ЛЁЖКА';v=k=='08'?'Кто поможет?':'Как остаться в гонке?';break
 case '2-B01':val='0/20';header='ЛЕНТА   /   ОСЛО';v='Первая стрельба';tagY=1085;break
 case '2-B02':val='0/20';header='ЛЕНТА   /   ОСЛО   ·   13:37–13:38';v=yes('пуст')?'Четыре пустых магазина':'Первая лёжка';if(yes('пуст'))g=chips(4,0,944);break
 case '2-B03':val='0/20';header='ПЕРВЫЙ СИГНАЛ';v='Нужны патроны';break
 case '2-B04':tagY=1160;val='0/20';header='РЕКОНСТРУКЦИЯ ПО СООБЩЕНИЮ IBU';v=yes('встаёт')?'Повторный сигнал':'Нет реакции';if(yes('четыре'))g=chips(4,0,935);break
 case '2-B05':if(!yes('бросает'))val='0/20';header='ПО ВЕРСИИ ЖУРНАЛА IBU';v=yes('патронов')?'Запас на одну серию':yes('тренер')?'Жан-Поль Жакино':'Тренер сборной Франции';foot=yes('патронов')?'5 выстрелов':yes('тренер')?'Тренер сборной Франции':'';tagY=k=='14'?476:1092;break
 case '2-B06':if(yes('вставляет'))val='5/20';header='ПЕРВАЯ ЛЁЖКА';v=val?'Запас на одну серию':'Как принял магазин — неизвестно';break
 case '2-B07':{
 let t2=word('закрываются'),hits=t>=t2,spent=Math.floor(5*clamp((t-word('пять'))/(t2-word('пять'))))
 val=hits?'0/15':(5-spent)+'/20'
 g=target(460,502,spent,1+.07*pulse(t-t2))
 if(yes('проводит')&&!yes('ждёт'))g+=plate(87,861,340,139)+fit(258,958,74,yes('пяти',-1)?'45+ с':Math.floor(45*smooth((t-word('проводит'))/(word('пяти',-1)-word('проводит'))))+' с',gold,300);header=yes('финского')?'YLE   /   ВСЯ ПОЗИЦИЯ':'ПЕРВАЯ СЕРИЯ';v=yes('сорока')?'Чуть больше 45 секунд':hits?'Пять из пяти':'Пять выстрелов'
 if(yes('ждёт')){header='ОЖИДАНИЕ МАГАЗИНА';v='Длительность неизвестна'}break}
 case '2-B08':val='0/15';g=plate(58,742,398,153)+fit(81,806,52,yes('восемнадцатым')?'18-е место':'Фуркад',gold,350,'start')+fit(81,863,43,yes('двадцати')?'≈ +21 с':'С рубежа',paper,340,'start');if(yes('три'))g+=chips(3,0,1100);break
 case '2-B09':g=tag('ЛЕНТА   /   13:42',yes('километра')?'4,5 км  ·  Бейли впереди':'Погоня',462);break
 case '2-B10':g=tag('ЛЕНТА   /   13:43',yes('восьмой')?'Фуркад  ·  18 → 8':'Фуркад  ·  18-е место',462);break
 case '2-B11':val='0/15';header='ЛЕНТА   /   13:44';v=yes('первым')?'Первым ко второй лёжке':'На подходе к рубежу';if(yes('семнадцать'))foot='Отыграл 17 мест';break
 case '2-B12':val=yes('передаёт')?'15/15':'0/15';header='РЕКОНСТРУКЦИЯ   /   ПО ОПИСАНИЮ ЦИММЕРА';v=k=='21'?'Запас на три серии':'Судья у первого коврика';tagY=443;break
 case '2-B13':val=yes('попаданий')?'10/10':'15/15';g=target(460,502,Math.round(5*smooth((t-word('снова'))/(word('попаданий')-word('снова')))));header='ЛЕНТА   /   13:46';v=yes('попаданий')?'Снова пять из пяти':'Вторая серия';break
 case '2-B14':g=ranks('ПО ХОДУ ГОНКИ',[['Фуркад','']],t,1,698)+(yes('звёздочку')?star(752,842,38):'');if(yes('судья')){header='ПЕРВАЯ ПЕРЕДАЧА';v=yes('засчитают')?'Засчитают ли победу?':'Риск снятия'}break
 case '3-B01':val='10/10';if(k=='s7')g=target(465,502,yes('дважды')?5:0);header='ОСЛО   /   ВТОРАЯ ЛЁЖКА';v=k=='21'?'Передача через судью':'Две чистые серии';tagY=k=='21'?478:1090;break
 case '3-B02':if(k=='s7'){g=ranks('ПО ХОДУ ГОНКИ',[['Фуркад','']],t,1,710)+star(744,845,39);v='Риск снятия';header='ПЕРВАЯ ПЕРЕДАЧА'}else{header=k=='04'?'ДО ГОНКИ':'ПЕРВАЯ ЛЁЖКА   /   ЖУРНАЛ IBU';tagY=475;v=k=='04'?'Четыре пустых магазина':'Магазин бросил тренер'}break
 case '3-B03':g=tag('ЛЕНТА   /   7,5 КМ',yes('трёх')?'Фуркад  ·  ≈ +3 с':'Лидирует Эрик Лессер',474);break
 case '3-B04':val=yes('пять')?'5/5':'10/10';g=target(454,1092,yes('пять')?5:0,.86)+rule(84,1201,157+537*smooth((t-word('уходит'))/1.3),9)+circle(241+537*smooth((t-word('уходит'))/1.3),1205,20,scarlet);break
 case '3-B05':{
 let move=(2*u-1)*.72+.28*(2*smooth(u)-1)
 val=yes('попаданий')?'0/0':'5/5'
 g=at(540+move*32,862-76*move,1.19,rect(-444,-63,888,198,'#eaedf2')+repeat(5,i=>circle((i-2)*171,36,43,'#16191d')+(yes('попаданий')?circle((i-2)*171,36,41+2*pulse((t-word('попаданий'))*3),paper):'')))
 if(yes('тридцати'))g+=plate(66,480,778,147)+repeat(30,i=>circle(100+i%15*51,522+Math.floor(i/15)*62,16,i==0&&yes('только')?gold:ice))
 header='ПОСЛЕДНЯЯ СТОЙКА';v=yes('двадцать')?'Фуркад  ·  20 из 20':yes('попаданий')?'Пять попаданий':'Пять мишеней';break}
 case '3-B06':g=stamp('ФИНИШ','Фуркад')+star(372,345,31);if(yes('жюри'))g+=tag('РЕШЕНИЯ ПОКА НЕТ','Жюри обсуждает бросок',828);break
 case '3-B06a':g=stamp('ФИНИШ','Фуркад')+star(372,344,31);header='15 КМ   /   ВРЕМЯ В ГОНКЕ';v=yes('десятых')?'37:32,2':yes('секунды')?'37:32,—':yes('семь')?'37:—,—':'—:—,—';break
 case '3-B07':g=tag('ЗА СЕРЕБРО   /   14,4 КМ','№ 22   ·   № 13',485);break
 case '3-B08':header='2-е МЕСТО   /   ЛАТВИЯ';v='Андрей Расторгуев';foot=yes('десятых')?'+17,4 с':'Финиш';tagY=k=='27'?1030:990;break
 case '3-B09':g=ranks(yes('глобус')?'ЗАЧЁТ МАСС-СТАРТОВ':'ФИНИШ',[['Фуркад','1   ✱'],['Расторгуев','2'],['Эдер','3']],t,2,639);if(yes('глобус'))g+=globe(464,1176,.85);break
 case '3-B10':g=ranks(yes('сегодня')?'ФИНИШ   /   ОСЛО':'ДО ГОНКИ   /   ЗАЧЁТ',[['Шемпп',yes('двадцатым')?'20-е место':yes('опережал')?'+22 очка':'Лидер']],t,0,782);break
 case '3-B10a':g=ranks('ШЕМПП   /   ПРОМАХИ',Array.from({length:4},(_,i)=>['Рубеж '+(i+1),!i?'0':yes('одному')?'1':'—']),t,Math.min(3,Math.floor(4*u)),553);break
 case '3-B11':g=ranks('ЗАЧЁТ   /   ОЧКИ',[['Шемпп',yes('тридцать')?'231':yes('получает')?'210 + 21':'210'],['Фуркад',yes('фуркад')?'188':'—']],t,yes('фуркад')?1:0);break
 case '3-B12':if(!yes('если'))g=ranks('ЗА ПОБЕДУ',[['Фуркад','+60 очков']],t)
 else g=ranks('ЕСЛИ СНИМУТ',[['Гонка',yes('расторгуев')?'Расторгуев':'—'],['Глобус',yes('шемппу')?'Шемпп':'—']],t,yes('глобус')?1:0)+globe(455+128*smooth(u),1150,.84)
 break
 case '3-B13':g=ranks('РЕШЕНИЕ ЖЮРИ',[['1   Фуркад',yes('штрафа')?'Без штрафа':'']],t)+(!yes('оставило')?star(765,772,32):'');if(yes('журнала'))g+=tag('ПО ВЕРСИИ ЖУРНАЛА IBU','Преимущества не увидели',963);break
 case '3-B14':g=ranks('ИТОГ   /   МАСС-СТАРТЫ',[['Фуркад',yes('восемь')?'248':'188 + 60'],['Шемпп','231']],t,0,678)+globe(451,540+Math.sin(t*2)*11,.8);if(yes('семнадцать'))g+=tag('ОТРЫВ ФУРКАДА','17 очков',1076);break
 case '3-B15':g=tag('ПО СЛОВАМ ФУРКАДА','Симон Шемпп',yes('поблагодарил')?1050:1060,yes('протест')?'Сборная Германии не подала протест':'Сборная Германии');break
 case '3-B16':if(yes('одержал')){header='1-е МЕСТО   /   37:32,2';v='14-я личная победа сезона'}else g=chips(4,0,1040);break
 }
 if(v)g+=tag(header,v,tagY,foot)
 // The moving stripe and the track progress carry still graphics through voice pauses.
 const drift=5*Math.sin(2.4*t)+28*(1-smooth(t/.42))
 g=group('translate(0 '+(drift*(k.startsWith('s')?1:0))+')',g)
 if(val)g+=counter(val,t)
 if(part>1&&total<5)g+=plate(466,261,550,135)+fit(742,317,42,'Вы смотрите часть '+part+' ·',paper,508)+fit(742,367,41,part==2?'Часть 1 — в профиле':'Части 1–2 — в профиле',gold,508)
 return g
}
const idForBoots=b=>b.id=='3-B06'
function show(t){
 let b=blocks.findLast(x=>x.start<=t)||blocks[0],local=t-b.start
 const s=b.shots.findLast(x=>x.s<=local)||b.shots[0],endcard=s.kind==='end'
 worldMap.style.display='none'
 media(s,local-s.s)
 svg.innerHTML=''
 let body=art(b,local,s,t)
 let q=b.caps.findLast(x=>x[0]<=local)
 const skip=endcard||!q||local>b.dt+.07||s.kind=='hook'&&local>=clock('title')
 sub.textContent=skip?'':q[1]
 sub.style.bottom=(idForBoots(b)?648:404)+'px'
 sub.style.fontSize=(skip?72:q[2])+'px'
 sub.style.transform='translateY('+(skip?0:9*(1-smooth((local-q[0])/.18)))+'px)'
 if(!endcard){
  const progress=t/duration
  body+=rule(64,1540,798,6,'#17365288')+rule(64,1540,798*progress,6,gold)
  const pos=b.w.findLastIndex(x=>x[0]<=local)
  let a=b.w[Math.max(0,pos)][0],d=b.w[Math.max(0,pos)+1]?.[0]??b.len
  body+=rule(64,1527,Math.max(3,70*smooth((local-a)/Math.max(.05,d-a))),5,scarlet)
 }
 layer.innerHTML=body
 window.activeBlock=b.id
}
const playhead={t:0}
window.__timelines={root:gsap.timeline({paused:true}).to(playhead,{t:duration,duration,ease:'none',onUpdate:()=>show(playhead.t)})}
show(0)
