# Dos mesas de sofá · 47 y 48

Ambas admiten **2–12 personas, cuatro rondas simultáneas y fichas ficticias que se reinician al comenzar**. Gana quien acaba con más fichas. Ninguna permite comprar, transferir ni canjear puntos. Las reglas siguientes están implementadas en [casino.js](../../casino.js). La presentación está en [casino.css](../../casino.css). El catálogo y las fichas generales quedan en manos de la coordinación del proyecto.

## Cambios que deben figurar en las fichas

**47 · Slots de la suerte.** Baja la palanca. Con el mismo giro inicial para todos, toca los símbolos que quieras fijar y gira los libres, o renuncia al giro y firma el pacto secreto. El objetivo es la mitad de la mesa redondeada hacia arriba, con un mínimo de dos. Si se alcanza justo, cada firmante suma 4. Si sobran firmas suma 1 y si faltan pierde 2. Por libre, trío +8, pareja 0, distintos −2. Empiezas con 8.

**48 · Veintiuno.** Empiezas con 16. Acércate más que la banca a 21 sin pasarte. Pide o plántate. Con tus dos cartas iniciales puedes doblar y recibir una última carta, o retirarte una vez por partida y perder solo 1. Un 21 inicial se confirma sin pedir. La banca se planta desde 17. Mano normal ±2, doblada ±4, empate 0. Al final se revela la última decisión de cada cual.

## 47 · Slots de la suerte

### Diagnóstico y criterio de diseño

La [propuesta 47 del plan](../plan.html) preguntaba si alguien tendría motivos para conservar una pareja o colaborar. Antes, bajar la palanca sincronizaba a la sala, pero tras el primer giro cada participante podía resolver la ronda sin mirar a nadie. El bot conservaba cualquier repetición y soltaba el resto. Con pareja, la jugada era especialmente obvia. Aseguraba al menos un resultado neutro y dejaba una posibilidad entre cinco de trío.

La variante introduce una pregunta que la máquina por sí sola no responde. ¿Cuántas personas elegirán colaborar si todas ven exactamente la misma pareja? El tamaño del grupo deseado se conoce desde la primera palanca. Se puede hablar y prometer. Solo cuenta la decisión que llega al servidor. El pacto sustituye el segundo giro entero, incluso si ya se habían fijado símbolos. Los demás siguen jugando por libre.

El [reglamento de Diamant de IELLO, página 6](https://iello.fr/wp-content/uploads/2024/05/Diamant_Rulebook_FR_V1_Light.pdf#page=6) enseña una forma clara de comprometerse en secreto y revelar a la vez. [Quiplash de Jackbox Games](https://www.jackboxgames.com/games/quiplash) muestra cuánto puede pesar la elección de las otras personas en una resolución colectiva. Aquí la aportación original es convertir una coincidencia exacta de firmas en un resultado común que compite con una combinación visible. No se reparten recursos de otra persona ni se elimina a nadie.

### Qué decisión merece la pena

Los valores siguientes son **variaciones netas**. Ya incluyen las dos fichas de la ronda. Los cinco símbolos son equiprobables y los rodillos libres son independientes.

| Selección | Consecuencia |
| --- | --- |
| Ningún fijo o solo uno | 1/25 de trío, 12/25 de pareja, 12/25 de tres distintos. Media de −0,64. |
| Dos iguales | 1/5 de trío y 4/5 de pareja. Media de +1,6 y mínimo 0. |
| Dos distintos | 2/5 de pareja y 3/5 de pérdida. El trío ya es imposible. |
| Tres fijos | Se conserva el resultado visible, incluido un trío de +8. |
| Pacto | Cada firmante recibe −2, +4 o +1 según falten, coincidan o sobren firmas. |

En una mesa de cuatro, si Ana y Leo pactan, cada uno suma cuatro. Si se une Rosa, los tres suman uno. Una persona que necesita ocho para alcanzar al líder puede preferir conservar la pareja. Con tres símbolos distintos puede interesar coordinarse. Con trío el máximo ya está disponible y no hace falta pulsar el pacto. La ayuda del mando cambia con la selección para señalar estos casos antes de confirmar.

A dos se necesitan ambas firmas. Si ambos pactan conservan la diferencia de puntos. El líder puede quererlo y quien va detrás puede preferir romper el acuerdo. En la primera ronda, cuando ambos están igualados, existe menos tensión. A doce, perseguir seis firmas es difícil. Mostrar el recuento en directo convertiría el último toque en una ventaja y haría reconocibles decisiones privadas. Por eso se ve quién está listo y, desde la segunda ronda, la opción y variación anteriores.

### Mando, escena y resolución

1. La palanca abre un giro común. El primer resultado permanece oculto durante 1,6 segundos.
2. Durante diez segundos, los tres botones corresponden físicamente a las tres ventanas. Un toque fija o libera. El dorado, la palabra «FIJO» y el estado accesible del botón confirman la elección.
3. «Pacto de N» cambia de modalidad. «Salir del pacto» recupera lo fijado. Tocar directamente un símbolo desde el pacto comienza una selección nueva con ese símbolo. El botón contiguo confirma la opción visible. Al agotarse el tiempo se aplica la selección provisional.
4. El segundo giro dura 2,2 segundos. Los símbolos fijos permanecen quietos. Quien pactó ve tres estrellas. La tele espera hasta el resultado para conocer el número de firmantes. Durante cinco segundos cada fila enseña el resultado, la variación y el saldo. El escenario común destaca al primer líder en orden de asiento en caso de empate.

La marquesina usa ciruela, oro y luces secuenciales. Las ventanas se mueven a distintas velocidades, la palanca vuelve por sí sola y los símbolos se asientan con un rebote breve. Las tiras reutilizan los cinco dibujos SVG. El audio compartido conserva sus dos secuencias mecánicas. Los finales visuales usan el mismo reloj de fase, sin adelantar los símbolos ocultos para anticipar la frenada.

### Ajuste y siguiente ensayo

La primera política de bots pactaba con una pareja con probabilidad base 0,15 en cualquier mesa. En doce asientos solo hubo 31 acuerdos exactos en 400 rondas y 234 quedaron cortos con alguna firma. Ahora la base aumenta 0,04 por asiento desde el quinto hasta un máximo de 0,36. Sin pareja es 0,52. Se añade 0,10 si la ronda anterior alcanzó el objetivo exacto. Los tríos se guardan. Los bots solo usan el giro común, el tamaño de mesa y la resolución anterior. Al cambiar las decisiones cambia también el consumo de números aleatorios. La comparación es descriptiva, sin emparejamiento giro por giro.

| Asientos | Sin firmas | Faltaron | Exactas | Sobraron | Mediana de partida |
| --- | ---: | ---: | ---: | ---: | ---: |
| 2 | 194 | 142 | 64 | 0 | 51,2 s |
| 4 | 118 | 99 | 103 | 80 | 57,6 s |
| 8 | 19 | 192 | 86 | 103 | 57,6 s |
| 12 | 12 | 188 | 75 | 125 | 57,6 s |

A doce siguen faltando firmas en el 47 % de las rondas. Probaría dos sesiones con los mismos grupos, alternando el orden entre el juego anterior y este. Conservaría idénticos los giros iniciales. Registraría cuántos pueden anticipar el resultado con una firma de más, cuántos cambian de modalidad tras hablar y si piden revancha. Si se confunde el +1 de exceso, ensayaría primero una imagen con N casillas vacías y tres ejemplos de resultado. Si se entiende pero apenas se usa a doce, compararía un intervalo de cinco a seis firmas frente a las seis exactas.

## 48 · Veintiuno

### Diagnóstico y referencias

El [plan de juego y mandos](../plan.md) pide mantener posiciones y proteger la información privada. En la versión inicial la marca de listo se perdía durante la actuación de la banca. El marcador final mostraba total, exceso y multiplicador, pero no distinguía una decisión deliberada de un cierre por tiempo. Un 21 inicial aparecía listo desde el reparto, lo que permitía deducirlo. Además, una orden repetida de pedir seguía siendo válida mientras no cambiara la fase.

La [guía de Bicycle sobre blackjack](https://bicyclecards.com/how-to-play/blackjack/) sirve para contrastar el valor flexible del as, el turno de banca y la carta única al doblar. [51 Worldwide Games de Nintendo](https://www.nintendo.com/es-es/Juegos/Juegos-de-Nintendo-Switch/51-Worldwide-Games-1748086.html) incluye blackjack en una colección de sobremesa. Es una referencia para considerar cuánto vocabulario y espacio propio necesita un juego dentro de un catálogo amplio. Aquí se conservan el reparto con reposición, cuatro manos simultáneas, premios simétricos y un marcador por puntos. El 21 inicial no tiene prima adicional. No se separan parejas.

### Qué se decide y qué sabe cada pantalla

- **Pedir** roba una carta. Cada rango aparece con probabilidad 1/13. Un 21 o un exceso cierran la mano. Tras recibir una carta cambia el identificador de la acción. Un segundo paquete con la orden anterior queda descartado.
- **Plantarse** conserva el total. La banca roba hasta alcanzar al menos 17, también con un as que vale once. Si el reloj vence, se anota «Tiempo» y se conserva la mano. Un 21 inicial solo ofrece cerrar, y sigue siendo 21 al vencer el plazo.
- **Doblar** pasa de dos a cuatro fichas, roba exactamente una carta y cierra. Solo aparece al inicio y se comprueba que haya saldo suficiente.
- **Retirarse** pierde una ficha con independencia del resultado posterior de la banca. Solo se puede hacer una vez entre las cuatro manos, con las dos cartas de inicio y antes del 21. Cuando se ha gastado permanece desactivado en la misma posición.

El mando enfrenta en letra grande la mano y la carta visible de banca. El indicador calcula cuántos de los trece rangos harían rebasar 21 al pedir una carta. Con diez y seis hay ocho rangos peligrosos, del seis al rey. Con as y cinco también se muestra 16, pero ningún rango provoca exceso porque el as puede bajar a uno. La cifra **solo mide el exceso inmediato**. No estima el resultado contra la banca.

El saldo relativo importa. Si el líder tiene dos fichas de ventaja, una retirada puede limitar una mala mano y dejar disponible una remontada ajena. Si quien va detrás necesita recuperar cuatro, cerrar por −1 en la última mano puede descartar su única opción de remontar. El historial deja ver quién dobló o se retiró la mano anterior. Conviene recordar que la banca resuelve cada mano individualmente. Leer a los demás ayuda a escoger el riesgo asumible según la clasificación, sin alterar la distribución de la siguiente carta.

Durante la decisión, las filas rivales solo llevan el booleano de cierre. La tele enseña el recuento, los nombres y los saldos. Un 21 inicial se confirma como las demás manos para evitar la pista automática. La banca descubre cartas de manera progresiva durante 3,2 segundos. Al resolver aparece la última decisión, el total, el exceso si procede, el multiplicador y el cambio neto. «Pidió» identifica una última carta que cerró por 21 o exceso. Si se pidió y después se eligió plantarse, se muestra «Plantó». La mesa recuerda una mano, sin acumular un registro indefinido.

### Presentación y pruebas de equilibrio

El tapete verde petróleo, las costuras, la tipografía inclinada y las cartas marfil separan esta mesa de las luces de Slots. Las cartas se abren en abanico y la nueva entra con giro breve. La banca mantiene el sonido de reparto ya integrado en la sala. El resultado se lee incluso con el audio apagado. El orden de asientos permanece fijo y la corona señala todos los empates en cabeza cuando hay alguna puntuación inferior.

| Asientos | Manos individuales | Plantó | Pidió al cierre | Natural | Dobló | Se retiró | Mediana de partida |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 2 | 800 | 532 | 135 | 34 | 71 | 28 | 42,2 s |
| 4 | 1.600 | 1.013 | 330 | 62 | 133 | 62 | 45,4 s |
| 8 | 3.200 | 2.118 | 589 | 143 | 270 | 80 | 45,8 s |
| 12 | 4.800 | 3.087 | 1.002 | 241 | 348 | 122 | 46,2 s |

La retirada es deliberadamente poco frecuente en la heurística. El bot la contempla con 16 sin as flexible, ante banca fuerte y a dos fichas o menos del primer puesto. Decide si doblar según su total inicial y la carta de banca. Es una política para ejercer ramas del juego, sin pretensiones de optimalidad. La frecuencia no permite inferir si una persona entiende cuándo usar su retirada.

Haría dos pruebas breves con gente nueva. Primero, mostraría el 16 con y sin as y pediría explicar el contador antes de tocar nada. Si lo interpretan como probabilidad de ganar, probaría «8 rangos te pasan de 21» junto a una banda con los trece rangos. Después pediría identificar durante la banca quién sigue jugando y, una vez resuelta la mano, quién dobló. Mediría errores y tiempo hasta localizar el asiento. Si en mesas grandes cuesta recordar quién ya gastó su retirada, ensayaría un distintivo persistente tras la primera revelación pública.

## Verificación y límites comunes

Se ejecutaron `node --check casino.js`, `node tests/casino.cjs` y `PORT=3310 node tests/estudio-casino.cjs --chrome` con un servidor propio iniciado mediante `PORT=3310 node server.cjs`. Se cerró al terminar. El [nuevo ensayo](../../tests/estudio-casino.cjs) funciona sin navegador si se omite `--chrome`.

- La batería existente pasó 22 partidas con bots y dos sin acciones, con comprobaciones de privacidad, puntuación, duración y controles. Se mantiene la delegación a los motores 46, 50, 51 y 52.
- La nueva batería cubre las 88 combinaciones posibles de número de firmantes y tamaño de mesa, cambio de opción, cierre por tiempo, órdenes caducadas, retirada agotada, 21 inicial, doble toque y ocultación de cartas. Simula 100 partidas por título y tamaño para 2, 4, 8 y 12 asientos, 800 en total. Semilla inicial 470048, reloj a 20 pasos por segundo y bots cada ocho pasos.
- Chrome mediante Playwright abrió una sala real por juego con tele de 1280 × 720 y mandos táctiles emulados de 320 × 568 y 390 × 844. Se siguió una ronda hasta la siguiente en cada sala. Se comprobó el desplazamiento del rodillo, la geometría del símbolo reutilizado, dos firmas con +4, la animación de reparto y la llegada del historial. Sin errores de página en esas salas.
- Con estados de doce asientos y movimiento reducido se revisaron las dos vistas de decisión en 320 × 568, 390 × 844 y 740 × 360. Todos los botones de decisión quedaban dentro de pantalla, con ambos ejes de al menos 44 píxeles CSS, sin desbordamiento horizontal ni animaciones activas en el tablero. La clasificación larga requiere desplazamiento en móvil.
- En una medición puntual adicional de Chrome se mantuvo el estado público del asiento cero con doce jugadores, cambiando solo el reloj. Se llamó a la vista y a morphdom con comparación de nodos 220 veces por fase. Descartadas las primeras veinte, la mediana fue de 0,2 ms en giro, selección, mano y banca. El percentil 95 fue de 0,4 ms en las tres primeras y 0,3 ms en banca. El SVG conservó identidad y el observador registró cero mutaciones en él. El coste incluye crear y comparar marcado, excluye pintura, composición, red y decisiones nuevas. Es una medición local, sin línea base de rendimiento anterior.
- El movimiento se resuelve en CSS y el progreso usa escala horizontal. No se añade ningún bucle de renderizado, temporizador de juego, dependencia, petición de red ni archivo de medios. El modo de movimiento reducido desactiva desplazamientos y transiciones.

Las medianas del [diagnóstico previo](../plan.html) eran 58 y 45 segundos con cuatro participantes. Las nuevas están cerca con bots. Falta medir comprensión, comodidad con pulgar, latencia real, fluidez térmica y ganas de repetir con personas. Las pruebas no justifican cambiar el tiempo anunciado en catálogo ni afirmar que la diversión aumentó.
