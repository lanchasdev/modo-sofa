# Equipo 8 · Integrado y verificado

Cambios en los bloques 13, 16, 19 y 22 de puzles.js y al final de puzles.css. Sin dependencias ni cambios en sala.js. Se conservan los sonidos y acciones de sala. Revisamos AGENTS.md, las cuatro capturas de revision/ y las propuestas y referentes descritos en puzles.md.

- **13 · ¿Antes o después?** Casete con 21 pegatinas SVG asociadas a los hitos, carretes y paisaje en tres ambientes. La cinta viaja a la respuesta al revelar el año. Intervalos más estrechos al avanzar. Una ficha permite doblar o eliminar una respuesta incorrecta. Referente de ritmo y revelación en pantalla compartida, Kahoot! Marble Race.
- **16 · El crítico infiltrado** Comedor con iluminación, flores y antifaz, doce platos SVG en la carta, la mesa y las comandas. Nuevos encargos y preguntas para defender el menú, recuento y veredicto personal. Bots eligen y votan por afinidad. Referentes de información privada y deducción, Hidden Agenda, Push the Button y Fibbage 4.
- **19 · La caja del museo** Latón, jade, seis símbolos de esmalte y tres reliquias. Cada mando anticipa los dos giros y conserva la pista ajena. Cambian los interlocutores cuando el grupo lo permite y el orden de las ruedas en las vitrinas 2 y 3. Tras un fallo se ve el número de aciertos y la penalización. El cierre ilumina la reliquia. Referentes de pistas repartidas, Tick Tock y The Past Within.
- **22 · Un píxel de más** Galería arcade, dos robots expresivos, contador por fase y marcadores de valor y aciertos. 22 mosaicos en total, siete por partida sin repetir, con rival de color parecido cuando existe. Las cuatro opciones se ven en la tele. Se conserva el bloqueo inmediato y la puntuación 3/2/1. Referentes de atención entre pantallas, AirConsole y PlayLink.

## Verificación

- node --check puzles.js y node tests/puzles.cjs pasaron para todos los puzles.
- Chrome con playwright-core, tests/puzles-formatos.cjs sin incidencias a 320×568, 844×390 y 1366×768. Inspección visual adicional de los cuatro mandos y escenas de tele.
- tests/puzles-navegador.cjs 13 16 19 22 pasó en Chrome con salas reales en el puerto 3518 y mandos táctiles emulados de 390×844. Se reinició el servidor para sincronizar las versiones de cliente y servidor. Servidor de prueba cerrado.
- Simulaciones adicionales del equipo con 800 rondas del 13, 100 partidas del 16 y 100 por juego del 19 y 22. Cubiertos los 22 dibujos, los dos sentidos de giro, la propiedad de las ruedas, reintentos, bloqueos y puntos por fase.
- Sin pruebas en dispositivos físicos. El coordinador integra los archivos y regenera el HTML distribuible.
