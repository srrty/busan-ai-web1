@echo off
chcp 65001 > nul
title 부산 환경변화 해석 AI [개발자 모드]

echo ========================================================
echo   부산 환경변화 해석 AI - 개발자 모드 (Hot Reload)
echo ========================================================
echo.
echo [1] FastAPI 백엔드 서버 시작 (포트 8000)...
start "Busan AI Backend" cmd /k "set PYTHONPATH=backend && python backend\run_backend.py"

echo [2] Vite 프론트엔드 개발 서버 시작 (포트 3000)...
start "Busan AI Frontend" cmd /k "cd frontend && npm run dev"

echo.
echo ========================================================
echo  * 프론트엔드 UI: http://localhost:3000
echo  * 백엔드 API: http://localhost:8000
echo ========================================================
