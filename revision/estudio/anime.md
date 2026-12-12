# Estudio de juego · 53 y 55

**Decisión para las fichas.** Ambos siguen admitiendo de 2 a 12 personas durante 72 segundos. Se mantienen las seis rondas de 4 segundos de presentación, 5 de respuesta y 3 de resultado. No hay cambios en los puntos, el emparejamiento, las acciones de red ni la duración. Hay dos detalles útiles para los textos del catálogo.

- **53 · Pose de leyenda.** «Repite las poses en orden. Pulsa Deshacer o desliza a la izquierda sobre la serie. Cada acierto suma uno y una serie perfecta añade dos». La insignia cuenta series perfectas consecutivas y es ornamental.
- **55 · Duelo de auras.** «Ataca al objetivo que indica tu móvil. Ganas 3 si lo vences y 1 si empatas. Una victoria da 1 extra por farol y otro desde la segunda victoria seguida». El punto de racha ya existía en el motor y faltaba en la ficha. Si hay espacio, añadir que anunciar es opcional y el golpe secreto sí es necesario para puntuar.

Partí del [plan de revisión](../plan.md), de sus [fichas interactivas](../plan.html) y del recorrido de una acción entre el mando, el motor y la vista pública. La mediana de 72 segundos con bots coincide con el reloj fijo y aporta poca información sobre la calidad de las decisiones. Para decidir la siguiente iteración mediría la facilidad de corregir en el 53 y la capacidad de explicar una victoria en el 55.

## 53 · Pose de leyenda

### Qué se veía antes

La viñeta mostraba el gesto a recordar, pero al responder se pasaba a cuatro palabras. Había que traducir una silueta a su nombre precisamente cuando empezaban los cinco segundos de memoria. El botón de deshacer tenía un mínimo de 42 px y, al completar la fila, las cuatro teclas se apagaban. Era fácil interpretar que ya no se podía corregir. En la resolución se dibujaba la primera pose y aparecía «¡Corte!» independientemente de lo que hubiese ocurrido. Una cruz señalaba la posición equivocada sin recuperar qué se había pulsado allí.

El problema se agrava en las dos últimas rondas. Cada pose está a la vista unos 800 ms frente a los 1.333 ms de las dos primeras. Cinco respuestas y una corrección pueden exigir siete acciones en cinco segundos. Una pequeña variación en la posición de los botones penaliza justo a quien está intentando arreglar el error.

### Qué cambia al jugar

1. **Reconocimiento.** Las cuatro teclas muestran nombre, color y un pictograma construido con los mismos hombros, codos y muñecas que el personaje. La ubicación se mantiene aunque cambien la pose o el vestuario. Se conservan las notas ascendentes de presentación y el aplauso que ya ofrece el sistema de sonido de la sala.
2. **Corrección.** Deshacer mide al menos 48 px de alto. Al completar se confirma que aún se puede corregir. También sirve arrastrar a la izquierda sobre la secuencia, más de 42 px y con predominio horizontal de dos a uno. Al levantar el dedo se activa una sola vez el botón de la misma ronda. Una cancelación no envía acciones. Se conserva el desplazamiento vertical. El gesto es opcional y el botón sigue disponible con teclado.
3. **Comparación.** En el resultado cada casilla muestra la respuesta correcta y debajo el acierto o la elección fallida. Un guion identifica la ausencia de respuesta. El móvil indica aciertos, total y extra de serie perfecta. La TV cuenta cuántas personas están listas y al final cuántas acertaron toda la serie. Cada participante conserva su número en el mismo sitio. La secuencia de un móvil nunca se distribuye al resto.
4. **Remate.** Cada planteamiento tiene una segunda línea en la resolución. Por ejemplo, al examen inesperado le sigue «¡Era de educación física!». El personaje termina en la última pose. Sonríe si completaste la serie perfecta y queda aturdido si fallaste. En TV celebra cuando al menos una persona lo consigue. La medalla entra en la segunda perfecta consecutiva y vuelve a cero al fallar. La duración de la animación no retrasa la ronda.
5. **Encuadre.** En horizontal o en el móvil más pequeño se libera la viñeta durante la entrada. Se conservan el ejemplo durante la presentación y la comparación final. En horizontal caben las cuatro teclas en una fila. El número de orden permite orientarse sin distinguir colores.

### Criterio y referencias

El [equipo de Patapon en PlayStation Blog](https://blog.playstation.com/archive/2017/08/01/the-complete-story-behind-rhythm-action-classic-patapon-as-told-by-the-games-creators/) explica cómo asoció los cuatro botones con acciones y cómo intensificó la celebración al encadenar aciertos. Aquí se aplica esa relación entre gesto y respuesta visual con dibujos propios. Exigir sincronía musical cambiaría la prueba de memoria y perjudicaría a quienes dependen del sonido compartido de la tele. Se conserva la ventana libre.

La guía [Target Size (Enhanced) del W3C](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html) ofrece una referencia de 44 × 44 píxeles CSS. El botón de corrección supera esa referencia. La [guía de movimientos de arrastre](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) respalda ofrecer una vía de pulsación simple para la misma función. Las medidas del navegador son una comprobación parcial de ergonomía.

### Próximo ensayo

Compararía dos grupos de seis personas, alternando el orden entre la versión previa y esta. Pediría corregir la última pose en la segunda ronda y dejaría libres las demás. Registrar cuántos lo logran, cuántas correcciones accidentales hay y si pueden señalar su error después. Objetivo propuesto de al menos diez correcciones correctas de doce y ninguna doble entrada. En una segunda prueba independiente, invitar a congelarse en la última pose durante la resolución. Sin cámara, sin puntuación y con participación voluntaria. El voto de favorito sugerido en el plan añadiría una decisión social a una ventana de tres segundos que ya sirve para revisar errores. Antes de añadirlo observaría si alguien imita al personaje espontáneamente y si el grupo pide otra ronda.

## 55 · Duelo de auras

### El problema de las mesas grandes

El motor calcula un enfrentamiento dirigido por persona. Con tres asientos, en la primera ronda el 1 apunta al 2, el 2 al 3 y el 3 al 1. Si lanzan Fuego, Hoja y Agua, los tres ganan. Una imagen de dos contrincantes con «VS» podía sugerir que el 2 había perdido su ronda porque aparecía sufriendo el golpe del 1. En realidad su premio depende de su ataque al 3. Con cuatro personas puede haber objetivos recíprocos en unas rondas y distintos en otras.

Al revelar se sustituía el anuncio por el elemento jugado. Para comprobar un farol había que recordar lo dicho varios segundos antes. También se mostraban las reglas en una frase general, lo que obligaba a calcular mentalmente si una ganancia de cuatro venía del farol o de la racha.

### Qué cambia al jugar

- **Dirección.** El mando pone primero «Atacas a» con asiento y nombre. Cuando corresponde, añade «Te ataca» y recuerda contra qué asiento se puntúa. En el empate de direcciones se evita duplicar la línea. El marco propio es continuo y el objetivo lleva borde discontinuo. El asiento precede al nombre incluso cuando el espacio obliga a abreviar.
- **Decisión.** Las tres teclas explican qué vence cada elemento. El anuncio público y el golpe secreto tienen rótulos y grupos de botones separados. Una marca y un contorno confirman la selección recibida sin desplazar el botón. Se permite cambiar de opinión hasta el cierre. La viñeta de la fase secreta conserva los anuncios. Ni el color del escenario compartido ni el sonido de la opción revelan el golpe.
- **Reacción.** La viñeta se lee de izquierda a derecha desde quien ataca. El acierto impulsa al personaje, el otro retrocede, la cara cambia y una onomatopeya marca el impacto. El empate conserva el signo de igualdad y la falta de ataque recibe su propio texto. Corona, estrella con coleta, cinta y auriculares diferencian cuatro diseños. Si dos asientos coinciden en diseño se cambia el del segundo en esa viñeta. La identidad estable es el número de asiento. La TV rota el foco con la ronda y mantiene todos los resultados en el mismo orden.
- **Prueba del resultado.** El móvil muestra qué anunció y qué lanzó, el golpe del objetivo y cada sumando. En una victoria con engaño y segunda victoria seguida se lee «Victoria +3 · Farol +1 · Racha +1». La medalla indica la longitud de la racha. Las tarjetas conservan tanto el objetivo como la transición de anuncio a golpe. Sin anuncio se puede ganar, pero no cobrar farol. Si el objetivo se abstiene y el atacante juega, el motor premia al atacante. Si ambos se abstienen, ninguno puntúa.
- **Doce personas.** La TV usa cuatro columnas y tres filas, y ajusta la altura del dibujo a la cantidad de tarjetas. En los teléfonos se priorizan el encuentro propio y el mando. La clasificación completa puede requerir desplazamiento vertical. Con más de seis participantes la rotación de seis planos no llega a enfocar a todos como protagonistas. Todos conservan el primer plano en su móvil.

### Criterio y referencias

[Jackbox Games describe Fibbage](https://www.jackboxgames.com/games/fibbage) como una prueba de engaño y detección de respuestas plausibles. Aquí la tensión depende de comparar lo que alguien dijo con lo que hizo. Conservar ambos valores permite que la conversación siga después del choque. El orden, los tres elementos y las parejas dirigidas pertenecen al motor de esta plataforma.

La [guía del W3C sobre uso del color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) motivó redundar el color mediante texto, marca, número y borde. La [guía sobre animación por interacción](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html) orientó el tratamiento de movimiento reducido. La pose final, los puntos y el resultado se entienden en un fotograma estático.

### Próximo ensayo

Probar primero con tres jugadores y después con cuatro para que experimenten un cruce recíproco. Pedir a cada uno, sin ayuda, que nombre su objetivo, quién le atacó y por qué puntuó. Repetir con un farol ganador y con una victoria por racha sin farol. Objetivo propuesto de al menos diez explicaciones correctas de doce. Si se confunde el segundo personaje con un perdedor global, ensayar un rótulo de perspectiva sobre la viñeta. A doce, comparar la rotación actual con seleccionar un enfrentamiento sin repetir protagonista hasta agotar participantes en dos partidas. No modificar al mismo tiempo la economía del farol. El incentivo a mentir ya existe y debe evaluarse por separado.

## Verificación y coste

Entorno local con Node 22.23.2, Chrome 158.0.8127.108 y Playwright. Se usó un servidor propio en el puerto 3306 y se cerró al terminar. Para repetir, desde la raíz en dos terminales, iniciar `PORT=3306 node server.cjs` y ejecutar `node tests/anime.cjs && PORT=3306 node tests/estudio-anime.cjs`. Detener ese proceso con Ctrl+C.

| Comprobación | Resultado observado |
|---|---|
| Prueba previa de Node | Pasaron 22 combinaciones de título y aforo de 2 a 12, privacidad, puntuación y cierre. |
| Prueba nueva de motor | Pasaron seis rondas en 2, 3, 4, 7 y 12 plazas. Verificadas rotación, privacidad por asiento, medallas, reinicio de racha y las 16 parejas posibles de golpes incluyendo abstención. |
| Sala con estados públicos inyectados | Pasaron 240 vistas de doce plazas. Móviles de 320 × 568, 390 × 844 y 740 × 360, TV de 1280 × 720 y 1366 × 768. Se comprueban alcance, mínimo de 44 px, posición antes y después de elegir, ancho, tarjetas de TV y movimiento reducido. |
| Sala por WebSocket | Una primera ronda de cada juego con un mando en Chrome y dos bots. En el 53 se toca, se borra con arrastre de puntero y se completan tres poses. En el 55 se anuncia Fuego, se cambia Agua por Hoja y se comprueba la revelación. Pasaron ambas sin excepciones de página. |
| Ajuste detectado | La prueba de posición encontró un desplazamiento de 3 px en la tecla activa del 55. Al retirar esa transformación se mantuvo estable en los tres tamaños de mando. |

La escena conserva en memoria únicamente la última cadena SVG por contexto. Los rayos forman un único trazado, los iconos se calculan al cargar y las reacciones usan transformaciones de CSS. La prueba repite cada estado y comprueba que la viñeta sigue conectada. La sala sigue procesando el marcado de cada actualización con su mecanismo habitual. No se han añadido dependencias, bucles de animación, llamadas de red ni recursos externos.

**Límites de la evidencia.** Conservar el nodo SVG no mide el coste de analizar el HTML ni garantiza una tasa de fotogramas. No se ha medido el percentil 95 de latencia, el consumo en móviles modestos, la legibilidad a distancia real, la comodidad del gesto en Safari ni la respuesta de doce humanos. La revisión visual se hizo en memoria sin guardar capturas. En el siguiente pase mediría por separado el intervalo hasta la marca local y hasta el estado confirmado, y repetiría los arrastres cerca de los bordes de iOS, con rotación y pérdida breve de red.
