@echo off
echo Starting TravelBook Backend Services...
echo.

echo Starting User Service on port 3001...
start "User Service" cmd /k "cd /d d:\laragon\www\TravelBookApp\backend\user-service && node server.js"
timeout /t 2 /nobreak >nul

echo Starting Route Service on port 3002...
start "Route Service" cmd /k "cd /d d:\laragon\www\TravelBookApp\backend\route-service && node server.js"
timeout /t 2 /nobreak >nul

echo Starting Booking Service on port 3003...
start "Booking Service" cmd /k "cd /d d:\laragon\www\TravelBookApp\backend\booking-service && node server.js"
timeout /t 2 /nobreak >nul

echo.
echo All backend services started!
echo Check the opened windows for each service status.
pause
