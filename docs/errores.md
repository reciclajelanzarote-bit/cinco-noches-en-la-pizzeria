# Errores que no pueden volver

Cada fallo encontrado por los jueces o en las pruebas se apunta aquí con la forma de detectarlo. Antes de pasar una versión a los jueces se ejecuta la columna de la derecha en todo lo que se haya tocado.

| Qué falló | Por qué | Qué lo detecta ahora |
| --- | --- | --- |
| Noches sin final, volumen 0 que no se guardaba, susto en pausa | La versión antigua no guardaba bien el estado | `npm run e2e` (grupos noche, guardado, pausa) |
| La llamada de Marga tapaba botones | Elementos sueltos encima de otros | `node test/e2e.mjs solapes` |
| Botones fuera de la pantalla en el móvil apaisado | Los juegos solo se miraban en ordenador | `node test/apaisado.mjs` |
| La sala se rompía en pantallas pequeñas y la barra de voz tapaba botones | Posiciones fijas en vez de seguir el orden de la página | `node test/pantallas.mjs` |
| Mensajes raros tumbaban el servidor | Se confiaba en lo que envía el navegador | `node test/ataque.mjs 8090` |
| Conexiones falsas agotaban las salas | La sala se creaba antes del saludo | `node test/ataque.mjs 8090` |
| Quien se caía perdía el sitio | No se le reservaba | `npm test` y `node test/cuatro.mjs URL cortes` |
| Se podía hacer trampa con los datos que llegaban a la pantalla | Se enviaba más de lo que el papel puede saber | `npm test` (pruebas de sala) |
| La prueba de silencio de la voz fallaba a veces | Medía el ruido del receptor y no lo que envía el micrófono | `node test/cuatro.mjs URL voz` mide la energía enviada |
| La sangre casi no se veía y las caras salían cortadas en los ataques | Se aprobó sin mirar los fotogramas a tamaño real | `node test/fotos.mjs carpeta susto`, y mirarlos |
| Brazos y piernas parecían bolas pegadas, piel pintada | Se fundían elipsoides y el pelo era solo relieve | `node test/fotos.mjs carpeta escena`, y mirarlos |
| Los ataques no tocaban a nadie: caras sin manos | Las animaciones se movían sin objetivo | `node test/fotos.mjs carpeta susto 1 bruno`: se ven las manos |
| Los que gateaban salían cortados o de espaldas | Su sitio se calculaba para andar de pie | `node test/capturas.mjs carpeta poseidos comedor` |
| La piel de Tiko tenía rayas | El relieve de cerca estaba estirado diez veces a lo largo | `node test/fotos.mjs carpeta susto 1 tiko` |
| La voz de Marga decía otra cosa que el texto | Se cambió la frase sin volver a grabarla | Al tocar `CALLS`, ejecutar `blender/voces.py` con esa frase, por ejemplo `1_4` |
| Una sala de prueba desaparecía a mitad de partida | Se tocó el código con `wrangler dev` abierto y se reinició solo | No editar `src/` mientras corre `test/cuatro.mjs` contra Wrangler |
| La prueba de guardado agotaba el tiempo | Dejaba páginas abiertas dibujando de fondo | `test/e2e.mjs` cierra cada página antes de abrir otra |
| Un comentario `//` en mitad de una línea larga anulaba el resto (dos veces) | Los archivos tienen líneas largas | Dentro de una línea, solo `/* */`; y `node --check` antes de lanzar una prueba |
| En el móvil vertical los botones de la cocina se salían por la derecha | La prueba solo miraba los tapados | `node test/apaisado.mjs comanda` mira también los lados |

## Reglas de trabajo
1. Una nota no se da por buena sin mirar capturas nuevas a tamaño real.
2. Un arreglo entra con su prueba, o con la captura que lo demuestra.
3. A los jueces se les pide la nota sin decirles cuál se espera.
| En «No te muevas» Bruno salía de perfil cuando ya miraba | El giro iba por fotogramas y en un aparato lento llegaba tarde | El giro usa el reloj real; foto en `node test/cuatro.mjs URL quieto carpeta` |
| La cabeza de Tima parecía suelta | Subía más que el cuello | Cada muñeco tiene un cuello que se estira con la cabeza |
| Los dibujos nuevos de la comanda empujaban «Al horno» fuera del móvil | Se añadieron sin mirar el móvil apaisado | `node test/apaisado.mjs comanda` después de tocar esa pantalla |
| Quien creaba una sala podía pisar otra con gente reconectando | Solo se miraba quién estaba conectado en ese momento | Se mira también a quien puede volver |
