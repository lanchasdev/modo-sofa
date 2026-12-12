# Equipo 2 · Acción en el salón

Los cambios se recogen en los bloques de los juegos 11, 14, 17 y 20 de `accion.js` y al final de `accion.css`. Se mantienen la API, los mandos de sala, el audio de sala y la privacidad del código y de las órdenes. Todos los dibujos se componen en SVG dentro del juego.

## Cambios y referentes

- **11 · Misión verbena.** Plaza nocturna con escenario, músicos, público y 16 accesorios animados. Cada elección mueve al personaje y activa efectos. Se pueden corregir las órdenes durante dos segundos cuando todos han contestado. Los efectos rotan con cada acierto y el tiempo baja hasta cinco segundos. Inspirado en el reparto verbal de Spaceteam y GameNight y en la iluminación de verbena de `fiesta.md`.
- **14 · Obras a medianoche.** Viaducto nocturno, grúa, tráfico, cinco paradas y autobús que recorre las curvas al completar la vía. Rutas de hasta tres niveles con seis tipos de tramo y rotación de puestos. La cuenta baja de doce a seis segundos. Si se agota, se conservan los aciertos y aparecen guías de reparación. Referentes de Unrailed! y AirConsole para la distancia como reloj y la asociación entre puesto y mando.
- **17 · Tándem de feria.** Noria, carpas, guirnaldas, ciclistas articulados, banderas ondulantes, línea de recogida y aviso de relevo. Los pedales y el manillar aceptan órdenes simultáneas. Tres aciertos seguidos dan impulso, sin sumar puntos extra. Un piloto automático decide una vez por bandera. Referentes de Lovers in a Dangerous Spacetime y Heave Ho para el reparto de funciones y el control mantenido.
- **20 · Aduana lunar.** Puerto espacial, planeta anillado, estaciones, naves animadas, cajas y escáneres. Cada puerta muestra la proximidad de la carga y confirma el resultado. Cada lote incluye las cuatro formas, acelera la cadencia hasta un límite y cambia de clave al vaciarse la cinta. Referentes de Spaceteam y AirConsole para pistas privadas y correspondencia entre pantalla y mando.

Se han consultado `AGENTS.md`, `cooperativos.md` y las cuatro capturas originales de `revision/`.

## Verificación

- `node --check accion.js` y `node tests/accion.cjs` superados. Simulación de todos los tamaños admitidos, acciones, puntuación y privacidad.
- Casos adicionales de corrección de órdenes, 500 partidas de rutas con reintentos, relevos de tándem con 32 aciertos y pulsaciones simultáneas, desvíos y cambios de código en partidas de 2 a 6 puestos.
- Chrome mediante playwright-core, canal chrome, servidor propio en el puerto 3512. Prueba de sala y conexión por código, tele 1366 × 768 y móvil táctil emulado a 320 × 568, 390 × 844, 640 × 320 y 844 × 390. Verificados los grupos mínimos y máximos, la pulsación de controles, la vista de mando cuando está disponible y los límites del tablero y los botones. Revisión visual antes y después de tocar. Se repitieron 14 y 17 tras ajustar los extremos de las calles y la posición de los avisos.
- Se usaron bots junto al móvil emulado. Queda fuera de la prueba el comportamiento de varios teléfonos físicos por wifi.

