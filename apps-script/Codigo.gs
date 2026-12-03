// Pizzas del cumple: guarda en esta hoja las pizzas que se envían desde la página.
// Publicado como aplicación web (Ejecutar como: Yo · Quién tiene acceso: Cualquier usuario).
// Por GET cualquiera ve la lista en solo lectura (nombre e ingredientes, sin ids).
// La lista completa y borrar piden la clave guardada en las propiedades del script (CLAVE).
// Ejecuta preparar() una vez desde el editor: crea la pestaña y la clave, y la muestra en el registro.

const HOJA = 'Pizzas';
const CABECERA = ['Fecha', 'Nombre', 'Ingrediente 1', 'Ingrediente 2', 'Id'];
const MAX_FILAS = 200;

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

function clave_() {
  return PropertiesService.getScriptProperties().getProperty('CLAVE') || '';
}

// Lista pública de solo lectura: nombre e ingredientes, sin ids ni fechas.
function doGet() {
  return json_({ ok: true, pizzas: lista_().map(p => ({ n: p.n, i: p.i })) });
}

function doPost(e) {
  let d;
  try {
    d = JSON.parse(e.postData.contents);
  } catch (err) {
    return json_({ ok: false, error: 'formato' });
  }
  const accion = String(d.accion || 'enviar');
  if (accion === 'lista' || accion === 'borrar') {
    const clave = clave_();
    if (!clave || String(d.clave || '') !== clave) return json_({ ok: false, error: 'clave' });
    return json_(accion === 'lista' ? { ok: true, pizzas: lista_() } : borrar_(String(d.id || '')));
  }
  return json_(enviar_(d));
}

function enviar_(d) {
  const nombre = texto_(d.n, 40);
  if (!nombre) return { ok: false, error: 'nombre' };
  const ing = Array.isArray(d.i) ? d.i.slice(0, 2) : [];
  const id = String(d.k == null ? '' : d.k).replace(/[^a-z0-9]/g, '').slice(0, 24);
  const cerrojo = LockService.getScriptLock();
  cerrojo.waitLock(10000);
  try {
    const hoja = hoja_();
    if (hoja.getLastRow() > MAX_FILAS) return { ok: false, error: 'lleno' };
    if (id && hoja.getLastRow() > 1) {
      const ids = hoja.getRange(2, 5, hoja.getLastRow() - 1, 1).getValues().map(f => String(f[0]));
      if (ids.indexOf(id) >= 0) return { ok: true, repetido: true };
    }
    hoja.appendRow([new Date(), nombre, texto_(ing[0], 40), texto_(ing[1], 40), id]);
  } finally {
    cerrojo.releaseLock();
  }
  return { ok: true };
}

function lista_() {
  const hoja = hoja_();
  const n = hoja.getLastRow() - 1;
  const filas = n > 0 ? hoja.getRange(2, 1, n, CABECERA.length).getValues() : [];
  return filas
    .filter(f => String(f[1]).trim() !== '')
    .map(f => ({
      t: f[0] instanceof Date ? f[0].getTime() : 0,
      n: String(f[1]),
      i: [f[2], f[3]].map(String).filter(x => x.trim() !== ''),
      id: String(f[4])
    }));
}

function borrar_(id) {
  if (!id) return { ok: false, error: 'id' };
  const cerrojo = LockService.getScriptLock();
  cerrojo.waitLock(10000);
  try {
    const hoja = hoja_();
    const n = hoja.getLastRow() - 1;
    if (n < 1) return { ok: true };
    const ids = hoja.getRange(2, 5, n, 1).getValues().map(f => String(f[0]));
    const fila = ids.indexOf(id);
    if (fila >= 0) hoja.deleteRow(fila + 2);
  } finally {
    cerrojo.releaseLock();
  }
  return { ok: true };
}

function preparar() {
  hoja_();
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('CLAVE')) props.setProperty('CLAVE', Utilities.getUuid().replace(/-/g, '').slice(0, 10));
  Logger.log('Clave de la lista: ' + props.getProperty('CLAVE'));
}
