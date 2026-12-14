import time
import urllib.parse
from datetime import datetime, timezone, timedelta
from typing import List, Optional
import httpx

from app.config import BUSAN_API_KEY, CACHE_TTL_SECONDS
from app.data.stations_meta import WIND_STATIONS_META
from app.models.schemas import WindObservation

KST = timezone(timedelta(hours=9))


class BusanWindService:
    API_URL = "https://apis.data.go.kr/6260000/BusanWindInfoService/getWindInfo"

    def __init__(self):
        self._cached_data: List[WindObservation] = []
        self._last_fetched_at: float = 0
        self._cache_duration_seconds: int = CACHE_TTL_SECONDS
        self.is_sample_data: bool = False
        self.last_status: str = "init"  # live, cached, sample

    def is_cache_valid(self) -> bool:
        return bool(
            self._cached_data
            and not self.is_sample_data
            and (time.time() - self._last_fetched_at < self._cache_duration_seconds)
        )

    async def fetch_wind_info(self, force_refresh: bool = False) -> List[WindObservation]:
        now = time.time()
        if not force_refresh and self.is_cache_valid():
            self.last_status = "cached"
            return self._cached_data

        if not BUSAN_API_KEY:
            print("[Wind API Notice] BUSAN_API_KEY not configured; using sample data.")
            if self._cached_data and not self.is_sample_data:
                self.last_status = "cached"
                return self._cached_data
            return self._generate_fallback_or_empty()

        encoded_key = urllib.parse.quote(BUSAN_API_KEY)
        url = f"{self.API_URL}?serviceKey={encoded_key}&resultType=json&pageNo=1&numOfRows=50"

        try:
            async with httpx.AsyncClient(timeout=4.5) as client:
                resp = await client.get(url, headers={"User-Agent": "BusanEnvAI/1.0"})
                if resp.status_code != 200:
                    print(f"[Wind API Warning] Status code: {resp.status_code}")
                    if self._cached_data and not self.is_sample_data:
                        self.last_status = "cached"
                        return self._cached_data
                    return self._generate_fallback_or_empty()

                data = resp.json()
                items = data.get("response", {}).get("body", {}).get("items", {}).get("item", [])
                if not items:
                    print("[Wind API Warning] No items returned.")
                    if self._cached_data and not self.is_sample_data:
                        self.last_status = "cached"
                        return self._cached_data
                    return self._generate_fallback_or_empty()

                if isinstance(items, dict):
                    items = [items]

                parsed_list: List[WindObservation] = []
                now_dt = datetime.now(KST)

                def safe_float(v):
                    try:
                        return float(v) if v is not None and v != "" else None
                    except (ValueError, TypeError):
                        return None

                for item in items:
                    code = str(item.get("siteCode", "")).strip()
                    name = str(item.get("siteName", "")).strip()
                    obsr_dt = item.get("obsrDt")

                    ws1m = safe_float(item.get("windSpeed1m"))
                    wd1m = safe_float(item.get("windDirection1m"))
                    wd_nm1m = item.get("windDirectionNm1m")
                    ws10m = safe_float(item.get("windSpeed10m"))
                    wd10m = safe_float(item.get("windDirection10m"))
                    wd_nm10m = item.get("windDirectionNm10m")
                    ws_gust = safe_float(item.get("windSpeedGust"))
                    wd_gust = safe_float(item.get("windDirectionGust"))
                    wd_nm_gust = item.get("windDirectionNmGust")
                    sttus = item.get("sttus")
                    sttus_nm = item.get("sttusNm")

                    meta = WIND_STATIONS_META.get(code, {})
                    lat = meta.get("lat")
                    lng = meta.get("lng")
                    district = meta.get("district")
                    address = meta.get("address")
                    has_coord = meta.get("hasCoordinate", False)

                    is_stale = False
                    stale_reason = None
                    if obsr_dt:
                        try:
                            dt_obj = datetime.strptime(obsr_dt, "%Y-%m-%d %H:%M:%S").replace(tzinfo=KST)
                            diff = now_dt - dt_obj
                            if diff.total_seconds() > 3600 * 24:
                                is_stale = True
                                stale_reason = f"관측 시각이 현재보다 약 {int(diff.total_seconds() / 3600)}시간 이전 데이터입니다."
                        except Exception:
                            pass
                    else:
                        is_stale = True
                        stale_reason = "관측 시각 정보가 제공되지 않습니다."

                    obs = WindObservation(
                        siteCode=code,
                        siteName=name,
                        obsrDt=obsr_dt,
                        windSpeed1m=ws1m,
                        windDirection1m=wd1m,
                        windDirectionNm1m=wd_nm1m,
                        windSpeed10m=ws10m,
                        windDirection10m=wd10m,
                        windDirectionNm10m=wd_nm10m,
                        windSpeedGust=ws_gust,
                        windDirectionGust=wd_gust,
                        windDirectionNmGust=wd_nm_gust,
                        sttus=sttus,
                        sttusNm=sttus_nm,
                        lat=lat,
                        lng=lng,
                        district=district,
                        address=address,
                        hasCoordinate=has_coord,
                        isStale=is_stale,
                        staleReason=stale_reason,
                    )
                    parsed_list.append(obs)

                self._cached_data = parsed_list
                self._last_fetched_at = now
                self.is_sample_data = False
                self.last_status = "live"
                return parsed_list

        except Exception as e:
            print(f"[Wind API Error] Exception during fetch: {e}")
            if self._cached_data and not self.is_sample_data:
                self.last_status = "cached"
                return self._cached_data
            return self._generate_fallback_or_empty()

    def _generate_fallback_or_empty(self) -> List[WindObservation]:
        fallback_list = []
        now_str = datetime.now(KST).strftime("%Y-%m-%d %H:%M:%S")
        for code, meta in WIND_STATIONS_META.items():
            fallback_list.append(
                WindObservation(
                    siteCode=code,
                    siteName=meta["siteName"],
                    obsrDt=now_str,
                    windSpeed1m=2.1,
                    windDirection1m=270.0,
                    windDirectionNm1m="서",
                    windSpeed10m=2.8,
                    windDirection10m=270.0,
                    windDirectionNm10m="서",
                    windSpeedGust=3.5,
                    windDirectionGust=280.0,
                    windDirectionNmGust="서",
                    sttus="00",
                    sttusNm="예시 데이터",
                    lat=meta["lat"],
                    lng=meta["lng"],
                    district=meta["district"],
                    address=meta["address"],
                    hasCoordinate=True,
                    isStale=False,
                    staleReason="공공 API 키 미설정 또는 일시적 응답 지연으로 표시된 예시 데이터입니다.",
                )
            )
        self._cached_data = fallback_list
        self.is_sample_data = True
        self.last_status = "sample"
        return fallback_list


busan_wind_service = BusanWindService()
