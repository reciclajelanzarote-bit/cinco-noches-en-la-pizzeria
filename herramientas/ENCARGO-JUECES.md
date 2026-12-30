# Encargo del jurado
«Noche en el Sistema», juego web de terror en una pizzería con animatrónicos (ordenador y móvil). Partes: 6 noches en modo libre (primera persona) o normal (oficina con cámaras), modo historia de 5 capítulos y multijugador para 2 a 4 personas dentro de una pizzería de nueve salas, con once juegos: en cada uno bajan las persianas y se juega en esa sala; solo en «Turno de oficina» se recorre todo el local (decisión de quien lo encarga, no la puntúes).
Compáralo, papel a papel, con franquicias de terror: Five Nights at Freddy's (Security Breach y Help Wanted), Alien: Isolation, Amnesia: The Bunker, Resident Evil 7, Lethal Company, Phasmophobia.
Papeles, nota de 0 a 10 con un decimal cada uno: 1 dirección de arte, 2 animación y personajes, 3 iluminación e imagen, 4 sonido, 5 terror y ritmo, 6 diseño de juego y variedad, 7 multijugador, 8 interfaz y accesibilidad, 9 programación y fiabilidad, 10 persona que lo juega: ¿lo termina, lo recomienda? En cada papel: nota, el referente que marca el listón, en qué está por detrás, y si en algo lo iguala o supera.
Escala: 5 = juego independiente correcto; 7 = independiente destacado, lo recomendarías; 8 = al nivel medio de los referentes en lo que depende del código; 9 = al nivel de los mejores; 10 = los supera.
Reglas: puntúa solo lo que se puede conseguir con código y herramientas generadas por código (sin actores, grabaciones ni fotogrametría: apártalo en «fuera del código»). No hay nota esperada; sé muy exigente, pero no agrades ni castigues por sistema. Comprueba cada fallo en el código o en una captura antes de afirmarlo. Si no puedes comprobar algo, dilo y no lo descuentes. No modifiques el repositorio, no uses navegador ni subagentes, escribe solo en tu carpeta. Unas 35 llamadas a herramientas como mucho; no leas enteros archivos de más de 600 líneas.
Entrega (menos de 800 palabras), en informe.md de tu carpeta y en la respuesta final: tabla de diez notas; media; los 10 fallos arreglables con código que más nota quitan, por orden, con prueba, arreglo concreto y cuánto subirían; lista «fuera del código».

## Material
Código en la raíz del repositorio:
- Modo libre: src/turno/ (reglas.js reglas y conducta; memoria.js los animatrónicos aprenden tus manías; sucesos.js; edificio.js, paredes.js, restos.js decorado; local.js lo que se ve y se oye; remate.js segundo acto de las muertes; oreja.js oído; plano.js mapa).
- Cintas jugables de la recreativa: src/cartucho.js. Historia: src/turno/{relato,guion,historia,utileria,quinto,nela}.js.
- Multijugador: src/red/{mapa,abierto,sala}.js, src/abierto/*.js (doble.js: algo imita a una amistad), src/voz.js, server/.
- Modo normal: src/engine.js, src/main.js. Imagen: src/luzfina.js, src/world.js. Sonido: src/audio.js, src/abierto/musica.js, web/assets/sfx.
Capturas de la versión actual: /tmp/jNN/capturas (empieza por LEEME.txt). Se hacen colocando personajes a mano y forzando el tiempo, en un equipo sin tarjeta gráfica. No se ha medido la fluidez (así lo pidió quien lo encarga; no lo descuentes).
Sin pantalla puedes ejecutar: npm test; node herramientas/sim.mjs NOCHE PARTIDAS (un robot juega el modo libre y dice cuántas gana).
