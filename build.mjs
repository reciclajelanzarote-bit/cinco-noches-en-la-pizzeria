import { build } from 'esbuild'; import { cpSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'; import { join } from 'node:path';
mkdirSync('web', { recursive: true });
await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'esm', target: 'es2021', outfile: 'web/game.js', legalComments: 'eof' });
for (const f of ['index.html', 'style.css', 'cometa.css', 'manifest.webmanifest', '_headers']) cpSync('src/' + f, 'web/' + f);
const lista = readdirSync('web/assets', { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => join(f.parentPath, f.name).replaceAll('\\', '/').slice(4))
  .filter((f) => !/voz_[ht]\d|jugador\.glb|quinto\.jpg|juegos\/(?!susto_)/.test(f)).sort(); // lo del multijugador y del juego anterior no se baja
writeFileSync('web/sw.js', `self.__LISTA = ${JSON.stringify(lista)};\n` + readFileSync('src/sw.js', 'utf8'));
console.log('web/ lista');
// node build.mjs wifi: carpeta dist/noche-wifi con todo para jugar por el Wi-Fi sin internet (solo hace falta tener Node)
if (process.argv.includes('wifi')) {
  const { rmSync, chmodSync } = await import('node:fs'), d = 'dist/noche-wifi'; rmSync(d, { recursive: true, force: true }); mkdirSync(d, { recursive: true }); cpSync('web', d + '/web', { recursive: true });
  await build({ entryPoints: ['server/wifi.mjs'], bundle: true, platform: 'node', format: 'esm', outfile: d + '/servidor.mjs', external: ['bufferutil', 'utf-8-validate'], banner: { js: "import { createRequire as __cr } from 'node:module'; const require = __cr(import.meta.url);" } });
  const sin = 'Hace falta Node. Instalalo desde https://nodejs.org y vuelve a abrir este archivo.';
  writeFileSync(d + '/JUGAR-en-Mac.command', `#!/bin/bash\ncd "$(dirname "$0")"\nexport PATH="$PATH:/usr/local/bin:/opt/homebrew/bin"\ncommand -v node >/dev/null || { echo "${sin}"; read -r; exit 1; }\nnode servidor.mjs || read -r\n`); chmodSync(d + '/JUGAR-en-Mac.command', 0o755);
  writeFileSync(d + '/JUGAR-en-Windows.bat', `@echo off\r\ncd /d "%~dp0"\r\nwhere node >nul 2>nul || (echo ${sin} & pause & exit /b 1)\r\nnode servidor.mjs\r\npause\r\n`);
  writeFileSync(d + '/LEEME.txt', 'NOCHE EN EL SISTEMA, POR EL WI-FI DE CASA\r\n\r\n1. En un solo ordenador, instala Node (https://nodejs.org) si no lo tiene.\r\n2. Abre JUGAR-en-Mac.command o JUGAR-en-Windows.bat. Si el sistema pregunta por la red, permite el acceso.\r\n3. Salen dos direcciones. Para hablar entre vosotros, abre en los tres ordenadores la que empieza por https. El navegador avisa la primera vez: elige Avanzado y Continuar.\r\n   La que empieza por http no avisa, pero no tiene chat de voz.\r\n4. Pulsa Jugar en compania, crea la sala y pasa el enlace.\r\n\r\nLos tres ordenadores tienen que estar en el mismo Wi-Fi. Si no conecta, revisa el cortafuegos del ordenador que hace de servidor.\r\n'); console.log(d + ' lista');
}
