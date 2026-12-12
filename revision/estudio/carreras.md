# Carreras y fiesta · pruebas de pista y de sofá

## Qué cambia para quien organiza la partida

El ensayo del Gran Premio tiene una meta que se puede explicar en una frase. Entra en amarillo a la velocidad indicada y comprueba qué corregir antes de salir. La feria reserva el final de la primera vuelta para decir a cada pareja quién toma el volante. En la segunda mitad de la colección, el grupo tiene motivos para hablar antes de tocar el móvil. Puede discutir quién conocía un cierre, contar la entrada de un estribillo o decidir si cree a la batuta.

Revisé el [plan general](../plan.md), las trece filas del [diagnóstico de mandos](../plan.html), las fichas y la simulación. La referencia de partida es el código que ya estaba en la carpeta. Por ejemplo, el Gran Premio ya tenía ensayo, clima, adelantamientos, ayuda a rezagados, turbo, tres trazados y foto de llegada. Su primera propuesta de diseño describe un estado anterior. Distingo aquí lo que funcionaba, los cambios y las hipótesis pendientes.

### Aviso para las fichas del catálogo

Se mantienen todos los tamaños de grupo. No he editado los datos del catálogo, el servidor ni la sala.

| Juego | Texto recomendado o corrección que conviene trasladar |
| --- | --- |
| 31 | Cinco pistas y tres vueltas. Suelta en amarillo según la curva y el clima. Mantén el gas a rebufo para salir con impulso. Una carga por vuelta para nitro o agarre, con ayuda extra si te descuelgas. |
| 32 | Doce puestos en 84 s. Tras el sexto, mirad el nuevo papel en el móvil. El imán duplica el acierto y en dorado lo triplica. |
| 33 | La tostadora avanza una marcha. Tras rápida vuelve a lenta. En tramos dorados cuenta el último toque. |
| 34 | Mantén el freno hasta cruzar en amarillo. La leche aumenta el tiempo necesario. Verde alternativo por un punto y menos peso. |
| 35 | Elegid ruta, soltad en oro y atrapad tras el pase. Quien quede libre puede animar. Gana quien llegue a 80 o lleve más distancia al cerrar el décimo tramo. Se mantienen las marcas del último relevo hasta su desenlace. |
| 36 | Un salto por tramo. Una ola sin salto resta una estrella si la tienes. Cada tercer acierto seguido suma una extra. El motor conserva la posición lateral tras el fallo. |
| 37 | Para servir cada pedido, mantened la aceituna centrada y la bandeja estable durante medio segundo. |
| 38 | Tras seis paseos, repasad los tres últimos cierres y recorridos anónimos antes de acusar. |
| 39 | Cantad juntos y repetid al uno. Votad a quien llevaba otra letra. |
| 40 | Dentro de cada pareja, elegid dos alturas visibles distintas. Desde la tercera foto cambia el encuadre. |
| 41 | La pantalla anuncia Real o Finta. El director elige en secreto y puede rectificar una vez. Predice antes del foco por dos puntos o responde después por uno. Se juegan los cinco compases. |
| 42 | La persona que recibe puede aceptar o devolver. Si nadie encaja, quien envía puede pedir otra pista. |
| 49 | Siete caídas en 38,5 s. La primera es de ensayo y las seis restantes puntúan hasta 500 cada una. Pulsa cuando el huevo toque tu sartén. |

Los cambios que afectan directamente a la estrategia o al cómputo son los de 31, 37, 41 y 49. En 34 se corrige un redondeo en la acumulación de freno. En 35 cambia el momento de salida al podio y el tiempo mínimo que se conceden los bots al recibir. En 32 la parada utiliza los 1,4 segundos del resultado existente. Ninguna pareja pierde tiempo de control en el puesto siguiente.

## Seis carreras

### 31 · Gran Premio del Paseo

**Problema observado.** La silueta de cada curva ya era distinta, pero el umbral dependía solo del tiempo atmosférico. El aviso empezaba siempre 65 unidades antes. Una persona podía aplicar casi la misma pauta en cada vuelta. El rebufo se apagaba precisamente al ponerse en paralelo. A seis coches, anticipar qué rival estaba aportando velocidad exigía mirar una zona muy pequeña de la pista. En el ensayo faltaba una instrucción correctiva concreta.

**Intervención.** Conservé la longitud lógica de cada mitad y la interpolación por distancia. A Costa Coral, Cañón Rojo y Pinar Norte se suman Puerto Índigo, con contenedores, balizas y una salida larga del espigón, y Paso de Nieve, con abetos nevados y una chicana que vuelve hacia el centro. Los sectores nuevos combinan una curva propia con otra conocida. Esto permite aprender una parte del recorrido en otra carrera. Los trazados y la decoración fija se preparan al cargar el módulo.

| Perfil | Corrección al límite del clima | Distancia de aviso |
| --- | ---: | ---: |
| Enlace en S | 0 | 73 |
| Horquilla | −9 | 94 |
| Doble giro | −4 | 82 |
| Curva abierta | +7 | 60 |
| Espigón | +4 | 64 |
| Chicana | −7 | 91 |

Las cifras son unidades del juego. El límite de sol es 88, el de lluvia 72 y el de brisa 94. La franja buena comprende las 24 unidades inmediatamente inferiores al límite y ambos extremos. Las marcas de pista, la ayuda de los bots y los botones leen el mismo perfil. El coche atraviesa la línea de entrada durante los ocho segundos iniciales y recibe una valoración de velocidad. El agarre activo protege esa entrada. El ensayo se reinicia al salir, incluidas las cargas. La valoración de entrada y el turbo al completar una curva limpia son dos resultados diferentes.

**Cómo adelantar.** Mantén gas entre 2 y 100 unidades detrás de otro coche en recta. La pantalla identifica al más próximo por dorsal. Once pasos de simulación consecutivos en rebufo permiten conservar hasta 0,85 s de empuje aunque se haya superado al rival. La mejora eleva el techo de velocidad de +20 a +33 sobre la base del clima. Se consume una vez por sector, exige gas y deja de ayudar en amarillo. La separación se calcula con las distancias al inicio del paso para que el orden de los asientos no decida quién recibe ayuda. Se puede enlazar la estela de dos rivales. En carrera, la TV sigue al líder y el mando indica la distancia al coche que precede a su dueño.

**Mando y referencia.** Mantén el acelerador o inclina hacia delante. Suelta o nivela en amarillo y corrige con pulsos. El segundo dedo elige nitro en recta o agarre en curva. En «Solo mando» la velocidad queda debajo de la botonera y el límite permanece visible. La [explicación de asistencias de Gran Turismo](https://www.gran-turismo.com/us/gt7/apex/how_to_get_started/using_driver_assistance/01) distingue la señal anticipada de la acción de frenar. La [guía de adelantamientos de Gran Turismo World Series](https://www.gran-turismo.com/gb/gt7/news/00_3148908) explica la utilidad de acercarse al vehículo precedente. Aquí la duración y la bonificación son decisiones arcade originales.

**Evidencia y siguiente prueba.** En 30 carreras, el bot que regula el gas venció al gas fijo en todos los órdenes de clima y las cinco pistas. Un caso aislado comprueba que la estela carga y que al rebasar aparece el adelantamiento. La desviación máxima en 400 muestras fue 0,67 px y 1,34°. Esto comprueba la geometría central. Queda por medir si seis personas leen los dorsales cerca de la chicana. Compararía dos tandas con orden invertido y contaría frenadas tardías en la primera curva, adelantamientos recordados y activaciones accidentales de agarre. Si el primer fallo se concentra en lluvia, ampliaría el aviso antes de cambiar la penalización.

### 32 · Copiloto de feria

**Antes.** En el resultado del sexto puesto, el aviso de cambio convivía con el nombre del papel que acababa de terminar. Con la TV activada, un móvil podía llevar solo la pista escrita. El primer cruce de carriles exigía aprender una rotación mientras el copiloto cantaba el color.

**Ahora.** De 40,6 a 42 s, se detiene la pista. La TV empareja dorsal de piloto, dorsal de imán y puntos del puesto. Cada móvil muestra el nuevo verbo, el nombre del compañero y la tarea. Al cumplir 42 s, se abren los 5,6 s completos de decisión. Antes de cada rotación, los botones muestran figura actual, flecha y figura futura con sus colores respectivos. La posición física de los tres botones se mantiene. Solo la persona del imán conoce el objetivo de una pareja humana hasta que se resuelve. Cuando la acompaña un bot de imán, el piloto recibe su pista por escrito.

**Control y criterio.** El piloto toca arriba, centro o abajo. El copiloto dice círculo, rombo o estrella y pulsa una vez. Fuera del dorado dobla y dentro triplica. [Everybody 1-2-Switch!](https://www.nintendo.com/us/store/products/everybody-1-2-switch-switch/) sirve de referencia para asignar acciones sociales al teléfono en una competición por equipos. El ensayo con ocho plazas comprueba el rechazo del carril desde el antiguo piloto, la privacidad del nuevo piloto y el +3 compartido. Falta medir la transición con conversaciones cruzadas. Registraría la primera orden correcta tras el cambio en diez parejas. Si menos de ocho la realizan sin ayuda, anticiparía la tarea durante el sexto puesto.

### 33 · Rally de sobremesa

**Antes.** El salto con tostadora producía el caso menos intuitivo del ciclo. Una marcha rápida debía volver a lenta. La explicación vivía en el texto inferior mientras la atención se repartía entre la mesa, el voto y la zona dorada.

**Ahora y mando.** Durante la votación, la mesa muestra el ciclo completo. Al elegirse una pieza, la tostadora señala la transición exacta al lado del dibujo. Toca una pieza y después una marcha. Puedes corregirla. En los tramos especiales, la última pulsación debe caer en la banda dorada para doblar. Se mantiene la votación privada y el sorteo entre favoritas. La separación de fases toma como referencia la variedad de intervenciones que documenta [Jackbox para su audiencia](https://www.jackboxgames.com/blog/how-audience-play-along-differs-in-each-jackbox-game).

**Comprobación y riesgo.** El caso controlado fuerza Salto con tostadora y verifica rápida a lenta. Los bots completaron diez tramos a dos y ocho plazas. Mostrar la respuesta puede volver trivial la segunda mitad. Compararía la flecha completa durante los dos primeros tramos con dejarla toda la partida. Mediría errores de ciclo, cambios de última hora y porcentaje de dobles. No se ha añadido una ronda extra de práctica.

### 34 · Carritos cuesta abajo

**Antes.** Había tres decisiones superpuestas desde la salida. El efecto de la leche se apreciaba tarde y seis sumas de un sexto podían quedarse por debajo de uno en coma flotante. En ese caso un carro vacío necesitaba un paso adicional de freno.

**Ahora y mando.** El primer pasillo enseña a apuntar y el segundo explica la caja. La primera barrera exige frenar. Mueve la palanca o inclina el teléfono, suelta el freno para romper una caja y mantenlo hasta cruzar en amarillo. El botón indica el porcentaje acumulado. El texto comunica el peso y los 0,30, 0,45, 0,60 o 0,75 s necesarios. Se corrige el error numérico de acumulación y se conserva la pérdida rápida de carga si se suelta. El verde alternativo permite aligerar. El criterio de anticipar dónde empieza la acción procede de la [guía de frenada de Gran Turismo](https://www.gran-turismo.com/us/gt7/apex/how_to_get_started/using_driver_assistance/01).

**Pruebas y límite.** El caso sin carga llega al 100 % en seis pasos. La suite existente verificó choque, escudo por freno frente al empujón, caja, cupón, cambio de pasillo, palanca y freno simultáneos, cancelación y cambio de ronda. Las partidas de bots llegaron a 60 s. Compararía la cantidad de frenadas al 90–99 % con y sin indicación de segundos. Si un mismo pulgar tapa el porcentaje, mantendría también la marca de suelo y ensayaría un aviso en el borde de la barrera.

### 35 · Relevo en chanclas

**Antes.** Los instantes de salida y recepción ya existían, pero el resultado resumía el tramo en un número. Un pase fallido podía desencadenar una discusión sin evidencia. Dos bots que actuaban en el mismo ciclo llegaban a producir una recepción de cero milisegundos. La última entrega podía desaparecer inmediatamente al alcanzar 80.

**Ahora y mando.** Vota Sol o Sombra, atendiendo a «Busca» o «Evita». A los cuatro segundos empieza el reloj del pase. El corredor suelta, el receptor toca después y el resto puede animar en oro. La TV marca salida y llegada con dorsal y tiempo desde ese origen común. El móvil indica el intervalo y si el envío cayó antes, dentro o después del oro. Un guion indica una acción ausente. Se limpian ambas marcas al comenzar el siguiente tramo. La llegada se conserva hasta 8,95 s del tramo ganador. Los bots dejan al menos dos décimas al recibir.

La [documentación de retos cooperativos de Team17](https://support.team17.com/en/articles/319400-overcooked-2-dlcs) ofrece un ejemplo de reparto de tareas bajo presión. Aquí el corredor decide cuánto tiempo deja al receptor. El oro bonifica la salida. Atrapar solo requiere que ya exista envío y que no se hayan cumplido 3,10 s desde el inicio del pase.

**Verificación y experimento.** Un envío en 4,50 s y una recepción en 5,10 s producen 600 ms. La pareja siguiente empieza sin marcas. Los tiempos son de sala y no aíslan el retardo de la red. Pediría a cada miembro explicar por separado el último fallo y comparar sus respuestas con el registro del motor.

### 36 · La última boya

**Antes.** Las ocho lanchas compartían una espuma similar. Al coincidir cerca de una puerta, era fácil confundir el giro de otra con el propio. La ficha sugería una reaparición, aunque el motor conserva la coordenada lateral.

**Ahora y mando.** Hay cuatro ritmos de trazo combinados con dos tamaños de burbuja, además de color y dorsal. El siguiente tramo tras un fallo muestra durante 1,15 s un aro discontinuo y «TÚ» junto al número local. Se sustituyeron dos partículas de cada estela por un camino SVG. Gira con palanca o inclinación y reserva el salto para el amarillo. La TV conserva la vista colectiva. La redundancia de marca y contorno sigue el criterio de identificación visual destacado por [Xbox en sus ejemplos de accesibilidad](https://news.xbox.com/en-us/2025/05/15/global-accessibility-awareness-day-2025-xbox/).

**Prueba y riesgo.** Forcé una puerta perdida y verifiqué aparición y retirada del aro. A ocho participantes, los dorsales siguen ocupando poco espacio en el móvil. Mediría el tiempo hasta el primer movimiento en la dirección correcta después de fallar. Si empeora al concentrarse cuatro lanchas, reduciría primero la espuma ajena.

## Seis juegos de fiesta

### 37 · Camareros de vértigo

**Antes.** Una bandeja que avanzaba a suficiente velocidad podía completar el pedido con la aceituna a un lado. El equipo mantenía el mismo gesto durante todo el viaje. En un grupo grande costaba decidir cuándo dejar de levantar.

**Ahora y mando.** Los primeros 9,5 puntos de recorrido siguen premiando el equilibrio. El último medio punto se completa en diez pasos seguidos con distancia al centro inferior a 65 y ángulo absoluto inferior a 12 en unidades internas. Si se pierde la estabilidad se reinicia solo ese medio punto. Se mantiene la penalización de caída. La zona de servicio muestra una barra y pide quietud. El mando sugiere soltar. Conserva el botón del lado asignado y el sensor opcional. En la práctica, el grupo necesita una orden breve para dejar de corregir a la vez.

La coordinación en [los desafíos de Team17](https://support.team17.com/en/articles/319400-overcooked-2-dlcs) inspira la separación entre preparar y rematar una tarea. No se añadió un botón de confirmar que obligara a buscar un nuevo mando al final del viaje.

**Prueba y límite.** En el umbral, una aceituna desplazada no sirve. Diez pasos estables dan el pedido. En la ejecución de bots a dos y ocho plazas, los tres pedidos se completaron en 25,4 s. El plan anterior situaba la mediana en 25 s. Son datos de simulaciones distintas. Interesa comprobar si los equipos humanos dejan de sobrecorregir al ver la barra. Contaría reinicios por pedido, responsables de la orden y veces que una sola persona dirige toda la mesa.

### 38 · De incógnito en la plaza

**Antes.** Antes de votar se mostraban retratos, pero los tres últimos recorridos solo se asociaban con los nombres una vez revelada la solución. El grupo debía recordar qué tiendas cerraron durante seis viajes. El riesgo de una ayuda demasiado explícita era identificar al guía cruzando sus metas con su trayectoria.

**Ahora y mando.** La simulación retiene los tres cierres resueltos junto a los tres conjuntos de posiciones que ya guardaba. Al empezar la votación, una cuadrícula muestra los doce turistas, incluidos los figurantes, y los tres artículos visitados en orden cronológico. Un fondo coral y una cruz indican la visita a una tienda cerrada. Los índices son de turista. Los nombres se eligen en botones separados. La correspondencia entre número y persona permanece oculta salvo el avatar propio. El guía conoce su papel, los demás lo infieren y la TV recibe solo la información común.

La distinción entre lo que sabe la audiencia y lo que puede votar aparece en [la tabla de modos de Jackbox](https://www.jackboxgames.com/blog/how-audience-play-along-differs-in-each-jackbox-game). En la plaza se reutiliza evidencia visible en pantalla. El resumen por sí mismo no demuestra quién es el guía. Sirve para contrastar lo que cada persona dijo con lo que sucedió.

**Pruebas y límite.** Tras seis cierres se comprobaron tres columnas, avatares enmascarados y ausencia de selección privada en TV. En 320 × 568, el último nombre largo quedaba cinco píxeles fuera de pantalla. Se compactó la botonera. Compararía la cantidad de acusaciones que mencionan un cierre real y las que confunden dorsal de turista con asiento. Si hay confusión, probaría letras para los turistas antes de revelar más datos.

### 39 · ¿Quién lleva el coro?

**Antes.** El cursor avanzaba una palabra por pulso. Con dos frases de diferente longitud, podían desfasarse las repeticiones aunque ambas personas siguieran exactamente su mando. Eso daba una pista accidental sobre la voz distinta.

**Ahora y mando.** El escenario cuenta cuatro pulsos por frase. La animación reparte las palabras dentro de ese ciclo, con independencia de cuántas tenga cada letra. La TV marca cuándo repetir y cada móvil conserva sus palabras. Se mantienen los tres estilos y sus tempos, los tres segundos iniciales de preparación, cinco segundos de canto, ocho de voto y cuatro de resolución. El voto se puede corregir hasta el cierre. La pantalla común muestra el total de votos, sin revelar a quién señaló cada persona. El grupo puede hablar o recitar en vez de cantar. No se captura voz.

[Everybody 1-2-Switch!](https://www.nintendo.com/us/store/products/everybody-1-2-switch-switch/) aporta una referencia de acción compartida con el grupo y [Jackbox](https://www.jackboxgames.com/blog/how-audience-play-along-differs-in-each-jackbox-game) otra sobre los papeles de actuación y voto. Aquí el tiempo común evita que el número de palabras identifique al solista.

**Evidencia y siguiente paso.** Se comprobó la llamada de repetición y que la TV no recibe la letra de un participante humano antes de revelar. El texto de los bots sigue siendo público durante el canto para que puedan participar. A 320 px la última opción de voto excedía la pantalla en 20 px. El nuevo tamaño la mantiene accesible. Falta escuchar la sala a dos distancias con ruido y comprobar si la música compartida permite distinguir la voz. No se cambió la mezcla de audio de sala.

### 40 · La foto de boda

**Antes.** En una coincidencia, las figuras se separaban para que ambas pudieran verse y recibían una cruz. La separación podía sugerir que habían elegido lugares distintos. La causa competía además con los corazones de celebración. Las fotos tercera a quinta pueden invalidar una postura al cambiar de objetivo.

**Ahora y mando.** Cada pareja acuerda dos alturas visibles y toca Detrás, Delante o Agachado. Hasta disparar, nadie recibe la postura elegida por su acompañante. En la foto revelada se unen las dos figuras que ocuparon el mismo sitio con una flecha, se marca ×2 y se identifican sus grupos en el pie del álbum. Se retiran los corazones móviles si hay superposiciones. El texto personal identifica la pareja y la altura. Quedar fuera por cambio de encuadre, agotar el tiempo y taparse tienen mensajes separados. El decorado ya se congelaba al disparar y se conserva ese comportamiento.

La [presentación de juegos de grupo con fotografías de Nintendo](https://www.nintendo.com/us/store/products/everybody-1-2-switch-switch/) sugiere un momento que todos comentan a la vez. En esta versión la foto se compone con personajes dibujados dentro del juego y no pide cámara.

**Pruebas y límite.** Se forzó una colisión en A. El texto de solapamiento aparece tras resolver y se verificó la privacidad anterior. La comprobación de aprendizaje debe contar errores en la foto siguiente por persona, pues las parejas cambian. Si la etiqueta ×2 se interpreta como premio, ensayaría una única cruz entre caras y mantendría la explicación del pie.

### 41 · El director despistado

**Antes.** El músico solo podía apostar a ciegas durante 1,2 s o esperar una respuesta que el foco enseñaba. Con igual probabilidad para Real y Finta, acertar la mitad por dos puntos da el mismo valor esperado que esperar y acertar siempre por uno. La apuesta tenía varianza, pero pocos indicios sociales. Quien dirigía podía cambiar repetidamente.

**Ahora y mando.** Hay un anuncio inicial público elegido al azar. La batuta tiene hasta 4 s para confirmar o contradecir el anuncio y puede rectificar una vez después de su primera selección. Repetir la misma opción no consume la rectificación. A falta de elección, se cumple el anuncio. La orquesta puede comprometerse desde 2 s hasta antes de 5,2 s por dos puntos. La apuesta queda bloqueada. El foco muestra el gesto definitivo desde 5,2 hasta antes de 6,45 s. Una respuesta posterior al inicio del foco vale uno y puede cambiarse hasta 9 s. Real corresponde a Seguir y Finta a Esperar. El resultado permanece hasta 12 s. La mayoría sigue decidiendo el compás y la batuta gana dos si impide una mayoría de aciertos.

[La participación diferenciada en Jackbox](https://www.jackboxgames.com/blog/how-audience-play-along-differs-in-each-jackbox-game) es una referencia para separar la información de quien interpreta y quien juzga. El anuncio permite defender una promesa delante del grupo. La variable que registra si la batuta rectificó permanece oculta a la orquesta hasta el resultado. Los directores automáticos respetan el anuncio en dos de cada tres elecciones en promedio. Contra ellos, confiar siempre en el anuncio da una esperanza teórica de 4/3 puntos por compás. Contra humanos que elijan al azar se mantiene el empate de expectativa. No se garantiza que anticipar sea preferible en todo grupo.

**Pruebas y siguiente paso.** Se probaron tres selecciones del director, el bloqueo de la primera predicción y el valor doble del acierto. La suite de privacidad comprueba los cortes del foco en 5,15, 5,20, 6,40 y 6,45 s. En dos grupos alternaría anuncio visible y apuesta ciega. Mediría el porcentaje de predicciones y si se recuerdan engaños concretos. Si toda la sala espera, probaría una primera pista gestual adicional antes de cambiar el valor de los puntos.

### 42 · Paquete urgente

**Antes.** El paquete ya volaba y había un retrato activo. A ocho asientos, la trayectoria y el nombre inferior podían perderse entre mensajes de entrega. Quien recibía veía la condición y dos respuestas, sin un acuse personal del remitente y del tiempo disponible en el propio mando.

**Ahora y mando.** Un aro discontinuo rodea al destinatario, cambia a coral en los dos últimos segundos y se acompaña de cuenta numérica. El móvil dice de quién llega y cuánto queda. El remitente lee la pista, puede pedir otra y elige una persona. Quienes escuchan pueden levantar la mano. El receptor confirma o devuelve y no debe justificar su decisión. Solo remitente y receptor reciben la condición mientras viaja. Si se agotan seis segundos vuelve al origen. La referencia de [papeles de audiencia de Jackbox](https://www.jackboxgames.com/blog/how-audience-play-along-differs-in-each-jackbox-game) resulta útil para dar una intervención voluntaria a quien espera.

**Pruebas y límite.** Se validaron la llegada privada, la devolución, la caducidad y ocho entregas aceptadas. El retorno sigue interrumpiendo la racha visual. No resta entregas. Si el grupo percibe presión por aceptar, compararía la visibilidad de la racha con un marcador que solo enseñe entregas y tiempo.

### 49 · ¡Al huevo!

**Antes.** La primera caída ya tenía duración fija, pero puntuaba. Dos personas podían estar aprendiendo en qué momento tocar mientras las demás acumulaban una ventaja. La medición por reloj local, el cierre y el control contra toques tardíos ya existían en sala y motor.

**Ahora y mando.** Se mantienen siete caídas de 5,5 s. La primera sirve para ensayar y muestra la desviación sin puntos. Las seis siguientes conceden el máximo entre cero y 500 menos el error absoluto en milisegundos. La sartén muestra rayos al aparecer el impacto bajo el mismo grupo gráfico que la clara. El botón anticipa la instrucción y después invita a pulsar. Toca una vez en tu propia pantalla. El marcador indica antes o después, y el mejor resultado de la caída se destaca. No se ha añadido otro reloj ni se ha alterado el audio del impacto.

La redundancia de señal visual e instrucción textual se inspira en los [ejemplos de accesibilidad de Xbox](https://news.xbox.com/en-us/2025/05/15/global-accessibility-awareness-day-2025-xbox/). El ensayo se integra en el tiempo anunciado. La contrapartida es que el máximo de la partida baja de 3.500 a 3.000 puntos.

**Pruebas y límites.** El test de doce asientos manda un toque perfecto y un duplicado cada ronda. Verifica los 0 puntos iniciales, la ocultación previa y el máximo de 3.000. En sala local con TV y dos páginas táctiles, los 14 toques dieron milisegundos y se llegó al podio. Una página toca durante el descenso y otra después del impacto. Los resultados no comparan dos toques simultáneos. Falta usar dos teléfonos físicos, intercambiar sus posiciones y filmar la sartén y el contacto con una cámara común. Un desfase constante por dispositivo merece una revisión del reloj antes de cambiar los puntos.

## Pruebas ejecutadas y coste

Entorno de esta revisión en macOS, Node 22.23.2 y Google Chrome 158.0.8127.108 mediante Playwright. Se empleó un servidor de la carpeta en el puerto 3302. Las escenas del barrido se construyen en memoria con estados públicos. La suite de huevo y las entradas táctiles de Gran Premio y Carritos sí usan la conexión de sala. Se revisó visualmente el movimiento y el encuadre en Chrome sin generar archivos de captura.

| Prueba | Qué se comprobó |
| --- | --- |
| tests/estudio-carreras.cjs | Casos focalizados de los trece títulos, 30 carreras, 400 posiciones y orientaciones, 19 combinaciones de fase y rol en cada uno de tres tamaños, con nombres largos y movimiento reducido. |
| tests/fiesta.cjs | Partidas con bots en todos los tamaños extremos del bloque 31–42 y tamaños intermedios de equipos. Vistas de TV y mandos, números válidos, cierre y puntajes. |
| tests/fiesta-privacidad.cjs | Objetivos, compras, posturas, identidades, letras, gesto, votos y condiciones ocultas en sus fases correspondientes. |
| tests/especial1.cjs y tests/trazados.cjs | Adelantamientos, nitro, roles y cruces. La prueba geométrica anterior muestrea tres semillas. La nueva recorre expresamente las cinco pistas. |
| tests/fiesta-browser.cjs | Entrada en sala y aceleración. Controles de los doce juegos en 360 × 680 y 812 × 375, además de TV a 1280 × 800. |
| tests/mejora4.cjs | Gas con segundo dedo en nitro, inclinación simulada, cambio de orientación, mando sin tablero, carga de remontada y llegada resuelta dentro de un mismo paso. |
| tests/mejora5.cjs | Palanca y freno, cancelación, cambio de ronda, choques, cajas y cupón. |
| tests/huevo-browser.cjs | Una TV y dos mandos, siete caídas, catorce registros y podio. |

El barrido detectó y permitió corregir los dos votos recortados y una anchura de 43 px en Nitro y Agarre cuando la velocidad ocupaba la misma fila. Después, a 320 × 568, 390 × 844 y 740 × 360, los controles de juego inspeccionados midieron al menos 44 px en ambos ejes y quedaron dentro de los límites inferior y derecho. Se comprobó también el ancho del documento. Este ensayo no cubre toda combinación de roles, traducciones, teclado virtual, áreas seguras de Safari o botones de la propia sala.

### Coste de construir una vista

Muestra local de 300 llamadas por juego tras descartar 50 de calentamiento. Se repite un estado público del asiento cero en el tamaño máximo de mesa. Se mide el tiempo del generador de texto de la vista, sin red, comparación del DOM, pintura ni GPU. La carga simultánea de otros procesos puede alterar estas cifras.

| Escena | Mediana en ms | Percentil 95 en ms |
| --- | ---: | ---: |
| 31, nieve y lluvia | 0,094 | 0,177 |
| 32, móvil de piloto | 0,039 | 0,074 |
| 38, acusación | 0,019 | 0,023 |
| 39, canto | 0,103 | 0,159 |
| 49, doce plazas | 0,005 | 0,012 |

Estos datos caracterizan el resultado actual. Falta una comparación de fotogramas antes y después en el mismo hardware. No hay un bucle gráfico nuevo, reconstrucciones directas del DOM, librerías adicionales ni solicitudes de activos. La pista se precalcula, el cálculo de rebufo está acotado a seis coches y el historial de cierres a tres valores. La prueba siguiente debería recoger el percentil 95 de tiempo de fotograma en un Android de gama media con seis coches bajo lluvia y comparar con la versión anterior en el mismo dispositivo.

### Reproducción

En una terminal de la raíz del proyecto, ejecutar el servidor con el puerto dedicado. Cerrar solo ese proceso con Control C al terminar.

```sh
PORT=3302 node server.cjs
```

En otra terminal, desde la misma carpeta, ejecutar las suites con Chrome instalado.

```sh
export PORT=3302
node --check fiesta.js
node tests/estudio-carreras.cjs
node tests/fiesta.cjs
node tests/fiesta-privacidad.cjs
node tests/especial1.cjs
node tests/trazados.cjs
node tests/fiesta-browser.cjs
node tests/mejora4.cjs
node tests/mejora5.cjs
node tests/huevo-browser.cjs
```

Para decidir qué conservar, empezaría por cuatro personas con móvil y tele. Haría una tanda corta de huevo, Gran Premio, Copiloto y Director, seguida de una elección libre de revancha. En otra sesión de ocho priorizaría los dorsales, la entrega de la chancla y los votos. Anotaría ayudas verbales del anfitrión, errores atribuibles al mando y la primera acción válida tras el cambio. La preferencia por repetir y la claridad del papel se deben medir con personas. El tiempo de bots por sí solo no permite inferirlas.
