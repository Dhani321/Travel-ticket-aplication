@echo off
echo Starting TravelBook Backend Services...
echo.

echo [1/3] Starting User Service (Port 3001)...
start "User Service" cmd /k "cd user-service && node server.js"
timeout /t 2 /nobreak >nul

echo [2/3] Starting Route Service (Port 3002)...
start "Route Service" cmd /k "cd route-service && node server.js"
timeout /t 2 /nobreak >nul

echo [3/3] Starting Booking Service (Port 3003)...
start "Booking Service" cmd /k "cd booking-service && node server.js"
timeout /t 2 /nobreak >nul

echo.
echo ✅ All backend services started!
echo.
echo Services running on:
echo - User Service:    http://localhost:3001
echo - Route Service:   http://localhost:3002
echo - Booking Service: http://localhost:3003
echo.
echo Press any key to exit...
pause >nul
