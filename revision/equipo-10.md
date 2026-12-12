# Equipo 10 · Sonido de Modo Sofá

Entrego sonido.js y este informe. El coordinador debe servir y cargar el script e invocar sonido.update(ctx,g,p,phase) con el audio activo y sonido.stop() al silenciar, salir o desconectar. Probé actualización y silencio en Chrome con integración temporal en memoria.

Los referentes son sonidos cotidianos e instrumentos de cada escenario. Todo se sintetiza localmente con Web Audio, sin muestras externas. Se respetan los sonidos existentes de la sala. Los mandos atenúan el ambiente al 65 % y los acentos al 80 % respecto de la TV. La primera textura espera 550 ms. Hay un máximo de 12 fuentes, 320 ms entre reacciones y ningún temporizador. Cada fuente desconecta su cadena al terminar. Al parar también se cancelan las entradas pendientes y se libera el búfer.

### Juegos 0–14

- 0 Isla a martillazos. Espuma de costa y golpe de mazo de madera al cerrar el lote.
- 1 Chiringuito a la deriva. Cocina costera con ola panorámica según la dirección y tintineo de vajilla al servir.
- 2 El último tren. Juntas de raíl, megafonía de estación al reintentar o cambiar de ronda y aire de frenos al resolver.
- 3 Gol de barrio. Ambiente de pista, silbido al habilitar el doble y grada al marcar.
- 4 Ni de coña. Turbina al ralentí, señal de cabina al cambiar de ronda y despegue al publicar el recuento.
- 5 Penalti de farol. Latido, golpe y grada sincronizados con la animación pública del tiro.
- 6 Festival a oscuras. Bajo sincopado y acordes al revelar ofertas según el parte público.
- 7 El cambio de turno. Murmullo de mercado y persiana al pasar de memorizar a adivinar.
- 8 El último ferry. Motor marino, bocina al cambiar de ronda y campana al embarcar pasajeros.
- 9 El último chiringuito. Guitarra de terraza, percusión al adjudicar y caja al pasar a las ventas o cambiar de oleada.
- 10 Marea baja. Chapoteo entre rocas y descenso grave al inundarse una cala.
- 11 Misión verbena. Palmas a contratiempo y respuesta de metales según el resultado de la escena.
- 12 Museo de los horrores. Cristal frotado y caja de música desafinada al mostrar la adjudicación.
- 13 ¿Antes o después? Siseo de cinta, fluctuación de tono, rebobinado y mecanismo del casete al cambiar de fase.
- 14 Obras a medianoche. Motor nocturno, freno neumático y timbre al alcanzar la parada.

### Juegos 15–28

- 15 · Viaje de fin de curso. Rodadura de autocar y aviso de parada al revelar cada lote.
- 16 · El crítico infiltrado. Contrabajo de jazz y tintineo de copas al abrir la votación.
- 17 · Tándem de feria. Trinquete, campanilla de banderín y señal distinta al comenzar la segunda vuelta.
- 18 · El piso de los colegas. Teclado eléctrico, pestillo al resolver la puja y timbre para la votación.
- 19 · La caja del museo. Resonancia de piedra, cerrojo de latón y quinta al abrir la vitrina.
- 20 · Aduana lunar. Radio orbital, barridos de entrega y desvío, cambio de tanda sin leer el código.
- 21 · Vestuario imposible. Grada lejana y doble golpe de taquilla al revelar el fichaje.
- 22 · Un píxel de más. Secuenciador retro que sube de registro al ganar resolución.
- 23 · La grúa de peluches. Servomotor al recoger, caja de música al entregar y arpegio para cada pareja.
- 24 · El parte del tiempo. Ráfagas estéreo y gotas al mostrar el recorrido de la nube.
- 25 · Vóley de azotea. Tela al viento y golpe hueco según el vuelo, con aire extra en el globo.
- 26 · Doblaje de saldo. Proyector de cine, claqueta al votar y caída de tono de caricatura al revelar.
- 27 · El flan gigante. Pizzicato, rebote de gelatina, caída y campanillas en cada nuevo mantel.
- 28 · El dial del grupo. Bajo de karaoke y barrido afinado a la puntuación del protagonista solo tras publicarse.

### Juegos 29–42

- 29 Patines y pintura. Ruedas sobre juntas y salpicaduras por tramos de cobertura.
- 30 La mudanza imposible. Diésel y cierre del portón al ver la carga.
- 31 Gran Premio del Paseo. Motor según velocidad, derrape, turbo y salida del ensayo. La TV sigue al líder y el mando al coche propio.
- 32 Copiloto de feria. Organillo y campana al cruzar el control, independientes del farolillo.
- 33 Rally de sobremesa. Madera, doble encaje al colocar el tramo y rodadura al resolver.
- 34 Carritos cuesta abajo. Traqueteo de cesta y compra o lector al cruzar.
- 35 Relevo en chanclas. Pisadas alternas sobre arena y palmada al resolver el relevo.
- 36 La última boya. Estela estéreo, campana de boya y espuma al romper la ola.
- 37 Camareros de vértigo. Cristal resonante, rebote de aceituna y tintineo de servicio.
- 38 De incógnito en la plaza. Palomas, persianas de cierre y campanada de votación.
- 39 ¿Quién lleva el coro? Acorde sin palabras antes del canto y señal para votar. No utiliza las frases.
- 40 La foto de boda. Armónicos y doble cortinilla en el instante del flash.
- 41 El director despistado. Cuerdas graves y golpe de batuta idéntico para ambos gestos.
- 42 Paquete urgente. Papel, vuelo, devolución y sello de entrega, sin consultar la condición.

### Verificación

- Sintaxis validada con Node. Simulación de 86 partidas con motores locales, bots y estados para TV y asiento 0. Las 43 escenas reaccionaron en ambos modos. Con reloj y nodos simulados se midieron 106 300 actualizaciones en 76,5 ms de lógica de audio, 1 031 motivos reactivos, hasta ocho fuentes simultáneas y cero nodos tras parar. La medición excluye el procesamiento de audio real.
- Chrome con OfflineAudioContext. Se renderizaron dos segundos de cada ambiente inicial a 24 kHz en estéreo. Los 43 generaron señal y los picos del canal izquierdo quedaron entre 0,010 y 0,040 en esa ejecución. Tras dos llamadas sucesivas a stop no quedaron nodos conectados.
- Chrome con la sala local y WebSocket en 375 × 720. Partida de Gran Premio con bots y acelerador mantenido. El tablero cambió en movimiento, hubo dos fuentes activas, cero al silenciar y cero al dejar terminar la textura tras reactivar.
- Las pruebas midieron señal y ciclo de vida. No se realizó escucha comparativa en altavoces físicos ni una partida manual por cada juego.
