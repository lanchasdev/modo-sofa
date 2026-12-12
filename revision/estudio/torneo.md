# Modo fiesta · Selección y votación entre rondas

## Dictamen para integración

En las copas generales de 3, 5, 8 y juego continuo cambia el modo de elegir las dos propuestas. Ambas cambian de género de catálogo, ritmo de decisión y gesto táctil dominante respecto al juego que acaba de terminar. Se conservan los 33 candidatos, los límites por mesa, los puntos, los empates, las medallas y los mandos. El cambio visible en las reglas es el plazo entre partidas.

**Texto propuesto para la sala y las fichas** — «Tienes hasta 18 segundos para votar. Cuando todos hayáis votado quedarán como máximo 3 segundos para cambiar de idea. Gana el juego más votado. Si hay empate, decide el azar». El anfitrión mantiene el avance manual. En el último juego de un pack no hay votación y se mantienen los 9,5 segundos. El texto de sala.js que daba por fijos los 18 segundos queda a cargo de integración. No hace falta retocar la duración interna de ningún juego.

## Qué se sentía antes

Se podía pasar de Carritos a Gol conservando el pulgar sobre la palanca, o de Gol a Patines cambiando la mano pero manteniendo acción continua. Incluso dos propuestas nunca vistas podían parecer la misma decisión. La antigüedad resolvía muy bien la repetición de títulos, pero desconocía esos costes físicos y mentales. El catálogo también agrupa por tema. Dos episodios de Anime se manejan de formas muy diferentes, mientras que Galope y ¡Al huevo! exigen acertar un instante aunque su estética y su género difieran.

El otro problema era la espera tras votar. Una persona con bots podía ver activado su voto durante casi 18 segundos. El anfitrión podía saltar ese tramo, pero eso exigía otra acción y saber si faltaba alguien. Tampoco convenía arrancar al primer indicio de mayoría. Un voto disidente conserva su valor y un último toque erróneo merece tiempo de rectificación.

## Decisión de diseño

1. Filtrar por el número real de asientos, incluyendo bots, con la función existente. Conservar los grupos discretos como 4 o 6 para Tándem. Preparar una tabla en memoria por tamaño solo cuando se usa. Cada título apunta a los compatibles que cambian las tres dimensiones. La comprobación de los 222 pares de título y aforo encuentra un mínimo de dos salidas. Si cambia el catálogo, repetir la prueba antes de publicar.
2. En cada resultado leer el historial hacia atrás hasta conocer la última aparición de cada título o llegar al principio. La primera tarjeta sale de los menos recientes compatibles, favoreciendo a los ocho destacados originales solo en empate. Para la segunda se excluye la primera y se aplica la misma antigüedad. A igualdad se busca cambiar también respecto a la primera tarjeta, dando prioridad a género, gesto y ritmo, en ese orden. Las posiciones se sortean para no identificar al destacado por su lado.
3. En una revancha directa usar la última ronda como referencia. Si se ha vuelto a la sala, solo sobrevive la apertura previa. Si los seis arranques habituales no ofrecen contraste, ampliar al resto de candidatos válidos. Esto importa especialmente a once y doce, donde los arranques habituales válidos pertenecen a puzles. La primera copa conserva su sorteo.
4. En dos tarjetas, cada humano puede tocar una opción y luego la otra. Se computa una papeleta por asiento. Al recibir la última, el plazo pasa al menor entre el original y ahora más tres segundos. Una rectificación no lo reinicia. La TV recibe los totales y el tiempo restante, cada móvil recibe además su propia elección. Una desconexión sin voto conserva el plazo ordinario para volver. Se excluyen bots y TV. No se inventan votos automáticos. Si solo quedaban 600 ms, siguen quedando 600 ms.
5. Conservar las imágenes existentes y reservar su proporción antes de decodificar. Dar contraste al reloj con cifras tabulares y a la elección con borde y fondo. Se conserva la marca de verificación del cliente. El paisaje bajo compacta márgenes y acota el alto de la imagen. La transición de 120 ms solo se aplica si el sistema admite movimiento. No se añaden sonidos, vibraciones ni bucles. La confirmación semántica sigue dependiendo de la respuesta del servidor.

## Lectura por título del circuito general

Cada fila contrasta una sucesión posible anteriormente con una salida compatible de ejemplo. Las alternativas presuponen una mesa válida para ambos títulos. Son hipótesis de ergonomía para observar en grupo. Ninguna de estas filas cambia el motor del título.

| Juego | Antes y riesgo | Después y mando | Próxima observación |
|---|---|---|---|
| 31 Gran Premio del Paseo | Otra carrera prolongaba la tensión del gas | Tras mantener y soltar, probar Ni de coña | ¿Se suelta el pulgar antes de la predicción? |
| 34 Carritos cuesta abajo | Gol encadenaba dos palancas | Tras dirección y freno, ofrecer una puja como Isla | Comprobar si se entiende el cambio de tiempo real a turnos |
| 3 Gol de barrio | Vóley conservaba palanca y acción | Pasar de mover y pasar a buscar un sector en Cambio | Observar si se mira la TV antes del toque |
| 4 Ni de coña | Dial repetía predicción numérica | Tras votar y estimar, probar ¡Al huevo! | Preguntar si descansa la conversación |
| 0 Isla a martillazos | Otra subasta repetía presupuesto | Cambiar de puja a dirección en Carritos | Registrar cuántos buscan aún su turno |
| 16 El crítico infiltrado | Coro repetía acusación | Tras señalar a alguien, conducir en Gran Premio | Medir si persiste la discusión al arrancar |
| 18 El piso de los colegas | Museo repetía compra | De la puja y exposición a poses en secuencia | Preguntar si el grupo echa de menos otra intervención oral |
| 26 Doblaje de saldo | Coro prolongaba interpretación y voto | Pasar de remates a precisión en ¡Al huevo! | Anotar si el primer toque llega mientras se ríen |
| 29 Patines y pintura | Copiloto mantenía órdenes laterales | Tras girar, estimar en Dial | Comprobar que distinguen protagonista y resto |
| 25 Vóley de azotea | Boya repetía palanca y botón | De golpe continuo a observar Un píxel | Contar bloqueos prematuros |
| 36 La última boya | Gol prolongaba dirección y acción | De girar y saltar a pujar en Isla | Probar también tras jugar con sensor |
| 32 Copiloto de feria | Tándem repetía carriles y reparto | Tras dirigir o avisar, elegir zona en Penalti | Comparar al antiguo piloto y copiloto |
| 28 El dial del grupo | Ni de coña mantenía escala | De marcar cifra a secuencia en Pose | Preguntar si reconocen cuándo pueden tocar |
| 5 Penalti de farol | Plaza repetía destino secreto | De zona simultánea a gas en Gran Premio | Medir tiempo hasta mantener gas |
| 7 El cambio de turno | Píxel prolongaba observación | De localizar un sector a pulsar en ¡Al huevo! | Comprobar si dejan de buscar pistas estáticas |
| 22 Un píxel de más | Pose volvía a exigir mirar y recordar | De bloquear respuesta a impulsar en Galope | Registrar si entienden ruta antes del pulso |
| 17 Tándem de feria | Copiloto reiteraba coordinación | De pedal o carril a voto en Crítico | Separar opiniones de ambos roles |
| 35 Relevo en chanclas | Huevo reiteraba el instante exacto | De soltar o atrapar a responder en Antes | Comprobar si leen ambas fechas |
| 38 De incógnito en la plaza | Penalti mantenía zona privada | De elegir destino a pujar en Piso | Ver si esperan una revelación antes de pujar |
| 33 Rally de sobremesa | Otra carrera ocultaba el cambio real de reglas | De programar marcha a acción en Gol | Observar el primer pase |
| 40 La foto de boda | Duelo mantenía elección simultánea | De elegir postura a girar en Carritos | Preguntar si perciben descanso de la predicción |
| 41 El director despistado | Relevo repetía reacción temporal | Tras esperar la señal, debatir en Crítico | Escuchar si participa quien fue director |
| 13 ¿Antes o después? | Píxel repetía lectura y respuesta | De elegir intervalo a palanca en Boya | Revisar primer salto tras una ronda lenta |
| 6 Festival a oscuras | Chiringuito prolongaba cálculo de valor | De pujar a predecir en Ni de coña | Comprobar si interpretan bien la escala |
| 9 El último chiringuito | Isla repetía compra | Tras comprar y vender, observar Cambio | Medir atención al original |
| 12 Museo de los horrores | Vestuario repetía colección | De pujar por familias a girar en Patines | Comprobar si el primer giro es intencional |
| 15 Viaje de fin de curso | Festival reiteraba planificación | De puja compartida a reacción en Relevo | Ver si cambia quién dirige al equipo |
| 21 Vestuario imposible | Museo repetía colección | De pujar a elegir zona en Penalti | Observar si comprenden la alternancia |
| 39 ¿Quién lleva el coro? | Crítico repetía sospecha y voto | Tras tararear y señalar, conducir en Gran Premio | Comprobar si se oye la salida |
| 49 ¡Al huevo! | Galope repetía precisión | De tocar al contacto a estimar en Ni de coña | Medir si se evita un toque reflejo sobre la escala |
| 53 Pose de leyenda | Cambio exigía otra observación | De secuencia a pulso único en Huevo | Comprobar si alguien pulsa varias veces |
| 54 Galope estelar | Relevo repetía la ventana temporal | De ruta e impulso a observar Píxel | Medir lectura de las fases |
| 55 Duelo de auras | Foto repetía secreto simultáneo | De anunciar y golpear a estimar en Ni de coña | Preguntar si se reconoce a quién se predice |

## Packs y reglas que se conservan

En Anime, Pose de leyenda, Galope estelar y Duelo de auras siguen saliendo exactamente una vez. En Prefiesta, Reto o brindis, Chistes a quemarropa y Yo nunca exprés mantienen el mínimo de tres. En Casino siguen Ruleta de medianoche, Slots de la suerte y Veintiuno. En Hipódromo y salón siguen Derbi de sofá, Bingo a gritos y Dados de farol. Se respeta el orden de opciones que devuelve cada pack tras retirar lo jugado. Solo se acorta la espera de la primera votación si todos participan. No se aplica el filtro de contraste dentro de esos bloques. Probar con personas si tres segundos permiten celebrar un resultado antes del siguiente episodio. En Prefiesta, observar si quien quiere pasar siente presión para votar rápido.

## Referencias profesionales y criterio propio

- [Nintendo, modos y controles de Super Mario Party Jamboree](https://play.nintendo.com/explore/super-mario-party-jamboree/) presenta variantes de competición y permite decidir sobre controles de movimiento en determinados modos. Aquí la lección es separar el tema del gesto. Se clasifica por el mando táctil disponible aunque se deniegue el sensor. No se presupone que una persona use inclinación ni se introduce un requisito de hardware.
- [Jackbox Games, accesibilidad en The Jackbox Party Pack 10](https://www.jackboxgames.com/blog/accessibility-features-in-the-jackbox-party-pack-10) documenta opciones de temporizador extendido, sin reloj y sensibilidad al movimiento. De ahí el criterio de respetar al último humano que sigue pensando y limitar la animación. El margen de tres segundos procede del plan local y sigue siendo una hipótesis. No se ha añadido una opción de tiempo ilimitado.
- [Plan del proyecto](../plan.md) y [fichas de revisión](../plan.html) orientan la prueba de sofá. La duración de una ronda y su exigencia física son variables distintas. No se usaron medianas de bots como sustituto del ritmo percibido.

## Validación reproducible

Desde la raíz, con las dependencias del proyecto y Chrome instalado, ejecutar las tres primeras órdenes sin servidor. Lanzar la cuarta en otra terminal y detenerla con Ctrl+C al acabar las dos últimas.

```sh
node tests/torneo.cjs
node tests/premios.cjs
node tests/estudio-torneo.cjs
PORT=3315 node server.cjs
PORT=3315 node tests/estudio-torneo.cjs --screens
PORT=3315 node tests/estudio-torneo.cjs --live
```

**Selección.** Semilla 20261212, cien copas por aforo de dos a doce, ocho rondas, elección aleatoria equiprobable entre tarjetas. El test reproduce el sorteo anterior y compara las mismas dimensiones para ambos métodos. Los datos describen el selector en 1.100 copas por método, sin simular habilidad humana. Cada fila cuenta transiciones, no personas. Los atributos pueden coincidir a la vez.

| Sobre 7.700 transiciones | Antes | Ahora |
|---|---:|---:|
| Mismo género consecutivo | 1.906 | 0 |
| Mismo ritmo consecutivo | 1.559 | 0 |
| Mismo gesto consecutivo | 782 | 0 |
| Dos tarjetas que comparten algún atributo entre sí | 2.692 | 1.709 |
| Título ya jugado en esa copa, aunque no sea consecutivo | 252 | 657 |

**Coste de la decisión.** La prioridad de cambiar los tres atributos puede adelantar el regreso de un título. A once y doce hay siete títulos para ocho rondas. Tras Un píxel de más, ¡Al huevo! y Galope estelar son las únicas dos salidas que cambian las tres dimensiones. Si ya se jugaron, vuelven a aparecer. Las alternativas pueden parecerse entre sí. No prometer ocho juegos distintos. Ensayé priorizar a igualdad de antigüedad los juegos que dejarían dos salidas inéditas. Bajó de 657 a 648 retornos a costa de consultar también las opciones de cada candidato. Lo descarté. Para una sesión con once o doce personas probaría primero cinco rondas y mediría si el grupo prefiere cambiar de gesto o agotar el listado. Como comparación futura, mantener género distinto y permitir repetir solo el ritmo cuando evite volver al juego de hace dos rondas. Cambiar esa prioridad requiere decisión de producto.

**Regresión.** Pasaron las 44 combinaciones de formato general y tamaño, compatibilidad y orden de packs, empates, medallas, privacidad y avance. El test nuevo comprueba ambos candidatos y la revancha para las 222 combinaciones elegibles, la prioridad de las dos últimas opciones inéditas y el reloj con bots, desconexión, regreso, rectificación, voto duplicado, índice inválido, TV y último toque tardío. También comprueba 3 y 9,5 segundos en los cuatro packs. La tabla de candidatos se calcula una vez por aforo. El historial sigue siendo propio de la copa. No se añade trabajo al ciclo de juego, ningún temporizador ni elementos DOM. En un sondeo local de 5.000 copas por tamaño a 2, 4, 8, 11 y 12, el percentil 95 de settle medido con performance.now quedó por debajo de 0,02 ms en cada tamaño. Es orientativo, sin red ni render y sin comparación de FPS.

**Chrome 158.0.8127.108 con Playwright.** En el servidor propio del puerto 3315, una TV y un móvil de 320 × 568 con un bot jugaron desde la sala hasta el final de Un píxel de más. La TV recibió primero el voto a Carritos y luego la corrección a El último chiringuito. Pasaron 3.559 ms desde iniciar la acción de toque automatizada hasta detectar que desaparecieron los resultados. La segunda ronda correspondió a la corrección, se volvió a la sala y no hubo errores de página en esa ejecución. La medición incluye espera de Playwright y comunicación. En un primer intento durante la edición paralela, Chrome informó de un error sintáctico temporal de galope.js. Se comprobó nuevamente la sintaxis y se repitió la prueba completa sin editar ese archivo.

**Pantallas.** Con doce asientos simulados, movimiento reducido y resultados inyectados en la sala real se pasó de 18 a 3 segundos y de cero a diez y dos votos. Ambas tarjetas conservaron el nodo y su borde superior después de cargar las imágenes y actualizar el recuento. Sin desbordamiento horizontal en las cinco ventanas. Dimensiones redondeadas en píxeles CSS.

| Ventana | Tarjeta | Borde inferior |
|---|---:|---:|
| 320 × 568 | 130 × 169 | 318 |
| 390 × 844 | 163 × 173 | 325 |
| 568 × 320 | 249 × 128 | 258 |
| 740 × 360 | 330 × 136 | 267 |
| 1366 × 768 | 245 × 233 | 437 |

## Próxima sesión de sofá

Alternar entre grupos el orden de la versión anterior y la nueva. En mesas de cuatro y doce registrar sin nombres tiempo al primer voto, última rectificación, esperas por desconexión y títulos repetidos. Tras la transición pedir que identifiquen qué ganó y qué gesto toca. Repetir con una desconexión antes de votar y otra después. En iPhone y Android comprobar también que un toque durante la carga de la portada no cae sobre otra tarjeta. Si más de una persona de cada diez declara que quería rectificar y no pudo, comparar cinco segundos de margen. Si la queja es no ver la clasificación, medir por separado cuánto hay que desplazarse en vertical antes de cambiar el plazo. Estas cifras son criterios propuestos para el ensayo. Siguen sin medirse diversión, fatiga, red doméstica real y accesibilidad con lector de pantalla.
