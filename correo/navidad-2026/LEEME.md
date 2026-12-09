# Correo de Navidad 2026

- `correo-navidad-2026.html`: correo para la herramienta de envío.
- `correo-navidad-2026.txt` y `.eml`: texto plano y borrador (`X-Unsent`).
- `index.html`: versión web del enlace «Ábranlo en el navegador» (sin esa franja).
- `img/`: cabecera, composición de guías, logo y monograma GD que carga el correo.
- `herramientas/generar.py salida/` regenera HTML, texto y .eml; `herramientas/cabecera.md` explica cómo se hizo la cabecera.

## Dos versiones

- Esta carpeta: **versión institucional** (cabecera con la presa, aula y territorio, visitas 2027).
- `primera-version/`: **primera propuesta** (cabecera con un cardón dibujado en líneas doradas). Usa las mismas imágenes de `img/` más `img/cabecera-cardon.png`; su «Ábranlo en el navegador» lleva a `/materiales/correo/navidad-2026/primera-version/`. Pie con enlace a `privacidad.html` (llega con el PR #30).

## Clientes del hotel

- `clientes-hotel/`: correo para huéspedes y visitantes en español (`index.html` es la versión web) y en inglés (`clientes-hotel/en/`). Regenerar con `clientes-hotel/herramientas/generar.py salida/`. Usa las imágenes de `img/` y `guias/fotos/tabaiba-dulce.jpg` (CC0). Horarios, precios para huéspedes y reservas salen de `sanblasreservaambiental/emailing` (`mailing/emails/hotel-content.json`).
