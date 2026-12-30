# Noche en el Sistema

Juego de terror para web y móvil. Trabajas de noche en la pizzería La Luna de Queso y los muñecos no duermen. Aguanta de 12 a 6.

![Portada](web/assets/portada.jpg)

## Publicarlo

Hay dos formas de publicar el juego. Las dos son gratis.

**Con salas para cuatro y chat de voz (recomendada).** Hace falta una cuenta de Cloudflare.

```
npm install
npx wrangler login     # abre el navegador para dar permiso
npm run publicar       # crea la web y la sube
```

Al terminar sale una dirección que acaba en `workers.dev`. No hay que configurar nada más: `wrangler.jsonc` ya crea la web y las salas.

**Solo las noches de una persona.** Sube la carpeta `web/` a cualquier alojamiento, por ejemplo Cloudflare Pages. El botón «Jugar en compañía» avisará de que esa copia no tiene salas.

## Jugar por el Wi-Fi de casa, sin internet

Un solo ordenador hace de servidor y necesita [Node](https://nodejs.org).

```
npm install
npm run wifi
```

Sale una dirección para los demás ordenadores. La que empieza por `https` permite el chat de voz. El navegador avisa la primera vez porque el certificado lo ha creado tu ordenador: elige «Avanzado» y «Continuar».

Con `node build.mjs wifi` se crea `dist/noche-wifi`, una carpeta que se abre con doble clic en Mac o Windows.

## Instalarlo como aplicación

En el menú, «Instalar como aplicación». En el móvil se abre a pantalla completa, sin la barra del navegador. En el ordenador queda en su propia ventana. Hace falta que la dirección empiece por `https`.

## Opciones

- La primera noche tiene una guía de ocho pasos que se puede saltar.
- Tres dificultades: con ayuda, normal y experta.
- Se pueden cambiar las teclas, agrandar el texto, describir los sonidos en pantalla, quitar la sangre y reducir los destellos.
- Se juega con teclado y ratón, con el dedo o con un mando de consola.

## Jugar en compañía: dentro de la pizzería

Una persona crea la sala y pasa el enlace. Entran de dos a cuatro personas, cada una en su ordenador o móvil y desde cualquier casa. Los huecos se pueden llenar con jugadores automáticos.

«La noche entera» pasa dentro de una pizzería de nueve salas que cambia en cada partida: seis rondas de juegos distintos con recreo entre una y otra. En cada juego bajan las persianas y nadie sale de esa sala (o de los pasillos). Solo en «Turno de oficina» se anda libremente por todo el local. También se puede elegir un solo juego.

| Juego | Tipo |
| --- | --- |
| Reparto salvaje | Todos contra todos |
| Turno de oficina | Todos a una, por toda la pizzería |
| La careta | Todos contra todos |
| Trastos vivos (escondite) | Uno contra el resto |
| Chatarra maldita | Cooperativo |
| Se hunde | Todos contra todos |
| Carrera de medianoche | Todos contra todos |
| La corona de queso | Todos contra todos |
| El molinillo | Todos contra todos |
| Que no te vea | Todos contra todos |
| Bolazo | Por equipos |

Los animatrónicos andan sueltos. Un palazo por la espalda los tumba; de frente hacen falta tres. El bate y las granadas solo les dañan a ellos: entre personas solo hay empujones. Cada vez que alguien reaparece le toca una de diez habilidades al azar.

| Tecla | Acción | Tecla | Acción |
| --- | --- | --- | --- |
| WASD | Moverse | Q | Habilidad |
| Espacio | Saltar | G | Granada |
| Mayús | Correr | C | Lanzarse |
| Clic o F | Bate | B (mantener) | Rueda de 12 bailes |
| Clic derecho o E | Empujar | M | Voz |

Hay 14 aspectos. Los juegos, los bailes, la música y los aspectos son originales.

Todo lo decide el servidor de la sala y a cada pantalla solo le llega lo que su papel puede saber. La voz va directa de un ordenador a otro. Para encontrarse, los navegadores preguntan su dirección a un servidor público de Cloudflare (`stun.cloudflare.com`).

## Tocar el código

| Carpeta | Qué hay |
| --- | --- |
| `src/` | El juego: `engine.js` (reglas), `world.js` (3D), `audio.js`, `story.js` (textos), `main.js` (pantallas) |
| `web/` | Lo que se publica. `game.js` se genera, no se edita a mano |
| `blender/` | Guiones que crean personajes, salas, carteles, sonidos y voces |
| `src/red/` | Las reglas de la pizzería compartida y la sala. Lo usan los dos servidores |
| `src/abierto/` | Lo que se ve de la pizzería compartida: cámara, personajes, animatrónicos, bailes, efectos y marcador |
| `src/multi.js`, `src/voz.js` | Pantallas en compañía y chat de voz |
| `server/` | `worker.js` para Cloudflare y `wifi.mjs` para casa |
| `test/` | Pruebas |

```
npm install
npm run build     # src/ -> web/
npm test          # reglas del juego
npm run sim       # mil partidas por noche con jugadores automáticos
npm run e2e       # recorre el juego en un navegador (necesita Playwright)
node test/cuatro.mjs http://localhost:8080 mando,noche,corona3   # cuatro navegadores en la misma sala
node test/cuatro.mjs https://localhost:8081 voz                  # chat de voz con micrófonos simulados
node test/ataque.mjs 8080                       # mensajes rotos y conexiones falsas contra el servidor de casa
node test/guia.mjs                              # guía de la primera noche y mando simulado
node test/escenas.mjs                           # la escena propia de cada noche
node test/opciones.mjs                          # teclas, texto grande, dificultad y plano
node test/instalar.mjs                          # instalación y juego sin conexión
node test/apaisado.mjs comanda,fusibles         # nada cortado ni tapado en un móvil
```

## Personajes

Bruno (toro pizzero), Tima (cabra del timple), Otto (búho batería) y Tiko (tiburón marinero) son diseños propios. Sustituyen a los nombres de otra saga que llevaba la primera versión.

## Qué se ha probado

- Reglas del juego (`npm test`) y mil partidas por noche con jugadores automáticos. Quien vigila bien gana casi siempre las noches 1 a 4, el 92 % de las veces la 5 y el 87 % la 6; un jugador normal gana cerca del 84 % en la 1 y del 9 % en la 6.
- En navegador (`npm run e2e`): todos los menús, el guardado, las noches 1 a 6 perdiendo por cada camino y ganando, los dos finales, la noche personalizada, la pausa, el apagón, los fallos de carga y dos tamaños de móvil simulados.
- Una noche 1 entera a velocidad normal, sin trucos.
- «Turno de oficina» y «La corona de queso», ya dentro de la pizzería, con cuatro navegadores a la vez; los demás juegos, con cuatro navegadores a la vez (`node test/cuatro.mjs URL mando,noche`), y los cortes de conexión, recargas y salidas (`cortes`).
- El chat de voz entre tres navegadores con sonido de prueba: se oyen, se silencian y vuelven.

**Sin probar:** tres personas de verdad jugando a la vez, micrófonos y cascos Bluetooth reales, la voz entre casas distintas (puede no conectar), la fluidez con una tarjeta gráfica de verdad, móviles reales (sobre todo Safari en iPhone) y el sonido escuchado por una persona. El sonido solo se ha comprobado con mediciones.

## Créditos

Three.js (MIT). Letras Bungee, Barlow Condensed y Share Tech Mono (licencia OFL). Voz sintética hecha con Kokoro-82M (Apache 2.0). Modelos hechos con Blender; efectos de sonido generados por código.
