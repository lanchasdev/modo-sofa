# Equipo 7 · Integración lista

Los cambios de juego están en los bloques 2, 4, 7 y 10 de puzles.js y al final de puzles.css. Se conservan el motor, los controles de sala, el sonido de confirmación y acierto de sala.js, las pruebas y las dependencias. Sin commits.

## Cambios y referentes

Se revisaron las capturas revision/2.jpg, 4.jpg, 7.jpg y 10.jpg, las reglas y los referentes descritos en puzles.md.

- **2 · El último tren.** Estación nocturna art déco, reloj, tren, maleta, semáforo y doce pictogramas. Horarios variables, pistas de exclusión y mensajes divididos para grupos grandes. El reintento explica un descarte y la solución tacha el dato incompatible de cada tren. Tick Tock y The Past Within inspiran las pistas complementarias.
- **4 · Ni de coña.** 36 preguntas en doce grupos, seis paisajes, avión que despega y asientos anónimos. La previsión del móvil excluye el voto propio. La tele revela el total y cada móvil explica su diferencia. The Poll Mine y Kahoot! Marble Race inspiran la encuesta y su desenlace.
- **7 · El cambio de turno.** 22 productos SVG, cajas, toldos, bombillas y persianas. Mapa y botones por color, lupa privada de un uso, dos rondas finales con sustituciones de color o silueta similar. Se ilumina la caja y se amplía el antes y el después con el total de aciertos. Inspirado en la comparación temporal de The Past Within y la revelación de Gartic Phone.
- **10 · Marea baja.** Cuatro costas, arrecife, cueva, palmera, faro, brújula, velero y oleaje. Las pistas pasan de nombres a hitos y orientación. Las tiendas muestran plazas y ocupación, con capacidades variables según el grupo. Siempre hay sitio para todos entre las tres calas seguras. Progreso de víveres, inundación y avisos privados. Tick Tock y PlayLink inspiran el reparto de información y las decisiones privadas.

## Verificación

- node --check puzles.js y node tests/puzles.cjs correctos. Simulación adicional de 3.480 rondas de 7 y 10 con todos los tamaños de grupo, un cambio único, privacidad previa, capacidad suficiente y puntuación óptima.
- Chrome con playwright-core, puerto propio 3517. tests/puzles-formatos.cjs sin incidencias a 320×568, 844×390 y 1366×768. tests/puzles-navegador.cjs 2 4 7 10 correcto con tele, móvil táctil emulado, bots y confirmaciones.
- Tras ajustar el cierre de las persianas y las indicaciones privadas se repitieron los formatos y el recorrido de navegador con una comprobación adicional de apertura al segundo. Se revisaron las cuatro revelaciones en Chrome. Sin pruebas en dispositivos físicos. Servidor de pruebas detenido.
