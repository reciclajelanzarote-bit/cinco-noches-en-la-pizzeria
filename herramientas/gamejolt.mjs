// Paquete para Game Jolt: node build.mjs && node herramientas/gamejolt.mjs
// Game Jolt solo sirve archivos: las salas de varios jugadores viven en la web completa, así que ese botón la abre.
import { cpSync, readFileSync, writeFileSync, rmSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const WEB = 'https://noche-en-el-sistema.luna-de-queso.workers.dev/', D = 'dist/gamejolt';
rmSync(D, { recursive: true, force: true });
mkdirSync(D, { recursive: true });
cpSync('web', D, { recursive: true });
for (const f of ['sw.js', 'el-juego.html', 'robots.txt', 'sitemap.xml', 'manifest.webmanifest', '_headers']) rmSync(`${D}/${f}`, { force: true });
let h = readFileSync(`${D}/index.html`, 'utf8');
h = h.replace(/<link rel="(canonical|manifest)"[^>]*>\n/g, '').replace(/ <a id="m-sobre"[^>]*>.*?<\/a>/, '').replace(/ <a href="el-juego.html">.*?<\/a>/, '');
const boton = /(<button id="m-multi"[^>]*>)Jugar en compañía <small>.*?<\/small>/;
if (!boton.test(h)) throw new Error('no encuentro el botón de jugar en compañía');
h = h.replace(boton, '$1Jugar en compañía <small>se abre la web completa en otra pestaña</small>');
h = h.replace('</head>', '<style>#m-instala{display:none!important}</style>\n</head>');
h = h.replace('</body>', `<script>addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#m-multi')){e.stopImmediatePropagation();e.preventDefault();open('${WEB}','_blank','noopener')}},true)</script>\n</body>`);
writeFileSync(`${D}/index.html`, h);
rmSync('dist/noche-gamejolt.zip', { force: true });
execFileSync('zip', ['-qr', '../noche-gamejolt.zip', '.'], { cwd: D });
console.log('dist/noche-gamejolt.zip listo');
