// В браузере ?preview открывает ручную прокрутку по кадрам и словам.
// По умолчанию HyperFrames управляет тем же таймлайном.
if(new URLSearchParams(location.search).has("preview")){
 const timeline=window.__timelines.range
 document.head.insertAdjacentHTML("beforeend",`<style>
 body{background:#102338;display:grid;place-items:center;color:#fff;font:20px Sport}
 svg{width:min(100vw,45vh);height:auto}
 nav{display:grid;gap:8px;width:min(95vw,460px)}
 input{width:100%;accent-color:#ed4133} button,a{font:inherit;background:#f7fbff;border:0;border-radius:4px;padding:4px 12px;color:#102338;text-decoration:none}
 section{display:flex;justify-content:space-between;align-items:center}
 </style>`)
 const nav=document.createElement("nav")
 nav.innerHTML=`<input type="range" aria-label="Кадр" min="0" max="${Math.ceil(end*30)-1}" value="0">
 <section><button>Назад</button><output></output><button>Далее</button>
 <a href="${isA?'variants/B.html':'../index.html'}?preview">Крючок ${isA?'B':'A'}</a></section>`
 document.body.appendChild(nav)
 const slider=nav.querySelector("input"),[back,next]=nav.querySelectorAll("button")
 function seek(n){
 slider.value=n
 const t=+slider.value/30
 timeline.pause().time(t,false)
 nav.querySelector("output").textContent="B01 · "+list.filter(c=>c.time<=t).at(-1).word
 }
 slider.oninput=()=>seek(slider.value)
 back.onclick=()=>seek(Math.ceil((list.filter(c=>c.time<slider.value/30-.034).at(-1)?.time??0)*30))
 next.onclick=()=>seek(Math.ceil((list.find(c=>c.time>slider.value/30)?.time??end)*30))
 seek(0)
}
