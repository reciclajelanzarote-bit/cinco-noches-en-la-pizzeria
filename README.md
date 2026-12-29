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

## Qué se ha probado

- Reglas del juego (`npm test`) y mil partidas por noche con jugadores automáticos. Quien vigila bien gana siempre las noches 1 a 6; un jugador normal gana cerca del 80 % en la 1 y del 6 % en la 6.
- En navegador (`npm run e2e`): todos los menús, el guardado, las noches 1 a 6 perdiendo por cada camino y ganando, los dos finales, la noche personalizada, la pausa, el apagón, los fallos de carga y dos tamaños de móvil simulados.
- Una noche 1 entera a velocidad normal, sin trucos.

**Sin probar:** la fluidez con una tarjeta gráfica de verdad, móviles reales (sobre todo Safari en iPhone) y el sonido escuchado por una persona. El sonido solo se ha comprobado con mediciones.

## Créditos

Three.js (MIT). Letras Bungee, Barlow Condensed y Share Tech Mono (licencia OFL). Voz sintética hecha con Kokoro-82M (Apache 2.0). Modelos hechos con Blender; efectos de sonido generados por código.
