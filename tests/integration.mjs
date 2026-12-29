// Pruebas de integración: arranca demo.html y ejemplo.html con sus scripts de demo.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';

const root = process.env.MK_ROOT
  ? path.resolve(process.env.MK_ROOT)
  : path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const framework = fs.readFileSync(root + '/js/mobilkit.min.js', 'utf8');
const wait = ms => new Promise(r => setTimeout(r, ms));
const results = [];
const test = async (name, fn) => {
  try { await fn(); results.push('ok   ' + name); }
  catch (e) { results.push('FAIL ' + name + ' :: ' + (e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e)); }
};

function boot(file, url = 'http://localhost/' + file) {
  const raw = fs.readFileSync(root + '/' + file, 'utf8');
  const inline = [...raw.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
  const html = raw.replace(/<script[\s\S]*?<\/script>/g, '');
  const dom = new JSDOM(html, { url, runScripts: 'dangerously', pretendToBeVisual: true });
  dom.window.eval(framework);
  for (const code of inline) dom.window.eval(code);
  return dom;
}

// ---------- demo.html: demo principal multipágina ----------
const dom = boot('demo.html');
const w = dom.window, d = w.document;
await wait(30);

await test('demo: arranca en #inicio con 6 páginas en el mismo HTML y su tab activo', () => {
  assert.equal(d.querySelectorAll('.mk-page').length, 6);
  assert.ok(d.getElementById('inicio').classList.contains('mk-active'));
  assert.equal(w.location.hash, '#inicio');
  const tab = d.querySelector('#inicio > .mk-tabbar .mk-tab.mk-active');
  assert.equal(tab.getAttribute('href'), '#inicio');
});

await test('demo: botones que navegan (tarjeta del grid y botón con MobilKit.go)', () => {
  d.querySelector('#inicio .mk-grid a[href="#botones"]').click();
  assert.ok(d.getElementById('botones').classList.contains('mk-active'));
  assert.equal(w.location.hash, '#botones');
  d.querySelector('#botones button[onclick*="MobilKit.go"]').click();
  assert.ok(d.getElementById('paginas').classList.contains('mk-active'));
  assert.equal(w.location.hash, '#paginas');
});

await test('demo: #detalle usa su transición pop y registra mk:pagechange al ir y volver', async () => {
  d.querySelector('#paginas a[href="#detalle"]:not([data-mk-transition])').click();
  assert.ok(d.getElementById('detalle').classList.contains('mk-active'));
  assert.equal(w.location.hash, '#detalle');
  assert.equal(d.getElementById('detalleTransicion').textContent, 'pop');
  assert.equal(d.getElementById('detalleDesde').textContent, '#paginas');
  assert.equal(d.getElementById('demoUltimaTransicion').textContent, 'pop');
  assert.equal(d.getElementById('demoUltimaRuta').textContent, '#paginas → #detalle');
  w.history.back();
  await wait(80);
  assert.ok(d.getElementById('paginas').classList.contains('mk-active'));
  assert.equal(w.location.hash, '#paginas');
  assert.equal(d.getElementById('demoUltimaTransicion').textContent, 'slideback');
  assert.equal(d.getElementById('demoUltimaRuta').textContent, '#detalle → #paginas');
});

await test('demo: transición explícita flip, #detalle sin tabbar y FAB extendido', () => {
  d.querySelector('#paginas a[href="#detalle"][data-mk-transition="flip"]').click();
  assert.ok(d.getElementById('detalle').classList.contains('mk-active'));
  assert.ok(d.getElementById('detalle').classList.contains('mk-flip-in'));
  assert.equal(d.getElementById('detalleTransicion').textContent, 'flip');
  assert.equal(d.getElementById('detalleDesde').textContent, '#paginas');
  assert.equal(d.querySelectorAll('#detalle > .mk-tabbar').length, 0);
  assert.ok(d.querySelector('#detalle .mk-fab.mk-fab-extended.mk-fab-low[data-mk-back]'));
});

await test('demo: el menú lateral navega y se cierra', () => {
  w.MobilKit.openPanel('#menu');
  assert.ok(d.getElementById('menu').classList.contains('mk-open'));
  d.querySelector('#menu a[href="#botones"]').click();
  assert.ok(!d.getElementById('menu').classList.contains('mk-open'));
  assert.ok(d.getElementById('botones').classList.contains('mk-active'));
  assert.equal(w.location.hash, '#botones');
});

await test('demo: chip de tema y toggle de navbar (claro → último oscuro)', () => {
  d.querySelector('#menu [data-mk-theme-set="sunset"]').click();
  assert.equal(w.MobilKit.getTheme(), 'sunset');
  assert.ok(d.querySelector('#menu [data-mk-theme-set="sunset"]').classList.contains('mk-active'));
  const btn = d.querySelector('#botones [data-mk-theme-toggle]');
  btn.click();
  assert.equal(w.MobilKit.getTheme(), 'light');
  assert.equal(btn.getAttribute('data-icon'), 'moon');
  btn.click();
  assert.equal(w.MobilKit.getTheme(), 'sunset');
  assert.equal(btn.getAttribute('data-icon'), 'sun');
  w.MobilKit.setTheme('dark');
});

await test('demo: las tabbars de ejemplo navegan y Extras usa la tabbar sólida', () => {
  w.MobilKit.go('#tabbar', { transition: 'none' });
  assert.equal(d.querySelectorAll('#tabbar .demo-tabbar-preview').length, 4);
  const preview = d.querySelector('#tabbar .demo-tabbar-preview a[href="#extras"]');
  preview.click();
  assert.ok(d.getElementById('extras').classList.contains('mk-active'));
  assert.equal(w.location.hash, '#extras');
  const tabActivo = d.querySelector('#extras > .mk-tabbar.mk-tabbar-solid .mk-tab.mk-active');
  assert.equal(tabActivo.getAttribute('href'), '#extras');
  assert.ok(d.querySelector('#extras > .mk-navbar.mk-navbar-solid'));
});

await test('demo: FAB abre el diálogo de ayuda y se cierra con su botón', () => {
  w.MobilKit.go('#inicio', { transition: 'none' });
  d.querySelector('#inicio > .mk-fab').click();
  const dlg = d.getElementById('dlgAyuda');
  assert.ok(dlg.classList.contains('mk-open'));
  dlg.querySelector('[data-mk-close-dialog]').click();
  assert.ok(!dlg.classList.contains('mk-open'));
});

await test('demo: el rango mueve la barra de progreso y el diálogo la reinicia al 40 %', () => {
  w.MobilKit.go('#extras', { transition: 'none' });
  const rango = d.getElementById('progressRange');
  const barra = d.getElementById('progressBar');
  rango.value = '75';
  rango.dispatchEvent(new w.Event('input', { bubbles: true }));
  assert.equal(barra.style.getPropertyValue('--mk-progress'), '75%');
  assert.equal(d.querySelector('#extras .mk-range-row output').textContent, '75');
  d.querySelector('#extras [data-mk-dialog="#dlgConfirmar"]').click();
  const dlg = d.getElementById('dlgConfirmar');
  assert.ok(dlg.classList.contains('mk-open'));
  d.getElementById('btnReiniciarProgreso').click();
  assert.ok(!dlg.classList.contains('mk-open'));
  assert.equal(rango.value, '40');
  assert.equal(barra.style.getPropertyValue('--mk-progress'), '40%');
  assert.ok([...d.querySelectorAll('.mk-toast')].some(t => t.textContent.includes('Progreso reiniciado')));
});

await test('demo: panel derecho y bottom sheet se abren desde Extras', () => {
  d.querySelector('#extras [data-mk-panel="#panelAjustes"]').click();
  assert.ok(d.getElementById('panelAjustes').classList.contains('mk-open'));
  d.querySelector('#extras [data-mk-panel="#sheet"]').click();
  assert.ok(d.getElementById('sheet').classList.contains('mk-open'));
  assert.ok(!d.getElementById('panelAjustes').classList.contains('mk-open'));
  d.querySelector('#sheet [data-demo-toast]').click();
  assert.ok(!d.getElementById('sheet').classList.contains('mk-open'));
  assert.ok([...d.querySelectorAll('.mk-toast')].some(t => t.textContent.includes('Enlace copiado')));
});

await test('demo: la isla de integración deja pasar los clics nativos', () => {
  const btn = d.querySelector('#extras [data-mk-island] button');
  assert.ok(btn, 'debe existir el botón de ejemplo de la isla');
  const ev = new w.MouseEvent('click', { bubbles: true, cancelable: true });
  btn.dispatchEvent(ev);
  assert.equal(ev.defaultPrevented, false);
  assert.ok([...d.querySelectorAll('.mk-toast')].some(t => t.textContent.includes('Clic nativo dentro de la isla')));
  assert.ok(!d.getElementById('sheet').classList.contains('mk-open'));
});

await test('demo: interruptores de avisos de navegación y ripple', () => {
  const avisos = d.getElementById('switchAvisos');
  avisos.checked = true;
  avisos.dispatchEvent(new w.Event('change', { bubbles: true }));
  w.MobilKit.go('#detalle', { transition: 'none' });
  assert.ok([...d.querySelectorAll('.mk-toast')].some(t => t.textContent.includes('Ahora en #detalle')));
  avisos.checked = false;
  avisos.dispatchEvent(new w.Event('change', { bubbles: true }));
  const ripple = d.getElementById('switchRipple');
  ripple.checked = false;
  ripple.dispatchEvent(new w.Event('change', { bubbles: true }));
  assert.equal(d.documentElement.getAttribute('data-mk-ripple'), 'false');
  ripple.checked = true;
  ripple.dispatchEvent(new w.Event('change', { bubbles: true }));
  assert.equal(d.documentElement.getAttribute('data-mk-ripple'), 'true');
});

await test('demo: enlace profundo #detalle arranca en esa página', async () => {
  const dom2 = boot('demo.html', 'http://localhost/demo.html#detalle');
  await wait(30);
  const w2 = dom2.window, d2 = w2.document;
  assert.ok(d2.getElementById('detalle').classList.contains('mk-active'));
  assert.equal(d2.getElementById('detalleDesde').textContent, 'directo');
  assert.equal(d2.getElementById('detalleTransicion').textContent, 'none');
  assert.ok(d2.querySelector('#detalle [data-mk-theme-toggle]'));
  dom2.window.close();
});

// ---------- ejemplo.html: enlaces externos y script de demo ----------
await test('ejemplo: arranca en #inicio y no intercepta enlaces externos (tel:)', async () => {
  const domE = boot('ejemplo.html');
  const wE = domE.window, dE = wE.document;
  assert.ok(dE.getElementById('inicio').classList.contains('mk-active'));
  assert.equal(wE.location.hash, '#inicio');
  const tel = dE.querySelector('a[href^="tel:"]');
  const ev = new wE.MouseEvent('click', { bubbles: true, cancelable: true });
  tel.addEventListener('click', e => e.preventDefault()); // evita navegación real en jsdom
  tel.dispatchEvent(ev);
  // MobilKit no cambia el hash ni abre capas al pulsar un enlace tel:
  assert.equal(wE.location.hash, '#inicio');
  const btn = dE.querySelector('button.mk-btn-warning');
  btn.click();
  assert.ok(!dE.getElementById('inicio').classList.contains('mk-open'));
  wE.MobilKit.setTheme('aurora');
  assert.equal(dE.documentElement.getAttribute('data-mk-theme'), 'aurora');
  domE.window.close();
});

console.log(results.join('\n'));
const failed = results.filter(r => r.startsWith('FAIL'));
console.log('\n' + (results.length - failed.length) + '/' + results.length + ' pruebas de integración OK');
process.exit(failed.length ? 1 : 0);
