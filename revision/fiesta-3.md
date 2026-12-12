# Juego 3 · Gol de barrio

Listo para integrar desde esta copia. En accion.js se modificaron las funciones entre dirs y sportsFade, y el bloque de streetPlayer hasta antes de zones. En accion.css solo se añadió al final el bloque «Gol de barrio» con data-game="3". En games.json solo cambiaron duración, descripción y mando del índice 3. Incluye tests/mejora3.cjs. Sin dependencias nuevas ni commits.

## Controles y partida

- Palanca analógica y cuatro botones. kick 0 pasa en la dirección elegida o da un toque en 1v1. kick 1 y 2 tiran arriba o abajo. Se puede pulsar hasta 0,28 s antes de recibir.
- kick 3 hace sprint sin balón o regatea con protección breve. Recarga de 2,4 s. Tira durante los siguientes 0,7 s para lanzar un cañonazo.
- Tres tramos de 30 s. Primero activa la escuadra superior durante 3 s con pase, pared en duelo o regate. Después se alternan en orden aleatorio los goles dobles desde campo propio y los remates de primeras tras recuperar o recibir. En empate hay hasta 20 s de gol de oro.
- Rebotes en postes, tiros con detección de bloqueos por subpasos, pases adelantados, robo y parada. Saque del equipo que recibió el gol. Los bots eligen antes de ejecutar los tiros, cubren y buscan huecos.
- Celebración con confeti, dorsal y asistencia. Tiros y paradas por equipo en el campo. Datos personales en el mando.

## Verificación

Con PORT=3543 node server.cjs se ejecutaron node tests/accion.cjs y PORT=3543 node tests/mejora3.cjs. Pasaron. La prueba específica incluye 24 partidos con bots de 2, 4, 6 y 8 jugadores, cañonazo, recarga, asistencia, remate, tiro lejano, parada y saque. Chrome local con TV 1366×768, móvil 320×568, 390×844, 640×320 y 844×390, inversión de mando y dos dedos. Revisión visual en vertical y horizontal. Servidor detenido.

## Sala y límites

No hay cambios obligatorios de API ni de sala.js. Conviene actualizar profile[3] a «Palanca para moverte. Regatea y tira enseguida para lanzar un cañonazo». La sala usa el sonido actual de kick también en el sprint. El podio compartido muestra solo puntos y corta la celebración del gol de oro. Para añadir estadísticas al podio, en phase result con id===3 leer g.s.stats[x.i] con goals, assists, shots, saves, steals, passes y dribbles. Los goles cuentan tantos reales y los puntos del equipo incluyen las bonificaciones. El ritmo en duelos de bots es alto. No se ha probado con varios humanos en dispositivos físicos.
