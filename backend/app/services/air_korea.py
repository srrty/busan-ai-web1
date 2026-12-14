import time
import math
import urllib.parse
from typing import Dict, Optional
import httpx

from app.config import BUSAN_API_KEY
from app.data.stations_meta import AIR_STATIONS_META
from app.models.schemas import AirQualityObservation


class AirKoreaService:
    API_URL = "https://apis.data.go.kr/B552584/ArpltnInforInqireSvc/getCtprvnRltmMesureDnsty"

    def __init__(self):
        self._cache: Dict[str, AirQualityObservation] = {}
        self._last_fetch: float = 0
        self._cache_duration: int = 180  # 3 minutes

    def is_cache_valid(self) -> bool:
        return bool(self._cache and (time.time() - self._last_fetch < self._cache_duration))

    async def fetch_air_quality(self, force_refresh: bool = False) -> Dict[str, AirQualityObservation]:
        now = time.time()
        if not force_refresh and self.is_cache_valid():
            return self._cache

        if not BUSAN_API_KEY:
            return self._cache

        encoded_key = urllib.parse.quote(BUSAN_API_KEY)
        sido_encoded = urllib.parse.quote("부산")
        url = f"{self.API_URL}?serviceKey={encoded_key}&returnType=json&numOfRows=40&pageNo=1&sidoName={sido_encoded}&ver=1.0"

        try:
            async with httpx.AsyncClient(timeout=4.5) as client:
                resp = await client.get(url, headers={"User-Agent": "BusanEnvAI/1.0"})
                if resp.status_code != 200:
                    return self._cache

                data = resp.json()
                items = data.get("response", {}).get("body", {}).get("items", [])
                result = {}

                for item in items:
                    name = str(item.get("stationName", "")).strip()
                    meta = AIR_STATIONS_META.get(name, {})

                    obs = AirQualityObservation(
                        stationName=name,
                        dataTime=item.get("dataTime"),
                        pm10Value=item.get("pm10Value"),
                        pm25Value=item.get("pm25Value"),
                        o3Value=item.get("o3Value"),
                        khaiValue=item.get("khaiValue"),
                        khaiGrade=item.get("khaiGrade"),
                        lat=meta.get("lat"),
                        lng=meta.get("lng"),
                        district=meta.get("district"),
                    )
                    result[name] = obs

                if result:
                    self._cache = result
                    self._last_fetch = now

                return self._cache
        except Exception as e:
            print(f"[AirKorea API Error] {e}")
            return self._cache

    def get_nearest_air_station(self, lat: Optional[float], lng: Optional[float]) -> Optional[AirQualityObservation]:
        if not lat or not lng or not self._cache:
            return next(iter(self._cache.values())) if self._cache else None

        min_dist = float("inf")
        nearest = None

        for obs in self._cache.values():
            if obs.lat and obs.lng:
                d = math.hypot(obs.lat - lat, obs.lng - lng)
                if d < min_dist:
                    min_dist = d
                    nearest = obs

        return nearest or (next(iter(self._cache.values())) if self._cache else None)


air_korea_service = AirKoreaService()
