/* Estadísticas de visitas (Google Analytics 4) con aviso de cookies.
 *
 * Nada de Google se carga hasta que la persona pulsa «Aceptar» (criterio de la
 * AEPD). La elección se guarda en el navegador durante 12 meses y vale para
 * todas las páginas de sanblasreservaambiental.org (materiales y dossier).
 * En el pie se añaden «Privacidad» (privacidad.html) y «Cookies» para cambiar
 * de opinión.
 *
 * Sin conexión (catálogo y guía de geología descargados) el script de Google
 * no se puede bajar y no pasa nada: la web sigue funcionando. Los service
 * workers no tocan las peticiones a Google, así que nunca entran en la caché.
 *
 * El dossier (otro repositorio) lleva una copia de este archivo: si se cambia
 * aquí, cambiarlo también allí. */
(() => {
  const ID = "G-BWQFXFFCRZ";
  const CLAVE = "sanblas-consentimiento";
  const VIGENCIA = 365 * 24 * 60 * 60 * 1000;
  const POLITICA = "/materiales/privacidad.html";

  const leer = () => {
    try {
      const v = JSON.parse(localStorage.getItem(CLAVE) || "null");
      if (v && Date.now() - v.fecha < VIGENCIA) return v.valor;
    } catch (e) {}
    return null;
  };
  const guardar = valor => {
    try { localStorage.setItem(CLAVE, JSON.stringify({ valor, fecha: Date.now() })); } catch (e) {}
  };

  let cargado = false;
  const cargarAnalitica = () => {
    if (cargado) return;
    cargado = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    gtag("consent", "default", {
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
      analytics_storage: "granted",
    });
    gtag("js", new Date());
    gtag("config", ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
    const s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + ID;
    document.head.appendChild(s);
  };

  // Si se retira el consentimiento, se borran las cookies _ga de Google.
  const borrarCookies = () => {
    const dominios = ["", location.hostname, "." + location.hostname.replace(/^www\./, "")];
    document.cookie.split(";").forEach(c => {
      const nombre = c.split("=")[0].trim();
      if (!/^_ga/.test(nombre)) return;
      dominios.forEach(d => {
        document.cookie = nombre + "=; Max-Age=0; path=/" + (d ? "; domain=" + d : "");
      });
    });
  };

  const CSS = `
.sb-cookies{position:fixed;inset:auto 0 0 0;z-index:9999;padding:0 16px 16px;pointer-events:none}
.sb-cookies[hidden]{display:none}
.sb-cookies__caja{pointer-events:auto;max-width:32rem;margin-left:auto;background:#fffdf8;color:#2b2420;
  border:1px solid #d9cfc2;border-radius:10px;box-shadow:0 6px 24px rgb(0 0 0/.18);padding:1rem 1.15rem;
  font:inherit;font-size:.95rem;line-height:1.5}
.sb-cookies__caja p{margin:0 0 .5rem}
.sb-cookies__titulo{font-weight:700;font-size:1.05rem}
.sb-cookies__botones{display:flex;flex-wrap:wrap;gap:.6rem;margin-top:.8rem}
.sb-cookies__botones button{flex:1 1 8rem;font:inherit;font-weight:600;padding:.55rem 1rem;border-radius:8px;
  border:1px solid currentColor;background:transparent;color:inherit;cursor:pointer}
.sb-cookies__botones button:hover{background:rgb(0 0 0/.06)}
.sb-cookies button:focus-visible,.sb-cookies-pie button:focus-visible{outline:2px solid #b5562b;outline-offset:2px}
.sb-cookies-pie{margin:.75rem 0 0;text-align:center;font-size:.85rem}
.sb-cookies-pie a,.sb-cookies-pie button{font:inherit;background:none;border:0;padding:0;color:inherit;opacity:.8;text-decoration:underline;cursor:pointer}
.sb-cookies__caja a{color:inherit}
@media (prefers-color-scheme:dark){
  .sb-cookies__caja{background:#24201c;color:#f1ebe3;border-color:#4a423a}
  .sb-cookies__botones button:hover{background:rgb(255 255 255/.08)}
  .sb-cookies button:focus-visible,.sb-cookies-pie button:focus-visible{outline-color:#e39a6f}
}
@media print{.sb-cookies,.sb-cookies-pie{display:none}}`;

  const iniciar = () => {
    const estilo = document.createElement("style");
    estilo.textContent = CSS;
    document.head.appendChild(estilo);

    const aviso = document.createElement("div");
    aviso.className = "sb-cookies";
    aviso.hidden = true;
    aviso.setAttribute("role", "dialog");
    aviso.setAttribute("aria-live", "polite");
    aviso.setAttribute("aria-labelledby", "sb-cookies-titulo");
    aviso.innerHTML = `<div class="sb-cookies__caja">
  <p class="sb-cookies__titulo" id="sb-cookies-titulo">¿Nos dejan contar las visitas?</p>
  <p>Con Google Analytics sabemos cuántas personas usan estos materiales y cuáles les resultan más útiles. Solo se activa si lo aceptan, sin publicidad ni perfiles. Pueden cambiar de opinión en «Cookies», al final de la página. <a href="${POLITICA}">Más información</a>.</p>
  <div class="sb-cookies__botones">
    <button type="button" data-valor="rechazado">Rechazar</button>
    <button type="button" data-valor="aceptado">Aceptar</button>
  </div>
</div>`;
    document.body.appendChild(aviso);

    const elegir = valor => {
      const antes = leer();
      guardar(valor);
      aviso.hidden = true;
      if (valor === "aceptado") cargarAnalitica();
      else {
        borrarCookies();
        // Si ya estaba funcionando, se recarga para que deje de enviar datos.
        if (antes === "aceptado" && cargado) location.reload();
      }
    };
    aviso.addEventListener("click", e => {
      const b = e.target.closest("[data-valor]");
      if (b) elegir(b.dataset.valor);
    });

    // En el pie (o al final de la página si no hay pie): enlace a la política
    // y botón «Cookies». Cualquier elemento con data-abrir-cookies abre el aviso.
    const pie = document.querySelector("footer.pie") || document.querySelector("main") || document.body;
    const enlace = document.createElement("p");
    enlace.className = "sb-cookies-pie";
    enlace.innerHTML = '<a href="' + POLITICA + '">Privacidad</a> · <button type="button" data-abrir-cookies>Cookies</button>';
    pie.appendChild(enlace);
    document.addEventListener("click", e => {
      if (!e.target.closest("[data-abrir-cookies]")) return;
      aviso.hidden = false;
      aviso.querySelector('[data-valor="aceptado"]').focus();
    });

    const actual = leer();
    if (actual === "aceptado") cargarAnalitica();
    else if (actual === null) aviso.hidden = false;
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar);
  else iniciar();
})();
