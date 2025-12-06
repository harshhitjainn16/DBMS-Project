# MySQL Setup Checker for Event Management System
Write-Host "`n========================================"
Write-Host "   MySQL Setup Checker" -ForegroundColor Cyan
Write-Host "========================================`n"

$mysqlFound = $false
$mysqlPath = ""
$mysqlService = ""

# Check for MySQL installations
Write-Host "[1/5] Checking for MySQL installation..." -ForegroundColor Yellow

$possiblePaths = @(
    "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe",
    "C:\Program Files\MySQL\MySQL Server 8.4\bin\mysql.exe",
    "C:\Program Files\MySQL\MySQL Server 5.7\bin\mysql.exe",
    "C:\xampp\mysql\bin\mysql.exe",
    "C:\wamp64\bin\mysql\mysql8.0.27\bin\mysql.exe",
    "C:\wamp\bin\mysql\mysql8.0.27\bin\mysql.exe"
)

foreach ($path in $possiblePaths) {
    if (Test-Path $path) {
        $mysqlPath = Split-Path $path -Parent
        $mysqlFound = $true
        Write-Host "[OK] MySQL found at: $mysqlPath" -ForegroundColor Green
        break
    }
}

if (-not $mysqlFound) {
    Write-Host "[FAIL] MySQL is NOT installed!" -ForegroundColor Red
    Write-Host "`nPlease install MySQL using one of these options:" -ForegroundColor Yellow
    Write-Host "  1. XAMPP (Recommended): https://www.apachefriends.org/download.html" -ForegroundColor White
    Write-Host "  2. MySQL Server: https://dev.mysql.com/downloads/installer/" -ForegroundColor White
    Write-Host "`nAfter installation, run this script again.`n"
    Read-Host "Press Enter to exit"
    exit 1
}

# Check if MySQL service is running
Write-Host "`n[2/5] Checking if MySQL service is running..." -ForegroundColor Yellow

$services = @("MySQL", "MySQL80", "MySQL84", "MySQL57")
$serviceRunning = $false

foreach ($svc in $services) {
    $service = Get-Service -Name $svc -ErrorAction SilentlyContinue
    if ($service -and $service.Status -eq "Running") {
        Write-Host "[OK] $svc service is running" -ForegroundColor Green
        $mysqlService = $svc
        $serviceRunning = $true
        break
    }
}

if (-not $serviceRunning) {
    Write-Host "[WARN] MySQL service is NOT running" -ForegroundColor Red
    Write-Host "`nTo start MySQL:" -ForegroundColor Yellow
    Write-Host "  - For XAMPP: Open XAMPP Control Panel and click 'Start' for MySQL" -ForegroundColor White
    Write-Host "  - For MySQL Server: Run as Administrator: net start MySQL" -ForegroundColor White
    Write-Host "`nWould you like to try starting MySQL service? (Y/N)" -ForegroundColor Yellow
    
    $response = Read-Host
    if ($response -eq 'Y' -or $response -eq 'y') {
        foreach ($svc in $services) {
            try {
                Start-Service -Name $svc -ErrorAction Stop
                Write-Host "[OK] Started $svc service" -ForegroundColor Green
                $serviceRunning = $true
                break
            } catch {
                # Try next service
            }
        }
        
        if (-not $serviceRunning) {
            Write-Host "[FAIL] Could not start MySQL service automatically" -ForegroundColor Red
            Write-Host "Please start it manually from XAMPP Control Panel or Services" -ForegroundColor Yellow
        }
    }
}

# Check MySQL connection
Write-Host "`n[3/5] Testing MySQL connection..." -ForegroundColor Yellow

if ($serviceRunning) {
    $env:Path += ";$mysqlPath"
    
    Write-Host "Enter MySQL root password (press Enter if no password): " -ForegroundColor Cyan -NoNewline
    $password = Read-Host
    
    $testQuery = "SELECT 'Connection successful!' as Status;"
    
    if ([string]::IsNullOrEmpty($password)) {
        $result = & "$mysqlPath\mysql.exe" -u root --execute=$testQuery 2>&1
    } else {
        $result = & "$mysqlPath\mysql.exe" -u root -p$password --execute=$testQuery 2>&1
    }
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "[OK] MySQL connection successful" -ForegroundColor Green
        
        # Check if database exists
        Write-Host "`n[4/5] Checking if database exists..." -ForegroundColor Yellow
        
        $dbQuery = "USE event_management; SELECT 'Database exists!' as Status;"
        
        if ([string]::IsNullOrEmpty($password)) {
            $dbResult = & "$mysqlPath\mysql.exe" -u root --execute=$dbQuery 2>&1
        } else {
            $dbResult = & "$mysqlPath\mysql.exe" -u root -p$password --execute=$dbQuery 2>&1
        }
        
        if ($LASTEXITCODE -eq 0) {
            Write-Host "[OK] Database 'event_management' exists" -ForegroundColor Green
        } else {
            Write-Host "[WARN] Database 'event_management' does NOT exist" -ForegroundColor Red
            Write-Host "`nWould you like to create it now? (Y/N)" -ForegroundColor Yellow
            
            $createDb = Read-Host
            if ($createDb -eq 'Y' -or $createDb -eq 'y') {
                Write-Host "`nCreating database..." -ForegroundColor Cyan
                
                $createQuery = "CREATE DATABASE event_management;"
                
                if ([string]::IsNullOrEmpty($password)) {
                    & "$mysqlPath\mysql.exe" -u root --execute=$createQuery
                } else {
                    & "$mysqlPath\mysql.exe" -u root -p$password --execute=$createQuery
                }
                
                if ($LASTEXITCODE -eq 0) {
                    Write-Host "[OK] Database created successfully" -ForegroundColor Green
                    
                    Write-Host "`nImporting schema..." -ForegroundColor Cyan
                    $schemaPath = "D:\Harshit\DBMS Project\database\schema.sql"
                    
                    if ([string]::IsNullOrEmpty($password)) {
                        Get-Content $schemaPath | & "$mysqlPath\mysql.exe" -u root event_management
                    } else {
                        Get-Content $schemaPath | & "$mysqlPath\mysql.exe" -u root -p$password event_management
                    }
                    
                    if ($LASTEXITCODE -eq 0) {
                        Write-Host "[OK] Schema imported successfully!" -ForegroundColor Green
                    } else {
                        Write-Host "[FAIL] Failed to import schema" -ForegroundColor Red
                    }
                } else {
                    Write-Host "[FAIL] Failed to create database" -ForegroundColor Red
                }
            }
        }
        
        # Update .env file
        Write-Host "`n[5/5] Updating .env file..." -ForegroundColor Yellow
        
        $envPath = "D:\Harshit\DBMS Project\backend\.env"
        $envContent = Get-Content $envPath
        
        $envContent = $envContent -replace "DB_PASSWORD=.*", "DB_PASSWORD=$password"
        $envContent | Set-Content $envPath
        
        Write-Host "[OK] .env file updated with password" -ForegroundColor Green
        
    } else {
        Write-Host "[FAIL] Could not connect to MySQL" -ForegroundColor Red
        Write-Host "Error: $result" -ForegroundColor Red
        Write-Host "`nPlease check your MySQL password and try again" -ForegroundColor Yellow
    }
} else {
    Write-Host "[SKIP] MySQL service is not running, skipping connection test" -ForegroundColor Yellow
}

# Summary
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "   Summary" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

if ($mysqlFound -and $serviceRunning) {
    Write-Host "✓ MySQL is installed and running" -ForegroundColor Green
    Write-Host "`nNext steps:" -ForegroundColor Yellow
    Write-Host "  1. Restart your backend: npm run dev" -ForegroundColor White
    Write-Host "  2. Start frontend: npm start" -ForegroundColor White
    Write-Host "  3. Open browser: http://localhost:3000" -ForegroundColor White
    Write-Host "  4. Login with: admin / admin123`n" -ForegroundColor White
} else {
    Write-Host "⚠ Setup incomplete" -ForegroundColor Yellow
    Write-Host "`nPlease complete the steps above and run this script again.`n" -ForegroundColor White
}

Read-Host "Press Enter to exit"
