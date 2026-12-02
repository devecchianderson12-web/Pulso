# Pulso → Rust · Etapa 3: Avance

## Hitos 1 y 2 — base + puente (01/12/2026)

Hecho en `pulso-rs/`:

| Parte | Estado | Cómo se verificó |
|---|---|---|
| `settings.rs`: mismas claves que Electron, escritura atómica, migración desde `%APPDATA%\Pulso\settings.json` (solo lectura del original) | ✅ | Primer arranque: trajo tema Neumórfico, `barColor`, tamaño/posición, ícono. El archivo de Electron quedó intacto |
| `window.rs`: una WebView2, sin marco, sombra, tamaño/posición, maximizado, cerrar a bandeja, zoom, pantalla completa | ✅ código / ⏳ mouse | — |
| Barra de título dentro de la página (`web/titlebar.js`) con los 22 estilos de `shell.html` (se leen al compilar: una sola fuente) | ✅ | Captura: Violeta con los tres puntitos, igual a 2.13.3 |
| Puente `window.pulso` (`web/bridge.js`) + `page.js` sin cambios | ✅ | `options()`, `iconInfo()`, `updateState()` responden; temas, panel y animaciones de page.js activos |
| Cambio de tema **sin recargar WhatsApp** | ✅ | Marca en `window` antes y después del cambio: misma página. Ajustes guardados (`violet`, `#0d0b1e`) |
| IPC validado: capacidad solo para `web.whatsapp.com`, 21 comandos propios + arrastre | ✅ | Compila con manifiesto de comandos |
| Bandeja con menú y casilla GPU, instancia única, atajos (Ctrl+R/W/Q, zoom, F11, Ctrl+Shift+I) | ✅ código / ⏳ mouse | — |
| Contador de no leídos desde el título (`on_document_title_changed`) → bandeja, superposición, título, barra, parpadeo | ✅ código / ⏳ con mensaje real | — |
| Íconos (port SDF), accesos directos, ícono propio `.ico` | ✅ código / ⏳ prueba | — |
| Links externos al navegador (`on_navigation` + `on_new_window`), promos bloqueadas | ✅ código / ⏳ prueba | — |
| Acerca de / cerrar sesión (diálogos nativos), borrar caché | ✅ código / ⏳ prueba | — |
| Actualizador | ⏳ Hito 5. Por ahora "Buscar actualizaciones" dice honestamente que no está disponible | — |

Consumo con la sesión abierta: 8 procesos, ~1.136 MB privados (build de depuración, sin optimizar).

### Prueba con mouse real (01/12/2026)

| Prueba | Resultado |
|---|---|
| Arrastrar desde la barra | ✅ |
| Maximizar y restaurar con los botones de la barra (tema Violeta, puntitos) | ✅ |
| Cerrar (botón) → queda en la bandeja, el proceso sigue | ✅ |
| Abrir otra vez el .exe → muestra la ventana que estaba oculta (instancia única) | ✅ |
| Ctrl + = / Ctrl + 0 (zoom, se guarda en ajustes) | ✅ (teclas reales enviadas a la página) |
| F11 entra y sale de pantalla completa (la barra se oculta) | ✅ |
| Clic en el ícono de la bandeja | ⚠️ Sin confirmar: hay dos íconos de Pulso (Electron y Preview) y no pude distinguirlos |

Incidente: durante la prueba, un Ctrl+W llegó a la **Pulso de Electron** (estaba en primer plano) y se
reinició. Volvió a abrir y pide la contraseña de bloqueo de WhatsApp. No se perdió nada.

## Hito 3 — integración nativa de WebView2 (01/12/2026)

`src/webview2.rs` usa los eventos propios de WebView2 (crate `webview2-com`), sin imitarlos en JS:

| Función | Estado | Cómo se verificó |
|---|---|---|
| Permisos solo para `web.whatsapp.com`: notificaciones, micrófono, cámara, portapapeles, reproducción automática, varias descargas, gestión de ventanas (compartir pantalla) | ✅ | `Notification.requestPermission()` → `granted`, `permissions.query` → `granted` |
| Notificaciones nativas (`NotificationReceived`) → notificación de Windows de Pulso, sonido según ajustes, parpadeo, clic → `ReportClicked` (WhatsApp abre el chat) | ✅ en parte | El evento `show` llega a la página. **No se pudo ver la notificación**: en esta PC las notificaciones de Windows están desactivadas en general. El clic queda para probar |
| Descargas: "Guardar como" nativo, progreso en la barra de tareas, notificación al terminar (clic → carpeta) | ✅ código / ⏳ prueba con mouse (hay que elegir dónde guardar) | — |
| Menú contextual: el de WebView2 (en español, con ortografía y "agregar al diccionario") sin las opciones de navegador (atrás, recargar, imprimir, inspeccionar…) | ✅ código / ⏳ prueba con clic derecho | — |
| La página se cayó o se colgó → recarga sola | ✅ código | — |
| Video en pantalla completa → la ventana pasa a pantalla completa y la barra se oculta | ✅ | `requestFullscreen()`: ventana a 1920×1080 y de vuelta |
| Contador de no leídos | ✅ | Título "(3) WhatsApp" → píldora "3 sin leer", título "(3) Pulso" |

## Hito 5 — actualizador (01/12/2026)

`src/updater.rs`: lee los releases de GitHub y busca archivos `Pulso-Rust-Setup-<v>.exe` /
`Pulso-Rust-Portable-<v>.exe`. Los de Electron nunca se confunden. Mismos estados del cartel que hoy.
Verifica el tamaño y el **SHA-256** que GitHub publica para cada archivo.

Probado contra un release **falso servido en local** (sin publicar nada):

| Prueba | Resultado |
|---|---|
| "Buscar actualizaciones" con una 3.0.1 publicada | ✅ Cartel "disponible 3.0.1" |
| Actualizar la portable | ✅ Descargó, cerró Pulso, reemplazó el `.exe` (el viejo se borró), borró la descarga temporal y abrió la nueva |
| Archivo alterado (SHA-256 distinto) | ✅ Lo rechaza: "El archivo descargado no coincide con el publicado." y borra la descarga |
| Archivos de Electron en el mismo release | ✅ Se ignoran |
| Actualizar la versión instalada (`/S` silencioso) | ⏳ Necesita el instalador real (Etapa 7) |

## Hito 6 — temas en módulos (02/12/2026)

`page.js` (1452 líneas) quedó separado en `pulso-rs/web/pulso/`, sin tocar el original de Electron:

```
core/base.js        estilos base, modo ligero, pantalla de login
core/slots.js       zonas de WhatsApp nombradas UNA vez (LIST_BOX, CHAT_BOX, ROWS, COMPOSER…) + SLOTS
core/theme-kit.js   registerTheme / registerTitlebar y piezas comunes (paneles flotantes, vidrio, filas…)
themes/*.js         un archivo por tema (chrome.js tiene los tres Cromo), cada uno con su barra de título
titlebar/           barra de título; el CSS de cada tema viene de su archivo (ya no de shell.html)
core/engine.js      aplica el tema sin recargar
core/health.js      chequeo de zonas (solo en desarrollo)
core/…, panel/…, banner/…   el resto de page.js, igual que antes
ORDER               orden de armado (y de las tarjetas del panel)
```

`build.rs` arma un único script con todo eso (no hace falta Node para compilar).

Verificación de que **no cambió nada**:

| Prueba | Resultado |
|---|---|
| Los 22 temas (colores, layout, zonas, fondos) evaluados de `page.js` 2.13.3 y de los módulos nuevos | ✅ Idénticos byte a byte, mismo orden |
| Barra de título: 22 temas × 10 piezas × 19 propiedades calculadas (fondo, colores, tamaños, bordes, sombras, fuentes…), CSS viejo de `shell.html` contra el nuevo | ✅ 0 diferencias |
| Chequeo de zonas con sesión real, lista y chat abiertos | ✅ Todas las zonas esperadas existen |
| Capturas en la ventana real: Luna azul (barra de 30 px), Y2K, Esmeralda, Marino, Cromo rojo, Vidrio azul | ✅ |

Arreglo extra: el permiso de notificaciones queda concedido desde el arranque, igual que en Electron. Antes
WhatsApp mostraba "Las notificaciones de mensajes están desactivadas"; ahora el permiso es `granted` y el
aviso no aparece.

### Pendiente para la Etapa 4 (necesita mouse o tu intervención)
- Descargas ("Guardar como" + progreso), menú de clic derecho, clic en una notificación (las notificaciones
  de Windows están apagadas en esta PC), ícono de la bandeja, accesos directos con ícono propio.
- Idiomas del corrector, compartir pantalla en una llamada.

## Etapa 4 — pruebas con mouse (02/12/2026, en pausa)

| Prueba | Resultado |
|---|---|
| Clic derecho en texto y en el buscador | ✅ Menú de WebView2 en español (Deshacer, Cortar, Copiar, Pegar, Seleccionar todo, Emoji) |
| Descarga | ✅ "Guardar como" nativo en español con el nombre correcto; se guardó el archivo completo (5 MB) y no quedaron archivos temporales |
| Arreglos aplicados después de la prueba (compilan, **falta volver a probarlos**) | Ocultar "Más herramientas" e "Importar contraseñas" del menú (sin guardado de contraseñas ni autocompletar); "Guardar como" queda pegado a la ventana de Pulso (antes podía quedar detrás) |
| Aviso de WhatsApp "Las notificaciones de mensajes están desactivadas" | ⚠️ Abierto: el permiso está en `granted`, pero el aviso sigue (tocar "Activar" no lo quitó). Hay que investigar qué más revisa WhatsApp (posiblemente Push/service worker) |
| Ícono de la bandeja / clic en una notificación | ⏳ Pendiente |

Nota: la herramienta de control de pantalla minimizaba Chrome al sacar capturas (lo ocultaba por no estar
permitido). Se restauró y se agregó Chrome en modo solo lectura para que no vuelva a pasar.

## Etapa 4 (cont.) y Etapas 6-7 — 02/12/2026

### Pruebas con mouse

| Prueba | Resultado |
|---|---|
| Aviso "notificaciones de mensajes desactivadas" | ✅ Era una preferencia de WhatsApp de la sesión nueva (no de Pulso). Un clic real en "Activar" la guardó y el aviso no vuelve |
| Menú de clic derecho, después de los arreglos | ✅ Sin "Más herramientas" ni "Importar contraseñas" (este último no tiene nombre propio en WebView2: se reconoce por su texto). Quedan Emoji, Deshacer/Rehacer, Cortar/Copiar/Pegar, Seleccionar todo, Dirección de escritura ("Inspeccionar" solo en la versión de desarrollo) |
| "Guardar como" | ✅ Ahora pertenece a la ventana de Pulso: aunque se haga clic en Pulso, el diálogo sigue delante. Cancelar no deja archivos |
| Ícono de la bandeja | ✅ Con la ventana oculta (Ctrl+W), un clic en el ícono la vuelve a mostrar |

### Compilación (solo local, nada publicado)

`npx @tauri-apps/cli@2 build` → copias en `pulso-rs/dist-local/` (en `.gitignore`):

| Archivo | Rust | Electron 2.13.3 |
|---|---|---|
| Instalador | **2,5 MB** (`Pulso-Rust-Setup-3.0.0-alpha.1.exe`) | 86 MB |
| Portable | **7,9 MB** (`Pulso-Rust-Portable-3.0.0-alpha.1.exe`) | 86 MB |
| Instalado en disco | ~8 MB (+ WebView2 de Windows, que ya está) | 279 MB |

### Instalador (NSIS por usuario)

| Prueba | Resultado |
|---|---|
| Instalación silenciosa (`/S`) | ✅ `%LOCALAPPDATA%\Pulso Preview`, accesos directos en Inicio y Escritorio, entrada en "Aplicaciones instaladas" |
| La versión instalada abre con la sesión de WhatsApp y el tema guardado | ✅ |
| Actualización de la versión instalada (mismo procedimiento que usa `updater.rs`: esperar a que cierre → instalador `/S` → borrar temporal → abrir) | ✅ Se reinstaló, abrió solo y no quedó nada en `%TEMP%\pulso-update` |
| Desinstalación silenciosa | ✅ Borra el programa y los accesos directos. Ajustes y sesión se conservan en `%APPDATA%\com.pulso.desktop` (como hace cualquier programa) |

Quedó **instalada** "Pulso Preview" para que la pruebes. Tu Pulso de Electron no se tocó.

### Consumo (misma PC, las dos abiertas con la sesión, después de 2 minutos quietas)

| | Rust (release) | Electron 2.13.3 |
|---|---|---|
| Procesos | 8 (Pulso 9 MB + WebView2) | 6 |
| Memoria privada | **696 MB** | 891 MB |
| Working set | **893 MB** | 1.171 MB |

Unos **22-24 % menos de memoria**. La mayor parte sigue siendo WhatsApp Web, como se esperaba.

### Pendiente
- Clic en una notificación real: hace falta activar las notificaciones de Windows (están apagadas en esta PC).
- Elegir a mano los idiomas del corrector (WebView2 usa el idioma de Windows).
- Compartir pantalla en una llamada.
- Publicación: **no se subió nada**. Para el release hace falta tu autorización expresa. Además hay que decidir
  el nombre final ("Pulso" en lugar de "Pulso Preview") y si las copias de Electron pasan solas a Rust.

## Cierre de pendientes — 02/12/2026 (tarde)

| Pendiente | Resultado |
|---|---|
| Corrector ortográfico | ✅ Funciona en **español**: subraya, el clic derecho muestra la sugerencia ("prueva" → "prueba") y la reemplaza. Probado con mouse real en un campo de prueba propio (tus chats no se tocaron) |
| Elegir varios idiomas del corrector (es + en-US…) | ❌ **Limitación de WebView2**: usa el corrector de Windows y vuelve a dejar solo el idioma del navegador aunque Pulso escriba otros en el perfil (probado: escribir `spellcheck.dictionaries`, `intl.accept_languages` y forzar el corrector de Chromium; WebView2 los descarta al iniciar). La opción de idiomas queda guardada en ajustes pero no cambia el corrector. El código que lo intentaba se quitó para no dejar nada inútil |
| Compartir pantalla (llamadas) | ✅ Mejor que en Electron: aparece el selector nativo "Elija lo que quiere compartir con web.whatsapp.com" (ventanas o pantalla completa). Cancelar devuelve el error correcto a WhatsApp. Electron compartía siempre la pantalla principal, sin preguntar |
| Clic en una notificación | ⏳ Sin probar: las notificaciones de Windows están apagadas en esta PC |

Versión optimizada recompilada con todos los arreglos y **reinstalada** ("Pulso Preview"). Copias en
`pulso-rs/dist-local/`: instalador 2,5 MB, portable 7,9 MB.

### Diferencias con 2.13.3 que quedan (para decidir)
1. Corrector: un solo idioma (el de Windows/WebView2) en vez de elegir varios.
2. Compartir pantalla: ahora pregunta qué compartir (en Electron compartía la pantalla principal directamente).
3. Menú del clic derecho: es el de WebView2 (en español, con ortografía, emoji y dirección de escritura) en vez del menú propio de Electron. Para enlaces e imágenes ofrece las opciones de WebView2 ("abrir enlace" va al navegador).
