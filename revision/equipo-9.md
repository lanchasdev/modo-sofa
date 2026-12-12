# Equipo 9 · Integración lista

Cambios integrados en los cuatro bloques asignados de puzles.js y al final de puzles.css con selectores exclusivos. Se mantienen los mandos y el sonido de sala.js, la API y las puntuaciones. Sin dependencias nuevas ni commits. Los temporales de pruebas-equipo9 se excluyen de la entrega.

## Cambios y referentes

Se revisaron las capturas revision/24.jpg, 26.jpg, 28.jpg y 30.jpg y las propuestas y referencias descritas en puzles.md.

- **24 · El parte del tiempo.** Nueve paisajes SVG con iluminación por ronda, nube expresiva, origen variable, ráfagas dobles desde la tercera ronda, repetición sincronizada con los turnos, votos por barrio y lluvia o confeti. Referentes Tick Tock por las pistas repartidas y Kahoot! Marble Race por la revelación.
- **26 · Doblaje de saldo.** Seis tiras de cómic, doce objetos dibujados, protagonistas animados y bocadillo privado. 30 inicios, 50 remates y una opción contextual por mano. Votación por frase, pase de finalistas en tele y recuento individual. Referentes Fibbage 4 y Gartic Phone.
- **28 · El dial del grupo.** Escenario de karaoke con silueta urbana, micrófonos cromados, focos, ecualizador y vinilo. Escala táctil y teclado, 28 dilemas, distribución anónima de apuestas al cierre y distancia individual al objetivo. Referentes Wavelength y The Poll Mine.
- **30 · La mudanza imposible.** Camión con bodega de madera, cinchas, cajas, muebles modulares y manifiesto ilustrado. Selección directa y giros por toque repetido, repartos variados, restricciones privadas desde la tercera ronda con dos o más opciones y solución garantizada. Se señalan los choques y los pedidos rechazados. El camión sale al completar la carga. Referentes Typeshift y Tick Tock.

## Pruebas superadas

- node --check puzles.js y node tests/puzles.cjs. Todos los tamaños, bots, inactividad y puntuaciones de referencia.
- tests/puzles-formatos.cjs en Chrome con movimiento reducido a 320 × 568, 844 × 390 y 1366 × 768.
- tests/puzles-navegador.cjs en Chrome con playwright-core, puerto propio 3519, tele y móvil táctil de 390 × 844 para 24, 26, 28 y 30. Prueba complementaria hasta el resultado con toque en mapa, dial y camión, y voto en doblaje. Se revisaron las capturas y se corrigió el resaltado táctil del dial. Servidor detenido.
- Simulaciones adicionales de 1200 rutas de viento, manos de diez jugadores y empates de doblaje, 260 partidas de dial y mudanza y comprobación final de 500 envíos con restricciones y botones válidos.

La prueba móvil fue por emulación de Chrome, sin dispositivos físicos.
