// Три экспозиции одного ключа. Время таймлайна здесь переключает стили.
const key = {part:1, hook:"A",block:"B01", word:"пусты", people:1, rounds:0, targets:20}
function frame(t){
 const s=Math.max(0,Math.min(2,Math.floor(t))), tech=s===1, print=s===2
 const [font,...colors]=styles[s].split(" ")
 const [sky,haze,far,mid,pine,ink,accent,snow,shade,red,cyan,yellow,blue]=colors.map(x=>"#"+x)
 const dark=tech?"#061523":ink,white="#fff",edge=tech?"#75dcf5":print?dark:"none"
 let seed=812
 function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 const path=(d,c,stroke="none",w=1)=>'<path d="'+d+'" fill="'+c+'" stroke="'+stroke+'" stroke-width="'+w+'" vector-effect="non-scaling-stroke"/>'
 const line=(d,c,w)=>path(d,"none",c,w)
 const box=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
 const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
 const label=(x,y,z,str,c=ink,a="start",spacing=0)=>`<text x="${x}" y="${y}" font-family="${font}" font-size="${z}" text-anchor="${a}" letter-spacing="${spacing}" fill="${c}">${str}</text>`
 const shape=(d,c)=>path(d,c,edge,tech?2:3)
 const world=drawProfile(t)
 const camera={x:.675,y:1.025,ppm:800}
 document.getElementById("screen").innerHTML=`<g transform="translate(540 820) scale(${camera.ppm}) translate(${-camera.x} ${-camera.y})"><g transform="scale(.00125)">${world}</g></g>`+
 box(56,262,print?375:322,153,dark,tech?0:8)+box(56,262,8,153,red)+
 label(85,303,print?21:24,"ПАТРОНЫ / МИШЕНИ",white)+
 label(82,393,87,key.rounds+" / "+key.targets,white)+
 box(56,415,print?375:322,110,tech?dark:snow,3)+
 label(76,462,29,"ХОЛМЕНКОЛЛЕН",tech?white:dark,"start",2)+
 label(76,505,28,"19.03.2017",tech?white:dark,"start",2)+
 line("M488 882L555 1087H788V1133",accent,3)+dot(488,882,8,accent)+
 repeat(4,i=>`<g transform="translate(${107+187*i} 1142)">`+
 path("M8 0H117V26H110V133H120V151H0V133H9V26H2V0Z","none",ink,5)+line("M7 25H112M8 132H112",ink,4)+box(0,-3,120,11,red)+line("M23 45V111M96 45V111",accent,3)+"</g>")+
 label(445,1370,print?46:54,"4 МАГАЗИНА",ink,"middle",5)+
 label(445,1485,print?107:123,"ПУСТЫ",accent,"middle",4)+
 label(445,1545,24,"Профиль условный · магазины увеличены",ink,"middle")
}
const state={t:0}
window.__timelines={range:gsap.timeline({paused:true}).to(state,{t:3,duration:3,ease:"none",onUpdate:()=>frame(state.t)})}
frame(0)
