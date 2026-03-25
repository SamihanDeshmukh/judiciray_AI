@echo off
color 0A
title AI Judiciary - Backend Server (DO NOT CLOSE)

echo ===================================================
echo     STARTING AI JUDICIARY BACKEND SERVER
echo ===================================================

echo [1/3] Killing any hidden stuck processes...
taskkill /F /IM python.exe >nul 2>&1

cd c:\Users\samih\OneDrive\Desktop\judiciary_ai\backend

echo [2/3] Rebuilding Database (Ensuring schema is perfect)...
python rebuild_db.py

echo [3/3] Launching API Server on Port 8005...
echo.
echo *** IMPORTANT: DO NOT CLOSE THIS WINDOW! ***
echo *** Leave it running in the background.  ***
echo.

python main.py

echo.
echo [SERVER CRASHED] The server unexpectedly stopped.
pause
