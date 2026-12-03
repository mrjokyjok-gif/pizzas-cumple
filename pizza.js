/* Datos y dibujo de las pizzas, compartido por index.html, lista.html y pedidos.html */
window.PZ = (() => {
/* Dirección de la aplicación web de Google Apps Script (la que termina en /exec). */
const API = "https://script.google.com/macros/s/AKfycbzaapMIgDdeFwFuDLRMIVzMM4efPMHDUTRi1qp8oExhSHGu7zEx0ZBKSey6bdpGCe-w/exec";

const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const has = (o, k) => typeof k === "string" && Object.hasOwn(o, k);

const ING = [["carne","Carne de cerdo y vacuno","p"],["pollo","Pollo","p"],["atun","Atún","p"],["salchicha","Salchicha","p"],["bcrisp","Bacon crispy","p"],["buffalo","Pollo Buffalo","p"],["pepp","Pepperoni","p"],["bacon","Bacon","p"],["york","York","p"],["vchick","VeggiChicken","p"],
["cebolla","Cebolla","v"],["maiz","Maíz","v"],["champi","Champiñón","v"],["pimiento","Pimiento verde","v"],["olive","Aceitunas negras","v"],["pina","Piña","v"],["tomate","Tomate natural","v"],["cebcar","Cebolla caramelizada","v"],
["cheddar","Cheddar","c"],["emmental","Emmental","c"],["parm","Parmesano","c"],["gorg","Gorgonzola","c"],["manchego","Queso manchego","c"],["raclette","Queso raclette","c"],["patata","Láminas de patata","c"],["aguacate","Aguacate","c"],["trufa","Salsa de trufa negra","c"]];
const GRP = {p:"Carnes y proteínas", v:"Verduras y fruta", c:"De otras pizzas de la carta"};
const NAME = Object.fromEntries(ING.map(x => [x[0], x[1]]));
const BYNAME = Object.fromEntries(ING.map(x => [x[1].toLowerCase(), x[0]]));
const idsOf = names => [...new Set((names || []).map(n => String(n).trim().toLowerCase()).filter(k => has(BYNAME, k)).map(k => BYNAME[k]))];

/* toppings: [shape, shadow rx, shadow ry], drawn around 0,0 */
const SYM = {
carne:['<path d="M-9-3C-8-9 0-11 5-8S12 0 9 5 0 11-5 9-11 3-9-3z" fill="#6e3b22"/><path d="M-5-5c2-3 6-3 8-1" stroke="#a0603a" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="2" cy="3" r="2" fill="#4a2312"/><circle cx="-4" cy="4" r="1.4" fill="#4a2312"/>',10,9],
pollo:['<rect x="-10" y="-7" width="20" height="14" rx="6" fill="#e9c48c"/><path d="M-5-6l-3 12M1-7l-3 14M7-6l-3 12" stroke="#a8692f" stroke-width="1.8" stroke-linecap="round"/><path d="M-8-4q4-3 14-2" stroke="#f8e2b8" stroke-width="1.5" fill="none" stroke-linecap="round"/>',10,7],
atun:['<path d="M-10-2c2-5 8-6 10-3 3-3 9-1 9 3s-5 6-9 4c-3 3-9 2-10-4z" fill="#c9a49b"/><path d="M-6 0q3-2 6 0t6 0" stroke="#a37d74" stroke-width="1.4" fill="none"/><path d="M-7-3q3-2 6-1" stroke="#ecd6cf" stroke-width="1.3" fill="none" stroke-linecap="round"/>',10,6],
salchicha:['<circle r="9" fill="#b5523e"/><circle r="6.5" fill="#d98b73"/><circle cx="-2" cy="-1.5" r="1" fill="#b5523e"/><circle cx="2.5" cy="1.5" r="1" fill="#b5523e"/><circle cx="1" cy="-3.5" r=".9" fill="#b5523e"/><path d="M-6-5a8 8 0 0 1 7-3" stroke="#eaa892" stroke-width="1.4" fill="none" stroke-linecap="round"/>',9,9],
bcrisp:['<rect x="-9" y="-6" width="7" height="5" rx="1.5" fill="#8c2a1a" transform="rotate(-20)"/><rect x="1" y="-7" width="6" height="4" rx="1.5" fill="#a83a22" transform="rotate(25)"/><rect x="-4" y="2" width="8" height="4.5" rx="1.5" fill="#7a2214" transform="rotate(10)"/><path d="M-8-5l4 1M2-5l4 2M-2 4h5" stroke="#e8b08c" stroke-width="1" stroke-linecap="round"/>',9,7],
buffalo:['<path d="M-10-3c1-5 7-7 11-5 5 0 9 4 8 8s-6 7-11 6-9-4-8-9z" fill="#e07a2e"/><circle cx="-3" cy="-1" r="1.6" fill="#b9431a"/><circle cx="3" cy="2" r="1.3" fill="#b9431a"/><circle cx="4" cy="-3" r="1" fill="#c0261b"/><path d="M-7-4q4-4 10-3" stroke="#f7b06e" stroke-width="1.5" fill="none" stroke-linecap="round"/>',10,8],
pepp:['<circle r="11" fill="#b8271c"/><circle r="10.2" fill="none" stroke="#8c1810" stroke-width="1.6"/><g fill="#e7776c"><circle cx="-4" cy="-3" r="1.6"/><circle cx="3" cy="-5" r="1.2"/><circle cx="4" cy="3" r="1.7"/><circle cx="-3" cy="5" r="1.2"/><circle r="1"/></g><path d="M-8-5a10 10 0 0 1 6-5" stroke="#e8645a" stroke-width="1.5" fill="none" stroke-linecap="round"/>',11,11],
bacon:['<path d="M-14-4q3.5-4 7 0t7 0 7 0 7 0v8q-3.5-4-7 0t-7 0-7 0-7 0z" fill="#c2453a"/><path d="M-14 0q3.5-4 7 0t7 0 7 0 7 0" stroke="#f3cfc2" stroke-width="2.2" fill="none"/><path d="M-14 3q3.5-4 7 0t7 0 7 0 7 0" stroke="#9e2f26" stroke-width="1" fill="none"/>',14,6],
york:['<rect x="-8" y="-8" width="16" height="16" rx="2.5" fill="#f0a3a0" stroke="#dc8580" stroke-width="1.2"/><path d="M-5-5h7" stroke="#f9cdca" stroke-width="1.6" stroke-linecap="round"/>',9,9],
vchick:['<path d="M-9-4c2-4 7-5 10-3 4-1 8 2 7 6s-4 7-9 6-10-3-8-9z" fill="#d8bf8e"/><path d="M-5-4l-2 9M1-5l-2 10" stroke="#a88a55" stroke-width="1.6" stroke-linecap="round"/><path d="M-6-4q3-3 8-2" stroke="#f2e4c4" stroke-width="1.3" fill="none" stroke-linecap="round"/>',9,7],
cebolla:['<path d="M-10 5a11 11 0 0 1 20-5" stroke="#c9a1c9" stroke-width="1.2" fill="none" stroke-linecap="round" transform="translate(0 1.8)"/><path d="M-10 5a11 11 0 0 1 20-5" stroke="#f8f0f8" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M-6 7a7 7 0 0 1 12-3" stroke="#efe0ee" stroke-width="2.4" fill="none" stroke-linecap="round"/>',9,4],
maiz:['<g fill="#f5c22e" stroke="#dfa316" stroke-width=".8"><ellipse cx="-5" cy="-3" rx="3.2" ry="2.6"/><ellipse cx="2" cy="-4" rx="3" ry="2.6"/><ellipse cx="-1" cy="3" rx="3.2" ry="2.6"/><ellipse cx="6" cy="2" rx="2.8" ry="2.4"/></g><g fill="#fde58a"><circle cx="-6" cy="-4" r="1"/><circle cx="1" cy="-5" r="1"/><circle cx="-2" cy="2" r="1"/><circle cx="5" cy="1" r=".9"/></g>',9,6],
champi:['<path d="M-11 2C-11-6-6-10 0-10S11-6 11 2c-3 0-5 1-6 2v6H-5V4c-1-1-3-2-6-2z" fill="#dcc7a8" stroke="#9c7b58" stroke-width="1.3"/><path d="M-7 1c3-2 11-2 14 0" stroke="#b39371" stroke-width="1.1" fill="none"/><path d="M-6-6q5-3 10 0" stroke="#f5eadb" stroke-width="1.4" fill="none" stroke-linecap="round"/>',11,10],
pimiento:['<path d="M-11 5Q-4-9 11-3" stroke="#2c7a26" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M-9 3Q-3-7 9-3" stroke="#6cbf55" stroke-width="1.5" fill="none" stroke-linecap="round"/>',11,5],
olive:['<circle r="6.5" fill="none" stroke="#211b1b" stroke-width="4.5"/><path d="M-6-3a7 7 0 0 1 5-4" stroke="#6a5d5d" stroke-width="1.4" fill="none" stroke-linecap="round"/>',9,9],
pina:['<path d="M-9 7L0-9 9 7z" fill="#f6cf45" stroke="#e2ab1e" stroke-width="1.6" stroke-linejoin="round"/><path d="M0-5v10M-4 3l4-4 4 4" stroke="#fbe38a" stroke-width="1" fill="none"/>',9,8],
tomate:['<circle r="11" fill="#e0402f"/><circle r="8" fill="#ee6a52"/><path d="M0-8V8M-7-4L7 4M-7 4L7-4" stroke="#e0402f" stroke-width="1.6"/><g fill="#f8dc7a"><circle cx="-3" cy="-4" r="1"/><circle cx="4" cy="-3" r="1"/><circle cx="-4" cy="3" r="1"/><circle cx="3" cy="4" r="1"/></g>',11,11],
cebcar:['<path d="M-11 2c3-6 6 4 9-2s5 4 8-1 4 3 5 1" stroke="#8a4a1c" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M-9 6c3-4 5 2 8-1s4 3 7 0" stroke="#b9702f" stroke-width="2.2" fill="none" stroke-linecap="round"/>',11,5],
cheddar:['<g stroke-linecap="round"><path d="M-10-4l14 3" stroke="#ef8a1a" stroke-width="3.4"/><path d="M-6 3l13-4" stroke="#f39a2c" stroke-width="3.4"/><path d="M-2 7l10 1" stroke="#e57c10" stroke-width="3"/><path d="M-9-4.6l8 1.8" stroke="#fbc06a" stroke-width="1"/></g>',10,7],
emmental:['<rect x="-8" y="-7" width="16" height="14" rx="2" fill="#f6e19a"/><circle cx="-3" cy="-2" r="2.2" fill="#e2c46a"/><circle cx="3.5" cy="2.5" r="1.7" fill="#e2c46a"/><circle cx="3" cy="-4" r="1" fill="#e2c46a"/><path d="M-6-5h10" stroke="#fdf2c9" stroke-width="1.4" stroke-linecap="round"/>',9,8],
parm:['<path d="M-11 2C-6-7 6-8 11-2c-5-1-9 1-11 6-3-3-7-4-11-2z" fill="#f4ebcf" stroke="#d8c695" stroke-width="1"/><path d="M-6-1q6-5 13-2" stroke="#fffaf0" stroke-width="1.2" fill="none" stroke-linecap="round"/>',11,5],
gorg:['<path d="M-9-2c0-6 7-8 11-5 5-1 8 4 6 8s-6 6-10 5-8-3-7-8z" fill="#f2eee0"/><g fill="#4f8279"><circle cx="-3" cy="-2" r="1.5"/><circle cx="3" cy="1" r="1.2"/><circle cy="4" r="1"/><circle cx="4" cy="-4" r=".9"/></g><path d="M-6 0q2-2 5-1" stroke="#6d9a90" stroke-width=".9" fill="none"/>',9,8],
manchego:['<path d="M-10 6L8-8 10 6z" fill="#f3de9c" stroke="#a77233" stroke-width="2" stroke-linejoin="round"/><path d="M-5 4L7-5" stroke="#fbefc5" stroke-width="1.2" stroke-linecap="round"/>',10,7],
raclette:['<path d="M-13 0c0-8 8-12 15-10s12 6 10 12-7 9-14 8-11-3-11-10z" fill="#f4cf6a" opacity=".93"/><path d="M-8-2c1-4 6-6 10-4" stroke="#fbe7a8" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="4" cy="3" r="2" fill="#e5b445"/>',12,10],
patata:['<circle r="10" fill="#f2d07d" stroke="#d6a142" stroke-width="1.5"/><circle cx="-3" cy="-3" r="1.3" fill="#e0b55a"/><circle cx="3" cy="2" r="1" fill="#e0b55a"/><path d="M-6-6a9 9 0 0 1 6-3" stroke="#fbe9b8" stroke-width="1.4" fill="none" stroke-linecap="round"/>',10,10],
aguacate:['<path d="M-12 4C-8-8 6-11 12-6 4-5-3-1-8 7z" fill="#9ccb57"/><path d="M-12 4C-8-8 6-11 12-6" stroke="#355f22" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M-6 1C-3-4 2-6 7-6" stroke="#d6eb9a" stroke-width="1.4" fill="none" stroke-linecap="round"/>',11,7],
trufa:['<path d="M-12 2c3-5 5 5 8 0s5 5 8 0 5 4 8 0" stroke="#2a1a12" stroke-width="2.4" fill="none" stroke-linecap="round"/><g fill="#2a1a12"><circle cx="-6" cy="-5" r="1.3"/><circle cx="5" cy="6" r="1.1"/><circle cx="9" cy="-4" r=".9"/></g>',0,0]};
const PC = {raclette:7, bacon:9, trufa:9, aguacate:10, pepp:12, tomate:9, champi:11};

const rng = s => { s = s % 2147483647 || 1; return () => (s = s * 16807 % 2147483647) / 2147483647; };
const hsh = t => { let h = 7; for (const c of t) h = (h * 31 + c.charCodeAt(0)) % 2147483647; return h || 1; };
const f1 = n => n.toFixed(1);
const arc = (rr, a1, a2, col, op, wd) => {
  const p = a => [f1(rr * Math.cos(a * Math.PI / 180)), f1(rr * Math.sin(a * Math.PI / 180))];
  const [x1, y1] = p(a1), [x2, y2] = p(a2);
  return `<path d="M${x1} ${y1}A${rr} ${rr} 0 0 1 ${x2} ${y2}" fill="none" stroke="${col}" stroke-opacity="${op}" stroke-width="${wd}" stroke-linecap="round"/>`;
};

const defs = document.getElementById("sym");
if (defs) defs.innerHTML = Object.entries(SYM).map(([id, [sh, rx, ry]]) => `<g id="t-${id}">${rx ? `<ellipse cx="1.6" cy="2.2" rx="${rx}" ry="${ry}" fill="#3a0e02" opacity=".22"/>` : ""}${sh}</g>`).join("");

/* A medium pizza, original crust, tomato and mozzarella, with up to 2 toppings (ids) */
function pizza(ids, u, anim, board) {
  const R = 188, w = 26, ri = R - w, sz = .92, r = rng(11);
  let s = `<defs><radialGradient id="cr${u}" cx="0" cy="0" r="${R}" gradientUnits="userSpaceOnUse"><stop offset="${(ri / R).toFixed(3)}" stop-color="#e9b56a"/><stop offset="${((ri + w * .4) / R).toFixed(3)}" stop-color="#f3c57a"/><stop offset="1" stop-color="#c27c35"/></radialGradient><radialGradient id="sa${u}" cx="-40" cy="-50" r="${f1(ri * 1.2)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#e04a30"/><stop offset="1" stop-color="#b52c1a"/></radialGradient>`;
  if (board) s += `<radialGradient id="wd${u}" cx="170" cy="160" r="270" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#b9854f"/><stop offset="1" stop-color="#74431d"/></radialGradient>`;
  s += "</defs>";
  if (board) {
    s += `<circle cx="222" cy="226" r="206" fill="#3b0603" opacity=".35"/><circle cx="210" cy="210" r="206" fill="url(#wd${u})"/>`;
    for (const g of [150, 174, 197]) s += `<circle cx="210" cy="210" r="${g}" fill="none" stroke="#4e2a10" stroke-opacity=".2" stroke-width="1.5" stroke-dasharray="${40 + g % 30} ${24 + g % 17}"/>`;
    s += `<g transform="translate(210 210)">${arc(203, 195, 280, "#f3cf9e", .45, 3)}</g>`;
  }
  s += `<g transform="translate(210 210) scale(${sz})"><circle cx="5" cy="7" r="${R}" fill="#2d0f02" opacity=".3"/><circle r="${R}" fill="url(#cr${u})"/>`;
  s += arc(R - 4, 200, 285, "#fff2d6", .55, 3) + `<circle r="${ri}" fill="#e7c07c"/><circle r="${ri - 3}" fill="url(#sa${u})"/>`;
  for (let k = 0; k < 40; k++) { const a = r() * 6.283, d = Math.sqrt(r()) * (ri - 16), x = f1(d * Math.cos(a)), y = f1(d * Math.sin(a)); s += `<ellipse cx="${x}" cy="${y}" rx="${f1(11 + r() * 15)}" ry="${f1(8 + r() * 10)}" transform="rotate(${(r() * 180) | 0} ${x} ${y})" fill="#fff1c8" opacity=".8"/>`; }
  for (let k = 0; k < 16; k++) { const a = r() * 6.283, d = Math.sqrt(r()) * (ri - 14); s += `<circle cx="${f1(d * Math.cos(a))}" cy="${f1(d * Math.sin(a))}" r="${f1(2.5 + r() * 4)}" fill="#dca24a" opacity=".45"/>`; }
  ids.forEach((id, j) => {
    if (!has(SYM, id)) return;
    const q = rng(hsh(id) + j * 97), N = PC[id] || 13, mx = ri - 30;
    for (let k = 0; k < N; k++) {
      const t = (k + .25 + .5 * j) / N, d = mx * Math.sqrt(t) * (.9 + q() * .12), a = k * 2.39996 + j * 1.25 + q() * .35;
      s += `<g transform="translate(${f1(d * Math.cos(a))} ${f1(d * Math.sin(a))}) rotate(${(q() * 360) | 0}) scale(${(1.55 * (.9 + q() * .25)).toFixed(2)})"><g${anim === id ? ` class="drop" style="animation-delay:${k * 40}ms"` : ""}><use href="#t-${id}"/></g></g>`;
    }
  });
  return s + "</g>";
}

async function post(body) {
  const r = await fetch(API, {method: "POST", body: JSON.stringify(body)});
  const j = await r.json();
  return j && typeof j === "object" ? j : {ok: false};
}

/* The list of pizzas: shared by lista.html (with the key) and pedidos.html (everyone) */
const label = o => o.i.length ? o.i.join(" + ") : "Solo tomate y mozzarella";
const two = v => Array.isArray(v) ? v.slice(0, 2).map(x => String(x).trim().slice(0, 40)).filter(Boolean) : [];
const txt = v => String(v ?? "").trim().slice(0, 40);
const clean = p => p && typeof p === "object" ? {
  n: txt(p.n), i: two(p.i), t: Number(p.t) || 0, id: String(p.id ?? "").replace(/[^a-z0-9]/g, "").slice(0, 24),
  h: Array.isArray(p.h) ? p.h.filter(c => c && typeof c === "object").slice(-50).map(c => ({t: Number(c.t) || 0, q: txt(c.q), an: txt(c.an), ai: two(c.ai), dn: txt(c.dn), di: two(c.di)})) : []
} : null;
const norm = s => String(s ?? "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/\s+/g, " ").trim();
const hm = d => d.toLocaleTimeString("es-ES", {hour: "2-digit", minute: "2-digit"});
const when = t => { const d = new Date(t), now = new Date(); return d.toDateString() === now.toDateString() ? `Hoy, ${hm(d)}` : `${d.getDate()}/${d.getMonth() + 1}, ${hm(d)}`; };

/* The list anyone can see, with each pizza's change history */
async function publica() {
  const j = await fetch(API).then(r => r.json());
  if (!j || !j.ok || !Array.isArray(j.pizzas)) throw new Error("lista");
  return j.pizzas.map(clean).filter(Boolean);
}

/* Identical toppings grouped, most ordered first: what gets read to the shop */
function combos(list) {
  const m = new Map();
  for (const o of list) {
    const parts = [...o.i].sort((a, b) => a.localeCompare(b, "es")), k = parts.join(" + ").toLowerCase();
    if (!m.has(k)) m.set(k, {label: parts.length ? parts.join(" + ") : "Solo tomate y mozzarella", names: []});
    m.get(k).names.push(o.n || "Sin nombre");
  }
  return [...m.values()].sort((a, b) => b.names.length - a.names.length || a.label.localeCompare(b.label, "es"));
}

/* One line per change: when, who, and what went from what to what */
const change = c => {
  const p = [];
  if (c.an !== c.dn) p.push(`nombre «${c.an}» → «${c.dn}»`);
  if (label({i: c.ai}) !== label({i: c.di})) p.push(`${label({i: c.ai})} → ${label({i: c.di})}`);
  return p.join("; ") || "sin cambios";
};
const histHTML = o => o.h.length ? `<details class="hist"><summary>${o.h.length === 1 ? "Cambiada 1 vez" : `Cambiada ${o.h.length} veces`}</summary><ol>${o.h.map(c => `<li><span>${esc([c.t ? when(c.t) : "", c.q || "Alguien"].filter(Boolean).join(" · "))}</span>${esc(change(c))}</li>`).join("")}</ol></details>` : "";
const editBtn = o => o.id ? `<button class="cbtn edit" type="button" data-id="${esc(o.id)}">Cambiar</button>` : "";

/* Fills the counter, the shop summary (only where the page has #combos) and the cards; extra(o) adds the card's buttons, and changed pizzas show their history */
function showList(list, extra) {
  const $ = s => document.querySelector(s), n = list.length, people = new Set(list.map(o => norm(o.n))).size;
  $("#nPz").textContent = n;
  $("#nLab").textContent = n === 1 ? "pizza" : "pizzas";
  $("#left").textContent = !n ? "Todavía no ha llegado ninguna" : people === n ? (n === 1 ? "De 1 persona" : "Una por persona") : `De ${people} ${people === 1 ? "persona" : "personas"}`;
  $("#lst").hidden = n > 0;
  $("#lst").textContent = "Todavía no ha llegado ninguna pizza.";
  const cb = $("#combos");
  if (cb) cb.innerHTML = combos(list).map(c => `<div class="combo"><b>${c.names.length}×</b><span>${esc(c.label)}</span><small>${esc(c.names.join(", "))}</small></div>`).join("");
  $("#cards").innerHTML = list.map((o, ix) => `<article class="card"><svg viewBox="20 20 380 380" role="img" aria-label="${esc(`Pizza de ${o.n}: ${label(o)}`)}">${pizza(idsOf(o.i), "c" + ix, null, false)}</svg><div><h3>${esc(o.n || "Sin nombre")}</h3><p class="ci">${esc(label(o))}</p>${o.t ? `<p class="cm">${esc(when(o.t))}</p>` : ""}</div>${extra ? `<div class="acts">${extra(o)}</div>` : ""}${histHTML(o)}</article>`).join("");
}

/* Topping tiles, grouped as on the shop's menu */
const tilesHTML = () => Object.entries(GRP).map(([g, lab]) => `<p class="grp">${lab}</p><div class="tiles">${ING.filter(x => x[2] === g).map(([id, nm]) => `<button type="button" class="ing" data-id="${id}" aria-pressed="false"><svg viewBox="-16 -16 32 32" aria-hidden="true"><use href="#t-${id}"/></svg><span>${nm}</span><b class="num" hidden></b></button>`).join("")}</div>`).join("");

/* Editor: anyone can fix anyone's pizza; the change goes into its history */
const HINT = "Hasta 2. Valen todos menos queso de cabra, salmón y panceta.";
let ed = null, edO = null, edDone = null, edSel = [];
function edDraw(anim) {
  const k = edSel.length;
  ed.querySelector(".ed-pz").innerHTML = pizza(edSel, "e", anim, true);
  for (const b of ed.querySelectorAll(".ing")) { const ix = edSel.indexOf(b.dataset.id), nb = b.querySelector(".num"); b.setAttribute("aria-pressed", ix >= 0); nb.hidden = ix < 0; nb.textContent = ix + 1; }
  ed.querySelector(".ed-g").classList.toggle("full", k >= 2);
  const c = ed.querySelector(".ed-c"); c.textContent = `${k} de 2`; c.classList.toggle("full", k === 2);
}
function editorEl() {
  if (ed) return ed;
  ed = document.createElement("dialog");
  ed.className = "ed";
  ed.setAttribute("aria-labelledby", "edT");
  ed.innerHTML = `<form class="ed-in" novalidate>
<div class="ed-top"><svg class="ed-pz" viewBox="-12 -12 444 444" aria-hidden="true"></svg><div><h2 id="edT" tabindex="-1" autofocus>Cambiar pizza</h2><p class="hint">Para corregir un error. El cambio queda apuntado en el historial de la pizza.</p></div></div>
<div><label class="h" for="edN">Nombre</label><input class="in" id="edN" maxlength="40" autocomplete="off" autocapitalize="words"></div>
<fieldset><legend class="h">Ingredientes <span class="cnt ed-c">0 de 2</span></legend><p class="hint ed-h">${HINT}</p><div class="ed-g">${tilesHTML()}</div></fieldset>
<div><label class="h" for="edQ">¿Quién hace el cambio?</label><input class="in" id="edQ" maxlength="40" autocomplete="given-name" autocapitalize="words" placeholder="Tu nombre"></div>
<p class="err ed-e" hidden></p>
<div class="ed-bar"><button class="btn ghost ed-x" type="button">Cancelar</button><button class="btn ed-s" type="submit">Guardar cambios</button></div>
</form>`;
  document.body.append(ed);
  ed.querySelector(".ed-g").addEventListener("click", e => {
    const b = e.target.closest(".ing"); if (!b) return;
    const id = b.dataset.id, ix = edSel.indexOf(id), h = ed.querySelector(".ed-h");
    if (ix >= 0) edSel.splice(ix, 1);
    else if (edSel.length >= 2) { h.textContent = "Ya hay 2. Quita uno para elegir otro."; h.classList.add("warn"); return; }
    else edSel.push(id);
    h.textContent = HINT; h.classList.remove("warn");
    edDraw(ix >= 0 ? null : id);
  });
  ed.querySelector(".ed-x").addEventListener("click", () => ed.close());
  ed.querySelector("form").addEventListener("submit", async e => {
    e.preventDefault();
    const nm = ed.querySelector("#edN"), qq = ed.querySelector("#edQ"), er = ed.querySelector(".ed-e"), s = ed.querySelector(".ed-s");
    const n = nm.value.trim(), q = qq.value.trim();
    er.hidden = true;
    if (!n) { er.textContent = "La pizza necesita un nombre."; er.hidden = false; nm.focus(); return; }
    if (!q) { er.textContent = "Pon tu nombre: queda en el historial quién hizo el cambio."; er.hidden = false; qq.focus(); return; }
    try { localStorage.setItem("pz-q", q); } catch {}
    s.disabled = true; s.textContent = "Guardando…";
    let r; try { r = await post({accion: "editar", id: edO.id, n, i: edSel.map(id => NAME[id]), q}); } catch { r = {ok: false}; }
    s.disabled = false; s.textContent = "Guardar cambios";
    if (r.ok) { ed.close(); if (edDone) edDone(); return; }
    er.textContent = r.error === "no" ? "Esa pizza ya no está en la lista." : "No se ha podido guardar. Prueba otra vez.";
    er.hidden = false;
    er.scrollIntoView({block: "nearest"});
  });
  return ed;
}
function editar(o, done) {
  editorEl();
  edO = o; edDone = done; edSel = idsOf(o.i).slice(0, 2);
  ed.querySelector("#edT").textContent = `Cambiar la pizza de ${o.n}`;
  ed.querySelector("#edN").value = o.n;
  let q = ""; try { q = localStorage.getItem("pz-q") || localStorage.getItem("pz-n") || ""; } catch {}
  ed.querySelector("#edQ").value = q;
  ed.querySelector(".ed-e").hidden = true;
  const h = ed.querySelector(".ed-h"); h.textContent = HINT; h.classList.remove("warn");
  edDraw(null);
  ed.showModal();
  ed.scrollTop = 0;
}
/* "Cambiar" on any card opens the editor; done() reloads the list */
function enableEdit(getList, done) {
  document.querySelector("#cards").addEventListener("click", e => {
    const b = e.target.closest(".edit"); if (!b) return;
    const o = getList().find(p => p.id === b.dataset.id);
    if (o) editar(o, done);
  });
}

return {API, esc, has, ING, GRP, NAME, idsOf, pizza, post, label, clean, norm, hm, publica, combos, showList, editBtn, tilesHTML, enableEdit};
})();
