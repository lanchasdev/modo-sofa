;(()=>{
 const packs={
  65:{name:'Anime',ids:[53,54,55],min:2,info:'Tres episodios para jugar en grupo. Memoriza poses imposibles, cabalga por el cañón y engaña a tu rival en un duelo elemental.'},
  53:{name:'Prefiesta',ids:[43,44,45],min:3,info:'Retos, chistes y confesiones. Se puede pasar sin dar explicaciones. Si te apetece, brinda o da un sorbo de cualquier bebida.'},
  63:{name:'Casino',ids:[46,47,48],min:2,info:'Ruleta europea eliminatoria, slots y veintiuno. Solo fichas de juego, sin compras ni premios reales. Cada mesa empieza con saldo nuevo.'},
  64:{name:'Hipódromo y salón',ids:[50,51,52],min:2,info:'Apuesta por tu caballo, canta bingo y descubre quién miente con los dados. Solo fichas ficticias.'}
 }
 const packIds=Object.keys(packs).map(Number)
 const sessions={packs,packIds,group:id=>(packs[id]?.min||2)+'–12',ready:(id,n)=>n>=(packs[id]?.min||2)&&n<=12}
 if(typeof module!=='undefined')module.exports=sessions
 else globalThis.sesiones=sessions
})()
