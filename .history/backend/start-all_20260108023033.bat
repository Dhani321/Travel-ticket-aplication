@echo off
echo Starting TravelBook Backend Services...
echo.

start "User Service" cmd /k "cd /d d:\laragon\www\TravelBookApp\backend\user-service && node server.js"
timeout /t 2 /nobreak >nul

start "Route Service" cmd /k "cd /d d:\laragon\www\TravelBookApp\backend\route-service && node server.js"
timeout /t 2 /nobreak >nul

start "Booking Service" cmd /k "cd /d d:\laragon\www\TravelBookApp\backend\booking-service && node server.js"
timeout /t 2 /nobreak >nul

echo.
echo All services started!
echo User Service: http://localhost:3001
echo Route Service: http://localhost:3002
echo Booking Service: http://localhost:3003
echo.
pause
