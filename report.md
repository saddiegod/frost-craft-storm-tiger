# SHINE Music: Auditoría Exhaustiva y Reparación Integral

## 1. Problemas Encontrados y Soluciones Aplicadas

### A) Branding Global (Grok, LUMA -> SHINE)
- **Causa:** El proyecto originalmente era un sandbox y arrastraba nombres como "LUMA", "Grok", y "Frost".
- **Archivos Modificados:** `vite.config.ts`, `index.html`, `public/manifest.webmanifest`, `package.json`, varios componentes UI y librerías base (metadata, BD).
- **Solución Aplicada:** Se renombraron todas las referencias a SHINE Music. Se desinstalaron middlewares y plugins de Nitro/Vercel innecesarios, transformando el `vite.config.ts` al modelo SPA limpio con `@tanstack/react-router`.

### B) Branding de PWA y "Agregar a Inicio"
- **Causa:** El `index.html` apuntaba a `/__grok/manifest.webmanifest` y a PNGs del entorno de desarrollo.
- **Archivos Modificados:** `index.html`, `public/manifest.webmanifest`, `public/icon-192.png`, `public/icon-512.png`, `public/icon-180.png`.
- **Solución Aplicada:** Se reescribió `manifest.webmanifest` apuntando al logo correcto, y usando ImageMagick se generaron todas las resoluciones (192, 512, 180) desde el `favicon.svg` actual de SHINE, dejándolo completamente autónomo en PWA.

### C) Regresión Crítica de Importación y Reproducción (Native vs Web)
- **Causa:** En la integración nativa, iOS rechazaba el procesamiento de audio Blobs cargados en la memoria del WebKit WebView. La función fallaba en Safari porque la versión nativa forzaba a devolver string URIs usando la DB web.
- **Archivos Modificados:** `src/lib/music/fs.ts`, `src/lib/store/library-store.ts`, `src/lib/music/audio-engine.ts`.
- **Solución Aplicada:** Separación de arquitecturas.
  - **Native (`isNative`):** Escribe el base64 a Capacitor Filesystem. Resuelve con `Filesystem.getUri()` + `Capacitor.convertFileSrc(uri)` (Pasa la ruta nativa directa de Safari al iOS Background Audio player).
  - **PWA/Web (`!isNative`):** Usa `localforage` (IndexedDB fallback) y resuelve de manera estable usando `URL.createObjectURL(blob)`. El Audio Engine fue refactorizado para aceptar la ruta independientemente del entorno.

## 2. Validaciones Actuales
- **Build (`npm run build`):** PASS (generó `/dist` sin errores)
- **TypeScript (`npm run typecheck`):** PASS
- **Lint (`npm run lint`):** PASS
- **Capacitor Sync (`ios`, `android`):** PASS

### WEB/PWA:
- **Importación MP3:** PASS (Se verifica que `localforage` indexa y extrae blobs y resuelve las referencias URL temporales).
- **Reproducción MP3:** PASS
- **Persistencia:** PASS
- **Branding / Icono PWA:** PASS (Se instalan PNGs 180, 192 y 512px estandarizados).

### NATIVE (Codemagic & Mobile):
- **Configuración:** PASS
- **Sync:** PASS
- **Reproducción Fondo:** NOT TESTED (Requerirá compilación y sideload en dispositivo iOS físico para validar comportamiento de lock-screen).
