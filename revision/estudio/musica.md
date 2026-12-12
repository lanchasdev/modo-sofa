# Dirección de audio de Modo Sofá

La principal mejora de juego está en **cuándo callar y cuándo contestar**. Recomiendo empezar la escucha por Copiloto de feria, Gol de barrio y La isla de oro, en ese orden. Una pareja debe poder dictar un color, una grada debe distinguir un remate de un gol y una mesa debe oír el cierre aunque alguien puje en el último instante. Son tres pruebas distintas de comprensión. Se pueden hacer con los mismos cuatro participantes del [plan](../plan.md).

Se conserva el catálogo de nueve temas, la síntesis local, las interfaces públicas, los niveles seleccionados, las reglas y los tamaños de grupo. No hay micrófono, grabación de voz, material incorporado de terceros ni dependencia nueva. El diseño se apoya en el estado que ya llega a la pantalla.

## Mezcla y controles

- Activar el sonido con ♫ y abrir el mezclador. Música y efectos siguen siendo independientes. Probar primero con los valores guardados, luego bajar por separado cada control a cero. La música sale por la TV o por el anfitrión si no hay TV. El mando con TV debe mostrar el control musical deshabilitado. Los tonos de los botones pertenecen a la sala.
- Antes, casi todos los títulos entraban al mismo nivel durante toda la acción. Ahora cada juego tiene una curva ligada a su fase, ritmo o avance público. Los coeficientes del análisis multiplican el nivel musical de referencia, que sigue siendo el valor del control dividido por 100 y multiplicado por 0,54. Se conservan 0,75 en sala, 0,22 en cuenta atrás y 0,44 en podio. El máximo de 1,25 queda reservado a finales que ya lo utilizaban.
- Al entrar en conversación la música llega a cero mediante una rampa de 40 ms. Para otras bajadas la constante de tiempo es 60 ms y para recuperaciones es 220 ms. Una constante indica cuánto tarda en recorrer aproximadamente el 63 % del cambio. La música sigue en su posición durante una conversación si ya estaba cargada. El silencio se decide por fase, no se intenta averiguar si alguien está hablando.
- Los efectos ambientales se aplazan si ya hay más de dos fuentes. Se mantienen doce voces máximas en el motor de efectos, contando los ataques programados. Se da prioridad a los cambios de fase, gol, primera línea o bingo y entrega postal. Las variaciones rápidas ordinarias se agrupan. No hay cola de acciones antiguas al reconectar.
- Al cambiar de tema se desvanece la fuente anterior en 220 ms y la nueva entra en 320 ms cuando hay datos. Si tarda la descarga puede quedar una pausa. Una petición reemplazada pierde la capacidad de iniciar audio incluso si ya estaba decodificando. Se reutiliza el último tema decodificado por contexto, también tras silenciar. Ese búfer ocupa memoria mientras la página conserve el contexto. Al perder foco o apagar se paran las fuentes inmediatamente.
- Las muestras breves de golpes se crean una vez por patrón durante la escena. El audio de los impactos utiliza PCM estéreo a 22.050 Hz. El viento y los barridos comparten ruido mono. No hay temporizadores nuevos ni lectura de geometría. El rótulo y el atributo de desactivación del control solo se escriben si cambian.

## Referencias que orientan las decisiones

La [guía de accesibilidad de Xbox sobre audio](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/105) recomienda controles separados cuando la música puede ocultar la voz. En una sala con conversación presencial eso implica conservar ambos deslizadores y retirar el fondo durante las intervenciones. Las instrucciones visuales y la validación del motor siguen siendo necesarias al jugar sin audio.

La [especificación de Web Audio](https://webaudio.github.io/web-audio-api/#dom-audioparam-cancelandholdattime) fundamenta la interrupción de automatizaciones al cambiar de estado. La [referencia de MDN sobre setTargetAtTime](https://developer.mozilla.org/en-US/docs/Web/API/AudioParam/setTargetAtTime) explica cómo interpretar una aproximación exponencial. De ahí la rampa lineal para obtener silencio exacto y el retorno progresivo en el resto. Los tiempos concretos son decisiones de diseño que conviene escuchar con gente.

La [documentación de AudioBufferSourceNode](https://developer.mozilla.org/en-US/docs/Web/API/AudioBufferSourceNode) distingue la fuente de un solo uso del búfer reutilizable. Se aplica a los cascos, el público, el cerrojo, los dados, la sartén, la rueda y los rodillos. Así se evita volver a sintetizar decenas de microimpactos cada vez que se repite una escena.

## Revisión por título

Cada entrada parte del problema anterior, describe la respuesta implementada y propone una prueba con personas. Las pruebas propuestas no se contabilizan como sesiones realizadas. En todos los casos conviene alternar una ronda con música y otra sin ella, manteniendo iguales los efectos.

### Costa, pujas y negociación

**00 · Isla a martillazos.** El oleaje y el cierre dejaban sin respuesta la subida abierta. Ahora una nota breve confirma el precio público, la tormenta entra con un barrido grave y el doble golpe conserva espacio al revelar. Subir y pasar en turnos consecutivos, luego pedir al grupo que distinga el final de una puja del comienzo de la emergencia.

**06 · Festival a oscuras.** La base urbana podía tapar el acorde que describe el tiempo. La puja secreta queda a 0,46 y los tres últimos segundos a 0,26. El acorde de clima se mantiene al revelar. Comparar dos sobres muy distintos y comprobar que el público solo identifica el cambio de fase y el tiempo publicado.

**09 · El último chiringuito.** Compra y venta compartían la misma intensidad. Se reserva 0,78 para vender y 0,42 para el balance del lote. La caja acompaña el cambio de mercado. Reservar un producto y vender en otra oleada, después contar cuántas personas interpretan la caja como confirmación de su propia venta.

**12 · Museo de los horrores.** La caja desafinada tenía que competir con el funk completo. La puja abierta queda a 0,68 y la cerrada a 0,46, ambas descienden al cierre. Alternar las dos modalidades y comprobar que nadie atribuye el motivo de tres notas a un sello concreto.

**15 · Viaje de fin de curso.** El autocar y el ritmo urbano ocupaban el tiempo de dar pistas. Ambos descansan durante la puja y el aviso de parada vuelve al revelar. Probar con dos equipos hablando a la vez y registrar repeticiones de pistas. El destino deseado no participa en la mezcla.

**18 · El piso de los colegas.** El pop podía competir con la defensa oral del piso. Se retira durante la visita, vuelve a 0,28 al votar y deja paso al timbre de dos tonos. Preparar una defensa corta y anotar si el primer voto entra antes de que el grupo entienda que se ha abierto la votación.

**21 · Vestuario imposible.** La grada y la percusión de taquilla compartían la atención con música continua. El cierre baja a 0,26 y la apertura de taquilla se separa de la nueva oferta. Probar dos fichajes de distinto precio. El sonido no debe sugerir la fuerza del fichaje ni el presupuesto de otro participante.

**56 · La isla de oro.** Una subida a menos de 320 ms de la venta podía comerse el martillo. Las subidas se agrupan a 160 ms y la venta entra con prioridad. Los últimos tres segundos ascienden en altura con doble toque final. El precio secreto se ignora hasta la venta. Hacer una puja que prorrogue el reloj, otra a 50 ms de la venta simulada y un sobre sin ofertas. Comprobar que solo hay un cierre por lote y que el aplauso requiere adjudicación.

### Coordinación y acción

**01 · Chiringuito a la deriva.** El cristal de un servicio y el cambio de ola caían sobre un fondo uniforme. La música se retira hasta 0,36 antes de la ola y una buena racha permite 0,79. Servir en el instante de cambio de dirección y preguntar qué se percibió primero. Comprobar también en mono.

**03 · Gol de barrio.** Un pase y un remate próximos podían compartir el bloqueo de 320 ms. Ahora hay 140 ms entre reacciones ordinarias, el gol mantiene prioridad y la música cae a 0,38 durante la pausa. El paneo sigue la posición pública del balón. Encadenar pase, disparo y gol junto a una banda. Medir si se oyen dos contactos y una sola celebración.

**05 · Penalti de farol.** El bajo de estadio seguía alto durante la carrera. Queda a 0,42 en los últimos segundos de decisión y a 0,34 en la animación. El golpe espera la revelación. Alternar amago, parada y omisión, comprobar que el sonido previo no indica dirección y observar si hace falta distinguir mejor un tiro agotado.

**08 · El último ferry.** La bocina marcaba el cambio de viaje pero faltaba una señal para corregir. En la segunda oportunidad suena un descenso corto y el fondo cae a 0,22. Forzar un error compartido y cronometrar cuánto tarda la tripulación en volver a hablar. No se codifica puerta ni cala.

**11 · Misión verbena.** Acortar el plazo cuando todo el mundo contestaba podía producir la nota de fallo antes de resolver. El motivo se dispara al cambiar el intervalo de resultado. La música sube en la ventana de corrección y baja al publicar. Hacer que todos contesten mal y corrijan en los últimos dos segundos. Debe oírse una única resolución.

**14 · Obras a medianoche.** El ralentí y el timbre competían con las teclas durante el trayecto. La música baja a 0,28 al circular y crece a 0,67 en el último tramo del reloj. Probar un enlace fallido seguido de reparación y pedir que distingan el freno del aviso de parada.

**17 · Tándem de feria.** La primera y última sección tenían el mismo pulso. La música pasa por 0,52, 0,76 y 0,94 cuando la primera bici cruza 16 y 27. La campana sigue marcando el relevo. Escalonar la llegada de dos parejas y comprobar que la segunda no confunde el aumento global con su propio cambio de piloto.

**20 · Aduana lunar.** El aviso de código esperaba un salto de seis a uno aunque el contador pasa por cero. Ahora observa el número público de lote. El fondo se repliega durante avisos y crece al tercer lote. Dictar el código con una persona alejada de la TV y verificar que se reconoce el reinicio sin identificar el código por el tono.

**23 · La grúa de peluches.** La música estable enmascaraba el pequeño servo al elevar. Con carga queda a 0,34 y con un plazo de pareja activo alcanza 0,69. Levantar, soltar y completar pareja en dos intentos. Preguntar qué diferencia se oyó entre una entrega y la combinación.

**25 · Vóley de azotea.** Antes el balón cambiaba de timbre pero el intercambio no crecía. El bajo sube a los dos y cinco golpes y vuelve a 0,48 al reiniciar. Encadenar recepción, pase y remate con viento y comprobar si se entiende el ritmo sin perder la llamada de la pareja.

**27 · El flan gigante.** La caída de gelatina apenas abría espacio en la mezcla. El reposo baja a 0,20, el rescate a 0,32 y la recuperación con impulso alcanza 0,90. Inducir una inclinación y alternar rescate y caída. Revisar si la vuelta de la música ayuda a recentrar o llega tarde.

**29 · Patines y pintura.** Una partida entera a intensidad fija restaba contraste al cierre. Se pasa de 0,56 a 0,76 con 25 segundos por jugar y a 0,92 con diez. Los rodillos conservan las salpicaduras. Comparar mesas con muchos cambios de territorio y registrar si la frecuencia de salpicaduras cansa.

**31 · Gran Premio del Paseo.** El ensayo ya tenía el mismo peso que la carrera. Ahora empieza a 0,52 y vuelve a la referencia en salida. Se conserva el final a 1,25 y el motor de la cabeza en TV o del propio coche en móvil. Probar derrape y aceleración sucesivos, revisando si la salida se reconoce aun con sonido bajo.

**32 · Copiloto de feria.** La electrónica acompañaba incluso al dictado. La música se retira hasta la resolución y regresa a 0,65. La campana es idéntica para todas las rutas. Dos parejas deben dictar colores distintos durante un giro y repetir con el móvil anfitrión de otro rol. Registrar órdenes repetidas y fallos de carril.

**33 · Rally de sobremesa.** El encaje de madera no separaba claramente votación de ejecución. La primera queda a 0,29, la elección de marcha a 0,78 y el balance a 0,56. Hacer una votación dividida y comprobar que el grupo cambia de tarea al oír la bisagra sin deducir quién eligió qué.

**34 · Carritos cuesta abajo.** El pitido y la cesta podían quedar detrás del último acelerón musical. La resolución se mantiene a 0,64 incluso dentro del final reforzado. Probar una caja y una barrera consecutivas. Preguntar si el pitido se interpreta como tipo de tramo o como éxito individual.

**35 · Relevo en chanclas.** Los pasos continuaban sobre música intensa mientras se acordaba la ruta. Los cuatro primeros segundos de cada ciclo quedan a 0,32. Después se recupera el pulso y se atenúa en la entrega. Contrastar dos equipos hablando a la vez y contar cuántas veces alguien pide repetir la ruta.

**36 · La última boya.** La espuma perdía relieve en el sprint. Ahora la resolución baja a 0,64 para distinguir rompiente y campana antes del siguiente tramo. Probar salto temprano y salto válido en el mismo obstáculo. La mezcla de sala debe describir la ola común, sin certificar el salto de una persona.

**37 · Camareros de vértigo.** La caída de aceituna competía con el pop. Durante el tropiezo queda a 0,23 y el último servicio se prepara a 0,72. Comparar una caída justo después del segundo vaso con una entrega limpia. Verificar que se oyen los rebotes pequeños con altavoz móvil.

**42 · Paquete urgente.** Una entrega muy rápida podía quedar bloqueada por el vuelo de papel. El sello tiene prioridad cuando aumenta el contador, aunque ya haya otro envío. El fondo baja a 0,26 durante el primer segundo de respuesta. Encadenar entrega y devolución y contar sellos frente al marcador.

### Lectura, memoria y conversación

**02 · El último tren.** La electrónica tenía tanta presencia al leer el panel como al cerrar. Ahora parte de 0,39, sube a 0,58 en los últimos cuatro segundos y llega a 0,64 al publicar. La megafonía distingue el reintento. Comparar un tren acertado y otro con corrección, preguntando si el aviso se confunde con la cuenta atrás de sala.

**04 · Ni de coña.** Las turbinas seguían bajo los dilemas y una señal de embarque abría cada lectura. Se retiran durante la pregunta junto con la música. La pista reaparece al resultado. Leer un dilema largo y registrar si la conversación alcanza la última palabra sin interrupciones.

**07 · El cambio de turno.** La observación del bazar tenía música plena. El estudio queda a 0,29 y la persiana marca el paso al juego. Después rige el reloj de cuatro segundos. Pedir a un grupo nuevo que indique cuándo debe empezar a buscar. Repetir con el mezclador de efectos a cero para revisar la suficiencia de la imagen.

**10 · Marea baja.** El agua y los graves de retirada se superponían a teclas continuas. Se baja el fondo mientras se negocia y se recupera parcialmente en la resolución. Probar dos personas defendiendo calas distintas y verificar que el barrido solo comunica que la noche terminó.

**13 · ¿Antes o después?** La cinta corría sin margen para contrastar fechas. Ahora se mantiene discreta durante la lectura, se intensifica cerca del límite y deja al rebobinado marcar el resultado. Repetir con decisiones opuestas y comprobar que el movimiento sonoro no indica antes ni después.

**16 · El crítico infiltrado.** El funk bajo seguía presente durante coartadas y discusión. Ahora hay silencio musical hasta el resultado. Las copas indican que se puede votar. Probar sin TV con el anfitrión en distintos papeles, buscando si alguien puede identificar un rol por el teléfono.

**19 · La caja del museo.** Cada cerrojo regeneraba sus microimpactos y la música quedaba alta al dictar símbolos. El patrón de latón se reutiliza y el fondo baja a 0,39 durante la lectura. Forzar dos cierres seguidos y comparar si ambas personas reconocen la apertura y siguen oyendo el dictado.

**22 · Un píxel de más.** Las tres notas de cada aumento de detalle podían quedar detrás del tema. Se reserva espacio durante el mosaico y se refuerza el plazo final. Responder antes de la primera mejora y después de la segunda. El motivo debe marcar el detalle público y jamás la corrección del intento.

**24 · El parte del tiempo.** El viento y la pista ocupaban la misma ventana que las instrucciones. La curva de lectura deja el recorrido en primer plano y recupera presencia con las gotas de resolución. Repetir con mapas distintos y comprobar que el paneo de las gotas no se usa como indicación espacial de la ruta.

**26 · Doblaje de saldo.** El proyector podía arrancar sobre una frase. Se limita al resultado y la música espera al mismo momento. La claqueta sigue indicando la apertura del voto. Leer varias líneas seguidas y observar si la claqueta pisa el inicio de la primera. Si ocurre, probar un ataque más corto.

**28 · El dial del grupo.** El fondo acompañaba el razonamiento en voz alta. Ahora desaparece hasta el resultado. El barrido solo toma una nota entera publicada en esa fase. Dar dos objetivos privados extremos y mantener la misma propuesta oral. Comparar las señales antes de revelar.

**30 · La mudanza imposible.** El portón y el diésel competían con las instrucciones de carga. El fondo se mantiene a 0,39 durante la colocación y alcanza 0,58 en los últimos cuatro segundos. El portón marca la resolución a 0,64. Repartir muebles de formas distintas y comprobar si la persona que dicta la última posición se hace entender hasta el cierre.

**38 · De incógnito en la plaza.** El viento y la música suave podían rozar las pistas. Quedan reservados a las persianas de resolución antes de la votación final. Se marca la apertura de la votación con una nota corta. Dar pistas deliberadamente tenues y comprobar si alguien oye un indicio que dependa del puesto secreto.

**39 · ¿Quién lleva el coro?** Ya se atenuaba la música durante el canto, pero el siguiente ciclo podía empezar con una cola musical. La salida comienza a los 19,8 segundos del ciclo anterior, la vuelta espera hasta 8,3 y el voto queda a 0,32. Cantar los tres estribillos y anotar cualquier entrada tardía. El audio desconoce la letra.

**40 · La foto de boda.** El obturador competía con la música mientras se ordenaban los grupos. La preparación queda a 0,35 y la foto a 0,62. Cambiar de pose durante un reenfoque. Verificar que se oye un único obturador en la foto y que el fondo no revela la colocación oculta.

**41 · El director despistado.** La batuta breve perdía definición frente al funk. Entre los segundos 4 y 6,45 del ciclo se despeja la mezcla a 0,18. Los dos gestos mantienen el mismo ataque. Hacer fintas alternas y pedir a quien no mira la pantalla que describa qué puede distinguir.

**43 · Reto o brindis.** La intervención ya tenía protección, pero el aplauso entraba sobre el tema completo. La revelación vuelve a 0,48 y el público reutiliza una muestra. Comparar actuación, copia y pase. La reacción no premia el acierto ni revela el personaje.

**44 · Chistes a quemarropa.** El remate anterior pedía trece fuentes al motor con límite de doce y podía perder parte del platillo. Los dos golpes de caja y el bombo ocupan una sola muestra. Se conservan dos capas de platillo, con tres fuentes en total. Leer un chiste muy corto y otro largo. Verificar que el remate suena al revelar y no al enviar el voto.

**45 · Yo nunca exprés.** El ritmo bajo continuaba sobre la confesión. Se retira durante la ronda activa y vuelve al mostrar el resultado con una octava breve. Probar una abstención y una ronda unánime. El acorde debe ser idéntico y no depender del recuento privado.

### Mesa, precisión y espectáculo

**46 · Ruleta de medianoche.** La rueda sintetizaba todos sus rebotes en cada giro. Ahora conserva el patrón y utiliza el desfase del reloj de partida. La música baja a 0,18 cuando faltan menos de 1,6 segundos de giro. Comparar caída y rebotes con la imagen después de un retardo de red, sin asociar una nota al número ganador.

**47 · Slots de la suerte.** El primer giro y el segundo recalculaban cada contacto. Se reutilizan dos patrones, uno por duración. La retención queda a 0,31 y el giro a 0,68. Probar conservar cero y varias figuras. Confirmar que no hay cambio de volumen según el resultado y que la segunda parada sigue la imagen.

**48 · Veintiuno.** Cada carta pública debía atravesar el swing completo. La banca baja a 0,28 y el resultado vuelve a 0,61. El roce de cartas se guía por la longitud visible de la mano de la casa. Pedir carta en privado y comprobar que el roce común espera al reparto público.

**49 · ¡Al huevo!** El impacto exacto ya lo produce la animación de sala. Se conserva el silencio musical y solo se añade aceite al publicarse la ronda, una vez cerrada la respuesta. Tocar antes, a tiempo y tarde. Contar siete chisporroteos si se reciben las siete revelaciones completas. Comprobar especialmente que el efecto no ofrece un segundo reloj para pulsar.

**50 · Derbi de sofá.** Los cascos consumían seis fuentes por grupo y la cadencia exterior no cambiaba en la recta. Ahora cada grupo ocupa una fuente, el intervalo objetivo pasa de 650 a 490 ms y la muestra se acelera en el sprint. El fondo avanza de 0,40 a 0,78 y a 1. Comparar la percepción de la recta sin mirar la tabla y comprobar que ningún caballo obtiene un motivo especial.

**51 · Bingo a gritos.** Una línea o bingo inmediatamente posterior a la bola podía perder el acorde. Los dos primeros premios tienen prioridad. La música queda a 0,29 en juego y a cero durante la fase final, sin ambiente nuevo de bombo. Cantar al salir una bola y repetir con dos cartones. Distinguir el acorde de primer premio de la validación individual.

**52 · Dados de farol.** Se oían dados al tirar y al comenzar la declaración, lo que podía sugerir otra tirada. Solo rueda el cubilete al tirar. Declaración y apuesta quedan sin música y el golpe breve pasa al destape. Probar una mentira y una verdad consecutivas, verificando que la tirada y el destape no sugieren valores.

**53 · Pose de leyenda.** La secuencia de memoria recibía el mismo empuje que la ejecución. El rock queda a 0,35 en observación, 0,85 en ejecución ordinaria y 0,45 en revelación. El motivo conserva la posición del paso sin codificar la pose. Comparar tres y cinco pasos, atendiendo a si el último se oye antes del golpe de salida.

**54 · Galope estelar.** Cuatro impactos podían ocupar las doce voces. Ahora una muestra por lado reúne las cuatro pisadas y deja sitio a la salida. La selección queda a 0,45 y la carrera libera el tema. Alternar atajo y recuperación y verificar que ambos producen el mismo galope común.

**55 · Duelo de auras.** El rock sonaba pleno al anunciar y al resolver. Ahora baja a 0,35 durante el anuncio y a 0,45 en el choque. La subida final se reserva a la acción. Anunciar el mismo elemento dos veces y cambiar el ataque secreto. La mezcla de sala debe conservar el mismo barrido y la misma caída grave.

## Cómo verificar

Desde la raíz, levantar un servidor dedicado y ejecutar las comprobaciones en otro terminal. La prueba de navegador requiere Chrome instalado y Playwright del proyecto.

```sh
PORT=3312 node server.cjs
node tests/estudio-musica.cjs --node
PORT=3312 node tests/estudio-musica.cjs
```

La primera variante del test reproduce los motores con semilla fija por título, cuatro asientos cuando son admisibles, pasos de 50 ms y lecturas de audio cada 100 ms. Compara los niveles objetivo de TV y anfitrión y las secuencias de creación de fuentes. La cámara sonora de Gran Premio sigue coches diferentes y se excluye de esa segunda comparación. También se ensayan el cierre 50 ms tras una puja, precio oculto, control a cero y ventanas de voz. La segunda variante incluye lo anterior, una partida local de La isla de oro con TV, móvil táctil emulado de 390 × 844 y bot, una puja, y dos pruebas aisladas de señal.

### Resultados observados durante la implementación

- Pasaron 57 juegos en ambas perspectivas. En la pasada de referencia el máximo observado fue de nueve voces y tres búferes sintetizados por partida. Los nodos se liberaron al parar. La prueba imprime por juego el total de fuentes, el máximo simultáneo, los búferes y los cambios musicales. El límite de doce corresponde exclusivamente a los efectos de escena.
- En dos pasadas de la misma prueba, antes y después de agrupar el redoble y el galope del Derbi, Chistes pasó de 96 a 24 fuentes y Derbi de 470 a 116. Son recuentos del simulador durante el desarrollo. No equivalen a porcentajes de ahorro de CPU.
- Chrome renderizó 57 fragmentos estéreo de dos segundos mediante OfflineAudioContext con dos estados públicos por juego. Los picos del canal izquierdo de la pasada de referencia estuvieron entre 0,010 y 0,109 en escala lineal. Esa muestra cubre el primer sonido de cada título. No certifica niveles integrados, ausencia de saturación de toda la mezcla ni que se haya escuchado cada efecto en tiempo real.
- En el bus musical de Chistes el analizador registró señal, cero durante la actuación y señal al revelar. Una conmutación rápida de Azotea a Nitro y vuelta mantuvo señal con una sola decodificación en ese ensayo. El test de sala existente también pasó en memoria omitiendo su línea de capturas. Los nueve MP3 se decodificaron, con duraciones de 51 a 91 segundos y máximos del primer canal entre 0,62 y 0,81.
- No se ejecutó una campaña de escucha en teléfonos físicos, Bluetooth o televisores. El silencio musical tampoco silencia los tonos locales de sala, el arranque, las confirmaciones de mando o un efecto de revelación que esté terminando. No se modifica la latencia de transporte ni se promete sincronía entre altavoces distintos.

### Próximo ensayo recomendado

Reunir cuatro personas y alternar el orden de las rondas con y sin música. Usar primero un solo altavoz de TV, después solo el teléfono anfitrión. Registrar peticiones de repetición en Copiloto, contactos identificados en Gol y cierres omitidos o duplicados en Oro. Preguntar por separado qué se entendió con los ojos en el mando. Si la voz queda tapada, aislar primero los tonos locales de sala. Si el problema es el momento de la señal, comparar el instante del estado público con la imagen antes de subir el volumen.
