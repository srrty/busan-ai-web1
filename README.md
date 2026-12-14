# 부산 환경변화 해석 AI (Busan Environmental Change Interpretation AI)

부산 시민과 부산을 방문하는 관광객이 부산 지역의 환경 관측 데이터를 지도에서 직관적으로 확인하고, AI 챗봇을 통해 환경 변화의 의미를 쉽게 이해할 수 있는 웹 서비스입니다.

---

## 🌊 주요 특징 및 핵심 콘셉트

1. **전체 화면 지도 기반 환경 대시보드 & 임의 지점 클릭 분석 (Point-and-Click)**
   - 부산 전역을 중심으로 20개 실시간 환경 관측소를 OpenStreetMap과 Leaflet 기반의 인터랙티브 마커로 표시합니다.
   - **지도의 아무 곳이나 클릭**하면 해당 좌표에 타깃 핀이 꽂히며, 가장 인접한 관측소와 거리, 실시간 풍속 변화, 기상청 기온·강수량, 대기질, AI 요약 브리핑 및 맞춤 캐릭터 카드가 즉시 열립니다.

2. **현재 위치 GPS 기능 (실시간 내 위치 환경 분석)**
   - 지도 좌측 하단의 **[📍 내 위치 (GPS)]** 버튼을 누르면 브라우저 Geolocation을 통해 현재 사용자의 위치로 지도가 이동합니다.
   - 내 위치를 기점으로 인근 관측소와의 거리, 실시간 온도, 강수량, 풍속 증감 상태를 한눈에 파악할 수 있습니다.

3. **부산 대표 마스코트 캐릭터 '바우(Bowoo)'의 실시간 상황별 일러스트 (상시 노출 & 체험 모드)**
   - 화면 좌측 상단에 바우 캐릭터 카드가 **상시 생생하게 노출**됩니다.
   - 특히 사용자가 직접 상황별 일러스트를 체험해볼 수 있는 탭이 제공됩니다:
     - 🌪️ **태풍 / 강풍 경보**: **전봇대를 양손으로 꽉 붙잡고 바람에 몸이 펄럭이며 날아갈 듯 버티는 역동적인 모션 애니메이션!**
     - 🌬️ **쌩쌩한 바람**: 모자를 꾹 누르고 스카프를 휘날리는 바우.
     - ☀️ **상쾌하고 시원한 바람**: 선글라스를 끼고 날개로 엄지척(따봉)을 날리는 바우.
     - 🍃 **고요한 무풍**: 조개 부채를 들고 살랑바람에 낮잠을 자는 바우.
     - 😷 **미세먼지 주의보**: KF94 마스크를 착용하고 측정기를 든 똑똑한 바우.
     - 🌧️ **비 내리는 날씨**: 노란 우비를 입고 투명 우산을 든 바우.
     - 🔍 **장기 미갱신 데이터**: 돋보기를 들고 관측소를 조사하는 탐정 바우.

4. **실제 공공 데이터 기반 AI 챗봇 (AI Environmental Explainer)**
   - 플로팅 챗봇 아이콘을 누르면 AI 대화 창이 열립니다.
   - 현재 지도에서 선택된 관측소 맥락을 질문에 자동으로 주입합니다.
   - 없는 수치를 지어내지 않고 실제 관측값과 계산된 변화량에만 근거하여 쉬운 한국어로 답변합니다.
   - 두 관측소 간의 풍속 비교 질문("광안리와 다대포 풍속 비교해줘")도 즉시 분석합니다.

---

## 📡 실제 연동된 공공 API 목록

| 공공 API 서비스명 | 제공 기관 | 주요 활용 데이터 | 연동 상태 |
|---|---|---|---|
| **부산광역시 실시간 풍향풍속 정보 서비스** | 부산광역시 | 20개 관측소 풍속, 풍향, 돌풍, 관측시각, 장비상태 | **실시간 연동 완료 (정상)** |
| **에어코리아 대기오염정보 (시도별 실시간)** | 한국환경공단 | 부산 36개 측정소 PM10, PM2.5, 오존, Khai | **실시간 연동 완료 (정상)** |
| **기상청 단기예보 조회서비스 (초단기실황)** | 기상청 | 부산 지역 실시간 기온, 강수량, 습도 | **실시간 연동 완료 (정상)** |

> **인증키 보안 원칙**: 인증키는 프런트엔드에 노출되지 않으며, 백엔드(`backend/.env`)에서 안전하게 관리됩니다.

---

## 💻 노트북 로컬 실행 방법

### 방법 1. 원클릭 실행 (가장 추천)
프로젝트 폴더 내의 **`run_app.bat`** 파일을 더블클릭합니다.
- 백엔드와 프로덕션 빌드 프론트엔드가 한 번에 실행됩니다.
- 브라우저를 열고 **`http://localhost:8000`** 으로 접속합니다.

### 방법 2. 개발자 모드 (Hot-Reload)
프로젝트 폴더 내의 **`run_dev.bat`** 파일을 더블클릭합니다.
- FastAPI 백엔드: `http://localhost:8000`
- Vite 프론트엔드: `http://localhost:3000`

### 방법 3. 수동 터미널 실행
1. **백엔드 실행**:
   ```bash
   set PYTHONPATH=backend
   python backend\run_backend.py
   ```
2. **프론트엔드 실행**:
   ```bash
   cd frontend
   npm run dev
   ```

---

## ☁️ Vercel 배포 방법

이 프로젝트는 **React(Vite) 정적 프론트엔드**와 **FastAPI(Python Serverless Function)**를 Vercel 한 프로젝트에서 함께 실행하도록 구성되어 있습니다.

### 1. Vercel 환경변수 설정 (필수)
Vercel 대시보드(`Project Settings → Environment Variables`) 또는 CLI에서 다음 환경변수를 등록하세요.

| 변수명 | 필수 여부 | 설명 |
|---|---|---|
| `BUSAN_API_KEY` | **필수** | 공공데이터포털 발급 Decoding 인증키 (미설정 시 예시 데이터 모드로 동작) |
| `GEMINI_API_KEY` | 선택 | Google Gemini API 키 (미입력 시 정밀 규칙 기반 해석 엔진 작동) |

### 2. 배포하기
- **GitHub 연동 배포 (권장)**:
  1. 본 저장소를 GitHub에 푸시합니다 (`.env` 및 `backend/.env`는 `.gitignore`로 자동 제외됨).
  2. [Vercel](https://vercel.com/new)에서 해당 저장소를 Import 합니다.
  3. Root Directory는 기본값(`.`)으로 두고, `vercel.json` 설정이 자동 적용됩니다.
  4. Environment Variables에 `BUSAN_API_KEY`를 입력한 뒤 **Deploy**를 클릭합니다.
- **Vercel CLI 배포**:
  ```bash
  npx vercel login
  npx vercel --prod
  ```

---

## 📂 프로젝트 구조

```
부산 환경변화 해석 ai/
├── api/
│   └── index.py                     # Vercel Python Serverless 진입점 (FastAPI ASGI)
├── vercel.json                      # Vercel 빌드·정적 출력·API 리라이트 설정
├── requirements.txt                 # Vercel Python 의존성 목록
├── .env.example                     # 환경변수 예시 파일
├── backend/
│   ├── app/
│   │   ├── main.py                # FastAPI 메인 및 병렬 TTL 캐시 동기화
│   │   ├── config.py              # 환경변수 및 인증키 로드
│   │   ├── services/
│   │   │   ├── busan_wind.py      # 부산 풍향풍속 API 호출 및 엄밀한 파싱
│   │   │   ├── air_korea.py       # 에어코리아 대기오염 측정망 연동
│   │   │   ├── kma_weather.py     # 기상청 초단기실황 연동 (위경도→격자 변환)
│   │   │   ├── history_store.py   # 시계열 이력 및 이전 대비 변화량(diff) 산출
│   │   │   └── ai_explainer.py    # Gemini REST + 팩트 기반 AI 해석 엔진
│   │   ├── models/
│   │   │   └── schemas.py         # Pydantic 데이터 검증 스키마
│   │   └── data/
│   │       └── stations_meta.py   # 부산 20개 관측소 실측 검증 좌표 및 주소
│   ├── .env.example
│   ├── requirements.txt
│   └── run_backend.py
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── MapView.tsx         # Leaflet 전체화면 지도 & 상태별 마커 & GPS
│   │   │   ├── StationDetailPanel.tsx # 구역 클릭 시 슬라이드 상세 & 변화 분석
│   │   │   ├── PointAnalysisPanel.tsx # GPS/임의 지점 클릭 시 환경변화 패널
│   │   │   ├── CharacterStatus.tsx    # 마스코트 '바우' 상황별 SVG 일러스트
│   │   │   ├── ChatDrawer.tsx         # AI 챗봇 대화 드로어 (관측소 맥락 연동)
│   │   │   ├── FloatingControls.tsx   # 상단 플로팅 헤더, 검색창, 요약 칩
│   │   │   └── AboutModal.tsx         # 서비스 소개 및 공공데이터 출처
│   │   ├── services/api.ts
│   │   └── types/index.ts
│   └── package.json
├── run_app.bat                      # 통합 원클릭 실행 스크립트
├── run_dev.bat                      # 개발자 모드 실행 스크립트
└── test_suite.py                    # 엔드투엔드 API 검증 테스트
```

---

## 🧪 테스트 및 기능 검증 결과

`python test_suite.py`를 통해 모든 엔드포인트와 실제 공공데이터 파싱을 검증했습니다:

- [x] **공공 바람 API 파싱**: 부산 20개 관측소 실시간 데이터 정상 수신 (정상 19개소, 장기 미갱신 1개소 판별)
- [x] **대기질 및 날씨 결합**: 광안리해수욕장 등 관측소별 인근 에어코리아 대기질 및 기상청 기온(17.9℃), 습도(47%) 연동
- [x] **환경 변화량 분석**: 이전 관측값과 현재 관측값 비교(diff) 및 풍속 증감 상태 계산
- [x] **AI 챗봇 질의응답**:
  - 단일 관측소 질문 ("광안리해수욕장 바람 상태 알려줘") -> 실측 풍속, 돌풍, 쉬운 일상 한국어 비유 설명
  - 두 관측소 비교 질문 ("광안리와 다대포의 풍속을 비교해줘") -> 두 지점의 풍속 차이(4.4m/s) 및 지형적 특성 반영 해석
- [x] **캐릭터 시각화**: 날씨 및 바람 강도에 맞춰 전봇대 잡고 날아가는 바우 등 일러스트 SVG 정상 렌더링
