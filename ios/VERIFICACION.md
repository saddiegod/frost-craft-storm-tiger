# Auditoría y verificación

La rama de iOS se basa en `main` (`4d622b2`). La versión web usa React, TanStack, Vite, Zustand e IndexedDB. Su biblioteca, favoritos, playlists y búsqueda son locales. El motor conecta un elemento HTML Audio a Web Audio, y usa Media Session cuando el navegador lo permite. La inicialización y los comandos de audio quedan sujetos al ciclo de vida de WebKit. También existen pistas generadas de demostración e interfaces futuras sin implementación de exportación o sincronización. El archivo `src/lib/music/fs.ts` contiene un intento aislado de integrar Capacitor y localForage, que no figuran entre las dependencias declaradas. No existe en la base un proyecto Xcode listo para firmar. Al comprobar la base web, la instalación de dependencias terminó, pero `npm run typecheck` encontró módulos sin resolver (Capacitor, localForage y `scripts/migration-plan.mjs`) y `npm run build` falló porque la configuración de Vite busca un `index.html` ausente. Esos problemas pertenecen al árbol web. La aplicación iOS compila sin Node, Grok, Vercel ni esas dependencias.

La app iOS vive en `ios/`. SwiftUI conserva la organización y los flujos del reproductor con interfaz propia. AVPlayer lee del disco local, con modo de fondo de audio, AVAudioSession en modo playback y comandos y metadatos de MediaPlayer. Los archivos se copian a disco, se analizan por separado y el catálogo se guarda de manera atómica. Las carátulas se reducen a 768 px y usan una caché con límite. El reloj de reproducción actualiza el deslizador y las letras sin invalidar la biblioteca a cada tick.

## Pruebas

- **Ejecutadas en Linux con Swift 6.2.3.** Siete pruebas del núcleo en configuración Release. Cubren persistencia en disco y reapertura, error de catálogo corrupto, borrado y limpieza, búsqueda, reconciliación de sesión, edición de cola, aleatorio, repetición y análisis LRC. Incluyen lectura de etiquetas y portadas FLAC. Las siete pasaron.
- **Perfil del catálogo en Linux.** Con 10.000 entradas sintéticas en Release, guardar tomó 97 ms y reabrir y buscar tomó 118 ms. El proceso alcanzó 34 MiB de RSS. La medición cubre índice y búsqueda, sin archivos de audio ni SwiftUI.
- **Validación estática.** Se comprobaron la sintaxis de Swift y los archivos de proyecto y configuración. Linux no tiene el SDK de iOS.
- **Automatización en macOS.** El workflow incluye un archivo Release para iPhone y pruebas de importación de audio WAV real, LRC, reapertura, restauración de posición, búsqueda por tiempo, eliminación y rechazo de duplicados y archivos inválidos, inicio de reproducción, avance automático y temporizador al fin de pista. Usa además un MP3 de prueba con etiquetas ID3 y portada incorporada. El resultado y los artefactos se consultan en [GitHub Actions](https://github.com/saddiegod/frost-craft-storm-tiger/actions/workflows/shine-ios.yml).

## Pruebas pendientes en un iPhone físico

- Importar MP3, M4A, FLAC y LRC desde En mi iPhone y un proveedor de Archivos. Reabrir en modo avión, confirmar biblioteca y posición.
- Reproducir con AirPods durante varios cambios de pista con pantalla bloqueada. Confirmar portada, título, artista, pausa, avance, retroceso y barra de posición en el Centro de control.
- Recibir una llamada y comprobar pausa. Confirmar reanudación únicamente cuando iOS la autorice. Desconectar los AirPods y comprobar que el audio no salte al altavoz.
- Probar temporizador en segundo plano, falta de espacio y biblioteca grande. Medir memoria y CPU con Instruments. Comprobar interfaz, VoiceOver y tamaños de texto en un iPhone pequeño y uno grande.
