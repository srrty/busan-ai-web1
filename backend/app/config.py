import os
from pathlib import Path
from dotenv import load_dotenv

BACKEND_DIR = Path(__file__).resolve().parent.parent
ROOT_DIR = BACKEND_DIR.parent

# 로컬 실행 시 backend/.env 및 프로젝트 루트 .env 순서로 로드 (Vercel 환경에서는 시스템 환경변수 사용)
for env_candidate in (BACKEND_DIR / ".env", ROOT_DIR / ".env"):
    if env_candidate.exists():
        load_dotenv(dotenv_path=env_candidate, override=False)

BUSAN_API_KEY = os.getenv("BUSAN_API_KEY", "").strip()
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "").strip()
PORT = int(os.getenv("PORT", "8000"))
HOST = os.getenv("HOST", "127.0.0.1")
CACHE_TTL_SECONDS = int(os.getenv("CACHE_TTL_SECONDS", "60"))
IS_VERCEL = bool(os.getenv("VERCEL"))
