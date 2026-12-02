# Pulso → Rust · Etapa 1: Auditoría

Versión de referencia: **2.13.3** (Electron 37.10.3, electron-builder 25.1.8, electron-updater 6).
Fecha: 01/12/2026. Todavía no se escribió código.

---

## 1. Línea base medida (Pulso 2.13.3 en uso, esta PC)

| Medida | Valor |
|---|---|
| Procesos | 6 |
| Memoria privada total | ~1.150 MB |
| Working set total | ~2.260 MB |
| Tamaño instalado | 279 MB |
| Instalador / portable | 86 MB / 86 MB |

Estos números sirven para comparar en la Etapa 6.

---

## 2. Estructura del proyecto

| Archivo | Líneas | Corre en | Rol |
|---|---|---|---|
| `src/main.js` | 566 | Proceso principal | Ventana, vista de WhatsApp, bandeja, IPC, permisos, descargas, menú contextual, atajos, inicio con Windows, GPU |
| `src/page.js` | 1452 | Dentro de WhatsApp Web | 22 temas, panel de Temas/Ajustes, ícono, cartel de actualización, animaciones, ocultar promos, pantalla de login/bloqueo |
| `src/shell.html` | 251 | Vista de la barra de título | Barra propia con estilos por tema, contador de no leídos, botones de ventana |
| `src/preload.js` | 33 | Puente aislado | Expone `window.pulso` a page.js y le pasa el código de page.js |
| `src/shell-preload.js` | 10 | Puente aislado | Expone `window.shell` a la barra |
| `src/settings.js` | 52 | Principal | `settings.json` en `%APPDATA%\Pulso` |
| `src/updater.js` | 97 | Principal | electron-updater, estados del cartel |
| `src/icons.js` | 268 | Principal | Ícono dibujado por código (SDF): ventana, bandeja con contador, superposición de la barra de tareas, .ico de varios tamaños |
| `src/shortcuts.js` | 65 | Principal | Cambia el ícono de los accesos directos (escritorio, Inicio, anclados) |
| `scripts/release.ps1` | — | Desarrollo | Compila, hace push, crea el release y publica `updates/latest.yml` |
| `scripts/make-icons.js` | — | Desarrollo | Regenera `assets/icon.ico` y `icon.png` |

Arquitectura actual: **una ventana sin marco** con dos vistas.
- `BrowserWindow` con `shell.html`: la barra de título.
- `WebContentsView` con WhatsApp: ocupa el resto de la ventana. Se ubica 40 px abajo, o 30 px con el tema Luna azul.

---

## 3. Inventario completo de funciones

### 3.1 Ventana y barra de título
- Ventana sin marco (`titleBarStyle: 'hidden'`), mínimo 640×480 y fondo del color del tema.
- Recuerda tamaño, posición y si estaba maximizada (`bounds`, `maximized`).
- Barra de título propia (`shell.html`):
  - logo con el degradado del ícono elegido;
  - "Pulso";
  - píldora "N sin leer" animada;
  - botones de minimizar, maximizar/restaurar y cerrar.
- 22 estilos de barra, uno por tema. Luna azul tiene otra altura (30 px).
- Arrastrar desde la barra (`-webkit-app-region: drag`), doble clic para maximizar y redimensionar por bordes: todo lo hace Electron de forma nativa.
- Pantalla completa (F11): la barra se esconde.
- Cerrar → a la bandeja si `closeToTray`; si no, sale. Una sola instancia: abrir otra vez muestra la ventana.
- Al enfocar la ventana se apaga el parpadeo y el foco pasa a WhatsApp.

### 3.2 WhatsApp Web
- Carga `https://web.whatsapp.com/` en la partición `persist:whatsapp`, con su propio User-Agent de Chrome.
- La sesión persiste: el QR se escanea una vez.
- Permisos permitidos solo para WhatsApp:
  - notificaciones, cámara/micrófono (`media`) y `mediaKeySystem`;
  - portapapeles, pantalla completa y captura de pantalla.
- **Compartir pantalla en llamadas** (`setDisplayMediaRequestHandler`): comparte la pantalla principal.
  WhatsApp Web **ya tiene llamadas** (se vio el aviso "Las llamadas y videollamadas ya están disponibles"),
  así que cámara, micrófono y pantalla importan.
- Si el proceso de la página se cae (`render-process-gone`), se recarga solo.
- Links externos se abren en el navegador (`setWindowOpenHandler` + `will-navigate`). Solo http(s), mailto y tel.
- Links que invitan a descargar otra app de WhatsApp se bloquean (`PROMO_LINK`).
- Zoom guardado: Ctrl + = / - / 0.
- Atajos con un menú oculto: Ctrl+R recarga, Ctrl+W oculta, Ctrl+Q sale, F11 pantalla completa y Ctrl+Shift+I herramientas.
- Tema oscuro forzado (`nativeTheme.themeSource = 'dark'`).

### 3.3 Rendimiento y gráficos (Electron)
- Ventana visible y fluida:
  - `in-process-gpu`, para evitar el tope de 20 fps de NVIDIA en apps en segundo plano;
  - scroll estilo Edge (`WindowsScrollingPersonality`, `PercentBasedScrolling`).
- Mensajes que siguen llegando en la bandeja:
  - `disable-renderer-backgrounding` y `disable-background-timer-throttling`.
- Si la GPU falla al arrancar (`gpuBooting` sigue marcado), arranca sin GPU.
- Detecta dibujo por CPU → modo ligero (`lite`): page.js apaga desenfoques y transiciones.
- Interruptor "Aceleración por GPU" en Ajustes y en la bandeja (reinicia Pulso).
- `v8CacheOptions: bypassHeatCheck` y `backgroundThrottling: false`.

### 3.4 Bandeja y barra de tareas
- Ícono en la bandeja con contador rojo (1–9 o "+"), cambia según el ícono elegido.
- Tooltip "Pulso — N sin leer".
- Clic → mostrar/ocultar. Menú:
  - Mostrar, Recargar y Buscar actualizaciones;
  - casilla "Aceleración por GPU";
  - Salir.
- Superposición en la barra de tareas con el número (`setOverlayIcon`) y título "(N) Pulso".
- Parpadeo de la barra de tareas al llegar mensajes (`flashOnMessage`).
- El contador sale del título de la página ("(3) WhatsApp", `page-title-updated`).

### 3.5 Notificaciones
- Notificaciones nativas de Windows que dispara WhatsApp Web. page.js las envuelve:
  - silencio según `notificationSound`;
  - avisa a Pulso para el parpadeo;
  - al hacer clic trae la ventana y WhatsApp abre el chat.
- "Descarga completada" con clic que muestra el archivo en la carpeta.

### 3.6 Descargas
- Diálogo nativo "Guardar como".
- Progreso en la barra de tareas (`setProgressBar`).
- Notificación al terminar.

### 3.7 Menú contextual (propio, en español)
- Sugerencias de ortografía (5) y "Añadir al diccionario".
- Enlace: abrir en el navegador / copiar enlace.
- Imagen: copiar imagen / guardar imagen como…
- Cortar / Copiar / Pegar / Seleccionar todo, según dónde se haga clic.

### 3.8 Corrector ortográfico
- Activable. Idiomas: es, en-US, pt-BR, fr, de, it (`spellcheckLanguages`).

### 3.9 Ajustes de Pulso (panel dentro de WhatsApp)
- Fila "Ajustes de Pulso" clonada dentro de los ajustes de WhatsApp.
- Interruptores:
  - cerrar a la bandeja, iniciar con Windows e iniciar minimizado (`--hidden`);
  - sonido y parpadeo;
  - corrector.
- También: idiomas del corrector, GPU y "Buscar actualizaciones".
- Acciones:
  - recargar y borrar caché (caché + service workers + cachestorage);
  - centro de ayuda y Acerca de (versión + estado de GPU);
  - cerrar sesión y borrar datos (con confirmación) y Salir.
- Panel arrastrable, encabezado fijo, Esc cierra y animación de entrada.

### 3.10 Temas (page.js) — 22 temas
`pulso`, `telegram` (Estilo Telegram), `community` (Comunidad), `discord` (Estilo Discord), `ember` (Lava),
`neon` (Neón), `chrome` / `chromepurple` / `chromeblue` (Cromo rojo/púrpura/celeste), `luna` (Luna azul),
`retro` (Consola retro), `y2k` (Y2K lavanda), `aero` (Aero natural), `hills` (Colinas), `neumorph`
(Neumórfico), `crystal` (Cristal), `pill` (Píldora), `vista` (Vidrio azul), `coral` (Coral nocturno),
`emerald` (Esmeralda), `violet` (Violeta), `navy` (Marino).

Cómo funciona hoy:
1. **Colores:** pisa las variables `--WDS-*` de WhatsApp. Busca en sus hojas de estilo las clases que las
   definen (`updateTheme`) para que el cambio no cueste nada en cada elemento.
2. **Burbujas con degradado:** detecta las clases de burbuja de WhatsApp.
3. **Forma (`layout`):** CSS por tema usando selectores estables `data-testid`:
   - paneles flotantes, barra lateral, filas, encabezados y compositor;
   - paneles laterales abiertos, fondos dibujados con SVG/degradados.
4. **Zonas (`zones`):** una paleta distinta para una parte de la interfaz (la lista verde de Esmeralda).
5. **Barra de título:** CSS por tema en `shell.html`.
6. **También se tematizan** la pantalla del QR, la de contraseña y las vistas previas del panel.
7. **Al cambiar de tema** no se recarga WhatsApp: solo se reemplazan tres `<style>`.

### 3.11 Ícono
- Variantes predefinidas, color o degradado con ángulo, o un `.ico` propio (validado: cabecera ICONDIR).
- Se aplica a la ventana, la bandeja, la barra de título y los accesos directos de escritorio, Inicio y
  anclados (solo la versión instalada). Usa un nombre de archivo distinto para cada ícono porque Windows
  guarda los íconos en caché.

### 3.12 Animaciones (page.js)
- Mensaje enviado o recibido: entra desde su lado.
- Cambio de chat: deslizamiento.
- Menús y popovers: "pop".
- Usa solo `transform` y `opacity` y respeta `prefers-reduced-motion` y el modo ligero.
- Observadores mínimos:
  - solo los hijos directos de la lista de mensajes;
  - el panel del chat;
  - el contenedor de popovers.
- Mantenimiento con un "tick" en reposo: 300 ms activo y 2 s en reposo; se pausa con la ventana oculta.

### 3.13 Otras de page.js
- Oculta los avisos de "Descargá WhatsApp para Windows" y los links a tiendas.
- Optimizaciones de scroll (`will-change`, `overscroll-behavior`, `contain`).

### 3.14 Actualizaciones
- electron-updater con proveedor `generic`:
  `https://raw.githubusercontent.com/devecchianderson12-web/Pulso/main/updates/latest.yml`.
- Primera búsqueda a los 8 s y después cada 4 h.
- Estados del cartel: buscando, disponible, al día, descargando (%), instalando, error.
- "Más tarde" silencia esa versión hasta el próximo arranque.
- Instalado: descarga, cierra e instala en silencio (`quitAndInstall(true, true)`) y reabre.
- Portable: abre la página de releases (electron-updater no puede reemplazar la portable).

### 3.15 Configuración (`%APPDATA%\Pulso\settings.json`)
`bounds`, `maximized`, `closeToTray`, `startMinimized`, `launchAtLogin`, `notificationSound`, `flashOnMessage`,
`spellcheck`, `spellcheckLanguages`, `zoomFactor`, `hardwareAcceleration`, `gpuBooting`, `lite`, `theme`,
`barColor`, `icon`, y restos viejos que ya no se usan (`wallpaper`, `gpu`, `gpuSoftware`).

### 3.16 Distribución
- NSIS por usuario, `appId com.pulso.windows`, acceso directo "Pulso" y `guid` fijo. También portable.
- `release.ps1` publica el release con 2 archivos y después `updates/latest.yml`.

---

## 4. Problemas y deudas encontrados en la versión actual

1. El README nombra "Panel turquesa", pero ese tema no existe en `THEMES`. En `shell.html` quedó CSS de
   `[data-theme="teal"]` sin uso.
2. El README dice que "WhatsApp Web no tiene llamadas", pero ahora sí las tiene. Hay que verificar cámara,
   micrófono y compartir pantalla.
3. `page.js` es un solo archivo de 1452 líneas con los 22 temas, el panel, el cartel y las animaciones
   juntos. Es lo que la consigna pide separar en módulos.
4. Los temas dependen de selectores de WhatsApp (`data-testid`, `.two`, `:has()`) que WhatsApp puede
   cambiar. Hoy no hay ninguna prueba que avise cuando se rompen.
5. Algunas reglas de tema fallaban en silencio por listas de selectores con coma (`${X} svg`). Se
   corrigieron, pero el patrón sigue siendo frágil.
6. `settings.json` guarda claves que ya no se usan.

---

## 5. Por qué falló el intento anterior en Rust (20/11/2026)

Lo que se hizo: Tauri 2 con la API **inestable de varias webviews** (`unstable`, `window.add_child`). La
barra y WhatsApp eran dos WebView2 hermanas dentro de una ventana sin marco. El arrastre, el
redimensionado, las notificaciones y el contador se hacían con parches en JavaScript.

Causas probables de lo que reportaste:
- **No scrolleaba:** las WebView2 hijas (`add_child`) son controladores separados dentro de la misma
  ventana. Windows manda la rueda del mouse a la ventana con foco o a la que está bajo el cursor, y con
  dos controladores hermanos eso no siempre llega a WhatsApp. Además, el puente agregaba escuchas de
  `mousemove`/`mousedown` en toda la página para redimensionar por los bordes.
- **No se podía arrastrar:** el arrastre se pedía por IPC (asíncrono) desde la webview hija. Para cuando
  Rust llamaba a `start_dragging`, el clic ya había terminado.
- **Redimensionado:** lo hacía a mano en JS, a pesar de que Tauri en Windows ya trae un borde de
  redimensionado nativo para ventanas sin marco. Los dos sistemas competían.
- **Error de proceso:** lo probé solo por código (CDP) y con capturas, **nunca con el mouse de verdad**.
  Por eso los problemas no aparecieron antes de publicar.

Lecciones para esta reconstrucción:
1. **No usar la API inestable de varias webviews.** Una sola WebView2 (`WebviewWindow`) con WhatsApp.
   La barra de título se dibuja dentro de esa misma webview y usa el arrastre nativo de Tauri
   (`data-tauri-drag-region`, que llama al sistema en el mismo `mousedown`) o un hit-test nativo.
2. **Nada de redimensionado en JS:** usar el borde nativo de Tauri.
3. **Usar las APIs nativas de WebView2** (con `webview2-com` / `with_webview`) en lugar de imitarlas en
   JS: notificaciones, permisos, descargas con progreso, menú contextual, caída del proceso y título.
4. **Probar con mouse y teclado reales** (control de pantalla) antes de dar algo por terminado. Scroll,
   arrastre, maximizar y redimensionar se prueban físicamente.

---

## 6. Equivalencias Electron → Tauri 2 / WebView2

| Función en Electron | Equivalente en Rust | Riesgo |
|---|---|---|
| `BrowserWindow` sin marco | `WebviewWindowBuilder` con `decorations(false)` + `shadow(true)` | Bajo |
| `WebContentsView` WhatsApp + vista de barra | **Una sola** webview con WhatsApp; barra dentro de la página | Medio: hay que reservar el espacio sin romper el diseño de WhatsApp |
| `-webkit-app-region: drag` | `data-tauri-drag-region` (arrastre y doble clic para maximizar ya incluidos) | Bajo |
| Redimensionar por bordes | Borde nativo de Tauri en Windows | Bajo (probar) |
| Partición `persist:whatsapp` | Carpeta de datos propia de WebView2 (`data_directory`) | Bajo |
| User-Agent | WebView2 es Edge y WhatsApp lo acepta. Ajustable con `user_agent` | Bajo |
| `setPermissionRequestHandler` | Evento `PermissionRequested` de WebView2 (vía `with_webview`) | Medio |
| `setDisplayMediaRequestHandler` (compartir pantalla) | WebView2 tiene su propio selector de pantalla. Revisar `ScreenCaptureStarting` | Medio |
| `render-process-gone` | Evento `ProcessFailed` de WebView2 → recargar | Bajo |
| `page-title-updated` | Evento `DocumentTitleChanged` de WebView2 | Bajo |
| `setWindowOpenHandler` / `will-navigate` | `on_navigation` + `NewWindowRequested` de WebView2 | Bajo |
| Notificaciones web | `NotificationReceived` de WebView2 (ICoreWebView2_24, el runtime 157 lo tiene) → notificación de Windows con clic que abre el chat | Medio |
| Descargas: guardar como + progreso | `DownloadStarting` de WebView2 (ruta, `BytesReceived`) + `set_progress_bar` | Medio |
| Menú contextual propio | `ContextMenuRequested` de WebView2 (personalizable, incluye ortografía) | Medio |
| Corrector + idiomas | WebView2 tiene corrector. Los idiomas dependen de Windows o del perfil, y elegirlos es limitado | **Alto** |
| Zoom | `set_zoom` | Bajo |
| Pantalla completa F11 / video | `set_fullscreen` + `ContainsFullScreenElementChanged` | Bajo |
| `Tray` + menú + casilla GPU | `TrayIconBuilder` + `CheckMenuItem` | Bajo |
| `setOverlayIcon` | `set_overlay_icon` | Bajo |
| `flashFrame` | `request_user_attention` | Bajo |
| `setProgressBar` | `set_progress_bar` | Bajo |
| `requestSingleInstanceLock` | `tauri-plugin-single-instance` | Bajo |
| `setLoginItemSettings` | Clave `Run` del registro (o `tauri-plugin-autostart`) | Bajo |
| `dialog.showMessageBox` | `tauri-plugin-dialog` | Bajo |
| `shell.openExternal` / `showItemInFolder` | `tauri-plugin-opener` | Bajo |
| `clipboard` | `tauri-plugin-clipboard-manager` o el portapapeles de WebView2 | Bajo |
| `session.clearCache` / `clearStorageData` | `ClearBrowsingData` de WebView2 | Bajo |
| `icons.js` (SDF) | Port directo a Rust (ya hecho una vez y funcionó) | Bajo |
| `shortcuts.js` (.lnk) | `IShellLinkW` con el crate `windows` | Bajo |
| `in-process-gpu` y el tope de 20 fps de NVIDIA | WebView2 usa su propio proceso GPU. Medir si aparece el tope | Medio |
| Modo ligero (sin GPU) | `--disable-gpu` en los argumentos del navegador + detectar dibujo por software | Medio |
| electron-updater (`latest.yml`) | Actualizador propio en Rust (releases de GitHub o `latest.json`), o `tauri-plugin-updater` (pide firmar con clave) | Medio |
| NSIS de electron-builder | NSIS de Tauri (por usuario) + portable (el .exe solo) | Bajo |
| page.js (temas, panel, cartel, animaciones) | **Se reutiliza en JS**: corre dentro de WhatsApp Web, donde no se puede usar Rust | — |

---

## 7. Decisiones que tenés que tomar antes de la Etapa 2

1. **Sesión de WhatsApp:** la de Electron está en una partición de Chromium dentro de `%APPDATA%\Pulso`.
   Hay dos caminos:
   - **(a)** volver a escanear el QR una vez;
   - **(b)** intentar migrar los datos de WhatsApp (IndexedDB/Local Storage) al perfil de WebView2 con
     Pulso cerrado. No está garantizado y las dos versiones no podrían usarse a la vez con la misma
     sesión.
2. **Convivencia:** durante la migración, ¿la versión Rust se instala aparte ("Pulso" con otro id) para
   probarla al lado de la de Electron, o directamente como reemplazo?
3. **Actualizaciones de Electron → Rust:** cuando la Rust esté lista, ¿las copias de Electron instaladas
   deberían pasarse solas a Rust con el cartel de siempre? Se puede publicar un `latest.yml` que apunte
   al instalador nuevo.
4. **Corrector:** WebView2 elige los idiomas según Windows. Si elegir idiomas a mano es imprescindible,
   lo investigo a fondo en la Etapa 2.

---

## 8. Próximo paso

Etapa 2 (arquitectura):
- módulos de Rust;
- cómo se comunica Rust con page.js;
- cómo se divide page.js en módulos por tema;
- cómo se dibuja la barra dentro de la webview sin romper WhatsApp.

Antes de seguir, **hay que probar dos cosas en un prototipo mínimo con el mouse real**:
- que el scroll y el arrastre funcionen con una sola WebView2;
- que la barra de título dentro de la página no rompa el diseño de WhatsApp.

Nada se sube a GitHub ni se publica sin tu autorización.
