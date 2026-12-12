# Elegir un juego antes de repartir los móviles

## Decisión de producto

Al abrir el catálogo con ocho personas, el anfitrión debe poder contestar tres preguntas sin abrir ocho fichas. ¿Cabemos todos? ¿Qué haremos con el móvil? ¿Cabe una partida antes de cenar? El primer recorrido que probaría es elegir ocho, comparar una subasta, una carrera por parejas y una predicción de grupo, reducir el tiempo a 90 segundos y crear sala desde la ficha o la guía de TV. Después pediría a otra persona que repitiera el recorrido con siete. Copiloto de feria debe desaparecer aunque el máximo siga siendo ocho.

La revisión parte del [plan](../plan.md), de las [57 propuestas por título](../plan.html), del catálogo y de las rutas reales de entrada. El plan describe experimentos. Ninguna idea de una ficha se da por implementada por aparecer allí. La intervención termina al entregar el identificador de juego o sesión a la sala. Conserva número de participantes, mandos, reglas, puntuaciones, duración publicada y rutas. No cambia la composición de una partida ni envía al servidor el grupo elegido.

## Antes y después

| Punto del recorrido | Antes | Cambio y motivo |
|---|---|---|
| Primera vista | El destacado y el torneo empujaban los filtros hacia abajo. Anime quedaba al final de las categorías. | Selector antes de la portada. Todos, Subastas y Anime se ven juntos a 320 px. Martillo, rayo y palabras permiten distinguir los accesos sin depender del color. |
| Grupo | El selector ya entendía intervalos y listas discretas. El resultado podía seguir siendo una larga sucesión de carruseles. | Hasta tres propuestas y una cuadrícula con el resto, sin repetir las sugeridas. La ficha confirma el grupo elegido junto al rango oficial. |
| Tiempo | Duración como texto en la tarjeta. | Seis límites por juego desde un minuto hasta cinco. Sin límite conserva las opciones más largas. La preparación de la sala no entra en el cálculo. |
| Mando | Tipo de mando en la ficha. El avance podía cambiar al pasar el ratón. | Familia visible en todas las tarjetas, verbo concreto en resultados y pausa del destacado al recibir foco o puntero. Los avances siguen teniendo pausa y admiten movimiento reducido. |
| Búsqueda | Una cadena contigua dentro del texto. Un resultado vacío obligaba a volver al principio. | Palabras en cualquier orden, tildes y puntuación normalizadas, alias concretos y recuperación de un filtro si basta. Se conserva el número de jugadores al recuperar. |
| Navegación | El enlace directo abría una colección, pero las pestañas no mantenían esa dirección. TV sugería el destacado aunque el grupo hubiese filtrado. | Historial de categorías, acceso directo por fragmento y primera sugerencia en TV. Si no hay coincidencias, TV advierte que ofrece el conjunto compatible con el tamaño elegido. |
| Móvil | Después de leer la ficha había que recorrerla para volver al cierre. | Cierre y acciones permanecen accesibles al desplazar la ficha estrecha. El guardado se representa mediante un signo más o una marca de verificación, con nombre accesible. |

## Criterios profesionales y adaptación

- [The Jackbox Megapicker, presentación oficial del editor en Steam](https://store.steampowered.com/app/2828500/The_Jackbox_Megapicker/) reúne juegos, filtra por género y permite lanzarlos desde el catálogo. Aquí el criterio dominante es la mesa reunida. Se mantiene una entrada directa a la sala y se distingue un título individual de un paquete de tres.
- [Apple Human Interface Guidelines, Searching](https://developer.apple.com/design/human-interface-guidelines/searching) recomienda hacer visible el ámbito de búsqueda. El buscador comparte el estado de género, lista y filtros. Se muestran recuento y limpieza. No se guarda historial de consultas en una pantalla compartida.
- [W3C WAI, Carousels Tutorial](https://www.w3.org/WAI/tutorials/carousels/) trata la pausa, el teclado y el foco. La elección principal queda en tarjetas estáticas, las filas de inicio conservan flechas, Inicio y Fin, y la portada se detiene mientras el foco permanece dentro. El umbral táctil de 44 px procede del plan local. Esta prueba no certifica conformidad de accesibilidad.

## Cómo se obtiene la propuesta

Primero se descartan incompatibles por grupo, favoritos, categoría, mando, tiempo y palabras. Una lista cerrada se compara por pertenencia. Un intervalo incluye ambos extremos. La duración usa el mayor valor del intervalo. En Gol de barrio se suman los 90 segundos y los 20 posibles. Una duración desconocida queda excluida al aplicar un máximo. El cálculo depende del vocabulario actual de las fichas y habría que ampliarlo si aparecen horas o formatos mixtos.

La prioridad inicial es editorial. A dos se empieza por el duelo de penalti y se busca variedad de manos. A tres se prioriza pasar bandejas. A cuatro o cinco se intenta ofrecer la pareja de piloto y copiloto solo si el tamaño es válido. De seis a ocho se da prioridad a La isla de oro. Desde nueve se empieza por la caída del huevo y se intenta combinar puja y votación. Son hipótesis de facilidad de entrada. En ausencia de tamaño se usa la misma prioridad inicial que a dos, sin descartar tamaños. El algoritmo busca primero otra familia de mando y otro género. Si faltan plazas, relaja la diversidad de la selección y mantiene todos los filtros. «Otras ideas» agota primero las candidaturas pendientes. Al completar la vuelta evita el último trío cuando hay suficientes alternativas.

Las colecciones completas conservan su promoción en [Subastas](../../index.html#subastas) y su sesión en [Anime](../../index.html#anime). Con mando, tiempo o tamaño se comparan partidas individuales. Así tres episodios de 72 segundos no se presentan como una actividad de 90. Para lanzar los tres se limpia la selección y se entra en Anime. La lista conserva el tamaño al abrirla. Los favoritos siguen siendo locales. La URL conserva el género, no la búsqueda ni los selectores.

## Revisión por título

La columna central explica el riesgo de decidir solo por nombre, grupo y duración y el cambio en la elección. La última columna propone una prueba humana pendiente. Cada fila conserva los valores del catálogo revisado. Las indicaciones de equipo solo orientan, nunca configuran la sala.

### Subastas

| Juego, grupo, duración y mando | Antes y después de la intervención | Siguiente prueba |
|---|---|---|
| **Isla a martillazos** · 2–8 · 2–4 min · Puja | La portada podía confundirse con la otra isla. El consejo al capitán anticipa negociación. | Pedir a ocho personas que encuentren la isla con capitán y luego la de doce lotes. |
| **Festival a oscuras** · 3–6 · 5–7 min · Puja | El nombre sugería música en directo. Consultar previsión introduce el riesgo de la compra y el máximo de siete minutos. | Pedir a seis una puja de cinco minutos y verificar que no esperan este festival. |
| **El último chiringuito** · 2–6 · 5–7 min · Puja | El chiringuito se confundía con la cocina. Elegir locales y Puja separan economía de coordinación rápida. | Buscar chiringuito y pedir el de inversión. |
| **Museo de los horrores** · 3–8 · 5–7 min · Puja | El museo y la caja compartían vocabulario. Reunir familias con puja distingue coleccionismo del mecanismo de ruedas. | Buscar museo y comparar el resultado con dos y cuatro. |
| **Viaje de fin de curso** · 4–8 · 5–7 min · Puja | El viaje podía parecer un cuestionario. Cumplir deseos bajo Puja sugiere interpretar preferencias al comprar. | Ver si cuatro anticipan pistas de compañeros. |
| **El piso de los colegas** · 3–8 · 2–3 min · Puja | La puja del piso no anticipaba el turno de palabra. Defenderlo prepara para una presentación. | Ver si alguien incómodo con hablar puede descartarlo antes de abrir sala. |
| **Vestuario imposible** · 2–8 · 5–7 min · Puja | El vestuario parecía un juego de ropa. Combinar posiciones señala composición de equipo. | Comprobar si el término posiciones basta para reconocer fichajes. |
| **La isla de oro** · 2–12 · 3–4 min · Puja | El rango de doce no explicaba la conveniencia de compartir presupuesto. Desde seis se sugieren tres o cuatro islas sin imponerlas. | Comparar individual y equipos con seis, ocho y doce. Registrar cuántos pueden nombrar una decisión propia. |

### Acción

| Juego, grupo, duración y mando | Antes y después de la intervención | Siguiente prueba |
|---|---|---|
| **Chiringuito a la deriva** · 2–6 · Hasta 2 min · Botones | La cocina parecía una tarea individual. Pasar bandejas explicita coordinación y da entrada a tríos. | Comprobar si tres jugadores se reparten puestos antes del primer pedido. |
| **Gol de barrio** · 2, 4, 6, 8 · 90 s + hasta 20 s de gol de oro · Movimiento | El titular de 90 segundos ocultaba el margen de desempate. El tope computa 110 y la tarjeta distingue duelo y equipos. | Pedir una partida de 90 segundos y otra de dos minutos con cuatro y cinco personas. |
| **Penalti de farol** · 2–8 · 2 min · Elegir | La categoría Acción podía sugerir destreza continua. Elegir y ocultar el tiro acerca el duelo a una pareja. | Medir si ambos reconocen que deciden en secreto. |
| **El último ferry** · 3–6 · 3 min · Botones | El ferry parecía una carrera. Repartir plazas señala una responsabilidad entre varias. | Comprobar si tres entienden que el objetivo incluye rescatar turistas. |
| **Misión verbena** · 3–8 · 90 s · Botones | La verbena podía parecer canto. Coordinar efectos señala pulsaciones sincronizadas. | Pedir un juego musical sin cantar y observar qué se elige. |
| **Obras a medianoche** · 2–6 · 2 min · Elegir | Las obras podían parecer acción. Unir tramos identifica la decisión espacial en dos minutos. | Comprobar si seis reconocen un objetivo compartido. |
| **Tándem de feria** · 4, 6 · 90 s · Botones | El máximo de seis no decía cómo organizarse. La tarjeta da dos o tres parejas según la mesa. | Probar cuatro, cinco y seis y pedir que formen los equipos sin abrir ficha. |
| **Aduana lunar** · 2–6 · 2 min · Botones | La aduana podía parecer un cuestionario. Desviar carga anticipa botones de dirección. | Pedir a seis que expliquen qué se reparte entre móviles. |
| **La grúa de peluches** · 2–4 · 90 s · Movimiento | El peluche parecía un premio de reflejos. Coordinar ejes anticipa reparto del movimiento. | Preguntar a dos si dirigirán la misma grúa. |
| **Vóley de azotea** · 2, 4, 6 · 2 min · Movimiento | El voleibol no distinguía controles. Saltar y golpear unido a Movimiento prepara para dos acciones. | Comprobar que un grupo de cinco no lo recibe al buscar deporte. |
| **El flan gigante** · 2–6 · 70 s · Botones | El flan podía sugerir cocinar. Equilibrarlo lo distingue de servir pedidos y permite filtrar por Botones. | Probar si seis descubren la vía táctil sin preguntar por sensores. |
| **Patines y pintura** · 4–8 · 90 s · Botones | La pintura parecía dibujo libre. Girar para pintar explica el vínculo entre dirección y trazo. | Comprobar si cuatro esperan botones de giro. |

### Puzles

| Juego, grupo, duración y mando | Antes y después de la intervención | Siguiente prueba |
|---|---|---|
| **El último tren** · 2–6 · 4 min · Elegir | La estación no anticipaba conversación. Leer pistas en voz alta avisa de esa exigencia. | Comparar elección en un salón ruidoso y otro tranquilo. |
| **Ni de coña** · 3–12 · 2–4 min · Elegir | El título no explicaba la segunda decisión. Predecir el voto diferencia este juego de una encuesta. | Preguntar a doce qué deben anticipar además de responder. |
| **El cambio de turno** · 2–12 · 3 min · Elegir | El nombre podía sugerir relevos. Detectar cambios anticipa observación y permite comparar con memoria de poses. | Preguntar a diez participantes qué deben recordar. |
| **Marea baja** · 2–8 · 5 min · Elegir | La marea parecía acción rápida. Calcularla apunta al razonamiento colectivo de cinco minutos. | Comprobar si ocho se preparan para discutir destinos. |
| **¿Antes o después?** · 2–10 · 4 min · Elegir | La pregunta admitía varias interpretaciones. Ordenar fechas revela la línea temporal. | Preguntar si diez esperan cultura general o una predicción sobre amigos. |
| **El crítico infiltrado** · 4–9 · 5 min · Elegir | El restaurante se confundía con cocinar. Descubrir al infiltrado lo presenta como deducción para cuatro o más. | Comprobar si el grupo de cuatro lo identifica entre las primeras opciones. |
| **La caja del museo** · 2–4 · 4 min · Elegir | La caja parecía otra subasta. Girar ruedas y el límite de cuatro la sitúan como puzle reducido. | Pedir a dos una actividad de manipulación compartida. |
| **Un píxel de más** · 2–12 · 3 min · Elegir | El píxel no revelaba el objetivo. Reconocer una imagen presenta la tarea de identificación. | Comparar con cambio de turno en una mesa de doce. |
| **El parte del tiempo** · 3–8 · 5 min · Elegir | El tiempo podía entenderse como duración. Compartir pronósticos identifica una tarea meteorológica. | Buscar pronóstico y verificar que el grupo espera pistas distribuidas. |
| **Doblaje de saldo** · 3–10 · 5–6 min · Elegir | Doblaje podía sugerir grabar voz. Completar el remate apunta a elegir fragmentos. | Preguntar si el grupo espera escribir, grabar o seleccionar. |
| **El dial del grupo** · 3–10 · 5 min · Elegir | El dial parecía una radio. Adivinar opinión comunica el componente social. | Pedir una alternativa a la votación binaria para diez. |
| **La mudanza imposible** · 2–6 · 5 min · Elegir | La mudanza podía sugerir rapidez física. Encajar muebles anuncia planificación espacial. | Comparar elección con la grúa cuando hay cinco personas. |

### Carreras

| Juego, grupo, duración y mando | Antes y después de la intervención | Siguiente prueba |
|---|---|---|
| **Gran Premio del Paseo** · 2–6 · 55–83 s · Botones | El mínimo de 55 segundos podía colarlo en un minuto. Se usan 83 y se indica dosificar gas. | Pedir a seis una carrera de un minuto y después de 90 segundos. |
| **Copiloto de feria** · 4, 6, 8 · 90 s · Botones | El nombre no precisaba el número de parejas. Se muestra cuántas forman y se anticipa guiar al piloto. | Pasar de ocho a siete y comprobar que el grupo entiende la exclusión. |
| **Rally de sobremesa** · 2–8 · 2 min · Elegir | El rally parecía conducción en vivo. Programar marcha y Elegir lo separan de los reflejos. | Proponer una carrera sin palanca y observar qué eligen. |
| **Carritos cuesta abajo** · 2–6 · 60 s · Movimiento | La cuesta sugería acelerar. Frenar a tiempo marca la decisión de precisión dentro del minuto. | Pedir una carrera de exactamente un minuto para seis. |
| **Relevo en chanclas** · 4, 6, 8 · 90 s · Botones | El relevo podía interpretarse como parejas independientes. La recomendación divide en dos equipos iguales. | Comprobar a ocho que entienden dos equipos de cuatro. |
| **La última boya** · 2–8 · 80 s · Botones | La boya parecía una carrera genérica. Virar entre boyas da un objetivo espacial al filtro de botones. | Contrastar a ocho con conducción por parejas. |

### Fiesta

| Juego, grupo, duración y mando | Antes y después de la intervención | Siguiente prueba |
|---|---|---|
| **Camareros de vértigo** · 2–8 · 45 s · Botones | El camarero se confundía con cocina. Nivelar la bandeja revela equilibrio cooperativo de 45 segundos. | Preguntar si esperan competir entre sí. |
| **De incógnito en la plaza** · 3–8 · 90 s · Elegir | La plaza no revelaba deducción. Seguir al sospechoso hace visible la observación de recorridos. | Contrastar con el infiltrado de la cena para tres. |
| **¿Quién lleva el coro?** · 3–8 · 60 s · Elegir | El coro podía parecer un juego de escuchar. Tararear anticipa participación vocal. | Pedir una opción con actuación compartida en un minuto. |
| **La foto de boda** · 3–8 · 45 s · Elegir | La boda podía sugerir una cámara. Colocarse para la foto señala una elección de posición. | Preguntar si esperan permisos de cámara. |
| **El director despistado** · 3–8 · 60 s · Elegir | El director parecía trivia musical. Imitar el gesto anticipa atención a una persona. | Comparar con el coro y preguntar cuál requiere voz. |
| **Paquete urgente** · 3–8 · 75 s · Elegir | El paquete parecía logística individual. Pasarlo pone el relevo en primer plano. | Observar si ocho saben a quién mirar antes de empezar. |
| **¡Al huevo!** · 2–12 · 40 s · Botones | El huevo no anticipaba el instante de pulsación. Calcular la caída introduce el reto corto para grupos grandes. | Contar cuántos de doce explican cuándo tocar antes de jugar. |

### Prefiesta

| Juego, grupo, duración y mando | Antes y después de la intervención | Siguiente prueba |
|---|---|---|
| **Reto o brindis** · 3–12 · 3–5 min · Elegir | El reto podía interpretarse como obligación. Actuar o pasar mantiene visible la salida. | Pedir al grupo que explique cómo declinar sin justificarlo. |
| **Chistes a quemarropa** · 3–12 · 3–5 min · Elegir | La categoría Elegir ocultaba la actuación. Contar un chiste avisa del papel protagonista. | Comprobar que el anfitrión advierte la parte oral y la opción de pasar en la ficha. |
| **Yo nunca exprés** · 3–12 · 3–5 min · Elegir | Las confesiones podían generar presión. Responder o pasar explicita elección personal. | Preguntar antes de jugar si se puede omitir una pregunta. |

### Casino

| Juego, grupo, duración y mando | Antes y después de la intervención | Siguiente prueba |
|---|---|---|
| **Ruleta de medianoche** · 2–12 · 2–6 min · Puja | Puja podía confundirse con subasta. Colocar fichas y la categoría Casino distinguen la ruleta. | Verificar si doce entienden que son fichas ficticias. |
| **Slots de la suerte** · 2–12 · 1–2 min · Elegir | El nombre inglés dificultaba buscar. Tragaperras y guardar símbolos vinculan nombre y decisión. | Buscar por ambos nombres y preguntar qué se conserva. |
| **Veintiuno** · 2–12 · 1–2 min · Elegir | El título español perdía consultas en inglés. Blackjack y pedir carta recuperan ambas entradas. | Comparar búsqueda por nombre y por acción. |
| **Derbi de sofá** · 2–12 · 1–3 min · Puja | El derbi podía sugerir fútbol. Elegir caballo identifica el pronóstico. | Contrastar la búsqueda de caballos con la carrera de anime. |
| **Bingo a gritos** · 2–12 · 2 min · Botones | El grito final ocultaba la tarea manual. Marcar el cartón comunica la acción repetida. | Pedir un juego de botones para doce en dos minutos. |
| **Dados de farol** · 2–12 · 1–3 min · Elegir | Los dados evocaban azar puro. Detectar el farol señala lectura social. | Preguntar si esperan acusar además de tirar. |

### Anime

| Juego, grupo, duración y mando | Antes y después de la intervención | Siguiente prueba |
|---|---|---|
| **Pose de leyenda** · 2–12 · 72 s · Botones | La pose podía sugerir cámara. Recordar poses destaca memoria y botones en Anime. | Pedir a ocho identificar el episodio de secuencias sin abrirlo. |
| **Galope estelar** · 2–12 · 72 s · Botones | La ilustración de carreras podía ocultar el componente táctico. Ruta e impulso anticipan dos decisiones. | Preguntar a doce qué harán antes de pulsar impulso. |
| **Duelo de auras** · 2–12 · 72 s · Elegir | El duelo podía sugerir solo dos personas. La ficha confirma el grupo y engañar al rival identifica farol elemental. | Filtrar doce y Elegir en Anime y comprobar que aparece solo el duelo. |

## Verificación reproducible

Desde la raíz, levantar `PORT=3313 node server.cjs`. En otra terminal ejecutar `npm test` y `PORT=3313 node tests/estudio-catalogo.cjs`. El segundo proceso necesita Chrome, Playwright y Python 3 para usar el empaquetador existente. No requiere instalar módulos adicionales. El puerto del servidor se elige con PORT, mientras que el portátil sigue indicando localhost en 3230 para el inicio real de sala.

| Prueba | Resultado observado |
|---|---|
| Node, prueba general de motores | 57 títulos, 401 combinaciones válidas de participantes. |
| Chrome 158.0.8127.108, matriz de resultados | 11 tamaños × 5 opciones de mando × 7 de duración. En los 385 casos coinciden los identificadores con una comprobación independiente sobre games.json y se ofrecen como máximo tres sugerencias. |
| Presentación | 320, 360, 390, 480, 740, 741, 850, 1024 y 1440 px. Sin desbordamiento de documento en los recorridos comprobados. Los tres selectores comparten fila y miden al menos 44 px de alto. Durante la revisión a 320 px los selectores quedaban comprimidos. La cuadrícula móvil corrigió el problema. |
| Selección | Verificados duelo a dos, consejo de tres y cuatro islas, exclusión del fútbol a cinco, prórroga, nueva tanda, búsqueda por palabras, recuperación con doce, favoritos y preselección de TV. |
| Navegación real | Volver de Anime a Subastas, abrir la sala 56, visitar reglas de Anime y abrir la sesión 65. Se verificó la llegada al selector de TV, sin iniciar una partida humana. Hubo dos recursos de mando ausentes al probar con un servidor iniciado antes de cambios concurrentes. Tras reiniciar únicamente 3313 con el código actualizado, la prueba terminó sin errores HTTP ni excepciones. |
| Portátil | Se ejecutó empaquetar.py en un proceso aislado redirigiendo su salida a memoria. Chrome recibió el HTML resultante en un documento file:. Se probaron pestaña Anime, filtro de doce con botones, dos resultados, ampliación y decodificación de imagen y destino de sala. Se conserva el fichero publicado sin regenerarlo. |
| Avances | Prueba existente tests/avances.cjs con capturas en memoria, a 1440 y 390. Pasan tele, móvil, ampliaciones y galería. En otra sesión se observó la transición automática a TV, pausa y paso de la primera tarjeta a la segunda con flecha derecha. |

### Coste y límites de las mediciones

La indexación de palabras, tamaños y duraciones se realiza al cargar. La búsqueda se agrupa por fotograma. La cuadrícula usa una caché de tarjetas por identificador y reordena o retira los nodos necesarios. Las filas editoriales de inicio y colecciones se reconstruyen al cambiar de vista. La caché de cuadrícula alcanzó 57 tarjetas. El conjunto editorial puede tener sus propias tarjetas, por ejemplo cuando un imprescindible aparece en dos filas. No se crean temporizadores de avance individuales hasta pasar el ratón o recibir foco.

En la ejecución final, 80 cambios entre tamaños de dos a doce con caché caliente dieron **0,2 ms de mediana y 0,3 ms de percentil 95** para la llamada síncrona de actualización. Una pasada anterior dio 0,4 ms de percentil 95. Se midió con performance.now dentro de Chrome dejando un fotograma entre cambios. No incluye espera de eventos, diseño posterior, pintura, GPU, carga inicial, coste de decodificar imágenes del portátil ni respuesta de red. No hay medición previa comparable que permita afirmar una mejora porcentual. El test informa tiempos sin imponer un umbral dependiente del equipo.

### Qué probar después

1. **Elección en menos de medio minuto.** Alternar el catálogo anterior y el nuevo en grupos distintos de dos, cuatro, siete y doce. Dar un límite de dos minutos por juego y pedir que elijan en voz alta. Registrar tiempo hasta la primera ficha compatible, cambios de filtro, aperturas fallidas y entrada en sala. Objetivo experimental de ocho de diez grupos en menos de 30 segundos y cero partidas incompatibles.
2. **Comprensión de los verbos.** Enseñar solo los tres resultados iniciales. Preguntar qué hará cada persona y con qué gesto. Contrastar la explicación con los primeros diez segundos de juego. Corregir el verbo si dos grupos independientes hacen la misma interpretación equivocada.
3. **Diversidad y sesgo de orden.** Comparar la prioridad editorial con una rotación por sesión. Medir títulos únicos abiertos y cambios de propuesta antes de elegir. No inferir preferencias duraderas de la primera visita ni guardar consultas.
4. **Táctil real y TV.** Repetir con Safari de iPhone, Chrome de Android y un televisor a tres metros. Incluir orientación horizontal, lector de pantalla, teclado, barras del navegador, desplazamiento de la ficha y pulsación en el extremo de la fila. Comprobar foco al quitar el último favorito. Los tamaños de ventana en escritorio no reproducen estas condiciones.
5. **Datos a futuro.** Si cambia el formato de tiempos, añadir segundos máximos explícitos en el origen común y un test de equivalencia. Revisar verbos y prioridades cuando cambie el orden de identificadores. Si se quiere presupuestar una sesión, medir tiempos humanos de explicación, entrada, votación y podio antes de sumar duraciones.

No se han modificado reglas ni cifras de jugadores. No hay cambios de reglas que trasladar a las fichas desde esta intervención.
