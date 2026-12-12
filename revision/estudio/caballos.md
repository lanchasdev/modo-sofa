# 54 · Galope estelar

## Decisión de producto

Mantener seis decisiones de ocho segundos, cada una seguida por cuatro segundos de carrera. El interés está en anticipar qué harán los demás y acertar el impulso mientras aún se puede cambiar de ruta. A los 72 segundos gana quien acumula más metros. Siguen jugando de 2 a 12 personas. No cambian los bots, el arbitraje, los puntos ni las acciones de red. Se añade al estado privado la posición de la estrella aceptada por el servidor, para poder reconstruir el resultado visual de la pulsación.

**Recomendación de ficha**. «Elige una ruta en secreto y pulsa Impulso cuando la estrella cruce el +8. El atajo da 32 m si vas solo y 13 si coincidís. Gana quien sume más metros en seis tramos». La ficha existente sugiere evitar la ruta más concurrida. Eso puede llevar al grupo a evitar Pista u Oasis, donde coincidir no resta nada. La corrección es editorial y se deja para quien mantiene el catálogo.

El [plan de revisión](../plan.html) destaca el control en horizontal y la identificación de los rivales que coincidieron. El [protocolo común](../plan.md) pide mantener las zonas de toque estables y distinguir una acción enviada de la aceptada. El criterio que aplicaría en la primera sesión es que alguien que haya ganado 21 m pueda explicar, antes de la siguiente elección, que acertó el impulso y perdió la ventaja de ir solo.

## Antes y después

| Problema observado | Cambio aplicado | Cómo comprobarlo |
|---|---|---|
| A 740 × 360 el botón medía 40 px de alto. Las rutas y la precisión se apilaban juntas. | En apaisado el pulgar izquierdo elige debajo de la carrera. El derecho tiene su propia zona con mensaje, barra y un botón de 72 px. | Alternar Atajo y Oasis con la izquierda. Con la derecha pulsar solo una vez. Cambiar a Pista después y comprobar que el acierto se conserva. |
| La barra dependía del color y seguía moviéndose después del toque. | Cinco franjas con cifras, estrella, dos muescas y un resultado escrito. La estrella se detiene en la posición que puntuó. | Probar centro, flanco y extremo. La cifra central sigue visible entre las muescas. |
| «Tapón» podía confundirse con un fallo de precisión. | La llegada muestra 13 en vez de 32, identifica a los demás por dorsal y nombre y desglosa ruta, impulso y aura. Para grupos grandes se enumeran todos los dorsales. | Hacer coincidir a dos personas en Atajo, una con +8 y otra con +0. Deben identificar el mismo incidente y ganancias distintas. |
| El móvil mostraba hasta tres corredores. Podía faltar precisamente el rival del atajo. | La lista de coincidencias se obtiene de todos los corredores tras el cierre, independiente de los carriles visibles. | El asiento 1 ve al 4 en el mensaje aunque no aparezca en sus tres calles. |
| El reconocimiento del caballo dependía sobre todo del color. Las patas giraban como piezas rígidas. | Dorsal fijo, nombre, seis pelajes y doce equipaciones. Cadera, hombro y parte inferior de cada extremidad cambian de ángulo con fases diferentes. | Comparar siluetas de apoyo y suspensión. Seguir un dorsal entre dos tramos. |
| El SVG contenía cientos de nodos y cambiaba en cada mensaje. | Un lienzo persistente, un fondo fuera del documento por tramo y trazados reutilizables. La interfaz táctil sigue siendo HTML. | Contar descendientes de .ga y verificar identidad del lienzo durante la carrera. |

## Economía de la carrera

El tráfico solo modifica la base del atajo. Una base de 13 ya contiene la diferencia de 19 con el máximo. Restar otros 19 sería cobrar dos veces la coincidencia. El detalle del móvil muestra los tres sumandos que realmente pagan.

| Situación | Base | Impulso | Aura gastada | Ganancia |
|---|---:|---:|---:|---:|
| Atajo libre, sin cargas | 32 | 8 | 0 | 40 |
| Atajo compartido, sin cargas | 13 | 8 | 0 | 21 |
| Atajo compartido, con carga | 13 | 4 | 7 | 24 |
| Pista con carga | 20 | 0 | 7 | 27 |
| Oasis con acierto central | 16 | 8 | 0 | 24 |
| Sin elección | 5 | 0 | 0 | 5 |

Con idéntica precisión y aura disponible, el valor esperado del atajo es 13 + 19 × probabilidad de ir solo. Iguala a Pista cuando esa probabilidad llega a 7/19, aproximadamente 37 %. Es un umbral para analizar decisiones después de jugar. Mostrar ocupación en directo destruiría la incertidumbre. Durante la elección la TV solo anuncia cuántas personas eligieron, y cada asiento recibe su propia decisión.

Oasis restablece dos cargas. Repetir Oasis no acumula cuatro. Una elección sin ruta no consume carga. Partiendo sin aura, Oasis y dos Pistas suman 70 frente a 60 de tres Pistas, sin contar impulso. En el quinto tramo aún se puede recuperar la inversión con una Pista de 27. En el sexto, 16 queda por debajo de los 20 seguros y ya no hay ocasión de consumir la recarga. El mando indica el uso restante y mantiene las tres opciones en su sitio. Cuando hay aura, las tarjetas ya incluyen los siete metros en ambos valores de Atajo y en Pista. Al revelar, el desglose vuelve a la base para sumar cada componente una sola vez.

## Dirección visual, movimiento y sonido

La carrera se plantea como una retransmisión de un oeste celeste. El horizonte cambia desde ámbar y violeta hasta azul nocturno. Un sol anillado, la tormenta, el arco de roca, el eclipse, las dunas luminosas y la estrella final distinguen los tramos. Hay estratos en las mesetas, cactus en silueta, arena moteada, marcas de distancia y damero. La franja de título tiene un degradado oscuro para que los nombres no dependan del brillo del cielo. El jinete grande sigue al jugador local o al líder de la TV. Los dorsales mantienen su calle en la TV, repartida en dos columnas por encima de seis participantes.

Cada par de patas interpola ocho posturas de dos articulaciones. Se desplazan la cabeza, la cola, el pañuelo y el cuerpo del jinete. El ciclo se acelera durante el avance de 2,65 segundos. La última parte de los cuatro segundos deja leer las distancias. El polvo sale por detrás, la estela dorada distingue el acierto central y los destellos turquesa acompañan al aura. La distancia dibujada es relativa al líder y a los tramos restantes. La referencia exacta son los metros. Durante el avance el contador del carril anima la distancia, mientras la tarjeta ya permite leer el total adjudicado.

Se mantiene la mezcla de la sala y su cadencia de cascos durante la carrera. Todas las rutas conservan la misma confirmación acústica. No se crea otro contexto de audio. Con movimiento reducido se omiten el desplazamiento ambiental, el ciclo de los caballos y la interpolación de distancia. La estrella permanece en movimiento hasta el toque porque ese desplazamiento constituye la prueba.

## Control y rendimiento

Las rutas y el impulso aprovechan la acción rápida de la sala en el contacto inicial. El estilo activo confirma el contacto local. El estado pulsado de ruta y el bloqueo con cifra de impulso requieren el mensaje del servidor. Una segunda acción de impulso no altera el acierto. Los identificadores llevan el número del tramo. No se aceptan órdenes del tramo anterior ni acciones a partir del segundo ocho.

Una pasada completa dura 1,6 s. El centro ocupa el 31 % del ancho, unos 496 ms por pasada. Las franjas laterales de cuatro metros ocupan 15,5 % cada una. La animación de la estrella avanza entre mensajes durante un máximo de 50 ms según el reloj recibido. Esto suaviza el movimiento sin aceptar tiempos enviados por el cliente. No corrige la latencia de ida y vuelta. El servidor guarda la posición en la elección privada y el control la vuelve a mostrar al recibir confirmación.

El fondo se construye al cambiar de tramo o geometría. El lienzo visible conserva dimensiones internas acotadas y las adapta al espacio por CSS. Los trazados compartidos se guardan por geometría fija. La escena ordinaria limita la frecuencia de dibujo mediante una separación mínima de 30 ms, independiente de la estrella. Los fotogramas cesan si se interrumpe el flujo de mensajes. Se liberan las referencias de dibujo al salir del juego. No se incorporan descargas ni dependencias.

## Referencias profesionales

- [Pocket Card Jockey, ficha oficial de Nintendo](https://www.nintendo.com/us/store/products/pocket-card-jockey-ride-on-switch/). La alternancia entre una acción sencilla y su efecto en carrera sirve para evaluar si el resultado cuenta lo que hizo la persona. Aquí el reto es elegir en secreto y acertar el paso de la estrella.
- [Animal Locomotion, estudio de Annie G. por Muybridge, Library of Congress](https://www.loc.gov/item/2006691786/). La secuencia de dieciséis fotografías permite revisar el orden de los apoyos y la diferencia entre recoger y extender las extremidades. La animación es una interpretación estilizada propia. No se utilizan fotografías ni fotogramas de terceros.
- [Xbox Accessibility Guideline 103 de Microsoft](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/103). Aplicación de señales redundantes mediante dorsal, texto, formas y cantidades. El sonido no es necesario para identificar tráfico o impulso. Queda por probar una alternativa de precisión sin seguimiento visual.

## Evidencia y reproducción

Desde la raíz, iniciar un servidor local propio y ejecutar las otras dos órdenes en otra terminal. Detener después solo ese proceso.

```sh
PORT=3307 node server.cjs
node tests/galope.cjs
PORT=3307 LIVE=1 node tests/estudio-caballos.cjs
```

Chrome 158.0.8127.108 con Playwright. La primera prueba de Node recorre tamaños de dos a doce y las seis rondas, con bots, privacidad, acciones caducadas, aura y colisiones. La nueva prueba comprueba cinco posiciones de estrella, consumo de cargas, doce participantes coincidentes y la ausencia de posiciones privadas en la TV. Inyecta estados en la sala para repetir casos concretos, toca controles, verifica el número de mensajes de acción, comprueba los seis escenarios y compara fotogramas en memoria. No escribe capturas. Con LIVE=1 añade una sala real con TV, móvil horizontal y un bot.

| Pantalla CSS | Asientos | Tamaño de Impulso | Nodos dentro de .ga en elección | p95 entre callbacks de animación |
|---|---:|---:|---:|---:|
| 320 × 568 | 4 | 285 × 57 | 32 | 17 ms |
| 390 × 844 | 4 | 341 × 57 | 32 | 17 ms |
| 568 × 320 | 4 | 233 × 64 | 32 | 17 ms |
| 740 × 360 | 4 | 310 × 72 | 32 | 18 ms |
| TV 1280 × 720 | 12 | Sin botones | 6 | 18 ms |

La medición previa daba 262 descendientes en el móvil y 665 en TV. En 80 mensajes sintéticos, el percentil 95 del manejador síncrono pasó de 0,7–1 ms en móvil y 3,3 ms en TV a aproximadamente 0,1 ms. Durante el trabajo también cambió la optimización compartida de la sala. El tiempo del manejador excluye el dibujo diferido. La última columna mide 32 intervalos de requestAnimationFrame en Chrome de escritorio, no la frecuencia de repintado del caballo ni la latencia de un teléfono. Estos datos permiten detectar trabajo excesivo en el documento, sin atribuir toda la diferencia a un único cambio.

En la sala WebSocket real el toque central en Oasis produjo 16 + 8 = 24 y dos cargas. Pista sin impulso añadió 20 + 7 = 27. El total alcanzó 51 y quedó una carga. En el ensayo controlado, el primer asiento vio al cuarto, Nico, identificado en el tapón y un impulso de +8. En las pruebas de movimiento el lienzo conservó su identidad, cambió al correr y permaneció estático entre dos lecturas del mismo tramo con movimiento reducido.

## Experimentos siguientes

1. **Comprensión sin explicación**. Alternar dos grupos de cuatro con y sin TV. Forzar en el ensayo un atajo compartido con +8. Preguntar por separado con quién coincidieron y de dónde salieron los metros. Objetivo propuesto de ocho respuestas correctas de cada diez. Si falla el cálculo, mantener la suma un segundo más en el siguiente selector antes de tocar las reglas.
2. **Horizontal físico**. Probar veinte pulsaciones por persona con iPhone pequeño y Android grande, alternando la mano que sostiene el móvil. Medir toques fallidos, cambio involuntario de ruta y retraso entre contacto y aceptación. Revisar área segura de la barra de gestos, giros y reconexión de tres segundos. La emulación no valida ergonomía.
3. **Latencia**. Introducir retardos de 40, 100 y 180 ms en un ensayo controlado. Comparar la franja vista al pulsar con la aceptada. Si más de uno de cada diez toques centrales cae fuera, ensayar otro mecanismo de sincronización con límites en servidor. No cambiar la ventana de puntuación sin comparación.
4. **Doce dorsales a distancia**. A tres metros de una TV, pedir a cada persona que localice su calle y reconozca al rival del tapón. Si falla la lectura, probar más ancho de pista en TV y abreviar los nombres antes de reducir cuerpos de letra. Registrar temperatura y tiempo de fotograma durante cinco partidas en un móvil de gama baja.
