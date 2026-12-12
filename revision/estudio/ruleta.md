# 46 · Ruleta de medianoche

## Decisión

Mantener la ruleta europea de un cero y separar dos tareas de la partida. En el teléfono importa saber qué se acaba de poner, cuánto falta y qué se va a confirmar. En la pantalla común importa seguir la bola y reconocer en qué número terminó, incluso desde el sofá. El corte entre ambas tareas es el cierre de apuestas. La interfaz cambia en ese momento sin pedir otro gesto.

La ficha de catálogo puede conservar las reglas y el intervalo de 2 a 12 personas. Siguen disponibles las 157 apuestas con los mismos códigos, multiplicadores y coberturas. Se mantienen las 1.000 fichas ficticias iniciales, los mínimos progresivos, el límite de 80 colocaciones manuales, el cierre automático, la apuesta única desde el sexto giro, el desempate y el pronóstico opcional cuando se queda fuera. La nueva pestaña Pleno usa el valor de navegación 5. El valor 0 abre Rápidas. Las acciones de apuesta y liquidación mantienen su significado. Conviene servir cliente y motor de la misma versión para que ambos reconozcan la pestaña nueva.

## Punto de partida y diagnóstico

La fila 46 de [la revisión de mandos](../plan.html) recogía 93 segundos de mediana en partidas de bots, con extremos de 68 y 106 segundos. Esa variación describe el motor. No dice cuánto cuesta localizar un caballo ni si se entiende el mínimo. El [plan de juego](../plan.md) propone probar una jugada básica a 320 píxeles sin desplazar el documento.

| Tamaño | Riesgo anterior recogido en el plan | Comprobación tras el cambio |
| --- | --- | --- |
| 320 × 568 | Alguna ficha menor de 44 px y destinos fuera de la vista | Seis simples, seis fichas, seis familias y las tres acciones dentro del área visible. |
| 390 × 844 | Destinos por debajo de la pantalla | Simples y las dos filas de docenas y columnas juntas en Rápidas. |
| 740 × 360 | Familias y destinos bajo el pliegue | Caja a izquierda y selección a derecha. Las seis simples quedan visibles. |
| 568 × 320 | Tamaño adicional de estrés | La misma secuencia funciona con la caja y el selector en paralelo. |

El diagnóstico original cuenta cualquier destino que quede bajo el borde, incluso si es deliberadamente desplazable. La nueva prueba exige que las seis simples sean visibles a la vez y que todas las combinaciones sean alcanzables. Las filas secundarias aún pueden quedar bajo el borde del tapete. Medir ambas cosas por separado evita confundir la cantidad de opciones con un fallo de alcance.

Antes se intercalaban el bloque de simples, las familias, la rejilla de números y las docenas al fondo del documento. Consultar una columna obligaba a atravesar la rejilla. El recibo completo también quedaba al final. Para corregir una colocación era necesario recordar la última pulsación o buscarla. La caja perdía su posición fija en paisaje. El botón de ficha se definía con 44 px, pero la anchura disponible y el máximo heredado podían encogerlo.

## Recorrido del mando

1. **Elegir ficha.** El importe preseleccionado y la cantidad efectiva del primer toque aparecen juntos. Todo tiene forma cuadrada y color propio para distinguirlo de los cinco discos. El saldo disponible se presenta junto al total colocado y el mínimo real del asiento, incluido el caso de saldo menor que el mínimo general.
2. **Tocar una casilla.** Simples abre con rangos, paridad y colores. Docenas y columnas reúne seis apuestas en su propia pestaña desde la segunda revisión. Pleno incluye el cero en una franja propia. Caballo, Trío, Cuadro y Seisena muestran los números que cubren. Una indicación con flecha facilita descubrir el desplazamiento interior. La cabecera distingue la devolución bruta, que incluye la ficha, de la ganancia neta del resultado.
3. **Revisar.** El estado de pulsación es inmediato. Al recibir el estado del servidor aparecen la última colocación, su importe y la suma sobre cada destino. El resumen tiene un área de estado accesible. Al cambiar de familia se conserva la cartera. El recibo bajo los controles permite revisar todas las entradas en orden. La privacidad durante la elección sigue dependiendo del estado público filtrado por asiento.
4. **Corregir.** Deshacer retira una sola entrada, incluso si se repitió el mismo destino. Borrar vacía la cartera. Ambos se desactivan en vacío. Al agotarse el saldo o llegar a las 80 entradas se bloquean las casillas. Sigue siendo posible corregir o confirmar. La caja no se mueve al recorrer los últimos caballos.
5. **Confirmar.** Si se han colocado 5 fichas en el primer giro, el botón indica que faltan 45 y el aviso especifica que se añadirán al rojo o al negro al azar al cierre. Con el mínimo cubierto se muestra el total confirmable y desaparece la advertencia de aportación adicional. Confirmar cierra el asiento. El cronómetro de sala sigue marcando el tiempo. Los efectos de ficha y confirmación siguen empleando el audio común, sin revelar el destino de una apuesta privada.

Como coste de esta decisión, un pleno requiere elegir antes su familia. La alternativa de mostrar los 37 números de entrada alargaba la búsqueda de las opciones frecuentes. Mediría cuántas personas llegan al cero sin ayuda antes de decidir si merece un acceso directo. La etiqueta de columnas aún exige conocer el orden del tapete. La guía bajo el marcador explica la secuencia.

## Dirección de la rueda y coste

Se conserva la madera oscura, el latón y el paño verde. Una estela de ocho segmentos con anchura y opacidad decrecientes marca el sentido de la bola en el canal. Desaparece al iniciar el descenso para despejar la lectura de los números. Durante la caída se combina el cambio de radio con oscilaciones amortiguadas y un breve cambio de escala. El brillo y la sombra separan la esfera del canal oscuro. La trayectoria es una interpolación visual condicionada por el resultado del servidor.

El contacto sigue situado a los 4,22 segundos, con dos rebotes que coinciden con los golpes de la pista existente. El sector ganador recibe un contorno iluminado y una punta dorada. A partir de 4,42 segundos el centro del eje muestra el número derecho, aunque la casilla haya quedado boca abajo. El texto se inserta en ese instante. Con movimiento reducido el giro permanece quieto y el número aparece al liquidar. El color y el resultado también figuran como texto fuera del SVG.

El SVG se monta una vez mientras permanece la rueda en pantalla. El mismo nodo pasa de espera a giro y a resultado. Un identificador separa la rueda de la caja al reconciliar la interfaz. Cada fotograma actualiza transformaciones y opacidades sobre referencias guardadas. Se cancela la continuación al cambiar la fase o desconectar el nodo. Los tiempos dependen del reloj de animación y del instante comunicado por el motor. El dibujo evita filtros de desenfoque y consultas de geometría durante el giro. Los grupos de apuestas se clasifican una vez al cargar. La vista inicial genera doce destinos frente a los 49 que incluían todos los plenos. La sala sigue reconciliando HTML cuando recibe estados. Queda margen para medir el coste de esa reconciliación por separado.

## Referencias profesionales y criterio aplicado

- [W3C, WCAG 2.2, tamaño de objetivo mejorado](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html) establece 44 × 44 píxeles CSS como referencia del criterio AAA con excepciones. Se mide el rectángulo efectivo en Chrome, incluidas las fichas y las pestañas. Las casillas y acciones tienen al menos 48 px de alto. Es una comprobación parcial de ergonomía, sin certificación de accesibilidad.
- [Google, guía de animaciones de alto rendimiento](https://web.dev/articles/animations-guide) recomienda concentrar el movimiento en transformaciones y opacidad y revisar los repintados. Es el criterio seguido para la estela y el medallón. Un grupo SVG complejo todavía puede repintarse. Para determinar el coste de GPU hace falta una traza en dispositivo.
- [MDN, reloj de requestAnimationFrame](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame) explica la variación de frecuencia y la suspensión en pestañas ocultas. La posición se calcula a partir del tiempo transcurrido, para no alargar el giro cuando se pierden fotogramas.

## Evidencia reproducible

Servidor propio en 3309. Ejecutar desde la raíz en dos terminales, con Chrome instalado. Las pruebas no necesitan escribir imágenes.

```sh
PORT=3309 node server.cjs
```

```sh
node tests/ruleta.cjs
PORT=3309 node tests/estudio-ruleta.cjs
PORT=3309 node tests/ruleta-grupo.cjs
PORT=3309 node tests/especial5.cjs
```

- **Motor.** 157 apuestas por 37 números, 5.809 liquidaciones, más 44 finales con grupos de 2 a 12. Se verifican importes, privacidad, acciones de rondas anteriores y un único ganador.
- **Cobertura gráfica.** Las seis familias enumeran exactamente los 157 códigos del mapa sin repetirlos. Para cada uno de los 37 resultados se comprueba que el centro de la esfera acaba en el ángulo correcto y a distancia 238 del eje en unidades del SVG.
- **Chrome 158.0.8127.108 con entrada táctil emulada.** La página de sala recibe estados controlados. Los toques pasan por sus manejadores y se comprueba una sola acción por toque. Se prueban ficha de 5, déficit de 45, deshacer, ficha de 50, borrar, última casilla de cada familia avanzada, retorno a Rápidas, confirmar, resultado cero con movimiento reducido y vuelta a la segunda ronda. Sin desplazamiento de documento ni desbordamiento horizontal en las cuatro medidas. Se verifica la identidad del SVG entre espera, giro y liquidación.
- **Movimiento.** Una muestra de 5,1 segundos a 390 × 844 registró 279 llamadas de observación, 258 posiciones distintas y 16,8 ms en el percentil 95 entre llamadas. La estela alcanzó opacidad 1 y terminó en 0. El medallón mostró el 17 esperado. La prueba comprueba movimiento y destino sin imponer una frecuencia a máquinas diferentes. No mide tiempo de respuesta táctil ni garantiza frames presentados por la GPU.
- **Sala con WebSocket real.** Una TV a 1280 × 720 mantuvo 12 saldos en pantalla en las tres fases. Otra mesa con TV y cuatro teléfonos verificó corrección, confirmación, movimiento, pronóstico reversible y recuento de aciertos. Durante el trabajo concurrente hubo un error de carga de scripts y después el servidor en ejecución no servía el nuevo mando compartido. Tras reiniciar únicamente 3309 las pruebas terminaron correctamente.

## Próximos experimentos

1. Con ocho participantes nuevos, pedir colocar 50 en negro, deshacer y confirmar en rojo. Registrar tiempo hasta la corrección, botones erróneos y si alguien interpreta el aviso automático como una penalización. Objetivo propuesto de siete recorridos sin ayuda ni desplazamiento de página.
2. Pedir a la mitad del grupo que cubra el cero y a la otra mitad una columna. Alternar orden y comparar con una versión que muestre el inicio de las tres columnas en cada botón. Medir acierto de cobertura antes de medir velocidad.
3. Repetir en Safari de iPhone y Chrome de Android con barras dinámicas, área segura, texto aumentado y rotación a mitad de selección. Introducir tres segundos de desconexión antes del cierre y verificar el recibo al volver. Falta medir latencia real y uso con el pulgar.
4. Comparar dos giros en un móvil de gama baja con y sin estela. Registrar repintados, tiempo de fotograma y comprensión del resultado a tres metros de la TV. Si sube el coste sin mejorar la lectura, simplificar la estela y conservar el número central.
