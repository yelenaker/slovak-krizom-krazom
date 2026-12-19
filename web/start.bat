@echo off
rem Starts a local server for the site (needed for audio, microphone and the book viewer)
cd /d "%~dp0.."
start "" http://localhost:8765/web/
python -m http.server 8765
