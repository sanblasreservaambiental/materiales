/* Genera las guías de campo imprimibles (A4 apaisado) con fotos de iNaturalist,
 * en español, inglés, alemán, neerlandés y francés.
 *
 * Uso (desde la raíz del repo):  FECHA=2026-11-29 node guias/herramientas/generar_guias.js
 *
 * Datos: nombres (es, en, de), estatus y conservación salen de catalogo/datos.js
 * (el catálogo es la fuente). Nombres en neerlandés y francés: guias/herramientas/nombres.tsv
 * (iNaturalist). Fotos: guias/herramientas/fotos.tsv (id, foto_id, ext, licencia,
 * crédito y, opcional, encuadre como object-position de CSS para que el animal no salga cortado), descargadas en tamaño «large» de iNaturalist en guias/fotos/{id}.jpg.
 * Solo se usan fotos con licencia libre (CC0, CC BY, CC BY-NC…), con autor,
 * licencia y enlace a la original.
 */
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { chromium } = require("playwright");

const RAIZ = path.resolve(__dirname, "../..");
const ACTUALIZADO = process.env.FECHA || new Date().toISOString().slice(0, 10);
const URL_CATALOGO = "https://sanblasreservaambiental.org/materiales/catalogo/";
const IDIOMAS = ["es", "en", "de", "nl", "fr"];

function cargarCatalogo() {
  const ctx = { window: {} };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(RAIZ, "catalogo/datos.js"), "utf8"), ctx);
  vm.runInContext(fs.readFileSync(path.join(RAIZ, "catalogo/datos-inat.js"), "utf8"), ctx);
  return ctx.window;
}

/* Especies que en el catálogo solo vienen de iNaturalist (datos-inat.js): id de la guía → nombre científico. */
const DESDE_INAT = {
  "lagarto-tizon": "Gallotia galloti",
  "perenquen": "Tarentola delalandii",
  "conejo": "Oryctolagus cuniculus",
  "azulillo-austral": "Ischnura senegalensis",
  "vigilante-escarlata": "Crocothemis erythraea",
  "alguacil-comun": "Sympetrum fonscolombii",
  "emperador-errante": "Anax ephippiger",
  "emperador-pardo": "Anax parthenope",
  "centinela-esbelta": "Orthetrum chrysostigma",
  "blanquiverdosa": "Pontia daplidice",
  "sphingonotus": "Sphingonotus rubescens",
  "pimelia": "Pimelia canariensis",
  "colletes": "Colletes moricei",
  "leptochilus": "Leptochilus cruentatus",
  "avispa-lobo": "Philanthus triangulum",
  "hormiga-carpintera": "Camponotus feae",
  "ischiodon": "Ischiodon aegyptius",
};

/* Qué clase de insecto es, para que el alumnado lo reconozca aunque no tenga nombre común. */
const TIPOS = {
  caballito:   { es: "Caballito del diablo", en: "Damselfly",   de: "Kleinlibelle",  nl: "Waterjuffer", fr: "Demoiselle" },
  libelula:    { es: "Libélula",             en: "Dragonfly",   de: "Großlibelle",   nl: "Libel",       fr: "Libellule" },
  mariposa:    { es: "Mariposa",             en: "Butterfly",   de: "Schmetterling", nl: "Vlinder",     fr: "Papillon" },
  saltamontes: { es: "Saltamontes",          en: "Grasshopper", de: "Heuschrecke",   nl: "Sprinkhaan",  fr: "Criquet" },
  escarabajo:  { es: "Escarabajo",           en: "Beetle",      de: "Käfer",         nl: "Kever",       fr: "Coléoptère" },
  abeja:       { es: "Abeja",                en: "Bee",         de: "Biene",         nl: "Bij",         fr: "Abeille" },
  avispa:      { es: "Avispa",               en: "Wasp",        de: "Wespe",         nl: "Wesp",        fr: "Guêpe" },
  hormiga:     { es: "Hormiga",              en: "Ant",         de: "Ameise",        nl: "Mier",        fr: "Fourmi" },
  sirfido:     { es: "Mosca de las flores",  en: "Hoverfly",    de: "Schwebfliege",  nl: "Zweefvlieg",  fr: "Syrphe" },
};

/* Especies recién añadidas al catálogo que aún no están en esta copia de datos-inat.js.
   Se pueden borrar de aquí cuando la copia del catálogo esté al día. */
const PROVISIONALES = {
  "conejo": { cientifico: "Oryctolagus cuniculus", nombre: { es: "Conejo europeo", en: "European Rabbit", de: "Wildkaninchen" }, estatus: ["introducida", "invasora"] },
};

function buscarEspecie(cat, id) {
  const propia = cat.ESPECIES.find((e) => e.id === id);
  if (propia) return propia;
  const e = DESDE_INAT[id] && (cat.INAT.especies.find((x) => x.cientifico === DESDE_INAT[id]) || PROVISIONALES[id]);
  if (!e) throw new Error("No está en el catálogo: " + id);
  return { id, cientifico: e.cientifico, nombre: e.nombre, estatus: e.estatus };
}

function leerTsv(archivo) {
  return fs.readFileSync(path.join(__dirname, archivo), "utf8").split("\n")
    .filter((l) => l.trim() && !l.startsWith("#")).map((l) => l.split("\t"));
}

function cargarFotos() {
  const fotos = {};
  for (const [id, fotoId, , licencia, credito, encuadre] of leerTsv("fotos.tsv")) fotos[id] = { fotoId, licencia, credito, encuadre };
  return fotos;
}

function cargarNombres() {
  const nombres = {};
  /* Columnas: id, nl, fr y, opcionales, en, de y es cuando el catálogo no los trae o hay que corregirlos. */
  for (const [id, nl, fr, en, de, es] of leerTsv("nombres.tsv")) nombres[id] = { nl, fr, en, de, es };
  return nombres;
}

const LICENCIAS = { "cc0": "CC0", "cc-by": "CC BY", "cc-by-nc": "CC BY-NC", "cc-by-sa": "CC BY-SA", "cc-by-nc-sa": "CC BY-NC-SA", "cc-by-nd": "CC BY-ND", "cc-by-nc-nd": "CC BY-NC-ND" };

/* Etiquetas de estatus en neerlandés y francés (es, en y de vienen del catálogo). */
const ESTATUS_EXTRA = {
  "endemica-tenerife":   { nl: "Endemisch voor Tenerife",     fr: "Endémique de Tenerife" },
  "endemica-canaria":    { nl: "Endemisch voor de Canarische Eilanden", fr: "Endémique des Canaries" },
  "endemica-macaro":     { nl: "Endemisch voor Macaronesië",  fr: "Endémique de Macaronésie" },
  "subespecie-endemica": { nl: "Endemische ondersoort",       fr: "Sous-espèce endémique" },
  "nativa":              { nl: "Inheems",                     fr: "Indigène" },
  "introducida":         { nl: "Geïntroduceerd",              fr: "Introduite" },
  "residente":           { nl: "Standvogel",                  fr: "Sédentaire" },
  "invernante":          { nl: "Wintergast en doortrekker",   fr: "Hivernant et migrateur" },
  "estival":             { nl: "Zomergast",                   fr: "Estivant" },
  "invasora":            { nl: "Invasief",                    fr: "Envahissante" },
  "protegida":           { nl: "Beschermd",                   fr: "Protégée" },
  "ceea-vu":             { nl: "Kwetsbaar (Spaanse rode lijst)", fr: "Vulnérable (liste rouge espagnole)" },
  "uicn-cr":             { nl: "Ernstig bedreigd (IUCN)",     fr: "En danger critique (UICN)" },
  "uicn-en":             { nl: "Bedreigd (IUCN)",             fr: "En danger (UICN)" },
  "uicn-vu":             { nl: "Kwetsbaar (IUCN)",            fr: "Vulnérable (UICN)" },
};

/* Textos comunes a todas las guías. */
const TEXTOS = {
  es: { foto: "Foto", dominio: "dominio público", actualizado: "Actualizado el", fotosT: "Las fotos",
        fotos: "Todas las fotos proceden de <b>iNaturalist</b> y tienen licencia libre (CC0, CC BY o CC BY-NC). Debajo de cada una figuran su autoría y su licencia; en el PDF, el pie enlaza a la foto original.",
        inat: "¿Han visto alguna de estas especies en la Reserva? Súbanla a iNaturalist: el proyecto <b>San Blas Reserva Ambiental</b> la recoge sola.",
        catalogoT: "Catálogo de especies", catalogo: "Escaneen el código para ver más especies de la Reserva, con fichas para cada nivel." },
  en: { foto: "Photo", dominio: "public domain", actualizado: "Updated", fotosT: "The photos",
        fotos: "All photos come from <b>iNaturalist</b> and have an open licence (CC0, CC BY or CC BY-NC). The author and licence are shown under each one; in the PDF, the caption links to the original photo.",
        inat: "Have you seen any of these species in the Reserve? Upload it to iNaturalist: the <b>San Blas Reserva Ambiental</b> project picks it up automatically.",
        catalogoT: "Species catalogue", catalogo: "Scan the code to see more species from the Reserve, with sheets for each school level." },
  de: { foto: "Foto", dominio: "gemeinfrei", actualizado: "Aktualisiert am", fotosT: "Die Fotos",
        fotos: "Alle Fotos stammen von <b>iNaturalist</b> und stehen unter freier Lizenz (CC0, CC BY oder CC BY-NC). Urheber und Lizenz stehen unter jedem Foto; im PDF verlinkt die Bildunterschrift auf das Original.",
        inat: "Haben Sie eine dieser Arten im Reservat gesehen? Laden Sie sie bei iNaturalist hoch: Das Projekt <b>San Blas Reserva Ambiental</b> übernimmt die Beobachtung automatisch.",
        catalogoT: "Artenkatalog", catalogo: "Scannen Sie den Code für weitere Arten des Reservats, mit Steckbriefen für jede Altersstufe." },
  nl: { foto: "Foto", dominio: "publiek domein", actualizado: "Bijgewerkt op", fotosT: "De foto's",
        fotos: "Alle foto's komen van <b>iNaturalist</b> en hebben een open licentie (CC0, CC BY of CC BY-NC). Onder elke foto staan de maker en de licentie; in de pdf linkt het onderschrift naar de originele foto.",
        inat: "Heb je een van deze soorten in het reservaat gezien? Zet hem op iNaturalist: het project <b>San Blas Reserva Ambiental</b> neemt de waarneming automatisch op.",
        catalogoT: "Soortencatalogus", catalogo: "Scan de code voor meer soorten uit het reservaat, met fiches per onderwijsniveau." },
  fr: { foto: "Photo", dominio: "domaine public", actualizado: "Mis à jour le", fotosT: "Les photos",
        fotos: "Toutes les photos proviennent d'<b>iNaturalist</b> et sont sous licence libre (CC0, CC BY ou CC BY-NC). L'auteur et la licence figurent sous chaque photo ; dans le PDF, la légende renvoie à la photo originale.",
        inat: "Vous avez vu l'une de ces espèces dans la Réserve ? Publiez-la sur iNaturalist : le projet <b>San Blas Reserva Ambiental</b> l'ajoute automatiquement.",
        catalogoT: "Catalogue des espèces", catalogo: "Scannez le code pour découvrir d'autres espèces de la Réserve, avec des fiches par niveau scolaire." },
};

/* «(c) pepeyoda, some rights reserved (CC BY-NC)» → «pepeyoda» */
function autoria(credito) {
  const m = credito.match(/^\(c\)\s*(.+?),\s*(some|all) rights reserved/i);
  return m ? m[1] : "";
}

const fecha = (iso) => iso.split("-").reverse().join("-");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");

/* Estatus que se muestran en la guía (los demás son internos del catálogo). */
const MOSTRAR = ["endemica-tenerife", "endemica-canaria", "endemica-macaro", "subespecie-endemica", "nativa", "introducida", "residente", "invernante", "estival", "invasora", "protegida"];
const RESALTAR = new Set(["endemica-tenerife", "endemica-canaria", "endemica-macaro", "subespecie-endemica"]);

function etiqueta(cat, k, idioma) {
  if (idioma === "nl" || idioma === "fr") return ESTATUS_EXTRA[k][idioma];
  return cat.ESTATUS[k][idioma].replace(" (Catálogo Español de Especies Amenazadas)", " (CEEA)");
}

/* encuadre: vacío = recorte centrado; «entera» = foto completa sobre un fondo
   difuminado de la misma foto (para animales alargados); otro valor = object-position. */
function fotoHtml(id, encuadre) {
  const src = path.join(RAIZ, "guias/fotos", id + ".jpg");
  if (encuadre === "entera") return `<div class="foto entera"><img class="fondo" src="${src}" alt=""><img src="${src}" alt=""></div>`;
  return `<div class="foto"><img src="${src}" alt=""${encuadre ? ` style="object-position: ${encuadre}"` : ""}></div>`;
}

function tarjeta(e, foto, nombre, cat, idioma, T, tipo) {
  const cons = cat.CONSERVACION[e.cientifico.toLowerCase()] || {};
  const estatus = MOSTRAR.filter((k) => e.estatus.includes(k));
  if (cons.ceea === "vu") estatus.push("ceea-vu");
  if (cons.uicn) estatus.push("uicn-" + cons.uicn);
  if (cons.protegida && !estatus.includes("protegida")) estatus.push("protegida");
  const chips = estatus
    .map((k) => `<span class="chip${RESALTAR.has(k) ? " endemica" : ""}${/uicn|ceea/.test(k) ? " amenaza" : ""}${k === "protegida" ? " protegida" : ""}">${esc(etiqueta(cat, k, idioma))}</span>`)
    .join("");
  const url = `https://www.inaturalist.org/photos/${foto.fotoId}`;
  const autor = autoria(foto.credito);
  return `<figure class="ficha">
  ${fotoHtml(e.id, foto.encuadre)}
  <figcaption>
    ${tipo ? `<p class="tipo">${esc(tipo)}</p>` : ""}
    ${nombre ? `<h2>${esc(nombre)}</h2>
    <p class="cientifico">${esc(e.cientifico)}</p>` : `<h2 class="solo-cientifico">${esc(e.cientifico)}</h2>`}
    <p class="chips">${chips}</p>
    <p class="credito"><a href="${url}">${T.foto}: ${autor ? esc(autor) : T.dominio} · ${LICENCIAS[foto.licencia] || foto.licencia} · iNaturalist</a></p>
  </figcaption>
</figure>`;
}

function pagina({ T, titulo, subtitulo, fichas, n, total, pie }) {
  return `<section class="pagina">
  <header class="cabecera${n > 1 ? " corta" : ""}">
    <img class="logo" src="${path.join(RAIZ, "marca/logo-reserva-transparente.png")}" alt="San Blas Reserva Ambiental">
    <div><h1>${titulo}</h1>${n === 1 ? `<p>${subtitulo}</p>` : ""}</div>
  </header>
  <div class="rejilla">${fichas.join("\n")}${pie || ""}</div>
  <footer><span>${titulo} · San Blas Reserva Ambiental · ${T.actualizado} ${fecha(ACTUALIZADO)}</span>
    <span class="gd"><img src="${path.join(RAIZ, "marca/monograma-gd-marron.svg")}" alt=""> ${n} / ${total}</span></footer>
</section>`;
}

/* La foto tiene siempre la misma altura (ALTO_FOTO) en todas las fichas y páginas. */
const ALTO_FOTO = "45mm"; /* casi 4:3 apaisado: así no se cortan colas ni cabezas */
const CSS = `
@page { size: A4 landscape; margin: 0; }
* { box-sizing: border-box; margin: 0; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { font-family: "Helvetica Neue", Arial, "Liberation Sans", sans-serif; color: #2b2620; background: #fffdf8; }
.pagina { width: 297mm; height: 210mm; padding: 8mm 10mm 7mm; display: flex; flex-direction: column; page-break-after: always; overflow: hidden; }
.cabecera { display: flex; align-items: center; gap: 6mm; height: 17mm; margin-bottom: 4mm; }
.cabecera .logo { height: 17mm; } /* versión sin fondo blanco del logo */
.cabecera h1 { font-size: 22pt; letter-spacing: .01em; color: #2e7d5b; }
.cabecera.corta h1 { font-size: 15pt; }
.cabecera p { font-size: 9.5pt; color: #6f655a; max-width: 200mm; }
.rejilla { flex: 1; display: grid; grid-template-columns: repeat(var(--columnas), 1fr); grid-template-rows: repeat(2, minmax(0, 1fr)); gap: 4mm; min-height: 0; }
.ficha { display: flex; flex-direction: column; background: #fff; border: .3mm solid #ddd3c3; border-radius: 3mm; overflow: hidden; min-height: 0; }
.foto { height: ${ALTO_FOTO}; flex: none; background: #eee6d8; }
.foto img { width: 100%; height: 100%; object-fit: cover; display: block; }
.foto.entera { position: relative; overflow: hidden; }
.foto.entera img { position: absolute; inset: 0; object-fit: contain; }
.foto.entera img.fondo { object-fit: cover; filter: blur(3mm) saturate(.8) brightness(1.05); transform: scale(1.15); }
figcaption { flex: 1; display: flex; flex-direction: column; padding: 2mm 2.5mm 1.8mm; }
h2 { font-size: 11.5pt; line-height: 1.15; }
.tipo { font-size: 6.5pt; text-transform: uppercase; letter-spacing: .06em; color: #2e7d5b; font-weight: 700; margin-bottom: .6mm; }
h2.solo-cientifico { font-style: italic; }
.cientifico { font-style: italic; font-size: 8.5pt; color: #6f655a; margin-top: .4mm; }
.chips { margin-top: 1.2mm; display: flex; flex-wrap: wrap; gap: .8mm; }
.chip { font-size: 6.4pt; padding: .3mm 1.4mm; border-radius: 2mm; background: #efe8dc; color: #4b4239; }
.chip.endemica { background: #2e7d5b; color: #fff; }
.chip.amenaza { background: #b5562b; color: #fff; }
.chip.protegida { box-shadow: inset 0 0 0 .4mm #b5562b; color: #8b421e; font-weight: 600; }
.credito { margin-top: auto; padding-top: 1mm; font-size: 5.8pt; color: #8a7f72; }
.credito a { color: inherit; text-decoration: none; }
.nota { background: #fff; border: .3mm solid #ddd3c3; border-radius: 3mm; padding: 2.5mm; font-size: 6.8pt; overflow: hidden; min-height: 0; line-height: 1.4; color: #4b4239; display: flex; flex-direction: column; gap: 2mm; }
.nota h3 { font-size: 10pt; color: #2e7d5b; margin-bottom: 2mm; }
.nota .qr { display: block; text-decoration: none; text-align: center; }
.nota .qr img { width: 26mm; height: 26mm; display: block; margin: 0 auto; }
.nota p { text-align: center; }
.nota .pequena { margin-top: auto; font-size: 5.4pt; line-height: 1.35; text-align: left; color: #6f655a; }
.nota a { color: #b5562b; }
footer { display: flex; justify-content: space-between; align-items: center; margin-top: 3mm; font-size: 7pt; color: #a59a8c; }
footer .gd { display: flex; align-items: center; gap: 1.5mm; }
footer .gd img { height: 3.2mm; opacity: .7; }
`;

async function generar({ base, titulos, ids, porPagina, tipos }) {
  const cat = cargarCatalogo();
  const fotos = cargarFotos();
  const nombresExtra = cargarNombres();
  const especies = ids.map((id) => buscarEspecie(cat, id));
  const navegador = await chromium.launch();
  for (const idioma of IDIOMAS) {
    const T = TEXTOS[idioma];
    const [titulo, subtitulo] = titulos[idioma];
    const fichas = especies.map((e) => {
      if (!fotos[e.id]) throw new Error("Falta la foto de iNaturalist de " + e.id);
      /* Si no hay nombre común en ese idioma, la ficha usa el científico como título. */
      const nombre = nombresExtra[e.id]?.[idioma] || (idioma !== "nl" && idioma !== "fr" ? e.nombre?.[idioma] : "") || "";
      if (!nombre && !tipos) throw new Error(`Falta el nombre en «${idioma}» de ${e.id}`);
      return tarjeta(e, fotos[e.id], nombre, cat, idioma, T, tipos && TIPOS[tipos[e.id]][idioma]);
    });
    const nota = `<div class="nota">
      <a class="qr" href="${URL_CATALOGO}"><h3>${T.catalogoT}</h3><img src="${path.join(__dirname, "qr-catalogo.svg")}" alt=""></a>
      <p>${T.catalogo}<br><a href="${URL_CATALOGO}">sanblasreservaambiental.org/<wbr>materiales/catalogo</a></p>
      <p class="pequena">${T.fotos} ${T.inat}</p>
    </div>`;
    /* La casilla del QR cuenta como una ficha más y va siempre en la última casilla. */
    const casillas = [...fichas, nota];
    const paginas = [];
    for (let i = 0; i < casillas.length; i += porPagina) paginas.push(casillas.slice(i, i + porPagina));
    const html = `<!doctype html><html lang="${idioma}"><head><meta charset="utf-8"><title>${titulo}</title><style>${CSS} :root { --columnas: ${porPagina / 2}; }</style></head><body>
${paginas.map((f, i) => pagina({ T, titulo, subtitulo, fichas: f, n: i + 1, total: paginas.length, pie: "" })).join("\n")}
</body></html>`;
    const temporal = path.join(__dirname, ".guia-temporal.html");
    fs.writeFileSync(temporal, html);
    const p = await navegador.newPage();
    await p.goto("file://" + temporal, { waitUntil: "networkidle" });
    const salida = path.join(RAIZ, "guias", `${base}-${idioma}.pdf`);
    await p.pdf({ path: salida, preferCSSPageSize: true, printBackground: true });
    await p.close();
    fs.unlinkSync(temporal);
    console.log("Generado:", path.relative(RAIZ, salida));
  }
  await navegador.close();
}

/* Guía de vertebrados: reptiles y mamíferos, y después las aves. Sin especies marinas: la reserva no llega al mar.
   Solo lo que se puede ver de día en la visita: sin zarapito ni ánade azulón (casi nunca se ven)
   ni búho chico (nocturno); siguen en el catálogo. */
const VERTEBRADOS = ["lagarto-tizon", "perenquen", "conejo",
  "tarro-canelo", "garceta-comun", "alpispa",
  "alcaudon-real", "garza-real", "bisbita-caminero", "cernicalo", "gaviota-sombria",
  "gallineta-comun", "vencejo-unicolor", "tabobo", "cuervo-canario",
  "paloma-bravia", "tortola-turca", "perdiz-moruna", "pardela-pichoneta"];

const INSECTOS = {
  "azulillo-austral": "caballito", "vigilante-escarlata": "libelula", "alguacil-comun": "libelula",
  "emperador-errante": "libelula", "emperador-pardo": "libelula", "centinela-esbelta": "libelula",
  "blanquiverdosa": "mariposa", "sphingonotus": "saltamontes", "pimelia": "escarabajo",
  "colletes": "abeja", "leptochilus": "avispa", "avispa-lobo": "avispa",
  "hormiga-carpintera": "hormiga", "ischiodon": "sirfido",
};

const GUIAS = [{
  base: "guia-vertebrados-san-blas",
  ids: VERTEBRADOS,
  porPagina: 10, /* 5 columnas × 2 filas: 19 especies y el QR en una hoja A4 por las dos caras */
  titulos: {
    es: ["Vertebrados de San Blas", "Reptiles, mamíferos y aves que se pueden ver de día en la Reserva y su entorno."],
    en: ["Vertebrates of San Blas", "Reptiles, mammals and birds you can see by day in the Reserve and its surroundings."],
    de: ["Wirbeltiere von San Blas", "Reptilien, Säugetiere und Vögel, die man tagsüber im Reservat und seiner Umgebung sehen kann."],
    nl: ["Gewervelden van San Blas", "Reptielen, zoogdieren en vogels die je overdag in het reservaat en de omgeving kunt zien."],
    fr: ["Vertébrés de San Blas", "Reptiles, mammifères et oiseaux à observer de jour dans la Réserve et ses environs."],
  },
}, {
  base: "guia-insectos-san-blas",
  ids: Object.keys(INSECTOS),
  tipos: INSECTOS,
  porPagina: 10,
  titulos: {
    es: ["Insectos de San Blas", "Libélulas, mariposas, abejas, avispas y otros insectos observados en la Reserva y su entorno."],
    en: ["Insects of San Blas", "Dragonflies, butterflies, bees, wasps and other insects recorded in the Reserve and its surroundings."],
    de: ["Insekten von San Blas", "Libellen, Schmetterlinge, Bienen, Wespen und andere Insekten, die im Reservat und seiner Umgebung beobachtet wurden."],
    nl: ["Insecten van San Blas", "Libellen, vlinders, bijen, wespen en andere insecten die in het reservaat en de omgeving zijn waargenomen."],
    fr: ["Insectes de San Blas", "Libellules, papillons, abeilles, guêpes et autres insectes observés dans la Réserve et ses environs."],
  },
}];

(async () => { for (const g of GUIAS) await generar(g); })()
  .catch((e) => { console.error(e); process.exit(1); });
