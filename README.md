# SHINE

SHINE es un reproductor de música local para iPhone y escritorio. Importa tus archivos, crea listas de reproducción y escucha sin conexión. Los archivos, las portadas, el historial y los marcadores se guardan en IndexedDB del dispositivo. No hay cuentas ni servidor de música. En Videos puedes importar archivos, usar ventana flotante o reproducir solo su pista de audio. PiP y la reproducción con pantalla bloqueada dependen del sistema y del formato del video.

**[Abrir SHINE](https://shine-music-diego.dominguezdiego2004.chatgpt.site/)**

En iPhone, abre el enlace en Safari y usa Compartir → Agregar a inicio. Después de la primera carga con internet, el service worker guarda los archivos de la aplicación para abrirla sin conexión. Cada navegador y dominio tiene su propia biblioteca. Guarda los archivos originales si piensas cambiar de dominio o dispositivo.

## Desarrollo

Usa Node.js 24 y npm.

```sh
npm ci
npm run dev
npm run typecheck
npm run lint
npm test
npm run build
```

Vite genera el sitio estático en `dist/`. Para probar la compilación local, ejecuta `npm exec vite preview`. La instalación y el modo sin conexión requieren HTTPS o localhost.

## Publicación automática desde GitHub

- **Vercel.** Importa este repositorio y selecciona la rama que vaya a producción. El archivo `vercel.json` configura Vite, `npm run build` y la salida `dist`. Vercel vuelve a publicar con cada push a esa rama.
- **Cloudflare Pages.** Conecta el repositorio, selecciona la rama de producción y configura `npm run build`, directorio `dist` y `NODE_VERSION=24`. Publica usando el enlace `.pages.dev`.
- **Subdominio.** Agrega `shine.midominio.com` al proyecto en Domains (Vercel) o Custom domains (Cloudflare Pages) y crea el registro DNS que indique el proveedor. Abre el dominio por HTTPS antes de instalar. Una biblioteca importada en otro dominio no migra automáticamente.

## Compatibilidad

Safari decide qué controles aparecen en la pantalla de bloqueo y puede suspender la app web en segundo plano. SHINE usa un elemento de audio directo en iOS para favorecer la reproducción en segundo plano. La forma de onda se genera localmente para las pistas compatibles de hasta diez minutos y 24 MB. El control de progreso sigue funcionando sin forma de onda.

La transición por superposición se puede activar en Ajustes en navegadores con Web Audio compatibles. iOS usa el reproductor directo. No se garantiza la reproducción gapless sin superposición.

El módulo WebRTC experimental carece de interfaz y requiere un servicio de señalización. «Escuchar juntos» no está activo. Exponerlo requeriría una pista disponible localmente en ambos dispositivos y una decisión sobre dónde operar el servicio de señalización.
