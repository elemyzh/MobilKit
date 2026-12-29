// Compila css/mobilkit.css y js/mobilkit.js a sus versiones .min
// Minifica css/mobilkit.css y js/mobilkit.js en sus versiones .min
// Uso: npm run build  (o: node build.mjs)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import esbuild from 'esbuild';

const root = process.env.MK_ROOT
  ? path.resolve(process.env.MK_ROOT)
  : path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const bannerCss = '/*! MobilKit v1.0.0 | MIT | Framework táctil sin dependencias */\n';
const bannerJs = '/*! MobilKit v1.0.0 | MIT | Framework táctil sin dependencias */\n';

const css = fs.readFileSync(root + '/css/mobilkit.css', 'utf8');
const js = fs.readFileSync(root + '/js/mobilkit.js', 'utf8');

const c = await esbuild.transform(css, { loader: 'css', minify: true });
for (const w of c.warnings) console.log('CSS warning:', w.text);
fs.writeFileSync(root + '/css/mobilkit.min.css', bannerCss + c.code);

const j = await esbuild.transform(js, { loader: 'js', minify: true, target: 'es2018', legalComments: 'none' });
for (const w of j.warnings) console.log('JS warning:', w.text);
fs.writeFileSync(root + '/js/mobilkit.min.js', bannerJs + j.code);

const kb = n => (n / 1024).toFixed(1) + ' KB';
console.log('css/mobilkit.css    ', kb(fs.statSync(root + '/css/mobilkit.css').size));
console.log('css/mobilkit.min.css', kb(fs.statSync(root + '/css/mobilkit.min.css').size));
console.log('js/mobilkit.js      ', kb(fs.statSync(root + '/js/mobilkit.js').size));
console.log('js/mobilkit.min.js  ', kb(fs.statSync(root + '/js/mobilkit.min.js').size));
