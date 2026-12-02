# Castle Creative: laboratorio de programación visual

La portada y la identidad existentes se preservan. Este documento guía experimentos aislados, no una orden para rediseñar producción.

## Qué estudiar

| Referente | Qué estudiar | Qué evitar |
|---|---|---|
| [The Drake Hotel, Locomotive](https://locomotive.ca/en/work/the-drake-hotel) | Cómo la selección y secuencia de fotos construyen atmósfera e identidad. | Convertir cada sección en un número de espectáculo. |
| [Truck’n Roll, Locomotive](https://locomotive.ca/en/work/truck-n-roll) | Fotografía original y dirección de arte ligadas a prospección y reclutamiento. | Usar fotos como relleno o sustituir un objetivo medible por una estética. |
| [FinalFinal, Locomotive](https://locomotive.ca/en/work/finalfinal) | Cómo una interacción demuestra algo real del producto. | Añadir audio o animación solo porque se puede. |
| [Anton Repponen, Readymag Websites of the Year](https://readymag.com/readymag/websites-of-the-year-2025/) | La secuencia fotográfica revela contexto sin sacrificar un índice navegable. | Copiar literalmente la composición o las transiciones. |
| [Bruno Simon](https://bruno-simon.com/) | Código abierto, Blender y proceso técnico de una experiencia 3D. | Hacer que una reserva dependa de entender una interfaz 3D. |
| [Lando Norris, Awwwards](https://www.awwwards.com/sites/lando-norris) | Una referencia de creatividad premiada. Sus notas diferentes en creatividad y usabilidad muestran que no son la misma métrica. | Tratar el premio como prueba de conversión. |

## Primer ejercicio, fuera de producción

Una sola escena: revelar el original y la edición de una foto de Emmanuel. Componer tres fotogramas a 390 px y 1440 px (entrada, punto de revelado y salida), con CSS Grid, ritmos de tipografía y proporciones fotográficas. Construir primero un antes/después legible sin animación; añadir CSS o Web Animations API solo cuando el movimiento ayude a leer el contraste. Evaluar GSAP para una secuencia coordinada y WebGL solo si el concepto no funciona igual de bien en 2D. Nada de scroll cautivo, animación obligatoria ni reemplazo de fotos.

## Puerta de calidad

- Medir si se puede recorrer foto → paquete → WhatsApp, sin confundir un clic con una reserva. Probar sin ratón, con movimiento reducido y en un Android real.
- Mantener el precio y el contacto disponibles sin esperar una animación, con cargas de imágenes adaptativas y dimensiones reservadas.
- Comparar capturas contra el original a 390 y 1440 px. Si se pide cero cambio de aspecto, cualquier diferencia visual se explica antes de publicar.
- Objetivos de [Core Web Vitals](https://web.dev/articles/vitals) en usuarios reales al percentil 75: LCP ≤ 2,5 s, INP ≤ 200 ms, CLS ≤ 0,1. Un resultado de laboratorio ayuda a diagnosticar; no demuestra rendimiento de campo.
- Reservar las pruebas visuales para ramas o entornos de vista previa; no usar la web comercial como laboratorio.
