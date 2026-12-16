!macro customInstall
  ; Jalankan HamPNS.exe langsung (menghindari bug ShellExecAsUser pada file .lnk di Windows 11 24H2/25H2)
  IfSilent +2 0
    Exec '"$INSTDIR\${APP_EXECUTABLE_FILENAME}"'
!macroend

