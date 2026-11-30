@echo off
echo Abre http://localhost:3000/proyecto1.html
echo Presiona Ctrl+C para detener el servidor.
py -3 -m http.server 3000 --bind 127.0.0.1 --directory "%~dp0."
