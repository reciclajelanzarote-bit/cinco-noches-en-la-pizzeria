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
| Quien se caía perdía el sitio | No se le reservaba | `npm test` y `node test/tres.mjs URL cortes` |
| Se podía hacer trampa con los datos que llegaban a la pantalla | Se enviaba más de lo que el papel puede saber | `npm test` (pruebas de sala) |
| La prueba de silencio de la voz fallaba a veces | Medía el ruido del receptor y no lo que envía el micrófono | `node test/tres.mjs URL voz` mide la energía enviada |
| La sangre casi no se veía y las caras salían cortadas en los ataques | Se aprobó sin mirar los fotogramas a tamaño real | `node test/fotos.mjs carpeta susto`, y mirarlos |
| Brazos y piernas parecían bolas pegadas, piel pintada | Se fundían elipsoides y el pelo era solo relieve | `node test/fotos.mjs carpeta escena`, y mirarlos |

## Reglas de trabajo
1. Una nota no se da por buena sin mirar capturas nuevas a tamaño real.
2. Un arreglo entra con su prueba, o con la captura que lo demuestra.
3. A los jueces se les pide la nota sin decirles cuál se espera.
