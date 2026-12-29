// Comprobación estática de las demos: clases mk- definidas, iconos existentes,
// selectores y anclas internas, ids duplicados y estructura mínima de cada página.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { JSDOM } from 'jsdom';
const root = process.env.MK_ROOT
  ? path.resolve(process.env.MK_ROOT)
  : path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let problemCount = 0;
const css = fs.readFileSync(root + '/css/mobilkit.css', 'utf8');
const cssBody = css.replace(/url\("data:image\/svg\+xml,[^"]*"\)/g, 'url("")');
const definedClasses = new Set([...cssBody.matchAll(/\.(mk-[a-z0-9-]+)/g)].map(m => m[1]));
const definedIcons = new Set([...css.matchAll(/\[data-icon="([a-z0-9-]+)"\]/g)].map(m => m[1]));

for (const file of ['demo.html', 'ejemplo.html']) {
  const html = fs.readFileSync(root + '/' + file, 'utf8');
  const dom = new JSDOM(html);
  const d = dom.window.document;
  const issues = [];
  // duplicate ids
  const ids = [...d.querySelectorAll('[id]')].map(e => e.id);
  const dup = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (dup.length) issues.push('IDs duplicados: ' + [...new Set(dup)].join(', '));
  // classes
  const used = new Set();
  d.querySelectorAll('[class]').forEach(e => e.classList.forEach(c => { if (c.startsWith('mk-')) used.add(c); }));
  const unknown = [...used].filter(c => !definedClasses.has(c) && !/^mk-icon-[a-z0-9-]+$/.test(c));
  if (unknown.length) issues.push('Clases mk- no definidas en CSS: ' + unknown.join(', '));
  const unknownIcons = [...used].filter(c => /^mk-icon-[a-z0-9-]+$/.test(c) && !definedClasses.has(c));
  if (unknownIcons.length) issues.push('Iconos de clase desconocidos: ' + unknownIcons.join(', '));
  // data-icon
  const badIcons = [...new Set([...d.querySelectorAll('[data-icon]')].map(e => e.getAttribute('data-icon')).filter(n => !definedIcons.has(n)))];
  if (badIcons.length) issues.push('data-icon desconocidos: ' + badIcons.join(', '));
  // data-mk-panel / dialog targets
  for (const attr of ['data-mk-panel', 'data-mk-dialog']) {
    d.querySelectorAll('[' + attr + ']').forEach(e => {
      const sel = e.getAttribute(attr);
      let target = null;
      try { target = sel ? d.querySelector(sel) : null; } catch (error) { target = null; }
      if (!target) issues.push(attr + ' apunta a inexistente: ' + sel);
    });
  }
  // aria-labelledby
  d.querySelectorAll('[aria-labelledby]').forEach(e => {
    e.getAttribute('aria-labelledby').split(/\s+/).forEach(id => { if (!d.getElementById(id)) issues.push('aria-labelledby roto: ' + id); });
  });
  // label for
  d.querySelectorAll('label[for]').forEach(l => { if (!d.getElementById(l.getAttribute('for'))) issues.push('label[for] roto: ' + l.getAttribute('for')); });
  // local links
  d.querySelectorAll('a[href^="#"]').forEach(a => {
    const id = a.getAttribute('href').slice(1);
    if (id && !d.getElementById(id)) issues.push('Enlace local roto: #' + id);
  });
  // pages count
  const pages = d.querySelectorAll('.mk-page');
  console.log('== ' + file + ' == páginas:', pages.length, '| iconos usados:', new Set([...d.querySelectorAll('[data-icon]')].map(e => e.getAttribute('data-icon'))).size);
  pages.forEach(p => {
    const nav = p.querySelector(':scope > .mk-navbar');
    const content = p.querySelector(':scope > .mk-content');
    const tabs = p.querySelectorAll(':scope > .mk-tabbar .mk-tab');
    if (!content) issues.push('Página sin .mk-content: ' + p.id);
    console.log('   #' + p.id, '| navbar:', !!nav, '| content:', !!content, '| tabs:', tabs.length);
  });
  if (issues.length) { problemCount += issues.length; console.log('   PROBLEMAS:\n   - ' + issues.join('\n   - ')); }
  else console.log('   Sin problemas detectados');
}
console.log(problemCount ? '\n' + problemCount + ' problema(s) encontrado(s)' : '\nHTML de las demos correcto');
process.exit(problemCount ? 1 : 0);
