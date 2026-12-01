# Backlog priorizado: mejoras antes de ejecutar
Fecha: 2026-12-01. Baseline main cb96464b8e46057572561204c79bcb6d3b8eb27e.
Todos los ítems son PROPUESTAS, no trabajos ejecutados. La aprobación explícita y evidencia preceden cualquier intervención. S=pequeño, M=medio, L=grande (complejidad relativa, no promesa de plazo). P0=preservar/medir; P1=primera ola; P2=mejoras tras validación; P3=condicional.
| ID | Área | Prioridad | Esfuerzo | Propuesta | Criterio de aceptación |
|---|---|---|---|---|---|
| P0-01 | QA | P0 | S | Revalidar PR #27 | Ejecutar pruebas de Chromium y otros motores disponibles, comparar portada, formulario, temas, idioma y galería; no fusionar si falla. |
| P0-02 | QA | P0 | M | Captura visual por escena | Capturar las 13 secciones en 390/1440 px, Papel/Câmara escura y movimiento reducido; registrar SHA y errores. |
| P0-03 | Seguridad | P0 | M | Revisión de publicación y archivos históricos | Identificar qué versiones y archivos deben ser públicos; no borrar ni mover sin autorización; comprobar cabeceras y permisos. |
| VIS-01 | Visual | P1 | S | Jerarquía del hero | Probar composición y lectura de CTA a 320/390/768/1024/1440; conservar fotografía, wordmark y textos aprobados. |
| VIS-02 | Visual | P2 | M | Continuidad cinematográfica | Prototipar un único cambio de luz/grano entre escenas; capturas A/B y medición CPU/GPU; descartar si no mejora. |
| VIS-03 | Visual | P2 | M | Negativos y galería | Contador, categorías reales, carga de original bajo demanda, flechas y gestos; 17 fotos intactas y foco restaurado. |
| VIS-04 | Visual | P2 | M | Editoriales con fichas reales | Abrir casos con intención, proceso y resultados comprobados; sin clientes o métricas inventados. |
| VIS-05 | Visual | P2 | M | Comparador antes/después | Control accesible con teclado/touch y archivos reales autorizados; comparación alineada; sin alterar los originales. |
| VIS-06 | Visual | P3 | M | Logo materializado | Comparar SVG existente con render Blender opcional, producir prueba liviana y fallback; no añadir runtime 3D si no se justifica. |
| VIS-07 | Visual | P2 | M | Reels reales | Probar una pieza de vídeo aprobada dentro del teléfono, póster, play voluntario, subtítulos, pausa fuera de vista y alternativa estática. |
| VIS-08 | Visual | P2 | S | Tipografía y contraste | Auditar Oswald/Barlow/Instrument Serif/Mrs Saint Delafield y contraste en los dos temas; ajustar solo problemas confirmados. |
| VIS-09 | Visual | P3 | M | Libro y autor | Mantener la escena editorial y añadir vista de lectura accesible del extracto si se aprueba; preservar enlace Amazon. |
| UX-01 | UX móvil | P1 | S | Navegación compacta | Probar menú, idioma, tema y reservar con teclado/touch; acceso a empresas sin saturar el encabezado. |
| UX-02 | UX móvil | P1 | S | Rutas cortas a contratación | Desde landing, precio o caso llegar a contacto en 1–2 acciones; no bloquear visita con registro ni pop-up. |
| UX-03 | UX móvil | P2 | M | Modo simple | Paridad de catálogo, contacto, idioma y enlaces legales; mantenerlo sin animaciones pesadas. |
| A11Y-01 | Accesibilidad | P1 | M | Teclado y lectores de pantalla | Auditar botones de portadas, diálogo, formularios, etiquetas, foco y contraste WCAG 2.2 AA; no afirmar certificación. |
| A11Y-02 | Accesibilidad | P1 | S | Movimiento y fallos de JS | Probar preferencia reduce, denegación WebGL, biblioteca ausente y enlace de contacto sin JS; no dejar contenido invisible. |
| COM-01 | Comercial | P1 | M | Página Para empresas | Página separada con servicios reales, casos y formulario de solicitud vía WhatsApp; no cargar bundle en portada. |
| COM-02 | Comercial | P1 | S | Presupuesto fotográfico | Usar R$127/R$255 y R$20 extra vigentes al auditar; resumen, anticipo 50% y envío voluntario; no confirmar reserva. |
| COM-03 | Comercial | P2 | M | Brief multiservicio | Servicio/objetivo/plazo/material/presupuesto opcional; vista previa de mensaje; nunca enviar automáticamente. |
| COM-04 | Comercial | P2 | M | Casos y confianza | Casos reales con permiso, entregables y reseñas verificables; explicar derechos, revisiones y plazos aprobados. |
| COM-05 | Comercial | P2 | S | Piloto mensual | Ofertar paquete pequeño manual con capacidad, precio y alcance aprobados; medir horas reales y repetición. |
| COM-06 | Comercial | P3 | M | Propuesta comercial personalizada | Generar resumen imprimible/PDF con caducidad y alcance; no presentar como contrato firmado ni factura fiscal. |
| SEO-01 | SEO | P1 | M | Migración de dominio | Verificar control del dominio, HTTPS, canonicals, hreflang, sitemap, robots, OG, 404 y redirecciones; solo tras autorización. |
| SEO-02 | SEO | P2 | M | Páginas por intención | Páginas útiles PT-BR para web, reels, fotografía comercial; ES/EN donde proceda; metadatos reales y no duplicados. |
| SEO-03 | SEO | P2 | S | Presencia local | Revisar perfil de empresa, contactos coherentes y Search Console; no publicar dirección privada sin permiso. |
| DATA-01 | Analítica | P2 | M | Medición de intención comercial | Eventos agregados: abrir empresas, iniciar brief, clic WhatsApp, reservar; no registrar nombre ni contenido, consentimiento si aplica. |
| DATA-02 | Analítica | P2 | S | Embudo manual | Registrar leads y cierres fuera del repo, con fuente y permiso; clic no equivale a venta; comparar antes/después. |
| PERF-01 | Rendimiento | P0 | M | Benchmark reproducible | Tres corridas por viewport y conexión, scroll completo, Lighthouse y trazas; registrar mediana LCP/CLS/TBT y bytes; INP de campo aparte. |
| PERF-02 | Rendimiento | P1 | M | Carga de efectos por sección | Revisar PR #27; diferir componentes no esenciales; conservar visual y reducir trabajo fuera de pantalla. |
| PERF-03 | Rendimiento | P2 | M | Optimización de imágenes y fuentes | 31 de 33 imgs ya lazy; localizar dimensión faltante y srcset; no recomprimir hero o reducir resolución sin prueba visual. |
| PERF-04 | Rendimiento | P2 | M | Grano y render adaptativo | Perfilar coste del grano fijo, sombras y WebGL; reducir solo trabajo no visible o recursos de equipos lentos, sin quitar estética por defecto. |
| SEC-01 | Seguridad | P0 | M | CSP y revisión de dependencias | Validar políticas y hashes, probar formularios/idiomas/efectos; revisar dependencias bloqueadas, no introducir secretos. |
| SEC-02 | Seguridad | P2 | M | Protección externa | Estudiar cabeceras, WAF, DDoS y origen directo al definir alojamiento; no activar DNS ni prometer bloqueo total. |
| OPS-01 | Mantenimiento | P1 | S | Inventario de contenido | Fuente de precios y datos aprobados; actualizar datos Instagram con fecha; conservar traducciones coherentes. |
| OPS-02 | Mantenimiento | P1 | M | QA y publicación | Pruebas automáticas alineadas al DOM, PR de un solo cambio, revisión y rollback por commit; no ocultar fallos. |
| MEM-01 | Miembros | P3 | L | Portal mínimo | Tras piloto: login, proyecto, estado y entrega privada con datos de prueba; aislamiento entre dos clientes y admin MFA. |
| MEM-02 | Miembros | P3 | L | Membresía real | Tras demanda: alcance/capacidad, cobro sandbox, cancelación, confirmación servidor, ledger y protección de datos; sin tarifa no aprobada. |
