# Juego 27 · El flan gigante

Integrar el bloque de accion.js desde el comentario «En cada salón» hasta el cierre de games[27], las dos reglas finales de accion.css, duración y textos de la fila 27 de games.json y, opcionalmente, tests/mejora9.cjs. Sin cambios necesarios en sala.js. Se conservan lift 0, el giroscopio y las señales de sonido rest, bump y total.

El equipo tiene 70 s para recorrer 100 m. Mantener el botón o alzar el borde del móvil cuando baja el lado propio. Soltar o nivelar antes de sobrecorregir. Centrar durante 0,6 s activa el turbo. Para cruzar cada mantel de 20 m se necesitan 0,2 s centrados. Los baches lanzan el postre, el viento empuja, el carrito rebota y el hielo reduce la fricción. A partir de 21 grados hay 1,25 s para corregir y ganar turbo. Si cae, se aplasta, pierde hasta 6 m sin retroceder del último mantel y vuelve en 1,55 s. La puntuación conserva la máxima distancia.

Probado con PORT=3549 node server.cjs y PORT=3549 node tests/mejora9.cjs. Chrome local, TV y mando táctil vertical y horizontal, un bot, 106 estados y sensor simulado. Superado node tests/accion.cjs y 800 simulaciones adicionales a dos bots alternando partidas normales y caídas forzadas. Todos llegaron y vieron los cuatro obstáculos. Servidor detenido.

Pendiente de validar con giroscopio físico y grupos humanos. Un bot puede compensar parte de la inactividad de su compañero. Capturas del catálogo a cargo de integración.
