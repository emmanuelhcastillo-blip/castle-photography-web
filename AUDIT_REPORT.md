# Auditoría y refinamiento de Castle Photography

Base auditada [6a4f9df](https://github.com/emmanuelhcastillo-blip/castle-photography-web/commit/6a4f9dfc81423b7ec3cfb437ffcd9688eab0ceeb), publicada en GitHub Pages al iniciar el trabajo. Se inventariaron 215 archivos versionados, 39 copias de contenido idéntico, rutas, dependencias y despliegues. La rama de Claude contenía un trabajo editorial posterior sin integrar en main. Este refinamiento se basa en la versión publicada indicada en el mandato.

## Hallazgos y correcciones

Las líneas apuntan a la revisión base.

| Severidad | Evidencia de la base | Cambio |
| --- | --- | --- |
| Alta | index.html:271 atribuía «23,6 mil» a la cuenta fotográfica. index.html:63 mezclaba los perfiles en la entidad del negocio. | «Mais de 23 mil seguidores» enlaza a @castleeee_ed. El negocio conserva @castle.photography.bv y el perfil personal identifica al autor. También se aclaró la atribución en antigua/ y en el documento de dirección. |
| Alta | index.html:7–12, js/castle.js:97–98,157–174 y css/castle.css:353–354 activaban la ocultación antes de que cargara el código. Al bloquear ScrollTrigger, el contador quedaba en cero y la reserva seguía invisible. | HTML visible por defecto. Apertura ornamental de 760 ms con retirada programada a 800 ms, independiente de la red. La portada, preguntas, fotos y enlaces comerciales funcionan aunque se bloquee el script. |
| Alta | css/castle.css:117,150–159 quitaba la navegación móvil y colocaba la foto y las acciones por debajo de la primera pantalla horizontal. | Menú HTML nativo, acceso a WhatsApp, manejo de foco y área segura del dispositivo. La foto se muestra completa y el CTA queda dentro de las vistas de 320 × 700, 390 × 844 y 844 × 390. |
| Alta | index.html:303–322 y js/castle.js:36–45 ofrecían campos que se descartaban sin JavaScript y mezclaban edición con la lógica de lugar y horario de una sesión. | Enlaces directos por paquete y un acceso general visible. Formulario mejorado con validación de nombre. Presupuesto de edición con su propio mensaje. La disponibilidad se confirma en conversación antes del Pix. |
| Media | index.html:42,101 precargaba dos formatos. js/lens.js:8–9,72–84 iniciaba WebGL también en móviles y carecía de recuperación del contexto. | Una precarga responsiva, variantes redimensionadas, prioridad baja para fotos secundarias y recursos de interfaz más pequeños. La lente de escritorio se carga por interacción, usa la misma imagen y conserva el encuadre. Cancela el trabajo fuera de vista y se recupera tras pérdida del contexto. |
| Media | js/castle.js:47–70,236–251 ampliaba currentSrc, permitía que Tab saliera del diálogo y dependía de desplazamiento vertical fijado en escritorio. | Tira con desplazamiento nativo y filtros sobre las 14 fotos existentes. Diálogo con archivos de la mayor resolución disponible, navegación táctil y por teclado, cierre, recuperación de foco y acceso directo a la foto. «Usar como referência» agrega el número de la foto al mensaje de sesión si el visitante lo elige. |
| Media | css/castle.css:166,205,209–210,257 mostraba texto con contraste insuficiente y oscurecía la foto de la cámara oscura sin animación. | Contraste ajustado en ambos temas, foco visible y fotografía de cámara oscura disponible desde el primer render. Textura de papel estática y movimiento decorativo dependiente de preferencias. |
| Media | studio/index.html:7 y tres páginas comerciales históricas indicaban index. 404.html:1 redirigía a una ruta relativa. La privacidad omitía el almacenamiento del tema y cuándo recibe el texto WhatsApp. | noindex en los HTML históricos y eliminación de canonicals de studio-next/ que apuntaban a otra edición. 404 con retorno estable. Metadatos, sitemap y privacidad de la página principal alineados. |
| Baja | index.html:272 apuntaba al enlace corto del libro, que devolvió HTTP 503 en dos comprobaciones. | Se conserva la mención al libro. El enlace comercial queda pendiente de una ficha verificable del título y autor. |

## Evidencia y mediciones

Lighthouse 13.6.0 y Chromium 156 en Linux. Tres corridas por versión con el mismo perfil móvil simulado, caché fría y servidor local con compresión gzip. Se muestran las medianas.

| Métrica | Base 6a4f9df | Refinamiento |
| --- | ---: | ---: |
| Rendimiento | 87 | **97** |
| Accesibilidad | 96 | **100** |
| Buenas prácticas | 100 | **100** |
| SEO | 100 | **100** |
| LCP | 3,385 s | **2,481 s** |
| CLS | 0,003 | **0,000** |
| TBT | 232 ms | **82 ms** |
| Archivos de portada solicitados por Lighthouse | 323.614 bytes en 2 solicitudes | **56.830 bytes en 1 solicitud** |

En la vista de 390 px con DPR 3, el único WebP pesa 164.804 bytes frente a los 323.614 bytes de la base. Una corrida previa en producción obtuvo 99 en rendimiento con el logotipo de texto como candidato LCP. Las corridas de la tabla, con la foto como candidato LCP, se ejecutaron en el mismo entorno local. La consulta a PageSpeed Insights respondió HTTP 429 y quedó pendiente el INP de campo. TBT se informa como métrica de laboratorio. [Core Web Vitals](https://web.dev/articles/vitals)

Se verificaron las resoluciones de 320, 360, 390, 768, 1024, 1440 y 1920 px, 844 × 390 en horizontal y DPR alto. Playwright registró 42 pruebas aprobadas en Chromium 156, Firefox 153 y WebKit 26.5. Se ejercitaron teclado, temas, validación, filtros, referencia de foto, errores de carga y 404. Se comprobó zoom móvil al 200 % y foco visible mediante Chrome DevTools. Las solicitudes de WhatsApp se interceptaron antes de salir del navegador. Los casos de pérdida WebGL, tacto simulado y limitación de CPU ×4 y descarga de 400 kb/s usan Chromium. Axe se ejecutó en la página y con el diálogo abierto en ambos temas.

La suite también valida HTML, sintaxis CSS y JS, datos estructurados, manifest, sitemap, anclas y recursos. npm audit obtuvo cero avisos para las dependencias de QA. Se inspeccionaron los archivos históricos y sus referencias sin borrar los recursos compartidos. El escaneo de patrones frecuentes de credenciales no devolvió coincidencias en archivos rastreados. Estas verificaciones automatizadas cubren parte de WCAG 2.2 AA. Queda pendiente probar con lectores de pantalla y dispositivos físicos.

### Capturas comparables

| Vista | Antes | Después |
| --- | --- | --- |
| Portada móvil | [390 × 844](docs/audit/mobile-before.webp) | [390 × 844](docs/audit/mobile-after.webp) |
| Portada horizontal | [844 × 390](docs/audit/landscape-before.webp) | [844 × 390](docs/audit/landscape-after.webp) |
| Portada de escritorio | [1440 × 900](docs/audit/desktop-before.webp) | [1440 × 900](docs/audit/desktop-after.webp) |
| Galería ampliada | [Antes](docs/audit/gallery-before.webp) | [Después](docs/audit/gallery-after.webp) |
| Reserva | [Antes](docs/audit/booking-before.webp) | [Después](docs/audit/booking-after.webp) |
| Fallo del script principal | [Antes](docs/audit/script-before.webp) | [Después](docs/audit/script-after.webp) |

Los comandos y el servidor para repetir las pruebas están en el [README](README.md).

## Referencias y pendientes

- Se aplicaron la agrupación por mirada fotográfica, la prioridad que recibe la imagen ampliada y la separación entre portafolio y contacto. La curaduría usa solo las fotos ya publicadas de Emmanuel. [Nadav Kander](https://www.nadavkander.com/portraits) · [Platon](https://www.platonphoto.com/gallery) · [Lindsay Adler](https://portraits.lindsayadlerphotography.com/)
- Las versiones históricas conservan las dependencias y condiciones de su época, incluidos formularios con un endpoint externo y medición sujeta a consentimiento en antigua/. La página principal usa archivos locales y enlaces a WhatsApp. Se añadieron los avisos SIL OFL de Barlow y Oswald. [Barlow](fonts/OFL-Barlow.txt) · [Oswald](fonts/OFL-Oswald.txt)
- GitHub Pages controla la caché de producción. Se versionaron las referencias al CSS y JS actuales para evitar mezclar el HTML nuevo con archivos anteriores. El robots.txt que controla el host vive en /robots.txt, fuera del alcance de este repositorio de proyecto. El sitemap está disponible bajo el subdirectorio y puede enviarse a Search Console. [Google Search Central](https://developers.google.com/crawling/docs/robots-txt/create-robots-txt)
- Para medir conversión en el futuro, contar aperturas de WhatsApp por origen y contabilizar reservas confirmadas por semana. Una apertura y una reserva son eventos distintos. Los conteos pueden ser agregados, con retención limitada y sin guardar nombre, contenido del mensaje, teléfono del visitante o identificadores de seguimiento. La medición queda como propuesta para revisión de LGPD.
- Un comparador antes/después requiere pares originales y autorizados de la misma foto. Una sección de testimonios requiere material verificable y permiso para publicarlo.

## Ajuste posterior de agenda y dirección visual

Referencia publicada [f9cdc0e](https://github.com/emmanuelhcastillo-blip/castle-photography-web/commit/f9cdc0ee265e1833ec5ca88f546fa40866dea072).

- El selector de sesiones pide elegir Manhã o Fim de tarde. El mensaje de WhatsApp indica el período elegido y deja el día y la hora para confirmar en conversación. La página histórica y las preguntas frecuentes usan los mismos dos períodos.
- La galería conserva el encuadre completo de cada fotografía. Las alturas y posiciones varían en la tira, los filtros usan un subrayado y los números quedan fuera de las imágenes. En la ampliación, la foto y sus controles se presentan sobre un fondo de proyección.
- La portada móvil recupera la alineación asimétrica de la marca y las dos frases del titular. Las fotos de «Como funciona» y «Câmara escura» conservan sus proporciones. También se suavizó el grano, se corrigieron los saltos de línea en edición, se ajustaron las perforaciones de los ingressos y se acercó el formulario a la introducción de reserva.

| Vista | Antes | Después |
| --- | --- | --- |
| Portada móvil | [Captura](_qa/evidence/hero-before.webp) | [Captura](_qa/evidence/hero-after.webp) |
| Portafolio móvil | [Captura](_qa/evidence/gallery-before.webp) | [Captura](_qa/evidence/gallery-after.webp) |
| Reserva móvil | [Captura](_qa/evidence/booking-before.webp) | [Captura](_qa/evidence/booking-after.webp) |
| Edición en escritorio | [Captura](_qa/evidence/editing-before.webp) | [Captura](_qa/evidence/editing-after.webp) |

La revisión pasó 45 pruebas en Chromium, Firefox y WebKit. La prueba de agenda verifica las dos opciones, la validación sin selección y el texto que se abre en WhatsApp.

Las capturas son evidencias de navegador. Los archivos fotográficos usados por la página son los mismos del despliegue de referencia.
