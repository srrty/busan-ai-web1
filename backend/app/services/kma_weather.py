import math
import time
import urllib.parse
from datetime import datetime, timezone, timedelta
from typing import Dict, Optional, Tuple
import httpx

from app.config import BUSAN_API_KEY
from app.models.schemas import WeatherObservation

KST = timezone(timedelta(hours=9))


def latlng_to_kma_grid(lat: float, lng: float) -> Tuple[int, int]:
    """Convert WGS84 lat/lng to KMA DFS grid (nx, ny) using Lambert Conformal Conic projection."""
    RE = 6371.00877
    GRID = 5.0
    SLAT1 = 30.0
    SLAT2 = 60.0
    OLON = 126.0
    OLAT = 38.0
    XO = 43
    YO = 136

    DEGRAD = math.pi / 180.0
    re = RE / GRID
    slat1 = SLAT1 * DEGRAD
    slat2 = SLAT2 * DEGRAD
    olon = OLON * DEGRAD
    olat = OLAT * DEGRAD

    sn = math.tan(math.pi * 0.25 + slat2 * 0.5) / math.tan(math.pi * 0.25 + slat1 * 0.5)
    sn = math.log(math.cos(slat1) / math.cos(slat2)) / math.log(sn)
    sf = math.tan(math.pi * 0.25 + slat1 * 0.5)
    sf = (math.pow(sf, sn) * math.cos(slat1)) / sn
    ro = math.tan(math.pi * 0.25 + olat * 0.5)
    ro = (re * sf) / math.pow(ro, sn)

    ra = math.tan(math.pi * 0.25 + lat * DEGRAD * 0.5)
    ra = (re * sf) / math.pow(ra, sn)
    theta = lng * DEGRAD - olon
    if theta > math.pi:
        theta -= 2.0 * math.pi
    if theta < -math.pi:
        theta += 2.0 * math.pi
    theta *= sn

    nx = math.floor(ra * math.sin(theta) + XO + 0.5)
    ny = math.floor(ro - ra * math.cos(theta) + YO + 0.5)
    return int(nx), int(ny)


class KmaWeatherService:
    API_URL = "https://apis.data.go.kr/1360000/VilageFcstInfoService_2.0/getUltraSrtNcst"

    def __init__(self):
        self._grid_cache: Dict[Tuple[int, int], Tuple[float, WeatherObservation]] = {}
        self._cache_duration: int = 600  # 10 minutes

    @property
    def _cache(self) -> Optional[WeatherObservation]:
        entry = self._grid_cache.get((98, 76))
        return entry[1] if entry else None

    def get_cached_weather(self, lat: Optional[float] = None, lng: Optional[float] = None) -> Optional[WeatherObservation]:
        grid = latlng_to_kma_grid(lat, lng) if (lat is not None and lng is not None) else (98, 76)
        entry = self._grid_cache.get(grid) or self._grid_cache.get((98, 76))
        return entry[1] if entry else None

    def is_cache_valid(self, grid: Tuple[int, int] = (98, 76)) -> bool:
        entry = self._grid_cache.get(grid)
        return bool(entry and (time.time() - entry[0] < self._cache_duration))

    async def fetch_weather(
        self,
        lat: Optional[float] = None,
        lng: Optional[float] = None,
        force_refresh: bool = False,
    ) -> Optional[WeatherObservation]:
        grid = latlng_to_kma_grid(lat, lng) if (lat is not None and lng is not None) else (98, 76)
        now = time.time()
        if not force_refresh and self.is_cache_valid(grid):
            return self._grid_cache[grid][1]

        if not BUSAN_API_KEY:
            return self.get_cached_weather(lat, lng)

        now_dt = datetime.now(KST)
        # 초단기실황은 매시 10분~40분 사이에 안정적으로 반영되므로 45분 이전이면 1시간 전 조회
        target_dt = now_dt - timedelta(hours=1) if now_dt.minute < 45 else now_dt
        base_date = target_dt.strftime("%Y%m%d")
        base_time = target_dt.strftime("%H00")

        encoded_key = urllib.parse.quote(BUSAN_API_KEY)
        nx, ny = grid
        url = (
            f"{self.API_URL}?serviceKey={encoded_key}&pageNo=1&numOfRows=20"
            f"&dataType=JSON&base_date={base_date}&base_time={base_time}&nx={nx}&ny={ny}"
        )

        try:
            async with httpx.AsyncClient(timeout=4.5) as client:
                resp = await client.get(url, headers={"User-Agent": "BusanEnvAI/1.0"})
                if resp.status_code == 200:
                    data = resp.json()
                    items = data.get("response", {}).get("body", {}).get("items", {}).get("item", [])
                    if items:
                        t1h, rn1, reh, wsd = None, None, None, None
                        for it in items:
                            cat = it.get("category")
                            val = it.get("obsrValue")
                            try:
                                f_val = float(val) if val is not None else None
                            except ValueError:
                                f_val = None

                            if cat == "T1H":
                                t1h = f_val
                            elif cat == "RN1":
                                rn1 = f_val
                            elif cat == "REH":
                                reh = f_val
                            elif cat == "WSD":
                                wsd = f_val

                        obs = WeatherObservation(
                            baseDate=base_date,
                            baseTime=base_time,
                            temperature=t1h,
                            precipitation=rn1,
                            humidity=reh,
                            windSpeed=wsd,
                        )
                        self._grid_cache[grid] = (now, obs)
                        return obs
        except Exception as e:
            print(f"[KMA API Notice] Public API delay/timeout ({grid}): {e}")

        return self.get_cached_weather(lat, lng)


kma_weather_service = KmaWeatherService()
