@echo off
cd /d "%~dp0"
echo Valor mockups: http://127.0.0.1:4400/
echo Keep this window open while you look. Close it to stop.
start "" http://127.0.0.1:4400/
node preview\server.js "%~dp0mockups" 4400
pause
