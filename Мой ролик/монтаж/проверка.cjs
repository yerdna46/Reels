const puppeteer=require("puppeteer-core");
(async()=>{
let br=await puppeteer.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--allow-file-access-from-files']})
try{
for(let n of '123'){
 let p=await br.newPage();p.on('pageerror',e=>console.log(e.message,e.stack.slice(0,200)))
 await p.goto('http://127.0.0.1:8123/'+n+'/index.html')
 console.log(n,await p.evaluate(async()=>{
 await document.fonts.ready
 window.saved=depthView;depthView=()=>false
 let errs={},count=0,last='',still=0
 for(let t=0;t<duration;t+=.33){
 show(t)
 let motion=current?.style.transform||worldMap.style.display=='block'&&worldMap.firstChild.getAttribute('transform')||svg.innerHTML.slice(0,3200)||layer.innerHTML.slice(0,550);still=last===motion?still+.33:0;last=motion;if(still>=1)errs[activeBlock+' stationary']=still
 for(let node of document.querySelectorAll('#screen text,#hud text,#subs')){
 if(!node.textContent)continue
 let r=document.createRange();r.selectNodeContents(node)
 let {x,y,right,bottom}=node.id==='subs'?r.getBoundingClientRect():node.getBoundingClientRect()
 if(x<48||y<252||bottom>1556||right>(bottom>785?885:1032))errs[activeBlock+' '+node.textContent]=[x,y,right,bottom].map(Math.round)
 }
 count++
 }
 depthView=window.saved;return {count,errs}
 }))
 for(const [kind,t] of await p.evaluate(()=>blocks.flatMap(b=>b.shots.filter(s=>s.depth).flatMap(s=>[[s.kind+'a',b.start+s.s+.01],[s.kind+'z',b.start+s.s+s.d-.01]])))){await p.evaluate(t=>{show(t)},t);await p.screenshot({path:'edge'+kind+'.jpg',clip:{x:0,y:0,width:1080,height:1920,scale:.32}})}
 await p.close()
}
}finally{await br.close()}
})()
