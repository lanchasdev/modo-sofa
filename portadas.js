// Portadas 3:2. Cada ilustración lleva sus propias luces, formas y tipografía.
;(() => {
 const seq=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('')
 const group=(t,body)=>`<g transform="${t}">${body}</g>`
 const at=(x,y,body,r=0,s=1)=>group(`translate(${x} ${y}) rotate(${r}) scale(${s})`,body)
 const path=(d,c,stroke='none',w=1)=>`<path d="${d}" fill="${c}" stroke="${stroke}" stroke-width="${w}"/>`
 const dot=(x,y,r,c,a=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity="${a}"/>`
 const rect=(x,y,w,h,r,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
 const grad=(id,colors,kind='v')=>{
  const tag=kind==='r'?'radialGradient':'linearGradient'
  return `<${tag} id="${id}" ${kind==='v'?'x2="0" y2="1"':''}>`+colors.split(' ').map((color,j,a)=>`<stop offset="${j/(a.length-1)}" stop-color="#${color}"/>`).join('')+`</${tag}>`
 }
 const ink='#150f39',gold='url(#gold)',paper='url(#paper)',white='#ffffed',steel='url(#steel)'
 const star=(x,y,s=1,c=white)=>at(x,y,path('M0-29Q2-3 19 0Q2 3 0 29Q-2 3-19 0Q-2-3 0-29',c),12,s)
 const gems=(n,r,sz)=>seq(n,i=>group('rotate('+360*i/n+')',dot(0,-r,sz+4,'#ffb439',.34)+dot(0,-r,sz,white)))
 const coin=(x,y,r,s)=>at(x,y,group('scale(.6 1)',dot(9,8,66,'#aa510b')+dot(0,0,66,gold)+dot(0,0,54,'#bf5f09')+dot(0,3,51,'#ffb629')+star(0,0,1.35)),r,s)
 function title(word,y,w,size,color,base,slant=0){
  const glyph=(dy,outline,width,fill)=>`<text x="0" y="${dy}" font-family="Arial Black,Arial,Helvetica,sans-serif" font-size="${size}" font-weight="1000" letter-spacing="-3" text-anchor="middle" textLength="${w}" lengthAdjust="spacingAndGlyphs" fill="${fill}" stroke="${outline}" stroke-width="${width}" paint-order="stroke">${word}</text>`
  return at(450,y,group('skewX(-6)',glyph(14,ink,23,ink)+glyph(9,base,12,base)+glyph(0,ink,15,ink)+glyph(0,white,4,color)),slant)
 }
 function cover(id,light,mid,dark,art,titles,casino=id>45&&id<=51){
  const defs=grad('bg',[light,mid,dark].join(' '),'r')+grad('gold','ffffda ffdc52 ff9c27 ffde71 b15b00','h')+grad('steel','5577b0 ffffff 95c3f5 355288 182448 82e6fd','h')+grad('paper','ffffff fff9df d7c4c6')+grad('lemon','ffffdf fff38c ffbe00 ff8228')+grad('rose','fff8a0 ff669d ff1767 bf003b')+grad('aqua','e5fffb 64faff 05c2ff')+grad('velvet','ff776f b31e45 520e32 220929')+grad('skin','ffdeb0 ff955b e9532f')
  const bg=rect(0,0,900,600,0,`#${dark}`)+`<ellipse cx="450" cy="370" rx="760" ry="540" fill="url(#bg)"/>`
  const rays=at(450,380,`<g opacity="${casino ? .06 : .12}">`+seq(30,i=>group('rotate('+i*12+')',path('M0 0L-31-800H45Z',white)))+'</g>')
  const trim=casino?at(450,388,seq(3,i=>`<circle r="${362+i*28}" fill="none" stroke="#f8c175" opacity="0.5" stroke-width="${i===1?6:2}"/>`)+gems(52,390,5)):''
  const dots=seq(76,i=>dot((i*343+id*57)%913,(i*131+id*21)%609,2+i%14,casino?'#ffc159':'#fff',.04+(i%7)*.026))
  const confetti=casino?'':seq(47,i=>at((i*317+id*11)%901,(i*213+id*101)%615,rect(-6,-14,12,28,2,['#ffdb3c','#00f4ee','#ff4281',white][i%4]),i*41,.35+i%8/8))
  const lights=star(61,299,1.2)+star(837,212,.75)+star(id===50?228:152,id===50?319:445,.62)+star(758,356,1)+star(196,49,.55)+star(703,61,.64)
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="900" height="600" viewBox="0 0 900 600" stroke-linejoin="round" stroke-linecap="round"><defs>${defs}</defs>${bg+trim+rays+dots+confetti+art+lights+titles}</svg>`
  return 'data:image/svg+xml,'+encodeURIComponent(svg).replace(/'/g,'%27').replace(/\(/g,'%28').replace(/\)/g,'%29')
 }
 const lemon='url(#lemon)',rose='url(#rose)',aqua='url(#aqua)'
 function cup(c){
  const body='M-110-120H110L79 128Q0 161-79 128Z'
  return path('M-60-80L-84-189L-157-195','none',ink,25)+path('M-60-80L-84-189L-157-195','none','#fffcaf',13)+path(body,c,ink,16)+
   path('M-100-111L-70 120Q-37 137-21 124L-48-109Z','#ffffff30')+
   path('M78-112L49 131L75 125L104-109Z','#2e025c4a')+
   rect(-124,-138,248,38,19,ink)+rect(-118,-135,236,23,11,white)+
   path('M-86-72L-78-11M-74 13L-72 27','none',white,11)+
   star(0,10,2.1)+path('M-65 99Q-2 119 58 99','none','#ffffff75',7)
 }
 const toast=at(304,465,cup(rose),22,1.08)+at(595,465,group('scale(-1 1)',cup(aqua)),-22,1.08)+
 at(450,297,seq(7,i=>group('rotate('+(i*25-75)+')',path('M-4-37L-14-87L11-78Z',lemon)))+star(0,0,1.5))
 function bubble(color){
  return path('M40 89L80 139L83 75C199-3 74-130-55-93C-214-47-137 133 40 89Z',color,ink,13)+
  path('M-85-7Q-57-57-33-14M19-22Q40-62 70-32','none',ink,14)+path('M-52 27L57-3Q50 73-3 65Q-39 62-52 27Z',ink,ink,7)+
  path('M-19 55Q2 24 31 42Q11 72-19 55Z','#ff526f')+
  path('M-43 27L49 2L38 19L-29 40Z',white)
 }
 const mic=rect(-48,0,96,274,30,ink)+rect(-39,0,78,264,24,steel)+rect(-18,137,36,66,15,ink)+rect(-9,149,18,24,6,'#ff336f')+
 dot(0,-27,126,ink)+dot(0,-27,116,steel)+dot(0,-27,106,'#2f315c')+
 seq(13,i=>{const y=i*15-90,cols=Math.floor(Math.sqrt(10000-y*y)/15);return seq(2*cols+1,j=>dot((j-cols)*15,y-27,5,j<cols?'#c5ecff':'#8c92bb'))})+
 rect(-127,-36,254,32,14,ink)+rect(-124,-32,248,20,10,steel)+star(-79,-96,1.1)
 const jokes=at(226,407,bubble(lemon),-12,1.16)+at(697,414,group('scale(-1 1)',bubble(aqua)),16,1.08)+at(444,440,mic,17)
 const hand=path('M-89 210L-81 101Q-118 64-122 17L-136-59Q-135-96-104-88Q-85-84-69-30L-71-141Q-70-184-31-172L-17-149L-9-197Q1-232 33-220Q54-213 53-174L65-195Q96-221 114-189L107-154Q153-185 161-147L129 4Q120 66 64 109L62 210Z','url(#skin)',ink,13)+
 path('M-18-153L-16-67M53-174L43-61M107-154L87-53M-69-30Q-15-19-23 42M-70-33L-73-2','none','#bb472e',9)+
 path('M-117-61L-110-37M-56-139L-54-87M13-188L8-121M85-175L78-129','none','#fff1c6',10)+
 rect(-96,114,175,46,16,ink)+rect(-90,120,164,34,11,aqua)+seq(7,i=>star(i*22-74,137,.42,ink))
 const never=at(162,529,hand,-28,.83)+at(746,536,group('scale(-1 1)',hand),26,.87)+at(435,482,hand,8,1.04)+star(312,350,1.25)+star(636,407,.9)
 const pockets=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26]
 const wheel=dot(0,0,414,ink)+dot(0,0,406,gold)+dot(0,0,395,'url(#velvet)')+dot(0,0,371,gold)+dot(0,0,365,'#31112a')+dot(0,0,352,gold)+
 seq(pockets.length,i=>group('rotate('+i*360/pockets.length+')',path('M-29.5-348Q0-351 29.5-348L20-238H-20Z',i===0?'#00ac73':i%2?'#da1036':'#111129','#ffd689',2)+
 path('M-22-277L22-277L18-241H-18Z','#16052177')+
 `<text y="-293" text-anchor="middle" font-family="Georgia,serif" font-weight="bold" font-size="35" fill="#fff6da">${pockets[i]}</text>`))+
 dot(0,0,242,gold)+dot(0,0,233,'url(#velvet)')+gems(37,212,4)+dot(0,0,153,gold)+dot(0,0,146,'#450d28')+
 seq(4,i=>group('rotate('+i*90+')',rect(-15,-174,30,180,12,gold)+dot(0,-168,28,gold)+dot(-8,-177,8,white)))+dot(0,0,74,gold)+dot(0,0,53,'#98461a')+dot(0,-6,50,lemon)+dot(-17,-26,14,white)
 function chip(c){
  return dot(0,8,94,ink)+dot(0,0,91,c)+seq(8,i=>group('rotate('+45*i+')',path('M-12-88H12L10-63H-10Z',white)))+dot(0,0,66,gold)+dot(0,0,60,c)+gems(14,49,2)+star(0,0,1.2)
 }
 const roulette=at(450,530,group('scale(1 .78)',wheel),0,1.05)+
 path('M405 324Q546 290 655 387Q550 319 405 324','#fff6c078')+dot(650,392,37,'#180b2599')+dot(650,383,35,paper)+dot(640,370,12,white)+
 at(87,563,chip('#f03250'),19,1.45)+at(810,552,chip('#028485'),-12,1.32)+star(277,291,1.2)
 const reel=rect(-95,-118,190,236,25,ink)+rect(-86,-109,172,218,16,'url(#paper)')+
 path('M-81-103H81V-64Q0-78-81-64Z','#a770744d')+path('M-81 103H81V64Q0 78-81 64Z','#77324b52')+
 path('M-56-62H64L62-24Q21 2 21 68H-37Q-32 19 18-21H-26V-8H-56Z',rose,'#7f173e',8)+path('M-42-49H44','none','#fff4ba',9)
 const slots=at(452,433,rect(303,-146,24,190,11,steel)+dot(315,-158,45,ink)+dot(315,-158,38,rose)+dot(303,-173,10,white)+
 rect(-350,-151,700,390,50,ink)+rect(-341,-144,682,370,49,gold)+rect(-331,-135,662,350,44,'#84254b')+
 seq(3,i=>at(i*194-194,3,reel))+seq(2,i=>seq(9,j=>dot(i*621-311,j*27-102,7,white)))+
 seq(20,i=>dot(i*30-285,146,7,white)), -4)+coin(794,508,32,1.76)+coin(111,343,-21,1.2)+coin(103,579,48,1.8)
 const heart=path('M0-27C-57-105-125-29 0 65C125-29 57-105 0-27Z','#d3113d')
 const spade=path('M0-69C-120 16-58 73-9 33L-24 64H24L9 33C58 73 120 16 0-69Z',ink)
 function card(rank,suit,color){
  const corner=`<text x="-115" y="-119" fill="${color}" font-family="Georgia,serif" font-weight="bold" font-size="59">${rank}</text>`+at(-91,-85,suit,0,.32)
  return rect(-142,-193,284,386,25,ink)+rect(-134,-185,268,370,19,paper)+corner+group('rotate(180)',corner)+at(0,0,suit,0,1.4)
 }
 const blackjack=at(354,448,card('A',spade,ink),-19,1.19)+at(557,449,card('10',heart,'#d3113d'),14,1.19)+
 at(125,520,chip('#ed2846'),-10,1.3)+at(760,567,chip('#104275'),12,1.56)+at(275,617,chip('#0e987f'),-17,1.08)+coin(771,305,28,1.2)
 function racer(coat,mane,silk){
  return path('M-390 171Q-241 68-172-68L-324-40Q-262-92-94-110L-190-143Q-98-158-21-115L0-170Q30-157 44-103L85-157Q101-95 76-69L211 42Q249 81 206 112Q175 143 129 111L30 71Q-13 135-37 288H-435Z',coat,ink,12)+
  path('M-413 193L-296 51L-396 66Q-326 12-221-23L-343-35L-171-91L-257-144Q-101-162 9-91Q-59-38-101 86L-111 32Q-210 177-413 193Z',mane,ink,10)+
  path('M-281 16Q-131-39-69-86Q-111-21-281 16M-138-117L-33-92L-102-88Z','#fff7cd55')+
  path('M-47 8Q-21 73 34 58L146 102L118 137L33 89Q-46 154-102 240Q-76 169-65 85Z','#350c3955')+
  path('M63-65L200 48L164 58L72-19L51-19Z',paper)+
  path('M134 108Q141 46 198 38Q241 72 211 102Q181 135 134 108Z',mane)+
  path('M-17-91L60 66L-224 162M60 66L132 75M109 100L167 14','none',ink,30)+
  path('M-17-91L60 66L-224 162M60 66L132 75M109 100L167 14','none',silk,18)+
  dot(60,66,23,ink)+dot(60,66,17,gold)+dot(60,66,7,ink)+dot(188,63,12,ink)+
  dot(66,-4,26,ink)+dot(66,-4,21,white)+dot(74,-4,14,ink)+dot(77,-10,5,white)+
  path('M32-44L83-22M162 92Q167 105 205 99','none',ink,10)
 }
 const derby=seq(12,i=>at(0,250+i*31,rect(0,0,180+i*97%320,7,4,'#ffec9caa'),-8))+
 at(509,429,racer('url(#skin)','#4e1736','#23f4da'),-6,1.19)+
 at(847,172,seq(3,i=>seq(14,j=>rect(i*30,j*30,31,31,0,(i+j)%2?ink:white))),4)
 function ball(n,c,x,y,r,s){
  return at(x,y,dot(0,7,119,ink)+dot(0,0,113,c)+dot(0,0,86,'#420b4466')+dot(0,-4,80,paper)+
   `<text text-anchor="middle" y="30" fill="${ink}" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="96" letter-spacing="-5">${n}</text>`+
   path('M-88-46Q-70-81-32-94','none',white,11)+dot(-94,-26,5,white),r,s)
 }
 const bingo=at(451,436,seq(15,i=>group('rotate('+24*i+')',path('M-67-104L0-'+(i%2?282:361)+'L67-104Z','#ffcf33'))))+
 ball(23,aqua,127,478,-21,1.11)+ball(8,rose,770,390,19,1.02)+ball(55,'url(#velvet)',649,589,8,1.13)+
 ball(7,lemon,461,421,10,1.57)+ball(42,rose,261,570,-12,.94)+star(569,289,1.2)+star(344,497,1.4)
 const pip=(x,y)=>dot(x,y+3,17,'#ffffffaa')+dot(x,y,17,ink)+dot(x-3,y-4,10,'#3f2957')
 function die(c){
  return path('M-110-80L-47-137Q-41-143-30-143H117Q139-143 139-119V34Q139 49 130 58L79 112Z',c,ink,10)+
   path('M90-70L134-123V43L83 102Z','#37093666')+
   group('matrix(.83 0 -.83 .8 -6 -139)',pip(64,31))+
   group('matrix(.45 -.51 0 .84 89 -68)',pip(50,40)+pip(50,105)+pip(50,170))+
   rect(-117,-82,205,202,29,ink)+rect(-108,-73,188,183,22,c)+
   pip(-69,-33)+pip(42,69)+pip(-69,69)+pip(42,-33)+pip(-14,18)
 }
 const bluff=at(238,356,rect(-122,-175,244,286,61,ink)+rect(-111,-163,222,265,54,'url(#velvet)')+
   rect(-110,-117,220,14,7,gold)+rect(-125,29,250,42,18,gold)+
   group('scale(1 .42)',dot(0,195,137,ink)+dot(0,195,127,gold)+dot(0,195,116,'#200923'))+
   path('M-89 59L-15 76Q-37 125-89 59M89 59L15 76Q37 125 89 59',white)+dot(-40,84,10,ink)+dot(40,84,10,ink),21,1.16)+
   at(680,441,die(rose),19,1.15)+at(436,466,die(paper),-13,1.27)+coin(114,569,47,1.31)+star(543,295,1.4)
 globalThis.portadas={
  56:'visuales/hd/56.webp',53:'visuales/hd/53.webp',54:'visuales/hd/54.webp',55:'visuales/hd/55.webp',
  43:cover(43,'ff8449','d52273','3b0d6a',toast,title('RETO O',103,389,100,aqua,'#096aa6',-4)+title('BRINDIS',209,666,137,lemon,'#d33a2b',-4)),
  44:cover(44,'f537a4','6d16ae','160e51',jokes,title('CHISTES',129,672,130,lemon,'#e54e21',3)+title('A QUEMARROPA',223,754,89,paper,'#b748e1',-3)),
  45:cover(45,'88fbf7','05a4db','432095',never,title('YO NUNCA',127,700,129,paper,'#551da5',-3)+title('EXPRÉS',237,537,112,lemon,'#cb344c',-3)),
  46:cover(46,'d13250','721747','180d28',roulette,title('RULETA',116,546,117,lemon,'#8e3219')+title('DE MEDIANOCHE',211,761,87,paper,'#a11646')),
  47:cover(47,'dd510f','b7195a','320938',slots,title('SLOTS',127,510,136,lemon,'#c53722',-4)+title('DE LA SUERTE',221,652,86,paper,'#c9283c',-4)),
  50:cover(50,'ffef81','f46a27','721546',derby,title('DERBI',117,489,124,lemon,'#bd3621',-4)+title('DE SOFÁ',214,572,97,paper,'#d12551',-4)),
  51:cover(51,'ff5792','a018ab','290958',bingo,title('BINGO',125,562,136,paper,'#f32981',3)+title('A GRITOS',220,609,101,lemon,'#bd2047',-3)),
  52:cover(52,'48ffe8','086c93','140a37',bluff,title('DADOS',118,548,123,lemon,'#b5354a',-3)+title('DE FAROL',212,630,99,paper,'#1253ac',-3)),
  49:cover(49,'ffdc68','fb6a38','751039',
   at(455,448,group('scale(1 .52)',rect(80,-35,335,70,34,ink)+dot(0,0,234,ink)+dot(0,-10,224,steel)+dot(0,-10,205,'#342448')+dot(0,-10,177,'#5e4169')),-9)+
   at(431,322,path('M0-118C-89-118-148 107 0 107S89-118 0-118',paper,ink,10)+
   dot(-34,4,11,ink)+dot(34,4,11,ink)+dot(0,31,14,ink)+dot(-51,28,10,'#ff9b78')+dot(51,28,10,'#ff9b78'),13)+star(270,341,1.8)+star(560,233,1.4),
   title('¡AL HUEVO!',161,758,143,lemon,'#c24618',-4),false),
  48:cover(48,'03b28b','056255','051e28',blackjack,title('VEINTIUNO',165,759,150,lemon,'#933419'))
 }
})()
