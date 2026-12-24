@echo off
title Sideline Sports - Update Video List
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0update-videos.ps1"
echo.
pause
