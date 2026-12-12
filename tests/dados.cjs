const assert=require('node:assert/strict')
require('../dados.js')
const game=n=>{
 const g={id:52,t:0,names:Array.from({length:n},(_,i)=>'Jugador '+i),scores:Array(n).fill(0)}
 dados.init(g)
 return g
}
const g=game(2)
function next(){
 g.t=g.s.end
 dados.tick(g)
}
next()
const [one,two]=g.s.seats
dados.act(g,0,'say2','1')
assert.equal(one.claim,one.fake)
assert.equal(dados.publicState(g,1).seats[0].claim,0)
assert.equal(dados.publicState(g,-1).seats[0].dice,undefined)
next()
assert.equal(two.claim,two.dice[0]+two.dice[1])
dados.act(g,0,'stake2',3)
dados.act(g,0,'stake3',4)
assert.equal(one.stake,1)
dados.act(g,0,'stake3',3)
dados.act(g,0,'vote3',0)
dados.act(g,0,'vote3',1)
dados.act(g,1,'vote3',0)
assert.equal(dados.publicState(g,1).seats[0].vote,undefined)
next()
assert.deepEqual(g.scores,[20,14])
for(let n=2;n<=12;n++)for(const bots of [false,true]){
 const z=game(n)
 let seq=0
 for(let f=0;!z.done&&f<=4600;f++){
  z.t=f/20
  if(bots&&f%8===0)z.names.forEach((_,p)=>dados.bot(z,p))
  dados.tick(z)
  if(seq!==z.s.seq){
   seq=z.s.seq
   for(let p=-1;p<n;p++){
    const s=dados.publicState(z,p)
    const html=dados.view({...z,s},p)
    if(p===-1)assert(!html.includes('<button'))
    if(s.phase!=='show')s.seats.forEach((x,i)=>{if(i!==p)assert(!('dice' in x||'fake' in x||'stake' in x||'vote' in x))})
   }
  }
 }
 assert(z.done&&z.t<=155&&z.s.round===5)
 assert(z.scores.every(v=>Number.isInteger(v)&&v>=0&&(bots||v===15)))
}
console.log('OK · privacidad, apuestas, 2–12 jugadores con bots y sin respuestas')
async function browser(){
 const b=await require('playwright').chromium.launch({channel:'chrome'})
 try{
 for(const width of [360,1366]){
  const page=await b.newPage({viewport:{width,height:768}})
  await page.setContent('<main id="root"></main>')
  for(const path of ['sala.css','dados.css'])await page.addStyleTag({path})
  await page.addScriptTag({path:'dados.js'})
  await page.addScriptTag({path:'node_modules/morphdom/dist/morphdom-umd.js'})
  await page.evaluate(p=>{
   const g={t:0,names:Array.from({length:12},(_,i)=>'Jugador '+(i+1)),scores:Array(12).fill(0)}
   dados.init(g)
   function paint(){
    morphdom(root,'<main id="root">'+dados.view({...g,s:dados.publicState(g,p)},p)+'</main>',{childrenOnly:true})
   }
   document.onclick=e=>{
    const {a,v}=e.target.dataset
    if(a)dados.act(g,p,a,v)
    paint()
   }
   window.step=()=>{g.t=g.s.end;dados.tick(g);paint()}
   paint()
  },width===360?0:-1)
  await page.waitForTimeout(330)
  assert(await page.locator('.df-cube').first().evaluate(e=>e.getAnimations().length))
  for(let i=0;i<3;i++){
   await page.evaluate(()=>step())
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   const buttons=page.locator('button')
   if(width===360&&i<2){
    assert(await buttons.evaluateAll(bs=>bs.every(b=>b.offsetHeight>=44&&b.offsetWidth>=44)))
    if(i===1)await buttons.nth(2).click()
    await buttons.last().click()
    assert.equal(await buttons.count(),0)
   }else assert.equal(await buttons.count(),0)
  }
  if(width===360)assert.match(await page.locator('.df-act').innerText(),/3/)
  else assert(await page.evaluate(()=>document.querySelector('.df-table').offsetHeight<650))
 }
 console.log('Chrome OK')
 }finally{await b.close()}
}
if(process.argv.includes('--chrome'))browser().catch(e=>{console.error(e);process.exitCode=1})
