# Qué merece una revancha

**Empezaría por Copiloto de feria con cuatro amigos.** Una persona ve la pista, otra tiene el volante y las dos tienen que ponerse de acuerdo antes de cruzar el puesto. A mitad de carrera cambian de sitio sin pasarse el móvil. Si en la segunda vuelta alguien dice «ahora entiendo por qué te equivocabas», la mecánica ha hecho su trabajo.

Este cuaderno reúne las decisiones de los 15 estudios de Modo Sofá. El selector superior abre las capturas reales de los 57 juegos, su mando y sus mediciones. Pulsa una imagen para verla a tamaño completo. «Jugar» abre el servidor local del ordenador. Las notas de cada estudio conservan sus propuestas de integración y el contexto de su prueba. La ficha superior recoge las instrucciones integradas. Las propuestas de pruebas presenciales siguen pendientes.

En «Prueba con amigos» puedes registrar el tamaño del grupo, cuántas personas repetirían y una observación al terminar cada partida. Se guarda en ese navegador. Descarga el archivo JSON para comparar noches o conservarlo si cambias de equipo. Selecciona Guardar sesión antes de cambiar de juego.

## Segunda revisión · Elegir juntos la siguiente partida

**Lo primero que probaría ahora es la conversación después del podio.** El teléfono muestra tres tarjetas. Una es la revancha, otra busca algo afín y la tercera cambia el tipo de juego. El grupo puede cambiar o retirar votos y la tele muestra los totales. El anfitrión elige y confirma. Si el primer móvil tiene el control de la sala, su voto también selecciona su propuesta. Se conservan el código y los asientos. En una revancha de La isla de oro se conservan los equipos. Elegir otro título reinicia la configuración de islas.

Se filtra por aforo y se da preferencia a juegos que llevan más tiempo sin proponerse. Casino y Prefiesta aparecen como sugerencias solo dentro de su propia categoría. En las copas, el sistema de dos opciones ya existente evita proponer de inmediato la tarjeta que el grupo acaba de descartar si hay otra igual de variada. En 7.700 transiciones simuladas esa repetición cayó un 63 %.

| Dónde mirar | Cambio visible | Pregunta para la prueba |
|---|---|---|
| Catálogo | Las tres sugerencias se pueden comparar por portada, tele o mando. | ¿La gente elige el gesto que le apetece antes de abrir la ficha? |
| Gran Premio del Paseo | Dorsal, frenada y velocidad objetivo por piloto. En vertical hay un pedal grande y dos teclas de potencia. | ¿Puedes elegir agarre sin levantar el pulgar del acelerador? |
| Copiloto de feria | El mando vertical coloca los carriles de arriba abajo. El copiloto recibe una pista privada y ve si el equipo acertó. | ¿Se entiende el cambio de piloto en la segunda vuelta? |
| Gol y cocina | Confirmación del remate y del pase. El chef ve el pedido que puede completar y la acción correspondiente. | ¿El segundo jugador se anticipa a la jugada? |
| Grúa y dial | Se reutiliza el dibujo de la grúa. El dial previsualiza la aguja en privado y resume coincidencias y discrepancias al cerrar. | ¿La mesa comenta por qué alguien votó en el otro extremo? |
| Subastas | Saldo tras la compra, lotes restantes y señal de cierre. En Oro se ven los consejos del equipo y quién le arrebata la compra al rival. | ¿Una puja cara cambia el plan del equipo? |
| Anime | Seis rondas de historial en poses y duelos. En Galope se ve el efecto del impulso sobre cada ruta y la distancia al rival más cercano. | ¿Se entiende cuántos metros se ganaron con el toque? |
| Prefiesta | 24 ideas de respuestas en grupo durante pausas que ya existían, siempre opcionales. | ¿Participa quien acaba de pasar el turno, si le apetece? |
| Casino y salón | Pestaña específica de docenas y columnas. En slots se aclara el pacto, en veintiuno se explican desenlaces, en el derbi se comparan pronósticos, en bingo se señala cuándo cantar y en dados se enfoca el duelo pendiente. | ¿Se puede explicar una pérdida sin abrir las reglas? |
| Sonido y premios | La música baja al producirse una acción importante. El móvil prioriza el resultado y el mérito propio en la gala. | ¿Se oye el acierto y se entiende el puesto desde el sofá? |

### Pruebas de esta entrega

El diagnóstico de mandos se volvió a ejecutar tras el cambio de disposición. Las tres ventanas pasaron sin avisos en las muestras. La prueba de sugerencias cubrió 401 configuraciones, verificó cambios de voto y la separación de las preferencias. En Chrome, dos móviles simulados y una tele cambiaron de juego después de recargar uno de los mandos. Con el reloj del servidor acelerado se completaron las cuatro sesiones de tres títulos. Se regeneraron las 114 imágenes de juego y se actualizó el catálogo portátil.

La sala envía solo la hora de partida cuando el resto de la vista pública de un asiento sigue idéntico, en los modos compatibles. Al reconectar siempre envía el estado completo. En una prueba de Pose de leyenda con dos teléfonos simulados sin pulsar las poses, el contenido de los mensajes de juego a la tele sumó 22.433 bytes frente a 248.447 al reconstruir esos mismos mensajes íntegros. Es un caso con muchas vistas repetidas. La acción continua y las carreras siguen enviando estados completos.

El registro de pruebas ordena ahora los juegos por proporción de votos de revancha e indica el tamaño de la muestra. Las notas son locales al navegador. No se recogen automáticamente los votos de la sala.

### Coste de la segunda revisión

En la misma prueba de Chrome, la sala pasó de 379.705 a 373.508 bytes con Brotli. El servidor mantiene gzip y contenido sin comprimir para otros navegadores. Se verificó que ambas versiones descomprimidas coinciden con el original. Si falta un recurso estático, el servidor responde con un error de archivo y continúa atendiendo la sala.

| Tiempo de actualización | Mediana anterior | Mediana actual | P95 anterior | P95 actual |
|---|---:|---:|---:|---:|
| Mando | 0,403 ms | 0,361 ms | 1,186 ms | 1,100 ms |
| Tele | 0,622 ms | 0,636 ms | 1,444 ms | 1,525 ms |

Se volvieron a medir las dos versiones en la misma máquina. La tele tarda algo más en esta muestra. El cambio de mediana es pequeño frente a la variación entre ejecuciones. Conviene comprobar la fluidez en una televisión física con animación y sonido antes de sacar conclusiones sobre el coste gráfico. La tabla desplegable de cada ficha compara la ergonomía con el diagnóstico inicial y el coste de actualización con la versión inmediatamente anterior.

## La primera sesión que organizaría

| Orden | Elección | Qué observar | Cuándo cambiar |
|---|---|---|---|
| 1 | ¡Al huevo! | Todo el grupo prueba una pulsación. ¿Entienden la diferencia entre llegar pronto y tarde? | Si dos personas intentan atrapar el huevo arrastrando, animar una pulsación en el ensayo. |
| 2 | Copiloto de feria | ¿El copiloto canta el color antes de que el piloto pregunte? | Si dos parejas fallan el relevo, ensayar el intercambio en la salida. |
| 3 | El último tren | ¿Discuten la pista o siguen la primera bandera sin leer? | Si manda siempre quien habla primero, probar cinco segundos de lectura privada. |
| 4 | La isla de oro | ¿Alguien renuncia a un objeto para reservar dinero para el trío? | Si un capitán monopoliza las doce compras, ensayar portavoces rotativos por bloque. |
| 5 | Chistes a quemarropa | ¿El público entiende cuándo puede reaccionar y el cómico se siente libre de pasar? | Si esperan en silencio tras el remate, probar una señal de entrada más explícita. |
| 6 | Votación libre | Dejar que el grupo decida si quiere repetir y qué juego. | Pedir un motivo concreto a quien quedó último. |

Con dos personas empezaría por Penalti de farol, Galope estelar y Veintiuno. Con una mesa numerosa abriría con Pose de leyenda, seguiría con Dados de farol y cerraría con las islas por equipos. Los filtros del catálogo comprueban los tamaños admitidos por cada juego, incluidos los que exigen parejas. Las fichas de casino son ficticias. En La previa siempre se puede pasar y cada persona elige su bebida o prescinde de ella.

## Por qué cambiamos el mando

La idea útil de [AirConsole](https://developers.airconsole.com/smartphones-as-controllers) es ajustar los controles a lo que necesita cada juego. En una prueba de reflejos interesa acertar con el pulgar sin mirar. En una subasta interesa leer la oferta y calcular qué quedará en caja. Obligar a mirar el teléfono para conducir perjudica al primer caso. Esconder el saldo en la tele perjudica al segundo.

- **Acción simultánea.** En Gol de barrio conviene probar dirección y remate con dos dedos antes del saque. El ensayo de la sala permite invertir la mano de la palanca, ajustar sensibilidad y probar pulsación según el juego. La vibración es opcional cuando el navegador la ofrece. Una señal de «Estoy listo» ayuda a coordinar el arranque y el anfitrión mantiene el control.
- **Movimiento.** Tomamos la posibilidad de elegir entre botones y movimiento de [Super Mario Party Jamboree](https://play.nintendo.com/explore/super-mario-party-jamboree/). Hay cinco juegos con inclinación opcional. En la wifi local por HTTP usad tacto. La [documentación de permisos de orientación](https://developer.mozilla.org/en-US/docs/Web/API/DeviceOrientationEvent/requestPermission_static) explica las condiciones de contexto seguro e interacción. El ensayo permite ajustar sensibilidad. Para centrar el sensor hay que activarlo en la partida compatible.
- **Información privada.** El último tren permite defender una propuesta sin comprometer el voto. El museo convierte una compra rival en una oportunidad propia. En La isla de oro se puede aconsejar sin revelar la intención a otras islas. El anfitrión puede intercambiar integrantes desde la sala y conserva el control al moverse.
- **Mirada compartida.** La separación entre pantalla anfitriona y teléfonos sigue el principio de [entrada por código de Jackbox](https://support.jackboxgames.com/hc/en-us/articles/15794759479959-How-do-I-join-a-game). Además del código hay QR. En juegos de acción compatibles, el mando deja la escena en la tele y permite recuperarla en el móvil. Las pistas y decisiones personales se leen cerca.
- **Ritmo.** El catálogo propone opciones para el grupo. La copa busca variedad de gestos y toma de decisiones. En votaciones con dos opciones hay hasta 18 segundos. Cuando todos los humanos votan quedan como máximo tres para rectificar. El podio muestra lo que hizo cada persona. El mezclador separa efectos y música, con nueve temas existentes y menos acompañamiento en momentos de conversación.

## Qué sostienen las pruebas

La simulación cubre los 57 títulos con 401 combinaciones admitidas de tamaño de grupo. El diagnóstico adicional usa 20 partidas de bots por título y toma muestras de la primera, desde el primer asiento, hasta el segundo 42. Las capturas son de Chrome con una tele de 1440 × 900 y un teléfono simulado de 390 × 844 a doble densidad. Los compañeros de la galería son bots. Las sesiones específicas también prueban varios clientes separados.

| Ventana | Juegos con alguna acción pequeña antes → ahora | Juegos con alguna acción fuera de la primera vista antes → ahora |
|---|---|---|
| 320 × 568 | 5 → 0 | 10 → 0 |
| 390 × 844 | 2 → 0 | 1 → 0 |
| 740 × 360 | 4 → 0 | 9 → 0 |

Contamos botones activos con una dimensión inferior a 44 píxeles CSS y la palanca. Se mide el borde derecho o inferior del área visible. En Ruleta de medianoche la pestaña Docenas y columnas resuelve el último caso de desplazamiento de las opciones rápidas en ventanas compactas. Los resultados no cubren todos los instantes, asientos, tamaños de texto ni gestos del sistema.

El barrido detectó además una etiqueta sin nombre durante el último movimiento de El parte del tiempo. La secuencia de flechas tiene un elemento menos que la de casillas, porque el origen no lleva flecha. La prueba de regresión recorre ahora la animación. En Galope estelar, la superficie invisible del indicador de impulso podía extender la página del teléfono durante el movimiento. Se limita al ancho del panel conservando la estrella.

## Rendimiento medido en la primera revisión

En una carga nueva de la sala de La isla de oro, los cuerpos de respuesta sumaron **865.547 → 379.692 bytes**, un 56,1 % menos. El servidor comprime texto, conserva la versión comprimida y admite revalidación. El cliente evita reconstruir mandos idénticos y puede actualizar solo el reloj. Ruleta y huevo conservan sus relojes específicos. El servidor anuncia los cambios de dígito en la cuenta atrás.

| Trabajo por estado público | Mediana anterior | Mediana actual | P95 anterior | P95 actual |
|---|---:|---:|---:|---:|
| Mando | 0,633 ms | 0,478 ms | 1,494 ms | 1,525 ms |
| Tele | 0,894 ms | 0,814 ms | 2,058 ms | 1,997 ms |

Chrome reproduce estados públicos de los primeros 18 segundos, fuerza el cálculo de la disposición y toma la mediana de tres lotes por juego con movimiento reducido. La tabla resume esos 57 valores por pantalla. El percentil 95 del móvil subió 0,031 ms en esta ejecución. Hay variación entre pasadas. El dial del grupo y Paquete urgente subieron 0,225 ms cada uno en el móvil. En la tele destaca la grúa con 3,46 ms actuales. Empezaría el análisis de fotogramas por estos tres títulos, con el movimiento activado.

Estas cifras dejan fuera la composición gráfica final, los fotogramas posteriores de Canvas, la red y el tiempo del panel. La reducción de transferencia se refiere a esa entrada concreta. Las imágenes del catálogo, el audio al activarlo y los mensajes durante la partida tienen costes distintos. La cifra de ida y vuelta del ensayo mide la conexión al servidor. Para medir de dedo a pantalla hace falta observar también el dispositivo que muestra el resultado.

## Siguiente ciclo de trabajo

1. **Primera noche, cuatro principiantes.** Dejar a la vista solo la tele y el QR. Medir desde el escaneo hasta la primera acción válida, contar preguntas y anotar qué hace cada jugador cuando espera. Objetivo propuesto de tres de cuatro personas autónomas durante la primera ronda. Si falla, cambiar la señal o el botón antes de añadir otro tutorial.
2. **Segunda noche, ocho participantes.** Probar subastas por equipos, la ruleta y una copa de tres. Registrar con una raya cada vez que una sola persona decide por todo el grupo y cuánto espera el primer eliminado. Si se desconecta de la conversación, probar pronósticos opcionales sin fichas ni influencia en el ganador.
3. **Prueba física.** Combinar un Android modesto, un iPhone y un televisor por cable y después por duplicación. Grabar diez pulsaciones por configuración sin caras ni nombres. Comparar mediana y peor respuesta de dedo a pantalla. Probar pérdida de wifi, vuelta de segundo plano, rotación mientras se acelera y sensibilidad por mano. En HTTPS comprobar denegación del sensor y vuelta al tacto.
4. **Presupuesto gráfico.** Medir diez minutos seguidos con sonido y movimiento completos. Revisar intervalos entre fotogramas, tareas largas y calentamiento. Si el dispositivo pierde fluidez, reducir primero partículas o detalle lejano. Conservar el contraste de la pista, la cadencia del control y las reglas compartidas.
5. **Decisión de continuidad.** Dar a cada persona dos votos privados por juegos que repetiría inmediatamente. Volver a preguntar al día siguiente qué jugada recuerda. Priorizar el juego que elijan también quienes perdieron. Si nadie menciona una decisión ajena, la siguiente variante debe introducir una interacción concreta y comprobarla antes de invertir en más decorado.

La hipótesis principal es que la revancha nace de poder decir «esta vez lo voy a hacer distinto». Solo una mesa real puede confirmar qué juegos lo consiguen.
