# Traspaso: «Noche en el Sistema»

Lista maestra del proyecto, escrita el 30 de diciembre de 2026 para seguir en otra cuenta de Claude sin empezar de cero. Léela entera antes de tocar nada. El `README.md` explica cómo se juega y se arranca; aquí está lo que no se ve en el código.

**Este repositorio es público.** No escribas aquí correos, contraseñas, identificadores de cuenta, tokens ni datos privados de la persona.

## 1. Lo primero

| Qué | Dónde |
| --- | --- |
| Rama de trabajo | `claude/project-thread-xinwqh`. `main` tiene el juego antiguo |
| Pull request | n.º 1, abierto y sin fusionar. No fusionar sin que lo pida la persona |
| Web publicada | https://noche-en-el-sistema.luna-de-queso.workers.dev |
| Versión publicada | commit `26c86de` (31-12): el juego de `1bf2af5` más lo necesario para Google (`src/el-juego.html`, `robots.txt`, `sitemap.xml`, título y descripción). Ya está en esta rama; no borrarlo |
| Web antigua | https://cinco-noches-en-la-pizzeria.pages.dev (`f3a6fe5`). No tocarla ni borrarla sin preguntar |

**Objetivo de la persona:** un juego de terror de pizzería con animatrónicos, para web y móvil, con acabado de juego grande y mejor que los referentes. Quiere que dos jueces le den un 10. La última nota es 7,2 y 6,9.

**Siguiente paso acordado:** la ronda 24 de jueces, desde el 31 de diciembre. Avisar al empezar y dar las notas reales al acabar.

## 2. Cómo tratar con la persona

- En español llano, mensajes cortos, sin palabras técnicas. Nada de rayas largas.
- Un texto corto por cada cosa terminada, **siempre con fotos**. Las muertes y los cambios de imagen, con foto de cerca.
- No pasar 30 minutos sin noticias. Si pregunta «¿cómo vas?», contestar al momento con hecho, ahora y falta.
- Avisar de cada ronda de jueces cuando empieza y cuando acaba.
- Decir siempre la nota real y lo que no se ha probado. No prometer un 10.
- Decir claro si algo **ya está en la web** o solo hecho. Se confundía a menudo.
- Le importa mucho gastar poco: sin investigaciones largas, sin agentes de más y sin repetir pruebas que ya pasaron.
- Da libertad para mejorar por iniciativa propia (30-12, 02:33). Pide autocrítica: buscar los fallos antes que los jueces.
- Prefiere que se haga el trabajo a que se le den instrucciones para hacerlo.

## 3. Normas vigentes

**Prohibido**
- Usar el MacBook Air para nada: ni procesador, ni gráfica, ni su Chrome. Todo en la nube; si hace falta un ordenador suyo, solo el MacBook Neo.
- Poner el juego en la cuenta de Cloudflare de su otro negocio. Va en la cuenta de Yerover, que es solo para el juego.
- Comprar dominios o cualquier cosa de pago sin preguntar.
- Inspirarse en Fall Guys (no lo autorizó). Tampoco usar Gang Beasts.
- Medir los FPS. Lo pidió expresamente.
- Copiar personajes, bailes o música de otra saga. Todo es propio.

**Decisiones de diseño suyas, no cambiar sin preguntar**
- Referencia principal: Five Nights at Freddy's. Solo franquicias de terror. Para el movimiento, aire de GTA 6 sin gastar mucho.
- Terror extremo, oscuro, con sangre en los animatrónicos (se puede quitar en Opciones). Que no parezca infantil.
- Sonido envolvente para jugar con cascos.
- Cada noche, también la personalizada, deja elegir **modo libre** (a pie) o **modo normal** (oficina y cámaras).
- Tiko, el tiburón, es sordo y te sigue por el olfato. Otto, el búho, es ciego. Los que oyen también te oyen por el micrófono.
- Bruno, el toro, corre muchísimo y así se queda: le hace gracia. Se para si lo miras.
- La linterna va en la mano **derecha**.
- El multijugador (2 a 4 personas) pasa **dentro** de la pizzería. En los minijuegos bajan las persianas y nadie sale de la sala. Solo en «Turno de oficina» se anda libre por todo el local.
- Bate y granadas solo dañan a los animatrónicos. Entre personas, solo empujones.
- Al reaparecer toca una habilidad al azar, de diez. Aspectos vistosos, caídas graciosas con física, rueda de doce bailes con la B mantenida.
- Voz abierta entre jugadores. Juego instalable como aplicación.
- Menú de Extras (sustos, trofeos, muñecos, llamadas y finales). Contador de gente en el menú.
- Navidad siniestra del 1 de diciembre al 7 de enero, desactivable en Opciones.
- Muertes con electricidad, además de las normales.

**Ideas ya sustituidas, no recuperarlas:** recinto o mundo abierto exterior, «publicar solo con un 10», publicar desde el Mac, Tima ciega, bajar la velocidad de Bruno, juegos solo para tres.

## 4. Qué tiene el juego

- **Personajes:** Bruno (toro pizzero), Tima (cabra del timple), Otto (búho batería) y Tiko (tiburón marinero). En la historia, Anselmo Quesada, su hija Nela, el quinto traje y Marga, la voz de las llamadas.
- **Seis noches y la personalizada**, en dos modos. En el libre: 14 salas, escondites que se rompen, encargos, un suceso propio por noche, energía única, plano, mejoras en la taquilla entre noches (8), peluche que se mueve si no lo miras, espejos que reflejan a quien no está.
- **Los muñecos aprenden** tus trucos y los recuerdan la noche siguiente.
- **Modo historia:** cinco capítulos (1987 a 2017) con voz, quince papeles escondidos y dos finales.
- **Cintas jugables** en la recreativa.
- **Muertes** en dos actos, distintas por muñeco; una de cada tres, con descarga.
- **Multijugador:** once juegos en nueve salas, automáticos para rellenar, entrada con la partida empezada, repetición de la mejor caída, «el doble» que imita a una amistad.

## 5. Mapa del código

JavaScript puro con Three.js 0.188 y esbuild. `web/` es lo que se publica; `web/game.js` se genera con `node build.mjs`, no se edita. Cada archivo empieza con un comentario que dice qué hace.

| Zona | Archivos clave |
| --- | --- |
| Modo normal | `src/engine.js` (reglas), `src/main.js` (pantallas), `src/clips.js` (ataques) |
| Gráficos comunes | `src/world.js`, `src/luzfina.js` (luz de contacto, reflejos, haz), `src/rayos.js` (electricidad; interruptor `CORRIENTE`) |
| Modo libre | `src/turno/`: `reglas.js`, `local.js` (lo que se ve y oye), `remate.js` (muertes), `memoria.js`, `sucesos.js`, `plano.js`, `edificio.js`, `paredes.js`, `espejos.js`, `taquilla.js` |
| Historia | `src/turno/{relato,guion,historia,utileria,quinto,nela}.js` |
| Animatrónicos en movimiento | `src/abierto/bichos.js`. El andar está en la tabla `ANDAR` y el bloque que la usa: pies clavados, muelles, inercia |
| Personas | `src/abierto/{avatar,poses,aspectos,flojo}.js` |
| Multijugador | servidor: `src/red/{sala,abierto,mapa,mov}.js`; pantalla: `src/abierto/{cliente,escena,marcador}.js`; voz: `src/voz.js` |
| Navidad | `src/navidad.js`, `src/nieve.js`, `src/fecha.js`. Se fuerza con `localStorage.noche_navidad`; en Node, con `NAVIDAD=1` |
| Servidores | `server/worker.js` (Cloudflare, un Worker con salas) y `server/wifi.mjs` (casa) |
| Modelos, sonidos y voces | `blender/`. Voces con Kokoro-82M: `voces.py` (historia, un archivo por frase, con nombre según el texto) y `voces_recinto.py` (multijugador, todas juntas) |

**Trampas del código**
- El modelo comprimido pierde el eje de antebrazos y mandíbula. Se devuelve al cargar en `src/world.js` (`BISAGRA`). Si se regeneran los modelos, comprobar los codos.
- El `Reflector` de Three 0.188 no expone su cámara: la figura del espejo se enciende dentro de `onBeforeRender`.
- `src/engine.js` no se pasa por Prettier. El resto: `prettier --print-width 140 --single-quote`.
- El contador (`/api/visitas`) vive en la misma clase de salas para no necesitar migración.

## 6. Probar

```
npm ci
NAVIDAD=1 node --test test/*.test.mjs      # 146 pruebas, menos de 2 minutos
node test/e2e.mjs pie1                     # también real, historia, pieM, final, menu, pie2 a pie6
node server/wifi.mjs 8099                  # en otra ventana:
node test/cuatro.mjs http://localhost:8099 suelo3,oficina3   # cuatro navegadores
node herramientas/sim.mjs 1 10             # un robot juega la noche 1 diez veces
```

- `real` juega una noche a velocidad normal: tarda algo más de 5 minutos. Darle 15 de margen.
- Sin tarjeta gráfica todo va lento. Como mucho dos navegadores a la vez en 4 núcleos.
- Con `#prueba` en la dirección se salta la pregunta «libre o normal»; hay que poner `window.__elige = true`.
- Si algo falla, repetir solo lo que falló.

**Fotos** (`cd herramientas`; salen en `/tmp/ver`):

| Orden | Qué enseña |
| --- | --- |
| `node juego.mjs re.mjs bruno,tiko 0.5,1.3` | Muertes a pie, en esos segundos |
| `node juego.mjs el.mjs bruno 0.6,1.3` | Muertes con electricidad |
| `node juego.mjs and3.mjs tiko` | Andar y correr de lado, y cuánto resbala el pie (debe ser 0) |
| `node juego.mjs bi.mjs` | Los cuatro muñecos de cerca |
| `node juego.mjs nav.mjs '[["foto",x,z,giro,altura]]'` | Una sala desde un punto |
| `node juego.mjs in7.mjs JUEGO` | Un minijuego del multijugador |
| `node juego.mjs ko.mjs` | Muñeco tumbado en multijugador |
| `python3 montaje.py salida.png columnas ancho fotos…` | Junta fotos en una (necesita Pillow) |

## 7. Publicar

1. `npm ci`, pruebas y `node build.mjs`. Subir la rama a GitHub.
2. `npx wrangler whoami`: tiene que ser la cuenta de Yerover. La cuenta nueva de Claude no hereda el permiso. Para darlo: `npx wrangler login --device --browser=false --scopes account:read user:read workers_scripts:write pages:write`; la persona escribe el código, que dura 5 minutos, en la página que indica Cloudflare, desde Chrome y con la cuenta de Yerover abierta.
3. Mirar que no haya nadie jugando: al publicar se cortan las salas abiertas.
4. `npx wrangler deploy`. Es el Worker entero, gratis y sin migraciones nuevas.
5. Abrir la web y probar un modo de cada. `GET /api/visitas` debe dar el mismo número o más. **No hacer POST de prueba:** cuenta como una persona.
6. Pasar el enlace solo después de abrirlo uno mismo.

Si la nube no deja entrar en Cloudflare, la persona tiene que permitir en los ajustes de red `api.cloudflare.com`, `dash.cloudflare.com` y la web del juego. Para volver atrás: `npx wrangler rollback`.

## 8. Jueces

Dos jueces Sonnet 5.6, por separado, muy exigentes, con diez papeles cada uno. El encargo listo está en `herramientas/ENCARGO-JUECES.md`: usar **la misma escala** para poder comparar.

| Ronda | Notas | |
| --- | --- | --- |
| 1 | 5,1 y 4,8 | |
| 9 | 6,9 y 7,5 | La mejor de los primeros días |
| 18 y 19 | 5,7 y 5,8; 5,0 y 5,9 | Listón más alto y multijugador ya dentro |
| 20 | 5,1 y 5,2 | |
| 21 | 7,25 y 7,4 | Encargo nuevo con escala escrita; parte de la subida puede venir de ahí |
| 22 | 6,9 y 7,0 | |
| 23 | 7,2 y 6,9 | Quejas atendidas en `1bf2af5` |
| 24 | 7,3 y 7,2 | 31-12. Habilidades siniestras y primeras mejoras en la rama `claude/project-thread-8918my`, sin puntuar ni publicar |

**Método**
1. Puntuarse antes por los diez papeles, con fotos nuevas, y escribir la nota y las quejas esperadas.
2. Arreglar la causa de cada queja, no la foto señalada. Primero lo que toca más papeles.
3. Encargo sin notas anteriores ni opiniones. Solo fotos de la versión actual, de cerca y con luz; secuencias para el movimiento.
4. Comparar con lo previsto y apuntar en qué se falló.
5. No bajar el listón ni inflar.

**Lo que siempre penalizan:** muñecos con poco peso, muertes que se congelan, encargos de ir y mantener, minijuegos parecidos o con poco miedo, salas iguales, rótulos que se pisan, archivos muy grandes, voz sin servidor intermedio.

## 9. Errores cometidos y cómo evitarlos

| Qué pasó | Qué hacer |
| --- | --- |
| Se arreglaba la foto señalada y la nota no subía | Buscar la causa; medir con la misma foto antes y después |
| Un brazo parecía despegado y se dejó pasar como «cosa de la foto». Era un fallo real del eje del codo | Si una foto se ve rara, mirar los datos del esqueleto |
| Se dieron a los jueces fotos viejas, lejanas y oscuras | Regenerarlas todas en cada ronda |
| Se le dijo al jurado la nota que ponía la persona, y eso sesga | Encargo neutro |
| Se usaron referentes no autorizados | Solo terror |
| Se pasó un enlace recién creado que aún no tenía https | Abrirlo antes; tarda un par de minutos |
| Se dependía de un Mac encendido para publicar | Publicar desde la nube |
| Largos ratos sin decir nada | Aviso corto en cada paso largo |
| Escondido en una taquilla se ganaba la noche | Tras tocar reglas, pasar el robot (`sim.mjs`) |
| Automáticos casi parados tras un cambio y nadie lo vio | Probar con automáticos, no solo con personas |
| Prueba `real` cortada por darle poco tiempo | 15 minutos de margen |

## 10. Pendiente

1. Ronda 24 hecha. Lo nuevo está en `claude/project-thread-8918my` (sale de `xinwqh`): unirlo antes de publicar. Falta: muertes de los otros, noches 5 y 6 (ser visto pesa poco y luego la dificultad salta), decorado más variado y andar.
2. Seguir mejorando el andar y los gráficos, que es lo último que pidió.
3. **Tráiler en YouTube:** hecho pero sin subir. Canal «Yerover Juegos» (@YeroverJuegos) creado. La persona quiere que lo suba Claude, como «No listado». Falta su permiso de YouTube para ese canal. Título: «Noche en el Sistema | Tráiler oficial». La música es de su vídeo de referencia: puede haber reclamación. Tampoco ha dicho si el vídeo le gusta.
4. Preguntas que solo decide la persona: partida rápida pública (desconocidos con voz), servidor intermedio de voz (servicio externo), y si se fusiona el pull request.
5. MacBook Neo: quedó a medias que no se duerma al cargar (Ajustes, Batería, Opciones, «Impedir el reposo automático…»). Ya no hace falta para publicar.

**Sin probar nunca:** varias personas reales a la vez, casas distintas (la partida debería ir; la voz puede no conectar), micrófonos y cascos reales, móviles reales, tarjeta gráfica real, el sonido oído por alguien, y las muertes nuevas vistas en la web publicada.

## 11. Lo que no está en este repositorio

Estaba en los archivos del proyecto anterior. La cuenta nueva no lo ve; si hace falta, la persona tiene que descargarlo y volver a subirlo.

| Archivo | ¿Hace falta? |
| --- | --- |
| `video/noche-en-el-sistema-presentacion-1080p60.mp4` (154 MB) | **Sí**, para YouTube |
| `video/fuente-video.zip` (6 MB) | **Sí**, si se quiere cambiar el tráiler. 30 s, 93,75 pulsos por minuto, golpes en 0,26 + 0,64·n segundos, firma «CREADO POR YEROVER» |
| `video/noche-en-el-sistema-presentacion-ligero.mp4` (31 MB) | Opcional |
| Vídeo de referencia que subió la persona | Opcional |
| `capturas/` (98 fotos, avances 1 a 85) | Opcional; se rehacen con `herramientas/` |
| Los tres `.zip` del juego | No: salen de aquí. `web/` es la versión para una persona y `node build.mjs wifi` crea la de casa |
