# Guía de Arquitectura y Continuación de Desarrollo

Documentación técnica completa para retomar el desarrollo sobre **Las Crónicas del Enigma** (`https://cronicas-del-enigma.childlyfe.com`) en cualquier momento.

---

## 1. Visión general y despliegue

- **Dominio principal (`/`)**: Portal de elección de libro (**Las Crónicas del Enigma · ChildLyfe**).
- **Ruta del Libro 1 (`/el-misterio-del-reloj-de-ceniciento/`)**: Aventura gráfica interactiva completa de *El Misterio del Reloj de Ceniciento*.
- **Modo de despliegue**: Compilación estática en `dist/` mediante Vite MPA (`build.rollupOptions.input`). Solo hay que subir el contenido de `dist/` a la raíz del subdominio `https://cronicas-del-enigma.childlyfe.com`.

---

## 2. Estructura de carpetas y archivos clave

```text
├── AGENTS.md                                      # Reglas e instrucciones rápidas para agentes IA
├── README.md                                      # Resumen del proyecto y comandos pnpm
├── package.json                                   # Scripts y dependencias (solo pnpm)
├── pnpm-lock.yaml                                 # Lockfile de pnpm
├── pnpm-workspace.yaml                            # allowBuilds para dependencias nativas en pnpm 11
├── vite.config.ts                                 # Config MPA, redirect dev/preview y copia de src/assets
├── index.html                                     # Entrada HTML del portal (/)
├── el-misterio-del-reloj-de-ceniciento/
│   └── index.html                                 # Entrada HTML del Libro 1
├── public/
│   ├── favicon.svg                                # Favicon vectorial (sello victoriano + cerradura)
│   ├── favicon-32x32.png
│   ├── favicon-192x192.png
│   └── apple-touch-icon.png
├── qr-codes/                                      # (IGNORADA EN GIT) PNG/SVG de los 6 QR + CLAVES-Y-URLS.txt
├── docs/
│   └── CONTINUAR_DESARROLLO.md                    # Esta guía
└── src/
    ├── index.css                                  # Estilos globales, tema pergamino/latón/burdeos y reglas portal vs game
    ├── main.tsx                                   # Bootstrap React del Libro 1
    ├── App.tsx                                    # Shell principal del juego, diálogos, QR scan, modales y estado
    ├── portal/
    │   ├── main.tsx                               # Bootstrap React del portal (/)
    │   └── PortalApp.tsx                          # Catálogo de libros, lectura de progreso y tarjetas
    ├── game/
    │   ├── types.ts                               # Tipos TypeScript (MissionId, SaveProgress, MissionConfig, etc.)
    │   ├── missions.ts                            # Datos de las 6 misiones, coordenadas, diálogos, pistas y monedas
    │   ├── logic.ts                               # Validadores de puzles, hash SHA-256 de ?sello=, persistencia y progreso
    │   ├── logic.test.ts                          # Suite de 14 tests unitarios (node:test vía tsx)
    │   ├── assets.ts                              # Mapa GAME_ASSETS y recorte transparente de sprites en Canvas
    │   └── audio.ts                               # Motor de efectos de sonido (Web Audio API)
    └── components/
        ├── TitleScreen.tsx                        # Portada del Libro 1 (con enlace de vuelta a /)
        ├── OakhavenCanvas.tsx                     # Lienzo interactivo del mapa y escenas
        ├── DialogueBox.tsx                        # Caja de diálogos Leo / Samu
        ├── PuzzleDock.tsx                         # Panel inferior de pistas/acción
        ├── PuzzleModal.tsx                        # Contenedor modal de puzles
        ├── RewardModal.tsx                        # Recompensa al resolver misión
        ├── FinaleModal.tsx                        # Pantalla final 6/6
        ├── NewsletterModal.tsx                    # Puerta de suscripción antes de jugar
        ├── TallyEmbedForm.tsx                     # Integración con Tally (formId: dbdxXo)
        ├── Portraits.tsx                          # Retratos e iconos del sello/monedas
        └── puzzles/                               # Los 6 minijuegos (Puzzle1Clock .. Puzzle6Emblems)
```

---

## 3. Cómo funciona el sistema de QR y desbloqueo de misiones

1. **Parámetro URL opaco**: Cada QR del libro físico apunta a:
   `https://cronicas-del-enigma.childlyfe.com/el-misterio-del-reloj-de-ceniciento/?sello=<CLAVE_DE_12_CHARS>`
2. **Validación sin exponer secretos**:
   - `parseUrlMissionParam(search)` en `src/game/logic.ts` extrae `sello`, calcula `sha256(MISSION_SEAL_SALT + token).slice(0, 32)` en el cliente (`hashMissionSeal`) y busca el hash en `MISSION_SEAL_HASH_MAP`.
   - Las claves originales **no** están en el código fuente; viven únicamente en `qr-codes/CLAVES-Y-URLS.txt` (excluido de Git).
3. **Limpieza de URL**: Al entrar con un `?sello=` válido, `src/App.tsx` lo registra en `scannedMissions` (guardado en `localStorage` bajo `cronicas_enigma_reloj_ceniciento_v1`) y limpia la barra de direcciones con `window.history.replaceState`.
4. **Progresión secuencial + QR (`isMissionAvailable`)**:
   - Para abrir la Misión `N`, debe estar en `scannedMissions` **y** (si `N > 1`) la Misión `N - 1` debe estar en `solvedMissions`.
   - Si el lector escanea un QR futuro antes de tiempo, el escaneo queda guardado pero Leo le indica qué misión previa debe completar primero.

---

## 4. Cómo añadir un nuevo libro (ej. Libro 2)

Cuando quieras publicar el segundo libro en `https://cronicas-del-enigma.childlyfe.com/<slug-libro-2>/`:

1. **Crear entrada HTML**: `<slug-libro-2>/index.html` con `<body data-page="game">`, los enlaces al favicon de `/favicon.*` y un script de entrada propio (ej. `/src/libro2/main.tsx`).
2. **Registrar el endpoint en Vite**: Añadir la nueva entrada en `build.rollupOptions.input` dentro de `vite.config.ts` (y añadir redirección sin barra final en `redirect-book-subpath` si se desea).
3. **Aislar `localStorage`**: Usar una nueva clave en `SAVE_STORAGE_KEY` (ej. `cronicas_enigma_<libro2>_v1`) para no mezclar el progreso con el Libro 1.
4. **Activar la tarjeta en el portal**: Editar `BOOKS` en `src/portal/PortalApp.tsx`, cambiando `available: true`, añadiendo `href: '/<slug-libro-2>/'`, imagen de portada y lectura de progreso.
5. **Generar nuevas claves y QR**: Usar un `SALT` propio para el Libro 2, generar nuevas claves aleatorias de 12 caracteres, guardar solo sus hashes SHA-256 en el código y generar sus QR en `qr-codes/` (sin subirlos a Git).

---

## 5. Comandos habituales (siempre con `pnpm`)

```powershell
# Instalar dependencias
pnpm.cmd install

# Servidor local de desarrollo (portal en / y juego en /el-misterio-del-reloj-de-ceniciento/)
pnpm.cmd run dev

# Comprobación de tipos TypeScript
pnpm.cmd run lint

# Tests unitarios de lógica y seguridad QR
pnpm.cmd exec tsx --test src/game/logic.test.ts

# Compilar carpeta dist/ para subir a producción
pnpm.cmd run build

# Previsualizar dist/ localmente
pnpm.cmd run preview
```

---

## 6. Prompt recomendado para retomar el proyecto en una nueva conversación

Si abres un nuevo chat con Antigravity (o cualquier otro agente) para seguir desarrollando, puedes copiar y adaptar este mensaje:

> Lee `AGENTS.md` y `docs/CONTINUAR_DESARROLLO.md`. Vamos a continuar el desarrollo de **Las Crónicas del Enigma** (`https://cronicas-del-enigma.childlyfe.com`) usando exclusivamente `pnpm` (`pnpm.cmd` en Windows). Mantén intacto el sistema de hashes `?sello=` y la estructura MPA para subir `dist/`. Hoy quiero hacer lo siguiente: [describe aquí tu nueva tarea].
