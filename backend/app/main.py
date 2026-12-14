import asyncio
import math
from datetime import datetime, timezone, timedelta
from typing import Optional
from pathlib import Path

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse

from app.models.schemas import (
    StationListResponse,
    StationDetailResponse,
    ChatRequest,
    ChatResponse,
    LocationAnalysisResponse,
)
from app.services.busan_wind import busan_wind_service
from app.services.air_korea import air_korea_service
from app.services.kma_weather import kma_weather_service
from app.services.history_store import history_store
from app.services.ai_explainer import ai_explainer_service
from app.config import IS_VERCEL

KST = timezone(timedelta(hours=9))
FRONTEND_DIST = Path(__file__).resolve().parent.parent.parent / "frontend" / "dist"

app = FastAPI(
    title="부산 환경변화 해석 AI 백엔드 API",
    description="부산 공공 관측망 기반 실시간 환경 데이터 수집, 변화량 분석 및 AI 해석 서비스",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

_sync_lock: Optional[asyncio.Lock] = None


def _get_sync_lock() -> asyncio.Lock:
    global _sync_lock
    if _sync_lock is None:
        _sync_lock = asyncio.Lock()
    return _sync_lock


async def ensure_fresh_data(
    force: bool = False,
    lat: Optional[float] = None,
    lng: Optional[float] = None,
) -> None:
    """
    서버리스(Vercel) 및 로컬 환경 모두에서 동작하는 병렬 TTL 캐시 동기화.
    캐시가 유효하면 0ms 즉시 반환하고, 만료 시 3개 공공 API를 병렬(asyncio.gather) 호출합니다.
    """
    need_wind = force or not busan_wind_service.is_cache_valid()
    need_air = force or not air_korea_service.is_cache_valid()
    need_weather = force or not kma_weather_service.is_cache_valid()

    if not (need_wind or need_air or need_weather):
        # 특정 좌표용 KMA 격자만 추가로 필요할 수 있음
        if lat is not None and lng is not None:
            await kma_weather_service.fetch_weather(lat=lat, lng=lng, force_refresh=False)
        return

    async with _get_sync_lock():
        tasks = []
        fetch_wind = force or not busan_wind_service.is_cache_valid()
        fetch_air = force or not air_korea_service.is_cache_valid()
        fetch_weather = force or not kma_weather_service.is_cache_valid()

        if fetch_wind:
            tasks.append(("wind", busan_wind_service.fetch_wind_info(force_refresh=force)))
        if fetch_air:
            tasks.append(("air", air_korea_service.fetch_air_quality(force_refresh=force)))
        if fetch_weather:
            tasks.append(("weather", kma_weather_service.fetch_weather(lat=lat, lng=lng, force_refresh=force)))

        if not tasks:
            return

        results = await asyncio.gather(*(coro for _, coro in tasks), return_exceptions=True)
        for (kind, _), res in zip(tasks, results):
            if isinstance(res, Exception):
                print(f"[Sync Warning:{kind}] {res}")
            elif kind == "wind" and res:
                # 실제 데이터이거나 아직 저장된 데이터가 없을 때만 이력 반영
                if not busan_wind_service.is_sample_data or not history_store.get_all_stations():
                    history_store.update_stations(res)


@app.get("/api/health")
def health_check():
    return {
        "service": "부산 환경변화 해석 AI API",
        "status": "online",
        "vercel": IS_VERCEL,
        "time": datetime.now(KST).strftime("%Y-%m-%d %H:%M:%S"),
    }


@app.get("/api/stations", response_model=StationListResponse)
async def get_stations(refresh: bool = False):
    await ensure_fresh_data(force=refresh)

    stations = history_store.get_all_stations()
    if not stations:
        stations = busan_wind_service._generate_fallback_or_empty()
        history_store.update_stations(stations)

    total = len(stations)
    normal = sum(1 for s in stations if s.sttusNm == "정상" and not s.isStale)
    abnormal = sum(1 for s in stations if s.sttusNm != "정상")
    stale = sum(1 for s in stations if s.isStale)

    speeds = [s.windSpeed1m for s in stations if s.windSpeed1m is not None and not s.isStale]
    avg_speed = sum(speeds) / len(speeds) if speeds else 2.0
    max_gust = max([s.windSpeedGust for s in stations if s.windSpeedGust is not None] or [0.0])

    weather = kma_weather_service.get_cached_weather()
    rain = weather.precipitation if weather else None

    summary_character = history_store.determine_character_emotion(
        speed=avg_speed,
        gust=max_gust,
        rain=rain,
    )

    return StationListResponse(
        totalCount=total,
        normalCount=normal,
        abnormalCount=abnormal,
        staleCount=stale,
        latestQueryTime=history_store.get_latest_query_time(),
        isSampleData=busan_wind_service.is_sample_data,
        dataSourceStatus=busan_wind_service.last_status,
        stations=stations,
        summaryCharacter=summary_character,
    )


@app.get("/api/stations/{site_code}", response_model=StationDetailResponse)
async def get_station_detail(site_code: str):
    await ensure_fresh_data(force=False)

    station = history_store.get_station(site_code)
    if not station:
        raise HTTPException(status_code=404, detail="관측소를 찾을 수 없습니다.")

    change = history_store.calculate_change(site_code)
    air_quality = air_korea_service.get_nearest_air_station(station.lat, station.lng)
    weather = await kma_weather_service.fetch_weather(lat=station.lat, lng=station.lng)

    pm10_val = None
    if air_quality and air_quality.pm10Value:
        try:
            pm10_val = float(air_quality.pm10Value)
        except ValueError:
            pass

    character = history_store.determine_character_emotion(
        speed=station.windSpeed1m,
        gust=station.windSpeedGust,
        is_stale=station.isStale,
        rain=weather.precipitation if weather else None,
        pm10=pm10_val,
    )

    history = history_store.get_history(site_code)

    return StationDetailResponse(
        station=station,
        change=change,
        airQuality=air_quality,
        weather=weather,
        character=character,
        history=history,
    )


def calculate_distance_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    r = 6371.0
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = math.sin(dlat / 2) ** 2 + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlon / 2) ** 2
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return round(r * c, 2)


@app.get("/api/location/analysis", response_model=LocationAnalysisResponse)
async def analyze_location(
    lat: float = Query(..., description="위도"),
    lng: float = Query(..., description="경도"),
    name: Optional[str] = Query(None),
):
    await ensure_fresh_data(force=False, lat=lat, lng=lng)

    stations = history_store.get_all_stations()
    if not stations:
        stations = busan_wind_service._generate_fallback_or_empty()
        history_store.update_stations(stations)

    nearest_station = None
    min_dist = float("inf")
    for st in stations:
        if st.lat is not None and st.lng is not None:
            dist = calculate_distance_km(lat, lng, st.lat, st.lng)
            if dist < min_dist:
                min_dist = dist
                nearest_station = st

    if not nearest_station:
        nearest_station = stations[0]
        min_dist = 0.0

    change = history_store.calculate_change(nearest_station.siteCode)
    air = air_korea_service.get_nearest_air_station(lat, lng)
    weather = await kma_weather_service.fetch_weather(lat=lat, lng=lng)

    pm10_val = None
    if air and air.pm10Value:
        try:
            pm10_val = float(air.pm10Value)
        except ValueError:
            pass

    character = history_store.determine_character_emotion(
        speed=nearest_station.windSpeed1m,
        gust=nearest_station.windSpeedGust,
        is_stale=nearest_station.isStale,
        rain=weather.precipitation if weather else None,
        pm10=pm10_val,
    )

    loc_str = name if (isinstance(name, str) and name.strip()) else f"선택 지점 ({round(lat, 4)}, {round(lng, 4)})"

    weather_parts = []
    if weather and weather.temperature is not None:
        weather_parts.append(f"기온 {weather.temperature}℃")
    if weather and weather.precipitation is not None:
        weather_parts.append(f"강수량 {weather.precipitation}mm")
    weather_text = (", ".join(weather_parts) + ". ") if weather_parts else "기상청 실황 정보 조회 대기 중. "

    speed_val = f"{nearest_station.windSpeed1m}m/s" if nearest_station.windSpeed1m is not None else "측정값 없음"
    air_text = f"인근 대기질은 미세먼지 {air.pm10Value}㎍/㎥ 수준입니다. " if (air and air.pm10Value) else ""
    sample_notice = " (현재 예시 데이터 모드)" if busan_wind_service.is_sample_data else ""

    ai_summary = (
        f"📍 현재 위치({loc_str})는 가장 인접한 [{nearest_station.siteName}] 관측소로부터 약 {min_dist}km 거리에 있습니다. "
        f"관측 풍속은 {speed_val}({change.speedChangeStatus})이며, {weather_text}"
        f"{air_text}"
        f"바우의 환경 조언: {character.description}{sample_notice}"
    )

    return LocationAnalysisResponse(
        lat=lat,
        lng=lng,
        locationName=loc_str,
        nearestStation=nearest_station,
        distanceKm=min_dist,
        change=change,
        airQuality=air,
        weather=weather,
        character=character,
        aiSummary=ai_summary,
    )


@app.get("/api/stations/{site_code}/history")
async def get_station_history(site_code: str):
    hist = history_store.get_history(site_code)
    return {"siteCode": site_code, "history": hist}


@app.get("/api/status")
async def get_system_status():
    await ensure_fresh_data(force=False)
    stations = history_store.get_all_stations()
    weather = kma_weather_service.get_cached_weather()
    air = air_korea_service._cache

    return {
        "status": "healthy",
        "isSampleData": busan_wind_service.is_sample_data,
        "dataSourceStatus": busan_wind_service.last_status,
        "apiConnections": {
            "busanWind": {
                "status": "sample" if busan_wind_service.is_sample_data else ("connected" if stations else "waiting"),
                "stationCount": len(stations),
            },
            "airKorea": {"status": "connected" if air else "waiting", "stationCount": len(air)},
            "kmaWeather": {
                "status": "connected" if weather else "waiting",
                "lastTime": f"{weather.baseDate} {weather.baseTime}" if weather else None,
            },
        },
        "currentTime": datetime.now(KST).strftime("%Y-%m-%d %H:%M:%S"),
        "cacheTtlSeconds": 60,
    }


@app.post("/api/chat", response_model=ChatResponse)
async def chat_with_ai(req: ChatRequest):
    await ensure_fresh_data(force=False)

    all_stations = history_store.get_all_stations()
    target_station = history_store.get_station(req.selectedSiteCode) if req.selectedSiteCode else None
    change_info = history_store.calculate_change(req.selectedSiteCode) if req.selectedSiteCode else None

    air = air_korea_service.get_nearest_air_station(
        target_station.lat if target_station else None,
        target_station.lng if target_station else None,
    )
    weather = await kma_weather_service.fetch_weather(
        lat=target_station.lat if target_station else None,
        lng=target_station.lng if target_station else None,
    )

    result = await ai_explainer_service.explain(
        question=req.question,
        target_station=target_station,
        change_info=change_info,
        all_stations=all_stations,
        air_info=air,
        weather_info=weather,
    )

    return ChatResponse(**result)


# 로컬 통합 서버 실행 시에만 프론트엔드 정적 빌드 서빙 (Vercel에서는 CDN이 정적 파일 서빙)
if not IS_VERCEL and FRONTEND_DIST.exists():
    @app.get("/")
    def read_root():
        return FileResponse(FRONTEND_DIST / "index.html")

    app.mount("/assets", StaticFiles(directory=FRONTEND_DIST / "assets"), name="assets")

    @app.get("/{full_path:path}")
    async def serve_spa(full_path: str):
        if full_path.startswith("api") or full_path.startswith("docs") or full_path.startswith("openapi.json"):
            raise HTTPException(status_code=404, detail="Not Found")

        file_path = FRONTEND_DIST / full_path
        if file_path.is_file():
            return FileResponse(file_path)
        return FileResponse(FRONTEND_DIST / "index.html")
else:
    @app.get("/")
    def read_root():
        return {
            "service": "부산 환경변화 해석 AI API",
            "status": "online",
            "vercel": IS_VERCEL,
            "docs_url": "/docs",
            "time": datetime.now(KST).strftime("%Y-%m-%d %H:%M:%S"),
        }
