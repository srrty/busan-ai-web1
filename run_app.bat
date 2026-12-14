@echo off
chcp 65001 > nul
title 부산 환경변화 해석 AI - 실행 관리자

echo ========================================================
echo       부산 환경변화 해석 AI (Busan Environment AI)
echo ========================================================
echo.
echo [1/3] Python 환경 및 백엔드 의존성 확인 중...
python -c "import fastapi, uvicorn, httpx" 2>nul
if %errorlevel% neq 0 (
    echo [알림] 백엔드 패키지 설치 진행 중...
    pip install -r backend\requirements.txt
)

echo [2/3] 프론트엔드 빌드 상태 점검 중...
if not exist "frontend\dist\index.html" (
    echo [알림] 프론트엔드 프로덕션 빌드 생성 중...
    cd frontend
    call npm install
    call npm run build
    cd ..
)

echo [3/3] 통합 서비스 기동 중... (http://localhost:8000)
echo.
echo ========================================================
echo  * 서비스 접속 주소: http://localhost:8000
echo  * API 명세서(Swagger): http://localhost:8000/docs
echo  * 종료하려면 이 창에서 Ctrl+C 를 누르세요.
echo ========================================================
echo.

set PYTHONPATH=backend
python backend\run_backend.py
pause
