# Event Management System Startup Script
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "  Starting Event Management System" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

# Start Backend
Write-Host "[1/2] Starting Backend Server..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'D:\Harshit\DBMS Project\backend'; Write-Host '=== Backend Server ===' -ForegroundColor Green; npm run dev"

Start-Sleep -Seconds 3

# Start Frontend
Write-Host "[2/2] Starting Frontend React App..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'D:\Harshit\DBMS Project\frontend'; Write-Host '=== Frontend App ===' -ForegroundColor Green; npm start"

Start-Sleep -Seconds 2

Write-Host "`n========================================" -ForegroundColor Green
Write-Host "  Both servers are starting!" -ForegroundColor Green
Write-Host "========================================`n" -ForegroundColor Green

Write-Host "Backend:  http://localhost:5000" -ForegroundColor White
Write-Host "Frontend: http://localhost:3000" -ForegroundColor White
Write-Host ""
Write-Host "Login Credentials:" -ForegroundColor Yellow
Write-Host "  Username: admin" -ForegroundColor White
Write-Host "  Password: admin123" -ForegroundColor White
Write-Host ""
Write-Host "The browser will open automatically in a few seconds..." -ForegroundColor Cyan

Start-Sleep -Seconds 8

# Open browser
Start-Process "http://localhost:3000"

Write-Host "`nBrowser opened! You can close this window." -ForegroundColor Green
Write-Host ""
Read-Host "Press Enter to exit"
