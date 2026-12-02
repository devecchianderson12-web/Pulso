<p align="center"><img src="assets/icon.png" width="96" alt="Pulso"></p>

<h1 align="center">Pulso</h1>
<p align="center"><b>Tu WhatsApp, en tu estilo.</b><br>Más simple · Más rápido · Más tuyo</p>
<p align="center">
  <a href="https://github.com/devecchianderson12-web/Pulso/releases/latest"><b>Descargar para Windows</b></a>
</p>

---

Pulso es un cliente de escritorio **no oficial** de WhatsApp para Windows. Ejecuta el cliente oficial de
**WhatsApp Web** y le agrega integración con Windows y un diseño propio. No está afiliado a WhatsApp ni a Meta.

Desde la **3.0** está escrito en **Rust** (Tauri 2 + WebView2, el motor web que ya trae Windows): el
instalador pesa unos 2,5 MB y la portable unos 8 MB (antes, 86 MB cada uno), y usa menos memoria.
Las versiones anteriores, hechas con Electron, están en el release
[Pulso-Electron](https://github.com/devecchianderson12-web/Pulso/releases/tag/pulso-electron) y su
código en la rama `pulso-electron`. Las copias de la 2.x se actualizan solas a la 3.0.

## Funciones

- **Temas** que transforman toda la interfaz, no solo los colores: Pulso, Estilo Telegram, Comunidad,
  Estilo Discord, Lava, Neón, Cromo rojo/púrpura/celeste, Luna azul, Consola retro, Y2K lavanda, Aero
  natural, Colinas, Neumórfico, Cristal, Píldora, Vidrio azul, Coral nocturno, Esmeralda, Violeta y Marino.
  Cada uno con su propia barra de título. Se cambian al instante, sin recargar WhatsApp.
- **Ícono a elección:** variantes, color o degradado propio, o un `.ico`; también en la bandeja, la
  barra de tareas y los accesos directos.
- Notificaciones de Windows (al tocarlas se abre el chat), contador de no leídos en la bandeja y en la
  barra de tareas, parpadeo al llegar mensajes.
- Bandeja del sistema, cerrar a la bandeja, iniciar con Windows o minimizado, una sola instancia.
- Descargas con "Guardar como" y progreso en la barra de tareas.
- Llamadas: cámara, micrófono y compartir pantalla (elegís qué ventana o pantalla compartir).
- Corrector ortográfico (en el idioma de Windows) y menú del clic derecho en español.
- **Actualizaciones automáticas** con aviso dentro de Pulso; también la versión portable se actualiza sola.
- Atajos: Ctrl + = / - / 0 (zoom), F11 (pantalla completa), Ctrl+R (recargar), Ctrl+W (ocultar), Ctrl+Q (salir).

## Desarrollo

Código en `pulso-rs/` (Rust) y `pulso-rs/web/` (lo que corre dentro de WhatsApp Web: temas, panel,
barra de título). Detalles de la arquitectura en `docs/rust/`.

```powershell
cd pulso-rs
cargo run
```

Cada tema es un archivo en `pulso-rs/web/pulso/themes/`; las zonas de WhatsApp que usan los temas están
nombradas una sola vez en `pulso-rs/web/pulso/core/slots.js`.

## Publicar una versión

```powershell
.\scripts\release.ps1 -Version 3.0.1 -Notes "Qué cambió"
```

Compila el instalador y la portable, sube el código a `main` con la etiqueta, crea el release con esos
dos archivos y al final actualiza `updates/latest.yml` (lo que leen las copias de la 2.x para pasarse a
la versión nueva). Las copias de la 3.x leen los releases directamente.

Licencia: GPL-3.0-or-later.
