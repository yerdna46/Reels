const svg=document.getElementById("screen")
const variant=svg.getAttribute("data-hook")
const {list,end}=schedule(variant,window.wordTimes||{})
const isA=variant==="A"
const clamp=x=>Math.min(1,Math.max(0,x))
const smooth=x=>clamp(x)**2*(3-2*clamp(x))
const lerp=(a,b,u)=>a+(b-a)*u
const text=(x,y,size,value,color=navy,align="middle")=>`<text x="${x}" y="${y}" font-family="Sport" font-size="${size}" fill="${color}" text-anchor="${align}">${value}</text>`
const strip=(y,str,size=58,w=808,x=456)=>rect(x-w/2,y-size-16,w,size+38,navy,9)+text(x,y,size,str,paper)
const disks=(y,hit)=>rect(164,y-57,590,114,navy,8)+rect(175,y-46,568,92,paper,4)+repeat(5,i=>circle(233+i*113,y,37,navy)+(hit?circle(233+i*113,y,32,paper):''))
const mags=(y,n=4,k=1,x=459)=>repeat(n,i=>at(x+(i-1.5)*169*k,y,k,stroke("M-54 0H54V20H49V126H58V142H-58V126H-49V20H-54Z",blueInk,5)+stroke("M-49 20H49M-49 125H49M-34 40V105M34 40V105",blueInk,3)+rect(-59,-4,118,10,scarlet)))
const board=()=>rect(56,262,416,164,navy,8)+rect(56,262,8,164,scarlet)+
 text(151,350,89,"0",paper)+text(254,348,74,"/",ice)+text(356,350,89,"20",paper)+
 text(170,383,22,"патронов в 4",paper)+text(170,410,22,"гоночных магазинах",paper)+
 text(357,383,23,"мишеней",paper)+text(357,410,23,"впереди",paper)
const dateTag=rect(56,262,304,109,navy,7)+rect(56,262,8,109,scarlet)+text(80,310,45,"19.03.2017",paper,"start")+text(81,352,32,"ХОЛМЕНКОЛЛЕН",ice,"start")
const profile=drawProfile(0)
const clock=id=>list.find(s=>s.id===id).time
const groupId=id=>['kit','empty','question','profile'].includes(id)?'profile':['start','follow','lap'].includes(id)?'ski':['targets','range','stadium','measure'].includes(id)?'field':['down'].includes(id)?'down':'final'
function camera(c,u){
 // Кубическая интерполяция Эрмита, общие касательные на стыках.
 const point=j=>list[c.i+j]&&groupId(list[c.i+j].id)===groupId(c.id)?list[c.i+j]:null
 const a=point(-1),b=point(1),d=point(2)
 function value(k){
 if(!b)return c[k]
 const dt=b.time-c.time
 const m=a?(b[k]-a[k])*dt/(b.time-a.time):0,n=d?(d[k]-c[k])*dt/(d.time-c.time):0
 return lerp(c[k],b[k],smooth(u))+u*(1-u)*((1-u)*m-u*n)
 }
 return {x:value('x'),y:value('y'),width:value('width')}
}
function mapView(cam,body){
 return group('translate(540 820) scale('+(1080/cam.width)+') translate('+(-cam.x)+' '+(-cam.y)+')',body)
}
function star(x,y,r){return repeat(4,i=>group('translate('+x+' '+y+') rotate('+45*i+')',rect(-r,-r*.12,2*r,.24*r,gold)))}
function podium(id,u){
 const final=id==="star",result=id==="result"||final
 if(["mark","timing","intro"].includes(id))return rect(61,702,792,164,navy,12)+rect(101,777,531,18,paper)+(id==="timing"?"":star(756,783,54))+(id==="intro"?mags(960,4,.83):"")
 return at(455,830,1,
 rect(-402,-347,804,692,navy,14)+
 at(0,-267,.74,mags(0,4,1,0).replaceAll(blueInk,ice).replaceAll(scarlet,ice))+
 text(0,-73,66,"ЧЕТЫРЕ ПУСТЫХ МАГАЗИНА.",paper)+
 (result?at(-459,12,1,disks(0,true))+text(0,157,83,"ПЯТЬ ИЗ ПЯТИ.",paper):"")+
 (final?text(-47,282,87,"ЗВЁЗДОЧКА.",paper)+star(255,249,42):""))
}
function skiing(t,cam,id,u){
 const seconds=t-clock("start"), advance=seconds*3.25,body=[]
 const zoom=smooth((t-clock("follow"))/1.58)

 const center=lerp(1.47,-1.23,zoom)
 body.push(rect(-40,-80,80,170,"#e9f4fb"))
 for(let j=-10;j<=10;j++){
 body.push(stroke("M"+j*1.6+" -60v100","#c4dbe9",2))
 }
 body.push(rect(-30,9,60,.29,scarlet))
 for(let i=0;i<30;i++){
 const x=(i%6-2.5)*2.46,y=(Math.floor(i/6)-2)*3.45-advance
 const a=i===14?1:1-smooth(zoom*3)
 if(a<=0)continue
 body.push(at(x+.09*Math.sin(t*6+i),y,.012,skier(i,seconds*6+i*.35),a))
 }
 let html=mapView({...cam,x:center,y:-advance},body.join(""))
 if(id==="lap"){
 const coords=course.slice(0,Math.max(2,Math.ceil(course.length*smooth(u))))
 html+=rect(66,1042,788,298,navy,10)+at(411,1167,.53,stroke("M"+course.join("L"),"#638298",3)+stroke("M"+coords.join("L"),ice,5)+circle(...coords.at(-1),11,scarlet))+text(92,1096,33,"3 КМ",paper,"start")
 }
 return html
}
function lowering(v){
 const f=smooth(v), hip=[lerp(281,180,f),lerp(813,1001,f)],neck=[lerp(356,475,f),lerp(493,855,f)]
 const arm=[lerp(493,627,f),lerp(660,1023,f)]
 const limb=(d,col,w)=>stroke('M'+d.join('L'),col,w)
 return rect(0,0,1080,1920,"#c5e8fb")+stroke('M0 776L250 625 510 690 895 515 1080 581V1050H0Z','none',0,'#83adc5')+
 repeat(36,j=>at(j*32,913,.65+Math.cos(j*7)*.22,stroke('M0 -300L-44 -139 -26 -151 -88 0H88L26 -151 44 -139Z','none',0,'#31546b')))+
 rect(0,884,1080,1100,paper)+rect(0,1051,873,31,scarlet)+
 '<g data-person="kneel">'+limb([[-62,1010],[256,1012],hip],"#0babc6",82)+
 limb([hip,neck],gold,141)+limb([neck,arm,[740,lerp(675,820,f)]],"#12aac6",62)+
 circle(neck[0]+64,neck[1]-73,79,navy)+rect(neck[0]-12,neck[1]-110,154,29,paper,7)+
 limb([[neck[0]+30,neck[1]+35],[749,lerp(666,811,f)]],'#17558a',40)+limb([[736,lerp(663,808,f)],[1070,lerp(750,791,f)]],navy,14)+
 limb([neck,[lerp(233,341,f),lerp(715,1010,f)],[534,lerp(590,819,f)]],"#0caccb",70)+circle(534,lerp(590,819,f),39,navy)+'</g>'
}
function frame(t){
 const c=list.filter(s=>s.time<=t).at(-1)||list[0],id=c.id
 const u=clamp((t-c.time)/((list[c.i+1]?.time??end)-c.time))
 const cam=camera(c,u),scene=groupId(id)
 let body="",hud="",note="Схема условная",cap=c.caption
 if(scene==="field"||scene==="final"){
 if(id==="targets"&&c.i===2){
 const pan=smooth((u-.58)/.42)
 cam.y+=pan*50
 cam.width+=Math.sin(Math.PI*pan)*22
 }
 body=mapView(cam,field)
 if(id==="targets"){
 const n=Math.min(5,1+Math.floor(t*1.9))
 if(c.i!==2||u<.6){
 hud+=at(540,817,.75+.25*smooth(t/2),at(-459,0,1,disks(0,n===5)))+
 strip(673,n===5?cap:"5 ВЫСТРЕЛОВ",85,543,540)+repeat(5,i=>rect(291+i*102,919,90,17,i<n?scarlet:"#9db5c8",3))
 }
 note="Щит увеличен · расстановка условная"
 }else if(id==="range"||id==="measure"){
 const z=1080/cam.width,y1=820+(-50-cam.y)*z,y2=y1+50*z
 const p=id==="measure"?smooth(2*u):0
 hud+=at(540,y1-65,.78,at(-459,0,1,disks(0,false)))+
 stroke('M540 '+y1+'V'+lerp(y1,y2,p),blueInk,5)+
 (p>0?stroke('M493 '+y1+'h94M493 '+y2+'h94',blueInk,4):'')+
 strip(851,cap,78,id==="range"?441:243,540)
 note="Щит увеличен · расстановка условная"
 }else if(scene==="final"){
 hud+=podium(id,u)
 if(cap)hud+=strip(584,cap,53)
 }else hud+=strip(825,cap,57)
 }else if(scene==="ski"){
 body=skiing(t,cam,id,u)
 hud+=strip(337,cap,45,462,694)
 note=id==="lap"?"Трасса · замер по рисунку Г1":"Расстановка условная"
 }else if(scene==="down"){
 body=lowering((t-clock("down"))/(clock("profile")-clock("down")))
 hud+=strip(1251,cap)
 note="Поза и профиль условны"
 }else{
 body=mapView(cam,'<g transform="scale(.00125)" data-person="prone">'+profile+'</g>')
 if(id==="profile")hud+=strip(1247,cap)
 else {
 const x=540+(.61-cam.x)*1080/cam.width,y=820+(1.1025-cam.y)*1080/cam.width
 const n=id==="kit"&&isA?Math.min(4,1+Math.floor(u*6)):4
 hud+=stroke(`M${x} ${y}L581 1061H712V1100`,blueInk,3)+circle(x,y,7,blueInk)+mags(1108,n,.85)+text(456,1313,69,cap,blueInk)
 if(id==="question")hud+=at(758,336,.7,at(-459,0,1,disks(0,false)))
 }
 note="Профиль условный"+(id==="profile"?"":" · магазины увеличены")
 }
 const title=["title","star","result"].includes(id)
 if(!title){
 hud+=(id==="empty"||id==="question"?board():dateTag.replace("19.03.2017","19.03.2017".slice(0,Math.min(10,1+Math.floor(t*13)))))
 hud+=strip(1466,c.voice,Math.min(62,Math.floor(1420/c.voice.length)))+rect(79,1500,756,51,paper,6)+text(457,1536,27,note)
 }
 svg.innerHTML=body+hud
}
const playhead={t:0}
window.__timelines={range:gsap.timeline({paused:true}).to(playhead,{t:end,duration:end,ease:"none",onUpdate:()=>frame(playhead.t)})}
frame(0)
