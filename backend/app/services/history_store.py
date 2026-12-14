from datetime import datetime, timezone, timedelta
from typing import Dict, List, Optional, Any
from app.models.schemas import WindObservation, WindChangeAnalysis, CharacterEmotion

KST = timezone(timedelta(hours=9))

class HistoryStore:
    def __init__(self):
        # siteCode -> list of historical WindObservation dicts (newest first)
        self._history: Dict[str, List[Dict[str, Any]]] = {}
        self._last_fetch_time: Optional[str] = None
        self._latest_stations: Dict[str, WindObservation] = {}

    def get_latest_query_time(self) -> str:
        return self._last_fetch_time or datetime.now(KST).strftime("%Y-%m-%d %H:%M:%S")

    def update_stations(self, stations: List[WindObservation]):
        now_str = datetime.now(KST).strftime("%Y-%m-%d %H:%M:%S")
        self._last_fetch_time = now_str

        for st in stations:
            code = st.siteCode
            if code not in self._history:
                self._history[code] = []

            hist_list = self._history[code]
            st_dict = st.model_dump()
            st_dict["recordedAt"] = now_str

            # Check if we should append to history
            # Only append if obsrDt is different or if list is empty
            if not hist_list:
                hist_list.append(st_dict)
            else:
                last_entry = hist_list[0]
                # If observation datetime changed, prepend new record
                if last_entry.get("obsrDt") != st.obsrDt:
                    hist_list.insert(0, st_dict)
                else:
                    # Update the latest entry with current check time
                    hist_list[0] = st_dict

            # Keep maximum 50 records per station
            if len(hist_list) > 50:
                self._history[code] = hist_list[:50]

            self._latest_stations[code] = st

    def get_station(self, site_code: str) -> Optional[WindObservation]:
        return self._latest_stations.get(site_code)

    def get_all_stations(self) -> List[WindObservation]:
        return list(self._latest_stations.values())

    def get_history(self, site_code: str) -> List[Dict[str, Any]]:
        return self._history.get(site_code, [])

    def calculate_change(self, site_code: str) -> WindChangeAnalysis:
        hist = self._history.get(site_code, [])
        if not hist or len(hist) < 2:
            curr_st = self._latest_stations.get(site_code)
            curr_dt = curr_st.obsrDt if curr_st else None
            return WindChangeAnalysis(
                hasPrevious=False,
                currObsrDt=curr_dt,
                analysisSummary="이전 관측 데이터가 아직 수집되지 않아 변화량 비교 대기 중입니다."
            )

        curr = hist[0]
        prev = hist[1]

        curr_speed = curr.get("windSpeed1m")
        prev_speed = prev.get("windSpeed1m")
        curr_dt = curr.get("obsrDt")
        prev_dt = prev.get("obsrDt")

        speed_diff = None
        status = "비교불가"
        if curr_speed is not None and prev_speed is not None:
            speed_diff = round(curr_speed - prev_speed, 2)
            if speed_diff > 0.1:
                status = "증가"
            elif speed_diff < -0.1:
                status = "감소"
            else:
                status = "변화 없음"

        gust_diff = None
        if curr.get("windSpeedGust") is not None and prev.get("windSpeedGust") is not None:
            gust_diff = round(curr["windSpeedGust"] - prev["windSpeedGust"], 2)

        dir_diff = None
        if curr.get("windDirection1m") is not None and prev.get("windDirection1m") is not None:
            dir_diff = round(curr["windDirection1m"] - prev["windDirection1m"], 1)

        is_time_updated = (curr_dt != prev_dt)

        # Build analysis summary strictly based on values
        summary_parts = []
        if is_time_updated:
            summary_parts.append(f"관측 시각이 {prev_dt}에서 {curr_dt}(으)로 갱신되었습니다.")
        else:
            summary_parts.append("관측 시각은 이전 조회와 동일합니다.")

        if speed_diff is not None:
            if status == "증가":
                summary_parts.append(f"풍속이 이전 대비 {abs(speed_diff)}m/s 빨라졌습니다.")
            elif status == "감소":
                summary_parts.append(f"풍속이 이전 대비 {abs(speed_diff)}m/s 잦아들었습니다.")
            else:
                summary_parts.append("풍속 수치 변동은 거의 없습니다.")

        return WindChangeAnalysis(
            hasPrevious=True,
            prevObsrDt=prev_dt,
            currObsrDt=curr_dt,
            speedDiff1m=speed_diff,
            speedChangeStatus=status,
            gustDiff=gust_diff,
            directionDiff=dir_diff,
            isTimeUpdated=is_time_updated,
            analysisSummary=" ".join(summary_parts)
        )

    def determine_character_emotion(self, speed: Optional[float], gust: Optional[float], is_stale: bool = False, rain: Optional[float] = None, pm10: Optional[float] = None) -> CharacterEmotion:
        """
        대표 캐릭터 '바우'의 날씨/환경 인터랙티브 상태 결정
        - 태풍/강풍 (풍속 >= 14m/s or 돌풍 >= 15m/s): 전봇대 잡고 날아가는 바우
        - 비/강수 (rain > 0): 우비 입고 우산 든 바우
        - 미세먼지 나쁨 (pm10 >= 80): 마스크 쓴 바우
        - 상쾌하고 좋은 바람 (풍속 1.5 ~ 6m/s): 선글라스 끼고 바닷바람 즐기는 바우
        - 무풍/잔잔 (풍속 < 1.0m/s): 부채질하며 쉬는 바우
        - 오래된/이상 데이터: 돋보기로 데이터 살펴보는 탐정 바우
        """
        effective_speed = speed if speed is not None else 0.0
        effective_gust = gust if gust is not None else 0.0

        if is_stale:
            return CharacterEmotion(
                mood="stale",
                title="데이터 탐색 중!",
                description="관측 시각이 꽤 지난 관측소예요. 데이터 점검이 필요해 보여요!",
                tip="마지막 관측 시각과 정상 가동 여부를 꼭 확인해 주세요."
            )

        if rain and rain > 1.0:
            return CharacterEmotion(
                mood="rainy",
                title="비가 내리고 있어요!",
                description="부산 지역에 비가 내려요. 바우가 우비를 챙겨 입었어요!",
                tip="우산을 꼭 챙기시고 미끄러운 해안 도로나 빗길을 조심하세요."
            )

        if pm10 and pm10 >= 80:
            return CharacterEmotion(
                mood="dusty",
                title="미세먼지 주의보!",
                description="공기가 다소 답답해요. 바우가 마스크를 착용했어요!",
                tip="호흡기 건강을 위해 KF 마스크를 착용하고 외출을 자제하세요."
            )

        if effective_speed >= 14.0 or effective_gust >= 15.0:
            return CharacterEmotion(
                mood="typhoon",
                title="태풍급 강풍 경보!",
                description="와아악! 바람이 너무 세서 바우가 전봇대를 꽉 잡고 날아갈 뻔했어요!",
                tip="시설물 낙하 사고와 해안가 월파에 각별히 유의하세요!"
            )
        elif effective_speed >= 7.0 or effective_gust >= 9.0:
            return CharacterEmotion(
                mood="windy",
                title="바람이 쌩쌩 불어요!",
                description="바닷바람이 꽤 매섭게 불어요. 옷깃을 꼭 여며야겠어요!",
                tip="모자나 가벼운 물건이 날아가지 않도록 조심하세요."
            )
        elif effective_speed >= 1.5:
            return CharacterEmotion(
                mood="sunny",
                title="쾌적하고 상쾌한 바람!",
                description="선글라스 끼고 산책하기 딱 좋은 시원한 부산 바닷바람이에요!",
                tip="해변 산책로나 해안 드라이브를 즐기기에 좋은 날씨입니다."
            )
        else:
            return CharacterEmotion(
                mood="calm",
                title="바람이 잔잔하고 평화로워요",
                description="바우가 벤치에 누워 살랑바람에 낮잠을 자고 싶을 만큼 고요해요.",
                tip="대기 흐름이 정체될 수 있으니 실시간 미세먼지 수치를 함께 확인하세요."
            )

history_store = HistoryStore()
