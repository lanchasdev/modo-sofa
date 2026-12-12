const assert=require('node:assert/strict')
require('../derbi.js')
function create(n){
 const g={id:50,t:0,names:Array.from({length:n},(_,i)=>'Jugador '+i),scores:Array(n).fill(0)}
 derbi.init(g)
 return g
}
for(let n=2;n<=12;n++)for(const bots of [false,true]){
 const g=create(n)
 let seq=0
 for(let f=0;!g.done&&g.t<g.limit;f++){
  g.t=f/20
  if(bots&&f%8===0)g.names.forEach((_,i)=>derbi.bot(g,i))
  derbi.tick(g)
  if(seq===g.s.seq)continue
  seq=g.s.seq
  for(const p of [-1,0,n-1]){
   const s=derbi.publicState(g,p)
   assert(!('pace' in s))
   if(s.phase!=='result')s.seats.forEach((x,i)=>{if(i!==p)assert.deepEqual(Object.keys(x),['ready'])})
   const html=derbi.view({...g,s},p)
   assert(!/NaN|undefined|Infinity/.test(html))
   if(p===-1)assert(!html.includes('<button'))
  }
 }
 assert(g.done&&g.t<155&&g.s.round===4)
 assert(g.scores.every(x=>Number.isInteger(x)&&x>=0))
 if(!bots)assert(g.scores.every(x=>x===12))
 else assert(g.s.seats.every(x=>x.ready))
}
const g=create(8)
for(let i=0;i<8;i++){
 derbi.act(g,i,'stake1','4')
 assert.equal(g.s.seats[i].stake,1)
 derbi.act(g,i,'stake1','3')
 derbi.act(g,i,'pick1',String(i%4))
 derbi.act(g,i,'lock1','0')
 derbi.act(g,i,'stake1','1')
}
g.t=3;derbi.tick(g)
for(let i=4;i<8;i++)derbi.act(g,i,'ticket2','1')
g.t=12;derbi.tick(g)
derbi.act(g,0,'ticket2','1')
g.t=22;derbi.tick(g)
assert.equal(g.s.phase,'result')
g.s.order.forEach((h,j)=>{
 assert.equal(g.scores[h],j===0?21:9)
 assert.equal(g.scores[4+h],j<2?15:9)
})
console.log('Derbi OK')
if(process.argv.includes('--chrome'))checkChrome().catch(e=>{console.error(e);process.exitCode=1})
async function checkChrome(){
 const browser=await require('playwright').chromium.launch({channel:'chrome'})
 try{
  for(const [width,height,p] of [[320,568,0],[1280,720,-1]]){
   const page=await browser.newPage({viewport:{width,height}})
   await page.setContent('<main><div class="game"></div></main>')
   for(const path of ['sala.css','derbi.css'])await page.addStyleTag({path})
   await page.addScriptTag({path:'node_modules/morphdom/dist/morphdom-umd.min.js'})
   await page.addScriptTag({path:'derbi.js'})
   await page.evaluate(({p,g})=>{
    window.game=g
    window.render=()=>morphdom(document.querySelector('.game'),'<div class="game">'+derbi.view({...game,s:derbi.publicState(game,p)},p)+'</div>',{childrenOnly:true,onBeforeElUpdated:(a,b)=>!a.isEqualNode(b)})
    document.onclick=e=>{
     const {a,v}=e.target.dataset
     derbi.act(game,0,a,v);render()
    }
    render()
   },{p,g:create(12)})
   if(p===0){
    for(const key of ['pick1','stake1','lock1']){
     const button=page.locator('[data-a='+key+']').last()
     assert((await button.boundingBox()).height>=44)
     await button.click()
    }
   }else assert.equal(await page.locator('button').count(),0)
   await page.evaluate(()=>{game.t=14;derbi.tick(game);render()})
   if(p===0){
    await page.locator('[data-a=ticket2]').last().click()
    assert(await page.evaluate(()=>game.s.seats[0].pair))
   }
   const positions=await page.evaluate(async()=>{
    const result=[]
    for(let i=1;i<=12;i++){
     game.t=14+i/10;derbi.tick(game);render()
     await new Promise(resolve=>setTimeout(resolve,100))
     result.push(document.querySelector('.db-horse').getBoundingClientRect().x)
    }
    return result
   })
   assert(positions.at(-1)>positions[0])
   assert(await page.evaluate(()=>document.querySelector('.db-leg').getAnimations()[0].currentTime>500))
   await page.evaluate(()=>{game.t=23;derbi.tick(game);render();game.t=33;derbi.tick(game);render()})
   assert.equal(await page.locator('.db-box button').count(),0)
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   if(process.argv.includes('--preview'))console.log((await page.screenshot({type:'jpeg'})).toString('base64'))
  }
  console.log('Chrome OK')
 }finally{await browser.close()}
}
