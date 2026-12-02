# Paso a paso: hacer oficial la web de Castle Photography

Web: https://emmanuelhcastillo-blip.github.io/castle-photography-web/

**Ya está hecho en la web**
- Datos para Google: negocio, precios, preguntas frecuentes, tu libro y autoría.
- Sitemap, 3 idiomas y la imagen que sale al compartir el enlace.
- Términos, privacidad y aviso de derechos de autor.

Lo que sigue necesita **tu cuenta**, así que lo haces tú. Ve en orden: lo más importante va primero.

---

## Paso 1 · Google Search Console (10 min): que Google te encuentre

1. Entra en **search.google.com/search-console** con tu Gmail.
2. Elige "Prefijo de la URL" y pega el enlace de la web.
3. La web ya tiene tu código de verificación: pulsa **Verificar**.
4. En el menú, abre **Sitemaps**, escribe `sitemap.xml` y pulsa **Enviar**.
5. Arriba, en **Inspección de URLs**, pega el enlace de la web y pulsa **Solicitar indexación**.
6. Repite el paso 5 con `?lang=es` y `?lang=en` al final del enlace.

Google tarda entre unos días y 2 semanas en mostrarte. Para comprobarlo, busca `site:emmanuelhcastillo-blip.github.io`.

## Paso 2 · Perfil de Empresa en Google (20 min): aparecer en Maps

Es lo que más clientes trae cuando alguien busca "fotógrafo Boa Vista".

1. Entra en **business.google.com** → **Gestionar ahora**.
2. Rellena los datos:
   - **Nombre:** Castle Photography
   - **Categoría:** Fotógrafo. Añade "Fotógrafo de retratos" y "Servicio de fotografía".
   - **¿Tienes un local que los clientes visiten?** → **No**. Vas a lugares, así que tu dirección no se publica.
   - **Zona de servicio:** Boa Vista, RR.
   - **Teléfono:** (95) 99147-6397 · **Web:** el enlace de la web.
3. **Verificación:** Google te pedirá un video corto o una llamada. Sigue sus pasos.
4. Ya verificado, completa el perfil:
   - Sube el logo, la foto del lago como portada y 10 fotos del portafolio.
   - **Horario:** lunes a sábado, por ejemplo.
   - **Servicios:** Mini sesión R$ 127, Sesión completa R$ 255, Edición de fotos, Edición de Reels.
   - **Descripción:** copia el primer párrafo de la web.
5. Botón **"Pedir reseñas"**: copia el enlace y mándalo por WhatsApp a tus últimos 10 clientes. Con 5 o más reseñas subes mucho en Maps.

Funciona con CPF; no necesitas CNPJ.

## Paso 3 · Bing (5 min)

1. Entra en **bing.com/webmasters** con la misma cuenta de Google.
2. Elige **Importar desde Google Search Console**.

Así apareces en Bing, en DuckDuckGo y en las respuestas de ChatGPT y Copilot.

## Paso 4 · Instagram (10 min)

Ve a **Editar perfil → Enlaces → Añadir enlace externo**, en las dos cuentas:

- **@castle.photography.bv**
  - Enlace: la web, con el título "Site · Reservas".
  - Bio:
    `Retratos com luz de cinema 🎬 Boa Vista · RR`
    `Mini sessão R$127 · fotos em 48h`
    `Reserve pelo site 👇`
- **@castleeee_ed**
  - Añade la web como enlace, con el título "Fotos e colaborações".
- **Las dos:** cambia a **cuenta profesional** si todavía no lo es. Pon categoría "Fotógrafo", y los botones de **Contacto** (WhatsApp) y **Dirección** (solo ciudad).
- **Lanzamiento:** publica el post y la story del kit (carpeta `docs/lancamento`). A la story ponle el sticker de enlace.

## Paso 5 · WhatsApp Business (10 min)

1. Si usas WhatsApp normal, pásate a **WhatsApp Business**: conserva tu número y tus chats.
2. **Perfil:** pon la categoría "Fotógrafo", la web, el horario y una descripción corta.
3. **Catálogo:** crea la Mini sesión y la Sesión completa con foto y precio.
4. **Respuestas rápidas:** `/site` con el enlace de la web y `/precos` con los paquetes.
5. **Mensaje de bienvenida automático:** "Olá! Obrigado por escrever para a Castle Photography. Veja o portfólio e os preços aqui: (link)".

## Paso 6 · Otras plataformas (30 min en total, cada una suma visibilidad)

- **Página de Facebook:** "Castle Photography", categoría Fotógrafo, con el enlace de la web. Luego comparte el enlace en grupos de Boa Vista, como compra y venta, eventos o cubanos y venezolanos (para estos usa la versión `?lang=es`).
- **Pinterest Business:** sube las 17 fotos del portafolio, cada una con enlace a la web. Pinterest manda mucho tráfico a fotógrafos.
- **Behance** (behance.net): crea un proyecto con tus editoriales (ByKat, el fútbol, Venus) y enlace a la web.
- **Apple Business Connect** (businessconnect.apple.com): para aparecer en Apple Maps en iPhone. Es gratis y también admite negocio sin local.

## Paso 7 · Dominio propio (opcional, muy recomendado)

Un `castlephotography.com.br` da mucha más confianza que el enlace de GitHub.

1. Entra en **registro.br** y busca `castlephotography.com.br`. Si está ocupado, prueba `castlephoto.com.br` o `castlephotographybv.com.br`.
2. Regístralo **con tu CPF**: se puede como persona física. Cuesta unos R$ 40 al año.
3. Dime qué dominio compraste. Yo dejo la web preparada y te digo exactamente qué 4 líneas poner en el DNS de registro.br.
4. Después vuelves al Paso 1 y añades el dominio nuevo en Search Console.

## Paso 8 · Medir visitas (opcional)

1. Entra en **analytics.google.com** y crea una propiedad llamada "Castle Photography".
2. Copia el ID `G-XXXXXXX` y pásamelo. Lo instalo y actualizo la página de privacidad, porque Analytics usa cookies.

## Paso 9 · En la calle

- Imprime `cartaz-a5-qr.jpg` en A5 y déjalo en cafés, barberías, tiendas de ropa y salones del Centro.
- El QR lleva una etiqueta: en Analytics verás cuántas personas entraron por los carteles.

---

## Sobre trabajar con CPF (no es consejo legal)

- Puedes cobrar como **autónomo con CPF**. Entrega un **recibo** por cada sesión (hay modelos gratis) y declara los ingresos en el IRPF anual mediante **Carnê-Leão**.
- No pongas tu número de CPF en la web: es un dato personal.
- **Cuándo pasarte a MEI:** si empiezan a llegar colaboraciones con empresas, muchas te pedirán **nota fiscal**. Abrir un MEI es gratis en gov.br, "fotógrafo" está permitido en el MEI y el pago mensual es bajo (consulta el valor actual en gov.br). Con el MEI tienes CNPJ y yo lo añado al pie de la web.
