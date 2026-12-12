// Diagnóstico local de ritmo y ergonomía. Ejecutar con el servidor en marcha.
// Las muestras no simulan manos ni latencia. Usan la sala real con mensajes de prueba.
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path')
const games=require('../games.json'),{allowed}=require('../torneo.cjs')
const engines=['subastas','accion','puzles','fiesta','fiesta','previa','casino','anime']
for(const engine of engines)require('../'+engine+'.js')
let seed=20261212
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
function simulate([k,title],id){
 const n=[4,3,2,5,6].find(n=>allowed(id,n)),mod=globalThis[engines[k]]
 const names=['Luna','Inés','Teo','Alex','Hugo','Leo'].slice(0,n)
 const samples=[],times=[]
 for(let run=0;run<20;run++){
  const g={id,t:0,limit:90,done:false,names,bots:names.map(()=>true),scores:names.map(()=>0)}
  mod.init(g)
  for(let tick=1;tick<=12001&&!g.done;tick++){
   g.t=tick/20
   if(!run&&[10,50,110,150,170,205,270,375,500,670,840].includes(tick)){
    const p=0
    samples.push(JSON.stringify({phase:'play',code:'TEST',id,p,admin:true,tv:true,analog:true,players:names.map((name,avatar)=>({name,avatar,online:true})),g:{...g,s:mod.publicState(g,p)}}))
   }
   if(tick%8===0)names.forEach((_,i)=>mod.bot(g,i))
   mod.tick(g)
   if(g.t>=g.limit)g.done=true
  }
  times.push(g.t)
 }
 times.sort((a,b)=>a-b)
 return {id,title,n,median:Math.round((times[9]+times[10])/2),min:Math.round(times[0]),max:Math.round(times.at(-1)),samples}
}
;(async()=>{
 const rows=games.map(simulate)
 const b=await chromium.launch({channel:'chrome'})
 try{
 for(const [width,height] of [[320,568],[390,844],[740,360]]){
  const page=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true,reducedMotion:'reduce'})
  page.on('pageerror',e=>{throw e})
  await page.addInitScript(()=>{window.WebSocket=class{constructor(){this.readyState=1;window.mock=this}send(){}}})
  await page.goto('http://127.0.0.1:'+(process.env.PORT||3230)+'/sala?id=56')
  await page.waitForFunction(()=>window.mock)
  for(const row of rows){
   row[width]=await page.evaluate(samples=>{
    let small=new Set(),below=new Set(),all=new Set(),first=null,overflow=0
    for(const data of samples){
     mock.onmessage({data})
     const buttons=[...document.querySelectorAll('.game [data-a]:enabled,#joystick')].filter(e=>e.getClientRects().length)
     overflow=Math.max(overflow,document.documentElement.scrollWidth-innerWidth)
     for(const el of buttons){
      const r=el.getBoundingClientRect(),a=el.dataset.a||el.id
      all.add(a)
      if(Math.min(r.width,r.height)<44)small.add(a)
      if(r.bottom>innerHeight+1||r.right>innerWidth+1)below.add(a)
     }
     if(first===null&&buttons.length)first=buttons.some(e=>{const r=e.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight})
    }
    return {first,small:[...small],below:[...below],all:all.size,overflow}
   },row.samples)
  }
  await page.close()
 }
 }finally{await b.close()}
 for(const r of rows)delete r.samples
 fs.writeFileSync(process.env.REPORT||path.join(__dirname,'../revision/diagnostico.json'),JSON.stringify(rows,null,1))
 console.log(rows.length+' juegos')
})()
