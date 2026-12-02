; Hooks for Tauri's NSIS installer.
;
; Pulso 2.x (Electron) updates itself by running the new installer with "/S --updated --force-run".
; "--force-run" means "open the app when you're done": the Electron installer did that by itself,
; Tauri's doesn't, so it happens here. That way the update from 2.x to 3.x reopens Pulso like any
; other update.
!macro NSIS_HOOK_POSTINSTALL
  ${GetParameters} $R0
  ClearErrors
  ${GetOptions} $R0 "--force-run" $R1
  ${IfNot} ${Errors}
    Exec '"$INSTDIR\pulso.exe"'
  ${EndIf}
!macroend
