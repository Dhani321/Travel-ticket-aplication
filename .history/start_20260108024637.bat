@echo off
echo ================================
echo   TravelBook Application
echo   Quick Start Script
echo ================================
echo.

echo Starting Backend Services...
cd backend
start "Backend Services" cmd /k start-all.bat
cd ..

timeout /t 3 /nobreak >nul

echo Starting Frontend...
cd frontend
start "Frontend - Next.js" cmd /k "npm run dev"
cd ..

echo.
echo ================================
echo   All Services Started!
echo ================================
echo.
echo Access the application at:
echo   Frontend: http://localhost:3000
echo.
echo Backend APIs:
echo   User:     http://localhost:3001
echo   Route:    http://localhost:3002
echo   Booking:  http://localhost:3003
echo.
echo Press any key to exit...
pause >nul
