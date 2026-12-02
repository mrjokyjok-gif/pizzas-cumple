// Pizzas del 3x1: guarda en esta hoja las pizzas que se envían desde la página.
// Pega este código en Extensiones > Apps Script de tu hoja de Google y publícalo
// como aplicación web (Ejecutar como: Yo · Quién tiene acceso: Cualquier usuario).

const HOJA = 'Pedidos';
const CABECERA = ['Fecha', 'Nombre', 'Tamaño', 'Masa', 'Salsa', 'Ingrediente 1', 'Ingrediente 2', 'Nota', 'Id'];
const MAX_FILAS = 300;

function hoja_() {
  const libro = SpreadsheetApp.getActiveSpreadsheet();
  let hoja = libro.getSheetByName(HOJA);
  if (!hoja) hoja = libro.insertSheet(HOJA);
  if (hoja.getLastRow() === 0) {
    hoja.appendRow(CABECERA);
    hoja.setFrozenRows(1);
    hoja.getRange(1, 1, 1, CABECERA.length).setFontWeight('bold');
  }
  return hoja;
}

function json_(datos) {
  return ContentService.createTextOutput(JSON.stringify(datos)).setMimeType(ContentService.MimeType.JSON);
}

// Texto limpio y corto. Si empieza por = + - @ se guarda como texto, no como fórmula.
function texto_(valor, max) {
  let s = String(valor == null ? '' : valor).replace(/[\r\n\t]+/g, ' ').trim().slice(0, max);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

// La página pide la lista.
function doGet() {
  const hoja = hoja_();
  const n = hoja.getLastRow() - 1;
  const filas = n > 0 ? hoja.getRange(2, 1, n, CABECERA.length).getValues() : [];
  const pedidos = filas
    .filter(f => String(f[1]).trim() !== '')
    .map(f => ({
      t: f[0] instanceof Date ? f[0].getTime() : 0,
      n: String(f[1]),
      s: String(f[2]),
      m: String(f[3]),
      sa: String(f[4]),
      i: [f[5], f[6]].map(String).filter(x => x.trim() !== ''),
      no: String(f[7]),
      id: String(f[8])
    }));
  return json_({ ok: true, pedidos: pedidos });
}

// La página envía una pizza.
function doPost(e) {
  let d;
  try {
    d = JSON.parse(e.postData.contents);
  } catch (err) {
    return json_({ ok: false, error: 'formato' });
  }
  const nombre = texto_(d.n, 40);
  if (!nombre) return json_({ ok: false, error: 'nombre' });
  const ing = Array.isArray(d.i) ? d.i.slice(0, 2) : [];
  const id = String(d.k == null ? '' : d.k).replace(/[^a-z0-9]/g, '').slice(0, 24);

  const cerrojo = LockService.getScriptLock();
  cerrojo.waitLock(10000);
  try {
    const hoja = hoja_();
    if (hoja.getLastRow() > MAX_FILAS) return json_({ ok: false, error: 'lleno' });
    if (id && hoja.getLastRow() > 1) {
      const ids = hoja.getRange(2, 9, hoja.getLastRow() - 1, 1).getValues().map(f => String(f[0]));
      if (ids.indexOf(id) >= 0) return json_({ ok: true, repetido: true });
    }
    hoja.appendRow([
      new Date(), nombre,
      texto_(d.s, 30), texto_(d.m, 30), texto_(d.sa, 30),
      texto_(ing[0], 40), texto_(ing[1], 40),
      texto_(d.no, 140), id
    ]);
  } finally {
    cerrojo.releaseLock();
  }
  return json_({ ok: true });
}

// Ejecuta esta función una vez desde el editor para crear la pestaña Pedidos y dar permisos.
function preparar() {
  hoja_();
}
