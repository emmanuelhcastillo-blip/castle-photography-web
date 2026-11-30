# Prompts para Higgsfield · Castle Photography

Usa siempre **Image to Video** (imagen a vídeo) y sube la foto que indico. Así la persona, la ropa y el lugar son los tuyos de verdad, y la IA solo añade movimiento. Escribe el prompt tal cual, en inglés: los modelos lo entienden mejor.

**Ajustes para todos:**
- La mejor calidad disponible, de 8 a 10 segundos.
- Sin texto ni logos.
- Descarga el MP4 sin marca de agua.

**Truco del scroll:** para que el vídeo avance con la rueda del ratón, como en la web de sastrería, necesito movimiento continuo y suave, sin cortes de cámara. Por eso todos los prompts piden un solo plano.

Pega este **prompt negativo** en todos (si la herramienta tiene campo "Negative"):

```
cuts, scene change, morphing face, extra people, extra fingers, distorted hands, text, watermark, logo, flicker, fast zoom, shaky camera, cartoon, CGI look, oversaturated
```

---

## 1. Portada: el muelle (el más importante)

- **Foto:** `foto-hero` (la chica de vestido rojo en el muelle).
- **Formato:** 1:1 (cuadrado). Si no existe, 16:9.
- **Archivo:** `01-hero-muelle.mp4`

```
Cinematic single continuous shot. The woman in the red dress stays seated on the wooden pier exactly as in the photo, same face, same pose. The wind moves her long dark hair slowly across her face, the dark blue water ripples and small waves pass under the pier. Very slow push-in of the camera toward her, 35mm film look, natural dusk light, fine film grain, shallow depth of field. No cuts, no new people, realistic.
```

## 2. Sala oscura: la chica pelirroja con luz de ventana

- **Foto:** `foto-janela-vermelha` (la de las franjas de luz en la pared).
- **Formato:** 9:16 (vertical).
- **Archivo:** `02-sala-oscura.mp4`

```
Single continuous shot, static camera. The young woman with red hair sits against the wall exactly as in the photo, same face and clothes. The stripes of window light slowly slide across the wall and over her arms, as if the sun is moving behind blinds. She breathes softly and blinks once, a strand of red hair moves slightly. Moody, cinematic, 35mm film grain, deep shadows. No cuts, realistic.
```

## 3. Hora dorada: la chica tumbada con la luna

- **Foto:** `foto-lua` (tumbada en el pasto seco, cielo azul y luna).
- **Formato:** 16:9 (horizontal).
- **Archivo:** `03-hora-dorada.mp4`

```
Single continuous shot, low angle from the grass. The woman lies on the dry golden grass exactly as in the photo, eyes closed, smiling softly. The tall dry grass in the foreground sways in a gentle wind, her hair moves a little, the moon stays in the blue sky. Very slow lateral camera slide to the right, warm late-afternoon light, 35mm film grain. No cuts, realistic, calm.
```

## 4. Portada ByKat: los hilos de crochet en movimiento

- **Foto:** `capa-bykat` (la portada con los hilos y el halo).
- **Formato:** 9:16.
- **Archivo:** `04-bykat.mp4`

```
Subtle cinemagraph of the poster. The woman stays still, same face and pose. The flowing crochet yarn ribbons around her slowly wave like fabric in water, the golden halo behind her head glows and pulses gently, tiny dust particles float in the blue sky. Keep all the printed title text exactly as it is, sharp and unchanged. No cuts.
```

> Si el modelo deforma las letras de "ByKat", repítelo usando una versión de la foto sin texto (la original de la sesión), si la tienes.

## 5. "Silencia o relógio": el balón en el aire

- **Foto:** la original del jugador **sin los textos**, si la tienes. Si no, la portada.
- **Formato:** 9:16.
- **Archivo:** `05-futebol.mp4`

```
Single continuous shot. The football player in the black and red shirt watches the ball in the air exactly as in the photo, same face. The ball spins slowly and drifts toward him in slow motion, his body leans into the header, the background trees stay motion-blurred. Late-afternoon light, sports editorial look, 35mm film grain. No cuts, realistic.
```

## 6. Tú, el fotógrafo (sección "O fotógrafo")

- **Foto:** tu foto con la cámara (la que me pasaste).
- **Formato:** 9:16.
- **Archivo:** `06-emmanuel.mp4`

```
Single continuous shot, static camera. The young man holds his camera pointed at the viewer exactly as in the photo, same face, same curly hair. He presses the shutter once, then slowly lowers the camera and gives a small confident smile to the viewer. Neutral background, soft studio light, 35mm film grain. No cuts, realistic.
```

## 7. Efectos de película (sin personas, para transiciones)

Usa **Text to Video** (texto a vídeo) en 16:9, de 5 a 8 segundos. Te pido dos:

**`07-light-leak.mp4`**

```
Abstract analog film light leak on pure black background, warm red and orange light flares slowly bleeding in from the left edge and fading out, real 35mm film burn texture, dust and scratches, no objects, no people, seamless.
```

**`08-polvo-proyector.mp4`**

```
Pure black background with a soft beam of projector light from the top right, tiny dust particles floating slowly through the beam, very subtle, cinematic, no objects, no people, seamless loop.
```

---

## Cómo mandármelos

1. Descarga cada vídeo en la **máxima resolución**.
2. Ponle el nombre que indico (`01-hero-muelle.mp4`, etc.).
3. Súbelos aquí al chat. Si son muchos, de dos en dos.
4. Si un resultado deforma la cara o las manos, **no lo mandes**: genera otra vez con el mismo prompt. Prefiero pocos vídeos perfectos que muchos con fallos.

## Qué hago yo con cada uno

| Vídeo | Dónde va | Efecto |
|---|---|---|
| 01 muelle | Portada | El vídeo avanza fotograma a fotograma con el scroll, como en la web de sastrería |
| 02 sala oscura | Cámara escura | La luz se mueve mientras la frase se ilumina palabra a palabra |
| 03 hora dorada | Franja de la luna | El vídeo corre mientras la imagen se abre a pantalla completa |
| 04 y 05 | Portadas | Las portadas cobran vida al pasar el ratón |
| 06 Emmanuel | Sobre mí | Disparas y bajas la cámara cuando la sección aparece |
| 07 y 08 | Transiciones y fondo | Entre escenas y detrás de la sala oscura |

Los comprimo para web y en el móvil se ven en versión ligera. Además, todo funciona con la foto fija si el vídeo no carga.
