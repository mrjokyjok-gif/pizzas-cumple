// Pizzas del cumple: guarda en esta hoja las pizzas que se envían desde la página.
// Publicado como aplicación web (Ejecutar como: Yo · Quién tiene acceso: Cualquier usuario).
// Por GET cualquiera ve la lista con el historial de cambios de cada pizza.
// Cualquiera puede corregir una pizza (accion 'editar'); cada cambio se apunta en la pestaña Historial.
// La lista de quien organiza y borrar piden la clave guardada en las propiedades del script (CLAVE).
// Ejecuta preparar() una vez desde el editor: crea las pestañas y la clave, y la muestra en el registro.

const HOJA = 'Pizzas';
const CABECERA = ['Fecha', 'Nombre', 'Ingrediente 1', 'Ingrediente 2', 'Id'];
const HIST = 'Historial';
const CABECERA_HIST = ['Fecha', 'Id', 'Quién', 'Antes: nombre', 'Antes: ingredientes', 'Después: nombre', 'Después: ingredientes'];
const MAX_FILAS = 200;
const MAX_HIST = 2000;

function pestana_(nombre, cabecera) {
  const libro = SpreadsheetApp.getActiveSpreadsheet();
  let hoja = libro.getSheetByName(nombre);
  if (!hoja) hoja = libro.insertSheet(nombre);
  if (hoja.getLastRow() === 0) {
    hoja.appendRow(cabecera);
    hoja.setFrozenRows(1);
    hoja.getRange(1, 1, 1, cabecera.length).setFontWeight('bold');
  }
  return hoja;
}

function hoja_() {
  return pestana_(HOJA, CABECERA);
}

function historial_() {
  return pestana_(HIST, CABECERA_HIST);
}

function json_(datos) {
  return ContentService.createTextOutput(JSON.stringify(datos)).setMimeType(ContentService.MimeType.JSON);
}

// Texto limpio y corto, tal cual.
function limpio_(valor, max) {
  return String(valor == null ? '' : valor).replace(/[\r\n\t]+/g, ' ').trim().slice(0, max);
}

// Para escribir en una celda: si empieza por = + - @ se guarda como texto, no como fórmula.
function celda_(s) {
  s = String(s);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

// Hasta 2 ingredientes, sin huecos.
function ings_(lista) {
  return (Array.isArray(lista) ? lista : []).map(x => limpio_(x, 40)).filter(x => x !== '').slice(0, 2);
}

function idDe_(valor) {
  return String(valor == null ? '' : valor).replace(/[^a-z0-9]/g, '').slice(0, 24);
}

function clave_() {
  return PropertiesService.getScriptProperties().getProperty('CLAVE') || '';
}

// Lista pública: cualquiera la ve, con el historial de cambios de cada pizza.
function doGet() {
  return json_({ ok: true, pizzas: lista_() });
}

function doPost(e) {
  let d;
  try {
    d = JSON.parse(e.postData.contents);
  } catch (err) {
    return json_({ ok: false, error: 'formato' });
  }
  if (!d || typeof d !== 'object') return json_({ ok: false, error: 'formato' });
  const accion = String(d.accion || 'enviar');
  if (accion === 'lista' || accion === 'borrar') {
    const clave = clave_();
    if (!clave || String(d.clave || '') !== clave) return json_({ ok: false, error: 'clave' });
    return json_(accion === 'lista' ? { ok: true, pizzas: lista_() } : borrar_(idDe_(d.id)));
  }
  if (accion === 'editar') return json_(editar_(d));
  if (accion !== 'enviar') return json_({ ok: false, error: 'accion' });
  return json_(enviar_(d));
}

function enviar_(d) {
  const nombre = limpio_(d.n, 40);
  if (!nombre) return { ok: false, error: 'nombre' };
  const ing = ings_(d.i);
  const id = idDe_(d.k);
  const cerrojo = LockService.getScriptLock();
  cerrojo.waitLock(10000);
  try {
    const hoja = hoja_();
    if (hoja.getLastRow() > MAX_FILAS) return { ok: false, error: 'lleno' };
    if (id && hoja.getLastRow() > 1) {
      const ids = hoja.getRange(2, 5, hoja.getLastRow() - 1, 1).getValues().map(f => String(f[0]));
      if (ids.indexOf(id) >= 0) return { ok: true, repetido: true };
    }
    hoja.appendRow([new Date(), celda_(nombre), celda_(ing[0] || ''), celda_(ing[1] || ''), id]);
  } finally {
    cerrojo.releaseLock();
  }
  return { ok: true };
}

// Cualquiera puede corregir el nombre o los ingredientes de una pizza; queda apuntado quién y qué cambió.
function editar_(d) {
  const id = idDe_(d.id);
  const nombre = limpio_(d.n, 40);
  const quien = limpio_(d.q, 40);
  const ing = ings_(d.i);
  if (!id) return { ok: false, error: 'id' };
  if (!nombre) return { ok: false, error: 'nombre' };
  if (!quien) return { ok: false, error: 'quien' };
  const cerrojo = LockService.getScriptLock();
  cerrojo.waitLock(10000);
  try {
    const hoja = hoja_();
    const n = hoja.getLastRow() - 1;
    if (n < 1) return { ok: false, error: 'no' };
    const pos = hoja.getRange(2, 5, n, 1).getValues().map(f => String(f[0])).indexOf(id);
    if (pos < 0) return { ok: false, error: 'no' };
    const fila = pos + 2;
    const antes = hoja.getRange(fila, 2, 1, 3).getValues()[0];
    const an = String(antes[0]);
    const ai = [antes[1], antes[2]].map(String).filter(x => x.trim() !== '');
    if (an === nombre && ai.join(' + ') === ing.join(' + ')) return { ok: true, igual: true };
    const hist = historial_();
    if (hist.getLastRow() > MAX_HIST) return { ok: false, error: 'lleno' };
    hoja.getRange(fila, 2, 1, 3).setValues([[celda_(nombre), celda_(ing[0] || ''), celda_(ing[1] || '')]]);
    hist.appendRow([new Date(), id, celda_(quien), celda_(an), celda_(ai.join(' + ')), celda_(nombre), celda_(ing.join(' + '))]);
  } finally {
    cerrojo.releaseLock();
  }
  return { ok: true };
}

// Cambios agrupados por id de pizza, del más antiguo al más nuevo.
function cambios_() {
  const porId = Object.create(null);
  const hist = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(HIST);
  if (!hist || hist.getLastRow() < 2) return porId;
  const filas = hist.getRange(2, 1, hist.getLastRow() - 1, CABECERA_HIST.length).getValues();
  const partes = s => String(s).split(' + ').map(x => x.trim()).filter(x => x !== '');
  filas.forEach(f => {
    const id = String(f[1]);
    if (!id) return;
    if (!porId[id]) porId[id] = [];
    porId[id].push({
      t: f[0] instanceof Date ? f[0].getTime() : 0,
      q: String(f[2]),
      an: String(f[3]),
      ai: partes(f[4]),
      dn: String(f[5]),
      di: partes(f[6])
    });
  });
  return porId;
}

function lista_() {
  const hoja = hoja_();
  const n = hoja.getLastRow() - 1;
  const filas = n > 0 ? hoja.getRange(2, 1, n, CABECERA.length).getValues() : [];
  const cambios = cambios_();
  return filas
    .filter(f => String(f[1]).trim() !== '')
    .map(f => {
      const id = String(f[4]);
      return {
        t: f[0] instanceof Date ? f[0].getTime() : 0,
        n: String(f[1]),
        i: [f[2], f[3]].map(String).filter(x => x.trim() !== ''),
        id: id,
        h: (id && cambios[id]) || []
      };
    });
}

// Quitar una pizza (solo con la clave) se lleva también su historial.
function borrar_(id) {
  if (!id) return { ok: false, error: 'id' };
  const cerrojo = LockService.getScriptLock();
  cerrojo.waitLock(10000);
  try {
    const hoja = hoja_();
    const n = hoja.getLastRow() - 1;
    if (n < 1) return { ok: true };
    const fila = hoja.getRange(2, 5, n, 1).getValues().map(f => String(f[0])).indexOf(id);
    if (fila >= 0) hoja.deleteRow(fila + 2);
    const hist = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(HIST);
    if (hist && hist.getLastRow() > 1) {
      const ids = hist.getRange(2, 2, hist.getLastRow() - 1, 1).getValues().map(f => String(f[0]));
      for (let k = ids.length - 1; k >= 0; k--) if (ids[k] === id) hist.deleteRow(k + 2);
    }
  } finally {
    cerrojo.releaseLock();
  }
  return { ok: true };
}

function preparar() {
  hoja_();
  historial_();
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('CLAVE')) props.setProperty('CLAVE', Utilities.getUuid().replace(/-/g, '').slice(0, 10));
  Logger.log('Clave de la lista: ' + props.getProperty('CLAVE'));
}
