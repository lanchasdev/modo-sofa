const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const url='http://127.0.0.1:'+(process.env.PORT||3479)+'/sala?id=6'
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 const page=await browser.newPage({viewport:{width:375,height:667},hasTouch:true})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.setDefaultTimeout(9000)
 await page.goto(url)
 await page.fill('#name','Sol')
 await page.tap('form button[type=submit]')
 await page.tap('#fill')
 await page.tap('.start')
 await page.tap('[data-a=pick][data-v="5"]')
 await page.waitForSelector('[data-a=bid][data-v="5"]')
 await page.tap('[data-a=step][data-v="1"]')
 await page.waitForSelector('[data-a=bid][data-v="6"]')
 await page.screenshot({path:'/tmp/sa-real.png'})
 await page.tap('[data-a=bid][data-v="6"]')
 await page.waitForSelector('.sa[data-phase=reveal]')
 console.log('Puja táctil confirmada')
 await page.goto(url)
 await page.waitForSelector('#name')
 for(const id of [0,6,9,12,15,18,21]){
 for(const [width,height,tv] of [[320,568,false],[390,844,false],[740,360,false],[1280,720,true]]){
 await page.setViewportSize({width,height})
 const result=await page.evaluate(({id,tv})=>{
 const n=[6,9].includes(id)?6:8
 const g={id,t:0,names:Array.from({length:n},(_,i)=>'NombreLargo00'+i),scores:Array(n).fill(0)}
 subastas.init(g)
 const p=tv?-1:0
 document.body.dataset.game=id
 document.body.dataset.kind=0
 document.body.dataset.phase='play'
 g.s.teams.forEach((t,i)=>{t.bag=g.s.lots.slice(1+i,5+i)})
 g.s=subastas.publicState(g,p)
 document.querySelector('#root').innerHTML='<div class="gamehead row"><strong>Subasta</strong><span class="clock">0:09</span></div><div class="game '+(tv?'tv':'phone')+'">'+subastas.view(g,p)+'</div>'
 const buttons=[...document.querySelectorAll('.sa button')]
 return [document.documentElement.scrollWidth,Math.round((tv?document.querySelector('.sa-teams'):document.querySelector('.sa-console')).getBoundingClientRect().bottom),buttons.every(b=>b.offsetHeight>=44&&b.offsetWidth>=44)]
 },{id,tv})
 console.log(id,width,result)
 assert.equal(result[0],width)
 assert(result[1]<=height)
 assert(result[2])
 if(tv||width===390)await page.screenshot({path:'/tmp/sa-'+id+'-'+width+'.png'})
 }
 }
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
