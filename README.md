# Noche en el Sistema

Juego de terror para web y móvil. Trabajas de noche en la pizzería La Luna de Queso y los muñecos no duermen. Aguanta de 12 a 6.

![Portada](web/assets/portada.jpg)

## Publicarlo

Sube **la carpeta `web/`** tal cual. No hace falta nada más: es una web estática y no usa servicios externos. La versión antigua sigue entera dentro del ZIP.

## Tocar el código

| Carpeta | Qué hay |
| --- | --- |
| `src/` | El juego: `engine.js` (reglas), `world.js` (3D), `audio.js`, `story.js` (textos), `main.js` (pantallas) |
| `web/` | Lo que se publica. `game.js` se genera, no se edita a mano |
| `blender/` | Guiones que crean personajes, salas, carteles, sonidos y voces |
| `test/` | Pruebas |

```
npm install
npm run build     # src/ -> web/
npm test          # reglas del juego
npm run sim       # mil partidas por noche con jugadores automáticos
npm run e2e       # recorre el juego en un navegador (necesita Playwright)
```

## Personajes

Bruno (toro pizzero), Tima (cabra del timple), Otto (búho batería) y Tiko (tiburón marinero) son diseños propios. Sustituyen a los nombres de otra saga que llevaba la primera versión.

## Créditos

Three.js (MIT). Letras Bungee, Barlow Condensed y Share Tech Mono (licencia OFL). Voz sintética hecha con Kokoro-82M (Apache 2.0). Modelos hechos con Blender; efectos de sonido generados por código.
