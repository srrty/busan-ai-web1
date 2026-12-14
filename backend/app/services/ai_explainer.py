from typing import Dict, Any, Optional, List
import json
import httpx

from app.config import GEMINI_API_KEY
from app.models.schemas import WindObservation, WindChangeAnalysis, AirQualityObservation, WeatherObservation

RELIABILITY_NOTICE = "본 답변은 부산광역시 공공데이터 및 한국환경공단 관측치를 기초로 한 AI 분석 정보입니다. 기상 특보 및 공식 방재 안내는 기상청 및 부산광역시 공식 재난안전문자를 반드시 확인하시기 바랍니다."


class AiExplainerService:
    GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent"

    def __init__(self):
        self.gemini_available = bool(GEMINI_API_KEY and len(GEMINI_API_KEY) > 10)

    async def _call_gemini_rest(self, system_prompt: str, question: str) -> Optional[str]:
        if not GEMINI_API_KEY:
            return None

        payload = {
            "contents": [
                {
                    "role": "user",
                    "parts": [{"text": f"{system_prompt}\n\n[사용자 질문]\n{question}"}],
                }
            ],
            "generationConfig": {
                "temperature": 0.3,
                "maxOutputTokens": 700,
            },
        }
        url = f"{self.GEMINI_API_URL}?key={GEMINI_API_KEY}"
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.post(url, json=payload)
            if resp.status_code != 200:
                print(f"[Gemini REST Warning] Status {resp.status_code}: {resp.text[:200]}")
                return None
            data = resp.json()
            candidates = data.get("candidates", [])
            if not candidates:
                return None
            parts = candidates[0].get("content", {}).get("parts", [])
            text = "".join(p.get("text", "") for p in parts).strip()
            return text or None

    async def explain(
        self,
        question: str,
        target_station: Optional[WindObservation],
        change_info: Optional[WindChangeAnalysis],
        all_stations: List[WindObservation],
        air_info: Optional[AirQualityObservation] = None,
        weather_info: Optional[WeatherObservation] = None,
    ) -> Dict[str, Any]:
        """자연어 질문 분석 및 실제 공공 관측 데이터 기반 답변 생성"""
        matched_station = None
        for st in all_stations:
            simple_name = st.siteName.replace("해수욕장", "").replace("어촌계", "").replace("마을", "").strip()
            if (st.siteName in question) or (simple_name and simple_name in question):
                matched_station = st
                break

        if not matched_station and target_station:
            matched_station = target_station

        compare_candidates = []
        for st in all_stations:
            simple_name = st.siteName.replace("해수욕장", "").replace("어촌계", "").replace("마을", "").strip()
            if (st.siteName in question) or (simple_name and simple_name in question):
                compare_candidates.append(st)

        is_comparison = len(compare_candidates) >= 2

        context_data = {
            "matched_station": matched_station.model_dump() if matched_station else None,
            "change_info": change_info.model_dump() if change_info else None,
            "air_info": air_info.model_dump() if air_info else None,
            "weather_info": weather_info.model_dump() if weather_info else None,
            "comparison": [s.model_dump() for s in compare_candidates] if is_comparison else None,
        }

        if self.gemini_available:
            try:
                context_json = json.dumps(context_data, ensure_ascii=False, default=str)
                system_prompt = f"""당신은 부산 시민과 관광객을 위한 신뢰성 높은 "부산 환경변화 해석 AI" 어시스턴트입니다.
다음 데이터와 규칙을 바탕으로 정중하고 명확한 한국어로 답변하십시오.

[공공 관측 데이터 컨텍스트]
{context_json}

[엄격한 답변 규칙]
1. 위 데이터 컨텍스트에 제공된 실제 수치(관측 시각, 풍속, 풍향, 미세먼지, 기온, 강수량 등)에만 근거하십시오.
2. 데이터에 없는 임의의 수치나 예보를 지어내지 마십시오.
3. 데이터가 비어있거나 오래된 경우(isStale=True 등) 또는 예시 데이터인 경우 이를 솔직하게 명시하십시오.
4. 관측값 수치와 AI의 해석을 명확히 구분하십시오.
5. 질문에서 관측소 대상이 불명확하고 선택된 관측소도 없다면 부산 내 어느 관측소(예: 광안리해수욕장, 다대해수욕장 등)를 알고 싶으신지 질문하십시오.
6. 과도한 서론 없이 핵심부터 간결히 설명하십시오."""
                gemini_text = await self._call_gemini_rest(system_prompt, question)
                if gemini_text:
                    return {
                        "answer": gemini_text,
                        "targetStation": matched_station.siteName if matched_station else None,
                        "dataBasis": context_data,
                        "isAiGenerated": True,
                        "reliabilityNotice": RELIABILITY_NOTICE,
                    }
            except Exception as e:
                print(f"[Gemini Generate Warning] Fallback to rule engine: {e}")

        answer = self._generate_rule_based_answer(
            question, matched_station, change_info, compare_candidates, air_info, weather_info
        )

        return {
            "answer": answer,
            "targetStation": matched_station.siteName if matched_station else None,
            "dataBasis": context_data,
            "isAiGenerated": False,
            "reliabilityNotice": RELIABILITY_NOTICE,
        }

    def _generate_rule_based_answer(
        self,
        question: str,
        station: Optional[WindObservation],
        change: Optional[WindChangeAnalysis],
        compare_candidates: List[WindObservation],
        air: Optional[AirQualityObservation],
        weather: Optional[WeatherObservation],
    ) -> str:
        if len(compare_candidates) >= 2:
            st1, st2 = compare_candidates[0], compare_candidates[1]
            s1 = st1.windSpeed1m if st1.windSpeed1m is not None else 0.0
            s2 = st2.windSpeed1m if st2.windSpeed1m is not None else 0.0
            diff = round(abs(s1 - s2), 2)
            faster = st1.siteName if s1 > s2 else st2.siteName
            return (
                f"📊 **[{st1.siteName}]과 [{st2.siteName}] 관측값 비교**\n\n"
                f"- **{st1.siteName}**: 풍속 {st1.windSpeed1m}m/s (관측시각: {st1.obsrDt or '정보없음'})\n"
                f"- **{st2.siteName}**: 풍속 {st2.windSpeed1m}m/s (관측시각: {st2.obsrDt or '정보없음'})\n\n"
                f"🔎 **해석**: 현재 **{faster}**의 바람이 상대적으로 {diff}m/s 더 강하게 관측되고 있습니다. "
                f"해당 수치는 각 지점의 순간적인 실측치이며 지형적 특성(방파제, 연안 노출도)에 따라 차이가 발생할 수 있습니다."
            )

        if not station:
            return (
                "💡 **알림**: 문의하신 특정 관측소를 확인하지 못했습니다.\n\n"
                "지도에서 원하시는 부산 지역 관측소(예: **광안리해수욕장, 다대해수욕장, 대변항, 청사포** 등)를 마커로 클릭하시거나, "
                "질문에 관측소 이름을 포함하여 질문해 주시면 실시간 관측값과 변화량을 상세히 분석해 드립니다!"
            )

        stale_alert = ""
        if station.isStale:
            stale_alert = f"\n\n⚠️ **주의**: 해당 관측소의 관측 데이터는 {station.obsrDt or '최근 갱신 없음'} 기준이며, 장기간 갱신되지 않은 상태입니다."

        q = question.lower()

        if any(kw in q for kw in ["이전", "달라", "변화", "강해", "약해", "빨라", "느려", "차이"]):
            if change and change.hasPrevious:
                status_text = ""
                if change.speedDiff1m is not None:
                    if change.speedDiff1m > 0:
                        status_text = f"이전보다 **{abs(change.speedDiff1m)}m/s 빨라졌으며**, 바람이 다소 강해진 추세입니다."
                    elif change.speedDiff1m < 0:
                        status_text = f"이전보다 **{abs(change.speedDiff1m)}m/s 낮아졌으며**, 바람이 차차 잦아들고 있습니다."
                    else:
                        status_text = "이전 관측값과 동일한 풍속을 유지하고 있습니다."

                return (
                    f"🌬️ **[{station.siteName}] 환경 변화 분석 결과**\n\n"
                    f"- **현재 풍속**: {station.windSpeed1m} m/s (관측시각: {station.obsrDt})\n"
                    f"- **이전 풍속**: 이전 관측값 대비 {change.speedDiff1m:+0.2f} m/s 변동\n"
                    f"- **순간돌풍**: {station.windSpeedGust} m/s\n\n"
                    f"🔎 **해석**: {status_text} {change.analysisSummary}{stale_alert}"
                )
            else:
                return (
                    f"🌬️ **[{station.siteName}] 관측 현황**\n\n"
                    f"- **현재 관측 풍속**: {station.windSpeed1m} m/s\n"
                    f"- **관측 시각**: {station.obsrDt}\n\n"
                    f"🔎 **해석**: 현재 시점의 단일 관측 데이터가 확인되었으며, 이전 관측 이력 수집이 진행 중입니다. "
                    f"현재 풍속은 {self._interpret_speed(station.windSpeed1m)} 수준입니다.{stale_alert}"
                )

        if any(kw in q for kw in ["미세먼지", "공기", "대기", "숨", "황사"]):
            if air:
                pm10_high = False
                try:
                    pm10_high = bool(air.pm10Value and float(air.pm10Value) > 50)
                except ValueError:
                    pass
                return (
                    f"😷 **[{station.siteName} 인근 대기질 ({air.stationName} 측정소)]**\n\n"
                    f"- **미세먼지(PM10)**: {air.pm10Value or '-'} ㎍/㎥\n"
                    f"- **초미세먼지(PM2.5)**: {air.pm25Value or '-'} ㎍/㎥\n"
                    f"- **오존(O3)**: {air.o3Value or '-'} ppm\n"
                    f"- **통합대기지수**: {air.khaiValue or '-'} (등급: {air.khaiGrade or '정보없음'})\n\n"
                    f"🔎 **해석**: {station.siteName}과 인접한 {air.stationName} 측정소의 실시간 대기 상태입니다. "
                    f"{'호흡기가 민감하신 분은 마스크 착용을 권장합니다.' if pm10_high else '현재 대기 상태는 원활한 야외 활동이 가능한 수준입니다.'}"
                )

        speed_desc = self._interpret_speed(station.windSpeed1m)
        gust_desc = f", 순간최대풍속은 {station.windSpeedGust}m/s" if station.windSpeedGust is not None else ""
        weather_line = ""
        if weather and weather.temperature is not None:
            hum_str = f"{weather.humidity}%" if weather.humidity is not None else "-"
            rain_str = f"{weather.precipitation}mm" if weather.precipitation is not None else "-"
            weather_line = f"\n- **기상 실황**: 기온 {weather.temperature}℃, 습도 {hum_str}, 1시간 강수량 {rain_str}"

        return (
            f"📍 **[{station.siteName}] 환경 관측 정보 안내**\n\n"
            f"- **관측 시각**: {station.obsrDt or '확인 불가'}\n"
            f"- **실시간 풍속**: {station.windSpeed1m} m/s{gust_desc}\n"
            f"- **풍향**: {station.windDirection1m}° ({station.windDirectionNm1m or '방위각 기준'})\n"
            f"- **관측 장비 상태**: {station.sttusNm or '정상'}{weather_line}\n\n"
            f"🔎 **쉬운 해석**: 현재 {station.siteName} 주변은 **{speed_desc}** 상태입니다. "
            f"해안가 특성상 지형 바람이나 파도에 따른 돌풍이 일시적으로 발생할 수 있으므로 활동에 참고하시기 바랍니다.{stale_alert}"
        )

    def _interpret_speed(self, speed: Optional[float]) -> str:
        if speed is None:
            return "측정값 없음"
        if speed < 0.5:
            return "바람이 거의 느껴지지 않는 고요한(무풍)"
        elif speed < 3.0:
            return "나뭇잎이 살랑이고 얼굴에 스치는 상쾌한 실바람"
        elif speed < 6.0:
            return "나뭇가지가 흔들리고 깃발이 가볍게 펄럭이는 선선한 바람"
        elif speed < 10.0:
            return "먼지가 일고 작은 나무가 흔들리는 다소 강한 바람"
        elif speed < 14.0:
            return "우산을 쓰기 어렵고 걷기 다소 버거운 된바람"
        else:
            return "시설물 관리에 주의가 필요한 매우 강한 강풍"


ai_explainer_service = AiExplainerService()
