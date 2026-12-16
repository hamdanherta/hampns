@echo off
title HamPNS - Simulasi CAT & Belajar SKD CPNS
cd /d "D:\HAMDANI\PROJECT_DONE\APLIKASI\WEB\hampns"

if not exist "node_modules" (
  echo Menginstal dependensi pertama kali...
  call npm install
)

if not exist "dist" (
  echo Membangun versi produksi PWA...
  call npm run build
)

echo.
echo Menjalankan HamPNS di http://localhost:4173 ...
echo (Tidak perlu mengaktifkan Laragon. Tekan Ctrl+C atau tutup jendela ini untuk berhenti.)
echo.
start "" "http://localhost:4173"
call npm run preview -- --port 4173 --host

