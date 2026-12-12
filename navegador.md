# Una sala para toda la noche

## Qué tomar de cada plataforma

| Referencia | Qué merece una prueba | Decisión para el salón |
|---|---|---|
| [Playus · Minijuegos Arena](https://play.google.com/store/apps/details?gl=es&hl=es&id=club.playus) | Reto diario de un minuto, intentos limitados y clasificación por temporadas | Comprimir una temporada en una noche. Cinco pruebas, una corona y revancha. Dejar el reto diario para cuando el grupo esté separado. |
| [Iron Thumbs](https://ironthumbs.com/) | Entrada por QR o código y huecos cubiertos por bots | Mantener la sala al cambiar de juego. Mostrar cuántos faltan para empezar y ofrecer juegos aptos para los presentes. |
| [yooo.games](https://yooo.games/) | Alterna dibujo, preguntas y gestos sobre una pantalla compartida | Cambiar el mando en cada prueba. Un ensayo de cinco segundos enseña el gesto. |
| [Poyo](https://poyo.tv/party-games) | Explica cómo conectar distintas pantallas, incluido portátil por HDMI | Dar dos rutas claras. Navegador de la tele para juegos tranquilos y portátil por HDMI como opción de referencia para acción. |
| [AirConsole](https://developers.airconsole.com/quick-start) | Separa pantalla y controlador. Su [lista de pruebas](https://developers.airconsole.com/airconsole-checklist) contempla redes inestables | El anfitrión elige desde el móvil. Nadie vuelve a usar el mando de la tele después de abrir la sala. |

Son referencias documentales. No hemos medido su rendimiento ni probado sus catálogos con dispositivos reales.

## Cómo cabe un mundo grande en una pestaña

- **Ejecución local por partes.** En su [estudio sobre San Andreas](https://teozeng.dev/blogs/2026/10/09/porting-san-andreas-to-a-browser-tab.html), Teo describe un mundo de 900 MB dividido en 1.943 fragmentos. Procesos en segundo plano descargan, guardan y descomprimen las zonas necesarias. Usa Three.js para dibujar y física en WebAssembly. Para nosotros, la unidad de carga puede ser una ronda entera. Mientras se vota, se descarga el escenario elegido. La portada solo necesita miniaturas.
- **Vídeo desde la nube.** Un equipo remoto ejecuta el juego y transmite la imagen. [GeForce NOW](https://www.nvidia.com/en-us/geforce-now/system-reqs/) indica 25 Mbps para 1080p a 60 FPS. Es una forma de reducir el trabajo del dispositivo que añade costes de servidor y dependencia de la conexión. Aquí podemos ahorrarnos el vídeo.
- **Escena pequeña dibujada una vez.** Es la opción que probaría. Una cancha fija, seis personajes y una pelota. La tele o el portátil dibuja la acción. Cada móvil solo carga botones, pistas privadas o cartas. Reservaría el 3D para un circuito corto con cámara fija si las pruebas salen bien.

## Primer diseño técnico

1. **Entrada.** La pantalla abre una sala temporal. El QR lleva a una URL HTTPS con el código ya incluido. También aparecen una dirección corta y el código para entrar a mano. Cada amigo elige apodo y símbolo. El QR permanece accesible al volver al vestíbulo.
2. **Mensajes.** Móviles y pantalla se conectan a un servidor de salas mediante [WebSocket](https://developer.mozilla.org/en-US/docs/Web/API/WebSocket). El servidor arbitra pujas, respuestas, saldos y desempates. Envía a la tele solo información pública. Una puja puede cambiarse hasta el cierre y el móvil confirma la última cantidad aceptada.
3. **Acción.** Para el primer partido local, la pantalla simula la pelota y los personajes. El servidor reenvía cambios de dirección y pulsaciones. Enviar el último estado periódicamente, soltar los mandos al desconectar y descartar entradas antiguas evita que un jugador se quede corriendo. Si la red va mal, probar pases asistidos o decisiones simultáneas por turnos.
4. **Gráficos.** HTML y CSS para mandos y concursos. Canvas 2D para la primera cancha. Si aumenta el detalle, [PixiJS](https://pixijs.com/8.x/guides/concepts/performance-tips) permite agrupar dibujos y reutilizar texturas. Seguir la [guía de carga de PlayCanvas](https://developer.playcanvas.com/user-manual/optimization/load-time/) y aplazar música, fondos y efectos que aún no se ven.
5. **Continuidad.** Guardar una credencial temporal por jugador para recuperar asiento al volver del bloqueo. Si se pierde la pantalla, pausar la ronda y restaurar el último punto de control. Evitar que el color sea la única forma de identificar a alguien.

## Qué medir antes de prometer fluidez

Objetivos iniciales, pendientes de medir. Probar con dos, cuatro y ocho móviles, mezclando iPhone, Android económico, wifi y datos móviles.

| Prueba | Criterio propuesto | Si falla |
|---|---|---|
| Escanear con caché vacía | Mando interactivo en 3 s desde abrir el enlace con buena conexión y menos de 250 KB comprimidos | Quitar fuentes, imágenes y librerías del mando |
| Ocho pujas al cierre | Una adjudicación, ningún saldo negativo y acuse en cada móvil | Revisar reloj del servidor, orden y duplicados |
| Bloquear 10 s y volver | Mismo asiento, saldo y equipo | Restaurar estado antes de aceptar botones |
| Partido de 90 s | 60 fps en portátil, 30 estables en TV compatible. 95 de cada 100 toques visibles en menos de 120 ms | Medir con vídeo a cámara lenta, bajar resolución y separar retraso de red y de pantalla. Evitar duplicación inalámbrica en acción |
| Jugar sin mirar abajo | Tras el ensayo, cada persona puede pasar y tirar mirando el campo | Ampliar áreas táctiles y reducir botones |

## Una noche piloto de unos quince minutos

Abrir con una prueba de memoria de 60 s para comprobar la conexión. Seguir con tres minutos de cooperación, seis de pujas y dos partidos de 90 s. Reservar dos minutos para cambios y podio. Para dos personas, alternar duelo y reto conjunto. Con seis, formar dos tríos para el fútbol. Con ocho, elegir una prueba en la que todos participen. Las rondas cooperativas desbloquean una celebración común y las competitivas dan puntos por posición. Preguntar al terminar qué repetirían sin tener que volver a explicar las reglas.
