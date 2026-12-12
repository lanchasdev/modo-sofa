// Recorre todas las fases con grupos completos y nombres largos.
const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const games=require('../games.json')
const path=require('node:path')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
  const page=await b.newPage({reducedMotion:'reduce'})
  await page.setContent('<!doctype html><meta charset="UTF-8"><body data-kind="2"><main id="root"></main>')
  for(const name of ['sala.css','puzles.css'])await page.addStyleTag({path:path.resolve(__dirname,'..',name)})
  await page.addScriptTag({path:path.resolve(__dirname,'..','puzles.js')})
  for(const [width,height] of [[320,568],[844,390],[1366,768]]){
   await page.setViewportSize({width,height})
   const issues=await page.evaluate(games=>{
    const issues=[],tv=innerWidth>=900,p=tv?-1:0
    games.forEach(([kind,,players],id)=>{
     if(kind!==2)return
     const n=Number(players.split('–')[1])
     const g={id,t:0,names:Array(n).fill('AlejandraLópez'),scores:Array(n).fill(0)}
     puzles.init(g)
     document.body.dataset.game=id
     for(let i=0;i<5;i++){
      const s=puzles.publicState(g,p)
      document.querySelector('main').innerHTML='<div class="game '+(tv?'tv':'phone')+'">'+puzles.view({...g,s},p)+'</div>'
      const fail=msg=>issues.push([id,s.phase,msg])
      if(document.documentElement.scrollWidth>innerWidth)fail('ancho')
      if(tv&&document.querySelector('.pz').offsetHeight>innerHeight-97)fail('alto '+document.querySelector('.pz').offsetHeight)
      for(const el of document.querySelectorAll('.pzpad button,.pzspot')){
       if(el.offsetWidth<44||el.offsetHeight<44)fail('tamaño '+el.offsetWidth+'x'+el.offsetHeight)
      }
      if(s.phase==='result')break
      g.t=Math.min(g.s.until,g.t+6)
      for(let j=0;j<n;j++)puzles.bot(g,j)
      puzles.tick(g)
     }
    })
    return issues
   },games)
   console.log(width,height,issues)
   assert.deepEqual(issues,[])
  }
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
