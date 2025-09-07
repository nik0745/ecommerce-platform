@echo off
echo Starting GoCart Frontend...
echo.
echo Make sure you have Node.js installed and the backend is running!
echo.
cd frontend
echo Installing dependencies...
npm install
echo.
echo Starting development server...
npm run dev
pause

