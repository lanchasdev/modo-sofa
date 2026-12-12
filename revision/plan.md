# Modo Sofá · Plan de juego y mandos

**Primera decisión de producto.** Antes de ampliar los 57 títulos, haría que un grupo nuevo pudiera entrar, entender el mando, tener una decisión interesante y pedir otra ronda en una sola sesión. Empezaría por La isla de oro, Gol de barrio y Copiloto de feria. Cubren una subasta, destreza simultánea y cooperación con información distinta.

[Consultar las 57 propuestas y filtrar incidencias de mando](plan.html) · [Mediciones](diagnostico.json) · [Capturas reales](../revision.html)

Este documento describe trabajo propuesto. Los cambios de reglas requieren una prueba comparativa. Los datos de navegador y bots sirven para detectar riesgos. Aún no hemos medido la diversión, la latencia en teléfonos reales ni la comodidad física.

## 1. Qué sabemos

- La simulación de 20 partidas por título suma 1.140 partidas. En 15 juegos la mediana quedó por debajo de 45 segundos, en nueve alcanzó dos minutos. Los bots pueden cerrar votaciones o resolver acertijos muy rápido. El reloj no incluye QR, lectura, entradas ni podio. No cambiaría las duraciones del catálogo sin medirlas con personas.
- El mando actual permite cambiar de mano en cuatro juegos y usar inclinación en cinco. El sensor requiere contexto seguro y lectura válida. En la dirección local HTTP que se abre con el QR puede no estar disponible. Probaría el juego entero con botones antes de promocionar el sensor.
- En Chrome se renderizó el primer asiento con tele, casi siempre en mesas de cuatro. Se inyectaron estados públicos del motor a 0,5, 2,5, 5,5, 7,5, 8,5, 10,25, 13,5, 18,75, 25, 33,5 y 42 segundos, hasta que terminó cada partida. En los tres tamaños apareció al menos una acción completa en la primera muestra interactiva de cada juego. No se detectó desbordamiento horizontal del documento.
- **Riesgo de alcance.** Alguna acción quedaba parcialmente fuera del área visible en 10 títulos a 320 × 568, uno a 390 × 844 y nueve a 740 × 360. Algún objetivo medía menos de 44 píxeles CSS en un eje en cinco, dos y cuatro títulos respectivamente. Es un umbral de revisión elegido para el proyecto. El barrido incluye botones secundarios y celdas que se pueden desplazar. No cubre todos los roles, botones de sala, dedos reales, latencia ni superposiciones.
- En el torneo general los juegos elegibles rotan por antigüedad y número de jugadores. Puede repetirse el mismo gesto en rondas seguidas. La votación dura hasta 18 segundos con dos opciones y 9,5 segundos con una. El ensayo debe incluir las esperas entre juegos.

### La isla de oro merece dos formatos

500 mesas de bots por tamaño, con 12 lotes, 30 monedas iniciales y las reglas actuales. Las columnas muestran porcentajes de participantes, no de mesas. La primera columna de resultados está incluida en la segunda.

| Islas independientes | Ningún lote | Hasta un lote | Al menos un trío |
|---:|---:|---:|---:|
| 2 | 0 % | 0 % | 97,2 % |
| 3 | 0 % | 0 % | 82,1 % |
| 4 | 0 % | 2,3 % | 51,9 % |
| 6 | 0,7 % | 31,7 % | 22 % |
| 8 | 5,3 % | 55,5 % | 7,8 % |
| 12 | 18,9 % | 81,2 % | 0,1 % |

A doce personas por libre hay un lote por persona de media. El objetivo principal de completar tríos pierde sentido. A dos, casi todos lo consiguen. Las mesas de cuatro bots individuales **no equivalen** a cuatro equipos humanos. Sirven para diseñar la comparación.

1. **Conservar la partida actual como referencia.** De dos a cinco, ofrecer individual. A seis u ocho, sugerir tres o cuatro parejas. A siete o nueve, sugerir tres islas. De diez a doce, cuatro islas. Permitir cambiar de bando antes de empezar y conservar la elección individual.
2. **Probar equipos sin que mande siempre el mismo.** Comparar la puja compartida actual con una persona al martillo por lote. El resto propone un tope privado y marca «lo necesitamos» o «déjalo». Mostrar las señales solo al equipo. Mantener el sobre individual cada tercer lote. Si hay desconexión, ceder el martillo en dos segundos. Si los asesores se aburren, volver al control compartido.
3. **Probar individuales grandes por separado.** Para 7–12, cuatro lotes de suministro ofrecen dos o tres unidades iguales. Cada persona envía un único sobre y paga lo que ofreció solo si gana. Máximo una unidad por persona. Mostrar unidades, prioridad y precio antes de confirmar. Alternativa si se entiende mal, dos mesas simultáneas con el mismo sorteo y comparación final. No mezclar ambas variantes en una prueba.
4. **Enseñar el coste de oportunidad.** El mando compara saldo tras ganar, valor propio y a qué rival se le completa un trío con datos públicos. La TV muestra los dos últimos pujadores, el próximo lote y los puntos obtenidos. Al perder una puja simultánea, avisar «El precio cambió. Sigues con 20». Proteger cada acción contra precios antiguos. En secreto, recordar que la cifra se envía al tocar y que se puede reducir.
5. **Criterio para mantener la variante.** Menos del 10 % de participantes sin lote, al menos el 60 % con dos adquisiciones y menos de cuatro minutos y medio por partida. En equipo, todos deben poder identificar una decisión en la que participaron. Comparar también el número de revanchas y los abandonos. No compensar con victorias automáticas.

## 2. Contrato de los mandos

| Familia | Móvil | Pantalla común | Prueba decisiva |
|---|---|---|---|
| Acción simultánea | Palanca estable, acción principal grande, secundaria de forma distinta. Invertir mano. | Identificador y color persistentes, flecha al reaparecer. | Moverse y disparar con dos dedos. Soltar uno no cancela el otro. |
| Inclinación | Activación voluntaria, calibración corta, centrar y modo táctil al alcance. | Indicador de equilibrio en el objeto controlado. | Denegar permiso, girar y perder lectura sin bloquearse. |
| Puja | Precio total, saldo posterior y tres incrementos fijos. Separar teclado secreto y directo. | Oferta líder, cuenta atrás, motivo de la adjudicación. | Dos subidas simultáneas nunca cobran más de lo mostrado. |
| Deducción y voto | Pista privada estable, elección resaltada y aviso de cierre. | Solo progreso agregado hasta revelar. | Cambiar voto, reconectar y observar desde otro asiento sin filtrar pistas. |
| Voz y fiesta | Una tarea, botón de pasar y confirmación de remate. | Protagonista y turno siguiente. Música reducida. | Poder oír la actuación y pasar sin explicación ni penalización social. |
| Tableros densos | Acciones frecuentes encima, detalles desplazables y resumen fijo. | Estado completo y resultado legible a distancia. | Crear y deshacer una jugada básica a 320 px sin desplazarse. |

**Reglas transversales propuestas.** Objetivos frecuentes de 48–56 px, 44 px como umbral mínimo de revisión, separación de 8 px cuando sea posible. Reservar área segura para el gesto de sistema. Mantener posición física al actualizar marcadores. Confirmación local al tocar, confirmación distinta al aceptar el servidor y mensaje breve si rechaza. Los sonidos de alternativas ocultas deben ser idénticos. Vibración opcional donde exista soporte. Nunca depender solo de color, audio, vibración o movimiento. Cuando cada móvil sea también pantalla, comprobar el tablero con el pulgar apoyado.

**Casos que bloquean publicación de una mejora.** Toque duplicado, aceleración retenida, oferta que cobra de más, pérdida de asiento al reconectar al mismo código, pista rival visible, imposibilidad de pasar un reto o acción principal inaccesible. Probar Safari en iPhone y Chrome en Android, teléfono pequeño y grande, retrato y paisaje, con y sin TV, pestaña oculta, cambio de orientación, pérdida de red de tres segundos y reducción de movimiento. Anotar versión, red y dispositivo. Medir por separado respuesta local y viaje hasta el servidor y vuelta con el reloj del cliente.

## 3. Orden de ejecución

Cada bloque termina con una decisión. Los plazos dependen de las pruebas con personas. El orden permite trabajo paralelo sin que dos equipos cambien la misma regla.

| Bloque | Trabajo y archivos | Condición de salida propuesta |
|---|---|---|
| 0 · Línea base | Conservar pruebas, grabar sesiones de referencia con consentimiento y registrar tiempos anónimos por ronda. Sin voz ni contenido de votos. | Distinguir espera técnica, explicación y deliberación en tres sesiones. |
| 1 · Mando | Un equipo en sala.js y sala.css. Otro en los tableros señalados por el informe. Priorizar deshacer, votar y acciones con reloj. | Acción principal visible en todos los roles. Cero pulsaciones retenidas en 20 secuencias por dispositivo. Percentil 95 de respuesta local inferior a 80 ms como objetivo experimental. |
| 2 · Competición | oro.js, oro-vista.js, server.cjs y podio.js. En paralelo, un equipo en accion.js para fútbol y cocina, otro en fiesta.js para carreras y copiloto. | Comparar una variante por juego. Ocho de cada diez participantes ejecutan el primer pase, entrega o cambio de rol sin ayuda. Aplicar los criterios de subasta. |
| 3 · Ritmo de sesión | torneo.cjs y sesiones.js. Ofrecer una sesión corta, otra por parejas y una tranquila. Excluir combinaciones incompatibles, alternar gestos y recordar solo lo jugado en esa sala. | Nunca encadenar dos juegos de la misma familia si hay alternativa. Avanzar al confirmar todos, dejando tres segundos para leer el resultado. |
| 4 · Variedad | Anime, puzles, casino y prefiesta según la tabla de 57 títulos. Primero probar las variantes con prototipos mínimos. | Mantener solo las que mejoran la comprensión o producen más revanchas sin aumentar esperas. |
| 5 · Acabado | Arte, audio y capturas después de cerrar las reglas. Generar vistas de inicio, decisión y desenlace. Sustituir solo las capturas afectadas. | Revisar animación reducida, contraste, encuadre de cada lote y audio con altavoces reales. Catálogo web y portátil coinciden. |

### Sesiones piloto

- **Cuatro jugadores, 15 minutos.** ¡Al huevo! → Gol de barrio → Copiloto de feria → La isla de oro → elección libre. El anfitrión guarda silencio hasta que alguien pida ayuda. Anotar dónde miran al tocar y qué acción confunden.
- **Ocho jugadores, 20 minutos.** Comparar individual y cuatro parejas en La isla de oro. Alternar el orden con un segundo grupo. Repetir con doce antes de recomendar el formato máximo. Mantener iguales lotes y presupuesto al comparar reglas.
- **Seis jugadores, 15 minutos.** Pose de leyenda → Duelo de auras → Chistes a quemarropa → Dados de farol. Comprobar si recuerdan al rival, escuchan el remate y entienden el engaño. Ofrecer siempre pasar y jugar sin beber.
- **Sin TV, dos o tres personas.** Probar la caja, el galope y los penaltis. Vigilar cuánto del escenario queda cubierto y si alguien puede deducir una respuesta por el sonido de otro móvil.

**Hoja del observador.** Registrar tamaño de grupo, juego, variante, rol, segundos hasta la primera acción válida desde que se habilita, errores, ayuda, mayor espera sin tarea, selección libre de revancha y comentario de quien quedó último. Separar al anfitrión de jugadores nuevos. Al final preguntar «¿Qué momento contarías mañana?» y «¿En qué momento dejaste de jugar?». Comparar grupos, no solo el total de votos. Con pocas sesiones tratar los resultados como indicios.

**Qué pospondría.** Más categorías, clasificación global, recompensas diarias y nuevas portadas masivas. Primero demostrar que tres juegos se piden otra vez sin que los sugiera el anfitrión. Mantener las fichas del casino ficticias y evitar usar el consumo o la presión social para sostener la participación.

## 4. Reproducir la revisión

Con el servidor local activo, ejecutar desde la raíz del proyecto.

```sh
npm test
node tests/diagnostico.cjs
node tests/equilibrio-oro.cjs
node tests/oro-browser.cjs
node tests/multitactil.cjs
```

Para la última prueba establece CHROME a la ruta del ejecutable de Chrome si Playwright no tiene su propio Chromium. El diagnóstico de pantalla usa Chrome con movimiento reducido y mensajes simulados. Las 3.000 partidas de equilibrio usan una semilla fija y ciclos de 0,4 s para la decisión de los bots y el avance del motor. El servidor real actualiza el motor cada 0,05 s. No sumar estas simulaciones a las pruebas con personas.
