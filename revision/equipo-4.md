# Equipo 4 · Juegos 31 a 33

Cambios integrados en los bloques propios de fiesta.js y al final de fiesta.css. Sin nuevas dependencias, cambios de API, archivos raster ni commits. Se conserva el audio de sala.js.

## Gran Premio del Paseo · 31

La maqueta costera incorpora gradas, faros, banderines, oleaje, barcos y reflejos. El dial avisa del derrape, las ruedas dejan marcas y humo y la meta muestra la diferencia entre los dos primeros. Mantener de 60 a 84 durante dos segundos acumulados en curva sin derrapar da turbo al salir. En las vueltas 2 y 3 se puede soltar para tomar el atajo o mantener para activar el turbo. Sigue funcionando con el pedal y la acción de gas de sala.js.

## Copiloto de feria · 32

Noria, casetas, luces, farolillos de formas distintas y coches bicolor. El móvil sigue a la pareja y la tele reúne todas las pistas. Algunos puestos anuncian cruces. El imán duplica o triplica en la franja dorada y admite un solo uso por puesto. La puntuación y los efectos distinguen aciertos, perfectos y fallos. Se mantienen los roles privados y el intercambio a mitad de partida.

## Rally de sobremesa · 33

Votación con tres miniaturas sobre mantel, curva con fresas, puente sobre mermelada y rampa entre galletas y tostadas. La pieza elegida se amplía. La tostadora animada indica el cambio, y los coches saltan o derrapan al resolver. Una marcha correcta suma una galleta. En los tramos 3, 5, 7, 9 y 10 suma dos si la última pulsación cae en la franja dorada. Se ocultan votos, marchas y bonus hasta el resultado.

## Referentes

Se revisaron las capturas revision/31.jpg, 32.jpg y 33.jpg y las notas de fiesta.md. Se aplicaron la anticipación visible de Wii Party, la separación de información entre pantallas de Wii Party U y Highway Rollers, el volumen y los bordillos de Circuit Superstars y la construcción por piezas de Speed Rivals. El arte SVG se dibujó para estos juegos.

## Verificación

- Pasaron node --check fiesta.js, tests/fiesta.cjs y tests/fiesta-privacidad.cjs. En el 31 los seis bots probaron ambas rutas y el acelerador continuo quedó 2848 frente a 3160 del bot.
- En el 32 se comprobaron las 12 rondas con 4, 6 y 8 personas, el bloqueo de la segunda activación, los fallos, el cambio de roles y 36 puntos para una pareja perfecta.
- En el 33 se simularon diez tramos con 2 y 8 personas. El acierto perfecto dio 15, el normal 10 y el fallo 0. Se comprobó que una corrección tardía sustituye al bonus y que el resultado no se duplica.
- Pasó tests/fiesta-browser.cjs en Chrome por el puerto 3514, cargando playwright-core en memoria sin editar el test. Se probaron móvil vertical, horizontal y tele, pulsación continua y cambio a solo mando. En salas con bots se acertaron un farolillo y una marcha mediante toques reales de Playwright.
- Se revisaron vistas adicionales de 320 × 568, 360 × 680, 640 × 320 y tele con ocho jugadores. Se ajustó la escala para dejar sitio al marcador. No se probó un acelerómetro físico. Servidor propio detenido.
