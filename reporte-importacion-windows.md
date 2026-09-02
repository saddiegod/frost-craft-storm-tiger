### Informe de Resolución: Exclusión de MP3s en la validación (Windows)

#### Causa Raíz
El selector de archivos nativo de Windows (y de otros navegadores bajo ciertas configuraciones de sistema operativo) a veces devuelve archivos con el atributo `.type` de tipo `undefined` o sencillamente como una cadena vacía (`""`) cuando el sistema no tiene registrado correctamente el tipo MIME asociado a la extensión (ej. `.mp3`).

#### Por qué el MP3 era descartado
Al recibir un `file.type` vacío (`""`) o `undefined`, la validación en `library-store.ts` (`file.type.startsWith("audio")`) fallaba en dos vías:
1. Si `.type` era `undefined`, lanzar `.startsWith` causaba un TypeError (que era enmascarado por la cadena de promesas).
2. Si `.type` era un string vacío `""` o un MIME genérico como `application/octet-stream`, `.startsWith("audio")` arrojaba `false`, por lo que el `.filter` lo descartaba limpiamente.
Al haber descartado el o los únicos archivos seleccionados, el array resultante quedaba vacío y se presentaba al usuario el `toast` original: "No se encontraron archivos de audio", truncando la inserción antes incluso de intentar leer metadata.

#### Cambio Realizado
Se reescribió la lógica del filtro de archivos en `importFiles` (`library-store.ts`) para hacerlo seguro y tolerante con los MIME Types.
- Se agregó validación de tipo en el guard principal: `typeof file.type === "string"`.
- Se flexibilizó la inclusión del archivo comprobando de forma secundaria la extensión si el `.type` falla en iniciar con `"audio/"`. El check `/\.(mp3|m4a|aac|flac|wav|ogg|opus|aiff|aif)$/i.test(file.name || "")` acepta el archivo sin comprometer la seguridad ni requerir metadata.

#### Archivos Modificados
- `src/lib/store/library-store.ts`

#### Tests Realizados
Se inyectaron pruebas específicas de unidad y de validación que confirmaron que:
- MP3 con MIME `audio/mpeg` es aceptado.
- MP3 con MIME vacío `""` es aceptado (resuelto mediante su extensión).
- MP3 con extensiones no convencionales (e.g. `song.Mp3`) es aceptado.
- Archivos aleatorios no soportados (ej. `document.pdf`) son descartados correctamente y el trigger "No se encontraron archivos" actúa sólo cuando corresponde.
- (Añadido en paso anterior): un archivo .mp3 sin o con mala metadata pasa la etapa del filtro y su importación continúa extrayendo las tags posibles y delegando título al `fromFileName` de `metadata.ts`.

#### Resultado del Build
El `typecheck`, el `lint`, y el test automatizado pasaron satisfactoriamente. El script de Node arrojó una compilación `vite build` y Nitro `v2026-09-02` completada (con `0` errors) en `< 1.5s`.

#### Cómo probarlo manualmente
1. Abrir el localhost provisto `http://localhost:8080/`.
2. Presionar **Añadir música**.
3. Seleccionar "Todos los archivos" o simplemente elegir un `.mp3` que antes fallaba.
4. Observar que el PWA comienza la barra de progreso (ya no interrumpe y avisa "No se encontraron archivos de audio") y la pista emerge correctamente en la Biblioteca bajo su propio Metadata o bajo "Artista desconocido" / Título del archivo si las ID3Tags fallaron.
