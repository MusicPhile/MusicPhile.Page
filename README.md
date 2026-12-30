# MusicPhile.Page

Landing page de **Musicphile**: un cliente nativo, ligero y no oficial de YouTube Music para macOS. Está hecha con HTML, CSS y JavaScript sin frameworks y está lista para publicar en **Cloudflare Workers con static assets**.

## Contenido del proyecto

- `public/` → todo lo que se publica: `index.html`, `styles.css`, `main.js`, `404.html`, `robots.txt`, `site.webmanifest`, `_headers`, el icono, la captura, el favicon y la imagen Open Graph (`og.png`).
- `wrangler.jsonc` → configuración de Cloudflare Workers (assets estáticos desde `./public`, sin Worker script).
- `Icon.webp` y `main.webp` (raíz) → originales intactos. En `public/` hay copias idénticas; los derivados (`favicon-*.png`, `apple-touch-icon.png`, `og.png`) se generaron a partir de ellos sin deformarlos.

## Ver en local

**Opción 1 — servidor estático (recomendado).** Desde la raíz del proyecto:

```bash
python3 -m http.server 4173 --directory public
```

Abre <http://localhost:4173> en el navegador.

**Opción 2 — abrir el archivo directamente.** Haz doble clic en `public/index.html`. Funciona sin servidor (el botón de copiar usa un método alternativo si el portapapeles del navegador no está disponible).

**Opción 3 — previsualizar con el entorno de Workers** (requiere Node.js 20 o superior):

```bash
npx wrangler dev
```

Abre <http://localhost:8787>. Así se aplican también las cabeceras de `public/_headers` y la página 404 personalizada, igual que en producción.

## Antes de publicar

La página todavía no tiene dominio propio, así que las etiquetas Open Graph usan el dominio de ejemplo `https://musicphile.example`. Antes de publicar:

1. Busca `musicphile.example` en `public/index.html` y sustitúyelo por tu dominio real (aparece en `og:url`, `og:image` y `twitter:image`).
2. Opcional: añade `<link rel="canonical" href="https://tu-dominio/">` en el `<head>` (hay un comentario en el lugar indicado).
3. Opcional: añade `Sitemap: https://tu-dominio/sitemap.xml` en `public/robots.txt` si creas un sitemap.

## Publicar en Cloudflare Workers (static assets)

Requisitos: una cuenta de Cloudflare (el plan gratuito sirve) y Node.js 20 o superior.

1. Instala Wrangler o usa `npx` en los pasos siguientes:

   ```bash
   npm install -g wrangler
   ```

2. Inicia sesión en Cloudflare (se abre el navegador):

   ```bash
   wrangler login
   ```

3. Desde la raíz del proyecto, comprueba la configuración sin publicar nada:

   ```bash
   wrangler deploy --dry-run
   ```

4. Publica:

   ```bash
   wrangler deploy
   ```

   Wrangler sube el contenido de `public/` como assets estáticos y muestra la URL pública, del estilo `https://musicphile.<tu-subdominio>.workers.dev`. No se despliega ningún Worker script: solo archivos estáticos, con `_headers` y `404.html` incluidos.

5. Opcional: conecta un dominio propio en Cloudflare Dashboard → **Workers & Pages** → `musicphile` → **Settings** → **Domains & Routes** → **Add custom domain**.

Notas:

- Si el nombre `musicphile` ya está ocupado en tu cuenta de Cloudflare, cambia `"name"` en `wrangler.jsonc`.
- Para volver a publicar cambios: `wrangler deploy` (o `npx wrangler deploy`).
- `public/_headers` aplica una Content-Security-Policy y cabeceras de seguridad. Si algún día añades recursos externos (fuentes, analítica, vídeos), tendrás que ampliar la CSP.
- `wrangler.jsonc` usa `not_found_handling: "404-page"`: cualquier ruta inexistente devuelve `public/404.html` con estado 404.

## Comprobaciones realizadas

- **Lighthouse** (Chrome headless contra el servidor local): móvil **100 / 100 / 100 / 100** (el rendimiento móvil osciló entre 99 y 100 según la pasada) y escritorio **100 / 100 / 100 / 100** en rendimiento, accesibilidad, buenas prácticas y SEO.
- Revisada visualmente a 1440, 1024, 768, 390 y 320 px, sin desbordamiento horizontal.
- **axe-core**: 0 violaciones en escritorio y móvil; navegación completa por teclado y foco visible.
- `prefers-reduced-motion`: sin animaciones ni movimiento; todo el contenido visible.
- Sin JavaScript: todo el contenido sigue visible y los enlaces funcionan.
- Botón de copiar probado con la API del portapapeles y con el método alternativo; el comando copiado es exactamente `xattr -dr com.apple.quarantine /Applications/MusicPhile.app`.
- `wrangler deploy --dry-run` y `wrangler dev` (Wrangler 4.177): configuración válida, cabeceras CSP aplicadas, 404 personalizada y tipos de contenido correctos.

No se ha publicado nada: el despliegue lo haces tú con el paso 4.
