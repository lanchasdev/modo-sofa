const assert = require('node:assert/strict')
const { chromium } = require('playwright')
require('../subastas.js')
const { init, act, bot, tick, publicState, view } = globalThis.subastas
const url = 'http://127.0.0.1:' + (process.env.PORT || 3230) + '/sala?id='

function simulate(id, n) {
  const g = { id, t: 0, names: Array.from({length:n}, (_,i) => 'Alejandritooo'+i), scores:Array(n).fill(0), bots:Array(n).fill(true) }
  init(g)
  const snapshots = {}
  const storms = new Set(), hosts = new Set()
  for (let frame=0; frame<g.limit*20 && !g.done; frame++) {
    g.t=frame/20
    const s=g.s
    if (s.stage==='storm') storms.add(s.round)
    if (s.stage==='tour') hosts.add(s.host)
    if (!snapshots[s.stage] || (s.stage==='reveal' && snapshots.reveal.s.round!==s.round)) snapshots[s.stage] = structuredClone(g)
    if (frame%8===0) g.names.forEach((_,p)=>bot(g,p))
    const tv=publicState(g,-1)
    assert(tv.drafts.every(x=>x===null))
    if (s.stage==='bid'||s.stage==='vote') assert(tv.offers.every(x=>x<=0))
    assert(tv.lots.slice(s.round+1).every(x=>x===null))
    assert(s.teams.every(t=>t.coins>=0))
    tick(g)
  }
  assert(g.done)
  assert(g.scores.every(Number.isFinite))
  if (id===18) {
    assert.equal(hosts.size,n)
    const design = structuredClone(snapshots.design)
    act(design,0,'design','2')
    assert.equal(publicState(design,0).offers[0],2)
    for (const p of [-1,1]) assert.equal(publicState(design,p).offers[0],0)
    const tour = structuredClone(snapshots.tour)
    const host = tour.s.host
    const guest = (host+1)%n
    const before = structuredClone(tour.s)
    act(tour,host,'clap',String(host))
    assert.deepEqual(tour.s,before)
    act(tour,guest,'clap',String(host))
    assert.notDeepEqual(tour.s,before)
    const audience = publicState(tour,-1)
    assert.equal(audience.applause,1)
    const other = structuredClone(snapshots.tour)
    act(other,(host+2)%n,'clap',String(host))
    assert.deepEqual(publicState(other,-1),audience)
    const once = structuredClone(tour.s)
    act(tour,guest,'clap',String(host))
    assert.deepEqual(tour.s,once)
    const vote = structuredClone(snapshots.vote)
    act(vote,0,'vote','0')
    assert.equal(vote.s.offers[0],-1)
    act(vote,0,'vote','2')
    assert.equal(publicState(vote,0).offers[0],2)
    for (const p of [-1,1,2]) assert.equal(publicState(vote,p).offers[0],0)
  } else {
    assert(snapshots.report && storms.size>=1)
    const storm = structuredClone(snapshots.storm)
    act(storm,0,'plan','1')
    assert.equal(publicState(storm,0).plans[0],1)
    for (const p of [-1,1,n-1]) assert.equal(publicState(storm,p).plans[0],null)
    for (const both of [true,false]) {
      const match = structuredClone(snapshots.storm)
      const [a,b] = match.s.teams
      const coins = a.coins
      for (let p=0;p<n;p++) act(match,p,'plan',both||p%2===0?'1':'0')
      tick(match)
      assert.equal(match.s.stage,'report')
      assert.equal(a.coins,coins+2)
      assert.equal(a.rescue,both?0:4)
      assert.equal(b.rescue,both?0:b.bag.some(l=>l.f===match.s.danger)?3:1)
      assert(!('plans' in publicState(match,-1)))
    }
    for(const t of g.s.teams) assert(t.people.every(p=>g.scores[p]===g.scores[t.people[0]]))
  }
  for(const sample of Object.values(snapshots)) {
    const markup=view({...sample,s:publicState(sample,-1)},-1)
    assert(!markup.includes('data-a='))
  }
  return snapshots
}

async function play(browser,id) {
  const errors=[]
  const page=await browser.newPage({viewport:{width:375,height:667},hasTouch:true})
  const tv=await browser.newPage({viewport:{width:1280,height:720}})
  for(const p of [page,tv]) {
    p.on('pageerror', e=>errors.push(e.message))
    p.setDefaultTimeout(16000)
  }
  await tv.goto(url+id)
  await tv.click('#tv')
  await tv.waitForSelector('#fill')
  await page.goto(tv.url())
  await page.fill('#name','Sol')
  await page.tap('form button[type=submit]')
  await page.tap('#fill')
  await page.tap('.start')
  await page.tap(id===0?'[data-a=raise][data-v="0"]':'[data-a=bid][data-v="3"]')
  await tv.waitForSelector('.sa[data-phase=reveal]')
  assert.equal(await tv.locator('.sa [data-a]').count(),0)
  if (process.env.LARGA) {
    for(let i=1;i<3;i++) {
      await page.waitForSelector('.sa[data-phase=bid]')
      await page.tap(id===0?'[data-a=raise][data-v="0"]':'[data-a=bid][data-v="0"]')
      await page.waitForSelector('.sa[data-phase=reveal]')
    }
    await page.tap(id===0?'[data-a=plan][data-v="1"]':'[data-a=design][data-v="2"]')
    await tv.waitForSelector(id===0?'.sa[data-phase=report]':'.sa[data-phase=bid]')
  }
  await tv.close()
  await page.goto(url+id)
  await page.waitForSelector('#name')
  for(let n=id===0?2:3;n<8;n++) simulate(id,n)
  const samples=simulate(id,8)
  for(const [width,height,p] of [[320,568,0],[390,844,0],[740,360,0],[1280,720,-1]]) {
    await page.setViewportSize({width,height})
    const metrics=await page.evaluate(({samples,p,id})=>{
      Object.assign(document.body.dataset,{game:id,kind:'0',phase:'play'})
      return Object.values(samples).map(g=>{
        g.s=subastas.publicState(g,p)
        document.querySelector('#root').innerHTML='<div class="gamehead row"><strong>Subasta</strong><span class="clock">0:09</span></div><div class="game '+(p<0?'tv':'phone')+'">'+subastas.view(g,p)+'</div>'
        const small=[...document.querySelectorAll('.sa button')].filter(b=>b.offsetHeight<44||b.offsetWidth<44)
        return {stage:g.s.stage, width:document.documentElement.scrollWidth,bottom:Math.ceil(document.querySelector(p<0?'.sa-teams':'.sa-console').getBoundingClientRect().bottom),small:small.length}
      })
    },{samples,p,id})
    console.log(id,width,metrics.map(m=>m.stage+'='+m.bottom).join(' '))
    for(const m of metrics) {
      assert.equal(m.width,width,JSON.stringify(m))
      assert.equal(m.small,0,JSON.stringify(m))
      if (m.stage==='bid'||p<0) assert(m.bottom<=height,JSON.stringify(m))
    }
  }
  await page.close()
  assert.deepEqual(errors,[])
}

;(async()=>{
  const browser=await chromium.launch({channel:'chrome'})
  try {
    const results=await Promise.allSettled([0,18].map(id=>play(browser,id)))
    for (const result of results) if(result.status==='rejected') throw result.reason
  }
  finally { await browser.close() }
})()
