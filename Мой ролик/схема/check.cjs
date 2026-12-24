// node check.cjs — проверка кадров и текста обоих крючков без браузера
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const read=name=>fs.readFileSync(name,'utf8')
const source=['profile','world','scenes','frame'].map(n=>read(n+'.js')).join('\n')
const voice=read('../Крючок.md').split('\n').filter(l=>l.startsWith('> ')).map(l=>l.slice(2))
for(const [i,v] of ['A','B'].entries()){
 const svg={getAttribute:()=>v}
 const ctx={document:{getElementById:()=>svg},window:{},gsap:{timeline:()=>({to:()=>{}})}}
 const {list,end,frame,range}=vm.runInNewContext(source+';({list,end,frame,range})',ctx)
 assert.equal(list.map(c=>c.voice).join(' '),voice.slice(2*i,2*i+2).join(' '))
 assert.equal(range.fire-range.target,50)
 const html=read(i?'variants/B.html':'index.html')
 assert.equal(Math.ceil(end*30),Math.ceil(+html.match(/data-duration="([.0-9]+)"/)[1]*30))
 for(let n=0;n<end*30;n++){
 const t=n/30,c=list.filter(c=>c.time<=t).at(-1)
 frame(t)
 const count=(svg.innerHTML.match(/data-person=/g)||[]).length
 if(typeof c.count==='number')assert.equal(count,c.count,v+' '+n)
 else assert.ok(count===1||count===30)
 assert.doesNotMatch(svg.innerHTML,/NaN|undefined|Infinity/)
 if(n%31===0){
 const saved=svg.innerHTML
 frame(0);frame(t)
 assert.equal(svg.innerHTML,saved)
 }
 }
 console.log(v,list.length,'сцен, кадров',Math.ceil(end*30))
}
