# Equipo 2 · Juego 1 · Chiringuito a la deriva

Listo para integrar el bloque de cocina de accion.js, el apéndice exclusivo de accion.css, la fila 1 de games.json y tests/mejora2.cjs. Sin cambios de API ni dependencias.

- Ocho entregas compartidas en un máximo de dos minutos. Los dos primeros pedidos son fríos. Desde la tercera entrega se cocina en la plancha. Tras cinco entregas llega el cangrejo, hay hasta tres bandejas y las olas son más frecuentes. Cada tres exprés seguidos se aplaza la ola cinco segundos y se prolonga la propina de los pedidos activos.
- Ir desplaza al chef entre puestos, incluso a uno ocupado. Pasar mueve o intercambia bandejas. Añadir usa el ingrediente del puesto actual. Lanzar lo envía al primer pedido compatible a distancia. El botón central permite asar, sacar en verde, enfriar para repetir o espantar al cangrejo. La entrega es automática en los extremos.
- Primer pedido fijo en los puestos 1 y 2 para aprender. Los bots se mantienen en su estación y colaboran con lanzamientos y pases. El vuelo es visual, el ingrediente se acredita al pulsar. Se conserva el audio existente de olas, acciones y entregas.
- No se requiere modificar sala.js. Opcionalmente se puede actualizar profile[1] a «Ir mueve al chef. Pasar mueve la bandeja. Añade o lanza fruta y saca en verde». La leyenda del mando está oculta por CSS y se muestra la pista contextual. Reiniciar servidor y regenerar capturas al fusionar.

## Pruebas

- node tests/accion.cjs superado.
- PORT=3542 node server.cjs y PORT=3542 node tests/mejora2.cjs superado. 30 partidas deterministas con 2–6 bots, todas con ocho pedidos. Casos de lanzamiento, movimiento, combo, plancha, quemado y rescate, ola y cangrejo.
- Chrome local con TV, móvil táctil emulado y bot. Puntuación compartida de un pedido, aviso en TV, botones y tablero en 320×568, 390×844, 640×320 y 844×390. También superado el caso 1 de tests/accion-browser.cjs ejecutado en memoria. Revisadas capturas de TV y móvil. Sin prueba con varios teléfonos físicos. Servidor de prueba detenido.
