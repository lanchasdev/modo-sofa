# Podio · Qué decidió la partida y qué hice yo

## Diagnóstico y alcance

El [plan de juego](../plan.md) pide medir también la espera entre juegos y poder leer el resultado desde el sofá. El podio está en ese intervalo en las 57 fichas del [plan interactivo](../plan.html). En un móvil pequeño, la primera necesidad es reconocer el resultado propio aunque se ocupe el último asiento. En la tele, la primera pregunta es colectiva. ¿Quién ganó y qué margen hubo? Una partida individual invita a la revancha. En una fiesta interesa además entender si el último juego cambió la general.

Antes había una buena base de avatares, copa ilustrada, confeti, objetivos cooperativos y medallas que asigna el servidor. Había que buscar el nombre propio entre las filas. El subrayado podía quedar debajo del primer pliegue. Una tarjeta repetía colecciones por integrante y otra explicaba una carrera a través de un número interno del motor. El final de copa mostraba totales y premios pero dejaba a la mesa la resta para reconstruir el desenlace.

Ahora el móvil competitivo tiene una entrada propia justo después del titular, con puesto, cifra, equipo si corresponde, puntos para la copa si existen y un detalle verificable cuando lo hay. La lista conserva el orden para que todos puedan hablar de la misma fila. El distintivo «Tú» también aparece junto al nombre. El cooperativo conserva una única meta y distingue aportaciones solo cuando hay evidencia pública. No hay medallas por participar disfrazadas de récords.

### Qué cuenta el cierre de sesión

- La gala usa únicamente la proyección de torneo. Para cada asiento, el total anterior es el total final menos la ganancia de la última ronda. El puesto es uno más el número de resultados estrictamente superiores. Con 10, 10 y 9 los puestos son 1, 1 y 3. No se recalculan los puntos repartidos por el servidor.
- La victoria única incluye el margen contra el segundo y la suma que lo explica. Si el campeón estaba detrás al entrar en la última ronda se indica cambio de líder. Si ya compartía la cabeza se evita atribuirle una remontada. En empate parcial se enumeran los líderes. En empate total se indica cuántas personas comparten la puntuación y se evita repetir todos los nombres. En ambos casos se retira el dorado exclusivo de la primera fila.
- Cada móvil puede comprobar su subida o bajada **en la última ronda**, su total y las victorias que cuenta el servidor, incluidas las compartidas según sus reglas. Los premios de remontada, racha, ascenso, victorias, segundos puestos y empate colectivo conservan el orden y alcance de torneo.cjs. Un premio a varios se explica por persona. Una posición final baja puede coexistir con la mejor racha.
- Funciona para las fiestas con final y los packs temáticos que entregan medallas. No se construye una gala durante el voto ni se fuerza un final al modo continuo. Las dos funciones públicas siguen siendo `podio.render(state, gameName)` y `podio.premios(state)`. No hay cambios en reglas, número de jugadores, servidor, duración, catálogo ni persistencia.

### Arte, movimiento y controles

El remate de fiesta es una estrella facetada con dos ramas y tres bandas de color para los diplomas. La estrella entra con una inclinación breve, el acta se asienta en 420 ms y las bandas aparecen escalonadas. La posición propia entra sin esperar a las demás. El césped, el damero del circuito y el reflejo verde y oro de las islas recuperan señales del juego al terminar. La animación emplea transformaciones y opacidad, sin bucles, lecturas de geometría en producción ni una segunda capa de sonido sobre los tonos de la sala. Con movimiento reducido se ve el resultado directamente. El formateador numérico se comparte entre vistas y no hay temporizadores en el podio.

Se conserva el flujo de sala. El administrador puede tocar Revancha o Elegir otro juego, adelantar cuando esté disponible y, al final, iniciar Otra fiesta o volver a la sala. El móvil vota donde ya lo permitía la sesión. La ficha y las insignias son lectura, no botones. Los mandos con teclado mantienen los botones nativos. No hay que tocar para revelar el resultado ni esperar al confeti. En listas grandes se desplaza en vertical. No se fija una barra sobre las últimas filas. El control de revancha puede quedar bajo el primer pliegue. Es una limitación concreta para la prueba con grupos.

### Referencias aplicadas

La [guía 103 de Xbox sobre canales de información](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/103) orienta el uso de texto junto al color. Se puede identificar el asiento, el empate o el puesto sin distinguir los tonos de una cinta. La [explicación de reflujo de W3C](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) da una referencia de 320 píxeles CSS para comprobar la lectura vertical. Aquí se usa como prueba de estrés del resultado, sin certificar cumplimiento integral. La [guía de animaciones de rendimiento de web.dev](https://web.dev/articles/animations-guide) fundamenta la elección de transformar y desvanecer elementos ya dimensionados. Ninguna referencia suministra ilustraciones ni determina reglas del juego.

## Revisión título por título

Las filas distinguen un cambio específico de la aplicación de la mejora común. La última columna propone una prueba con personas. No son resultados de investigación de usuarios.

| Juego | Antes y riesgo | Resolución en el cierre | Siguiente prueba |
|---|---|---|---|
| 0 · Isla a martillazos | Un punto podía esconder el desempate. | Lotes y monedas por isla. Se indica el desempate si el motor lo anuncia. | Preguntar qué decidió el punto extra. |
| 1 · Chiringuito a la deriva | Racha global sin autor de la entrega. | Mantiene récord exprés y señala quién sirvió el último pedido registrado. | Comprobar que se entiende la diferencia entre servir y preparar. |
| 2 · El último tren | La referencia máxima podía interpretarse como mínimo. | Se conserva el máximo opcional, con nombres y «Tú» sin ordenar a los compañeros. | Preguntar si entendieron una llegada parcial. |
| 3 · Gol de barrio | Un máximo compartido parecía exclusivo. | Marcador enfrentado, empate explícito en las marcas, tiros como último criterio y ficha para el portero. | Ver si alguien del bando perdedor reconoce su aportación. |
| 4 · Ni de coña | El total ocultaba el último pronóstico. | Se muestran las predicciones exactas agregadas si constan y el incremento propio en el móvil. | Intentar deducir una respuesta privada y revisar la protección con pocos jugadores. |
| 5 · Penalti de farol | Quedaba el total de equipo. | Último gol o parada con el tiro revelado. Un turno sin tiro no concede parada. | Forzar tiempo agotado y comprobar la lectura del portero. |
| 6 · Festival a oscuras | El factor del tiempo desaparecía. | Cada colección indica cuántos lotes doblaron valor con el parte final. | Pedir explicar una victoria con menos lotes. |
| 7 · El cambio de turno | El total perdía el último acierto. | Cuenta agregada si está disponible y puntos propios del último turno resuelto. | Contrastar ronda perfecta y ronda sin aciertos. |
| 8 · El último ferry | Solo se veía el pasaje acumulado. | Se distingue la secuencia final de travesías correctas de la cifra de pasajeros. | Confirmar que nadie interpreta la racha como pasajeros adicionales. |
| 9 · El último chiringuito | Caja y propiedades se confundían. | Se separan ventas cerradas y número de lotes. | Probar una propiedad sin vender. |
| 10 · Marea baja | Meta dependiente del tamaño de mesa. | Se mantiene la referencia de dos raciones por persona con identificación propia. | Ensayar una mesa que supera el objetivo. |
| 11 · Misión verbena | El total de escenas no contaba el final. | Cierre con escenas perfectas consecutivas si la cadena supera una. | Fallar la última y comprobar que desaparece la racha. |
| 12 · Museo de los horrores | No se veía cuánto quedó de la compra. | Lotes y saldo separados del valor puntuado. | Preguntar si se confunden monedas y puntos. |
| 13 · ¿Antes o después? | Puntuación acumulada sin el último turno. | Aciertos públicos y variación propia cuando existen. | Probar último turno con bonificación. |
| 14 · Obras a medianoche | La meta compartida ya comunicaba las paradas. | Conserva las cinco paradas y señala el asiento sin crear una clasificación. | Ver si se identifica al grupo con la pantalla en horizontal. |
| 15 · Viaje de fin de curso | No se distinguía el valor de cada deseo. | Tras el final se muestra +4 si la bolsa incluye la familia deseada. | Revisar en tele y móvil que nunca aparezca antes de la revelación. |
| 16 · El crítico infiltrado | El total invitaba a reconstruir votos. | Se añade la ganancia propia resuelta sin recorrer elecciones ajenas. | Contrastar final detectado y final encubierto. |
| 17 · Tándem de feria | Una fila por pareja sin racha. | Aciertos seguidos al cierre junto a la pareja. | Probar intercambio de piloto y copiloto a mitad. |
| 18 · El piso de los colegas | La cifra decimal era difícil de interpretar. | Votos y lotes visibles junto al valor, margen redondeado a centésimas. | Preguntar quién gana a igualdad de votos. |
| 19 · La caja del museo | El número de vitrinas se entendía en común. | Conserva la meta del motor y reconoce el asiento sin mostrar combinaciones. | Revisar una vitrina sin abrir al final. |
| 20 · Aduana lunar | Resultado de equipo sin foco de asiento. | Objetivo conjunto con «Tú», sin trasladar códigos al podio. | Comparar lectura de quien dicta y quien ejecuta. |
| 21 · Vestuario imposible | Número de compras sin variedad. | Lotes y cantidad de familias diferentes. | Comparar dos bolsas de igual tamaño. |
| 22 · Un píxel de más | La apuesta de puntos se diluía en el total. | Aciertos agregados si existen y ganancia propia tras resolver. | Contrastar ganancias distintas por acierto. |
| 23 · La grúa de peluches | Se veían puntos y rescates. | También se cuentan parejas por familia, sin confundirlas con rescates. | Probar dos medias parejas de familias distintas. |
| 24 · El parte del tiempo | Referencia opcional. | Se mantiene el número real de pronósticos y el grupo sin exponer decisiones. | Preguntar si entendieron la marca parcial. |
| 25 · Vóley de azotea | El margen no mostraba ambos tantos. | Marcador enfrentado, diferencia y bando propio. | Probar 7 a 6 y empate por tiempo. |
| 26 · Doblaje de saldo | El acumulado ocultaba el cierre. | Solo la ficha personal añade los puntos propios de la última ronda si se recibieron. | Revisar voto secreto y empate a cero. |
| 27 · El flan gigante | Buen indicador de caídas compartidas. | Conserva distancia y caídas sin buscar culpables, con asiento legible. | Probar caída en el último tramo. |
| 28 · El dial del grupo | El valor acumulado perdía el último ajuste. | Ficha con ganancia propia resuelta si está presente. | Comprobar si se comprende el margen por un punto. |
| 29 · Patines y pintura | Había que buscar el bando en la lista. | Posición, equipo y total arriba de la clasificación del móvil. | Pedir identificar al rival sin usar el color. |
| 30 · La mudanza imposible | La referencia de cargas era opcional. | Se mantiene la lectura de progreso, con localización propia sin repartir puntos individuales. | Comprobar si se entiende cuántas cargas faltaron para el pleno. |
| 31 · Gran Premio del Paseo | El motor usa una escala de clasificación superior a 3000 al cruzar la meta. El podio parecía decidirse por un punto. | Se descuentan los ocho segundos de ensayo, como en la pista. Se muestran milésimas y margen solo entre dos llegadas distintas. Sin cruce se informa «Sin meta». | Confrontar final igualado, llegada única y empate a la milésima. |
| 32 · Copiloto de feria | La clasificación agrupaba parejas sin explicar el cierre. | Se acredita a la pareja el último acierto revelado y se distingue el imán perfecto de tres puntos. | Hacer que el copiloto active el imán pero falle la calle. No debe recibir el mérito. |
| 33 · Rally de sobremesa | Ganador por acumulación sin la última marcha. | Se indica la coincidencia final y, si procede, el doble por la ventana dorada. | Probar marcha correcta fuera de ventana. |
| 34 · Carritos cuesta abajo | El total podía ocultar la utilidad del escudo. | Se distingue el escudo consumido del incremento público por el último cruce. No se suma otra vez el botín. | Cruzar con cupón y comprobar el importe mostrado. |
| 35 · Relevo en chanclas | Solo se veía la distancia de equipo en el marcador. | Cadena de recepciones al cierre atribuida a todo el bando. | Perder el último pase y verificar el reinicio. |
| 36 · La última boya | El máximo de la racha actual podía parecer único. | Empates explícitos en el mérito y localización propia en el móvil. | Comparar dos rachas iguales y otra más larga. |
| 37 · Camareros de vértigo | Tres vasos como meta común. | Se identifica el asiento sin inventar quién sostuvo mejor la bandeja. | Girar el móvil al servir el tercer vaso. |
| 38 · De incógnito en la plaza | El total no recordaba si se descubrió al guía. | Solo tras revelar se indica captura o evasión y, en este último caso, el +2 del guía. | Confirmar que no se publican votos ni recorridos privados. |
| 39 · ¿Quién lleva el coro? | La clasificación perdía el desenlace del último coro. | Se recuerda si se identificó la voz distinta o si escapó con +2. | Usar una votación dividida y comprobar el resultado del motor. |
| 40 · La foto de boda | Los puntos finales no distinguían la última foto. | Una marca de +1 para quienes aparecen según el estado revelado. | Forzar dos poses que se tapan. |
| 41 · El director despistado | La cifra final ocultaba la anticipación. | Se distingue acierto temprano, normal y batuta ganadora del último compás. | Comparar anticipo incorrecto con acierto tardío. |
| 42 · Paquete urgente | Solo se veían las entregas. | Emisor y receptor de la última entrega válida junto a la cadena del cierre. | Probar devolución después de una entrega correcta. |
| 43 · Reto o brindis | La distinción final podía quedar al pie. | El móvil adelanta el mérito de la última ronda si suma, sin reproducir el reto. | Pasar voluntariamente y verificar que no aparece una etiqueta negativa. |
| 44 · Chistes a quemarropa | Ganancia individual entre muchas filas. | Último incremento y resultado propio visibles antes de la lista, sin reproducir el chiste. | Probar dos cierres máximos simultáneos. |
| 45 · Yo nunca exprés | Riesgo de vincular el resultado con una confesión. | Solo se reutilizan puntos publicados, sin mostrar respuestas. | Revisar en una mesa pequeña qué se puede inferir del propio juego. |
| 46 · Ruleta de medianoche | La historia llegaba en orden inverso y el aro destacaba el giro más antiguo. | Se presenta cronológicamente y se explica el extremo reciente. El móvil indica la eliminación. Una cima requiere superar el saldo inicial. | Forzar dos salidas en un giro y otra anterior. |
| 47 · Slots de la suerte | El último giro quedaba junto al avatar. | El cambio firmado y un posible trío final pasan también al resumen personal. | Distinguir saldo acumulado y giro negativo. |
| 48 · Veintiuno | Costaba localizar el resultado de la mano al fondo. | Fichas y variación de la última mano en el móvil. | Comprobar una mano con variación cero. |
| 49 · ¡Al huevo! | El total no decía en qué dirección corregir el gesto. | Se muestra el desfase del último toque en milisegundos, antes, después o exacto. Sin toque no se inventa una marca. | Pedir un ajuste verbal antes de repetir. |
| 50 · Derbi de sofá | Solo medalla y saldo. | Además se indica el cambio de la última carrera si hubo apuesta confirmada. | Pasar en la última y comprobar que no se atribuye una apuesta. |
| 51 · Bingo a gritos | El saldo tapaba el progreso del cartón. | Se diferencian las marcas y el bingo confirmado por el motor. | Comparar doce marcas con y sin reclamación. |
| 52 · Dados de farol | El premio no distinguía el cierre de la mesa. | Se añade el cambio firmado solo en la fase de revelación. | Revisar que no se copian dados ni declaraciones. |
| 53 · Pose de leyenda | El último acierto quedaba lejos del titular. | Se adelanta la secuencia perfecta si el motor acredita longitud más dos. | Comparar un fallo frente a un pleno. |
| 54 · Galope estelar | Una victoria por un metro decía un punto. | Distancia y ventaja en metros junto al detalle de impulso o atajo. | Contrastar dos rutas y empate de distancia. |
| 55 · Duelo de auras | La racha del duelo podía confundirse con la copa. | El farol se mantiene en el cierre de partida y las victorias del torneo en la gala separada. | Comparar victoria del último duelo con derrota global. |
| 56 · La isla de oro | Se clonaba la bolsa de cada isla en todos sus miembros. | Una ficha por isla con lotes, tríos, bonificación de seis por trío y saldo. Se respeta la pertenencia pública del equipo. | Probar cuatro islas con tres integrantes y pedir que expliquen el valor del trío. |

## Validación reproducible

Con el servidor del proyecto en el puerto de pruebas, ejecutar desde la raíz en terminales separadas.

```sh
PORT=3314 node server.cjs
```

```sh
node tests/premios.cjs
PORT=3314 node tests/estudio-podio.cjs
```

La prueba nueva usa una semilla fija y una partida de bots por título al máximo de plazas admitidas en su ficha. Verifica salida determinista, conservación del mensaje, visibilidad del asiento y ausencia de valores indefinidos. Son 497 asientos y 57 vistas comunes. Los casos dirigidos añaden empates, ascensos y descensos, remontada final, milésimas, máximos compartidos, orden de la ruleta, grupos no alternos y protección de incrementos personales. La prueba preexistente cubre también privacidad del estado interno, medallas, repetición de liquidación y escape de nombres.

En Chrome se inyectan proyecciones públicas por el receptor de sala para recorrer los 57 títulos en 320 × 568, 390 × 844, 740 × 360 y 1366 × 768. Además se monta una gala de doce personas empatadas con nombres largos. Se mide el ancho del documento y de los bloques del podio. Se comprueba ausencia de animaciones en modo reducido, avance temporal en modo normal, conservación del primer nodo de clasificación al repetir un estado, animación de estrella y diplomas y pulsación del control principal de al menos 44 px de alto. El socket simulado no ejecuta la revancha en servidor.

### Resultados observados y límites

- Node 22.23.2, Playwright 1.66.0 y Chrome 158.0.8127.108 en la máquina del proyecto. Pasaron `tests/premios.cjs` y `tests/estudio-podio.cjs`. En el último barrido hubo 228 cierres de partida más cuatro galas de estrés sin desbordamiento horizontal en las comprobaciones programadas. Cada tamaño pasó la prueba de movimiento, la reutilización de filas y el toque de la acción principal.
- En la inspección visual a 360 × 740 el mérito del móvil se leía antes del primer equipo. En la de 1150 × 690 se distinguían el margen, la suma del líder y el movimiento del asiento. A 1366 × 768 y doce nombres largos, la primera versión dejaba fuera de pantalla la acción de repetir fiesta. Se compactó el espacio vertical de las clasificaciones de nueve o más personas en tele baja. Se añadió una aserción que comprueba que el botón entero cabe con doce asientos en esa resolución. No se guardaron capturas.
- Un ensayo de generación de cadenas en Node recorre 57 cierres, dos perspectivas y veinte repeticiones medidas tras cinco de calentamiento. En 2280 muestras, el percentil 95 fue de 0,043 ms en la ejecución de cierre. No incluye los SVG de avatares, el DOM, el cálculo de estilos, pintura, red ni tiempo de interacción. No permite afirmar una tasa de fotogramas ni una mejora porcentual frente al código inicial.
- La primera sesión de extremo a extremo usó el flujo de `tests/premios-browser.cjs` sin guardar imágenes. En Prefiesta agotó la espera de 240 s por resultado. Es una espera más corta que el máximo de algunos juegos del pack. Por ejemplo, diez rondas de 25 s admiten 250 s antes de considerar retrasos del reloj. No se aisló qué ronda causó el vencimiento. No se debe interpretar como prueba satisfactoria de ese pack. Para repetir, registrar identificador de ronda y duración, usar un límite que tenga en cuenta el del motor y guardar el último estado público si vence. No se modificó esa prueba compartida.

- En una segunda prueba de extremo a extremo con WebSocket real, el pack Anime completó las tres partidas en Chrome con TV de 1366 × 768, móvil emulado de 320 × 680 y relleno automático de bots. Se usó el flujo de `tests/premios-browser.cjs` en memoria con `/sala?id=53&party=65`, sin guardar capturas. Se adelantaron las dos transiciones desde la tele. Galope estelar terminó con 203 m y 165 m de ventaja, Pose de leyenda con 24 puntos y Duelo de auras con 26. La gala mostró la suma 10 + 5 = 15, seis puntos de margen, tres victorias seguidas y una distinción para el segundo resultado de las tres rondas. Se encontraron premiados en las dos pantallas, sin errores de página ni desbordamiento del documento. Los valores corresponden a esa ejecución, con partidas aleatorias. El ajuste posterior de densidad de doce plazas y el texto de empate total se verificaron con la prueba de estados inyectados.

- En la revisión integrada se amplió la espera de la prueba de 240 a 360 segundos. Con un servidor independiente acelerado, las cuatro sesiones temáticas de tres juegos llegaron al cierre. La prueba específica de premios de Prefiesta también terminó y verificó la gala, los galardonados y el ancho en tele y móvil. La comprobación de tiempos percibidos queda para la mesa real.

### Decisión recomendada para la siguiente sesión de estudio

Probar la lectura antes de ampliar el número de premios. Alternar el cierre anterior y el actual en dos grupos de cuatro y dos de ocho. Rotar a quien administra, al asiento que queda último y a quien comparte la primera posición. Usar al menos un iPhone con Safari y un Android pequeño con Chrome, con movimiento normal y reducido. Medir por separado tres tiempos desde el primer cuadro estable hasta que cada persona identifica su puesto, explica el margen y localiza cómo repetir. Anotar desplazamientos, errores y si una cifra de equipo se atribuye a un compañero.

Como criterio experimental, conservar el resumen si ocho de cada diez personas aciertan su puesto y el motivo del resultado en cinco segundos y no suben los toques equivocados. Si los grupos grandes tardan en localizar la revancha, comparar una acción abreviada junto al título con el flujo actual. Si la charla se centra en distinguir puntos de copa y marcas de partida, probar el nombre de la unidad junto a cada cifra antes de crear más insignias. Verificar de forma independiente la reconexión, el zoom de texto y los lectores de pantalla. Estos escenarios no se han probado en dispositivos físicos.
