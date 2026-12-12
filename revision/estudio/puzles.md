# Puzles de Modo Sofá · Doce mandos y doce desenlaces

## Qué cambia en una partida

El mayor problema aparecía **después de elegir**. Por ejemplo, en Marea baja se podía tocar una cala en el mapa a 320 × 568, pero el borde inferior de la confirmación caía en y = 667. En El parte del tiempo llegaba a 671. El jugador podía creer que ya había terminado y dejar al resto esperando al reloj. En ambos títulos la superficie de juego pasa a ser el selector principal y la confirmación nombra el destino. En el restaurante y el estudio de doblaje se separa lo que hay que leer de lo que hay que pulsar.

**Cambios para las fichas del catálogo**

- **El último tren** permite proponer un andén con una bandera pública. El voto se elige aparte y sigue siendo privado. Las propuestas se borran al reintentar.
- **La caja del museo** señala la primera rueda equivocada del intento fallido. El grupo sigue teniendo que descubrir el símbolo y pierde diez segundos.
- **Un píxel de más** ofrece, después de responder, una predicción privada y voluntaria sobre si acertará más de la mitad. No modifica la puntuación y la ronda acaba al cerrarse la última respuesta.
- **Marea baja y El parte del tiempo** se manejan tocando el mapa y confirmando. En teléfono, **El dial del grupo** se controla con las teclas numéricas. **Doblaje de saldo** se vota por letra.

Se conservan los tamaños de grupo, rondas, tiempos y valores de puntos de los doce juegos. Se conserva el cierre automático de las selecciones completas al agotar el tiempo. En los últimos cinco segundos el mando avisa de ello cuando hay una selección completa pendiente. El voto del píxel sigue siendo inmediato. Los envíos al servidor mantienen la secuencia de fase. Las respuestas y los poderes permanecen en el asiento al que pertenecen.

## Medición y decisiones comunes

La [tabla original](../plan.html) y el [plan de revisión](../plan.md) identificaron siete juegos de esta familia con alguna incidencia de alcance o tamaño. El barrido original usó instantes fijos, principalmente con cuatro participantes. Para encontrar controles que solo aparecen al completar una jugada, preparé estados antes y después de elegir, en grupos de cuatro y en el máximo de cada título. Incluí el segundo intento del tren, el momento de defensa y voto del restaurante y las frases de la mesa completa. El asiento medido es el primero. Las pruebas de partida completa cubren más asientos y otras fases con criterios distintos.

| Pantalla de Chrome | Problemas observados antes | Verificación final con la sala |
| --- | --- | --- |
| 320 × 568 | Confirmación del aeropuerto a y = 696 con doce personas. En el restaurante llegaba a 736 durante el pedido. El dial podía ocupar tres filas de teclas. | 58 estados, cero botones activos visibles inferiores a 44 px en un eje, fuera de pantalla o tapados en su centro |
| 390 × 844 | Las zonas alrededor de la aguja medían unos 38 × 38 px. Al combinar reto y respuesta el restaurante podía superar el alto. | 58 estados con los mismos controles de tamaño, alcance y centro superados |
| 740 × 360 | El aro bajaba a 21 × 21 px y la carga a unos 37 px de alto. El pedido terminaba a y = 574. | 58 estados con los mismos controles superados |

Las cotas iniciales proceden de la instrumentación local durante el desarrollo. Hay pequeñas diferencias en la generación de estados y en la sala compartida entre pasadas. No son mediciones pareadas de rendimiento. El criterio de 44 × 44 píxeles CSS sigue el umbral del proyecto y la recomendación de [W3C sobre el tamaño mejorado del objetivo](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html), de nivel AAA y con excepciones. El test también incluye los controles duplicados que estén visibles. No certifica accesibilidad completa.

Conservo la paleta y las ilustraciones de cada escena. Las selecciones de teclado llevan borde interior, contraste y estado pulsado. El toque tiene respuesta visual inmediata y la elección persistente se obtiene del estado que devuelve el servidor. He evitado la reducción momentánea de escala de las teclas seleccionadas. La confirmación especifica qué se va a cerrar. El contenido largo de consulta se puede desplazar dentro de su zona, con los botones fuera de esa lista. En ningún caso se cuentan como acciones los elementos decorativos.

## Estudio por título

### 02 · El último tren · 2–6

**Antes.** Una pista como «Postal · Jardín» necesita que otra persona la relacione con la parada. Solo había un gesto para escoger el resultado. Una propuesta verbal podía perderse mientras el resto comparaba horas y vagones.

**Ahora.** La fila de banderas sirve para preguntar «¿y este?». Una segunda pulsación retira la marca y marcar otro andén la mueve. La tabla suma las banderas por vía. Las letras inferiores deciden el voto personal y la acción final repite el andén. Las banderas no cuentan como respuesta, ni se convierten en voto al expirar el tiempo. En el rescate desaparecen para que el descarte por pista tenga prioridad. En el móvil corto se conserva la tabla, la pista y las dos filas diferenciadas.

**Referencia y prueba.** [Tick Tock, de Other Tales](https://www.ticktockthegame.com/), reparte información entre dispositivos. Aquí interesa comprobar si una señal visual ayuda a construir una deducción compartida. El test señala y retira C, comprueba que la respuesta sigue vacía y rechaza una señal de la fase anterior. Conviene ensayar seis personas, pedirles que señalen B y voten D y contar cuántas confunden las filas. Si las banderas provocan arrastre hacia la primera propuesta, probar mostrar presencia sin cantidad.

### 04 · Ni de coña · 3–12

**Antes.** La predicción de doce personas ocupaba tres filas. El comodín quedaba lejos del voto y al confirmar podía aparecer el voto local en el recibo antes de la siguiente actualización del motor.

**Ahora.** Se mantienen dos elecciones revisables hasta el cierre. Primero la opinión propia y después la cantidad de sí de las demás personas. Hay hasta seis cifras por fila. En horizontal la apuesta doble y el cierre comparten la última fila. El botón de cierre resume la predicción y el multiplicador. El recibo cerrado omite la opinión desde el primer estado. El balance final compara la estimación con los sí ajenos y el total compartido conserva la pausa de recuento. Con menos de tres respuestas sigue anulándose la ronda.

**Referencia y prueba.** [The Poll Mine, de Jackbox](https://www.jackboxgames.com/games/poll-mine), separa contestar en secreto y estimar la reacción del grupo. En esta versión la exclusión del propio voto es el detalle decisivo. Se probaron doce plazas y el recuento privado. En una mesa real pedir a cada participante que explique el efecto de quedarse a uno con el doble activo. Si se equivocan, mantener visible «exacto o nada» junto a la confirmación. Un agregado unánime permite inferir opiniones aunque no haya nombres asociados.

### 07 · El cambio de turno · 2–12

**Antes.** El puesto y la ampliación mostraban el cambio, pero resultaba difícil trasladar la pareja de frutas ampliadas a una caja precisa entre las dieciséis.

**Ahora.** Al resolver, la caja marcada alterna su producto anterior y el nuevo durante tres ciclos de 1,6 segundos. Se mantiene la comparación ampliada, el nombre de ambos productos y el puesto. Solo cambia la opacidad de dos grupos del dibujo. Con movimiento reducido se ve el estado final fijo. El jugador puede marcar en el puesto o por letra, comparar con su lupa privada y revisar la respuesta antes de confirmar.

**Referencia y prueba.** La pauta de [W3C sobre animación de interacción](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html) orienta el tratamiento de la alternativa estática. Se comprobó que la lupa sigue siendo del asiento que la gastó. El siguiente ensayo debe hacerse a tres metros de la TV, alternando rondas de cambio evidente y sutil. Registrar identificación del producto y de la caja por separado. Una letra acertada al azar no demuestra que se haya visto la sustitución.

### 10 · Marea baja · 2–8

**Antes.** Se repetían los cuatro destinos debajo de la ilustración. Una ración perdida por inundación y una perdida por concentración de jugadores podían dejar la misma impresión.

**Ahora.** Cada cuadrante del mapa es un botón con nombre accesible. La pista se mantiene junto a la acción «Acampar en…». Al resolver, cada cala enseña la ocupación, el exceso o las personas alcanzadas por la ola. Debajo se separan las pérdidas por agua, exceso de aforo y falta de respuesta. Una cala con tres personas y dos plazas seguras sigue aportando dos raciones. El exceso es colectivo y no se asigna arbitrariamente a una persona concreta.

**Referencia y prueba.** El reparto de información de [Tick Tock](https://www.ticktockthegame.com/) sirve para evaluar si los participantes coordinan sus destinos sin enseñar las pantallas. Los tests cubren una cala inundada y otra segura, además del mando a ocho. Probar una ronda deliberadamente saturada y preguntar cuántas raciones produjo cada cala. Si cuesta distinguir las plazas, comparar etiquetas más grandes con fichas de tienda numeradas.

### 13 · ¿Antes o después? · 2–10

**Antes.** La fecha revelada daba la solución. Para entender un fallo por poco había que restar mentalmente dos años mientras avanzaba la cinta.

**Ahora.** Al cerrar se calcula la distancia absoluta al extremo cronológico más cercano y se muestra la dirección. En equidistancia se toma el límite inferior. La confirmación nombra el tramo y recuerda si lleva multiplicador. Se mantiene el intercambio entre gastar la ficha en descartar una opción o arriesgar el doble. La fecha solo se incorpora al estado público en la resolución.

**Referencia y prueba.** El [reglamento de Timeline Twist, de Zygomatic](https://www.zygomatic-games.com/wp-content/uploads/2023/07/timelinetwist_en_rules-min.pdf) utiliza la posición relativa de acontecimientos fechados. La cinta trabaja con un suceso y dos límites generados. Node verifica la puntuación doble y las partidas por tamaño. El mazo barajado evita repetir el hito en la partida. No hay historial entre salas. Probar si se recuerda mejor el año al mostrar la distancia y si merece la pena guardar un historial local de hitos recientes.

### 16 · El crítico infiltrado · 4–9

**Antes.** La invitación, la coartada, dos menús ilustrados y la confirmación competían por el alto. En la acusación, consultar nueve pedidos separaba la pista de los controles. Un reto recibido añadía otra fila justo al decidir.

**Ahora.** En móvil corto se priorizan la reserva privada, el símbolo de verdad y las dos cartas de seis opciones. En horizontal hay un lado para el recuerdo y otro para el pedido. La TV sugiere una defensa breve. En votación se desplazan las comandas dentro de una zona propia. El reto es público y borra la intención de voto. La acusación final nombra al comensal. Si llegan reto y elección juntos, las respuestas y la acción de retar comparten espacio. La reserva distinta y el detalle verdadero siguen ocultos a los demás hasta resolver.

**Referencia y prueba.** [Push the Button, de Jackbox](https://www.jackboxgames.com/games/push-the-button), convierte las respuestas de otros en material para discutir sospechas. En el restaurante se puede mentir sobre el recuerdo sin que eso determine el bando. Se probaron bots de cuatro a nueve, privacidad de la coartada, acusación, reto, defensa y cambio de ronda. En pantallas cortas solo se ven algunas comandas simultáneamente. Medir a nueve cuántas se consultan antes del voto y cuántos entienden que retar no basta para acusar.

### 19 · La caja del museo · 2–4

**Antes.** Saber que tres ruedas estaban bien dejaba cuatro candidatas para discutir. La misma persona leía una pista y operaba ruedas diferentes.

**Ahora.** La pista de lectura lleva un símbolo circular y la instrucción verbal. Las ruedas propias se reconocen por la flecha curva, la letra y el nombre del símbolo actual. Los botones a cada lado anticipan el siguiente símbolo en ese sentido. Al fallar, el motor comunica la primera letra incorrecta del intento, el recuento y la penalización. La clave permanece privada. El aviso describe el intento previo y no comprueba cada giro en directo.

**Referencia y prueba.** La comunicación entre dos pantallas de [Tick Tock](https://www.ticktockthegame.com/) permite plantear un ensayo con lector y operador. Con A correcta y el resto mal la prueba exige revisar B y bajar el límite de 180 a 170 segundos. La pista adicional puede facilitar demasiado el último cierre. Comparar vitrinas abiertas y número de instrucciones verbales en sesiones con y sin indicación de letra.

### 22 · Un píxel de más · 2–12

**Antes.** Quien se arriesgaba en la primera fase podía quedarse mirando dos aclarados completos sin decidir nada más.

**Ahora.** La primera respuesta sigue bloqueando imagen y valor. Mientras quede alguien por responder, se puede predecir si acertará más de la mitad del grupo. Se puede cambiar la predicción. El grupo incluye a quienes no contesten y un empate exacto equivale a «no». Se ofrece una devolución personal con el total. La predicción no añade puntos, no es pública y nunca prolonga la imagen. Si el resto responde a la vez apenas habrá tiempo para usarla.

**Referencia y prueba.** La estimación social de [The Poll Mine](https://www.jackboxgames.com/games/poll-mine) inspira una decisión secundaria sin ventaja competitiva. Se comprueba que antes de responder no se acepta la predicción, que otro toque no sustituye la imagen elegida y que ni la TV ni otro asiento reciben la predicción. Se mantiene el reparto de tres, dos y un punto. Medir uso entre quienes responden en la primera fase y si dejan de comentar la imagen en voz alta. Retirarla si favorece dar pistas involuntarias.

### 24 · El parte del tiempo · 3–8

**Antes.** Una segunda cuadrícula repetía los barrios. Al resolver, el nombre del destino y la marca del acierto anticipaban el viaje de la nube. El indicador de turno podía seguir señalando la flecha anterior al empezar un nuevo tramo.

**Ahora.** Se toca el barrio en el mapa. El turno y la magnitud privada permanecen al lado del envío de viento. La confirmación nombra el pronóstico. En el recorrido se muestra quién aporta la flecha en curso, incluidos los dos tramos de los vientos dobles. La llegada activa el destino correcto, las cantidades de votos y el balance. El recorrido ocupa como máximo 3,3 segundos dentro de la pausa existente de cinco. Con movimiento reducido se presenta la llegada directamente. El retraso es visual, los datos de resultado ya se han resuelto en el servidor.

**Referencia y prueba.** El tamaño de objetivo de [W3C](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html) y la información repartida de [Tick Tock](https://www.ticktockthegame.com/) orientan las dos decisiones. El test comprueba que el resultado colectivo no se imprime al arrancar el viaje y sí a los 3,4 segundos. Probar a ocho la identificación de una flecha doble. Si la lectura del resultado es demasiado breve, adelantar el final del viaje sin aumentar el tiempo entre rondas.

### 26 · Doblaje de saldo · 3–10

**Antes.** Dos listas sucesivas separaban bocadillo y grabación. Las frases completas como botones obligaban a buscar la última opción en una lista larga.

**Ahora.** El inicio y el remate ocupan columnas paralelas. El bocadillo permite leer la combinación y debajo está la grabación. Se mantienen la dedicatoria, la interpretación y el cambio único de remates. En votación se consulta un guion desplazable con letras, marca de autoría propia y resaltado de selección. El teclado omite la letra propia. Al elegir, el mando repite la frase antes del cierre. Los autores ajenos permanecen ocultos hasta el resultado. El audio depende del mezclador común y no se ha alterado en estos archivos.

**Referencia y prueba.** [Quiplash, de Jackbox](https://www.jackboxgames.com/games/quiplash), plantea que la audiencia juzgue las respuestas. Aquí una sola papeleta reúne todas las intervenciones. La prueba con nueve bots cubrió cambio único, dedicatoria, interpretación, nueve opciones de voto, bloqueo del voto propio y resultado en TV. También se ensayó un triple empate en Node. Queda comparar lectura en silencio con una bajada de música coordinada por el equipo de audio y verificar que las letras no induzcan votos por posición.

### 28 · El dial del grupo · 3–10

**Antes.** El dibujo de la aguja incluía once blancos que se reducían con el indicador. A 740 × 360 medían unos 21 px. El teclado de respaldo también se alargaba en los móviles estrechos.

**Ahora.** En los tamaños medidos el dial actúa como instrumento visual y el teclado numérico como control. Hay dos filas y el 10 ocupa dos columnas. Se conserva el control del arco en pantallas amplias. La confirmación diferencia la nota del protagonista y la apuesta del resto. En la pausa final la TV destaca el valor más alejado de la nota sin identificar al participante. En empate de distancia se muestra el primero en orden ascendente.

**Referencia y prueba.** [Wavelength](https://www.wavelength.zone/) usa extremos semánticos para provocar conversación. Aquí interesa que se explique el desacuerdo dentro de la pausa ya disponible. Se comprobaron los once números, la rotación por rondas y los puntos por exactitud y proximidad. Ensayar alternancias entre 0, 1, 9 y 10 con una sola mano. Preguntar también a quien lleva el micro si sabe que su propia nota no puntúa.

### 30 · La mudanza imposible · 2–6

**Antes.** Los huecos se reducían en horizontal. El resultado enumeraba casillas en conflicto y letras rechazadas en listas separadas. Era difícil identificar qué dos muebles reclamaban la misma plaza.

**Ahora.** El ancho del dibujo deja de depender de una fracción insuficiente del alto. Los huecos tienen un mínimo táctil de 44 px. Se puede tocar repetidamente un hueco para recorrer giros compatibles o elegir un plano. La confirmación enumera los números de carga. El motor conserva cada pareja en conflicto y su posición, por ejemplo «A × B en 1». Se mantiene el orden de letras, el rechazo de la pieza completa y el bloqueo privado de las rondas avanzadas.

**Referencia y prueba.** Las [instrucciones de Rush Hour Jr., de ThinkFun](https://www.thinkfun.com/wp-content/uploads/2015/09/RushHJr-5041-Instructions.pdf) subrayan la lectura de ocupación y restricciones de movimiento sobre una cuadrícula. La mudanza trabaja con compromisos simultáneos. El test provoca el cruce A y B en el primer hueco y comprueba que no hay estrella. Los bots completan las cinco cargas. Probar si la pareja afectada es capaz de describir un plan compatible al ver el resultado. No hay edición después de confirmar ni turno adicional de corrección.

## Pruebas y coste técnico

Ejecutar en la raíz con Chrome instalado. Mantener el servidor en una terminal independiente y cerrar únicamente ese proceso al terminar.

```sh
PORT=3303 node server.cjs
```

```sh
export PORT=3303
node tests/puzles.cjs
node tests/especial2.cjs
node tests/estudio-puzles.cjs
node tests/puzles-formatos.cjs
node tests/puzles-navegador.cjs
node tests/mejora7.cjs
node tests/mejora8.cjs
```

- **Motor.** Pasaron las partidas con bots para todos los tamaños admitidos, los cierres sin respuestas y las puntuaciones de referencia. También el recuento privado y la apertura del museo.
- **Chrome con mensajes simulados.** Pasaron los 174 estados de la prueba nueva. Usa semilla fija, el documento real de sala, el primer asiento, movimiento reducido y comprobación del elemento que recibe el centro de cada botón visible. La batería de formatos recorrió además móviles a 320 × 568 y 844 × 390 y TV a 1366 × 768 con nombres largos y grupos completos. Esta segunda prueba comprueba ancho, tamaño de controles y alto de TV. No exige que toda la información consultable entre sin desplazar.
- **Chrome con conexión real.** Pasaron los doce recorridos de tele más mando, con selección táctil, comprobación de ausencia de controles privados en TV y cierre o transición de fase. También pasaron los recorridos específicos de restaurante y doblaje con sus fases de voto y resultado. En la inspección visual se revisaron las filas de señal y voto, el recorte de la última acción del restaurante, la correspondencia del mapa con el pronóstico, la frase compuesta y la carga numerada.
- **Coste.** Sin librerías, temporizadores de actualización, escuchas nuevas ni sustitución manual del árbol de la sala. Se suprimen cuatro teclas redundantes en Marea y nueve en el Parte. Se omite la generación de once zonas del arco en pantallas pequeñas. Las 84 ondas de la marea se generan una vez y las definiciones del cielo se reutilizan por ronda. El cambio del mercado anima únicamente el producto afectado. Persisten los dibujos SVG actualizados por el motor. No se ha medido una mejora de FPS ni de consumo de batería.

## Qué decidir tras la prueba presencial

1. Priorizar una sesión con seis personas, un teléfono corto sin TV y otro con TV. Pedir proponer, retirar, votar, recibir un reto y corregir una previsión. Anotar desplazamientos involuntarios, confusiones y acciones que requieren explicación.
2. Repetir con ocho para el mapa y con diez o doce para las listas. Separar tiempo de lectura de espera tras confirmar. No registrar el contenido de respuestas privadas.
3. Probar Android e iOS reales con cambios de orientación, zoom de texto, reconexión y latencia. El centro geométrico disponible no acredita precisión con el pulgar. Quedan fuera del barrido sistemático todas las combinaciones de nombres, frases largas, estados de comodín, roles y tamaños intermedios.
4. Comparar el número de reintentos del museo y el uso de la predicción del píxel en mesas alternas. Mantener las ayudas si mejoran comprensión o participación y no reducen la conversación. Medir tiempos de composición y pintado en el dispositivo más lento antes de atribuir una mejora de rendimiento.
