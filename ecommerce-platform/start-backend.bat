@echo off
echo Starting MixIt Backend Server...
cd /d "C:\Users\DELL\Downloads\mixit\mixit\ecommerce-platform\backend"
py -m uvicorn main:app --reload --port 8000 --host 0.0.0.0
pause
