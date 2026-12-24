// Метры. «Досье», Места и геометрия, Т1, Т2, 10. Условное начало на линии огня.
// Интервал дорожек условный, 96 м между ориентирами Г1 не доказывают ширину рубежа.
const range={fire:0,target:-50,prone:.045,standing:.115,lanes:30,pitch:3.2}
// Г1, замер по рисунку из досье, x на север, y на восток.
const lap=[[0,0],[-50,175],[90,65],[260,0],[345,-90],[330,-185],[290,-120],[185,15],[180,145],[320,100],[220,5],[50,90],[5,270],[-155,205],[-205,125],[-145,70],[-10,0],[35,-70],[120,-25]]
function samplePath(path){
 const result=[path[0]]
 for(let i=1;i<path.length;i++){
 const [x,y]=path[i-1],dx=path[i][0]-x,dy=path[i][1]-y
 const steps=Math.max(1,Math.round(Math.hypot(dx,dy)/2.5))
 for(let j=1;j<=steps;j++)result.push([x+dx*j/steps,y+dy*j/steps])
 }
 return result
}
const course=samplePath(lap), startPath=samplePath([[0,0],[0,-25]])
const navy='#102338',blueInk='#087bb0',scarlet='#ed4133',paper='#f7fbff',ice='#aee5ff',gold='#ffc42b'
const rect=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
const circle=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const stroke=(d,c,w,fill='none')=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="${fill}" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`
const group=(tr,body,opacity=1)=>`<g transform="${tr}" opacity="${opacity}">${body}</g>`
const at=(x,y,k,body,alpha=1)=>group(`translate(${x} ${y}) scale(${k})`,body,alpha)
function stadium(){
 let seed=2017
 const rnd=()=> (seed=seed*16807%2147483647)/2147483647
 const tree='<g id="fir">'+stroke("M0 0L6 -6 3.2 1Z","none",0,"#85a8bf88")+repeat(3,j=>group('rotate('+j*23+') scale('+(1-.27*j)+')',stroke('M0 -3L.55 -1 2.2 -2.1 1.1 -.4 3 0 1 .6 2 2.3 .4 1 0 3 -.6 1 -2 2 -.9 .4 -3 0 -1 -.5 -2 -2 -.4 -1Z','none',0,['#22435b','#39667a','#6991a0'][j])+stroke('M0 -3L0 0 -2 -2 -.4 -1Z','none',0,paper)))+'</g>'
 return '<defs>'+tree+'<pattern id="pack" width="6" height="6" patternUnits="userSpaceOnUse">'+rect(0,0,6,6,'#eff7fc')+repeat(54,()=>stroke('M'+rnd()*6+' '+rnd()*6+'l.12 -.04','#c2dae8',1.4))+'</pattern><pattern id="mat" width=".07" height=".07" patternUnits="userSpaceOnUse">'+rect(0,0,.07,.07,scarlet)+stroke('M0 0L.07 .07M.07 0L0 .07','#ad352c',.7)+'</pattern></defs>'+
 rect(-190,-210,380,400,'url(#pack)')+
 stroke('M-150 -200H150V-82Q100 -50 24 -61T-150 -54Z','none',0,'#b1cfde')+
 repeat(420,i=>at(rnd()*180-90,-61-rnd()*76,.6+rnd(),'<use href="#fir"/>'))+
 repeat(3,i=>at(-54+38*i,-70+i%2*4,1,rect(1,-2,31,9,'#7395ac')+rect(0,0,31,8,navy)+rect(0,.3,31,4,paper)+repeat(18,j=>rect(.6+1.68*j,6,1,1,ice))))+
 repeat(2,i=>at(i?62:-72,0,1,repeat(45,j=>at(rnd()*13,-55+rnd()*100,.6+rnd(),'<use href="#fir"/>'))))+
 rect(-49,-54,95,3,navy)+rect(-49,-54,95,1.8,'#7393a6')+
 rect(-49,0,96,3.8,'#cfdfeb')+rect(-49,0,96,.22,'#95b1c6')+
 repeat(range.lanes,i=>{
 let x=(i-15)*range.pitch
 return at(x,0,1,
 rect(-.95,0,1.9,2.4,'url(#mat)')+
 rect(-1.28,-50.5,2.56,1,navy,.1)+rect(-1.2,-50.44,2.4,.88,paper)+
 repeat(5,j=>circle(-.92+j*.46,-50,.15,navy))+
 repeat(4,j=>at(-1.58,-9-11*j,1,stroke('M0 0l1.5 -1.6','#a3c2d5',2)+circle(0,0,.09,navy)+stroke('M0 0l-.64 -.22 .1 .37Z','none',0,scarlet)))+
 stroke('M-1.6 0v-50','#b8d2df',1.2))
 })+
 repeat(10,i=>stroke('M-90 '+(7+i*1.1)+'Q25 '+(9+i*1.1)+' 53 '+(4+i*1.1)+'T110 -42','#ccdfeb',2))+
 repeat(2,i=>at(-46,23+i*13,1,rect(0,0,91,9,navy)+repeat(8,j=>rect(.3,.25+j*1.08,90.4,.7,j%2?'#8aafc7':'#daeaf5'))+repeat(8,j=>rect(5+11*j,0,1,9,paper))))
}
const field=stadium()
function skier(i,phase){
 const suit=i===14?'#0caccb':['#24539d','#ef5042','#274761','#39a6ac'][i%4],bib=i===14?gold:paper
 const p=Math.sin(phase)
 const limb=(d,c,w)=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`
 return '<g data-person="ski">'+
 repeat(2,j=>{let a=j?1:-1,z=a*p
 return group('rotate('+a*(4+z*3)+' 0 24)',limb('M'+a*13+' -42v160',navy,4)+limb('M'+a*13+' 94v18',scarlet,3))+
 limb(`M${a*7} 19l${a*9} ${18+z*10}l${a*5} 24`,suit,12)+
 limb(`M${a*16} -16l${a*17} 16L${a*35} ${z*25-22}`,suit,10)+
 limb(`M${a*35} ${z*25-22}l${a*13} 88`,navy,2)+circle(a*35,z*25-22,5,navy)})+
 rect(-20,-26,40,52,bib,10)+rect(-19,12,38,7,scarlet)+limb('M-17 20L19 -46',navy,6)+limb('M-17 20L4 -17','#17558a',10)+circle(0,-32,15,navy)+rect(-15,-36,30,6,paper,2)+'</g>'
}
