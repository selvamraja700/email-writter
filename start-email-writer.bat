@echo off
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0start-email-writer.ps1"
if errorlevel 1 pause
