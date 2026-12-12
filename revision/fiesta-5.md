# Juego 34 · Carritos cuesta abajo

Implementado en el bloque del supermercado de fiesta.js, al final de fiesta.css y en la fila de games.json. Se mantienen los 60 segundos, 20 cruces y 2–6 participantes. Sin cambios de API ni de sala.js. No se necesitan integraciones ni dependencias.

- Palanca o inclinación para elegir pasillo. El freno mantenido resiste empujones y permite cobrar +2 en amarillo. La leche da peso para los choques y alarga la frenada. Los cereales salvan un golpe.
- Caja de madera +1 sin frenar a los 1,3 s. Hay que volver al verde antes del cruce a los 2,35 s. Varios carros pueden romperla a la vez. Los sustos avisan del próximo pasillo antes de mover el verde.
- Con 3 puntos de desventaja al inicio del tramo, un cupón añade +1 al cruzar con éxito. Chispas y retroceso limitado a un choque por tramo, astillas, señalización y prioridad visual para el carro propio. Bots con rutas y decisiones variables.

Pruebas superadas con PORT=3545 node tests/mejora5.cjs y servidor local. Chrome en sala con un bot, dos dedos, cancelación, modo mando, 360×680 y 740×360. Simulación de partidas completas con 2 y 6 bots y comprobaciones de las mecánicas. tests/fiesta.cjs devolvió resultados para ambos tamaños del juego 34. Tras revisar capturas con 6 bots, se dibujó al jugador local al final para evitar ocultarlo y se repitió la simulación con todas las vistas y node --check fiesta.js.

Sin prueba de sensores físicos. Audio compartido existente sin modificar. Servidor de prueba detenido. Una captura redundante en cola falló por arrancar tras cerrar el servidor. Las capturas de revisión se habían obtenido por separado.
