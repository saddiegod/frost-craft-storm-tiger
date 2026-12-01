# SHINE Music para iPhone

Reproductor local gratuito para iPhone con iOS 17 o posterior. Importa desde Archivos, organiza la biblioteca y reproduce sin conexión. No necesita cuenta ni backend. La app guarda sus propias copias en Application Support y las excluye de las copias de seguridad. Conserva los originales en Archivos.

## Instalar desde Windows para uso personal

1. En [GitHub Actions](https://github.com/saddiegod/frost-craft-storm-tiger/actions/workflows/shine-ios.yml?query=branch%3Adevelopment%2Fshine-ios), abre una ejecución que haya publicado **SHINE-IPA-unsigned**, descarga el ZIP y extrae `SHINE.ipa`.
2. Instala [Sideloadly](https://sideloadly.io/) y los componentes de Apple para Windows que indica su sitio. Conecta el iPhone por USB, abre el IPA en Sideloadly y fírmalo con tu Cuenta de Apple desde esa aplicación. En el iPhone, confía en el perfil de desarrollador y activa **Modo de desarrollador** si iOS lo solicita.
3. Activa la renovación automática en Sideloadly. Con cuenta gratuita la firma dura siete días. La PC debe detectar el iPhone por USB o por Wi-Fi para renovarla antes de que caduque. Conserva la instalación y usa la misma cuenta e identificador al actualizar.

El IPA de GitHub se descarga en Windows para firmarlo e instalarlo. Safari no puede instalar ese archivo directamente en un iPhone de México. La firma de esta ruta se realiza en la PC, sin necesidad de Mac ni de compartir credenciales con el repositorio. Consulta la [guía de renovación de Sideloadly](https://sideloadly.io/faq).

## Otras formas de instalar

- **Probar gratis en tu iPhone.** Abre `Shine.xcodeproj` en Xcode en un Mac. En **SHINE → Signing & Capabilities**, elige tu Apple Account como equipo personal, conecta tu iPhone, selecciónalo como destino y pulsa **Run**. Habilita Developer Mode si el sistema lo solicita. Apple caduca el perfil del equipo personal a los siete días. Usa el mismo identificador y equipo al actualizar. Ejecutar de nuevo desde Xcode evita borrar la biblioteca al renovar la firma.
- **Compartir una beta.** TestFlight requiere Apple Developer Program y App Store Connect. Los amigos pueden instalar con una invitación de TestFlight. Cada compilación caduca a los 90 días. La primera distribución a testers externos puede requerir revisión beta.
- **Compartir sin pasar por la tienda pública.** Ad Hoc requiere el programa de pago, registrar los dispositivos elegidos y exportar un IPA firmado con el perfil correspondiente. Tiene aprovisionamiento con caducidad. No es una instalación universal por enlace.
- **Compartir a largo plazo con un enlace.** Solicita distribución no listada, sujeta a aprobación de Apple. Se instala por un enlace de App Store y requiere App Review. Es la opción que evita registrar cada iPhone y renovar builds beta cada 90 días.

La distribución alternativa regional de Apple no está disponible en México. Apple detalla las [regiones elegibles](https://support.apple.com/es-es/118110) y las condiciones del [equipo personal](https://developer.apple.com/help/account/basics/about-your-developer-account/), [TestFlight](https://developer.apple.com/testflight/), [Ad Hoc](https://developer.apple.com/help/account/devices/devices-overview/) y la [distribución no listada](https://developer.apple.com/support/unlisted-app-distribution/).

## Usar

1. En **Biblioteca**, pulsa **Importar desde Archivos** y elige tus canciones. Las copias idénticas se detectan por su contenido. Archivos de un proveedor en la nube pueden requerir conexión durante la importación.
2. Para letras, selecciona el audio y un archivo `.lrc` del mismo nombre juntos, o vincula el archivo desde el menú de una canción o desde **Letra**. Los LRC deben usar UTF-8 o UTF-16 y contener marcas de tiempo.
3. Reproduce cualquier canción y toca el minirreproductor para abrir las opciones de cola y temporizador. En **Ajustes → Gestionar canciones** puedes recuperar espacio eliminando las copias.
4. Los archivos originales y la biblioteca web anterior son independientes de esta biblioteca. Importa los archivos originales para empezar en iOS.

La importación admite extensiones MP3, M4A, AAC, FLAC, WAV, AIFF, CAF y contenedores MP4 sin video. AVFoundation valida el contenido. El soporte exacto de códecs y etiquetas depende del formato. Archivos con DRM, videos y contenedores no compatibles se rechazan. El ecualizador queda fuera de esta versión. La salida usa rutas de audio de iOS y necesita verificación en los dispositivos de destino.

## Compilar y verificar

La [automatización de iOS](https://github.com/saddiegod/frost-craft-storm-tiger/actions/workflows/shine-ios.yml) ejecuta el núcleo, archiva Release para iPhone, empaqueta un IPA sin firma para uso personal y ejecuta pruebas de integración del simulador. El IPA anterior requiere firmarse antes de que iOS lo abra. Para exportar un IPA firmado por Apple para distribución, archiva con un equipo autorizado en Xcode y usa **Organizer → Distribute App** con el método de distribución elegido.

```sh
swift test --package-path ios -c release
xcodebuild -project ios/Shine.xcodeproj -scheme SHINE -configuration Release \
  -destination 'generic/platform=iOS' -archivePath ./SHINE.xcarchive \
  CODE_SIGNING_ALLOWED=NO archive
```

Consulta [la auditoría y las pruebas](VERIFICACION.md).
