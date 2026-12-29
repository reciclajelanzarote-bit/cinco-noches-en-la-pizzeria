import { build } from 'esbuild'; import { cpSync, mkdirSync } from 'node:fs';
mkdirSync('web', { recursive: true });
await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'esm', target: 'es2021', outfile: 'web/game.js', legalComments: 'eof' });
for (const f of ['index.html', 'style.css']) cpSync('src/' + f, 'web/' + f);
console.log('web/ lista');
