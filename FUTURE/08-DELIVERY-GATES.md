# Plan de ejecución y criterios de aceptación
## Nuevos hechos de inspección estática (2026-12-01)
Se leyó index.html, css/castle.css, css/fx.css, sitemap.xml, robots.txt y site.webmanifest en el clon de Box. 13 secciones principales, 33 elementos img (31 lazy, 2 sin atributo loading), ninguno sin atributo alt, uno sin width/height explícitos; esto no implica que todos los alt sean adecuados ni que exista CLS. No IDs duplicados. 10 scripts externos locales y 2 inline (incluye JSON-LD). 40 enlaces a destinos locales/WhatsApp/Instagram/Amazon. El sitemap y robots aún apuntan al URL de GitHub Pages. El manifiesto declara display browser; no asumir PWA offline. La línea base de Chrome en evidence.json es smoke test, no auditoría exhaustiva.
## Olas
0. Validar y preservar: P0-01/02/03/PERF-01/SEC-01. No mezclar con nuevo dominio.
1. Primer entregable comercial: COM-01 y un acceso discreto UX-01/02. Un cambio aislado en rama feature desde main actual; no requiere login ni database. Probar presupuesto/WhatsApp, no enviar mensaje real.
2. Refinamiento visual: elegir VIS-03 o VIS-05 con archivos reales; luego VIS-07 si se dispone de un reel autorizado. Un experimento por rama, resultado comparado. A11Y y PERF relacionados son requisitos transversales.
3. Conversión: COM-02/03/04, páginas útiles SEO-02 y eventos DATA-01 si hay base legal. COM-05 piloto manual antes de membresía. Priorizar venta real antes de desarrollar panel.
4. Dominio: SEO-01 en una rama distinta y solo cuando verificación/propagación estén listas. No asumir que el dominio está activo.
5. Portal privado: MEM-01 y luego MEM-02 únicamente tras evidencia de demanda, hosting apto, autorización y pruebas de aislamiento. No cobros reales en prototipo.
## Criterios medibles, objetivos no garantías
- Diseño: capturas de las áreas no modificadas sin diferencias materiales (tolerancia a animaciones/noise); aprobación visual humana del área modificada.
- Funcionalidad: sin regresiones en 17 fotos, 3 idiomas, 2 temas, reserva, modo simple, enlaces legales; probar a 320/390/768/1024/1440 y teclado.
- Rendimiento: medir 3 corridas comparables, buscar LCP <=2.5 s, CLS <=0.1, INP de campo <=200 ms si hay datos; no aumentar transferencia inicial de homepage por módulos secundarios. Registrar hardware/red, mediana y diferencia relativa; no prometer puntuación 100.
- Seguridad: no secretos ni datos personales en repo, validación destino/entrada, backend con autorización real, prueba de dos usuarios. CSP no sustituye cabeceras de servidor.
- Comercial: flujo comprensible y operativo con contacto real, sin afirmar que clic es venta. Medir consultas calificadas, presupuestos aceptados y tiempo dedicado a clientes. Datos privados fuera del repo.
- Operación: commit, PR, evidencia y rollback. No declarar listo hasta pruebas ejecutadas. No fusiones ni cambios de producción sin nueva autorización.
## Roles de revisión
Director de arte: escenas y coherencia. Frontend: módulos y fallback. QA: capturas y journeys. Seguridad: permisos y dependencias. Comercial: propuesta, precio y capacidad. No implica agentes autónomos ejecutándose; se pueden distribuir roles en una herramienta multiagente si existe y está habilitada.
