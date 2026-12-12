# Equipo 3 · Cambios integrados

En esta copia, accion.js contiene los cuatro bloques y accion.css añade solo estilos específicos al final. Se conserva la API de la sala y su audio. Sin dependencias nuevas.

## Juegos y referentes

Revisadas las fichas y referencias de cooperativos.md y las capturas revision/23.jpg, 25.jpg, 27.jpg y 29.jpg. Referentes según las descripciones del proyecto.

- **23 · La grúa de peluches.** Vitrina arcade, seis familias SVG, pinza articulada, cinta, destellos de entrega y aviso de borde. Parejas exprés de dos envíos iguales consecutivos en seis segundos. Inspiración en los papeles de Spaceteam y los símbolos de AirConsole.
- **25 · Vóley de azotea.** Atardecer en capas, gatos con dorsal, sábana y guirnalda al viento. Estela, sombra, ventana de anticipación, pase al compañero más lejano, globos con deriva, remates tardíos y puntos celebrados. LanPlay Head Soccer y HaxBall como referencias de juego por equipos.
- **27 · El flan gigante.** Salón con lámparas, vidrieras, mantel, bandeja de latón y flan con caramelo, nata y cereza. Aviso de bache, temblor, caída y recuperación en el último mantel. Mantener el equilibrio acelera el avance. Heave Ho para la coordinación con un solo botón y Unrailed! para anticipar los obstáculos.
- **29 · Patines y pintura.** Plaza nocturna con vegetación y luces, baldosas de esmalte con marcas distintas por equipo, estelas, charcos y rodillos de seis pasos que pintan a lo ancho. Recarga al cruzar a un compañero, conflictos simultáneos neutrales y aceleración final. Se siguen la ficha cooperativa y la identificación compartida de AirConsole.

## Verificación

- node --check accion.js y node tests/accion.cjs superados. Simulaciones con todos los tamaños admitidos. Los bots completaron los 24 rescates y los 100 metros.
- Pruebas específicas de pareja exprés y límite de seis segundos, pases y remates, caída y recuperación, rodillo, charco, recarga, cruces, disputa y salida por el borde.
- Chrome con playwright-core en el puerto 3513. Prueba de tests/accion-browser.cjs adaptada en memoria al canal chrome y a los cuatro IDs en serie. Sala TV de 1366 × 768, mando táctil, vista combinada de 320 × 568, 390 × 844, 640 × 320 y 844 × 390. Inspección visual en partida y pulsaciones. Se corrigió el desbordamiento de la palanca de vóley y se repitió la comprobación. Se verificó el cambio real de rumbo al tocar izquierda.
- Sin pruebas con móviles físicos ni sensor real. Servidor de prueba cerrado y capturas temporales eliminadas.
