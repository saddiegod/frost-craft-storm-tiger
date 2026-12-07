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

## Medición en Chromium de escritorio

Vista de 390 × 844; MP3 sintéticos; mismo navegador y equipo. Una ejecución por tamaño. Tiempos en milisegundos, de la versión anterior a SHINE 2.0.

| Pistas | Abrir Biblioteca | Buscar | Abrir playlist | Toque a `playing` | Fin a siguiente `playing` |
|---:|---:|---:|---:|---:|---:|
| 100 | 109 → 136 | 87 → 93 | 117 → 138 | 79 → 32 | 21 → 13 |
| 500 | 374 → 158 | 84 → 112 | 114 → 132 | 51 → 29 | 18 → 12 |
| 1,000 | 744 → 294 | 117 → 145 | 123 → 131 | 59 → 34 | 24 → 13 |

Inicio con contexto nuevo: 108 → 90 ms. Inicio sin conexión con caché: 71 → 66 ms. `playing` indica que el navegador inició la reproducción; no mide latencia acústica ni el avance con la pantalla bloqueada. No se midieron consumo de batería ni picos de memoria en un iPhone.

Casos comprobados: 30 pistas consecutivas y Radio al terminar la playlist, fin de álbum, un solo archivo, salto de archivo dañado, cambios rápidos, pausa voluntaria, temporizador al final, restauración en pausa, importación de 15 MP3, cambio a MP4, y actualización con el mismo IndexedDB seguida de apertura y reproducción sin conexión.
