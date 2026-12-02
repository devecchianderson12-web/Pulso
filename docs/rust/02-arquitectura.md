# Pulso → Rust · Etapa 2: Arquitectura

Fecha: 01/12/2026. Se basa en la auditoría (`01-auditoria.md`) y en un prototipo probado con mouse real.

---

## 1. Prototipo de validación (`pulso-rs/`)

Prototipo mínimo:
- una sola WebView2 (`WebviewWindow`) con WhatsApp Web;
- ventana sin marco;
- barra de título dibujada **dentro de la misma página**.

Pruebas hechas con mouse y teclado reales (control de pantalla, no por código):

| Prueba | Resultado |
|---|---|
| Arrastrar la ventana desde la barra | ✅ Funciona (`data-tauri-drag-region`) |
| Redimensionar | ✅ El borde de arriba está adentro de la ventana. Los costados y abajo están en el borde invisible de Windows, como en cualquier programa. Probé el de arriba; los demás no los pude arrastrar porque la herramienta de control no deja soltar sobre el escritorio |
| Maximizar (botón) / restaurar (doble clic en la barra) | ✅ Funciona y respeta la barra de tareas |
| Scroll con la rueda en un chat largo | ✅ Funciona |
| Menú "⋮" del chat (popover) | ✅ Aparece debajo del botón, bien ubicado |
| Sesión de WhatsApp (QR escaneado) | ✅ Iniciada. Se guarda en el perfil del id final (`com.pulso.desktop`) |

Hallazgo: WhatsApp pone `#app` con `position:absolute; inset:0` respecto de la página. Para que la barra no
tape la cabecera hay que hacer dos cosas:
- reservar el espacio con `html { padding-top: <alto de la barra> }`;
- convertir `body` en el contenedor (`position: relative; height: 100%`).

Con eso, `#app` queda justo debajo de la barra y los menús flotantes (`position: fixed`) siguen en su
lugar. Verificado.

### Consumo (misma PC, sesión abierta, un chat)

| | Electron 2.13.3 | Prototipo Rust |
|---|---|---|
| Procesos | 6 | 8 (Pulso + WebView2) |
| Memoria privada | ~1.150 MB | ~1.020 MB |
| Working set | ~2.260 MB | ~1.110 MB |
| Ejecutable | 86 MB (instalador) | ~16 MB (debug, sin optimizar). El release va a ser bastante menos |

Lectura honesta: la mayor parte del consumo es WhatsApp Web en sí. Rust baja el peso de la app, el
working set (aproximadamente a la mitad) y el tamaño en disco, pero **no hace magia con WhatsApp**. Los
números finales se miden en la Etapa 6 con el build optimizado.

---

## 2. Visión general

```
┌──────────────────────── Ventana Pulso (sin marco, sombra nativa) ────────────────────────┐
│  WebView2 única ── https://web.whatsapp.com                                              │
│   ├─ Script inicial de Pulso (JS empaquetado en el .exe):                                 │
│   │    puente · barra de título · núcleo · temas · panel · cartel · animaciones           │
│   └─ WhatsApp Web (sin modificar su código; solo CSS y nodos propios)                     │
└──────────────────────────────────────────────────────────────────────────────────────────┘
         ▲ invoke (IPC validado, solo comandos de Pulso)      │ eventos (eval controlado)
         │                                                    ▼
┌─────────────────────────────── Proceso Rust (Tauri 2) ───────────────────────────────────┐
│ settings · window · webview2 (eventos nativos) · tray · taskbar · notify · downloads      │
│ icons · shortcuts · autostart · updater · ipc · dialogs                                   │
└──────────────────────────────────────────────────────────────────────────────────────────┘
```

Por qué así:
- **Una sola WebView2:** se evitan los problemas del primer intento (scroll, arrastre, foco).
- **La barra vive en la página:** cada tema define su barra junto con el resto de su diseño. Hoy está
  repartida entre `page.js` y `shell.html`; así queda en un solo lugar.
- **Rust maneja todo lo del sistema.** El JS solo pide cosas por comandos validados.

---

## 3. Módulos de Rust (`pulso-rs/src/`)

| Módulo | Responsabilidad |
|---|---|
| `main.rs` | Arranque: instancia única, estado, ventana, bandeja, actualizador |
| `state.rs` | Estado compartido (settings, no leídos, actualización) sin `unwrap` que pueda tirar la app |
| `settings.rs` | `settings.json` con las mismas claves que Electron. **Migración:** en el primer arranque copia `%APPDATA%\Pulso\settings.json` si existe (solo lectura del original) y descarta las claves viejas. Escribe en un archivo temporal y después renombra (si se corta la luz, no se corrompe) |
| `window.rs` | Crear la ventana, tamaño/posición, maximizar, pantalla completa, alto de la barra según el tema, cerrar a la bandeja |
| `webview2.rs` | Eventos nativos de WebView2 (`webview2-com`), ver la sección 4 |
| `tray.rs` | Ícono con contador, tooltip, menú (Mostrar, Recargar, Buscar actualizaciones, GPU, Salir) |
| `taskbar.rs` | Superposición con el número, parpadeo y barra de progreso |
| `notify.rs` | Notificaciones de Windows (WinRT) con clic que abre el chat. Registro del AppUserModelID |
| `downloads.rs` | "Guardar como", progreso en la barra de tareas y notificación al terminar |
| `context_menu.rs` | Menú contextual propio en español (ortografía, enlaces, imágenes, edición) |
| `icons.rs` | Port del dibujo por SDF de `icons.js`: variantes, degradado, `.ico` propio, contador, `.ico` multitamaño |
| `shortcuts.rs` | Ícono de los accesos directos (`IShellLinkW`) |
| `autostart.rs` | Iniciar con Windows (`--hidden`) |
| `updater.rs` | Buscar, descargar e instalar versiones (sección 7) |
| `ipc.rs` | Todos los comandos que puede llamar la página, con validación de argumentos |
| `dialogs.rs` | Acerca de, confirmar cierre de sesión |

---

## 4. Funciones nativas de WebView2 (sin imitarlas en JS)

Se acceden con `webview.with_webview(...)` → `ICoreWebView2` (crate `webview2-com`).

| Evento / API | Uso en Pulso |
|---|---|
| `NotificationReceived` | Mostrar la notificación de WhatsApp como notificación de Windows (con sonido o sin sonido). Al hacer clic: traer la ventana y `notification.ReportClicked()` para que WhatsApp abra el chat |
| `PermissionRequested` | Permitir notificaciones, cámara, micrófono, portapapeles y pantalla completa **solo** para `web.whatsapp.com` |
| `ScreenCaptureStarting` / `getDisplayMedia` | Compartir pantalla en llamadas (se investiga en la Etapa 4) |
| `DownloadStarting` | Ruta elegida con "Guardar como", `BytesReceivedChanged` → progreso en la barra de tareas, fin → notificación |
| `ContextMenuRequested` | Menú propio en español con las sugerencias de ortografía |
| `DocumentTitleChanged` | Contador de no leídos ("(3) WhatsApp") |
| `NewWindowRequested` + `on_navigation` | Links externos en el navegador; links de promoción bloqueados |
| `ProcessFailed` | Recargar si el proceso de la página se cae |
| `ContainsFullScreenElementChanged` | Video en pantalla completa → ventana en pantalla completa |
| `ClearBrowsingData` | Borrar caché / cerrar sesión |
| `AreBrowserAcceleratorKeysEnabled` | Controlar Ctrl+R, zoom, etc. y usar los atajos de Pulso |

Argumentos del navegador (iguales para toda la vida de la ventana):
- `--disable-renderer-backgrounding` y `--disable-background-timer-throttling`, para que los mensajes
  sigan llegando en la bandeja;
- `--disable-gpu` si se apagó la aceleración por GPU.

---

## 5. Código que corre dentro de WhatsApp (`pulso-rs/web/`)

Se escribe en módulos JS separados y `build.rs` los **une en un solo script** que va dentro del .exe. No
hace falta Node para compilar.

```
web/
  bridge.js            window.pulso / eventos desde Rust (la API que hoy da preload.js)
  core/
    styles.js          makeStyle / toggleStyle
    slots.js           ← CATÁLOGO DE ZONAS DE WHATSAPP (ver 5.1)
    engine.js          aplica un tema: variables, zonas, layout, barra, efectos; cambia sin recargar
    tick.js            mantenimiento en reposo (300 ms / 2 s, se pausa oculto)
    promos.js          oculta avisos de "descargá la app"
    login.js           tematiza el QR y la pantalla de contraseña
    animations.js      mensajes, cambio de chat, popovers (transform/opacity, modo ligero)
  titlebar/
    titlebar.js        barra: marca, píldora de no leídos, botones, arrastre nativo
  panel/
    panel.js           panel de Temas y de Ajustes (arrastrable, encabezado fijo)
    icon-section.js    variantes, color/degradado, .ico propio
  banner/
    update-banner.js   cartel de actualización
  themes/
    index.js           registro de temas
    pulso.js  telegram.js  community.js  discord.js  ember.js  neon.js
    chrome.js (3 variantes)  luna.js  retro.js  y2k.js  aero.js  hills.js
    neumorph.js  crystal.js  pill.js  vista.js  coral.js  emerald.js  violet.js  navy.js
```

### 5.1 Capa de "slots" (zonas de WhatsApp)

Hoy cada tema escribe selectores de WhatsApp a mano (`.two > div:has(> #side)` y otros). Eso causó varios
errores. En la versión nueva:
- `slots.js` define **una sola vez** las zonas: `rail`, `railItem`, `railActive`, `list`, `listHeader`,
  `search`, `filters`, `filterOn`, `rows`, `rowSelected`, `chat`, `chatHeader`, `messages`, `bubbleIn`,
  `bubbleOut`, `composer`, `drawerLeft`, `drawerMiddle`, `popover`, `modal`, `lockScreen`, `qr`.
- Los temas escriben CSS contra esos nombres (`slot('chatHeader')`), nunca contra WhatsApp.
- Si WhatsApp cambia algo, se arregla **en un solo archivo**.
- En modo desarrollo hay un **chequeo de salud** que avisa qué zonas dejaron de existir en el DOM real.

### 5.2 Formato de un tema

Cada tema es un módulo propio, sin depender de los demás:

```js
Pulso.themes.register({
  id: 'violet', name: 'Violeta',
  tokens: { bar, panel, chat, raised, high, incoming, outgoing, composer, accent, selected, onAccent,
            text, muted, highlight, radius, font },       // → variables de WhatsApp + variables propias
  zones: [ { slot: 'list', tokens: {...} } ],           // otra paleta para una parte (ej. Esmeralda)
  layout: ({ slot, t }) => `...css...`,                  // estructura: paneles, formas, espaciados
  titlebar: { height: 40, css: ({ t }) => `...`, controls: 'dots' | 'windows' | 'pills' | ... },
  effects: { blur: true, glow: true },                   // se apagan solos en modo ligero
  motion: { message: 'pop', chat: 'slide' },             // animaciones propias del tema
  assets: { background: svg`...` },                      // fondos dibujados (SVG/degradados)
  preview: { list, chat, in, out },                      // la miniatura del panel
});
```

Cambiar de tema reemplaza **tres `<style>`** y avisa a Rust (color de la ventana, alto de la barra).
**Nunca recarga WhatsApp.**

### 5.3 Temas desde imágenes de referencia (proceso de trabajo)

Para cada imagen se completa una **ficha de análisis** antes de escribir CSS:
1. estilo general;
2. distribución;
3. formas y radios;
4. tipografía;
5. paleta y contrastes;
6. materiales y transparencias;
7. sombras y luz;
8. espaciados y proporciones;
9. botones;
10. paneles y tarjetas.

Después se mapea cada elemento de la referencia a un slot de WhatsApp. Para cerrar un tema:
- captura de Pulso real con sesión **al lado** de la referencia;
- se revisan la lista, el chat, el panel lateral abierto, un menú, el QR y la barra;
- recién ahí se da por terminado.

---

## 6. Puente y seguridad

- **Una capacidad (`capabilities/pulso.json`)** para `https://web.whatsapp.com/*`, con permisos **solo**
  para:
  - los comandos de Pulso (generados por `build.rs`);
  - lo mínimo de ventana: arrastrar, minimizar, maximizar y cerrar.
  Sin `fs`, `shell` ni nada genérico.
- **Validación en cada comando:**
  - claves de opciones de una lista fija;
  - colores `#rrggbb`, ids de tema `[a-z]{1,20}`;
  - `.ico` con cabecera válida y menos de 6 MB;
  - URLs externas solo http(s), mailto y tel.
- **Rust → página:** solo eventos con datos serializados como JSON (nunca código armado con texto del
  usuario).
- **Errores:** ningún `unwrap` en caminos que use el usuario. Un fallo se loguea y la app sigue.
- **El script de Pulso corre solo si `location.origin` es WhatsApp.** En otra página no hace nada.

---

## 7. Actualizaciones

- **Fuente:** releases de GitHub (lo mismo que hoy). Archivos con el mismo patrón de nombres. El
  instalador nuevo (NSIS de Tauri) y la portable se publican con `release.ps1` extendido, **cuando lo
  autorices**.
- **Flujo idéntico al cartel actual:**
  - busca a los 8 s y cada 4 h;
  - estados: buscando, disponible, al día, descargando %, instalando, error;
  - "Más tarde" silencia la versión.
- **Instalado:** descarga, cierra Pulso, ejecuta el instalador en silencio (`/S`), borra el instalador y
  reabre. No deja rastros.
- **Portable:** descarga el .exe nuevo, espera a que Pulso cierre, lo reemplaza y abre el nuevo. Mejora
  frente a Electron, que solo abría la página.
- **Integridad:** se compara el tamaño y el SHA-256 con el valor publicado en el release antes de
  ejecutar nada.
- **Paso de Electron a Rust:** no se decide ahora. Opción: publicar un `latest.yml` que apunte al
  instalador nuevo para que las copias Electron se pasen solas. Solo con tu autorización.

---

## 8. Identidad y convivencia

- Durante la migración: id `com.pulso.desktop`, nombre "Pulso Preview". Se instala aparte y **no toca**
  la versión Electron (otra carpeta, otro acceso directo, otro perfil).
- Perfil de WebView2: `%LOCALAPPDATA%\com.pulso.desktop\EBWebView` (ahí ya quedó la sesión escaneada).
- Ajustes: `%APPDATA%\com.pulso.desktop\settings.json` (migrados una vez desde Electron).

---

## 9. Riesgos abiertos

| Riesgo | Plan |
|---|---|
| Elegir a mano los idiomas del corrector en WebView2 | Investigar en la Etapa 4. Si no hay API, usar el idioma de Windows y avisarlo en Ajustes |
| Compartir pantalla en llamadas | Probar `getDisplayMedia` en WebView2 en la Etapa 4 |
| Que WhatsApp cambie su DOM | Capa de slots + chequeo de salud |
| Tope de fps de NVIDIA en segundo plano | Medir en la Etapa 6 |
| Bordes laterales de redimensionado (están fuera de la ventana) | Ya es el comportamiento estándar de Windows. Si molesta, se puede pasar a un borde interior |

---

## 10. Plan de la Etapa 3 (reconstrucción, por hitos)

1. **Base:** settings con migración, ventana, barra, instancia única, bandeja, atajos.
2. **Puente:** `window.pulso` y comandos validados; page.js sin cambios de comportamiento.
3. **Integración nativa:** notificaciones, contador/superposición/parpadeo, descargas, menú contextual,
   permisos, links, caída del proceso.
4. **Íconos y accesos directos.**
5. **Actualizador** (probado contra un release de prueba **local**, sin publicar).
6. **Separar page.js en módulos** + capa de slots + migrar los 22 temas, comparando cada uno con 2.13.3.

Cada hito se prueba con mouse real antes de pasar al siguiente. Nada se sube ni se publica sin tu
autorización.
