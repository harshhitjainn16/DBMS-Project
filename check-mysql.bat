@echo off
echo.
echo ========================================
echo   MySQL Setup Checker
echo ========================================
echo.

REM Check if MySQL is installed
echo [1/5] Checking for MySQL installation...

REM Check common MySQL installation paths
set MYSQL_FOUND=0

if exist "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" (
    set MYSQL_PATH=C:\Program Files\MySQL\MySQL Server 8.0\bin
    set MYSQL_FOUND=1
    echo [OK] MySQL found at: %MYSQL_PATH%
)

if exist "C:\Program Files\MySQL\MySQL Server 5.7\bin\mysql.exe" (
    set MYSQL_PATH=C:\Program Files\MySQL\MySQL Server 5.7\bin
    set MYSQL_FOUND=1
    echo [OK] MySQL found at: %MYSQL_PATH%
)

if exist "C:\xampp\mysql\bin\mysql.exe" (
    set MYSQL_PATH=C:\xampp\mysql\bin
    set MYSQL_FOUND=1
    echo [OK] XAMPP MySQL found at: %MYSQL_PATH%
)

if exist "C:\wamp64\bin\mysql\mysql8.0.27\bin\mysql.exe" (
    set MYSQL_PATH=C:\wamp64\bin\mysql\mysql8.0.27\bin
    set MYSQL_FOUND=1
    echo [OK] WAMP MySQL found at: %MYSQL_PATH%
)

if %MYSQL_FOUND%==0 (
    echo [FAIL] MySQL is NOT installed!
    echo.
    echo Please install MySQL using one of these options:
    echo   1. XAMPP ^(Recommended^): https://www.apachefriends.org/download.html
    echo   2. MySQL Server: https://dev.mysql.com/downloads/installer/
    echo.
    pause
    exit /b 1
)

echo.
echo [2/5] Checking if MySQL service is running...

REM Check if MySQL service is running
sc query MySQL 2>nul | find "RUNNING" >nul
if %ERRORLEVEL%==0 (
    echo [OK] MySQL service is running
) else (
    sc query MySQL80 2>nul | find "RUNNING" >nul
    if %ERRORLEVEL%==0 (
        echo [OK] MySQL80 service is running
    ) else (
        echo [WARN] MySQL service is NOT running
        echo.
        echo To start MySQL:
        echo   - For XAMPP: Open XAMPP Control Panel and click Start for MySQL
        echo   - For MySQL Server: Run 'net start MySQL' as Administrator
        echo.
    )
)

echo.
echo [3/5] Testing MySQL connection...

REM Try to connect to MySQL
"%MYSQL_PATH%\mysql.exe" -u root -p --execute="SELECT 'Connection successful!' as Status;" 2>nul
if %ERRORLEVEL%==0 (
    echo [OK] MySQL connection successful
) else (
    echo [WARN] Could not connect to MySQL
    echo Please check your MySQL password and try again
)

echo.
echo [4/5] Checking if database exists...

"%MYSQL_PATH%\mysql.exe" -u root -p --execute="USE event_management; SELECT 'Database exists!' as Status;" 2>nul
if %ERRORLEVEL%==0 (
    echo [OK] Database 'event_management' exists
) else (
    echo [WARN] Database 'event_management' does NOT exist
    echo.
    echo To create the database, run these commands in MySQL:
    echo   CREATE DATABASE event_management;
    echo   USE event_management;
    echo   SOURCE D:\Harshit\DBMS Project\database\schema.sql;
    echo.
)

echo.
echo [5/5] Summary
echo ========================================
echo.

if %MYSQL_FOUND%==1 (
    echo Next steps:
    echo   1. Make sure MySQL service is running
    echo   2. Create database if it doesn't exist
    echo   3. Import schema from: database\schema.sql
    echo   4. Restart backend: npm run dev
    echo.
) else (
    echo You need to install MySQL first!
)

echo.
pause
