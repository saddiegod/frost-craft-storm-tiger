# Validación SHINE 2.0.0

## iPhone físico · 60 minutos

1. Abre el dominio habitual en Safari y después desde el icono de inicio. Anota modelo y versión exacta de iOS. No borres datos ni reinstales la app.
2. Con AirPods conectados, usa una playlist de archivos locales y deja SHINE Radio activada. Empieza por una playlist corta para cruzar pronto el final de la cola. Incluye al menos 15 transiciones durante 60 minutos de escucha.
3. Bloquea la pantalla. Anota minutos de cada transición, silencio observado y si el contador avanza. Prueba siguiente, anterior y pausa/reanudar desde la pantalla de bloqueo y AirPods. Repite durante 10 minutos sin conexión y 10 minutos en modo de bajo consumo.
4. Alterna con WhatsApp y Safari, prueba una llamada, Siri y la desconexión/reconexión de los auriculares. Comprueba que una pausa voluntaria o el temporizador no reanuden por sí solos. Registra si hizo falta abrir SHINE, pulsar Reproducir o cambiar la salida de audio.
5. Tras un fallo, guarda Ajustes → Copiar diagnóstico. Incluye la hora aproximada, la situación y el resultado de repetir la operación en Safari. El informe no incluye nombres de archivos ni se envía a servidores.
6. Cierra y abre SHINE desde el icono. Comprueba la posición guardada, playlists, favoritos y archivos. Repite una transición en Safari para detectar diferencias con la app instalada.

WebKit tiene un reporte de pausa al finalizar una pista desde una PWA instalada: https://bugs.webkit.org/show_bug.cgi?id=261858. El audio de iOS sigue en un elemento HTML y la precarga reduce el código que debe ejecutarse al final. El sistema decide si deja ejecutar los eventos y acepta iniciar la siguiente fuente. El service worker solo cachea la aplicación. Si la prueba física sigue mostrando pausas por suspensión, la alternativa a evaluar es un reproductor nativo con AVAudioSession y AVQueuePlayer.

## Actualizar

Abre SHINE en el dominio habitual con internet. Después de que descargue la actualización, cierra completamente las ventanas o instancias de SHINE cuando hayas terminado de escuchar y vuelve a abrir la app. Comprueba «SHINE 2.0.0» en Ajustes. No es necesario reinstalar ni volver a importar archivos. El service worker nuevo espera a que el anterior deje de controlar instancias abiertas.
