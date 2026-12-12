const assert=require('node:assert/strict');
require('../fiesta.js');
const list=require('../games.json');
const game=(id,n)=>{let g={id,t:0,names:Array.from({length:n},(_,i)=>'Nombre'+i),scores:Array(n).fill(0),done:false};fiesta.init(g);return g};
for(let id=31;id<=42;id++) {
 const sizes=list[id][2].match(/\d+/g).map(Number);
 for(let n of sizes){
   let g=game(id,n),seenControls=false;
   for(let f=0;f<=g.limit*20&&!g.done;f++){
     g.t=f/20;
     if(f%8===0)g.names.forEach((v,i)=>fiesta.bot(g,i));
     fiesta.tick(g);
     if(f%31===0||g.done){
       for(let p=-1;p<n;p++){
         const safe=JSON.parse(JSON.stringify({...g,s:fiesta.publicState(g,p)}));
         const html=fiesta.view(safe,p);
         assert(!/undefined|NaN|Infinity/.test(html),[id,n,f,p,html.match(/.{0,30}(?:undefined|NaN|Infinity).{0,30}/)?.[0]]);
         assert(html.includes('<svg'));
         if(p<0)assert(!html.includes('data-a'));
         else if(html.includes('data-a'))seenControls=true;
       }
     }
   }
   assert(g.done&&g.scores.every(Number.isFinite)&&seenControls,String(id));
   console.log(id,n,g.t,g.scores.join('/'));
 }
}
let g=game(31,2);
for(let f=0;f<1660&&!g.done;f++){
 g.t=f/20;
 if(f%2===0)fiesta.act(g,0,'gas','1');
 if(f%8===0)fiesta.bot(g,1);
 fiesta.tick(g);
}
console.log('Pulsación continua frente a bot',g.scores)
assert(g.scores[1]>g.scores[0]);
g=game(39,5);
assert(!fiesta.publicState(g,-1).line);
assert.equal(fiesta.publicState(g,-1).alt,-1);
g=game(42,4);
assert.equal(fiesta.publicState(g,-1).condition,-1);
for(let i=0;i<8;i++){
 const p=g.s.sender,to=(p+1)%4;
 fiesta.act(g,p,'send',String(to));
 g.t+=.5;
 fiesta.act(g,to,'answer','1');
}
assert(g.done&&g.scores.every(x=>x===8));
