# Equipo 4 · Gran Premio del Paseo (31)

Listo para integrar. Solo se modificó el bloque del Gran Premio en fiesta.js, se añadió al final de fiesta.css un bloque exclusivo del 31 y se actualizaron duración, descripción y mando de la fila 31 en games.json. Prueba independiente en tests/mejora4.cjs.

- El óvalo conserva su geometría. Sol, lluvia y brisa se reparten aleatoriamente entre las tres vueltas, con distintos límites de curva, velocidades de recta y ambiente visual. Cada piloto afronta las mismas condiciones por vuelta. La tele sigue al líder.
- Mantener gas o inclinar hacia delante. Soltar o nivelar en amarillo, dar toques para sostener la zona óptima. Las curvas limpias dan impulso. El rebufo acelera al perseguir de cerca en recta.
- Una carga por vuelta. Tocar Nitro en recta o Agarre en curva para sujetar el coche o salir del derrape. A media vuelta se recupera la carga gastada si se va más de 155 unidades por detrás. Sustituye la antigua bifurcación.
- Los bots dosifican gas y usan poderes. La meta interpola la llegada a milésimas, respeta empates y muestra diferencia, puesto y adelantamientos. Tras el primero hay hasta siete segundos de margen y 2,6 de celebración, dentro del límite de 83 segundos.

## Verificación

Pasó node tests/fiesta.cjs durante el desarrollo. Tras el último ajuste pasó PORT=3544 node tests/mejora4.cjs con PORT=3544 node server.cjs en otra terminal. Chrome local, dos dedos simultáneos, inclinación simulada, vertical, horizontal y solo mando. Simulaciones con 2 y 6 pilotos, gas continuo frente a bots, recarga, rebufo, poderes y llegada en un mismo fotograma con turbo de salida. Servidor detenido. Sin prueba de sensor físico.

## Integración

Sin cambios obligatorios en sala.js. Opcionalmente ampliar profile[31] a «Mantén gas y suelta en amarillo. Elige nitro o agarre una vez por vuelta». Se mantienen gas, tiltHelp y las señales de sonido existentes. Reiniciar servidor tras fusionar. Sin commits ni dependencias nuevas.
