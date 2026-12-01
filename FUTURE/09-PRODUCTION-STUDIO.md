# Taller de producción real / 2026-12-01
El propietario solicita resultados propios y verificables, no referencias externas que prometan una calidad inexistente. Las referencias visuales no cuentan como entregables. Mantener la web publicada intacta hasta aprobar la mejora concreta.
## Entorno real comprobado
Box main, /workspace/castle-inspection/site, 4 CPU, 7.7 GiB RAM, 39 GB libres antes de instalación. No /dev/dri visible; GPU dedicada no confirmada. sudo disponible.
Instalados y verificados: Blender 4.0.2, FFmpeg/FFprobe 6.1.1, Inkscape 1.2.2, Pillow 10.2.0, NumPy 1.26.4. ImageMagick 6.9.12, Chrome, Node, Playwright y Git ya operativos. apt estimó 754 MB adicionales. No se contrató infraestructura ni modificó DNS.
## Evidencia de funcionamiento
En /workspace/castle-inspection/tool-check:
- Blender: Cycles CPU, render PNG 320x240, 8 muestras, 40738 bytes. Primera prueba falló por ausencia de OpenImageDenoiser en compilación; desactivar denoising de escena y view layer permitió completar. Es una prueba técnica con escena predeterminada, no un activo Castle de calidad final.
- FFmpeg: MP4 H.264 320x240 de 1 segundo, 2320 bytes, validado con ffprobe. Es prueba de codificación, no anuncio.
- Inkscape: exportación SVG a PNG 64x64, 1255 bytes, validada con Pillow.
- Pillow/NumPy: herramientas verificadas. Experimento con foto-hero.webp existente, 1800x1800, 270344 bytes. Recompresión q92=373440 bytes; q86=296992; q80=259544 bytes. No se recomienda reemplazar original por una reducción pequeña sin evaluación visual; original permanece intacto. PSNR relativo al archivo ya comprimido no mide calidad del original fotográfico.
## Protocolo de entrega
1. Leer la web real, el CSS y assets del autor; capturar antes de modificar. No mostrar imágenes de terceros ni generadas como si fueran resultados de Castle.
2. Diseñar una mejora aislada. Usar Blender para geometría/materiales/iluminación reales, Inkscape/SVG para vectores, FFmpeg para medios, Pillow/ImageMagick para optimización, HTML/CSS/JS/GLSL para interacción, según necesidad. No confundir instalar herramientas con lograr calidad.
3. Guardar fuente editable (p. ej. .blend, .svg, scripts) y exportación; conservar original. En CPU limitar muestras/resolución en pruebas, aumentar calidad en render final si el entorno lo permite. No asumir GPU.
4. Integrar en preview local y comprobar móvil/desktop, ambos temas, normal/reduced motion, navegación y rendimiento. Comparar capturas reales de antes/después; explicar defectos y rechazar resultados inferiores. Si la mejora usa vídeo, medir bitrate/bytes y fallback. Si un efecto estático logra lo mismo, preferirlo a runtime costoso.
5. Entregar evidencia auténtica de la modificación y una rama aislada; no publicar sin aprobación. No crear más proyectos mientras una mejora prioritaria esté inconclusa.
## Alcance
No se ha creado un nuevo diseño, render final, cambio de HTML/CSS/JS ni prueba visual comparativa de un candidato. Las pruebas de herramientas se guardaron en Box, no en el repositorio público. Revalidar disponibilidad tras restauración o cambio de máquina.