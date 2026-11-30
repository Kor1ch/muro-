@echo off
echo Abre http://localhost:8000/proyecto1.html
echo Presiona Ctrl+C para detener el servidor.
py -3 -m http.server 8000 --bind 127.0.0.1 --directory "%~dp0."
