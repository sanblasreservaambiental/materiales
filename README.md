# materiales-san-blas

Materiales imprimibles de San Blas Reserva Ambiental.

Los archivos están publicados en:
https://sanblasreservaambiental.org/materiales/

## Documentación disponible
- [Guía de plantas - San Blas Reserva Ambiental](https://sanblasreservaambiental.org/materiales/guias/guia-plantas-san-blas-es.pdf) (29-11-2026) · también en EN, DE, NL y FR
- [Guía de vertebrados - San Blas Reserva Ambiental](https://sanblasreservaambiental.org/materiales/guias/guia-vertebrados-san-blas-es.pdf) (29-11-2026) · también en EN, DE, NL y FR
- [Guía de insectos - San Blas Reserva Ambiental](https://sanblasreservaambiental.org/materiales/guias/guia-insectos-san-blas-es.pdf) (29-11-2026) · también en EN, DE, NL y FR
- Versiones anteriores: [histórico](https://sanblasreservaambiental.org/materiales/historico.html)
- [Mapa de San Blas Reserva Ambiental](https://sanblasreservaambiental.org/materiales/mapa_san_blas_reserva_ambiental.pdf)
- [Polinizadores Endémicos de Canarias](https://sanblasreservaambiental.org/materiales/polinizadores_endemicos_canarias.pdf)

### Concurso 2026-27
- [Bases concurso 2026-27](https://sanblasreservaambiental.org/materiales/Bases-concurso-curso2026-27.pdf)
- [ANEXO I Ficha de participación](https://sanblasreservaambiental.org/materiales/ANEXO_I_Ficha_de_participacion.pdf)
- [ANEXO II Relación de participantes del centro educativo](https://sanblasreservaambiental.org/materiales/ANEXO_II_Relacion_de_participantes_del_centro_educativo.pdf)

### Cuadernos didácticos 2026-27
Cuadernos para trabajar en el aula antes y después de la visita, para cuatro niveles: Primaria (3º-4º y 5º-6º), ESO, y Bachillerato y FP.
- [Cuaderno PRE-VISITA (PDF)](https://sanblasreservaambiental.org/materiales/cuadernos/01-cuaderno-previsita.pdf) (actualizado el 10 nov. 2026) · [Word editable](https://sanblasreservaambiental.org/materiales/cuadernos/01-cuaderno-previsita.docx)
- [Cuaderno POST-VISITA (PDF)](https://sanblasreservaambiental.org/materiales/cuadernos/02-cuaderno-postvisita.pdf) (actualizado el 10 nov. 2026) · [Word editable](https://sanblasreservaambiental.org/materiales/cuadernos/02-cuaderno-postvisita.docx)

### Dossieres de fuentes
- [Dossier B3 · ¿Se puede vender una isla que no es tuya? El señorío de Canarias (1402–1495) (PDF)](https://sanblasreservaambiental.org/materiales/dossieres/dossier-B3-senorio-de-canarias.pdf) (actualizado el 10 nov. 2026) · [Word editable](https://sanblasreservaambiental.org/materiales/dossieres/dossier-B3-senorio-de-canarias.docx)
- [Dossier E2 · ¿Por qué el sol sale en el mar y las nubes se quedan en la isla? El tiempo de Tenerife: alisios, mar de nubes y «gorguera» (PDF)](https://sanblasreservaambiental.org/materiales/dossieres/dossier-E2-tiempo-de-tenerife.pdf) (actualizado el 21 nov. 2026) · [Word editable](https://sanblasreservaambiental.org/materiales/dossieres/dossier-E2-tiempo-de-tenerife.docx)

[Histórico de versiones de cuadernos y dossieres](https://sanblasreservaambiental.org/materiales/historico.html)

**Cómo publicar una nueva versión:** mover la versión vigente a `cuadernos/historico/` (o `dossieres/historico/`) con la fecha en el nombre (`nombre-AAAA-MM-DD.pdf`), dejar la nueva con el nombre de siempre para no romper enlaces, actualizar la fecha entre paréntesis en `index.html` y en este README, y añadir la entrada en `historico.html`.

### Cien años después
- [Galería interactiva de fotografías de 1920-1930](https://sanblasreservaambiental.org/materiales/cien-anos/): compara cada foto original (FEDAC) con su recreación en color y viaja en el tiempo hasta hoy. Para añadir la foto actual de una imagen, edita `cien-anos/datos.js`.

### Catálogo vivo en iNaturalist
- [Proyecto San Blas Reserva Ambiental en iNaturalist](https://www.inaturalist.org/projects/san-blas-reserva-ambiental): catálogo vivo de los seres vivos observados en la Reserva. Para colaborar basta con tener una cuenta en iNaturalist y subir observaciones con ubicación GPS: las que están dentro de los más de 500.000 m² de la Reserva se suman al proyecto automáticamente.

### Catálogo de especies
- [Catálogo de especies de San Blas](https://sanblasreservaambiental.org/materiales/catalogo/): fichas de las especies de la Reserva y su entorno (ES/EN/DE), con endemismos, conservación y nivel del alumnado. Es una copia de la web del repositorio `sanblasreservaambiental/catalogo`; para actualizarla, copiar aquí su `index.html`, los `.js` (también `sw.js` y `offline.js`), `estilo.css`, `manifest.webmanifest`, `img/` e `iconos/` (sin `herramientas/`). Se puede descargar en el móvil para usarlo sin conexión.
- [Guía de geología de San Blas](https://sanblasreservaambiental.org/materiales/geologia/): fichas de rocas, relieve, costa y usos humanos de la roca, con la columna de la pared del barranco (LIG IC4026 del IGME), adaptadas a cuatro niveles del alumnado y con sus fuentes citadas. Los textos están en `geologia/datos.js`; las láminas son SVG dibujados en `geologia/dibujos.js`. Tras cambiar cualquier archivo, ejecutar `python3 geologia/herramientas/generar_offline.py` para renovar la copia sin conexión.

### Fuentes y lecturas
- [Fuentes y lecturas](https://sanblasreservaambiental.org/materiales/#fuentes) (actualizado el 21 nov. 2026): investigación publicada en la que se apoyan los cuadernos y dossieres, ordenada por temas y con filtro por nivel. Para añadir una fuente, edita `fuentes.js` y cambia la fecha de «actualizado»; no hace falta tocar `index.html`.

### Marca de diseño
- `marca/logo-reserva.png` es el favicon: el logo de San Blas Reserva Ambiental, el mismo archivo que usa la web del dossier (`img/logo-negro.png`), para que las dos webs se vean iguales en la pestaña del navegador.
- `marca/` guarda también el monograma de Gofio Design sacado de su kit de marca: `monograma-relieve-claro.svg` (el de los cuadernos y dossieres) y `monograma-plano-marron.svg`. Se usa con mucha discreción: en la web, solo el monograma, de 14 px y casi tono sobre tono, en la esquina del pie y enlazado a gofiodesign.eu; en los cuadernos y dossieres, en relieve claro a 7 pt junto al número de página.

## Uso

Descarga los materiales desde los enlaces anteriores para imprimir o consultar offline.

## Estadísticas de visitas y privacidad

Todas las páginas cargan `analitica.js`, que muestra un aviso de cookies y solo carga Google Analytics 4 (`G-BWQFXFFCRZ`) si la persona pulsa «Aceptar». En el pie añade «Privacidad» (enlace a [`privacidad.html`](https://sanblasreservaambiental.org/materiales/privacidad.html)) y «Cookies» (vuelve a abrir el aviso). Una página nueva solo necesita `<script src="analitica.js" defer></script>` (o `../analitica.js` desde una subcarpeta) antes de `</head>`. El dossier lleva una copia del archivo: si se cambia aquí, cambiarlo también allí.
