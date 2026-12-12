# Equipo 6 · Juegos 38 a 42

Integrados en fiesta.js desde la plaza hasta el final de Paquete urgente y en reglas específicas añadidas al final de fiesta.css. Se mantienen los helpers compartidos, la API, el código de sala, el sonido de sala y las dependencias.

- **38 · De incógnito en la plaza.** Puestos con productos SVG en mandos y mostradores, persianas, desplazamiento de los doce turistas, ruta privada y alternativa puntuable si cierra el destino. Votación con retratos y repetición de tres destinos al descubrir al guía.
- **39 · ¿Quién lleva el coro?** Doce parejas de letras, tres maneras de cantar y tempos distintos. Karaoke privado, solistas sin repetición, banda con peinados, auriculares y focos, progreso de votación y contraste de letras al final.
- **40 · La foto de boda.** Jardín junto al lago con velero, luz de atardecer, trajes y visor de cámara. Previsualización privada, aviso y cambio de encuadre en las fotos 3 a 5, nueva elección si se pierde la posición, flash y resultado individual.
- **41 · El director despistado.** Órgano, cortinajes, cuatro instrumentos, luces y tempo por compás. Apuesta doble opcional bloqueada entre los segundos 4 y 5,2. Tras aparecer la señal se juega por un punto. Historial de compases y respuesta individual.
- **42 · Paquete urgente.** Correo aéreo entre islas, dirigible, pilotos, paquete alado, sellos, rachas y devolución animada. Mazo privado de 36 pistas sin repetición hasta agotarlo. Los oyentes pueden levantar la mano, los bots priorizan voluntarios y el envío conserva la confirmación de seis segundos.

## Referentes

Se revisaron AGENTS.md, fiesta.md y las capturas revision/38.jpg a revision/42.jpg. Se aplicaron los principios de camuflaje de Unspottable, interacción social de Wii Party, información asimétrica de Wii Party U y las propuestas de plaza y concurso de verbena del documento local. Los dibujos son SVG originales.

## Verificación

- Pasaron node --check fiesta.js, node tests/fiesta-privacidad.cjs, node tests/fiesta.cjs y node tests/sala.cjs (43 juegos y 250 combinaciones).
- Pruebas específicas de mano levantada, permisos del remitente, rechazo, caducidad, privacidad del mazo y 36 extracciones diferentes.
- Chrome con playwright-core sobre el puerto propio 3516. Partida en sala con bots en el 42. Para 38–42, reproducción de estados públicos con ocho participantes en sala.js, pulsaciones táctiles, controles de al menos 44 px y sin desbordamientos en 360×680 y 812×375, tele en 1280×800 y revisión de transiciones a 860×700. Sin errores de página ni atributos SVG. Verificado el ajuste de proporciones de tele estrecha. Sin prueba presencial con ocho personas.
- Servidor detenido. Sin commits ni cambios en el proyecto principal.
