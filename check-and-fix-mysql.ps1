# Quick MySQL Check Script
Write-Host "`n=== MySQL Installation Checker ===" -ForegroundColor Cyan
Write-Host ""

# Check for MySQL
$mysqlPaths = @{
    "MySQL 8.0" = "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe"
    "MySQL 8.4" = "C:\Program Files\MySQL\MySQL Server 8.4\bin\mysql.exe"
    "XAMPP" = "C:\xampp\mysql\bin\mysql.exe"
    "WAMP" = "C:\wamp64\bin\mysql\mysql8.0.27\bin\mysql.exe"
}

$found = $false
$mysqlPath = ""
$mysqlType = ""

foreach ($key in $mysqlPaths.Keys) {
    if (Test-Path $mysqlPaths[$key]) {
        $mysqlPath = Split-Path $mysqlPaths[$key]
        $mysqlType = $key
        $found = $true
        break
    }
}

if ($found) {
    Write-Host "[OK] $mysqlType MySQL found at: $mysqlPath" -ForegroundColor Green
} else {
    Write-Host "[FAIL] MySQL is NOT installed on this computer!" -ForegroundColor Red
    Write-Host ""
    Write-Host "SOLUTION: Install MySQL using one of these:" -ForegroundColor Yellow
    Write-Host "  1. XAMPP (Easiest): https://www.apachefriends.org/" -ForegroundColor White
    Write-Host "  2. MySQL Server: https://dev.mysql.com/downloads/installer/" -ForegroundColor White
    Write-Host ""
    Read-Host "Press Enter to exit"
    exit
}

# Check if service is running
Write-Host ""
Write-Host "Checking MySQL service..." -ForegroundColor Cyan

$services = @("MySQL", "MySQL80", "MySQL84")
$running = $false

foreach ($svc in $services) {
    $service = Get-Service -Name $svc -ErrorAction SilentlyContinue
    if ($service) {
        if ($service.Status -eq "Running") {
            Write-Host "[OK] MySQL service '$svc' is RUNNING" -ForegroundColor Green
            $running = $true
            break
        } else {
            Write-Host "[WARN] MySQL service '$svc' is STOPPED" -ForegroundColor Yellow
            Write-Host "Attempting to start..." -ForegroundColor Cyan
            try {
                Start-Service $svc -ErrorAction Stop
                Write-Host "[OK] Service started successfully!" -ForegroundColor Green
                $running = $true
                break
            } catch {
                Write-Host "[FAIL] Could not start service. Please start MySQL manually." -ForegroundColor Red
            }
        }
    }
}

if (-not $running) {
    Write-Host ""
    Write-Host "SOLUTION:" -ForegroundColor Yellow
    Write-Host "  - For XAMPP: Open XAMPP Control Panel, click 'Start' next to MySQL" -ForegroundColor White
    Write-Host "  - For MySQL: Open Services and start MySQL service" -ForegroundColor White
    Write-Host ""
}

# Test connection
if ($running) {
    Write-Host ""
    Write-Host "Testing MySQL connection..." -ForegroundColor Cyan
    Write-Host "Enter MySQL root password (or press Enter if no password): " -ForegroundColor Yellow -NoNewline
    $pass = Read-Host
    
    $env:Path += ";$mysqlPath"
    
    if ($pass -eq "") {
        $testResult = & "$mysqlPath\mysql.exe" -u root -e "SELECT 1;" 2>&1
    } else {
        $testResult = & "$mysqlPath\mysql.exe" -u root "-p$pass" -e "SELECT 1;" 2>&1
    }
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "[OK] MySQL connection successful!" -ForegroundColor Green
        
        # Check database
        Write-Host ""
        Write-Host "Checking for 'event_management' database..." -ForegroundColor Cyan
        
        if ($pass -eq "") {
            $dbCheck = & "$mysqlPath\mysql.exe" -u root -e "SHOW DATABASES LIKE 'event_management';" 2>&1
        } else {
            $dbCheck = & "$mysqlPath\mysql.exe" -u root "-p$pass" -e "SHOW DATABASES LIKE 'event_management';" 2>&1
        }
        
        if ($dbCheck -match "event_management") {
            Write-Host "[OK] Database 'event_management' exists!" -ForegroundColor Green
            Write-Host ""
            Write-Host "=== SETUP COMPLETE ===" -ForegroundColor Green
            Write-Host "Your MySQL is ready! Now:" -ForegroundColor Green
            Write-Host "  1. Restart backend: npm run dev" -ForegroundColor White
            Write-Host "  2. You should see 'Database connected successfully'" -ForegroundColor White
        } else {
            Write-Host "[WARN] Database does NOT exist" -ForegroundColor Yellow
            Write-Host ""
            Write-Host "Creating database..." -ForegroundColor Cyan
            
            if ($pass -eq "") {
                & "$mysqlPath\mysql.exe" -u root -e "CREATE DATABASE event_management;"
            } else {
                & "$mysqlPath\mysql.exe" -u root "-p$pass" -e "CREATE DATABASE event_management;"
            }
            
            if ($LASTEXITCODE -eq 0) {
                Write-Host "[OK] Database created!" -ForegroundColor Green
                
                Write-Host "Importing schema..." -ForegroundColor Cyan
                $schemaFile = "D:\Harshit\DBMS Project\database\schema.sql"
                
                if ($pass -eq "") {
                    Get-Content $schemaFile | & "$mysqlPath\mysql.exe" -u root event_management
                } else {
                    Get-Content $schemaFile | & "$mysqlPath\mysql.exe" -u root "-p$pass" event_management
                }
                
                if ($LASTEXITCODE -eq 0) {
                    Write-Host "[OK] Schema imported successfully!" -ForegroundColor Green
                    Write-Host ""
                    Write-Host "=== SETUP COMPLETE ===" -ForegroundColor Green
                    Write-Host "Everything is ready! Now:" -ForegroundColor Green
                    Write-Host "  1. Restart backend: npm run dev" -ForegroundColor White
                    Write-Host "  2. You should see 'Database connected successfully'" -ForegroundColor White
                    
                    # Update .env
                    $envFile = "D:\Harshit\DBMS Project\backend\.env"
                    $envContent = Get-Content $envFile
                    $envContent = $envContent -replace "DB_PASSWORD=.*", "DB_PASSWORD=$pass"
                    $envContent | Set-Content $envFile
                    Write-Host "  3. .env file updated with your password" -ForegroundColor White
                } else {
                    Write-Host "[FAIL] Schema import failed" -ForegroundColor Red
                }
            } else {
                Write-Host "[FAIL] Could not create database" -ForegroundColor Red
            }
        }
    } else {
        Write-Host "[FAIL] Connection failed!" -ForegroundColor Red
        Write-Host "Error: Wrong password or MySQL not accessible" -ForegroundColor Red
    }
}

Write-Host ""
Read-Host "Press Enter to exit"
