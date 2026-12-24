// Три экспозиции одного ключа. Время таймлайна здесь переключает стили.
const key = {part:1, hook:"A",block:"B01", word:"пусты", people:1, rounds:0, targets:20}
const styles = [
 "Sport c5e8fb f9fdff 93b9ce 56829b 25495e 102338 087bb0 f5faff c6deec ed4133 0bb3ce ffcb23 1355b8",
 "Atlas 082035 103750 144862 206182 113148 c9f5ff 54ecd9 0b2a41 20516b ff5856 0bb9d2 ffd34b 2879de",
 "Print f6dda5 fff1c7 dca46d 968466 245350 202f32 ac3423 fff4d9 e5cda2 ce3822 189893 f5ae19 17558a"
]
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join("")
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
 function forest(y,size,c){
 return repeat(64,i=>{
 let x=i*23-180,h=size*(.35+.7*rand()),b=y+Math.sin(x*.009)*29
 return `<g transform="translate(${x} ${b}) scale(${h/100})">`+path("M0 -100L-10 -66 -6 -68 -18 -42 -11 -46 -24 -20 -17 -23 -30 0H30L16 -23 23 -20 11 -46 18 -42 6 -68 10 -66Z",c,tech?mid:"none",.9)+path("M0 -99L-10 -66 -5 -70 -18 -42 -10 -46 -24 -20 -17 -23 -30 0 -7 -8 0 -2",haze+"44")+"</g>"
 })
 }
 // Условный профиль. 1 единица внешней группы = метр. Детали рисунка в тысячных долях 1,25 м.
 const world=`<defs>
 <linearGradient id="sky" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset="1" stop-color="${haze}"/></linearGradient>
 <linearGradient id="ice" x2="0" y2="1"><stop stop-color="${snow}"/><stop offset="1" stop-color="${shade}"/></linearGradient>
 <pattern id="mesh" width="9" height="8" patternUnits="userSpaceOnUse"><path d="M0 0L9 8M9 0L0 8" stroke="#741930" opacity=".6"/></pattern>
 <pattern id="grain" width="240" height="240" patternUnits="userSpaceOnUse">${repeat(tech?0:print?1600:390,()=>dot(rand()*240,rand()*240,rand()*1.7,dark))}</pattern>
 <pattern id="grid" width="80" height="80" patternUnits="userSpaceOnUse"><path d="M80 0H0V80 M35 40h10M40 35v10" opacity=".38" stroke="${ink}" fill="none"/></pattern>
 <pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M0 8L8 0" stroke="${ink}" stroke-width="2"/></pattern></defs>`+
 box(-2000,-900,4600,1680,"url(#sky)")+
 dot(836,366,140,tech?"url(#hatch)":print?"#e35e32":"#fffaf0")+
 path("M-300 440L15 520 230 446 342 462 530 389 641 410 780 462 1120 305 1400 460V810H-300Z",far)+
 path("M-200 580L110 464 231 509 380 520 570 561 880 425 1100 475 1440 380V820H-200Z",mid)+
 forest(599,116,mid)+forest(668,177,pine)+
 box(671,555,560,99,dark)+box(653,541,534,16,snow)+box(665,557,555,8,mid)+
 repeat(17,i=>box(690+i*28,578,20,31,i%4===0?yellow:far))+
 path("M-300 617Q130 552 612 677L1300 575V920H-300Z",shade)+
 path("M-300 720Q210 642 630 703L1340 625V980H-300Z",snow)+
 repeat(5,i=>{let x=570+147*i,y=637-i*10;return line(`M${x} ${y}v147`,mid,3)+path(`M${x} ${y}l-53 -9 -27 6 80 22Z`,red)})+
 box(-2000,896,4600,2600,"url(#ice)")+
 repeat(90,()=>{let x=rand()*1400-200,y=928+rand()*1160;return path(`M${x} ${y}l${rand()*180} -6 -43 6Z`,tech?mid:white)})+
 path("M-200 979H861L1130 1034 88 1057 -200 1042Z",shade)+
 box(-1200,961,2071,32,red,6)+box(-1200,961,2071,32,"url(#mesh)")+
 line("M-200 992H870",dark,4)+
 // Одна фигура на локтях, детали по «Как это выглядело», 01–02.
 shape("M355 752Q478 754 515 820L608 942 790 861 815 901 641 967H548L421 834Z",cyan)+
 path("M490 808L584 936 625 963H557L458 838Z",dark)+
 shape("M-182 929Q20 804 218 738Q314 699 391 751L439 819Q363 919 126 962H-182Z",yellow)+
 path("M-120 926L160 878 288 911 138 963H-120Z","#e49619")+
 path("M284 740L361 716 413 785 386 825 348 791Z",dark)+
 shape("M347 744L378 694Q354 617 405 578Q477 534 534 604L549 665 562 693 546 700 538 738Q533 754 491 747L443 735 415 779Z",dark)+
 path("M367 628Q394 561 471 571L519 600 381 668Z",pine)+
 shape("M368 655L514 592 538 619 379 693Z",white)+
 shape("M395 630L475 578 523 592 538 618 475 622 435 647Z",blue)+
 path("M449 604L480 585 519 596 526 613 475 615Z",red)+
 path("M462 604L487 588 510 595Z",yellow)+
 // Ствол и приклад
 shape("M329 753L464 775 514 751 761 793 759 839 518 802 491 837 457 828 459 802 321 786Z",blue)+
 path("M350 765L443 781 441 788 348 778Z",dark)+
 shape("M487 796L523 801 503 856 474 840Z","#a05029")+
 line("M544 763L1140 845",dark,15)+line("M544 759L1140 841",mid,3)+
 shape("M521 720H580V746H562V772H536V745H521Z",dark)+
 box(518,718,12,34,mid)+box(586,791,76,15,red)+box(683,806,32,12,yellow)+
 shape("M965 817L970 782 962 778 966 761 1003 766 1001 782 990 784 984 823Z",dark)+
 path("M973 769L995 772 994 777 972 774Z",snow)+
 shape("M743 877L755 837 785 827 795 808Q810 799 809 820L803 835 841 815Q863 819 844 840L798 882 780 900Z",dark)+
 line("M749 868L786 888",red,8)+
 shape("M311 729Q350 717 382 775L241 926Q210 966 164 960L89 951Q68 920 111 876Z",dark)+
 shape("M184 820L265 889 204 953Q111 987 105 926L107 874Z",cyan)+
 path("M141 851L203 798 215 807 154 866Z",white)+
 shape("M113 908Q126 873 168 872L375 851 391 917 197 961Q104 980 113 908Z",cyan)+
 path("M194 939L365 892 386 919 198 960 150 959Z",blue)+
 shape("M339 847L389 839 423 814 464 826 489 849 477 882 432 884 385 919 347 925Z",dark)+
 line("M368 850L379 918",red,12)+line("M427 833L467 854M421 847L460 867",mid,3)+
 shape("M467 833L506 841 493 899 453 891Z",dark)+line("M467 834L507 843",red,6)+
 (tech?box(-300,-400,2000,3000,"url(#grid)"):'<g opacity="'+(print?.18:.08)+'">'+box(-300,-400,2000,3000,"url(#grain)")+'</g>')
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
