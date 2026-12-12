// Compara dos copias o mide solo la actual. Usa BASELINE=/ruta/original para incluir la anterior.
// Se envían estados públicos reales de los motores a la sala de Chrome, sin tiempo de red.
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path')
const {spawn}=require('node:child_process')
const list=['subastas','accion','puzles','fiesta','fiesta','previa','casino','anime']
const servers=[]
async function setup(dir,port){
 const games=require(path.join(dir,'games.json')), {allowed}=require(path.join(dir,'torneo.cjs'))
 for(const name of new Set(list))require(path.join(dir,name+'.js'))
 const snapshots=[]
 for(const [id,[kind,title]] of games.entries()){
  let seed=2026+id
  Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const n=[4,3,2,5,6].find(n=>allowed(id,n)),mod=globalThis[list[kind]]
  const names=['Luna','Inés','Teo','Alex','Hugo','Leo'].slice(0,n)
  const g={id,t:0,limit:90,done:false,names,bots:names.map(()=>true),scores:names.map(()=>0)}
  mod.init(g)
  const frames=[[],[]]
  for(let i=1;i<=360&&!g.done;i++){
   g.t=i/20
   if(i%8===0)names.forEach((_,j)=>mod.bot(g,j))
   mod.tick(g)
   if(g.done||i%20>4||i%20<1||i%2!==0)continue
   for(const p of [-1,0])frames[p+1].push(JSON.stringify({code:'TEST',phase:'play',players:names.map((name,avatar)=>({name,avatar,online:true})),id,p,tv:true,admin:true,analog:true,g:{...g,s:mod.publicState(g,p)}}))
  }
  snapshots.push({id,title,frames})
 }
 const child=spawn(process.execPath,['server.cjs'],{cwd:dir,env:{...process.env,PORT:port},stdio:['ignore','pipe','inherit']})
 servers.push(child)
 await new Promise((ok,fail)=>{child.stdout.once('data',ok);child.once('exit',()=>fail(Error('server '+port)))})
 return {base:'http://127.0.0.1:'+port,snapshots}
}
async function bench(b,{base,snapshots},role){
 const p=await b.newPage({viewport:role?{width:390,height:844}:{width:1366,height:768},isMobile:!!role,hasTouch:!!role,reducedMotion:'reduce'})
 const issues=[]
 p.on('pageerror',e=>issues.push(e.message))
 await p.addInitScript(()=>{window.WebSocket=class{constructor(){this.readyState=1;window.mock=this}send(){}}})
 await p.goto(base+'/sala?id=56')
 await p.waitForFunction(()=>window.mock)
 const transfer=await p.evaluate(()=>performance.getEntriesByType('resource').reduce((n,r)=>n+r.encodedBodySize,0)+performance.getEntriesByType('navigation')[0].encodedBodySize)
 const data=[]
 for(const {id,title,frames} of snapshots){
  const values=await p.evaluate(samples=>{
   const times=[]
   for(let cycle=0;cycle<3;cycle++){
    let start=performance.now()
    for(const data of samples){mock.onmessage({data});void document.body.offsetHeight}
    times.push((performance.now()-start)/samples.length)
   }
   return times.sort((a,b)=>a-b)[1]
  },frames[role])
  data.push({id,title,ms:+values.toFixed(3)})
 }
 await p.close()
 if(issues.length)throw Error(issues.slice(0,5))
 const sorted=data.map(r=>r.ms).sort((a,b)=>a-b)
 return {transfer,median:sorted[28],p95:sorted[54],data}
}
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
  const result={}
  for(const [i,dir] of [process.env.BASELINE,path.resolve(__dirname,'..')].entries()){
   if(!dir)continue
   const cfg=await setup(dir,3340+i)
   const area=result[i?'actual':'original']={}
   for(const role of [1,0]){
    const label=role?'mando':'tv'
    const {transfer,median,p95}=area[label]=await bench(b,cfg,role)
    console.log(dir,label,{transfer,median,p95})
   }
  }
  fs.writeFileSync(process.env.REPORT||path.resolve(__dirname,'../revision/estudio/rendimiento.json'),JSON.stringify(result,null,1))
 }finally{for(const s of servers)s.kill();await b.close()}
})()
