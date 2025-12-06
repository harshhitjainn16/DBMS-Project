@echo off
echo ========================================
echo   Starting Event Management System
echo ========================================
echo.

echo [1/2] Starting Backend Server...
start "Backend Server" cmd /k "cd /d D:\Harshit\DBMS Project\backend && npm run dev"
timeout /t 3 /nobreak >nul

echo [2/2] Starting Frontend React App...
start "Frontend App" cmd /k "cd /d D:\Harshit\DBMS Project\frontend && npm start"

echo.
echo ========================================
echo Both servers are starting!
echo.
echo Backend:  http://localhost:5000
echo Frontend: http://localhost:3000
echo.
echo Login: admin / admin123
echo ========================================
echo.
echo Press any key to exit this window...
pause >nul
