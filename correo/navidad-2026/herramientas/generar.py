# Genera el correo de Navidad 2026: HTML, texto plano y .eml
import sys, os
from urllib.parse import quote
from email.message import EmailMessage
from email.policy import SMTP

M = "https://sanblasreservaambiental.org/materiales/"
D = "https://sanblasreservaambiental.org/dossier/"
ONLINE = M + "correo/navidad-2026/"
IMG = M + "correo/navidad-2026/img/"
CAMP = "navidad2026"
MAIL = "tenerife.ambiental-res@barcelo.com"

def u(url, contenido):
    """Añade UTM a los enlaces propios (respeta el ancla)."""
    if "sanblasreservaambiental.org" not in url:
        return url
    base, _, ancla = url.partition("#")
    sep = "&" if "?" in base else "?"
    r = f"{base}{sep}utm_source=email&utm_medium=email&utm_campaign={CAMP}&utm_content={contenido}"
    return r + ("#" + ancla if ancla else "")

def h(url):  # para atributos HTML
    return url.replace("&", "&amp;")

def mailto(asunto, cuerpo=""):
    s = f"mailto:{MAIL}?subject={quote(asunto)}"
    if cuerpo:
        s += f"&body={quote(cuerpo)}"
    return s

PRE = ("Tres guías de campo en cinco idiomas, un catálogo de 82 especies y una guía de geología "
       "que funciona sin conexión. Gracias por este año.")
ASUNTO = "Feliz Navidad desde San Blas: lo nuevo que creamos para sus clases"

L = {
 "online": u(ONLINE, "ver-online"),
 "materiales": u(M, "boton-principal"),
 "materiales_cab": u(M, "cabecera"),
 "plantas": u(M + "guias/guia-plantas-san-blas-es.pdf", "guia-plantas"),
 "vertebrados": u(M + "guias/guia-vertebrados-san-blas-es.pdf", "guia-vertebrados"),
 "insectos": u(M + "guias/guia-insectos-san-blas-es.pdf", "guia-insectos"),
 "guias": u(M + "#guias", "guias-idiomas"),
 "catalogo": u(M + "catalogo/", "catalogo"),
 "geologia": u(M + "geologia/", "geologia"),
 "e2": u(M + "dossieres/dossier-E2-tiempo-de-tenerife.pdf", "dossier-e2"),
 "e2w": u(M + "dossieres/dossier-E2-tiempo-de-tenerife.docx", "dossier-e2-word"),
 "b3": u(M + "dossieres/dossier-B3-senorio-de-canarias.pdf", "dossier-b3"),
 "b3w": u(M + "dossieres/dossier-B3-senorio-de-canarias.docx", "dossier-b3-word"),
 "previsita": u(M + "cuadernos/01-cuaderno-previsita.pdf", "cuaderno-pre"),
 "postvisita": u(M + "cuadernos/02-cuaderno-postvisita.pdf", "cuaderno-post"),
 "fuentes": u(M + "#fuentes", "fuentes"),
 "historico": u(M + "historico.html", "historico"),
 "privacidad": u(M + "privacidad.html", "privacidad"),
 "inat": "https://www.inaturalist.org/projects/san-blas-reserva-ambiental",
 "foto_cardon": "https://www.inaturalist.org/photos/497011154",
 "actividad": mailto("Repositorio de actividades · [materia] · [curso]"),
 "sugerencia": mailto("Tengo una sugerencia", "Página o material: \n\nMi sugerencia: "),
 "error": mailto("He visto un error", "Página o material: \n\nQué he visto: "),
 "abonarme": mailto("Abonarme a novedades educativas",
     "Quiero recibir las novedades educativas de San Blas Reserva Ambiental.\n\nNombre (opcional): \nCentro (opcional): "),
 "baja": mailto("BAJA", "BAJA"),
 "correo": f"mailto:{MAIL}",
 "tel": "tel:+34922097040",
 "wa": "https://wa.me/34922097040",
 "gd": "https://gofiodesign.eu/",
}
I = {
 "cabecera": IMG + "cabecera.png",
 "logo": IMG + "logo-blanco.png",
 "guias": IMG + "guias-campo.jpg",
 "cardon": M + "guias/fotos/cardon.jpg",
 "geologia": M + "portada/guia-geologia.jpg",
 "mono": IMG + "monograma-gd.png",
}

# Paleta (dossier/estilo.css + oro de materiales)
BASALTO="#1a1614"; IGN="#eee3c9"; ALM="#a8492a"; TAB="#5d7a3a"; TABC="#e1efd4"
CIELO="#2f6d9b"; CIELOC="#dceff2"; SUAVE="#574c43"; LINEA="#d8ccb4"; ORO="#e2b850"; MILLO="#fcf8d2"
SANS="Arial,Helvetica,sans-serif"; SERIF="Georgia,'Times New Roman',serif"

def boton(texto, href, fondo, color, contenido_ancho=False):
    return f'''<table role="presentation" cellpadding="0" cellspacing="0" border="0"{' width="100%"' if contenido_ancho else ''}><tr>
<td align="center" bgcolor="{fondo}" style="border-radius:999px;background:{fondo};mso-padding-alt:14px 28px;"><a href="{h(href)}" style="display:inline-block;padding:14px 28px;font-family:{SANS};font-size:16px;line-height:20px;font-weight:bold;color:{color};text-decoration:none;border-radius:999px;">{texto}</a></td>
</tr></table>'''

def enlace(texto, href, color=BASALTO):
    return f'<a href="{h(href)}" style="color:{color};font-weight:bold;">{texto}</a>'

def titulo_sec(antetitulo, titulo, color=ALM):
    return f'''<p style="margin:0 0 6px;font-family:{SANS};font-size:13px;line-height:18px;font-weight:bold;letter-spacing:1px;text-transform:uppercase;color:{color};">{antetitulo}</p>
<h2 class="h2" style="margin:0 0 14px;font-family:{SANS};font-size:24px;line-height:30px;font-weight:bold;color:{BASALTO};">{titulo}</h2>'''

SEP = f'''<tr><td align="center" style="padding:30px 40px 0;font-family:{SERIF};font-size:16px;line-height:16px;color:#c99a2e;" aria-hidden="true">&#8212;&#8212;&nbsp;&nbsp;&#10022;&nbsp;&nbsp;&#8212;&#8212;</td></tr>'''

P = f"margin:0 0 16px;"
html = f'''<!doctype html>
<html lang="es" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
<meta charset="utf-8">
<meta name="robots" content="noindex, nofollow">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<meta name="format-detection" content="telephone=no, date=no, address=no, email=no">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>Feliz Navidad 2026 · San Blas Reserva Ambiental</title>
<!--[if mso]><noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript><![endif]-->
<style>
  body {{ margin:0; padding:0; background:{IGN}; -webkit-text-size-adjust:100%; }}
  a {{ color:{CIELO}; }}
  img {{ -ms-interpolation-mode:bicubic; }}
  @media (max-width:620px) {{
    .contenedor {{ width:100% !important; }}
    .pad {{ padding-left:22px !important; padding-right:22px !important; }}
    .col {{ display:block !important; width:100% !important; padding-left:0 !important; padding-right:0 !important; }}
        .col-caja {{ width:auto !important; padding-left:22px !important; padding-right:22px !important; }}
    .col-caja2 {{ padding-top:0 !important; }}
    .col-img img {{ max-width:100% !important; }}
    .h1 {{ font-size:29px !important; line-height:35px !important; }}
    .h2 {{ font-size:22px !important; line-height:28px !important; }}
    .texto {{ font-size:17px !important; line-height:27px !important; }}
  }}
</style>
</head>
<body style="margin:0;padding:0;background:{IGN};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;color:{IGN};">{PRE}{"&#847;&zwnj;&nbsp;" * 40}</div>

<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:{IGN};">
<tr><td align="center" style="padding:12px 8px 28px;">
<!--[if mso]><table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" align="center"><tr><td><![endif]-->

  <!-- Ver online -->
  <table role="presentation" class="contenedor" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px;">
    <tr><td class="pad" align="center" style="padding:6px 24px 14px;font-family:{SANS};font-size:13px;line-height:18px;color:{SUAVE};">
      ¿No ven bien este correo? <a href="{h(L['online'])}" style="color:{BASALTO};font-weight:bold;">Ábranlo en el navegador</a>
    </td></tr>
  </table>

  <table role="presentation" class="contenedor" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px;background:#ffffff;">

    <!-- 3. Cabecera navideña -->
    <tr><td bgcolor="{BASALTO}" style="background:{BASALTO};">
      <img src="{I['cabecera']}" width="600" height="220" alt="Un cardón dibujado con líneas doradas bajo una estrella, en el cielo de noche del barranco" style="display:block;width:100%;max-width:600px;height:auto;border:0;">
    </td></tr>
    <tr><td class="pad" bgcolor="{BASALTO}" style="background:{BASALTO};padding:6px 40px 36px;">
      <img src="{I['logo']}" width="80" alt="San Blas Reserva Ambiental, Tenerife" style="display:block;border:0;margin:0 0 22px;">
      <p style="margin:0 0 10px;font-family:{SANS};font-size:13px;line-height:18px;font-weight:bold;letter-spacing:1.5px;text-transform:uppercase;color:{ORO};">Navidad 2026 &nbsp;&#10022;&nbsp; Felices fiestas</p>
      <h1 class="h1" style="margin:0 0 14px;font-family:{SANS};font-size:34px;line-height:40px;font-weight:bold;color:#ffffff;">Feliz Navidad. Seguimos aprendiendo a leer Canarias con ustedes</h1>
      <p style="margin:0;font-family:{SERIF};font-size:17px;line-height:26px;color:{IGN};">Este trimestre sumamos guías de campo, un catálogo de especies, una guía de geología y nuevos dossieres de fuentes. Todo gratuito y pensado para su aula.</p>
    </td></tr>
    <tr><td height="4" bgcolor="{ALM}" style="height:4px;line-height:4px;font-size:4px;background:{ALM};">&nbsp;</td></tr>

    <!-- 4 y 5. Felicitación y agradecimiento -->
    <tr><td class="pad texto" style="padding:38px 40px 0;font-family:{SERIF};font-size:17px;line-height:27px;color:{BASALTO};">
      <p style="margin:0 0 16px;font-family:{SANS};font-size:19px;font-weight:bold;">Estimado profesorado:</p>
      <p style="{P}">En estas fechas queremos pararnos un momento para darles las gracias. A los y las docentes que preparan la visita en el aula y la continúan después; a los centros educativos y sus equipos directivos, que confían en San Blas para aprender fuera del aula; y a las familias que comparten sus recuerdos con el alumnado en el concurso <em>Cuando mis abuelos tenían mi edad</em>.</p>
      <p style="{P}">El curso pasado nos visitaron 43 grupos escolares y más de 2.300 alumnos y alumnas. Cada grupo que recorre el barranco nos recuerda por qué hacemos esto: el territorio enseña cuando se aprende a mirarlo.</p>
      <p style="{P}">Por eso dedicamos este trimestre a crear. Aquí les contamos lo nuevo que ya pueden usar en sus clases.</p>
      <p style="margin:0;">Les deseamos una feliz Navidad y un 2027 lleno de buenas preguntas.</p>
    </td></tr>

{SEP}

    <!-- 6. Nuevos materiales -->
    <tr><td class="pad" style="padding:26px 40px 0;">
      {titulo_sec("Publicado en noviembre de 2026", "Lo nuevo en la web de materiales")}
    </td></tr>

    <!-- Guías de campo -->
    <tr><td class="pad" style="padding:4px 40px 0;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid {LINEA};border-radius:8px;">
        <tr><td style="padding:0;">
          <a href="{h(L['guias'])}"><img src="{I['guias']}" width="518" alt="Portadas de las guías de campo de plantas, vertebrados e insectos de San Blas" style="display:block;width:100%;max-width:518px;height:auto;border:0;border-radius:8px 8px 0 0;"></a>
        </td></tr>
        <tr><td style="padding:20px 22px 22px;font-family:{SERIF};font-size:16px;line-height:25px;color:{BASALTO};">
          <p style="margin:0 0 6px;font-family:{SANS};font-size:19px;line-height:24px;font-weight:bold;">Guías de campo: plantas, vertebrados e insectos <span style="font-weight:normal;font-size:14px;color:{SUAVE};">(29-11-2026)</span></p>
          <p style="margin:0 0 14px;">Tres láminas de dos páginas para reconocer en el sendero diecinueve plantas del cardonal-tabaibal; el lagarto, el perenquén, el conejo y las aves que se ven de día; y los insectos de la Reserva. Con fotos de iNaturalist, la distribución por islas de cada especie y un código QR al catálogo. En español, inglés, alemán, neerlandés y francés.</p>
          <p style="margin:0;font-family:{SANS};font-size:15px;line-height:26px;">{enlace("Plantas", L['plantas'])}&nbsp;&nbsp;·&nbsp;&nbsp;{enlace("Vertebrados", L['vertebrados'])}&nbsp;&nbsp;·&nbsp;&nbsp;{enlace("Insectos", L['insectos'])}&nbsp;&nbsp;·&nbsp;&nbsp;{enlace("Otros idiomas", L['guias'], CIELO)}</p>
        </td></tr>
      </table>
    </td></tr>

    <!-- Catálogo y geología -->
    <tr><td class="pad" style="padding:20px 40px 0;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
        <tr>
          <td class="col" width="50%" valign="top" style="padding:0 10px 20px 0;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid {LINEA};border-radius:8px;">
              <tr><td class="col-img" style="padding:0;"><a href="{h(L['catalogo'])}"><img src="{I['cardon']}" width="248" alt="Cardón en flor de San Blas" style="display:block;width:100%;max-width:248px;height:auto;border:0;border-radius:8px 8px 0 0;"></a></td></tr>
              <tr><td style="padding:6px 16px 0;font-family:{SANS};font-size:11px;line-height:15px;color:{SUAVE};">Foto: <a href="{L['foto_cardon']}" style="color:{SUAVE};">Jakob Fahr · CC BY-NC · iNaturalist</a></td></tr>
              <tr><td style="padding:12px 16px 20px;font-family:{SERIF};font-size:15px;line-height:23px;color:{BASALTO};">
                <p style="margin:0 0 6px;font-family:{SANS};font-size:18px;line-height:23px;font-weight:bold;">Catálogo de especies</p>
                <p style="margin:0 0 12px;">82 especies de la Reserva y su entorno, con nombre canario, endemismos (y de qué islas) y estado de conservación. Un deslizador adapta las fichas de Primaria a Bachillerato, y se descarga en el móvil para usarlo sin conexión durante la visita. En español, inglés y alemán.</p>
                <p style="margin:0;font-family:{SANS};font-size:15px;">{enlace("Abrir el catálogo", L['catalogo'], CIELO)}</p>
              </td></tr>
            </table>
          </td>
          <td class="col" width="50%" valign="top" style="padding:0 0 20px 10px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid {LINEA};border-radius:8px;">
              <tr><td class="col-img" style="padding:0;"><a href="{h(L['geologia'])}"><img src="{I['geologia']}" width="248" alt="Lámina de la guía de geología: capas de basalto, pómez e ignimbrita" style="display:block;width:100%;max-width:248px;height:auto;border:0;border-radius:8px 8px 0 0;"></a></td></tr>
              <tr><td style="padding:6px 16px 0;font-family:{SANS};font-size:11px;line-height:15px;color:{SUAVE};">Lámina dibujada para la guía</td></tr>
              <tr><td style="padding:12px 16px 20px;font-family:{SERIF};font-size:15px;line-height:23px;color:{BASALTO};">
                <p style="margin:0 0 6px;font-family:{SANS};font-size:18px;line-height:23px;font-weight:bold;">Guía de geología</p>
                <p style="margin:0 0 12px;">17 fichas sobre la ignimbrita de El Abrigo, la pómez, el basalto, el barranco y la costa, con la columna de la pared del barranco y sus fuentes citadas. Adaptada a cuatro niveles del alumnado y también disponible sin conexión.</p>
                <p style="margin:0;font-family:{SANS};font-size:15px;">{enlace("Abrir la guía", L['geologia'], CIELO)}</p>
              </td></tr>
            </table>
          </td>
        </tr>
      </table>
    </td></tr>

    <!-- Dossieres -->
    <tr><td class="pad" style="padding:0 40px 0;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="{CIELOC}" style="background:{CIELOC};border-radius:8px;">
        <tr><td style="padding:22px 24px 8px;font-family:{SERIF};font-size:15px;line-height:23px;color:{BASALTO};">
          <p style="margin:0 0 14px;font-family:{SANS};font-size:18px;line-height:23px;font-weight:bold;">Dossieres de fuentes para ESO y Bachillerato</p>
          <p style="margin:0 0 4px;font-family:{SANS};font-size:15px;line-height:21px;font-weight:bold;">¿Por qué el sol sale en el mar y las nubes se quedan en la isla? <span style="font-weight:normal;color:{SUAVE};">(21-11-2026)</span></p>
          <p style="margin:0 0 8px;">El tiempo de Tenerife: alisios, mar de nubes (también en el sur) y la «gorguera». Para el programa E2 y <em>Medio Natural Canario</em>.</p>
          <p style="margin:0 0 18px;font-family:{SANS};font-size:14px;">{enlace("PDF", L['e2'])}&nbsp;&nbsp;·&nbsp;&nbsp;{enlace("Word editable", L['e2w'])}</p>
          <p style="margin:0 0 4px;font-family:{SANS};font-size:15px;line-height:21px;font-weight:bold;">¿Se puede vender una isla que no es tuya? <span style="font-weight:normal;color:{SUAVE};">(10-11-2026)</span></p>
          <p style="margin:0 0 8px;">El señorío de Canarias (1402–1495): siete fuentes con comentario guiado y rúbrica. Para el programa B3 e <em>Historia de Canarias</em>.</p>
          <p style="margin:0 0 14px;font-family:{SANS};font-size:14px;">{enlace("PDF", L['b3'])}&nbsp;&nbsp;·&nbsp;&nbsp;{enlace("Word editable", L['b3w'])}</p>
        </td></tr>
      </table>
    </td></tr>

    <tr><td class="pad" style="padding:18px 40px 0;font-family:{SERIF};font-size:15px;line-height:23px;color:{SUAVE};">
      Además, los cuadernos {enlace("pre-visita", L['previsita'], SUAVE)} y {enlace("post-visita", L['postvisita'], SUAVE)} se actualizaron el 10-11-2026, y la sección {enlace("Fuentes y lecturas", L['fuentes'], SUAVE)} reúne la investigación en la que se apoyan, con filtro por nivel.
    </td></tr>

    <!-- 9. Llamada principal -->
    <tr><td class="pad" align="center" style="padding:30px 40px 6px;">
      {boton("Descubran nuestros nuevos materiales", L['materiales'], ALM, "#ffffff")}
    </td></tr>

{SEP}

    <!-- 7. Compromiso con la innovación -->
    <tr><td class="pad" style="padding:26px 40px 0;">
      {titulo_sec("Nuestro compromiso", "Innovar no es un eslogan: es cómo trabajamos", TAB)}
      <p class="texto" style="margin:0 0 20px;font-family:{SERIF};font-size:17px;line-height:27px;color:{BASALTO};">Entendemos la educación como un proceso vivo, que pide creatividad, actualización constante, accesibilidad y capacidad de escuchar a docentes y alumnado. Así se nota en lo que publicamos:</p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="{TABC}" style="background:{TABC};border-radius:8px;">
        <tr>
          <td class="col col-caja" width="50%" valign="top" style="padding:22px 12px 4px 22px;font-family:{SERIF};font-size:15px;line-height:23px;color:{BASALTO};">
            <p style="margin:0 0 4px;font-family:{SANS};font-size:16px;font-weight:bold;color:#46602b;">&#10022; Rigor que se puede comprobar</p>
            <p style="margin:0 0 18px;">Cada dato tiene su fuente: el Banco de Datos de Biodiversidad de Canarias para los endemismos, el IGME para la geología y la bibliografía citada en cada dossier.</p>
            <p style="margin:0 0 4px;font-family:{SANS};font-size:16px;font-weight:bold;color:#46602b;">&#10022; Un material para cada nivel</p>
            <p style="margin:0 0 18px;">Cuadernos para cuatro niveles, de 3º de Primaria a Bachillerato y FP, con su ficha curricular de Canarias; fichas web que se ajustan al nivel del alumnado; y versiones en Word para adaptarlo todo a cada grupo.</p>
          </td>
          <td class="col col-caja col-caja2" width="50%" valign="top" style="padding:22px 22px 4px 12px;font-family:{SERIF};font-size:15px;line-height:23px;color:{BASALTO};">
            <p style="margin:0 0 4px;font-family:{SANS};font-size:16px;font-weight:bold;color:#46602b;">&#10022; Abierto y accesible</p>
            <p style="margin:0 0 18px;">Gratuito, con guías en cinco idiomas y webs que funcionan sin conexión en el móvil durante la visita.</p>
            <p style="margin:0 0 4px;font-family:{SANS};font-size:16px;font-weight:bold;color:#46602b;">&#10022; Vivo y compartido</p>
            <p style="margin:0 0 18px;">Enlazamos siempre la última versión y guardamos el {enlace("histórico de cambios", L['historico'], BASALTO)}. El catálogo crece con las observaciones de quienes visitan la Reserva en {enlace("iNaturalist", L['inat'], BASALTO)}.</p>
          </td>
        </tr>
      </table>
    </td></tr>

    <!-- 8. Mirada a 2027 -->
    <tr><td class="pad texto" style="padding:34px 40px 0;font-family:{SERIF};font-size:17px;line-height:27px;color:{BASALTO};">
      {titulo_sec("Mirando a 2027", "Con ganas de seguir creando con ustedes", CIELO)}
      <p style="{P}">Empezamos el nuevo año con la misma ilusión con la que abrimos el curso: seguir investigando el barranco, escuchando al profesorado y creando recursos que ayuden a mirar Canarias con otros ojos.</p>
      <p style="margin:0 0 18px;">Muchas de las mejores ideas nacen en sus aulas. Si diseñaron una actividad que funcionó, vieron algo que mejorar o echan algo en falta, escríbannos:</p>
      <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
        <td style="padding:0 10px 10px 0;">{boton("Enviar una actividad", L['actividad'], BASALTO, "#ffffff")}</td>
        <td style="padding:0 0 10px 0;">{boton("Tengo una sugerencia", L['sugerencia'], IGN, BASALTO)}</td>
      </tr></table>
      <p style="margin:10px 0 0;font-family:{SANS};font-size:14px;line-height:21px;color:{SUAVE};">¿Algún compañero o compañera quiere recibir estas novedades? Reenvíenle este correo: con {enlace("Abonarme a novedades educativas", L['abonarme'], SUAVE)} se apunta en un momento.</p>
    </td></tr>

    <!-- 10. Despedida y firma -->
    <tr><td class="pad texto" style="padding:34px 40px 40px;font-family:{SERIF};font-size:17px;line-height:27px;color:{BASALTO};">
      <p style="{P}">Felices fiestas. Que estos días les traigan descanso, buena compañía y ganas de volver al aula en enero.</p>
      <p style="margin:0 0 24px;">Un saludo muy cordial,<br><span style="font-family:{SANS};font-size:15px;font-weight:bold;">El equipo educativo de San Blas Reserva Ambiental</span></p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="{BASALTO}" style="background:{BASALTO};border-radius:8px;">
        <tr><td style="padding:22px 24px;font-family:{SANS};font-size:15px;line-height:23px;color:{IGN};">
          <p style="margin:0 0 6px;font-size:17px;font-weight:bold;color:#ffffff;">¿Preparamos la visita de su centro en 2027?</p>
          <a href="{L['correo']}" style="color:#ffffff;font-weight:bold;text-decoration:none;">{MAIL}</a><br>
          <a href="{L['tel']}" style="color:#ffffff;font-weight:bold;text-decoration:none;">922 097 040</a> <span style="color:{IGN};">(teléfono o </span><a href="{L['wa']}" style="color:{IGN};">WhatsApp</a><span style="color:{IGN};">)</span>
        </td></tr>
      </table>
    </td></tr>
  </table>

  <!-- Pie legal -->
  <table role="presentation" class="contenedor" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px;">
    <tr><td class="pad" align="center" style="padding:22px 30px 0;font-family:{SANS};font-size:12px;line-height:18px;color:{SUAVE};">
      San Blas Reserva Ambiental · San Miguel de Abona, Tenerife.<br>
      Aprender del territorio. Escuchar su memoria. Compartirla entre generaciones.<br><br>
      Si no quieren recibir más correos nuestros, respondan a este mensaje con la palabra <a href="{h(L['baja'])}" style="color:{SUAVE};font-weight:bold;">BAJA</a>.<br>
      Más información sobre sus datos en nuestra <a href="{h(L['privacidad'])}" style="color:{SUAVE};">política de privacidad</a>.<br>
      Foto del cardón: Jakob Fahr, CC BY-NC, vía iNaturalist.
    </td></tr>
    <tr><td align="center" style="padding:16px 0 0;">
      <a href="{L['gd']}" title="Diseño: Gofio Design"><img src="{I['mono']}" width="20" height="20" alt="Gofio Design" style="display:block;border:0;width:20px;height:20px;"></a>
    </td></tr>
  </table>

<!--[if mso]></td></tr></table><![endif]-->
</td></tr>
</table>
</body>
</html>
'''

txt = f'''¿No ven bien este correo? Ábranlo en el navegador:
{ONLINE}

NAVIDAD 2026 · FELICES FIESTAS
Feliz Navidad. Seguimos aprendiendo a leer Canarias con ustedes

Estimado profesorado:

En estas fechas queremos pararnos un momento para darles las gracias. A los y las docentes que preparan la visita en el aula y la continúan después; a los centros educativos y sus equipos directivos, que confían en San Blas para aprender fuera del aula; y a las familias que comparten sus recuerdos con el alumnado en el concurso «Cuando mis abuelos tenían mi edad».

El curso pasado nos visitaron 43 grupos escolares y más de 2.300 alumnos y alumnas. Cada grupo que recorre el barranco nos recuerda por qué hacemos esto: el territorio enseña cuando se aprende a mirarlo.

Por eso dedicamos este trimestre a crear. Aquí les contamos lo nuevo que ya pueden usar en sus clases.

Les deseamos una feliz Navidad y un 2027 lleno de buenas preguntas.

----------------------------------------
LO NUEVO EN LA WEB DE MATERIALES
Publicado en noviembre de 2026
----------------------------------------

GUÍAS DE CAMPO: PLANTAS, VERTEBRADOS E INSECTOS (29-11-2026)
Tres láminas de dos páginas para reconocer en el sendero diecinueve plantas del cardonal-tabaibal; el lagarto, el perenquén, el conejo y las aves que se ven de día; y los insectos de la Reserva. Con fotos de iNaturalist, la distribución por islas de cada especie y un código QR al catálogo. En español, inglés, alemán, neerlandés y francés.
- Plantas: {M}guias/guia-plantas-san-blas-es.pdf
- Vertebrados: {M}guias/guia-vertebrados-san-blas-es.pdf
- Insectos: {M}guias/guia-insectos-san-blas-es.pdf
- Otros idiomas: {M}#guias

CATÁLOGO DE ESPECIES
82 especies de la Reserva y su entorno, con nombre canario, endemismos (y de qué islas) y estado de conservación. Un deslizador adapta las fichas de Primaria a Bachillerato, y se descarga en el móvil para usarlo sin conexión durante la visita. En español, inglés y alemán.
{M}catalogo/

GUÍA DE GEOLOGÍA
17 fichas sobre la ignimbrita de El Abrigo, la pómez, el basalto, el barranco y la costa, con la columna de la pared del barranco y sus fuentes citadas. Adaptada a cuatro niveles del alumnado y también disponible sin conexión.
{M}geologia/

DOSSIERES DE FUENTES PARA ESO Y BACHILLERATO
¿Por qué el sol sale en el mar y las nubes se quedan en la isla? (21-11-2026)
El tiempo de Tenerife: alisios, mar de nubes (también en el sur) y la «gorguera». Para el programa E2 y Medio Natural Canario.
PDF: {M}dossieres/dossier-E2-tiempo-de-tenerife.pdf
Word: {M}dossieres/dossier-E2-tiempo-de-tenerife.docx

¿Se puede vender una isla que no es tuya? (10-11-2026)
El señorío de Canarias (1402–1495): siete fuentes con comentario guiado y rúbrica. Para el programa B3 e Historia de Canarias.
PDF: {M}dossieres/dossier-B3-senorio-de-canarias.pdf
Word: {M}dossieres/dossier-B3-senorio-de-canarias.docx

Además, los cuadernos pre-visita y post-visita se actualizaron el 10-11-2026, y la sección «Fuentes y lecturas» reúne la investigación en la que se apoyan, con filtro por nivel.
Cuaderno pre-visita: {M}cuadernos/01-cuaderno-previsita.pdf
Cuaderno post-visita: {M}cuadernos/02-cuaderno-postvisita.pdf
Fuentes y lecturas: {M}#fuentes

>> DESCUBRAN NUESTROS NUEVOS MATERIALES: {M}

----------------------------------------
INNOVAR NO ES UN ESLOGAN: ES CÓMO TRABAJAMOS
----------------------------------------
Entendemos la educación como un proceso vivo, que pide creatividad, actualización constante, accesibilidad y capacidad de escuchar a docentes y alumnado. Así se nota en lo que publicamos:

* Rigor que se puede comprobar. Cada dato tiene su fuente: el Banco de Datos de Biodiversidad de Canarias para los endemismos, el IGME para la geología y la bibliografía citada en cada dossier.
* Un material para cada nivel. Cuadernos para cuatro niveles, de 3º de Primaria a Bachillerato y FP, con su ficha curricular de Canarias; fichas web que se ajustan al nivel del alumnado; y versiones en Word para adaptarlo todo a cada grupo.
* Abierto y accesible. Gratuito, con guías en cinco idiomas y webs que funcionan sin conexión en el móvil durante la visita.
* Vivo y compartido. Enlazamos siempre la última versión y guardamos el histórico de cambios ({M}historico.html). El catálogo crece con las observaciones de quienes visitan la Reserva en iNaturalist ({L['inat']}).

----------------------------------------
MIRANDO A 2027: CON GANAS DE SEGUIR CREANDO CON USTEDES
----------------------------------------
Empezamos el nuevo año con la misma ilusión con la que abrimos el curso: seguir investigando el barranco, escuchando al profesorado y creando recursos que ayuden a mirar Canarias con otros ojos.

Muchas de las mejores ideas nacen en sus aulas. Si diseñaron una actividad que funcionó, vieron algo que mejorar o echan algo en falta, escríbannos a {MAIL}:
- Para enviar una actividad, usen el asunto «Repositorio de actividades · [materia] · [curso]».
- Para una sugerencia, el asunto «Tengo una sugerencia».

¿Algún compañero o compañera quiere recibir estas novedades? Reenvíenle este correo: basta con escribir a {MAIL} con el asunto «Abonarme a novedades educativas».

Felices fiestas. Que estos días les traigan descanso, buena compañía y ganas de volver al aula en enero.

Un saludo muy cordial,
El equipo educativo de San Blas Reserva Ambiental

¿Preparamos la visita de su centro en 2027?
{MAIL}
922 097 040 (teléfono o WhatsApp)

--
San Blas Reserva Ambiental · San Miguel de Abona, Tenerife.
Aprender del territorio. Escuchar su memoria. Compartirla entre generaciones.
Si no quieren recibir más correos nuestros, respondan a este mensaje con la palabra BAJA.
Política de privacidad: {M}privacidad.html
Foto del cardón: Jakob Fahr, CC BY-NC, vía iNaturalist.
'''

out = sys.argv[1]
os.makedirs(out, exist_ok=True)
open(f"{out}/correo-navidad-2026.html", "w").write(html)
import re as _re
web = _re.sub(r"  <!-- Ver online -->.*?</table>\n", "", html, count=1, flags=_re.S)
open(f"{out}/web-index.html", "w").write(web)
open(f"{out}/correo-navidad-2026.txt", "w").write(txt)
msg = EmailMessage(policy=SMTP)
msg["From"] = f"San Blas Reserva Ambiental <{MAIL}>"
msg["Subject"] = ASUNTO
msg["X-Unsent"] = "1"
msg.set_content(txt, cte="quoted-printable")
msg.add_alternative(html, subtype="html", cte="quoted-printable")
open(f"{out}/correo-navidad-2026.eml", "wb").write(msg.as_bytes())
print(len(html.encode()), "bytes HTML")
