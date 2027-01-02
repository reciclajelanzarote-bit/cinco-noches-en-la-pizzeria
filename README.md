# 5 Noches en el Sistema 2

Juego de terror para web y móvil. Trabajas de noche en Pizza Cometa y los animales del escenario no duermen. Aguanta de 12 a 6 con la máscara, la linterna, la televisión y las cámaras. Un jugador, en español.

## Qué hay dentro

- Seis noches y una personalizada. Cada noche añade algo y de la 3 a la 6 pasa una cosa que solo pasa esa noche.
- Nueve cámaras. Mirarlas no es un adorno: a quien llega sin que lo hayas visto venir le cuesta más marcharse.
- Modo historia: cinco recuerdos y un final con cuatro cierres. Cada recuerdo tiene una escena, una búsqueda a oscuras y un juego en dos partes. Si se pierde en la segunda, se repite solo la segunda.
- Extras: los personajes, sus ataques, los logros y las noches con retos.

| Quién | Qué hace |
| --- | --- |
| Berta, la hipopótama | Viene de frente. En la noche 4 pasa lista |
| Jacinta, la jirafa | Cuenta a los niños y siempre le falta uno |
| Vico, el murciélago | No ve. Llega por los conductos |
| Pingo, el pingüino | Necesita cuerda. Si se le acaba, sale corriendo |
| Risco, la hiena | Anda a trozos desde la guarida y se ríe |
| Trasto, el mapache | Se cuela por el conducto y roba pila |
| Los viejos | Un toro, una cabra, un búho y un tiburón, guardados en el taller |

## Opciones

Cuatro grupos: sonido, imagen, manejo y dificultad, y comodidad (describir los sonidos en pantalla, decir de qué lado vienen, reducir destellos, texto grande). Se juega con ratón, teclado, dedo o mando. Las teclas se pueden cambiar.

## Tocar el código

| Carpeta | Qué hay |
| --- | --- |
| `src/` | `engine2.js` (reglas), `world.js` (3D), `clips.js` (ataques y andares), `audio.js`, `story.js` (textos), `main.js` (pantallas) |
| `src/recuerdos.js`, `src/juegos.js`, `src/juegos2.js`, `src/gente.js` | El modo historia: escenas, juegos, sus segundas partes y las personas |
| `web/` | Lo que se publica. Lo genera `npm run build`: no se edita a mano |
| `blender/` | Guiones que crean personajes, personas, salas, voces y sonidos |
| `test/` | Pruebas |

```
npm install
npm run build     # src/ -> web/
npm test          # reglas del juego
npm run publicar  # crea la web y la sube (hace falta cuenta de Cloudflare)
```

Quedan en `src/red`, `src/abierto`, `src/turno` y `src/multi.js` partes del juego anterior. Esta segunda parte no las usa ni las descarga.

## Sin probar

Móviles de verdad, mandos de verdad y el sonido escuchado por una persona. Solo se ha comprobado con aparatos simulados y con mediciones.

## Créditos

Three.js (MIT). Letras Bungee, Barlow Condensed y Share Tech Mono (licencia OFL). Voz sintética hecha con Kokoro-82M (Apache 2.0). Modelos hechos con Blender; efectos de sonido generados por código.
