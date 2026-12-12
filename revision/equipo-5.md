# Equipo 5 · Juegos 34–37

Integrados en fiesta.js entre seaArtRiver y La plaza, con estilos exclusivos al final de fiesta.css. Supermercado y regata tienen motores independientes. Sin cambios en la API, sala.js, las dependencias ni el proyecto principal.

## Cambios y referentes

Se revisaron las capturas revision/34.jpg a revision/37.jpg, las referencias de fiesta.md y las indicaciones de mandos de README.md.

- **34 · Carritos cuesta abajo.** Estantes de fruta, pan y botellas, barreras, carros con carga visible, derrape y luces de freno. Escudo de cereales y peso de leche que prolonga la frenada. En cajas avanzadas hay que elegir entre frenar en amarillo por dos puntos o descargar en verde por uno. Se tomó de Circuit Superstars la lectura de miniaturas desde arriba y de Wii Party la respuesta visible para el grupo.
- **35 · Relevo en chanclas.** Costa de juguete con aves, velero, corredores con viseras y dorsal, vuelos de chancla, estrellas y cangrejo. La señal alterna entre buscar y evitar. La ventana dorada variable premia el pase y permite animar al resto del equipo. Las rachas aceleran la animación del corredor. Referentes de Wii Party U y Circuit Superstars.
- **36 · La última boya.** Río con muelles, mantarrayas, espuma y estelas. Lanchas escalonadas con piloto local en primer plano, indicador de alineación, aviso de salto y resultados individuales. Las puertas cambian de carril y cada tres aciertos consecutivos se obtiene una estrella extra. Inspirado en la vista cenital de Ultimate Racing 2D 2 y los puntos de recuperación de SpeedRunners descritos en fiesta.md.
- **37 · Camareros de vértigo.** Terraza nocturna de cabaré con cortinas, focos, ciudad y camareros cuyos guantes acompañan la bandeja. Tres pedidos de colores y vasos diferentes, luces de progreso, ayuda direccional, zona central rápida, caídas y celebración. El vaivén aumenta en cada servicio. Referentes de equilibrio de Wii Party y concurso de verbena de fiesta.md.

## Pruebas

- Superados node --check fiesta.js, node tests/fiesta.cjs y node tests/fiesta-privacidad.cjs. Simulación adicional de 34–37 con cada tamaño permitido, vistas de tele y jugador y bots hasta el final. Verificados escudo, freno, descarga, rotación, racha, salto, fallo de ola e inactividad en la bandeja.
- Chrome con playwright-core en el servidor propio del puerto 3515. Se ejecutó una copia temporal de tests/fiesta-browser.cjs adaptando la importación. Pasaron los doce juegos en 360 × 680, 812 × 375 y 1280 × 800, con comprobación de pulsaciones, palanca, tamaños de botones y desbordamientos. Se reprodujeron secuencias de los cuatro juegos a través de sala.js, con revisión visual de capturas de móvil y tele. Sin errores de página o atributos SVG en estas pruebas.
- El sensor de inclinación no se probó en un teléfono físico. Se mantiene la interfaz de acciones existente. Servidor de prueba detenido y archivos temporales retirados.
