/* Genera las guías de campo imprimibles (A4 apaisado) con fotos de iNaturalist.
 *
 * Uso (desde la raíz del repo):  node guias/herramientas/generar_guias.js
 *
 * Datos: nombres, estatus y conservación salen de catalogo/datos.js (el catálogo
 * es la fuente). Fotos: guias/herramientas/fotos.tsv (id, foto_id, ext, licencia,
 * crédito), descargadas en tamaño «large» de iNaturalist en guias/fotos/{id}.jpg.
 * Solo se usan fotos con licencia libre (CC0, CC BY, CC BY-NC…), con autor,
 * licencia y enlace a la original.
 */
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { chromium } = require("playwright");

const RAIZ = path.resolve(__dirname, "../..");
const ACTUALIZADO = process.env.FECHA || new Date().toISOString().slice(0, 10);

function cargarCatalogo() {
  const ctx = { window: {} };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(RAIZ, "catalogo/datos.js"), "utf8"), ctx);
  return ctx.window;
}

function cargarFotos() {
  const fotos = {};
  for (const linea of fs.readFileSync(path.join(__dirname, "fotos.tsv"), "utf8").split("\n")) {
    if (!linea.trim()) continue;
    const [id, fotoId, , licencia, credito] = linea.split("\t");
    fotos[id] = { fotoId, licencia, credito };
  }
  return fotos;
}

const LICENCIAS = { "cc0": "CC0", "cc-by": "CC BY", "cc-by-nc": "CC BY-NC", "cc-by-sa": "CC BY-SA", "cc-by-nc-sa": "CC BY-NC-SA", "cc-by-nd": "CC BY-ND", "cc-by-nc-nd": "CC BY-NC-ND" };

/* «(c) pepeyoda, some rights reserved (CC BY-NC)» → «pepeyoda» */
function autoria(credito) {
  const m = credito.match(/^\(c\)\s*(.+?),\s*(some|all) rights reserved/i);
  return m ? m[1] : "";
}

const fecha = (iso) => iso.split("-").reverse().join("-");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");

/* Estatus que se muestran en la guía (los demás son internos del catálogo). */
const MOSTRAR = ["endemica-tenerife", "endemica-canaria", "endemica-macaro", "subespecie-endemica", "nativa", "introducida", "residente", "invernante", "estival", "protegida"];
const RESALTAR = new Set(["endemica-tenerife", "endemica-canaria", "endemica-macaro", "subespecie-endemica"]);

function tarjeta(e, foto, cat) {
  const cons = cat.CONSERVACION[e.cientifico.toLowerCase()] || {};
  const estatus = MOSTRAR.filter((k) => e.estatus.includes(k));
  if (cons.ceea === "vu") estatus.push("ceea-vu");
  if (cons.uicn) estatus.push("uicn-" + cons.uicn);
  if (cons.protegida && !estatus.includes("protegida")) estatus.push("protegida");
  const chips = estatus
    .map((k) => `<span class="chip${RESALTAR.has(k) ? " endemica" : ""}${/uicn|ceea/.test(k) ? " amenaza" : ""}">${esc(cat.ESTATUS[k].es.replace(" (Catálogo Español de Especies Amenazadas)", " (CEEA)"))}</span>`)
    .join("");
  const url = `https://www.inaturalist.org/photos/${foto.fotoId}`;
  return `<figure class="ficha">
  <div class="foto"><img src="${path.join(RAIZ, "guias/fotos", e.id + ".jpg")}" alt=""></div>
  <figcaption>
    <h2>${esc(e.nombre.es)}</h2>
    <p class="cientifico">${esc(e.cientifico)}</p>
    <p class="chips">${chips}</p>
    <p class="credito"><a href="${url}">Foto: ${autoria(foto.credito) ? esc(autoria(foto.credito)) + " · " : "dominio público · "}${LICENCIAS[foto.licencia] || foto.licencia} · iNaturalist</a></p>
  </figcaption>
</figure>`;
}

function pagina({ titulo, subtitulo, fichas, n, total, pie }) {
  return `<section class="pagina">
  ${n === 1 ? `<header class="cabecera">
    <img class="logo" src="${path.join(RAIZ, "marca/logo-reserva.png")}" alt="San Blas Reserva Ambiental">
    <div><h1>${titulo}</h1><p>${subtitulo}</p></div>
  </header>` : ""}
  <div class="rejilla">${fichas.join("\n")}${pie || ""}</div>
  <footer><span>${titulo} · San Blas Reserva Ambiental · Actualizado el ${fecha(ACTUALIZADO)}</span>
    <span class="gd"><img src="${path.join(RAIZ, "marca/monograma-plano-marron.svg")}" alt=""> ${n} / ${total}</span></footer>
</section>`;
}

const CSS = `
@page { size: A4 landscape; margin: 0; }
* { box-sizing: border-box; margin: 0; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { font-family: "Helvetica Neue", Arial, "Liberation Sans", sans-serif; color: #2b2620; background: #fffdf8; }
.pagina { width: 297mm; height: 210mm; padding: 9mm 10mm 7mm; display: flex; flex-direction: column; page-break-after: always; overflow: hidden; }
.cabecera { display: flex; align-items: center; gap: 6mm; margin-bottom: 4mm; }
.cabecera .logo { height: 17mm; }
.cabecera h1 { font-size: 22pt; letter-spacing: .01em; color: #2e7d5b; }
.cabecera p { font-size: 9.5pt; color: #6f655a; max-width: 200mm; }
.rejilla { flex: 1; display: grid; grid-template-columns: repeat(5, 1fr); grid-auto-rows: 1fr; gap: 4mm; min-height: 0; }
.ficha { display: flex; flex-direction: column; background: #fff; border: .3mm solid #ddd3c3; border-radius: 3mm; overflow: hidden; min-height: 0; }
.foto { flex: 1; min-height: 0; background: #eee6d8; }
.foto img { width: 100%; height: 100%; object-fit: cover; display: block; }
figcaption { padding: 2mm 2.5mm 1.8mm; }
h2 { font-size: 11pt; line-height: 1.15; }
.cientifico { font-style: italic; font-size: 8.5pt; color: #6f655a; margin-top: .4mm; }
.chips { margin-top: 1.2mm; display: flex; flex-wrap: wrap; gap: .8mm; }
.chip { font-size: 6.4pt; padding: .3mm 1.4mm; border-radius: 2mm; background: #efe8dc; color: #4b4239; }
.chip.endemica { background: #2e7d5b; color: #fff; }
.chip.amenaza { background: #b5562b; color: #fff; }
.credito { margin-top: 1.2mm; font-size: 5.8pt; color: #8a7f72; }
.credito a { color: inherit; text-decoration: none; }
.nota { grid-column: span 1; border: .3mm dashed #ddd3c3; border-radius: 3mm; padding: 3mm; font-size: 7.4pt; line-height: 1.4; color: #4b4239; display: flex; flex-direction: column; gap: 2mm; }
.nota h3 { font-size: 9pt; color: #2e7d5b; }
.nota a { color: #b5562b; }
footer { display: flex; justify-content: space-between; align-items: center; margin-top: 3mm; font-size: 7pt; color: #a59a8c; }
footer .gd { display: flex; align-items: center; gap: 1.5mm; }
footer .gd img { height: 3.2mm; opacity: .55; }
`;

async function generar({ salida, titulo, subtitulo, ids, porPagina }) {
  const cat = cargarCatalogo();
  const fotos = cargarFotos();
  const especies = ids.map((id) => cat.ESPECIES.find((e) => e.id === id) || (() => { throw new Error("No está en el catálogo: " + id); })());
  const fichas = especies.map((e) => {
    if (!fotos[e.id]) throw new Error("Falta la foto de iNaturalist de " + e.id);
    return tarjeta(e, fotos[e.id], cat);
  });
  const nota = `<div class="nota">
    <h3>Las fotos</h3>
    <p>Todas las fotos proceden de <b>iNaturalist</b> y tienen licencia libre (CC0, CC BY o CC BY-NC). Debajo de cada una figuran su autoría y su licencia; en el PDF, el pie enlaza a la foto original.</p>
    <p>¿Han visto alguna de estas aves en la Reserva? Súbanla a iNaturalist: el proyecto <b>San Blas Reserva Ambiental</b> la recoge sola.</p>
    <p>Más especies, con fichas por nivel, en el <b>catálogo de especies</b>: <a href="https://sanblasreservaambiental.org/materiales/catalogo/">sanblasreservaambiental.org/materiales/catalogo</a>.</p>
  </div>`;
  const paginas = [];
  for (let i = 0; i < fichas.length; i += porPagina) paginas.push(fichas.slice(i, i + porPagina));
  const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>${titulo}</title><style>${CSS}</style></head><body>
${paginas.map((f, i) => pagina({ titulo, subtitulo, fichas: f, n: i + 1, total: paginas.length, pie: i === paginas.length - 1 ? nota : "" })).join("\n")}
</body></html>`;
  const temporal = path.join(__dirname, ".guia-temporal.html");
  fs.writeFileSync(temporal, html);
  const navegador = await chromium.launch();
  const p = await navegador.newPage();
  await p.goto("file://" + temporal, { waitUntil: "networkidle" });
  await p.pdf({ path: salida, preferCSSPageSize: true, printBackground: true });
  await navegador.close();
  fs.unlinkSync(temporal);
  console.log("Generado:", path.relative(RAIZ, salida));
}

const AVES = ["zarapito-trinador", "tarro-canelo", "garceta-comun", "alpispa", "anade-azulon",
  "alcaudon-real", "garza-real", "bisbita-caminero", "cernicalo", "gaviota-sombria",
  "gallineta-comun", "vencejo-unicolor", "tabobo", "cuervo-canario", "buho-chico",
  "paloma-bravia", "tortola-turca", "perdiz-moruna", "pardela-pichoneta"];

generar({
  salida: path.join(RAIZ, "guias/guia-aves-san-blas.pdf"),
  titulo: "Aves de San Blas",
  subtitulo: "Las aves que se pueden ver y oír en la Reserva y su entorno, del barranco a la costa.",
  ids: AVES,
  porPagina: 10,
}).catch((e) => { console.error(e); process.exit(1); });
