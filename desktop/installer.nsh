; Langkah pemasangan: selamat datang, pasang, selesai.
!macro customWelcomePage
  !insertmacro MUI_PAGE_WELCOME
!macroend

; Selalu untuk pengguna yang sedang masuk, jadi tidak pernah meminta hak administrator.
!macro customInstallMode
  StrCpy $isForceCurrentInstall "1"
!macroend

; electron-builder belum punya terjemahannya. Muncul saat memperbarui selagi CariDut terbuka.
!macro customHeader
  !pragma warning disable 6030
  LangString appRunning 1057 "${PRODUCT_NAME} sedang terbuka.$\r$\nKlik OK untuk menutupnya.$\r$\nKalau tidak tertutup, tutup sendiri lalu coba lagi."
  !pragma warning default 6030
!macroend
