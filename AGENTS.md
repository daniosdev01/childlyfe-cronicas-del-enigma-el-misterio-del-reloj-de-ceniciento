# AGENTS.md — Instrucciones para Agentes de Desarrollo

Este repositorio contiene el portal **Las Crónicas del Enigma** (`https://cronicas-del-enigma.childlyfe.com`) y la aventura gráfica interactiva del Libro 1 (**El Misterio del Reloj de Ceniciento**) en `/el-misterio-del-reloj-de-ceniciento/`.

## Reglas obligatorias del proyecto

1. **Gestor de paquetes: solo `pnpm`**
   - **NUNCA** usar `npm`, `npx` ni `bun`.
   - En Windows PowerShell, si `pnpm` falla por `ExecutionPolicy`, usar `pnpm.cmd` (por ejemplo: `pnpm.cmd install`, `pnpm.cmd run build`, `pnpm.cmd exec tsx ...`).
   - No eliminar `pnpm-lock.yaml` ni `pnpm-workspace.yaml` (este último autoriza `allowBuilds` para `@google/genai`, `esbuild` y `protobufjs` en pnpm 11).

2. **Arquitectura Multi-Page App (MPA) en Vite**
   - El servidor de producción es **hosting estático** donde se sube directamente la carpeta `dist/`. No asumir reglas de reescritura SPA.
   - `index.html` → `src/portal/main.tsx` → `src/portal/PortalApp.tsx` (`/` — selector de libros).
   - `el-misterio-del-reloj-de-ceniciento/index.html` → `src/main.tsx` → `src/App.tsx` (`/el-misterio-del-reloj-de-ceniciento/` — juego completo).
   - Cualquier nueva ruta/libro debe añadirse como nuevo `input` en `vite.config.ts` (`build.rollupOptions.input`).

3. **Seguridad de los códigos QR (`?sello=`)**
   - El desbloqueo de misiones usa `?sello=<clave_opaca>` validado mediante hash SHA-256 con sal en `src/game/logic.ts` (`hashMissionSeal` y `MISSION_SEAL_HASH_MAP`).
   - **NUNCA** reintroducir parámetros predecibles (`?mision=1..6`).
   - **NUNCA** escribir las claves opacas en texto plano dentro de `src/`, `public/`, `README.md` ni ningún fichero rastreado por Git.
   - La carpeta `qr-codes/` contiene las claves y los QR imprimibles y está excluida en `.gitignore`. **No** eliminar esa regla de `.gitignore`.

4. **Assets y estilos**
   - Las imágenes en `src/assets/images/` se referencian con rutas absolutas desde raíz (`/src/assets/images/...`) en `src/game/assets.ts` y se copian a `dist/src/assets/` mediante el plugin `copy-unbundled-src-assets` de `vite.config.ts`. No eliminar ese plugin.
   - En `src/index.css`, `body[data-page="portal"]` permite scroll vertical y `body[data-page="game"]` bloquea el viewport (`overflow: hidden; height: 100%`). Mantener `data-page` en cada HTML.
   - Los favicons (`favicon.svg`, `favicon-32x32.png`, `favicon-192x192.png`, `apple-touch-icon.png`) viven en `public/` y deben enlazarse en todos los `index.html`.

5. **Verificación obligatoria antes de terminar cualquier cambio**
   ```powershell
   pnpm.cmd run lint
   pnpm.cmd exec tsx --test src/game/logic.test.ts
   pnpm.cmd run build
   ```
   Confirmar que `dist/index.html`, `dist/el-misterio-del-reloj-de-ceniciento/index.html`, `dist/assets/`, `dist/src/assets/images/` y los favicons se generan sin errores.

6. **Repositorio y despliegue**
   - Repo remoto: `https://github.com/daniosdev01/childlyfe-cronicas-del-enigma-el-misterio-del-reloj-de-ceniciento` (rama `main`).
   - Para desplegar en producción, el usuario sube el contenido de `dist/` a la raíz de `https://cronicas-del-enigma.childlyfe.com`.
