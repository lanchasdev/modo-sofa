// La previa. Las cartas, respuestas, apuestas y guiones sin leer viven en el servidor.
;(()=>{
'use strict'
const retos=[
 'Vende una zapatilla sin su pareja en la teletienda.',
 'Anuncia que el sofá ha fichado por otro salón.',
 'Pide perdón a la última croqueta antes de comértela.',
 'Da un parte meteorológico con lluvia de calcetines.',
 'Convoca una reunión urgente de la comunidad de pingüinos.',
 'Narra el atasco de dos personas en un pasillo.',
 'Explica por qué has traído una cabra a la oficina.',
 'Presenta un perfume que huele a patata frita.',
 'Defiende a una tostada acusada de caer del lado malo.',
 'Convence al ascensor de que suba hasta la Luna.',
 'Da las gracias por recibir el premio al peor bailarín.',
 'Inaugura una rotonda en medio del salón.',
 'Anuncia un vuelo con destino a la cocina.',
 'Cuenta cómo perdiste una carrera contra un caracol.',
 'Pide una pizza con exactamente tres aceitunas y media.',
 'Reclama a un banco la devolución de tus horas de sueño.',
 'Presenta a un cactus como nuevo compañero de piso.',
 'Describe el momento en que se acaba el papel del baño.',
 'Dile a una planta que ya es hora de independizarse.',
 'Explica que el perro se ha comido el wifi.',
 'Retransmite a cámara lenta cómo @1 le pasa la sal a @2.',
 'Entrega a @1 las llaves de un piso dentro de un aguacate.',
 'Vende a @1 un paraguas de interior. Haz una demostración.',
 'Imita la estatua que pondrían en la plaza de @1. Dale voz.',
 'Narra el duelo de miradas entre @1 y un pollo asado.',
 'Anuncia la llegada de @1 con tres sonidos y una reverencia.',
 'Enséñale a @1 tu saludo secreto para entrar en la panadería.',
 'Cuenta cómo @1 y @2 lograron aparcar un barco en doble fila.',
 'Dirige la orquesta de timbres de bici de @1. Tararea el solo.',
 'Explica a @1 por qué el suelo cobra peaje. Haz de barrera.',
 'Haz la repetición del gol de @2. El balón es un flan.',
 'Firma en el aire el tratado de paz entre @1 y el despertador.',
 'Recibe a @1 en tu hotel de una estrella. Señala la estrella.',
 'Presenta el desfile de mantas de @2. Posa con una imaginaria.',
 'Enseña a @1 a doblar una sábana bajera en gravedad cero.',
 'Reproduce el mensaje que deja el gato de @1 al llamar a @2.',
 'Vende el silencio en una subasta. @1 acaba de estornudar.',
 'Propón un himno para el equipo de @1 usando solo vocales.',
 'Guía a un mosquito hasta la pista de aterrizaje de @2. Haz el zumbido.',
 'Bautiza el paso de baile de @1 y haz la versión de bolsillo.',
 'Dobla las dos voces de una discusión entre un pie y su zapato.',
 'Explica con las manos cómo se escapa un espagueti del tenedor.',
 'Presenta las noticias mientras tu silla se hunde poco a poco.',
 'Haz el tráiler de terror de una cucharilla que cae de noche.',
 'Abre una bolsa de patatas invisible en una biblioteca. Pon el sonido.',
 'Repite «hay pan» en tres tonos hasta que parezca una amenaza.'
]
// En estas escenas la improvisación funciona también sin figurantes.
const escenas=[
 ['Dirige un atasco de carritos en la sección de congelados.', 'Haced de ruedas torcidas. Chirriad al girar.'],
 ['Intenta cerrar el bar. Acabas de decir «la última».', 'Cada vez que diga «última», pedid otra de bravas.'],
 ['Retransmite la final de tender sábanas con viento de levante.', 'Soplad como el viento. Al final, salid volando.'],
 ['Presenta al primer concursante de un talent show de persianas.', 'Subid los brazos a trompicones haciendo «crrr, clac».'],
 ['Intenta dar las noticias desde una playa llena de gaviotas.', 'Haced de gaviotas. Acercaos al micro en busca de patatas.'],
 ['Rescata una moneda de un carrito de la compra. Hay prensa.', 'Haced fotos imaginarias y gritad «¡Una de perfil!».'],
 ['Enseña a aparcar un autobús en el hueco de una moto.', 'Dad indicaciones a la vez. «¡Sobra sitio!» y «¡Ya, ya, ya!».'],
 ['Declara inaugurada la primera discoteca para palomas.', 'Arrullad al ritmo de la música y bailad con el cuello.'],
 ['Intenta vender un piso en el que se oye hasta pensar al vecino.', 'Haced de vecinos. Arrastrad muebles con la voz.'],
 ['Da el pregón de las fiestas de un pueblo de tres habitantes.', 'Haced de charanga con la boca. Entrad siempre a destiempo.'],
 ['Explica por qué el tren a Cuenca está dando vueltas en una rotonda.', 'Inclinaos al tomar la curva. Cada vuelta, un poco más.'],
 ['Presenta la gala del premio al mejor táper del año.', 'Haced un redoble en las rodillas y un «¡ooooh!» de sorpresa.']
]
const inicioEscenas=retos.length
retos.push(...escenas.map(([reto])=>reto))
const papeles=[
 ['Robot sin batería','ERROR 404. Energía al 2 %. Reiniciando…'],
 ['Detective','Las huellas eran de mi talla. Sospechoso, ¿verdad?'],
 ['Comentarista de fútbol','¡Por la banda, al primer toque, se viene arriba el estadio!'],
 ['Villano de película','¡Por fin se cumple mi plan! El mundo es mío. Ja, ja, ja.'],
 ['Pirata','¡Por las barbas del capitán! ¡Todos a cubierta!'],
 ['Influencer','Os dejo el enlace en mi perfil. Código de descuento SOFA.'],
 ['Fantasma','Uuuuuh… Llevo aquí desde 1742 y todavía me sorprendo.'],
 ['Aristócrata','Mi mayordomo y yo encontramos la situación francamente vulgar.'],
 ['Astronauta','Base, ¿me reciben? Aquí arriba todo flota. Cambio.'],
 ['Guía de museo','A su izquierda, una pieza única. Sin flash, por favor.'],
 ['Chef de la tele','Un poco de sal, vuelta y vuelta, y a emplatar.'],
 ['Ilusionista','Nada por aquí, nada por allá… ¡Y ahora, mirad dentro del sombrero!'],
 ['GPS despistado','Gire a la… Uy. Dé la vuelta cuando nadie esté mirando.'],
 ['Subastador','¡A la una, a las dos…! ¿Quién da más? ¡Adjudicado al del flequillo!'],
 ['Tenor de ópera','¡Oh, destino crueeeel! El do de pecho me aprieta el chaleeeco.'],
 ['Entrenador personal','¡Aprieta el abdomen! ¡Una más! Sí, llevo doce diciendo eso.'],
 ['Pregonero medieval','¡Oíd, oíd! Por orden del rey, queda prohibido pisar el foso.'],
 ['Vidente','Veo en mi bola de cristal… un dedo. Ah, es el mío.'],
 ['Narrador de documentales','En su hábitat natural, el ejemplar se acerca con cautela al táper.'],
 ['Azafata de vuelo','Las salidas están aquí y aquí. El equipaje ya está en Lisboa.'],
 ['Árbitro','¡Piiii! ¡Amarilla por protestar y otra por hacerme correr!'],
 ['Veterinario','Abra el hocico. Usted no, el caniche. Muy bien los dos.'],
 ['Locutor de radio','Son las ocho, las siete en Canarias y las seis en mi microondas.'],
 ['Vaquero del Oeste','En este pueblo no cabemos los dos. Y menos con ese sombrero.']
]
const chistes=[
 ['¿Qué hace un pez en el gimnasio?','Nada.'],
 ['Me he comprado un libro sobre cómo superar la pereza.','Algún día lo empiezo.'],
 ['¿Cómo se despiden los químicos?','Ácido un placer.'],
 ['¿Qué le dice una pared a otra?','Nos vemos en la esquina.'],
 ['Ayer soñé que era una cortina.','Me desperté de un tirón.'],
 ['¿Por qué los pájaros no usan redes sociales?','Porque ya tienen seguidores en los cables.'],
 ['He aprendido a hablar con los árboles.','La conversación se va por las ramas.'],
 ['Me han echado de la fábrica de calendarios.','Me tomé un par de días libres.'],
 ['¿Qué le dijo el cero al ocho?','Qué bonito cinturón.'],
 ['He pedido una pizza familiar.','Ha llegado y ya está preguntando cuándo me independizo.'],
 ['¿Qué le dice un jardinero a otro?','Disfrutemos mientras podamos.'],
 ['He abierto una tienda de bumeranes.','Se vende bien, pero me lo devuelven todo.'],
 ['¿Qué hace una abeja en el gimnasio?','¡Zum-ba!'],
 ['Se me ha roto la cafetera.','Ahora me cuesta espresso mis sentimientos.'],
 ['Mi reloj y yo ya no hablamos.','Necesitamos tiempo.'],
 ['¿Cómo se llama el primo vegano de Bruce Lee?','Bróco Lee.'],
 ['He inventado una silla invisible.','No os podéis imaginar lo bien que queda.'],
 ['¿Qué le dijo la impresora al papel?','Esa hoja me suena, ¿es impresión mía?'],
 ['Mi sofá y yo tenemos una relación a distancia.','Estoy en la cocina y ya lo echo de menos.'],
 ['¿Por qué se fue el tomate de la carrera?','Porque iba hecho puré.'],
 ['¿Sabes cuál es el colmo de un electricista?','Que no le siga la corriente ni su familia.'],
 ['¿Por qué no se puede discutir con una escalera?','Siempre se viene arriba.'],
 ['Me han regalado un mapa en blanco.','No sé dónde meterlo.'],
 ['Me he apuntado a clases de telepatía.','Ya os contaré. O no hará falta.'],
 ['@1 me regaló una agenda para ser más puntual.','Le he apuntado un «gracias» para el jueves.'],
 ['@1, ¿te acuerdas de la contraseña del wifi?','Es para decírsela al vecino, que la ha cambiado.'],
 ['@1 ha abierto un restaurante de cocina de autor.','Te sirven el libro y tú ya te apañas.'],
 ['@1 me pidió que regara las plantas mientras estaba fuera.','Llevo dos horas con la manguera. ¿A qué hora vuelve?'],
 ['@1 me dijo que el truco para correr es ir poco a poco.','De momento ya he adelantado la alarma.'],
 ['@1 y @2 han montado un dúo de música ambiental.','Uno abre una bolsa de patatas y el otro dice «chsss».'],
 ['Le dije a @1 que quería ver mundo.','Me ha puesto de fondo de pantalla en el portátil.'],
 ['@1 me ha hecho una copia de las llaves.','A color, eso sí.'],
 ['@1 me ha dado una planta que solo se riega una vez al año.','Ya hemos discutido sobre quién tiene el turno en 2032.'],
 ['@1, mi perro ya sabe traer el periódico.','Ahora le estoy enseñando a soltar al señor que lo lee.'],
 ['@1 y yo hemos inventado el pádel por correspondencia.','Te llega una pelota y tienes quince días hábiles para devolverla.'],
 ['Dice @1 que este sofá tiene memoria.','Pues pregúntale dónde ha metido el mando, @2.'],
 ['@1 ha encontrado un atajo para ir a la playa.','Tú cierra los ojos, que @2 ya está friendo calamares.'],
 ['¿Qué hace @1 con una escalera en la boda de @2?','Le han dicho que el listón del discurso está muy alto.'],
 ['Le pedí a @1 un libro que enganchara desde la primera página.','Me ha traído el de las pegatinas.'],
 ['@1 me apuntó a una clase de prueba de yoga.','He aprobado la parte de tumbarme. Me queda la recuperación.'],
 ['Me dice @1 que hable con mi yo del futuro.','Me ha dejado en leído desde el martes que viene.'],
 ['@1 me ha enseñado a hacer pan en casa.','La primera barra ya la tengo puesta en la cortina.'],
 ['@1 ha montado un hotel para caracoles.','Dejas la llave bajo el felpudo y el huésped llega en temporada baja.'],
 ['@1 me ha traído arena de la playa de recuerdo.','En el bañador. Todavía puesto. En mi sofá.'],
 ['@1 y @2 han patentado la silla para dos.','El invento va bien. El que va abajo se queja.'],
 ['@1 me preguntó si podía contar con mis dedos.','Claro. Son de toda la vida.'],
 ['@1 me aconsejó dejar espacio entre comidas.','He puesto la ensalada en el pasillo.'],
 ['@1, ¿sabes qué me ha dicho el médico sobre andar diez mil pasos?','Que ya puedo parar de dar vueltas en la consulta.'],
 ['@1 y yo hemos ido a una cata de agua.','La del grifo tenía notas de «te dije que era gratis».'],
 ['@1 me ha vendido una cama elástica para dormir.','El primer sueño lo he tenido en el tercero B.'],
 ['Le dije a @1 que de pequeño soñaba con ser invisible.','Me dijo «¿Quién ha dicho eso?». Qué detalle.'],
 ['@1, ¿por qué hay un cojín en el congelador?','@2 ha pedido el lado frío de la almohada para llevar.'],
 ['Mi lavadora tiene un programa de quince minutos.','Es el tráiler. Luego empieza el último minuto.'],
 ['La receta decía «dejar reposar media hora».','Me ha despertado el de los detectores de humo.'],
 ['En mi casa tenemos una silla para la ropa.','Ayer alguien se sentó. Hemos perdido dos camisetas en el derrumbe.'],
 ['He puesto el móvil en modo avión.','Me ha cobrado treinta euros por llevarlo en la maleta.'],
 ['Mi aspiradora acaba de pedir una semana de vacaciones.','Ha visto venir el árbol de Navidad.'],
 ['Puse «nivel alto de Excel» en el currículum.','Me han hecho una prueba. La he bordado hasta la parte de las letras dobles.'],
 ['Llevo dos horas esperando mi turno con el triángulo.','¿Cómo que el «clin» era el timbre de la puerta?'],
 ['Mi nevera inteligente me ha preguntado si quiero repetir el pedido.','Le he dicho que sí. Me ha vuelto a pedir que cierre la puerta.']
]
const nuevos=chistes.length
chistes.push(
 ['Le dije a @1 que había encontrado piso en el centro por 400 euros.', '«¿Al mes?» «No, por ir a verlo».'],
 ['@1 me ha metido en un grupo para organizar una cena sorpresa.', 'Es mi cumpleaños. De momento soy el único que ha hecho el Bizum.'],
 ['He ido con @1 a un bar de tapas de toda la vida.', '«¿Tenéis carta?» «Sí, pero como pidas algo de ahí me haces polvo».'],
 ['@1 me pidió que recogiera un paquete porque no iba a estar en casa.', 'Era un sofá. El repartidor me ha dicho que la otra mitad llega mañana.'],
 ['@1 me dijo «tráete algo de picar, que somos ocho».', 'He traído un mosquito. Ya verás qué bien nos reparte.'],
 ['@1 me ha dado la clave para que te atiendan en el centro de salud.', 'Hay que llamar desde dentro y mirarles a los ojos.'],
 ['@1 me ha llevado a una casa rural para desconectar.', 'De momento hemos desconectado la nevera, el termo y medio pueblo. Era ese botón.'],
 ['@1 y yo hemos abierto un bar que se llama «Ya estoy abajo».', 'En cinco minutos se nos llena de gente en pijama.'],
 ['@1 me contó que había hecho el Camino de Santiago en tres días.', 'Le he dicho que desde el aeropuerto tampoco es para tanto.'],
 ['@1 me dijo «ponte cómodo, estás en tu casa».', 'Llevo dos horas esperando a que se vaya.'],
 ['El del bar me ha preguntado si quería la tortilla con cebolla o sin cebolla.', 'He dicho «me da igual». Han parado hasta la tragaperras.'],
 ['He ido a devolver una tienda de campaña.', 'Me han dicho que tenía que llevarla plegada. Total, que ahora hago camping.'],
 ['He puesto «se regala sofá» en el portal.', 'Ya me han llamado tres para ver si el piso se queda libre.'],
 ['Mi padre ha aprendido a mandar audios de WhatsApp.', 'Empiezan con «¿Ya?» y acaban con mi madre diciendo «Dale otra vez».'],
 ['Llevo un año yendo al gimnasio y sigo igual.', 'Hoy voy a probar a entrar.'],
 ['He comprado una freidora de aire para ahorrar aceite.', 'De momento lo que he perdido son tres amigos de tanto hablar de ella.'],
 ['El camarero ha preguntado «¿algo más?» y hemos dicho que no.', 'Se ha llevado la cesta del pan con la última croqueta dentro. No ha sido un buen día.'],
 ['En mi bloque ya hemos puesto el ascensor por fin.', 'Ahora las reuniones de vecinos son para decidir quién le quita el plástico.']
)
const nunca=[
 'he dicho «estoy llegando» sin haber salido de casa.',
 'he fingido entender las reglas de un juego.',
 'he comprado algo solo para que el envío saliera gratis.',
 'me he quedado dormido viendo una peli que elegí yo.',
 'he buscado el móvil con el móvil en la mano.',
 'he contestado «igualmente» cuando me han dicho «buen provecho».',
 'he saludado a alguien que saludaba a quien iba detrás.',
 'he vuelto a abrir la nevera por si aparecía algo nuevo.',
 'he fingido que se cortaba una llamada.',
 'he ensayado una discusión en la ducha.',
 'he mandado al grupo una captura del propio grupo por error.',
 'he cantado una canción en un idioma totalmente inventado.',
 'me he comido las patatas de otra persona tras decir «yo no quiero».',
 'he fingido mirar el móvil para evitar un saludo.',
 'me he inventado el nombre de alguien porque me daba corte preguntar.',
 'he dicho que no quería postre y pedido dos cucharas.',
 'he cancelado un plan para quedarme en pijama.',
 'he usado la calculadora para una suma de una cifra.',
 'me he sacado una foto con un famoso sin saber quién era.',
 'he bailado al verme en una cámara de seguridad.',
 'he tardado más en elegir una serie que en verla.',
 'he llegado al trabajo o a clase con la ropa del revés.',
 'he visto el final de una peli antes de empezar.',
 'he preguntado «¿qué?» y respondido antes de que me repitieran la frase.',
 'he abandonado un puzle y culpado a una pieza perdida.',
 'he intentado abrir la puerta de casa con otra llave durante un minuto.',
 'he desayunado pizza fría directamente de la caja.',
 'he enviado un audio de más de cinco minutos.',
 'he hecho trampas jugando al solitario.',
 'me he reído de un chiste que no entendía.',
 'he bajado el volumen de la música para ver mejor una dirección.',
 'he dicho «uy, perdón» al chocar con un mueble.',
 'he hecho una foto al coche para acordarme de dónde estaba aparcado.',
 'he sacado la basura en zapatillas de andar por casa.',
 'he simulado que corría al cruzar un paso de cebra sin ir más rápido.',
 'he usado el reflejo de una tienda para arreglarme el pelo.',
 'he cantado la parte instrumental de una canción.',
 'he oído mi voz en una grabación y pedido que la quiten.',
 'he puesto una alarma para acordarme de poner otra alarma.',
 'he esperado al minuto redondo para levantarme y se me ha pasado.',
 'he hecho un viaje extra a la cocina para recordar a qué iba.',
 'he mirado la hora en el móvil y tenido que volver a mirarla.',
 'he guardado una caja vacía porque era una caja muy buena.',
 'he mirado las instrucciones en la basura dos veces mientras cocinaba.',
 'he mordido una pasa creyendo que era una pepita de chocolate.',
 'he abierto un paquete de galletas por el lado equivocado.',
 'he intentado cazar una palomita con la boca en el cine.',
 'he pedido lo mismo que otra persona porque tenía mejor pinta.',
 'he usado un dedo como marcapáginas y luego cerrado el libro.',
 'he puesto voces distintas a dos mascotas para que conversaran.',
 'he inventado una canción con el nombre de una mascota.',
 'he aplaudido al aterrizar un avión.',
 'he hecho una reverencia al pasar por una puerta automática.',
 'he soltado la mano de alguien al descubrir que era otra persona.',
 'he dicho «un capítulo más» cuando ya salía el sol.',
 'he dado las gracias al cajero automático.',
 'he tapado una luz del dormitorio con un calcetín.',
 'he practicado mi firma como si fuera a dar autógrafos.',
 'he ganado una partida sin enterarme de que había ganado.',
 'he movido el mando entero para intentar girar en un videojuego.'
]
const shuffle=items=>{
 const a=items.slice()
 for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
// Las acotaciones son opcionales. En Yo nunca solo aparecen tras el recuento
// y nunca se eligen en función de las respuestas.
const cues={
 43:[
 'Cada vez que respires, cambia de altura como un ascensor.',
 'Sujeta un paraguas imaginario en plena tormenta.',
 'Tus dos manos quieren dirigir la escena por separado.',
 'Tienes un hipo que te pone a cámara lenta.',
 'Haz como si te entrevistara una cuchara diminuta.',
 'Acaba con una reverencia de tres pisos.',
 'Intenta que no se despierte el bebé dragón de tus brazos.',
 'Una mano es un loro que repite tu última palabra.',
 'El suelo se inclina cada vez que dices «yo».',
 'De vez en cuando, posa para la portada de una revista.',
 'Dibuja en el aire el tamaño del problema.',
 'Tu nariz maneja una orquesta invisible.'
 ],
 44:[
 'Haz una pausa y mira al techo antes del remate.',
 'Dilo como si narraras el último penalti.',
 'Cuenta el final a tu codo, en exclusiva.',
 'Remata con una ceja en alto y la otra de vacaciones.',
 'Prueba a contarlo como una noticia de última hora.',
 'Haz de telonero de tu propio chiste con un redoble de dedos.',
 'Dilo como si dejaras un mensaje en un contestador.',
 'Presenta el remate con las manos, como un plato de lujo.',
 'Haz que tu mano haga de público y aplauda al final.',
 'Prueba a doblar tu propia voz con un segundo de retraso.',
 'Acércate a un micro imaginario que se va encogiendo.',
 'Congela la sonrisa como si se hubiera cortado el wifi.'
 ],
 45:[
 'En el fondo del mar, @1 y @2 abren una tienda de toallas secas.',
 'Radio Coral ficha a @1 para entrevistar a una almeja. Sigue cerrada.',
 '@1 y @2 fundan el primer club de buceo para peces.',
 'El submarino de @1 tiene timbre. @2 pregunta quién es por la mirilla.',
 '@1 inaugura un karaoke para medusas. Todo son corrientes musicales.',
 '@1 vende agua con vistas al mar. @2 pide mesa dentro.',
 'El pulpo de @1 lleva cuatro pares de guantes y aún tiene frío.',
 '@1 y @2 han pedido un taxi. Viene un caballito de mar biplaza.',
 'La sirena de @1 solo suena cuando pasa una ambulancia.',
 '@1 trae una bolsa de hielo al océano. @2 pregunta si hay vasos.',
 'La banda de @1 busca batería. El pez eléctrico pide enchufe.',
 '@1 pregunta la hora a un banco de peces. Cierran a las dos.'
 ]}
// Gestos de público sin teléfono ni relación con el personaje secreto.
const ecos=[
 'Si quieres, en la primera pausa haz un eco de la última palabra.',
 'Si quieres, enmarca la escena con los dedos como si la grabaras.',
 'Si quieres, pon un redoble con los dedos al empezar.',
 'Si quieres, responde a la primera mirada con una reverencia.',
 'Si quieres, haz de foco siguiendo la escena con la palma.',
 'Si quieres, al final congela la última pose del protagonista.'
]
// Saludos en dos tiempos. No dependen del papel, del voto ni de quién haya pasado.
const coros={
 43:[
  ['Abre el telón','Haz una reverencia'],
  ['Lanza una flor','Atrápala al vuelo'],
  ['Da cuerda','Muévete como un robot'],
  ['Levanta la batuta','Toca el violín invisible'],
  ['Agita la varita','Conviértete en estatua'],
  ['Haz de fotógrafo','Posa como una diva'],
  ['Sopla una ráfaga','Sujétate el sombrero'],
  ['Frota la lámpara','Sal como un genio']
 ],
 44:[
  ['Haz «ba dum»','Remata con «tsss»'],
  ['Di «toc, toc»','Pregunta «¿quién es?»'],
  ['Da un aplauso','Devuelve dos'],
  ['Di «prueba, prueba»','Haz eco de «prueba»'],
  ['Lanza el micro','Recógelo con estilo'],
  ['Haz «ja» muy grave','Haz «ji» muy agudo'],
  ['Pon cara de misterio','Levanta una ceja'],
  ['Haz un redoble','Toca el platillo']
 ],
 45:[
  ['Haz una ola','Surfea con la mano'],
  ['Sopla burbujas','Pínchalas en el aire'],
  ['Haz de tiburón','Nada a cámara rápida'],
  ['Lanza el anzuelo','Tira del hilo'],
  ['Busca con el catalejo','Saluda desde una isla'],
  ['Haz de medusa','Flota como un alga'],
  ['Toca la bocina del barco','Responde como gaviota'],
  ['Abre una ostra','Presume de perla']
 ]
}
const ids=g=>g.names.map((_,i)=>i)
function deal(id,rounds){
 const cards=id===43?retos:id===44?chistes:nunca
 const all=shuffle(cards.map((_,i)=>i))
 if(id===45)return all.slice(0,rounds)
 // Cada pareja de turnos incluye una escena con gente de la sala.
 const personal=all.filter(i=>/@[12]/.test(cards[i]))
 const solo=all.filter(i=>!/@[12]/.test(cards[i]))
 // Abrimos con un chiste nuevo. En teatro se alternan escenas de grupo y solistas.
 if(id===44)personal.push(...personal.splice(personal.findIndex(i=>i>=nuevos),1))
 const grupo=id===43?solo.filter(i=>i>=inicioEscenas):[]
 if(id===43){
  const individuales=solo.filter(i=>i<inicioEscenas)
  return Array.from({length:rounds},(_,i)=>(i%2===0?personal:i%4===1?grupo:individuales).pop())
 }
 return Array.from({length:rounds},(_,i)=>(i%2?solo:personal).pop())
}
function init(g){
 const n=g.names.length, rounds=g.id===45?10:n*Math.ceil(6/n)
 const duration=g.id===45?25:Math.min(39,Math.floor(300/rounds))
 g.limit=rounds*duration
 g.s={round:-1,rounds,duration,order:shuffle(ids(g)),saludos:shuffle(coros[g.id]),cues:shuffle(cues[g.id]),deck:deal(g.id,rounds)}
 start(g)
}
function start(g){
 const s=g.s
 ++s.round
 s.actor=g.id===45?-1:s.order[s.round%s.order.length]
 s.double=s.round===s.rounds-1
 s.card=s.deck[s.round]
 s.cast=shuffle(ids(g).filter(i=>i!==s.actor)).slice(0,2)
 s.effects=0
 s.lastTap=ids(g).map(()=>-1)
 s.roles=shuffle(papeles.map((_,i)=>i)).slice(0,3)
 s.secret=Math.floor(Math.random()*3)
 s.votes=ids(g).map(()=>null)
 s.guess=ids(g).map(()=>null)
 s.copy=false
 s.stage='live'
 s.first=g.t
 s.end=g.t+s.duration-6
 s.open=g.t+(g.id===43?6:g.id===44?Math.min(16,s.duration-14):0)
 s.finish=false
 s.result=''
 s.points=ids(g).map(()=>0)
}
function act(g,p,a,v){
 if(g.done||!Number.isInteger(p)||p<0||p>=g.names.length||!String(v).match(/^(?:-1|\d{1,2})$/))return
 const s=g.s,x=+v
 if(s.stage!=='live'||g.t>=s.end)return
 // Un toque compartido es solo atrezo. Nunca cuenta como voto.
 if(a==='spark'){
  if(x===s.round&&g.t-s.lastTap[p]>=.65){
   s.lastTap[p]=g.t
   s.effects++
  }
  return
 }
 // Los mandos marcan el turno y la sustitución para descartar toques en tránsito.
 const stamped=/^([a-z]+)([0-9]+)$/.exec(a)
 if(stamped){
  if(+stamped[2]!==ticket(s))return
  a=stamped[1]
 }
 const value=a==='skip'?-1:x
 if(a==='skip')a=g.id===45?'confess':'vote'
 if(g.id===45){
  if(a==='confess'&&value>=-1&&value<=1)s.votes[p]=value
  if(a==='guess'&&value>=0&&value<=g.names.length)s.guess[p]=value
  return
 }
 const actor=p===s.actor&&!s.copy
 if(actor&&(a==='standin'||a==='pass')){
  s.copy=true
  s.castAt=g.t
  s.open=g.t
  s.finish=false
  if(g.id===43)s.secret=Math.floor(Math.random()*3)
  // Una abstención sigue siendo válida aunque cambie la actuación.
  s.votes=s.votes.map(v=>v===-1?-1:null)
  s.end=Math.max(s.end,g.t+8)
  g.limit=Math.ceil(s.end+6+(s.rounds-s.round-1)*s.duration)
  return
 }
 if(actor&&a==='finish'&&!s.finish){
  s.finish=true
  s.open=g.t
  s.end=Math.min(s.end,g.t+9)
  return
 }
 if(g.id===44&&a==='guess'&&(value===0||value===1))s.guess[p]=value
 if(!actor&&a==='vote'&&(value===-1||g.t>=s.open&&value>=0&&value<=(g.id===43?2:1)))s.votes[p]=value
}
const ticket=s=>2*s.round+Number(s.copy)
function bot(g,p){
 const s=g.s
 if(g.done||s.stage!=='live'||g.t-s.first<1)return
 if(g.bots?.[p]===false){
  // La sala llama también para móviles desconectados. No contestar en su nombre.
  if(p===s.actor&&!s.copy&&!s.finish&&s.votes.every(v=>v===null||v===-1))act(g,p,'standin',0)
  return
 }
 if(g.id===45){
  if(s.votes[p]===null)act(g,p,'confess',Math.round(Math.random()))
  if(s.guess[p]===null)act(g,p,'guess',1+Math.floor(Math.random()*(g.names.length-1)))
 }else if(p===s.actor&&!s.copy){
  act(g,p,'standin',0)
 }else if(s.votes[p]===null&&g.t>=s.open+2){
  if(g.id===44)act(g,p,'guess',Math.round(Math.random()))
  act(g,p,'vote',g.id===43?Math.floor(Math.random()*3):Math.round(Math.random()))
 }
}
function resolve(g){
 const s=g.s, votes=s.votes.filter(v=>v!==null&&v>=0)
 const yes=votes.filter(v=>v===1).length
 const award=(i,n)=>{s.points[i]=n*(s.double?2:1);g.scores[i]+=s.points[i]}
 if(g.id===43){
  const count=votes.filter(x=>x===s.secret).length
  s.result=papeles[s.roles[s.secret]][0]+' · '+count+' acierto'+(count===1?'':'s')
  ids(g).forEach(i=>{
   if(i===s.actor&&!s.copy)award(i,count?2:0)
   else if(s.votes[i]===s.secret)award(i,2)
  })
 }else if(g.id===44){
  if(votes.length<2)s.result='Pocos votos para revelar el resultado'
  else{
   const majority=+(yes>votes.length/2)
   s.result=(majority?'Mayoría de risas':'Sin mayoría de risas')+' · '+(majority?'¡Ovación!':'Humor de culto')
   ids(g).forEach(i=>{if(s.guess[i]===majority)award(i,2)})
  }
 }else if(votes.length<3||!yes||yes===votes.length)s.result='Sin puntos · Secreto a salvo'
 else{
  s.result=yes+' «Sí, me ha pasado»'
  ids(g).forEach(i=>{if(s.guess[i]!==null)award(i,Math.max(0,2-Math.abs(yes-s.guess[i])))})
 }
 s.stage='reveal';s.end=g.t+6
}
function tick(g){
 const s=g.s
 if(g.done)return
 if(g.t>=g.limit){g.done=true;return}
 if(s.stage==='live'){
  const ready=ids(g).every(i=>{
   if(s.votes[i]===-1||s.copy&&s.actor===i&&s.votes[i]===null)return true
   if(g.id===45)return s.votes[i]!==null&&s.guess[i]!==null
   if(!s.copy&&s.actor===i)return g.id===43||s.guess[i]!==null
   return s.votes[i]!==null&&(g.id===43||s.guess[i]!==null)
  })
  const earliest=g.id===45?s.first+8:s.copy?s.castAt+7:s.finish?s.open+3:s.open+5
  if(g.t>=s.end||(ready&&g.t>=earliest))resolve(g)
 }else if(g.t>=s.end){
  if(s.round+1===s.rounds)g.done=true
  else start(g)
 }
}
function publicState(g,p){
 const s=g.s, owner=p>=0&&s.actor===p&&!s.copy, reveal=s.stage==='reveal'
 const prompt=g.id===43?retos[s.card]:g.id===45?'Yo nunca '+nunca[s.card]:
  (!reveal&&(owner||s.copy))?chistes[s.card].join(' · '):'Un chiste en directo'
 const names=text=>text.replace(/@([12])/g,(_,n)=>g.names[s.cast[n-1]])
 const cue=s.cues[s.round]
 const audience=g.id===43&&!s.copy&&!reveal?escenas[s.card-inicioEscenas]?.[1]:''
 // Alternar descansos y saludos, terminando siempre en coro.
 const left=s.rounds-1-s.round
 const chorus=reveal&&left%2===0?s.saludos?.[left/2]:null
 return {...(chorus?{chorus}:{}),effects:s.effects,audience:audience||'',cue:g.id===45?(reveal?names(cue):''):owner?cue:'',
  open:s.open,finish:s.finish,next:g.id===45||s.double?-1:s.order[(s.round+1)%s.order.length],
  duration:s.duration,round:s.round,rounds:s.rounds,double:s.double,actor:s.copy?-1:s.actor,copy:s.copy,stage:s.stage,end:s.end,result:s.result,
  prompt:names(prompt),role:g.id===43&&owner?papeles[s.roles[s.secret]][0]:'',
  script:g.id===43&&s.copy?papeles[s.roles[s.secret]][1]:'',
  options:g.id===43?s.roles.map(i=>papeles[i][0]):[],
  vote:reveal?null:s.votes[p]??null,guess:reveal?null:s.guess[p]??null,points:s.points}
}
// Una entrada por tipo de pantalla. Solo guardamos ilustración, nunca cartas ni nombres.
const art=new Map()
function scene(id,s,human){
 const slot=id*2+Number(human), key=s.round+'-'+s.stage+'-'+s.effects
 const prior=art.get(slot)
 if(prior?.key===key)return prior.html
 const html=illustrate(id,s,human)
 art.set(slot,{key,html})
 return html
}
const illustrate=(id,s,human)=>{
 const reveal=s.stage==="reveal",hits=s.effects||0
 const [base,side,light]=id===43?['#261d56','#6437b1','#ffcb59']:id===44?['#32142b','#a42352','#ff9d67']:['#0b2a46','#126181','#61fce2']
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
 const body=id===43?
  '<path d="M-59 -23Q0 -62 59 -23L50 17Q0 77 -50 17Z" fill="#ffbf3f"/><path d="M-44 -9Q-25 -21 -11 0Q-30 15 -44 -9M44 -9Q25 -21 11 0Q30 15 44 -9" fill="#301b47"/><path d="M-18 17Q0 23 18 17Q0 43 -18 17" fill="#301b47"/><path d="M-61 -17L-76 -57L-48 -39L-36 -64L-18 -35Z" fill="#fa639b"/>':
  id===44?'<g transform="rotate(18)"><rect x="-16" y="-8" width="32" height="62" rx="14" fill="#ffaf63"/><circle cy="-20" r="36" fill="#fff6ca"/><path d="M-32 -29H32M-21 -43H21M-35 -15H35" stroke="#e49c71" stroke-width="4"/><circle cx="-13" cy="-8" r="5" fill="#26132a"/><circle cx="13" cy="-8" r="5" fill="#26132a"/><path d="M-8 1Q0 13 8 1" stroke="#26132a" stroke-width="3" fill="none"/></g>':
  '<path d="M-45 0L-35 -20V-40Q-35 -57 -19 -57H19Q35 -57 35 -40V-20L45 0V43Q45 57 30 57H-30Q-45 57 -45 43Z" fill="#adffdf"/><path d="M-42 12Q-10 -2 0 7T42 5V40Q42 54 28 54H-28Q-42 54 -42 40Z" fill="#2ec7ba"/><rect x="-38" y="-56" width="76" height="15" rx="6" fill="#ffcf72"/><text y="36" font-size="75" font-weight="950" text-anchor="middle" fill="#172f52">?</text>'
 const wings=repeat(2,i=>`<g transform="translate(${i*800}) scale(${i?-1:1} 1)">
 ${id===43?`
 <path d="M0 0H252Q167 33 60 167H0Z" fill="#180e37"/>
 <path d="M0 0H249Q153 94 58 99L122 185H0Z" fill="url(#pv-velvet)" stroke="#ffb452" stroke-width="4"/>
 <path d="M35 0L45 88L64 174M100 0L58 87M190 0Q132 63 72 83" fill="none" stroke="#270e49" opacity=".48" stroke-width="15"/>
 <rect y="87" width="70" height="13" rx="6" fill="${light}"/>
 ${repeat(10,j=>`<circle cx="${12+24*j}" cy="10" r="4" fill="#fff5aa"/>`)}
 ` : id===44?`
 <path d="M0 0H340L260 135H0Z" fill="url(#pv-bricks)"/>
 <g transform="translate(178 76) rotate(-9)" class="pv-neon">
 <rect x="-69" y="-35" width="138" height="70" rx="18" stroke="#ff416f" stroke-width="5" fill="#320f25"/>
 <g transform="scale(${i?-1:1} 1)"><text text-anchor="middle" y="16" font-family="system-ui" font-style="italic" font-weight="1000" font-size="54" fill="none" stroke="#ffe2a1" stroke-width="3">${i?'¡JA!':'JA'}</text></g></g>
 <path d="M0 134H350L340 172H0Z" fill="#461729"/>
 `:`
 <path d="M0 143Q82 87 166 130T330 159V180H0" fill="#084058"/>
 ${repeat(7,j=>`<path d="M${j*22} 170q-24 -34 0 -${40+(j*31)%89}q22 41 0 123" fill="${j%2?'#158694':'#28c2aa'}"/>`)}
 <path d="M92 163Q122 113 88 71M109 122Q150 126 148 76M100 100Q58 103 55 60M134 114L171 106" stroke="#ff827a" stroke-linecap="round" stroke-width="11" fill="none"/>
 <g transform="translate(222 78)"><g class="pv-swim">
 <path d="M-19 0L-47 -20V20Z" fill="#ff9877"/><ellipse rx="32" ry="19" fill="#ffcf72"/><circle cx="18" cy="-4" r="6" fill="#10294a"/>
 <path d="M-4 -18Q-15 0 -4 18" stroke="#fff4cc" stroke-width="9" fill="none"/></g></g>
 ${repeat(8,j=>`<circle class="pv-bubble" style="animation-delay:-${j*.47}s" cx="${65+j*34}" cy="${(j*53)%140}" r="${4+j%3*3}" stroke="#c3fffb" fill="#75fafa33" stroke-width="2"/>`)}
 `}
 </g>`)
 const costume=Math.floor(hits/3)%4
 const disguise=[
  '',
  '<path d="M0 0C-17 -21 -24 13 -46 -3Q-34 25 0 9Q34 25 46 -3C24 13 17 -21 0 0" fill="#33132e" stroke="#fff1ba" stroke-width="2"/>',
  '<path d="M-46 -2L-57 -40L-24 -21L0 -47L24 -21L57 -40L46 -2Z" fill="#ffcc41" stroke="#fff9bf" stroke-width="3"/><path d="M0 -29L10 -17L0 -6L-10 -17Z" fill="#f12679"/>',
  '<path d="M-55 -13H55V-7H50Q44 28 9 10L4 -4H-4L-9 10Q-44 28 -50 -7H-55Z" fill="#100b27" stroke="#7cfaff" stroke-width="3"/><path d="M-28 -9L-39 4M-17 -9L-31 7M34 -9L21 6" stroke="#fff9" stroke-width="3"/>'
 ][costume]
 const position=costume===2?(id===43?-30:-35):costume===1?(id===44?6:15):(id===44?-14:-4)
 const fx=id===43?'✦':id===44?'♪':'○'
 const finale=reveal?`<g transform="translate(400 83)"><g class="pv-rays">
 ${repeat(24,i=>`<path transform="rotate(${i*15})" d="M-3 -38L-12 -${i%2?120:175}H12L3 -38Z" fill="${light}" opacity="${i%2?.13:.26}"/>`)}
 </g><circle r="65" fill="none" stroke="${light}" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 12"/></g>`:''
 const svg=`<svg class="pv-banner" aria-hidden="true" viewBox="0 0 800 164" preserveAspectRatio="xMidYMid slice">
 <defs>
 <radialGradient id="pv-halo"><stop stop-color="${side}"/><stop offset="1" stop-color="${base}"/></radialGradient>
 <linearGradient id="pv-velvet"><stop stop-color="#532389"/><stop offset=".47" stop-color="#bb4cd1"/><stop offset="1" stop-color="#47197f"/></linearGradient>
 <linearGradient id="pv-beam" x2="0" y2="1"><stop stop-color="${light}" stop-opacity=".44"/><stop offset="1" stop-color="${light}" stop-opacity=".02"/></linearGradient>
 <pattern id="pv-bricks" patternUnits="userSpaceOnUse" width="92" height="44"><path d="M0 1H92M0 23H92M1 0V22M47 22V44" fill="none" stroke="#ff6779" opacity=".2" stroke-width="3"/></pattern>
 </defs>
 <rect width="800" height="164" fill="url(#pv-halo)"/>
 ${wings}
 <path d="M225 0H294L527 158H332ZM575 0H506L273 158H468Z" fill="url(#pv-beam)"/>
 ${finale}
 <ellipse cx="400" cy="147" rx="135" ry="12" fill="${light}" opacity=".28"/>
 ${repeat(16,i=>`<path d="M0 -7L2 -2L7 0L2 2L0 7L-2 2L-7 0L-2 -2Z" fill="${i%2?light:'#fff8eb'}" transform="translate(${(i%2?472:229)+i*13%98} ${18+i*59%117}) scale(${reveal?1.4:i%3?.55:1})"/>`)}
 <g transform="translate(400 86) scale(.94)"><g class="pv-mascot">${body}<g transform="translate(${id===44?5:0} ${position}) scale(.78)">${disguise}</g></g></g>
 ${id===45?'':repeat(14,i=>`<g transform="translate(${i<7?44*i:536+(i-7)*44} ${149+i%3*8})"><g class="pv-crowd" style="animation-delay:-${i*.13}s"><circle r="23" fill="${i%2?'#17152a':'#0d1023'}"/><path d="M-8 -5V0M8 -5V0" stroke="${light}" stroke-width="4" stroke-linecap="round"/></g></g>`)}
 </svg>`
 // Un nodo por ráfaga para que morphdom conserve la animación entre fotogramas.
 const burst=hits||reveal?`<span aria-hidden="true" class="pv-burst" id="pv-fx-${s.round}-${reveal?'end':hits}">${repeat(12,i=>`<i style="--dx:${(i%2?1:-1)*(12+Math.floor(i/2)*6)}%;--dy:${(i*47)%92-50}%;color:${i%3?light:'#fff'}">${fx}</i>`)}</span>`:''
 const action=['Estrellas','Notas','Burbujas'][id-43]
 const touch=human&&!reveal
 const next=['bigote','corona','gafas','sin disfraz'][costume]
 const tag=touch?'button':'div'
 return `<${tag} class="pv-stage"${touch?' data-a="spark" data-v="'+s.round+'"':''}>${svg}${burst}${!reveal&&(touch||hits)?`<span class="pv-touch">${touch?'Toca · '+action+' ':''}${hits%3}/3 → ${next}</span>`:''}</${tag}>`
}
function saludo(s,p,clock){
 const mine=p<0?-1:(p+Math.floor(s.round/2))%2
 const beat=clock>3?0:1
 const parts=s.chorus.map((text,i)=>`<span class="${i===beat?'pv-beat':''}"><b>${i===mine?'Tu parte · ':''}${i+1}</b> ${safe(text)}</span>`).join('')
 return `<aside class="pv-chorus"><strong>En coro · Opcional</strong><div>${parts}</div></aside>`
}
const safe=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function view(g,p){
 const s=g.s,human=p>=0,actor=human&&p===s.actor,reveal=s.stage==='reveal',never=g.id===45,dare=g.id===43
 const reward=s.double?4:2, open=g.t>=s.open, skipped=s.vote===-1
 const who=never?'Voto privado':s.copy?'Suplente':actor?'Tu turno':safe(g.names[s.actor])+' al micro'
 const btn=(a,v,label,selected)=>`<button${a==='vote'&&!open?' disabled':''}${a==='standin'?' aria-label="Pasar al suplente gratis"':''} data-a="${a}${ticket(s)}" data-v="${v}"${selected===undefined?'':' aria-pressed="'+(v===selected)+'"'}>${label}</button>`
 const group=(label,content)=>`<div class="pv-prompt">${label}</div><div class="pv-buttons">${content}</div>`
 const pass=human&&!reveal?(actor?btn('standin',0,'Pasar'):btn('skip',0,skipped?'Pasado ✓':'Pasar')):''
 const next=s.next<0?'':'Luego · '+safe(g.names[s.next])
 let controls='',info='',detail='',note='',status=''
 if(reveal){
  detail=human&&s.points[p]?'¡Sumas '+s.points[p]+' puntos!':s.double?'Llega la clasificación final':next||'Siguiente ronda en breve'
  if(human&&s.points[p])note=next
 }else if(never){
  info='Incluye tu sí. Con menos de tres respuestas o unanimidad se oculta el total y nadie puntúa.'
  note='Exacto +'+reward+' · A uno +'+reward/2+' · Pasar es gratis'
  if(human){
   controls=group('Tu respuesta privada',btn('confess',1,'Me ha pasado')+btn('confess',0,'Nunca'))+
    group('¿Cuántos sí?'+(skipped?' · Opcional':''),Array.from({length:g.names.length-1},(_,i)=>btn('guess',i+1,i+1,s.guess)).join(''))
  }
 }else{
  note=(dare?'Acierto +'+reward+(s.copy?'':' · Si aciertan, tú también sumas al actuar'):'Más de la mitad · Acierto +'+reward)+' · Pase gratis'
  if(actor){
   info=dare?'Actúa sin decir tu papel.':'Lee en voz alta o improvisa.'
   detail=dare?'Tu papel · '+safe(s.role):''
   controls='<div class="pv-buttons pv-end">'+(s.finish?'<button disabled>✓ Remate recibido</button>':btn('finish',0,dare?'Fin de escena':'Ya he rematado'))+'</div>'
  }else if(dare){
   info=s.copy?'Descifra al suplente.':s.audience||open?'Descubre el papel secreto.':ecos[(s.round+s.actor)%ecos.length]
   detail=s.script?'«'+safe(s.script)+'»':human?'':s.options.map(safe).join(' · ')
   if(human)controls=group('¿Qué papel interpreta?',s.options.map((x,i)=>btn('vote',i,safe(x),s.vote)).join(''))
  }else{
   info=s.copy?'Lee el chiste del suplente.':'Escucha el chiste. Anticipa la reacción.'
   if(human)controls=group('Tu reacción privada',btn('vote',1,'Me he reído')+btn('vote',0,'Cara de póquer'))
  }
  if(!dare&&human)controls+=group('¿Se reirá la mayoría?',btn('guess',1,'Sí',s.guess)+btn('guess',0,'No',s.guess))
  if(!open)status='Voto en '+Math.ceil(s.open-g.t)+' s o al rematar'
  else status='Votación abierta'
 }
 if(human&&!reveal){
  if(skipped)status=open?'Pase guardado · Puedes cambiar':'Pase guardado · '+Math.ceil(s.open-g.t)+' s hasta el voto'
  else if(s.vote!==null)status='✓ Guardado'+(!dare&&s.guess===null?' · Falta tu apuesta':' · Puedes cambiar')
  else if(s.guess!==null)status=never?'✓ Apuesta · Responde o pasa':'✓ Apuesta · '+status
  else if(!status)status='Pasa gratis o elige'
 }
 const [first,second]=s.result.split(' · ')
 const title=second&&!dare?second:first
 const count=second&&(dare?second:first)
 const scores=ids(g).map(i=>`<span class="${i===p?'pv-self':''}">${safe(g.names[i])} <b>${g.scores[i]}</b></span>`).join('')
 const clock=Math.max(0,Math.ceil(s.end-g.t))
 return `<section class="pv-show pv-${g.id} ${reveal?'pv-reveal':''}">
 <div class="pv-header"><span>${s.round+1}/${s.rounds}${s.double?' ×2':''}</span><b>${reveal?['El personaje era…','Veredicto del público','Recuento secreto'][g.id-43]:who}</b><span>${clock} s</span>${pass}</div>
 <div class="pv-time" aria-hidden="true"><i style="transform:scaleX(${Math.min(1,clock/(reveal?6:s.duration-6))})"></i></div>
 ${scene(g.id,s,human)}
 <div class="pv-card">
 ${reveal?`<div class="pv-finale" role="status"><h2>${safe(title)}</h2>${count?`<b class="pv-tally">${safe(count)}</b>`:''}</div>`:`<h2>${safe(s.prompt).replace(' · ','<br>')}</h2>`}
 ${detail?'<strong class="pv-detail">'+detail+'</strong>':''}
 ${s.audience?'<aside class="pv-ensemble"><b>Público · Opcional</b> '+safe(s.audience)+'</aside>':''}
 </div>
 <div class="pv-pad">${status?'<div class="pv-signal"'+(open||skipped?' role="status"':'')+'>'+status+'</div>':''}${controls}</div>
 <div class="pv-extra">${info?'<p>'+info+'</p>':''}
 ${reveal&&s.chorus?saludo(s,p,clock):s.cue&&!s.audience&&(never||!reveal)?'<aside class="pv-cue">'+(never?'':'Extra opcional · ')+safe(s.cue)+'</aside>':''}
 ${note?'<p class="pv-note">'+note+'</p>':''}
 ${!human&&!reveal&&next?'<p>'+next+'</p>':''}</div>
 </section><div class="pv-scores">${scores}</div>`
}
globalThis.previa={init,tick,act,bot,view,publicState}
})()
