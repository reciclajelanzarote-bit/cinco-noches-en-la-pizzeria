# Traspaso: «5 Noches en el Sistema 2»

Escrito el 1 de enero de 2027 para seguir en otra cuenta de Claude. Léelo entero antes de tocar nada.

**El repositorio es público.** No escribas correos, contraseñas, identificadores de cuenta, tokens ni datos privados.

## Estado

- Rama: `claude/project-thread-kf65ku` (sigue a `claude/project-thread-wxtquw`) (la del primer juego es otra; ver `TRASPASO.md`, que no va en el comprimido).
- **La segunda parte NO está publicada.** El primer juego sigue en su web y no se toca: https://noche-en-el-sistema.luna-de-queso.workers.dev
- Pizzería nueva, «Pizza Cometa» (nombre puesto por Claude, sin confirmar).
- Pruebas: 181 pasan (`npm test`). `web/` está construido.

## Qué pidió la persona

- Juego nuevo aparte, con enlace nuevo en la cuenta de Cloudflare de Yerover.
- Pizzería y robots nuevos, todos animales: Pingo (pingüino de cuerda), Berta (hipopótama), Jacinta (jirafa), Vico (murciélago), Risco (hiena rota, en su sala sin cortinas, lenta) y Trasto (mapache que roba pilas por los conductos).
- Los robots nuevos se ven nuevos. Solo la hiena está destrozada. Los cuatro antiguos, viejos, en «Partes y Servicio».
- Oficina abierta sin puertas: dos conductos sin rejas y una gran entrada delante.
- Máscara contra nuevos y viejos; el tiburón viejo (pasillo, desde la noche 2) solo se va con la luz.
- Linterna con pilas que no se recargan. Cámaras y salas oscuras. En los conductos, tumbados y mirando al jugador.
- Pasillos sin pared al fondo (conectan con otro).
- Parecido a Five Nights at Freddy's 2 en mecánicas y tensión, con personajes propios.
- Con modo historia y sin multijugador.
- Todo distinto del primer juego: intro, escenarios, pantallas.

## Jueces (dos, Sonnet 5.6, misma escala)

| Ronda | Notas |
| --- | --- |
| 1 | 5,6 y 5,5 |
| 2 | 6,0 y 5,6 |
| 3 | 6,2 y 6,3 |
| 4 | 6,3 y 6,3 |
| 5 | 6,85 y 6,3 |
| 6 | 7,2 y 6,4 (uno la daba por publicable, el otro no hasta arreglar la hiena) |
| 7 | 6,3 y 5,9 (el juego tal como llegó de la otra cuenta) |
| 8 | 6,6 y 6,9 |
| 9 | 6,9 y 6,6 |
| 10 | 6,7 y 7,0 |
| 11 | 7,0 y 7,2 |
| 12 | 7,3 y 7,1 |
| 13 | 6,9 y 7,3 |
| 14 | 7,1 y 7,3 |
| 15 | 6,9 y 7,1 |
| 16 | 7,4 y 7,1 |
| 17 | 7,3 y 7,3 |

Meta pedida: 8 (o 8,5). En una tarjeta eligió «Seguir hasta el 8» antes de publicar. Después de la ronda 6 se arregló la hiena en la entrada y otras quejas; **esos cambios no están puntuados**.

Método: encargo sin notas anteriores (`herramientas/ENCARGO-JUECES.md` es el del primer juego; quitar el multijugador y poner el modo historia como séptimo papel), fotos nuevas de la versión actual y dos jueces por separado.

## Hecho después de la ronda 7

- Arreglado el fallo que cortaba la partida al morir por la hiena o por un viejo. Ataques, gritos y fotos propios para los cinco, y los nueve en Extras.
- Andan plantando los pies, cada uno con su llegada, y se les ve dar la vuelta e irse.
- Historia: cinco escenas y cinco juegos distintos (`src/juegos.js`).
- Avisos la primera vez que aparece cada peligro (`LECCIONES` en `src/main.js`); la ayuda es corta.
- Linterna más necesaria. Cuánto se gana: `npm run sim` (usa `Night2`).
- Máscara (`blender/mascara2.py`) y oficina (`blender/salas2.py`, `blender/carteles2.py`) nuevas.
- Para importar los muñecos en `bpy` hay que quitarles antes la compresión meshopt y el color por vértice con gltf-transform.

## Hecho después de la ronda 8

- Historia rehecha: escenas con niños, Lucía y Tomás (`src/gente.js`, `blender/gente.py`), cinco maneras de buscar, cables y comedor en 3D, pausa. Los cinco juegos se han ganado enteros en el navegador con un jugador automático.
- Cada uno llega a la entrada de una manera (`entra` en `src/world.js`) y se da la vuelta a pasitos (`gira`). La jirafa ya no se pone de lado.
- Conductos: agachados y asomándose (`tumbado`). Antes iban tumbados, como se pidió, pero se veían mal y la persona pidió arreglarlo.
- Luz propia en cada ataque (`LUZ_ATAQUE`) y las caras encuadradas.
- Noches 4 a 6: el tiburón no coincide con otro en la oficina y la linterna gasta menos (`AHORRO` en `src/engine2.js`).
- Ayuda con todos (`HOW_OTROS` en `src/story.js`) y paneles a dos columnas con los botones siempre a la vista.
- Cámaras sin linterna: silueta y ojos. Suelo de la entrada sin franja negra.

## Hecho después de la ronda 9

- Estilo pedido por la persona: guapos, no realistas, que den miedo pero no tanto; la oficina, al mismo nivel. Los muñecos son cáscaras pintadas y limpias, esculpidas en `blender/caras.py` y `blender/escultura.py`. Los cuatro viejos llevan la misma cáscara, pero gastada y rota (`blender/viejos.py`).
- Cada muñeco: `python blender/personajes2.py carpeta nombre` (vico, trasto, berta, jacinta, pingo, risco) o `python blender/viejos.py carpeta bruno`; después `gltf-transform` weld, simplify (0.45, error 0.0006), webp (86) y meshopt a `web/assets`.
- Retratos para carteles y fichas: `blender/retratos.py`, luego `blender/carteles2.py`. Oficina: `blender/oficina.py`.
- Personas con cara, gestos, pelo y ropa (`blender/gente.py`, `src/gente.js`). Escenas por planos (`tomas` en `src/recuerdos.js`).
- Final jugado, «Las nueve en punto» (`final` en `src/juegos.js`, `FINALES` en `src/recuerdos.js`): cuerda o linterna; cuatro finales según salgan todos los niños y qué se haga con la llave.
- Noche 1: cosas raras que no piden respuesta (`rarezas` en `src/main.js`). Noche 3 en adelante: el horno de Berta, que se corta alumbrándola en la cámara 7 (`HORNO`, `HAMBRE` en `src/engine2.js`).
- Dificultad más suave en las noches 4 a 6 (`AHORRO`, `ROBO`): `node test/balance2.mjs`.
- Mando probado solo con uno simulado. Ayuda con una ficha por personaje.

## Hecho después de la ronda 10

- Oficina oscura con charcos de luz, linterna que tiembla y zonas que tapan (`PANO_FRAG` en `src/world.js`, `tapas_of` en `blender/oficina.py`). Comedor con carteles nuevos.
- Mirar las cámaras sirve: el muñeco al que has visto tarda más en atacar y se va antes; el que no has visto desconfía de la máscara y puede volver (`VISTO`, `CAUTO`, `DESCONFIA` en `src/engine2.js`).
- Los textos de sonido ya no dicen el lado, salvo con su opción. Volumen de voces, efectos y ambiente por separado. La noche se guarda sola y se puede seguir desde el menú.
- Los juegos de la historia cambian a mitad (`src/juegos.js`). Más luz en las escenas de la historia (`world.filo`).
- Ataques más distintos, sangre con aspecto líquido, gente con mejor cara y pelo.
- Posturas según la sala (`ESCENA` y `QUE_HACE` en `src/world.js`). Telón de Pingo recogido con cordón (`blender/salas2.py`, sala `reef`).
- Una sala se dibuja con `K=1 M=80 python blender/salas2.py carpeta reef` (con las letras en `carpeta/fonts`), luego `blender/comprime.py` y meshopt para el glb.

## Hecho después de la ronda 11

- Al que no se ha visto por la tele no le engaña la máscara hasta que se le deslumbra (`c.sabe` en `src/engine2.js`). Las noches 1 y 2 tienen llegadas y sustos fijos (`GUION`, `SUSTO`). Equilibrio repasado para que no mate siempre Vico.
- Final de la historia en tres partes: la canción, pasar lista y acompañar a Lucía (`final` en `src/juegos.js`).
- Taller (`taller` en `blender/salas2.py`): ya es una sala dibujada como las demás, no piezas del primer juego.
- Comedor y taller llevan una segunda imagen sin muebles (`VACIA` en `src/world.js`, `MUEBLES` en `salas2.py`) para no ver las mesas dos veces al mover la cámara. Solo esa: `SOLO_VACIA=1`.
- Manos y pelo de la gente (`blender/gente.py`). Fondo sonoro por capas con silencios (`capas`) y un motivo por personaje (`delata`) en `src/audio.js`.
- Fuera del juego el código del primero (turno a pie, compañía, cuentos, quinto traje). Sus carpetas `src/turno`, `src/red` y `src/abierto` siguen en el repositorio, pero no se empaquetan.

## Hecho después de la ronda 12

- Reglas: quien llega sin que lo hayas visto venir aguanta más la luz (`osadia`), así que las cámaras cuentan. Las risas y las chispas castigan si se dejan pasar. Curva creciente. Suceso propio en las noches 3 a 6 (avería, Berta pasa lista, la canción de Pingo, la función). Trasto ya en la noche 1.
- Historia: cada juego tiene segunda parte en `src/juegos2.js` (los que se callan, llevar el compás, cerrar el pecho, sacar a los niños, aguantar la respiración). Si se pierde ahí, se repite solo esa mitad (`r.parte`).
- Voces de Lucía, los niños y Berta contando: `blender/voces3.py`. Sonidos que delatan a cada uno: `blender/motivos.py` (`motivo_*.mp3`), ya no son pitidos.
- Personas: ojos y párpados sueltos que se mueven, codos y rodillas que doblan (`src/gente.js`).
- Cámaras 1, 3 y 9: cada vez que se abren, otro cuadro (`CUADROS` en `world.js`), desde la una.
- Ataques de Berta, Jacinta y la cabra: mejor encuadre y luz. Trasto y Vico llenan el conducto.
- Opciones en cuatro grupos, README nuevo y 4 MB menos de descarga en segundo plano.

## Hecho después de la ronda 13

- Sucesos de las noches 3 a 6 representados en el pasillo (`actua`/`representa` en `src/world.js`), avisos en una columna y Berta contando con voz.
- Curva más suave en `src/engine2.js`: hay peligro en la 2 y mirar las cámaras pesa más.
- La oficina cambia cada noche: `src/noches.js` (tinte, dibujos, rayas de tiza, letras fundidas, «FALTA UNO»).
- Juegos de la historia con las manos (`src/manos.js`): girar la llave de Pingo (se separa de su malla al cargar), la manivela de la caja de música y los tornillos, y arrancar las clavijas. Todos valen también manteniendo pulsado o con Enter. La cámara se mueve con cada juego.
- Gente (`blender/gente.py`, `src/gente.js`): rizos en muelle, ropa estampada distinta (`dib` 1 a 4), pliegues y cambio de peso.
- Ataques: el muñeco llega por donde estaba (`de`) y cada uno acaba con otro encuadre (`fin`). Cada cámara tiene su color (`TINTE_CAM`).

## Hecho después de la ronda 14

- **Fallo gordo arreglado:** la oficina se dibujaba estirada a lo ancho (faltaba `updateProjectionMatrix` al cambiar de tamaño). Encuadre nuevo a 51 grados.
- Curva: Risco entra en la noche 4, algo de peligro en la 1 y una 3 menos brusca (`MAS`, `AIRE`, `CORTESIA` en `src/engine2.js`).
- Sucesos del pasillo: llegan y se giran de uno en uno. El aviso rojo solo dice la solución la primera vez o con ayuda (`save.lecc`).
- Objetos en 3D que cambian cada noche (`src/noches.js`: globos, banderines, lámpara caída, cabezas de los viejos en la mesa).
- Caras distintas por persona (`cara` y `iris` en `src/recuerdos.js`, se deforman en `src/gente.js`).
- Historia: a las dos derrotas, «Más despacio» y «Ver cómo acaba». Nombres a los pies. El texto de arriba se aparta al leerlo (`leido`).
- Menús como carta vieja (`--papel` en `src/cometa.css`), subtítulos que duran según su largo, fondos largos (`blender/fondos.py`).

## Hecho después de la ronda 15 

- Sin pilas no se muere de golpe: `apagon` en `src/engine2.js` (`seApaga`, `stepApagon`) y `acecha` en `src/world.js`. Máscara mientras te mira, fuera cuando cierra los ojos; a la tercera ataca. Las horas corren un poco más.
- Sucesos a hora variable y, desde la noche 4, un segundo suceso sorteado (`OTRO_SUCESO`).
- Gestos propios delante de la mesa (`gesto` en `src/world.js`) y ataques con puesta en escena propia (`PUESTA`).
- Las personas mueven la boca (`parteGesto` y `HABLA` en `src/gente.js`). Tele y cuerda también se pueden cambiar de tecla.
- Conductos: salen por encima de la mesa (`tumbado`). A Risco le saltan piezas (`piezas`). Ruidos del edificio (`EDIFICIO`).

## Hecho después de la ronda 16 (los jueces aún no lo han visto)

- Apagón con amagos y relevo de muñeco, y nunca menos de 0,9 s para reaccionar.
- Quien llega sin ser visto da menos margen ya en la noche 2: mirar las cámaras importa.
- Lámpara del pasillo nueva, figuras de la función separadas, mandos que se atenúan sin tocar (`calma`).
- Pendiente de la ronda 16: muñecos con esqueleto que se deforme, caras de personas más expresivas, juegos de la historia con más decisiones, último capítulo más claro.

## Falta

Lo que digan los jueces de la última ronda (`/mnt/project-files/jueces/` en el proyecto de Claude).

**Sin probar:** sonido oído por alguien, móviles reales, fluidez y una noche entera ganada a mano en el navegador.

## Compilar y probar

```
npm ci
npm run build      # genera web/
npm test
```

Reglas de la oficina: `src/engine2.js`. Historia: `src/recuerdos.js`. Textos: `src/story.js`. Estilos propios: `src/cometa.css`. Salas: `blender/salas2.py` (Blender como módulo de Python, `bpy`) y `blender/comprime.py`. Voces: `blender/voces2.py`. Fotos: `cd herramientas && node juego.mjs guion.mjs`.

## Publicar

1. `wrangler.jsonc` ya apunta a un Worker nuevo, `noche-en-el-sistema-2`: no pisa el primero.
2. `npx wrangler login --device --browser=false --scopes account:read user:read workers_scripts:write pages:write`; la persona escribe el código con la cuenta de Yerover abierta.
3. `npx wrangler whoami` para comprobar la cuenta, y `npm run publicar`.
4. Abrir el enlace antes de pasarlo (tarda un par de minutos en tener https).
5. Si la nube no deja entrar, hay que permitir `api.cloudflare.com` y `dash.cloudflare.com` en los ajustes de red.

## Cómo trabaja la persona

- En español llano, mensajes cortos, sin palabras técnicas ni rayas largas, con fotos de cada avance.
- Trabajadores y jueces en Sonnet 5.6, no Opus. Le preocupa gastar uso.
- Avisar al empezar cada ronda de jueces y dar las notas reales. Jueces siempre antes de publicar.
- No parar a esperar sin necesidad.
- No comprar nada sin preguntar. No copiar personajes ni usar Fall Guys o Gang Beasts de referencia.
- No usar el MacBook Air. Si hace falta un ordenador suyo, solo el MacBook Neo.
- El juego nunca va en la cuenta de Cloudflare de su otro negocio.
- Terror, y que vaya fluido en móviles (60 imágenes por segundo).

## Hecho después de la ronda 16, segunda tanda (historia)

- **Una decisión en cada juego de la historia** (`src/juegos.js`, `src/juegos2.js`): en el ensayo se puede callar a uno antes de la última canción (menos que recordar, pero ese se baja del escenario y luego se acuerda, `r.mudo`) y pedir que repitan a cambio de medio paso; con Pingo, girar deprisa hace ruido y hay dos monedas para distraerlo; a Risco se le deja puesto un cable, los ojos o la mano (`r.dejo`), y eso cambia la parte de los tornillos; en el comedor, esconderse bajo la mesa (`AGUANTA`) y tirar un vaso (`VASOS`); en el turno, elegir escondite (`ESCONDITES`).
- **Último capítulo**: filo de luz cálida en las personas (`filo()` en `gente.js`) y claridad en el suelo.
- **Cuerpos que se doblan** (`LEGS`/`carne` y `blando()` en `world.js`): la espalda se dobla desde la cadera sin mover los pies, la tripa bota al pisar y las orejas llegan tarde. Sin modelos nuevos.
- **Personas**: miran al muñeco más cercano (`gente.mira`), cejas con vida, cabeza algo menor y postura de miedo.
- Para probar: `__noche.hist.final()` abre el último capítulo jugable.

## Estado (2 de enero de 2027, tarde)
La persona paró el proyecto a las 11:30 y lo retomó a las 16:25. Nada publicado: espera al 10 de los jueces o a que ella diga otra cosa.
- **Ronda 18:** 7,35 y 7,1. Las nueve salas nuevas ya están a tamaño real, con miniaturas, portada y dibujos de capítulos.
- **Arreglado después:** en la historia las opciones se tocan sobre las cosas (`situa` en `recuerdos.js`, `.r-cosa`); cada visita a la puerta tiene otra postura (`planta` en `world.js`); las noches 1 y 2 tienen suceso (`SUCESO` en `engine2.js`); cámaras a oscuras con visión nocturna (`uNoc`); sangre sin gotas redondas (`lensBlood`); gritos con capas propias (`scream`); a Trasto se le espanta a golpes en la mesa (`golpear`, botón `b-golpe`): tres a oscuras, uno con la luz encima.
- **Ronda 19:** 7,6 y 7,47 (la mejor). Arreglado después: posturas en la puerta con las manos en el marco y la barbilla en la mesa (`planta`), noche 6 más dura, visión nocturna que deja al muñeco en bulto, función en corro (`representa`), puerta de la taquilla, enchufes, chispas y destornillador (`src/chapa.js`, `destornillador` en `manos.js`), parpadeo y pelo de la gente, dientes de Berta (`dientes(..., 'viejo')` en `caras.py`), letrero de Pingo más bajo.
- **Ronda 20:** 7,4 y 7,1. Piden peligro en las noches 1 a 3, personas menos tiesas, finales de ataque más claros y menos texto en la historia. Arreglado después (los jueces aún no lo han visto): `APURA` y `GUION` en `engine2.js`, `PRONTO` y `PRESAGIO` en `main.js`, garganta de Berta (`uGar`) y salto de Jacinta (`REMATE.tima`), posturas y sombra de la gente (`gente.js`), textos cortos con la explicación entera en «?» (`c.pista`). Se le ha preguntado a la persona si espera al 10 o decide ella cuándo subirlo.
- **No se toca:** la oficina y el pasillo que se ve desde ella, aunque los jueces lo critiquen.

## El local nuevo (2 de enero)
- La persona pidió un restaurante nuevo: el de antes repetía la planta del primer juego. **La oficina y el pasillo que se ve desde ella no se tocan.** Le gusta de referencia el ambiente de la segunda parte de Five Nights at Freddy's (fiesta, regalos, caja de música), sin copiar nada.
- Idea: Pizza Cometa está en un antiguo planetario. Salas en `blender/local.py` (lo lee `salas2.py` y manda sobre las viejas): salón con ventanal y columna de seta, obrador con horno de cinta y cámara fría, túnel redondo, parque de bolas, almacén con el proyector de estrellas y trajes vacíos, cueva de hielo de Pingo, escenario de luna bajo la cúpula.
- Se dibujan con `K=.9 M=34 python blender/salas2.py carpeta sala` (carpeta con `fonts` y `posters`), luego `comprime.py` y meshopt. Con `--prev` sale una prueba en un par de minutos. Los letreros no alumbran (`emission_sampling = 'NONE'`): alumbran las lámparas.
- `src/caja.js`: la caja de música de Pingo. La tapa se abre según baja la cuerda y él sube sobre su plato; sin cuerda, sale. Se coloca en `pingoEnCaja` y `cajaAnda` de `src/world.js`. En los recuerdos está abierta a un lado.
- Pilas: el fallo de que se vaciaban en segundos estaba en `AHORRO` de `src/engine2.js`. La linterna se apaga sola a los 7 s sin nadie delante (`OLVIDO`).
- Finales de ataque propios (`REMATE` en `src/clips.js`), pasillo distinto cada noche (`PASILLO` en `src/noches.js`), voces de los niños rehechas (`blender/voces3.py`), manos propias en la historia (`src/brazos.js`, `blender/manos.py`).
- Copia privada para probar: `herramientas/privado.py`. Nada se publica hasta que los jueces den un 10, salvo que la persona diga otra cosa; a los jueces no se les dice la nota que se busca.

## Hecho después de la ronda 17 (los jueces aún no lo han visto)

- Suceso nuevo en las noches 4 a 6, `tapa` (`TAPA`, `sujetar`, `stepTapa` en `engine2.js`; `rejilla`, `pintaTapa` en `world.js`; botón `b-tapa`, teclas W o la del conducto): alguien empuja la tapa de un conducto y hay que sujetarla solo cuando empuja, porque cansa. Si cede dos veces, entra Vico.
- Primera noche: Pingo aparece un momento en la entrada a los 34-44 segundos (`raro.pronto` en `main.js`).
- Boca con el volumen de la voz que suena (`nivel` en `audio.js`, `gente.voz`). Botón «?» en los juegos de la historia. Posturas `alumbra` y `reloj`. Gotas de sangre más finas. Berta acaba tragándote.
- Pendiente de la ronda 17: voces de los niños menos forzadas, garras de Risco menos lisas, algo propio de cada noche en el pasillo, piel y ropa de las personas.
