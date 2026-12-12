# La isla de oro · Qué merece una puja

## Decisión de producto

Mantener la subasta clásica de 2 a 12 personas y convertir cada adjudicación en una transformación reconocible de la isla. Antes de tocar, cada persona debería poder contestar tres preguntas. ¿Qué gano yo? ¿Qué me queda si pago? ¿A quién le interesa especialmente este lote? En pareja se añade una cuarta. ¿Qué piensa mi equipo?

No hay cambios de reglas que obliguen a actualizar las fichas. Para explicar la novedad en una línea propongo «Construye tu isla con cada compra. En equipo, usa Pujemos o Déjalo para aconsejar sin gastar». Se conservan las funciones públicas del motor y la vista, el selector de equipos y el sistema de puntuación. El mando incorpora una acción opcional de consejo y la proyección privada añade las señales del grupo durante la puja.

## Diagnóstico antes de intervenir

El [plan de juego](../plan.md) y su [ficha de revisión](../plan.html) señalaban un problema de reparto. Doce lotes entre doce islas dejan una compra media si se vende todo. Es matemáticamente imposible que el 60 % consiga dos compras en esa configuración. Harían falta ocho personas con al menos dos lotes, es decir, dieciséis ventas. Incluso una distribución perfectamente equitativa de un lote por persona elimina el incentivo de los tríos. Por tanto, conviene separar dos cuestiones en las pruebas con público. Una es cuánto entiende y disfruta la mesa del formato actual. Otra es cuántas personas comparten cada inventario.

El motor ya resolvía varias dificultades importantes. La puja incluye el precio visto al tocar, el equipo que lidera no puede superarse a sí mismo y cada integrante aporta su propio sobre. El sobre más alto de una isla marca su oferta. La tele conoce cuántas islas han respondido y descubre los importes al cierre. El problema visible era interpretarlo a tiempo.

| Situación | Antes | Después |
| --- | --- | --- |
| Compro un viaje | Se añadía una miniatura a una lista horizontal | El vehículo aparece en una zona reconocible y permanece ahí. La tele enseña la isla adjudicataria durante el cierre |
| Dudo entre subir 1 o 5 | Veía el precio total. Conocía el saldo posterior al liderar | Cada botón anticipa oferta y saldo. El mando calcula los puntos propios y el peligro de trío rival |
| Decido reservar | El próximo lote mostraba el valor impreso | Aparecen el tipo de la próxima puja y el posible trío condicionado al resultado actual |
| Quiero ayudar sin gastar | Podía hablar en voz alta o modificar la oferta del grupo | Dos señales privadas y revocables permiten coordinarse sin descubrir intenciones a los rivales |
| Mi compañero ofrece más | Podía leer dos importes | El saldo proyectado descuenta el máximo del equipo incluso cuando bajo mi cifra |
| Acaba la subasta | El ganador recibía su total en el mando | Todos ven precio, puntos obtenidos y si incluyen seis de bonificación. La isla incorpora la compra |

## Criterios profesionales aplicados

- [Jackbox Games describe Bidiots](https://www.jackboxgames.com/blog/5-jackbox-drawing-games-for-art-enthusiasts) como una subasta de dibujos donde se compite por las obras de mayor valor. Me interesa cómo el objeto da tema de conversación a toda la mesa. Aquí se conserva la ilustración del lote mientras se puja y la recompensa pasa al paisaje de quien gana. La explicación del coste queda junto al pulgar.
- En [Ticket to Ride, de Days of Wonder](https://www.daysofwonder.com/game/ticket-to-ride/), reunir cartas permite reclamar recorridos visibles en el mapa. En Oro esa relación entre colección y geografía toma una forma propia. Cada lote tiene un lugar en la costa. Contar familias sigue siendo posible incluso cuando hay edificios parecidos o la pantalla está lejos.
- [W3C, WCAG 2.2, criterio 2.5.5](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced) propone objetivos táctiles de 44 × 44 píxeles CSS con excepciones. Lo tomé como umbral de revisión de los botones del juego, especialmente del sobre de cinco teclas y de los consejos. Esta medición parcial no acredita conformidad general de la plataforma.

## Dirección artística y lectura de la mesa

La isla empieza como un banco de arena, con un camino, una palmera y una bandera del color de su propietario. El agua turquesa contrasta con el fondo nocturno. Las viviendas ocupan el fondo, los puestos de comida siguen la playa y los vehículos se distribuyen en tierra, mar y aire. La parcela de cada lote es fija, así que una compra posterior conserva los puntos de referencia anteriores. Las doce piezas están dibujadas específicamente para esta vista en SVG dentro de la hoja de estilos. Se reutiliza el atlas existente para la presentación detallada del artículo.

La clasificación mantiene una miniatura de cada isla. Al cerrar, la isla ganadora ocupa el espacio de exhibición y la pieza nueva aterriza mientras se expande una onda. La animación termina durante los cuatro segundos de adjudicación. Se respeta la preferencia de movimiento reducido para esos efectos. Si nadie ofrece, el artículo queda desierto y nadie recibe una pieza. El precio y los puntos emplean símbolos distintos. La cifra de puntos ya incluye el trío cuando corresponde. La interfaz mantiene los sonidos de la sala para puja, sobre y acciones táctiles, sin una segunda pista ni un reproductor adicional.

Las letras C, V y H acompañan los recuentos en las filas normales. El recordatorio junto al siguiente lote da el orden completo, comida, viaje y hogar. Con más de seis islas en tele se priorizan nombre, saldo, puntuación y estado de puja en dos columnas. En móvil la clasificación vuelve a una columna y permite consultar los recuentos desplazándose. El nombre accesible de la ilustración enumera las compras. En tableta con mando el artículo comparte fila con su descripción para dejar visibles los consejos.

## Estrategia y controles

1. **Subasta abierta.** Las tres teclas conservan los incrementos de 1, 2 y 5. Con 30 monedas y un precio de 7, subir una ofrece 8 y deja 22 si se gana. Es la cifra que se transmite junto al precio observado mediante el contrato de incremento y precio. Una orden antigua queda rechazada. La pantalla actualiza el precio, el saldo y el mínimo para liderar. No se vuelve a enviar una orden con otro importe.
2. **Valor de colección.** El trío aporta seis si la familia del lote es la única con menos unidades. Con una comida, un viaje y cero hogares, el castillo pasa de 7 a 13. El mando nombra al rival mejor clasificado que podría completar un trío e indica cuántos más hay. No se deducen importes de los sobres rivales.
3. **Próximo lote.** Si tengo comida y hoy se vende un viaje, el hogar de después puede cerrar el trío solo si compro ahora. Si ya tengo comida y viaje y salen dos hogares seguidos, el segundo podría cerrar el trío solo si pierdo el primero. Se simulan ambas bolsas y se indica cuándo la bonificación es condicional. Esto permite decidir cuánto reservar sin imponer un precio recomendado.
4. **Sobre cerrado.** Cada tercer lote ofrece −5, −1, +1, +5 y Paso. Tocar envía la cifra inmediatamente. Puede corregirse hasta el cierre. Si tengo 28 monedas, ofrezco 7 y mi compañero 15, el saldo proyectado es 13. Si él pasa, la oferta de 7 sigue vigente y quedarían 21. El desempate empieza por la isla indicada y recorre el orden circular entre quienes igualaron el máximo.
5. **Consejos de equipo.** Pujemos y Déjalo muestran cuántos compañeros, incluido uno mismo, apoyan cada opción. Tocar otra vez retira el consejo. El servidor valida asiento, fase, lote y valor. Envía únicamente los consejos de la propia isla y los reinicia en cada lote. El consejo carece de efecto sobre presupuesto, reloj, bots y adjudicación. Todos conservan el derecho a pujar. La tele y los rivales no reciben las señales de esa isla.
6. **Adjudicación.** La mesa ve los dos últimos movimientos durante la subasta abierta y el resultado al cierre. Solo paga quien gana. El resto recupera dos monedas. Las tres reacciones se conservan y cada persona dispone de una por lote.

## Implementación y coste

El estado persistente del paisaje es la bolsa que ya existía. No se envían coordenadas, imágenes o un segundo inventario por WebSocket. Hay una capa estática por isla y una por compra. Las doce compras posibles suman doce capas de objetos en toda la clasificación. El primer plano reutiliza las de la isla ganadora mientras dura el cierre. Los gráficos están en CSS y el HTML contiene clases breves. No hay un bucle de dibujo, nuevas peticiones de gráficos o dependencias.

La vista calcula un recuento por isla y reutiliza sus valores para previsión, amenaza y clasificación. Cada fila tiene una identidad estable al cambiar de posición. El reloj usa una transformación horizontal. El mecanismo de actualización de la sala sigue generando y comparando marcado en cada envío. Una observación sin mutaciones en la clasificación demuestra estabilidad de ese subárbol durante la muestra, pero quedan costes de creación y comparación de HTML. Para comparar rendimiento absoluto hacen falta mediciones de CPU, rasterizado y batería en teléfonos físicos.

## Comprobaciones reproducibles

Desde la raíz, arrancar el servidor de ensayo en una terminal y ejecutar las comprobaciones en otra. Cerrar al terminar únicamente el proceso de ensayo.

```sh
PORT=3305 node server.cjs
```

```sh
node tests/oro.cjs
node tests/equilibrio-oro.cjs
PORT=3305 node tests/estudio-oro.cjs --chrome
```

- El test clásico pasó en 41 configuraciones. Incluye rechazos de importes obsoletos, prórrogas hasta el máximo, equipos, prioridades, saldos y puntuación.
- El nuevo test contrastó las 24.576 combinaciones de bolsa y lote todavía disponible con la diferencia de tríos antes y después. Verificó las doce parcelas, el máximo de 90 puntos, la privacidad de señales, su retirada y caducidad, la previsión condicional y la bajada de una oferta compartida.
- En Chrome mediante Playwright se creó una sala real con una tele de 1366 × 768 y cuatro mandos táctiles emulados de 320 × 568, 390 × 844, 740 × 360 y 360 × 640. Dos parejas jugaron una subida, una respuesta, una venta con reacción, un lote desierto y el comienzo del primer sobre con corrección de 5 a 4. Se comprobaron consejos privados, bloqueo del compañero líder y persistencia de la compra. Sin errores de página. Los botones del panel de juego en las tres fases medidas alcanzaron 44 × 44 o más, dentro de la pantalla y sin desbordamiento horizontal del documento.
- Un observador de mutaciones registró cero cambios en la clasificación de la tele durante 650 ms mientras avanzaba el reloj y se conservaba el nodo. En estados controlados de Chrome se revisaron además doce islas en tele, la isla con todas las compras, el cierre en móvil pequeño y el mando de tableta a 1024 × 768. En esa tableta la primera versión cortaba los consejos y la final los muestra completos.

### Equilibrio que se conserva

La repetición de 500 partidas de bots por tamaño con la semilla del estudio dio los mismos porcentajes que el plan. Se cuentan participantes. La columna de dos o más compras es el complemento de quienes consiguieron como máximo una.

| Islas independientes | Sin compra | Dos compras o más | Al menos un trío |
| ---: | ---: | ---: | ---: |
| 2 | 0 % | 100 % | 97,2 % |
| 3 | 0 % | 100 % | 82,1 % |
| 4 | 0 % | 97,7 % | 51,9 % |
| 6 | 0,7 % | 68,3 % | 22 % |
| 8 | 5,3 % | 44,5 % | 7,8 % |
| 12 | 18,9 % | 18,8 % | 0,1 % |

Los bots no utilizan los consejos. Este ensayo comprueba la continuidad de las reglas y muestra por qué interesa ofrecer grupos. No mide la mejora de diversión ni predice el comportamiento de cuatro equipos humanos.

## Límites y próximos experimentos

- **Participación.** En dos grupos de ocho, alternar individual y cuatro parejas. Repetir con doce y cuatro tríos. Mantener el mismo orden de lotes y presupuesto. Registrar por separado quién pulsó una subida, quién aconsejó y quién puede contar una decisión propia. Preguntar tras el tercer lote cuánto se habría pagado con dos sobres distintos. Si la mayoría de decisiones se concentran en una sola persona por isla, ensayar el martillo rotatorio del plan como variante separada.
- **Legibilidad.** Probar a distancia de sofá si se identifica al comprador y cuántos puntos recibió en cuatro segundos. Pedir a ocho de diez participantes que distingan una bonificación condicional de la siguiente compra sin explicación. Si fallan, ensayar el texto completo de las tres familias y medir el espacio perdido. Las iniciales y los nombres recortados de equipos numerosos son los principales riesgos.
- **Latencia.** Hacer pujar a dos móviles físicos al mismo precio con retardo de red. El motor protege el importe y el mando muestra el estado actualizado. Falta un acuse individual de rechazo por precio antiguo. No se puede afirmar qué toque llegó tarde basándose solo en el último líder público. Medir repeticiones involuntarias antes de ampliar ese contrato.
- **Distribución.** Mantener los objetivos del plan de menos de 10 % sin compras, 60 % o más con dos adquisiciones y menos de cuatro minutos y medio. Medir por isla y por persona por separado, junto con revanchas y abandonos. Si se busca conservar doce inventarios independientes, comparar en otra prueba la oferta de varias unidades. Esa variante cambiaría el reparto y exige validar de nuevo prioridades, duración y precios.
