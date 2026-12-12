# Equipo 1 · Integrado y verificado

Recoger accion.js y accion.css de esta copia. Cabecera, helpers compartidos y bloques desde el 11 intactos. Solo se añadieron reglas CSS al final con selector de juego. Sin dependencias nuevas. Se conserva el audio de sala.js.

- **1 · Chiringuito a la deriva.** Seis alimentos en SVG, bañistas, plataformas flotantes, cangrejo con bandera, avisos de ingredientes olvidados, oleaje, desplazamiento de bandejas y entrega con destellos. El mando sugiere la siguiente acción. Entran pedidos desde ambos extremos. Las entregas rápidas encadenan estrellas sin alterar la meta de ocho. Inspirado en el escenario de cooperativos.md y la coordinación de Overcooked! 2.
- **3 · Gol de barrio.** Pista nocturna con mural, focos, vallas, redes y camisetas. Pases adelantados, remate anticipado hasta 230 ms, separación física y cobertura de bots. Efectos para paredes, robos, cortes, asistencias y goles. Referencias de cooperativos.md, HaxBall y LanPlay Head Soccer.
- **5 · Penalti de farol.** Estadio iluminado, historial de los cinco tiros por equipo, carrera, estirada, trayectoria y rechace. El marcador visual espera al impacto. Los bots tienen en cuenta amagos y tiros anteriores. Se conserva la elección secreta y un amago por equipo. Referencia de la tabla de cooperativos.md y mandos privados de AirConsole.
- **8 · El último ferry.** Costa al atardecer, viajeros animados, embarque, oleaje, roles con salvavidas, ruta, reacción al fallo y marea visible. Aforos distintos, ventanas de 14, 12 y 10 segundos según racha, hasta 2,5 segundos de corrección. Referencias de cooperativos.md, Spaceteam, Lovers in a Dangerous Spacetime y Unrailed!

## Pruebas

Revisadas las cuatro capturas de revision. Pasaron node --check accion.js y node tests/accion.cjs con todos los tamaños, puntuación, acciones y privacidad. Chrome en puerto 3511 con playwright-core, adaptación temporal de tests/accion-browser.cjs limitada a 1, 3, 5 y 8 en serie. Se comprobó tele 1366 × 768, móvil 320 × 568, 390 × 844, 640 × 320 y 844 × 390, controles táctiles, palanca y entrega desde móvil. Se revisaron además 38 fotogramas por juego en Chrome con 6, 8, 4 y 6 jugadores simulados respectivamente, sin errores de consola. Se corrigió y volvió a comprobar la barra exprés. Servidor de prueba detenido. No se han usado teléfonos físicos.
