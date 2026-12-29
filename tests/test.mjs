// Pruebas de comportamiento del framework con jsdom (sin navegador real).
// Uso: npm test  ·  node test.mjs  ·  node test.mjs --min (prueba los archivos .min)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';

const root = process.env.MK_ROOT
  ? path.resolve(process.env.MK_ROOT)
  : path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const useMin = process.argv.includes('--min') || process.env.MK_MIN === '1';
const framework = fs.readFileSync(root + (useMin ? '/js/mobilkit.min.js' : '/js/mobilkit.js'), 'utf8');
// Marcado mínimo de pruebas (independiente de las demos)
const html = fs.readFileSync(root + '/tests/fixture.html', 'utf8').replace(/<script[\s\S]*?<\/script>/g, '');

const wait = ms => new Promise(r => setTimeout(r, ms));

function makeDom(htmlStr, url = 'http://localhost/fixture.html', beforeBoot) {
  const dom = new JSDOM(htmlStr, { url, runScripts: 'dangerously', pretendToBeVisual: true });
  if (beforeBoot) beforeBoot(dom.window);
  dom.window.eval(framework);
  return dom;
}

const results = [];
const test = async (name, fn) => {
  try { await fn(); results.push('ok   ' + name); }
  catch (e) { results.push('FAIL ' + name + ' :: ' + (e && e.message)); }
};

// ---------- Main DOM ----------
const dom = makeDom(html);
const w = dom.window, d = w.document;

await wait(30);

await test('boot: MobilKit expuesto y versión 1.0.0', () => {
  assert.equal(typeof w.MobilKit, 'object');
  assert.equal(w.MobilKit.version, '1.0.0');
});

await test('boot: página inicial home activa y hash normalizado', () => {
  const home = d.getElementById('home');
  assert.ok(home.classList.contains('mk-active'));
  assert.equal(w.location.hash, '#home');
  assert.equal(d.querySelectorAll('.mk-page.mk-active').length, 1);
  assert.ok(d.querySelector('.mk-tab[href="#home"]').classList.contains('mk-active'));
});

await test('boot: tema dark por defecto, sin prefers-color-scheme en el código', () => {
  assert.equal(d.documentElement.getAttribute('data-mk-theme'), 'dark');
  assert.equal(d.querySelector('meta[name=theme-color]').getAttribute('content'), '#070a14');
  assert.ok(!/prefers-color-scheme/.test(framework.replace(/\/\*[\s\S]*?\*\//g, '')), 'no debe consultar prefers-color-scheme');
});

await test('navegación por tab: cambia página, hash, tab activo y página anterior', () => {
  d.querySelector('.mk-tab[href="#botones"]').click();
  assert.ok(d.getElementById('botones').classList.contains('mk-active'));
  assert.ok(!d.getElementById('home').classList.contains('mk-active'));
  assert.equal(w.location.hash, '#botones');
  assert.ok(d.querySelector('.mk-tab[href="#botones"]').classList.contains('mk-active'));
  assert.ok(!d.querySelector('.mk-tab[href="#home"]').classList.contains('mk-active'));
  assert.ok(d.getElementById('botones').classList.contains('mk-slide-in-right'));
});

await test('botón atrás data-mk-back usa el historial', async () => {
  d.querySelector('#botones [data-mk-back]').click();
  await wait(60);
  assert.ok(d.getElementById('home').classList.contains('mk-active'));
  assert.equal(w.location.hash, '#home');
});

await test('transición personalizada data-mk-transition', () => {
  const link = d.createElement('a');
  link.href = '#temas';
  link.setAttribute('data-mk-transition', 'pop');
  link.textContent = 'temas';
  d.getElementById('home').querySelector('.mk-content').appendChild(link);
  link.click();
  assert.ok(d.getElementById('temas').classList.contains('mk-active'));
  assert.ok(d.getElementById('temas').classList.contains('mk-pop-in'));
  link.remove();
});

await test('tema: toggle alterna light/dark y cambia icono + meta', () => {
  w.MobilKit.setTheme('dark');
  const btn = d.querySelector('#temas [data-mk-theme-toggle]');
  assert.equal(btn.getAttribute('data-icon'), 'sun');
  btn.click();
  assert.equal(d.documentElement.getAttribute('data-mk-theme'), 'light');
  assert.equal(btn.getAttribute('data-icon'), 'moon');
  assert.equal(d.querySelector('meta[name=theme-color]').getAttribute('content'), '#eef1f9');
  assert.ok(d.querySelector('.mk-chip[data-mk-theme-set="light"]').classList.contains('mk-active'));
  btn.click();
  assert.equal(d.documentElement.getAttribute('data-mk-theme'), 'dark');
  assert.equal(btn.getAttribute('data-icon'), 'sun');
});

await test('tema: setTheme con aleas y temas de color, persiste en localStorage', () => {
  w.MobilKit.setTheme('aurora');
  assert.equal(d.documentElement.getAttribute('data-mk-theme'), 'aurora');
  assert.equal(w.localStorage.getItem('mk-theme'), 'aurora');
  w.MobilKit.setTheme('claro');
  assert.equal(d.documentElement.getAttribute('data-mk-theme'), 'light');
  w.MobilKit.setTheme('oscuro');
  assert.equal(d.documentElement.getAttribute('data-mk-theme'), 'dark');
  w.MobilKit.setTheme('ocean');
  assert.equal(w.MobilKit.getTheme(), 'ocean');
  w.MobilKit.toggleTheme();
  assert.equal(w.MobilKit.getTheme(), 'light');
  w.MobilKit.toggleTheme();
  assert.equal(w.MobilKit.getTheme(), 'ocean');
  assert.equal(w.localStorage.getItem('mk-theme'), 'ocean');
  assert.equal(d.querySelector('meta[name=theme-color]').getAttribute('content'), '#03111c');
  w.MobilKit.setTheme('dark');
});

await test('tema: chip data-mk-theme-set cambia el tema', () => {
  d.querySelector('.mk-chip[data-mk-theme-set="sunset"]').click();
  assert.equal(w.MobilKit.getTheme(), 'sunset');
  assert.ok(d.querySelector('.mk-chip[data-mk-theme-set="sunset"]').classList.contains('mk-active'));
  assert.ok(!d.querySelector('.mk-chip[data-mk-theme-set="dark"]').classList.contains('mk-active'));
  w.MobilKit.setTheme('dark');
});

await test('panel: abrir, backdrop, cerrar con Escape y navegar desde el panel', () => {
  const menu = d.getElementById('menu');
  d.querySelector('#home [data-mk-panel="#menu"]').click();
  assert.ok(menu.classList.contains('mk-open'));
  assert.equal(menu.getAttribute('aria-hidden'), 'false');
  const backdrop = d.querySelector('.mk-backdrop');
  assert.ok(backdrop && backdrop.classList.contains('mk-open'));
  backdrop.click();
  assert.ok(!menu.classList.contains('mk-open'));
  assert.equal(menu.getAttribute('aria-hidden'), 'true');

  w.MobilKit.openPanel('#menu');
  assert.ok(menu.classList.contains('mk-open'));
  d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  assert.ok(!menu.classList.contains('mk-open'));

  w.MobilKit.openPanel('#menu');
  menu.querySelector('a[href="#componentes"]').click();
  assert.ok(!menu.classList.contains('mk-open'));
  assert.ok(d.getElementById('componentes').classList.contains('mk-active'));
});

await test('bottom sheet: abre y cierra con data-mk-close-panel', () => {
  const sheet = d.getElementById('sheet');
  w.MobilKit.go('#componentes');
  d.querySelector('#componentes [data-mk-panel="#sheet"]').click();
  assert.ok(sheet.classList.contains('mk-open'));
  sheet.querySelector('[data-mk-close-panel]').click();
  assert.ok(!sheet.classList.contains('mk-open'));
});

await test('diálogo: abre desde FAB, cierra con botón y con backdrop', () => {
  const dlg = d.getElementById('dlgNuevo');
  w.MobilKit.go('#home');
  d.querySelector('#home .mk-fab').click();
  assert.ok(dlg.classList.contains('mk-open'));
  dlg.querySelector('[data-mk-close-dialog]').click();
  assert.ok(!dlg.classList.contains('mk-open'));
  w.MobilKit.openDialog('#dlgInfo');
  assert.ok(d.getElementById('dlgInfo').classList.contains('mk-open'));
  d.getElementById('dlgInfo').click(); // clic en el overlay
  assert.ok(!d.getElementById('dlgInfo').classList.contains('mk-open'));
  w.MobilKit.openDialog('#dlgInfo');
  d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  assert.ok(!d.getElementById('dlgInfo').classList.contains('mk-open'));
});

await test('rangos: actualizan --mk-range-pct y <output>', () => {
  const range = d.getElementById('volumen');
  range.value = '80';
  range.dispatchEvent(new w.Event('input', { bubbles: true }));
  assert.equal(range.style.getPropertyValue('--mk-range-pct'), '80.0%');
  assert.equal(range.nextElementSibling.textContent, '80');
});

await test('formulario: emite mk:formsubmit y evita recarga', () => {
  let detail = null;
  const un = w.MobilKit.on('mk:formsubmit', e => { detail = e.detail; });
  const form = d.getElementById('demoForm');
  form.querySelector('#nombre').value = 'Ana';
  const ev = new w.Event('submit', { bubbles: true, cancelable: true });
  form.dispatchEvent(ev);
  assert.equal(ev.defaultPrevented, true);
  assert.ok(detail && detail.form === form);
  assert.equal(detail.data.get('nombre'), 'Ana');
  un();
});

await test('formulario: data-mk-native no se intercepta', () => {
  const form = d.createElement('form');
  form.setAttribute('data-mk-native', 'true');
  const ev = new w.Event('submit', { bubbles: true, cancelable: true });
  d.body.appendChild(form);
  form.dispatchEvent(ev);
  assert.equal(ev.defaultPrevented, false);
  form.remove();
});

await test('formulario AJAX: fetch y evento mk:formsuccess', async () => {
  const form = d.createElement('form');
  form.setAttribute('data-mk-ajax', 'true');
  form.setAttribute('action', '/api/enviar');
  form.setAttribute('method', 'post');
  const input = d.createElement('input');
  input.name = 'campo'; input.value = 'valor';
  form.appendChild(input);
  d.body.appendChild(form);
  let called = null;
  w.fetch = (url, opts) => { called = { url, opts }; return Promise.resolve({ ok: true, text: () => Promise.resolve('ok') }); };
  let success = null;
  const un = w.MobilKit.on('mk:formsuccess', e => { success = e.detail; });
  const ev = new w.Event('submit', { bubbles: true, cancelable: true });
  form.dispatchEvent(ev);
  await wait(20);
  assert.equal(ev.defaultPrevented, true);
  assert.equal(called.url, '/api/enviar');
  assert.equal(called.opts.method, 'POST');
  assert.ok(success && success.form === form && success.response === 'ok');
  un();
  form.remove();
});

await test('toast: crea región y toast con el mensaje', () => {
  const el = w.MobilKit.toast('Hola', { duration: 0 });
  assert.equal(el.textContent, 'Hola');
  assert.ok(el.parentElement.classList.contains('mk-toast-region'));
  assert.ok(el.classList.contains('mk-toast'));
});

await test('colapsable: evento mk:collapsible', () => {
  let got = null;
  const un = w.MobilKit.on('mk:collapsible', e => { got = e.detail; });
  const details = d.querySelector('details.mk-collapse');
  details.open = false;
  details.dispatchEvent(new w.Event('toggle'));
  assert.ok(got && got.el === details && got.open === false);
  un();
});

await test('contenido dinámico: nueva página registrada y mostrada', async () => {
  const section = d.createElement('section');
  section.className = 'mk-page';
  section.id = 'dinamica';
  section.innerHTML = '<main class="mk-content"><p>Dinámica</p></main>';
  d.body.appendChild(section);
  await wait(20);
  w.MobilKit.showPage('#dinamica', { transition: 'fade' });
  assert.ok(section.classList.contains('mk-active'));
  assert.equal(w.location.hash, '#dinamica');
  assert.equal(d.querySelectorAll('.mk-page.mk-active').length, 1);
});

await test('eventos mk:pagechange y mk:themechange', () => {
  const seen = [];
  const un1 = w.MobilKit.on('mk:pagechange mk:themechange', e => seen.push(e.type));
  w.MobilKit.go('#home');
  w.MobilKit.setTheme('light');
  assert.deepEqual(seen, ['mk:pagechange', 'mk:themechange']);
  un1();
  w.MobilKit.setTheme('dark');
});

await test('API: closePanel/openPanel/closeDialog sin abrir no fallan', () => {
  w.MobilKit.closePanel();
  w.MobilKit.closeDialog();
  w.MobilKit.showPage('#no-existe');
  w.MobilKit.openPanel('#no-existe');
  w.MobilKit.openDialog('#no-existe');
});

// ---------- Persistencia y data-mk-persist ----------
await test('persistencia: tema guardado se aplica al arrancar', async () => {
  const dom2 = makeDom(html, 'http://localhost/fixture.html', win => { win.localStorage.setItem('mk-theme', 'forest'); });
  const w2 = dom2.window;
  assert.equal(w2.document.documentElement.getAttribute('data-mk-theme'), 'forest');
  assert.equal(w2.MobilKit.getTheme(), 'forest');
  w2.close();
});

await test('persistencia: el toggle recuerda el último tema oscuro tras recargar en claro', async () => {
  const dom2 = makeDom(html, 'http://localhost/fixture.html', win => {
    win.localStorage.setItem('mk-theme', 'light');
    win.localStorage.setItem('mk-theme-last-dark', 'sunset');
  });
  const w2 = dom2.window;
  assert.equal(w2.MobilKit.getTheme(), 'light');
  assert.equal(w2.MobilKit.toggleTheme(), 'sunset');
  assert.equal(w2.localStorage.getItem('mk-theme-last-dark'), 'sunset');
  assert.equal(w2.localStorage.getItem('mk-theme'), 'sunset');
  w2.close();
});

await test('persistencia: data-mk-persist=false no lee ni escribe el último tema oscuro', async () => {
  const html2 = html.replace('<html lang="es" data-mk-theme="dark">', '<html lang="es" data-mk-theme="light" data-mk-persist="false">');
  const dom2 = makeDom(html2, 'http://localhost/fixture.html', win => {
    win.localStorage.setItem('mk-theme', 'light');
    win.localStorage.setItem('mk-theme-last-dark', 'neon');
  });
  const w2 = dom2.window;
  assert.equal(w2.MobilKit.getTheme(), 'light');
  assert.equal(w2.MobilKit.toggleTheme(), 'dark');
  w2.MobilKit.setTheme('forest');
  assert.equal(w2.localStorage.getItem('mk-theme-last-dark'), 'neon');
  w2.close();
});

await test('persistencia: data-mk-persist=false ignora localStorage', async () => {
  const html2 = html.replace('<html lang="es" data-mk-theme="dark">', '<html lang="es" data-mk-theme="light" data-mk-persist="false">');
  const dom2 = makeDom(html2, 'http://localhost/fixture.html', win => { win.localStorage.setItem('mk-theme', 'neon'); });
  const w2 = dom2.window;
  assert.equal(w2.document.documentElement.getAttribute('data-mk-theme'), 'light');
  w2.MobilKit.setTheme('aurora');
  assert.equal(w2.document.documentElement.getAttribute('data-mk-theme'), 'aurora');
  assert.equal(w2.localStorage.getItem('mk-theme'), 'neon');
  w2.close();
});

await test('tema desconocido se normaliza a dark', async () => {
  const html2 = html.replace('data-mk-theme="dark"', 'data-mk-theme="inventado"');
  const dom2 = makeDom(html2, 'http://localhost/fixture.html');
  const w2 = dom2.window;
  assert.equal(w2.document.documentElement.getAttribute('data-mk-theme'), 'dark');
  w2.close();
});

await test('deep link: #formularios abre esa página al arrancar', async () => {
  const dom2 = makeDom(html, 'http://localhost/fixture.html#formularios');
  const w2 = dom2.window;
  assert.ok(w2.document.getElementById('formularios').classList.contains('mk-active'));
  assert.ok(!w2.document.getElementById('home').classList.contains('mk-active'));
  assert.ok(w2.document.querySelector('.mk-tab[href="#formularios"]').classList.contains('mk-active'));
  w2.close();
});


await test('isla: MobilKit no intercepta botones, paneles ni formularios dentro de data-mk-island', () => {
  const island = d.createElement('div');
  island.setAttribute('data-mk-island', '');
  const btn = d.createElement('button');
  btn.setAttribute('data-mk-panel', '#menu');
  btn.textContent = 'panel';
  const form = d.createElement('form');
  form.className = 'mk-form';
  island.appendChild(btn);
  island.appendChild(form);
  d.getElementById('componentes').querySelector('.mk-content').appendChild(island);

  const ev = new w.MouseEvent('click', { bubbles: true, cancelable: true });
  btn.dispatchEvent(ev);
  assert.equal(ev.defaultPrevented, false);
  assert.ok(!d.getElementById('menu').classList.contains('mk-open'));

  const sev = new w.Event('submit', { bubbles: true, cancelable: true });
  form.dispatchEvent(sev);
  assert.equal(sev.defaultPrevented, false);
  island.remove();
});

await test('gestos: data-mk-gestures=native respeta el pinch dentro de la zona', () => {
  const zone = d.createElement('div');
  zone.setAttribute('data-mk-gestures', 'native');
  zone.innerHTML = '<p>zoom</p>';
  d.body.appendChild(zone);
  const ev = new w.Event('touchmove', { bubbles: true, cancelable: true });
  Object.defineProperty(ev, 'touches', { value: [{}, {}] });
  zone.querySelector('p').dispatchEvent(ev);
  assert.equal(ev.defaultPrevented, false);

  const outside = new w.Event('touchmove', { bubbles: true, cancelable: true });
  Object.defineProperty(outside, 'touches', { value: [{}, {}] });
  d.getElementById('componentes').querySelector('.mk-content').dispatchEvent(outside);
  assert.equal(outside.defaultPrevented, true);
  zone.remove();
});

await test('API: MobilKit.ready ejecuta de inmediato si ya arrancó', () => {
  let called = false;
  w.MobilKit.ready(mk => { called = mk === w.MobilKit; });
  assert.equal(called, true);
});


await test('transiciones: navegación rápida no deja clases de salida colgadas', async () => {
  w.MobilKit.setTheme('dark');
  w.MobilKit.go('#home', { transition: 'none' });
  await wait(30);
  w.MobilKit.go('#botones', { transition: 'slide' });
  w.MobilKit.go('#home', { transition: 'slideback' });
  w.MobilKit.go('#temas', { transition: 'slide' });
  await wait(760);
  const home = d.getElementById('home');
  const botones = d.getElementById('botones');
  const temas = d.getElementById('temas');
  assert.equal(d.querySelectorAll('.mk-page.mk-active').length, 1);
  assert.ok(temas.classList.contains('mk-active'));
  for (const p of [home, botones]) {
    assert.ok(!p.classList.contains('mk-leaving'), p.id + ' no debe quedar mk-leaving');
    assert.ok(!p.classList.contains('mk-slide-out-left'), p.id + ' no debe quedar con animación de salida');
    assert.ok(!p.classList.contains('mk-active'), p.id + ' no debe quedar activa');
  }
  assert.ok(!temas.classList.contains('mk-leaving'));
});

console.log(results.join('\n'));
const failed = results.filter(r => r.startsWith('FAIL'));
console.log('\n' + (results.length - failed.length) + '/' + results.length + ' pruebas OK');
process.exit(failed.length ? 1 : 0);
