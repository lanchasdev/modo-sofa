# Modo Sofá

**57 minijuegos para jugar con amigos en la misma wifi.** Un ordenador abre la sala y los demás entran con el móvil escaneando un QR. Solo el ordenador necesita instalar algo.

![Gran Premio del Paseo en la pantalla compartida](revision/tv-31.jpg)

## Empezar en casa

1. [Descarga el ZIP de Modo Sofá](https://github.com/lanchasdev/modo-sofa/archive/refs/heads/main.zip) y descomprímelo.
2. Instala [Node.js](https://nodejs.org/) versión 22 o superior en el ordenador.
3. En Windows abre **Iniciar Modo Sofa.bat**. En macOS abre **Iniciar Modo Sofa.command**. Si prefieres usar la terminal, abre la carpeta descomprimida y ejecuta estos comandos, también en Linux.

```sh
npm ci --omit=dev
npm start
```

Abre [Modo Sofá en el ordenador](http://localhost:3230) y deja la terminal abierta. La primera instalación requiere internet. Para jugar en la misma red basta con que los móviles puedan conectarse al ordenador. Para jugar sin instalar nada o desde casas diferentes, [aloja el servidor en internet](#alojar-en-internet).

## Alojar en internet

[![Publicar en Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/lanchasdev/modo-sofa)

El archivo `render.yaml` prepara un servicio gratuito de [Render](https://render.com/docs/free) en Fráncfort. Pulsa el botón, entra en tu cuenta y confirma. Al terminar tendrás una dirección HTTPS para abrir en el ordenador o la tele, y el QR funcionará con wifi o datos móviles. Cada cambio en `main` vuelve a publicar el servicio y corta las partidas en curso.

El servicio gratuito se duerme tras 15 minutos sin uso y tarda alrededor de un minuto en despertar. Las salas se guardan en memoria y se pierden al dormirse o reiniciar. Usa una sola instancia, porque cada una tendría sus propias salas.

En otro alojamiento con Node.js 22 y WebSocket, ejecuta `npm ci --omit=dev` y `npm start` con `SOFA_URL` igual a la dirección pública, por ejemplo `SOFA_URL=https://sofa.example.org`. También sirve en Render si añades un dominio propio. Para comprobarlo usa `node tests/nube.cjs`.

## Conectar los mandos

1. Elige un juego y pulsa **Jugar**. En un ordenador conectado a la tele, elige **Usar esta pantalla como tele**. Para jugar sin tele escribe tu nombre y pulsa **Crear sala y jugar**.
2. En casa, conecta todos los dispositivos a la misma wifi. Escanea el QR con la cámara o abre la dirección que aparece bajo él y usa el código de cinco caracteres. Si cambia la IP del ordenador, crea una sala nueva. Algunas redes de invitados aíslan los dispositivos.
3. La pantalla anfitriona y el primer móvil conectado pueden elegir juego, rellenar huecos con bots y empezar. Las pistas y pujas privadas se muestran en el teléfono correspondiente. El botón ♫ activa efectos de sonido en ese dispositivo.
4. Si se desconecta un jugador, un bot ocupa su puesto después de seis segundos. Recarga en la misma pestaña para recuperar el asiento. Elige **Sala** para cancelar una ronda o **Elegir otro juego** al terminar.
5. Deja encendido el ordenador con el servidor en marcha. Ctrl+C en su terminal lo detiene. Las partidas se guardan en memoria y se pierden al reiniciar. No hay cuentas. Quien tenga el código puede entrar en la sala.

## Cuaderno de pruebas

Abre el [estudio de los 57 juegos](revision/estudio/index.html) para comparar cada mando con su tele. El selector reúne la dirección general y quince estudios de diseño, con referencias, mediciones y propuestas para probar en grupo. Las imágenes se leen desde la carpeta de revisión. Para regenerarlo usa Python con Markdown y ejecuta `python3 revision/estudio/compilar.py`. Verifica los enlaces de juego y las imágenes con `node tests/estudio-guia.cjs`.

En la sala, pulsa **Probar mando** antes de empezar. Según el título podrás ensayar palanca y acción, pulsación o reacción. Hay ajustes de sensibilidad, mano y vibración en dispositivos compatibles. La lectura en milisegundos mide la ida y vuelta al servidor. **Estoy listo** avisa al anfitrión de forma opcional. En **La isla de oro** por equipos puedes intercambiar a dos personas de distintas islas antes de empezar.

Con el servidor iniciado, `node tests/estudio-mando.cjs` prueba dos clientes y una tele. Para guardar una nueva medición de mandos sin sustituir el diagnóstico histórico, usa `REPORT=revision/estudio/mandos.json node tests/diagnostico.cjs`. Para comparar rendimiento con otra copia que tenga las dependencias instaladas, ejecuta `BASELINE=/ruta/de/la/copia node tests/rendimiento.cjs`. Los números del texto de dirección corresponden al ensayo de esta revisión.

## Jugar en TV sin cables

Abre **Jugar en TV** en el catálogo. Con el ordenador y la tele en la misma wifi, usa uno de estos métodos.

- En Mac con [AirPlay](https://support.apple.com/es-es/guide/mac-help/mchld7e543a0/mac), abre **Centro de control → Duplicar pantalla** y selecciona la tele.
- Con [Google Cast](https://support.google.com/chromecast/answer/3228332?hl=es), abre el catálogo en Chrome y usa **⋮ → Enviar, guardar y compartir → Enviar…** para compartir la pestaña.
- Si la tele tiene un navegador moderno compatible, también puedes abrir en él la dirección local que muestra la terminal al iniciar el servidor. Guárdala en favoritos si la IP del Mac es estable.

Elige un juego y pulsa **Crear sala con QR**. En la sala, pulsa **⛶ Pantalla completa**. Escanead el QR desde los móviles. El primer jugador puede cambiar el juego e iniciar la partida. Si hay retraso al duplicar, prueba el navegador de la tele.

Para probar el flujo local con el servidor en marcha, ejecuta `node tests/tv-browser.cjs`. La prueba usa Chrome y simula un móvil. La transmisión inalámbrica requiere un receptor real.

## Al terminar una partida suelta

Desde el podio cada persona puede tocar una tarjeta para votar, cambiar de opción o volver a tocarla para retirar el voto. La tele muestra los totales y permite elegir sin sumar un voto. Quien dirige puede confirmar la elección en la tele o con su móvil. Si nadie elige nada, la acción principal propone la revancha. En una copa se mantienen las votaciones con tiempo entre rondas.

Con el servidor iniciado, `node tests/sobremesa.cjs` prueba 401 configuraciones, recarga del mando y cambio de juego. La sala negocia Brotli, gzip o contenido sin comprimir. En partidas con decisiones por turnos puede transmitir solo el reloj entre dos estados idénticos del mismo asiento.

## Modo fiesta

Elige 3, 5, 8 rondas o ∞ en el catálogo, o cambia de modo dentro de la sala. Conserváis el QR y los asientos. Los 12 avatares se eligen al entrar y se recuerdan en el navegador. El campeonato usa juegos competitivos compatibles con el grupo, de 2 a 12 personas. Para cooperativos, elegid partida individual.

Al final de cada ronda, los móviles tienen hasta 18 segundos para votar entre dos juegos. Cuando todos han votado quedan como máximo tres segundos para cambiar de idea. Los bots no votan. Los empates se resuelven al azar y el anfitrión puede adelantar la ronda. Los puestos distintos reciben 5, 3, 2 y 1 punto desde el cuarto. Los empates comparten puesto y un empate general reparte 2 por persona. Volver a la sala termina el campeonato.

Para verificar el campeonato ejecuta `node tests/torneo.cjs`. Con el servidor iniciado, `node tests/torneo-browser.cjs` juega tres rondas en Chrome.

## Subastas en grupo

En [La isla de oro](http://localhost:3230/sala?id=56) cada persona compite por libre o comparte una isla con sus compañeros. El anfitrión elige entre dos, tres o cuatro equipos antes de empezar. Hace falta un mínimo de dos personas por equipo, incluidos bots. Los asientos se reparten por turnos según el orden de entrada.

Cada isla empieza con 30 monedas. Durante doce lotes, solo paga la isla ganadora y el resto recibe dos monedas. Los lotes suman de cuatro a siete puntos y cada trío de comida, viaje y hogar añade seis. El saldo restante no da puntos.

- En directo, todos los miembros pueden subir el precio. No puedes superar a tu propia isla. Si alguien se adelanta, revisa el nuevo precio y pulsa otra vez. Las subidas de última hora prolongan el plazo hasta un máximo de 18 segundos.
- Cada tercer lote se decide con ofertas secretas. Pulsa para ajustar la tuya hasta el cierre. Cuenta la oferta más alta de tu equipo. La prioridad de desempate rota entre las islas.
- Tras cada adjudicación puedes reaccionar una vez. Al cerrar el último lote, el podio compara puntos y muestra colecciones y saldos.

Pruebas con `node tests/oro.cjs` y, con el servidor iniciado, `node tests/oro-browser.cjs`.

## Anime

[Anime](http://localhost:3230/#anime) reúne tres juegos de 72 segundos para 2–12 personas. Pulsa **Jugar los tres** para votar el orden y ver los premios del grupo al terminar.

- En Pose de leyenda memoriza las poses y pulsa los botones en orden. Una serie perfecta suma dos puntos extra.
- En Galope estelar elige atajo, pista u oasis y pulsa Impulso cuando la estrella cruce el centro. El atajo pierde valor si varios lo eligen.
- En Duelo de auras puedes anunciar un elemento y atacar con otro. Una victoria da tres puntos, un farol ganador añade uno y cada victoria desde la segunda consecutiva añade otro.

Activa ♫ en la TV o en el móvil anfitrión para escuchar Cometa. Los mandos tienen efectos locales opcionales. En Gol de barrio la TV repite el tiro durante la pausa del gol si hay suficientes imágenes previas y el movimiento reducido está desactivado.

## Prefiesta y Casino

Entra en [Prefiesta](http://localhost:3230/#prefiesta) o [Casino](http://localhost:3230/#casino). Puedes abrir un juego o pulsar **Jugar los tres**. La sesión empieza con un juego al azar. Después se vota el orden de los otros dos. Se suman puntos por posición y se conserva la sala. Estas categorías solo aparecen si se eligen expresamente.

- Prefiesta admite 3–12 personas. Hay retos con personaje secreto, chistes y un «Yo nunca» con pronósticos. Se puede pasar sin dar explicaciones. Brindar es opcional y no da puntos. La voz se comparte en el salón, sin micrófono.
- Casino admite 2–12 personas. Hay dos sesiones de tres juegos. La primera reúne ruleta europea, slots y veintiuno. La segunda combina Derbi de sofá, Bingo a gritos y Dados de farol. Las fichas son de juego, sin compras ni premios reales. El saldo se reinicia en cada mesa.

### Ruleta de medianoche

Cada persona empieza con 1.000 fichas ficticias. Hay un solo cero. En el móvil elige una ficha y toca el tapete tantas veces como quieras. Deshacer y Borrar permiten corregir antes de confirmar. El importe en mesa se juega al acabar el tiempo. Si no alcanza el mínimo, la diferencia se asigna a rojo o negro al azar. Las fichas no pueden comprarse ni canjearse.

Los retornos incluyen la apuesta. Pleno ×36, caballo ×18, trío o transversal ×12, cuadro ×9, seisena ×6, docena o columna ×3 y simples ×2. El cero solo paga las combinaciones que lo incluyen. Los pagos siguen la [tabla de apuestas de un cero](https://www.casino.es/pdf/ruleta/apuestas-ruleta.pdf).

Reglas propias del torneo. El mínimo sube de 50 a 100, 200, 400 y 800, con el saldo personal como tope. Desde el sexto giro cada participante arriesga todo en una sola apuesta. Quien se queda sin saldo sale y puede seguir mirando. Si todos caen a la vez, si nadie sale en la fase de todo o nada o si se supera el límite de mil millones, hay un giro de desempate entre quienes sigan en juego. Se reparten posiciones espaciadas al azar. La primera en sentido horario desde la bola, incluida su casilla, gana el bote o una ficha si se agotó. La clasificación respeta la ronda de salida y los empates.

## Para revisar

- [Galería de partidas](revision.html) con la tele y el móvil de cada juego. Para regenerar las 114 capturas con el servidor en marcha y Chrome instalado, ejecuta `node tests/galeria.cjs`.
- [Acción](cooperativos.md), [puzles](puzles.md), [subastas](subastas.md) y [fiesta y carreras](fiesta.md) contienen las referencias y propuestas originales. Las instrucciones en la partida son las vigentes. Los bots de pruebas sociales simulan elecciones y no participan en conversaciones.
- Genera el catálogo portátil con `python3 empaquetar.py`. El archivo Modo-Sofa.html contiene las portadas y las capturas. Los botones de juego necesitan el servidor en el ordenador. Para las pruebas de desarrollo instala las dependencias completas con `npm ci`.
- `npm test` comprueba la simulación de 57 juegos y 401 combinaciones de tamaño de grupo. Las pruebas adicionales se ejecutan con `node tests/accion.cjs`, `node tests/puzles.cjs` y `node tests/fiesta.cjs`.

## Usar el móvil como mando

Con una TV conectada, los juegos de acción compatibles muestran los controles en el teléfono. **Ver tablero** recupera el escenario. Sin TV se inicia con el escenario visible. En horizontal, la palanca y los botones quedan a ambos lados. En fútbol puedes moverte en diagonal y pasar con otro dedo. Los puzles y las subastas conservan las pistas y las elecciones privadas.

En los juegos con palanca, pulsa **Palanca I** o **Palanca D** para cambiarla de lado. El navegador recuerda tu preferencia. Con **♫** activo oirás efectos distintos al chutar, acelerar, pujar o confirmar una respuesta.

**Inclinación** se ofrece en Gran Premio del Paseo, Carritos cuesta abajo, La última boya, El flan gigante y Camareros de vértigo. Mantén la posición inicial al activarla. Pulsa **Centrar** tras cambiar de postura. Los controles táctiles siguen disponibles.

Para el sensor, el navegador del móvil debe confiar en la conexión HTTPS. El QR HTTP de la red local funciona con tacto. Si dispones de un certificado válido para el nombre local que resuelve el móvil, puedes arrancar otro servidor HTTPS desde la carpeta del proyecto. Sustituye el dominio y las dos rutas por los tuyos. La clave y el certificado deben permanecer fuera del proyecto.

```sh
SOFA_HOST=sofa.example.org SOFA_CERT=/ruta/certificado.pem SOFA_KEY=/ruta/clave.pem PORT=3443 node server.cjs
```

Abre la dirección HTTPS que imprime el servidor y usa el QR de esa sala. Cada servidor mantiene salas independientes. El móvil puede pedir permiso de movimiento. Si lo deniegas, puedes seguir con el mando táctil.
