# Las Crónicas del Enigma — El Misterio del Reloj de Ceniciento

Portal web interactivo de **Las Crónicas del Enigma** (ChildLyfe) y aventura gráfica completa del Libro 1: **El Misterio del Reloj de Ceniciento**.

## Estructura de rutas (Multi-Page App)

- `/` (`index.html` -> `dist/index.html`): Página principal de elección de libro de **Las Crónicas del Enigma** (`https://cronicas-del-enigma.childlyfe.com`).
- `/el-misterio-del-reloj-de-ceniciento/` (`el-misterio-del-reloj-de-ceniciento/index.html` -> `dist/el-misterio-del-reloj-de-ceniciento/index.html`): Aventura gráfica interactiva completa de **El Misterio del Reloj de Ceniciento** (`https://cronicas-del-enigma.childlyfe.com/el-misterio-del-reloj-de-ceniciento`), con desbloqueo de misiones mediante códigos QR con parámetro opaco `?sello=<clave>` (verificado por hash SHA-256).

## Requisitos

- Node.js
- **pnpm** (este proyecto utiliza exclusivamente `pnpm`; no usar `npm` ni `npx`)

## Desarrollo local

```bash
pnpm install
pnpm dev
```

## Compilación y despliegue

```bash
pnpm lint
pnpm build
```

Al ejecutar `pnpm build`, Vite genera la carpeta `dist/` lista para subir directamente a la raíz del subdominio `https://cronicas-del-enigma.childlyfe.com`.

## Documentación para continuar el desarrollo

- [AGENTS.md](./AGENTS.md): Reglas estrictas para agentes de desarrollo (`pnpm`, MPA, seguridad QR, build).
- [docs/CONTINUAR_DESARROLLO.md](./docs/CONTINUAR_DESARROLLO.md): Guía completa de arquitectura, sistema de QR, cómo añadir nuevos libros y prompt para retomar el proyecto.
