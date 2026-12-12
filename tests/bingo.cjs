const assert=require('node:assert/strict')
require('../bingo.js')
function game(n){
 const g={id:51,t:0,done:false,names:Array.from({length:n},(_,i)=>'Participante '+i),scores:Array(n).fill(0)}
 bingo.init(g)
 return g
}
function snapshot(g,p){return {...g,s:bingo.publicState(g,p)}}
for(let n=2;n<=12;n++)for(const bots of [false,true]){
 const g=game(n)
 for(const x of g.s.seats)assert.equal(new Set(x.card).size,12)
 const phases=new Set()
 for(let f=0;!g.done&&g.t<g.limit;f++){
  g.t=f/20
  if(bots&&f%8===0)g.names.forEach((_,p)=>bingo.bot(g,p))
  bingo.tick(g)
  if(phases.has(g.s.phase))continue
  phases.add(g.s.phase)
  for(let p=-1;p<n;p++){
   const h=snapshot(g,p)
   assert(!('bag' in h.s))
   h.s.seats.forEach((x,i)=>{
    if(i===p)assert.deepEqual(x.card,g.s.seats[p].card)
    else assert.deepEqual(Object.keys(x),['count','claims','bingo'])
   })
   const html=bingo.view(h,p)
   assert(!/NaN|undefined|Infinity/.test(html))
   if(p<0)assert(!html.includes('<button'))
  }
 }
 assert(g.done&&g.t<g.limit&&g.t<150)
 assert.equal(new Set(g.s.drawn).size,g.s.drawn.length)
 assert.deepEqual([...phases],['play','final','result'])
 assert.equal(g.s.firstBingo>=0,bots)
 if(!bots)assert.equal(Math.max(...g.scores),12)
}
function rig(){
 const g=game(2)
 const a=Array.from({length:30},(_,i)=>i+1)
 g.s.drawn=[1];g.s.bag=a.slice(1).reverse()
 for(const x of g.s.seats)x.card=a.slice(0,12)
 return g
}
const g=rig()
function push(p,a,v){bingo.act(g,p,a,String(v))}
push(-1,'ok',1);push(0,'ok',2);push(0,'raise','bingo');push(0,'raise',0)
assert.deepEqual(g.scores,[0,0])
for(let i=1;i<=12;i++){
 for(const p of [0,1]){
  push(p,'ok',i);push(p,'ok',i)
  push(p,'raise',Math.floor((i-1)/4));push(p,'raise',Math.floor((i-1)/4))
 }
 if(i<12){g.t=g.s.end;bingo.tick(g)}
}
assert.deepEqual(g.scores,[39,36])
push(1,'raise','bingo');push(1,'raise','bingo');push(0,'raise','bingo')
assert.deepEqual(g.scores,[54,61])
async function chrome(){
 const browser=await require('playwright').chromium.launch({channel:'chrome'})
 try{
  const page=await browser.newPage()
  await page.setContent('<main><div class="game"></div></main>')
  for(const path of ['sala.css','bingo.css'])await page.addStyleTag({path})
  await page.addScriptTag({path:'bingo.js'})
  await page.addScriptTag({path:require.resolve('morphdom/dist/morphdom-umd.js')})
  await page.evaluate(h=>{
   window.g=h
   window.paint=(p=0)=>{
    const el=document.querySelector('.game')
    morphdom(el,'<div class="game '+(p<0?'tv':'phone')+'">'+bingo.view({...g,s:bingo.publicState(g,p)},p)+'</div>')
   }
   document.addEventListener('click',e=>{
    const b=e.target.closest('button')
    if(b){bingo.act(g,0,b.dataset.a,b.dataset.v);paint()}
   })
   paint()
  },rig())
  for(const [width,height] of [[320,568],[390,844],[1366,768]]){
   await page.setViewportSize({width,height})
   await page.evaluate(p=>{g.t=1;paint(p)},width>800?-1:0)
   assert(await page.evaluate(()=>document.body.scrollWidth<=innerWidth&&[...document.querySelectorAll('button')].every(b=>b.offsetHeight>=44&&b.offsetWidth>=44&&b.getBoundingClientRect().bottom<=innerHeight)))
   if(process.env.BINGO_SHOTS)await page.screenshot({path:process.env.BINGO_SHOTS+'/'+width+'.png'})
  }
  await page.setViewportSize({width:390,height:844})
  await page.evaluate(()=>paint())
  for(let i=1;i<=12;i++){
   await page.locator('[data-a="ok"][data-v="'+i+'"]').click()
   if(i%4===0&&i<12)await page.locator('.bg-shout button:first-child').click()
   if(i<12)await page.evaluate(()=>{
    g.t=g.s.end;bingo.tick(g);paint()
    return new Promise(resolve=>{
     let frame=0
     const spin=()=>{g.t+=.1;paint();if(++frame<8)requestAnimationFrame(spin);else resolve()}
     spin()
    })
   })
  }
  await page.locator('[data-v="bingo"]').click()
  await page.locator('.bg-shout button:first-child').click()
  assert.equal(await page.evaluate(()=>g.scores[0]),64)
 }finally{await browser.close()}
}
if(process.argv.includes('--chrome'))chrome().then(()=>console.log('Chrome OK'))
else console.log('Bingo OK')
