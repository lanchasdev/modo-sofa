const assert=require('node:assert/strict');
require('../accion.js');
const games=require('../games.json');
const {init,act,tick,bot,view,publicState}=globalThis.accion;
function setup(id,n){
  const g={id,names:Array.from({length:n},(_,i)=>'Team '+i),s:{},scores:Array(n).fill(0),limit:90,t:0,done:false};
  init(g);
  return g;
}
function check(g){
  const copy=JSON.stringify(g);
  for(let i=-1;i<g.names.length;i++){
    const state=publicState?{...g,s:publicState(g,i)}:g;
    const html=view(JSON.parse(JSON.stringify(state)),i);
    assert.ok(html.includes('<svg'));
    assert.doesNotMatch(html,/undefined|NaN|Infinity|\[object Object\]/);
    if(i===-1)assert.ok(!html.includes('data-a'));
  }
  assert.equal(JSON.stringify(g),copy);
  assert.ok(g.scores.every(v=>Number.isFinite(v)&&v>=0));
}
for(const [id,d] of games.entries()){
  if(d[0]!==1)continue;
  const nums=d[2].match(/\d+/g).map(Number);
  const sizes=d[2].includes('–')?Array.from({length:nums[1]-nums[0]+1},(_,i)=>nums[0]+i):nums;
  const points=[];
  for(const n of sizes){
    const g=setup(id,n);
    check(g);
    for(let i=1;i<=g.limit*20&&!g.done;i++){
      g.t=i/20;
      if(i%8===0)g.names.forEach((_,p)=>bot(g,p));
      tick(g);
      if(i%97===0)check(g);
    }
    check(g);
    points.push(Math.max(...g.scores));
  }
  console.log(id,d[1],points);
}

// Acciones concretas y aislamiento de la información privada.
{
  const g=setup(1,2);
  act(g,0,'add','0');
  act(g,0,'slide','1');
  act(g,1,'add','0');
  assert.deepEqual(g.scores,[1,1]);
}
{
  const g=setup(3,4);
  g.t=2;
  g.s.ball.owner=0;
  g.s.pawns[0].x=612;
  g.s.bonus[0]=g.t+3;
  act(g,0,'kick','1');
  for(let i=0;i<35;i++){g.t+=.05;tick(g)}
  assert.deepEqual(g.scores,[2,0,2,0]);
}
{
  const g=setup(5,2);
  act(g,0,'fake','2');
  act(g,0,'zone','0');
  assert.deepEqual(publicState(g,1).choice,[-1,-1]);
  assert.deepEqual(publicState(g,-1).choice,[-1,-1]);
  assert.deepEqual(publicState(g,0).choice,[0,-1]);
  act(g,1,'zone','2');
  tick(g);
  assert.deepEqual(g.scores,[1,0]);
}
{
  const g=setup(8,3);
  assert.equal(publicState(g,0).safe,-1);
  assert.equal(publicState(g,2).safe,g.s.safe);
  act(g,0,'pick',g.s.safe);
  act(g,1,'pick',g.s.people[g.s.safe]-1);
  act(g,2,'pick',g.s.gates[0]);
  tick(g);
  assert.ok(g.scores[0]>0);
}
{
  const g=setup(11,3);
  assert.equal(publicState(g,0).target[0],-1);
  assert.equal(publicState(g,0).target[1],g.s.target[1]);
  g.s.target.forEach((v,p)=>act(g,p,'cue',v));
  g.t=g.s.end;tick(g);
  assert.deepEqual(g.scores,[1,1,1]);
}
{
  const g=setup(14,5);
  g.s.want.forEach((v,p)=>act(g,p,'road',v));
  g.t=g.s.end;tick(g);
  assert.deepEqual(g.scores,[1,1,1,1,1]);
}
{
  const g=setup(17,4);g.s.bikes[0].x=.9999;
  act(g,0,'lane',g.s.flags[0]);act(g,1,'speed','1');
  tick(g);
  assert.deepEqual(g.scores,[1,1,0,0]);
}
{
  const g=setup(20,2);
  assert.deepEqual(publicState(g,0).code,[]);
  assert.deepEqual(publicState(g,1).code,g.s.code);
  g.s.boxes=[{icon:1,x:-.01}];
  act(g,0,'gate',g.s.code[1]);act(g,1,'gate',g.s.code[1]);
  for(let i=0;i<36;i++){g.t+=.05;tick(g)}
  assert.deepEqual(g.scores,[1,1]);
}
{
  const g=setup(23,4);
  act(g,0,'axis',1);
  assert.equal(g.s.x,3);
  act(g,2,'grab',0);act(g,3,'send',0);
  assert.deepEqual(g.scores,[1,1,1,1]);
}
{
  const g=setup(25,2);
  g.s.fly={x:400,end:199,start:0,duration:1,height:160,pass:-1};g.t=.9;
  act(g,0,'volley','1');
  assert.ok(g.s.fly.end>400);
  g.t=3;tick(g);
  assert.deepEqual(g.scores,[1,0]);
}
{
  const g=setup(27,2);
  act(g,0,'lift',0);tick(g);assert.ok(g.s.tilt>0);
  g.t=.5;act(g,1,'lift',0);assert.ok(g.s.pressed[1]>g.t);
}
{
  const g=setup(29,4);
  act(g,0,'turn','1');g.t=2;tick(g);
  assert.equal(g.s.skaters[0].d,1);
  assert.deepEqual(g.scores,[2,2,2,2]);
}
console.log('Pruebas de acciones, puntuaciones y pistas privadas superadas.');
