# Equipo 1 · Juegos 0 y 18

Listos en esta copia. Fusionar únicamente los cambios de estos dos juegos en subastas.js, el CSS añadido desde el comentario «Isla a martillazos · alarmas» al final de subastas.css y las filas 0 y 18 de games.json. Se puede incorporar tests/mejora1.cjs. Sin cambios necesarios en sala.js, server.cjs ni sonido.js. Se mantienen los sonidos de ambiente y adjudicación, y el timbre de votación. Sin dependencias ni commits.

## Isla a martillazos

Se anuncia el próximo reto. Tras los lotes 3, 6 y 9 cada persona vota en secreto. Proteger da 3 puntos con la necesidad cubierta o 1 sin ella. Ir al botín da 2 monedas y 4 puntos si solo una isla sale. Por mayoría, con desempate del capitán del nuevo turno. Si nadie vota se protege. Si no queda ninguna isla con espacio y saldo antes del último lote, el barco da 2 monedas a cada isla con hueco. Se mantienen pujas +1/+3, pasar y consejos privados. El parte revela decisiones de equipo y resultados, sin publicar votos individuales.

## El piso de los colegas

Puja secreta y estancia gratis tras el tercer lote. Discoteca, spa o patio otorgan +2 de valor por lujo de la misma familia, retroactivo. Por defecto se asigna según el asiento si se agota el tiempo. La sección del ático se amuebla en directo. Cada anfitrión dispone de 5 segundos para venderlo de viva voz con una frase cómica. Un aplauso anónimo por invitado y visita, sin efecto en puntos. Votación privada sin autovoto. Se mantienen 5 puntos por voto y el valor dividido por 100 para desempatar.

## Pruebas y alcance

- node tests/subastas-mandos.cjs superado.
- Con PORT=3541 node server.cjs, se superaron PORT=3541 node tests/mejora1.cjs y LARGA=1 PORT=3541 node tests/mejora1.cjs. Chrome local con TV y móvil en sala, bots, comprobación táctil hasta el primer dilema y la reforma. Simulaciones completas con bots para todos los tamaños de grupo, privacidad, puntuación y control de avance. Cuatro formatos desde 320×568 hasta 1280×720. Revisión visual adicional de reto, visita y voto.
- Tras ajustar textos, ocultación del siguiente lote y ayuda de emergencia se repitieron la prueba corta y mandos. Comprobación adicional del barco con ambos saldos a cero. Servidor de prueba detenido.
- No se hizo una partida completa con personas físicas. Las duraciones son orientativas. La presentación oral se hace en el sofá, sin micrófono. Las capturas definitivas quedan para la integración.
