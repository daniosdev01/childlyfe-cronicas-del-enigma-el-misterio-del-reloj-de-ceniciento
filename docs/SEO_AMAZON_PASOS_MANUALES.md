# Auditoría 2 (SEO · GEO · YMYL · E-E-A-T) y pasos manuales (web + Amazon KDP)

Fecha: 2026-12-18. Dominio: `https://cronicas-del-enigma.childlyfe.com`.

---

## 1. Qué se ha corregido ya en el código (esta iteración)

| Área | Cambio |
|---|---|
| SEO técnico | `rel="canonical"` limpio en ambas páginas (evita duplicados por `?sello=`), `robots` con `max-image-preview:large`, `public/robots.txt`, `public/sitemap.xml` |
| Social/CTR | `og:image` 1200×630 (209 KB, `public/og-cronicas-del-enigma.jpg`), `og:url/site_name/locale/image:alt`, `twitter:title/description/image` |
| GEO (buscadores IA) | JSON-LD (`Organization`, `WebSite`, `BookSeries`, `WebApplication`), `public/llms.txt`, bloque `<noscript>` con texto rastreable (antes el `<div id="root">` estaba vacío sin JS) |
| Accesibilidad (guía web moderna) | Eliminado `maximum-scale=1.0, user-scalable=no` del juego (WCAG 1.4.4), `color-scheme` declarado |
| YMYL / confianza | Nueva página `/privacidad/` (localStorage, Tally, Google Fonts, menores de 14), enlazada desde el portal y el `noscript`, incluida en el build MPA y en el sitemap |

Verificación: `lint` OK · 14/14 tests · `build` OK (`dist/privacidad`, `robots.txt`, `sitemap.xml`, `llms.txt`, `og-…jpg` generados).

---

## 2. Hallazgos pendientes (necesitan decisión o datos tuyos)

### SEO
- **Contenido indexable muy escaso**: el portal es una SPA con ~100 palabras. Google verá poco. Recomendado: añadir una página estática `/el-misterio-del-reloj-de-ceniciento/sobre-el-libro/` o texto visible (sinopsis, edad, nº de enigmas, cómo usar los QR, preguntas frecuentes).
- **Imágenes pesadas**: las escenas son JPG de 1,1–1,4 MB y hay un PNG de 3 MB (`public/assets/aistudio/…png`, sin uso aparente: bórralo o conviértelo). Convierte a AVIF/WebP (≤200 KB) → mejora LCP.
- **Google Fonts externas**: autoalojar (`@fontsource`, vía `pnpm`) mejora rendimiento y privacidad (RGPD: hoy se transmite la IP a Google).
- **Portada/imágenes `alt`**: la ilustración del libro en portal usa `alt={title}`; mejor describir la escena.
- Sin `hreflang` (solo es), correcto mientras sea monolingüe.

### GEO (aparecer en respuestas de ChatGPT/Gemini/Perplexity)
- Las IA citan páginas con **hechos claros y citables**: añade una sección FAQ visible (¿Para qué edad? ¿Cuánto dura? ¿Necesito el libro? ¿Dónde comprarlo?) y marca con `FAQPage` JSON-LD.
- Añade el JSON-LD `Book` con `isbn`, `author`, `offers` (URL de Amazon) cuando tengas los datos (ver §4).
- Consigue **menciones externas** (blogs de literatura infantil, reseñas, Goodreads, Wikipedia no aplica aún): las IA se apoyan en consenso fuera de tu dominio.

### E-E-A-T
- **Falta autoría visible**: no hay nombre de autor/a, bio ni contacto. Es la mayor carencia. Crea `/sobre-el-autor/` con nombre real, trayectoria, foto y enlaces (Amazon Author Central, redes), y referénciala en JSON-LD (`author` → `Person` con `sameAs`).
- Falta **canal de contacto** (email) y datos del responsable (razón social/NIF si eres autónomo/empresa): obligatorio por LSSI en España si hay actividad económica, y clave para confianza.
- Añade **reseñas/testimonios reales** (docentes, familias, bibliotecas) con permiso.

### YMYL / protección de menores (sector sensible aunque no sea salud/finanzas)
- Público de 8+ años con **recogida de email** (Tally): en España el consentimiento propio exige ≥14 años (LOPDGDD); en la UE aplica RGPD art. 8; si hay usuarios de EE. UU. menores de 13, COPPA. Recomendado: dirigir el formulario **a padres/tutores** (copiar: «pide permiso a un adulto») y poner texto legal de base jurídica + enlace a `/privacidad/` **dentro** del formulario.
- **Completa `/privacidad/`**: falta identidad del responsable, email de contacto y base jurídica. Es un borrador honesto, no un texto legal final: revísalo con un asesor.
- El componente `TallyEmbedForm` **enmascara el logo de Tally** (CSS): revisa los términos de Tally para tu plan (plan gratuito suele exigir marca).
- No hay banner de cookies: ahora mismo es defendible porque no hay cookies de seguimiento, pero **si añades analítica (GA4, Pixel) necesitas CMP**.
- Cabeceras de seguridad (CSP, `Referrer-Policy`, `Permissions-Policy`) no se pueden fijar en hosting estático desde el código: configúralas en el panel del hosting (ver §3).

---

## 3. Pasos manuales: web / hosting

1. Subir el contenido de `dist/` a la raíz del subdominio (incluye `robots.txt`, `sitemap.xml`, `llms.txt`).
2. Comprobar en el navegador: `…/robots.txt`, `…/sitemap.xml`, `…/privacidad/`.
3. **Google Search Console**: añadir propiedad de dominio (DNS TXT en childlyfe.com), enviar `sitemap.xml`, solicitar indexación de las 3 URLs.
4. **Bing Webmaster Tools**: importar desde Search Console (alimenta ChatGPT Search/Copilot).
5. Validar datos estructurados: <https://search.google.com/test/rich-results> y <https://validator.schema.org/>.
6. Validar tarjetas sociales: depurador de Facebook/WhatsApp y LinkedIn Post Inspector (la caché del og:image es agresiva).
7. Medir con PageSpeed Insights (móvil) tras optimizar imágenes; objetivo LCP < 2,5 s.
8. En el panel del hosting (cPanel/Nginx/Apache): forzar HTTPS + HSTS, y cabeceras `Referrer-Policy: strict-origin-when-cross-origin`, `X-Content-Type-Options: nosniff`, y una CSP que permita `tally.so`, `fonts.googleapis.com`, `fonts.gstatic.com`.
9. Configurar `404.html` personalizado en el hosting (hoy no existe).
10. Mantener la carpeta `qr-codes/` fuera de `dist/` (nunca subirla).

---

## 4. Estrategia Amazon KDP (cambios en la edición subida)

> No tengo acceso a tu ficha de Amazon, ISBN ni autor. Las acciones son una lista de comprobación; adáptalas a tu panel de KDP. Las políticas de KDP cambian: verifícalas en el apartado de ayuda antes de editar.

### 4.1 Metadatos en KDP (Bookshelf → Editar detalles)
1. **Título y subtítulo**: deben coincidir exactamente con la cubierta. Estructura recomendada:
   - Título: `El Misterio del Reloj de Ceniciento`
   - Subtítulo: `Libro-juego de misterio con enigmas y códigos QR para niños de 8 a 12 años` (ajusta la edad real).
2. **Serie**: rellenar «Las Crónicas del Enigma» y «Libro 1». Después, enlazar ediciones (tapa blanda/ebook) para que Amazon cree la página de serie.
3. **Descripción** (hasta 4.000 caracteres, admite HTML básico): 1ª línea con gancho + palabra clave principal; viñetas con beneficios (6 enigmas, QR, sin pantallas obligatorias, ideal para regalar, edad); cierre con llamada a la acción. Menciona la aventura gratuita online sin poner enlaces (KDP no permite URLs en la descripción).
4. **7 palabras clave** (50 caracteres cada una, frases completas, sin repetir las del título). Ejemplos de partida, valídalos en la barra de búsqueda de Amazon.es:
   - `libro juego misterio niños 8 años`
   - `libro de enigmas y acertijos infantil`
   - `novela detectives infantil con códigos QR`
   - `regalo niño 9 años libros aventuras`
   - `libro interactivo resolver enigmas`
   - `misterio infantil Oakhaven Leo Vance`
   - `lectura juvenil escape room en libro`
5. **Categorías** (2 en KDP): elegir las más específicas dentro de *Libros infantiles → Misterio/Detectives* y *Juegos y actividades/Acertijos*. Tras publicar, escribir a KDP (Contactar) para añadir hasta 10 categorías más (Humor/Misterio, Aventura, etc.).
6. **Rango de edad y de curso** (Reading age / Grade): rellenar siempre; afecta a filtros y a «Libros para niños de X años».
7. **Idioma, marketplace principal**: amazon.es; evalúa extender a .com (Latinoamérica/EE. UU. hispano).
8. **Autor/a**: usar el mismo nombre en todas las ediciones y en Author Central.

### 4.2 Contenido del libro (interior) — cambios recomendados
1. **Página de título/copyright**: añadir ISBN, edición, año, editorial «ChildLyfe» y la URL del portal.
2. **Página «Cómo jugar»** (página 1–2): explicar QR → `?sello=` → portal, qué hacer sin móvil, y qué datos se tratan (pequeña nota de privacidad con la URL `/privacidad/`).
3. **QR**: verificar que cada QR tiene ≥ 2 cm, alto contraste, margen blanco y que se imprime con el sello correcto. Añadir debajo la URL corta **visible** como alternativa (sin la clave, p. ej. `cronicas-del-enigma.childlyfe.com`) por si el QR falla. Revisa las pautas de contenido de KDP sobre enlaces/QR en el interior antes de reenviar.
4. **Página final «Sigue la saga»**: invitar a reseña honesta (sin incentivos, política de Amazon) y mencionar el Libro 2 («próximamente»).
5. **Página de autor/a** en el interior (bio breve + foto): refuerza E-E-A-T y conversión.
6. **Tras cambios**: reenviar manuscrito y portada; el cambio tarda 24–72 h. Revisar con el **Previsualizador de KDP** (márgenes, resolución ≥ 300 ppp).

### 4.3 Cubierta y galería de imágenes
1. Miniatura legible a 150 px de ancho: título grande, personaje(s) visibles, franja «Libro 1 · Las Crónicas del Enigma».
2. Contraportada con sinopsis corta, edad recomendada y código de barras no solapado.
3. Subir **hasta 7 imágenes** en A+/galería: portada, interior con enigma, QR en acción (foto de móvil escaneando), contenido de la caja/formato, «para quién es», reseñas.

### 4.4 A+ Content (Contenido adicional, disponible a autores en KDP)
- Módulos: (1) historia/personajes (Leo, Samu), (2) cómo funciona: libro + QR + aventura, (3) tabla de edades y beneficios (lectura, lógica), (4) sobre el autor, (5) próximos libros.
- Texto alternativo en cada imagen con palabras clave naturales.

### 4.5 Amazon Author Central (amazon.es / .com)
1. Crear/actualizar perfil: foto, bio (80–150 palabras), enlace a la web, redes, blog RSS.
2. **Reclamar y vincular** todas las ediciones (rústica, ebook, tapa dura si procede).
3. Activar el vídeo/«Ask the author» si está disponible; repetir en el otro marketplace.

### 4.6 Reseñas y prueba social
1. Pedir reseñas **honestas** a lectores reales. Nunca ofrezcas regalos o descuentos a cambio, ni pidas solo reseñas positivas (lo prohíbe Amazon); basta una petición neutral.
2. Programa **Amazon Vine** (para autores con marca registrada y cierto volumen) / ARC team propio con aviso de que la reseña debe ser sincera.
3. Responder consultas de la sección de preguntas.

### 4.7 Lanzamiento y publicidad
1. **Amazon Ads (Sponsored Products)**: campaña automática 5–10 €/día 2 semanas → pasar las búsquedas que convierten a una campaña manual (exacta). Anuncios a «libros relacionados» (ASINs de libros-juego infantiles similares).
2. **Precio**: probar un precio de lanzamiento y fijar el definitivo tras 30 días. Comparar con libros-juego similares.
3. **Ebook** (si aplica): ofrecer una versión sin QR no tiene sentido; prioriza rústica. Considera KDP Select solo si publicas ebook.
4. Preparar la **preventa del Libro 2** cuando tengas ISBN/maquetación (hasta 12 meses).
5. Registrar la marca **ChildLyfe / Las Crónicas del Enigma** (OEPM/EUIPO) para optar a **Amazon Brand Registry** (A+ Premium, protección de marca).

### 4.8 Conexión Amazon ↔ web (para SEO/GEO)
1. Cuando tengas el ASIN/ISBN: añade en la web un botón «Comprar en Amazon» (con `rel="sponsored noopener"` si usas afiliación; declara la afiliación visible por ley).
2. Añadir en JSON-LD (`Book`): `isbn`, `author`, `bookFormat`, `offers.url`, `workExample`.
3. Incluir en la ficha de Amazon y en Author Central la URL del portal; y en el portal enlazar a Amazon → refuerzo mutuo de entidad.
4. Registrar el libro en **Goodreads** (Autor), **Google Books** (programa Partner/Perfil de autor) y **Todos tus Libros / Dilve** (distribución en España) para tener citas externas coherentes.
5. Mantener coherencia **NAP** (nombre/autor/URL/descripción) idéntica en todas las plataformas.

---

## 5. Checklist de prioridad (orden recomendado)

1. 🔴 Datos de autoría/contacto + completar `/privacidad/` (E-E-A-T, YMYL).
2. 🔴 Texto de aviso a padres en el formulario Tally; revisar ToS de Tally.
3. 🟠 Search Console + sitemap + comprobar indexación.
4. 🟠 Ficha KDP: título/subtítulo, 7 keywords, categorías, edad, serie, A+.
5. 🟠 Interior del libro: «Cómo jugar», URL visible, página de autor, reseña neutral.
6. 🟡 Optimizar imágenes (AVIF/WebP) y autoalojar fuentes.
7. 🟡 Añadir FAQ + `Book` JSON-LD con ISBN/offer; Author Central; Goodreads.
8. 🟢 Ads y campaña de lanzamiento; preventa del Libro 2.

---

## 6. Actualización: datos de la empresa, ASIN pendiente y assets (2026-12-18)

### Datos del editor
- Editor/responsable: **ChildLyfe Designs** · `info@childlyfe.com` · <https://childlyfe.com>. Aplicado en JSON-LD (`Organization`/`publisher`), `meta author`, `/privacidad/`, `llms.txt`, `noscript` y pie del portal.

### ⏳ PENDIENTE: ASIN / ISBN (esperar a que KDP apruebe la revisión)
Cuando Amazon KDP apruebe el libro:
1. Copiar el **ASIN** (y el ISBN si lo asignas) desde Bookshelf.
2. Añadir en el JSON-LD de `el-misterio-del-reloj-de-ceniciento/index.html` un nodo `Book` con `isbn`, `author`, `publisher` (ChildLyfe Designs), `bookFormat: Paperback` y `offers.url = https://www.amazon.es/dp/<ASIN>`; y `sameAs` en la `Organization`/`BookSeries`.
3. Añadir botón «Comprar en Amazon» en el portal (`BOOKS[0]` de `PortalApp.tsx`), con `rel="noopener"` (y `sponsored` si hay afiliación).
4. Añadir el ASIN a `llms.txt`, vincular ediciones en Author Central y registrarlo en Goodreads/Google Books.
5. Pedir a un agente: «Añade el ASIN <XXXXXXXXXX> al JSON-LD, portal y llms.txt».

### Renombrado de imágenes (SEO)
Nombres descriptivos en español, minúsculas y con guiones; sin marcas de tiempo. Referencias actualizadas en `src/game/assets.ts`, HTML y sitemap. No hay archivos de vídeo en el proyecto.

| Antes | Ahora |
|---|---|
| `oakhaven_map_bg_…jpg` | `mapa-oakhaven-cronicas-del-enigma.jpg` |
| `scene1_plaza_…jpg` | `oakhaven-plaza-del-reloj-de-ceniciento.jpg` |
| `scene2_alley_…jpg` | `oakhaven-callejon-misterio-ceniciento.jpg` |
| `scene3_library_…jpg` | `oakhaven-biblioteca-antigua-enigma.jpg` |
| `scene4_workshop_…jpg` | `oakhaven-taller-relojero-enigma.jpg` |
| `scene5_fountain_…jpg` | `oakhaven-fuente-sello-del-cuervo.jpg` |
| `scene6_tower_…jpg` | `oakhaven-torre-del-reloj-ceniciento.jpg` |
| `leo_vance_portrait_clean_…jpg` | `leo-vance-retrato-detective-infantil.jpg` |
| `leo_vance_portrait_…jpg` (sin uso) | `leo-vance-retrato-detective-infantil-original.jpg` |
| `samu_portrait_…jpg` | `samu-retrato-companero-de-leo-vance.jpg` |
| `leo_vance_sprite_…jpg` / `samu_sprite_…jpg` | `leo-vance-personaje-juego-misterio.jpg` / `samu-personaje-juego-misterio.jpg` |
| `raven_seal_crest_…jpg` | `sello-del-cuervo-plateado.jpg` |
| `raven_hint_coin_…jpg` | `moneda-pista-del-cuervo.jpg` |
| `puzzle2_engraving_orig_…jpg` | `grabado-enigma-diferencias-ceniciento.jpg` |
| `public/og-cronicas-del-enigma.jpg` | `public/og-las-cronicas-del-enigma-reloj-de-ceniciento.jpg` |
| `public/assets/aistudio/Las_Cro_nicas…png` (sin uso) | `public/assets/ilustraciones/las-cronicas-del-enigma-oakhaven-ilustracion.png` |

> Para la ficha de Amazon, sube la portada y la galería con nombres equivalentes (p. ej. `el-misterio-del-reloj-de-ceniciento-portada.jpg`). Si publicas vídeos (booktrailer), usa `el-misterio-del-reloj-de-ceniciento-booktrailer.mp4`, subtítulos `.vtt` y `VideoObject` en JSON-LD.

### Textos alternativos
- Retratos de Leo y Samu, sello del cuervo y portada del portal: alt descriptivo y con contexto.
- Imágenes decorativas (moneda-pista, fondo del final) mantienen `alt=""` a propósito (WCAG).
- El `<canvas>` del mapa/escenas lleva `role="img"` + `aria-label`.
- Portada del portal con `width`/`height` para evitar saltos de maquetación (CLS).


---

## 7. Actualización: cambios aplicados con datos oficiales de publicación (2026-12-19)

### Completado en código
- **Originales fuera de `public/` y `dist/`**: movidos `las-cronicas-del-enigma-oakhaven-ilustracion.png` (3 MB) y `leo-vance-retrato-detective-infantil-original.jpg` (807 KB) a la carpeta `originales/` (se conservan en el proyecto, pero no se suben a la web).
- **Optimización de imágenes**: recomprimidos los 12 JPG de escenas, mapa, retratos, sello, moneda y grabado (ahorro de >9 MB, ~73% menos peso; sprites transparentes intactos).
- **Fuentes autoalojadas (`@fontsource`)**: instalados `@fontsource/cinzel`, `@fontsource/lora` y `@fontsource/plus-jakarta-sans` con `pnpm` y eliminadas las peticiones externas a Google Fonts (mejora LCP y privacidad RGPD).
- **JSON-LD completo (`Book`, `workExample` ×3, `BookSeries`, `Organization`, `FAQPage`, `WebApplication`)**:
  - Autor: **ChildLyfe** · Editorial en Amazon: **ChildLyfe Designs** · Contacto: `info@childlyfe.com`.
  - Ficha oficial: `https://childlyfe.com/libros/el-misterio-del-reloj-de-ceniciento` · Metodología: `https://childlyfe.com/metodologia/`.
  - **Tapa blanda** (17,90 €): ASIN `B0HWY4BL8S` · ISBN-13 `9798153742373`.
  - **Tapa dura** (21,99 €): ASIN `B0HWY17RQD` · ISBN-13 `9798146088778`.
  - **eBook Kindle** (4,99 $ USD): ASIN `B0HTRZZ2PF`.
  - **Serie oficial en Amazon**: ASIN `B0HWMMQXP8` (Amazon.es y Amazon.com).
- **Contenido indexable y GEO en el portal (`src/portal/PortalApp.tsx`)**: añadidos los 3 formatos oficiales con enlaces a Amazon.es y Amazon.com, enlace a la ficha oficial en `childlyfe.com`, «Lo más destacado», **Nota Pedagógica · Dirección Docente ChildLyfe** (3.º–6.º Primaria y 1.º ESO) y sección **Preguntas frecuentes (FAQ)** con `<details>`/`<summary>` sincronizada con `FAQPage`.
- **Protección de menores (YMYL)**: aviso explícito «Solo para padres, madres o tutores legales (mayores de 14 años)» y enlace a `/privacidad/` en `NewsletterModal.tsx`; `/privacidad/index.html` actualizada con Zero-Data Kids, base jurídica RGPD/LOPDGDD y sin Google Fonts.
- **Página `404.html`**: creada e incluida en el build MPA (`dist/404.html`).
- **`public/llms.txt`**: actualizado con todos los formatos, ISBN-13, ASIN, enlaces y enfoque pedagógico.

### Pendiente solo de acciones manuales externas
1. Subir `dist/` a `https://cronicas-del-enigma.childlyfe.com/` y verificar `robots.txt`, `sitemap.xml`, `llms.txt`, `/privacidad/` y `404.html`.
2. Configurar en el panel del hosting (Hostinger): HTTPS + HSTS, página de error `404.html` y cabeceras `Referrer-Policy`, `X-Content-Type-Options` y CSP (ya no hace falta permitir `fonts.googleapis.com` ni `fonts.gstatic.com`, solo `tally.so`).
3. Publicar en Hostinger las páginas de `childlyfe.com/libros/el-misterio-del-reloj-de-ceniciento` y `childlyfe.com/metodologia/` (y corregir en tu copia local el enlace `http://localhost:4321/metodologia/` a `https://childlyfe.com/metodologia/`).
4. Dar de alta/validar en Google Search Console, Bing Webmaster Tools, Rich Results Test y depuradores de OG/WhatsApp.
5. Revisar los términos de Tally sobre ocultar su marca en el plan actual (`tally-branding-mask`), y añadir aviso de privacidad/edad dentro del propio formulario en Tally.
6. Completar la estrategia de Amazon KDP (A+ Content, Author Central, Goodreads, Google Books, reseñas honestas y Amazon Ads).
