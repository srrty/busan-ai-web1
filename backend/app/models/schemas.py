from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field

class WindObservation(BaseModel):
    siteCode: str
    siteName: str
    obsrDt: Optional[str] = None
    windSpeed1m: Optional[float] = None
    windDirection1m: Optional[float] = None
    windDirectionNm1m: Optional[str] = None
    windSpeed10m: Optional[float] = None
    windDirection10m: Optional[float] = None
    windDirectionNm10m: Optional[str] = None
    windSpeedGust: Optional[float] = None
    windDirectionGust: Optional[float] = None
    windDirectionNmGust: Optional[str] = None
    sttus: Optional[str] = None
    sttusNm: Optional[str] = None
    lat: Optional[float] = None
    lng: Optional[float] = None
    district: Optional[str] = None
    address: Optional[str] = None
    hasCoordinate: bool = False
    isStale: bool = False
    staleReason: Optional[str] = None

class WindChangeAnalysis(BaseModel):
    hasPrevious: bool = False
    prevObsrDt: Optional[str] = None
    currObsrDt: Optional[str] = None
    speedDiff1m: Optional[float] = None       # curr - prev (m/s)
    speedChangeStatus: str = "변화 없음"      # 증가, 감소, 동일, 비교불가
    gustDiff: Optional[float] = None
    directionDiff: Optional[float] = None
    isTimeUpdated: bool = False
    analysisSummary: str = ""

class AirQualityObservation(BaseModel):
    stationName: str
    dataTime: Optional[str] = None
    pm10Value: Optional[str] = None
    pm25Value: Optional[str] = None
    o3Value: Optional[str] = None
    khaiValue: Optional[str] = None
    khaiGrade: Optional[str] = None
    lat: Optional[float] = None
    lng: Optional[float] = None
    district: Optional[str] = None

class WeatherObservation(BaseModel):
    baseDate: Optional[str] = None
    baseTime: Optional[str] = None
    temperature: Optional[float] = None  # T1H
    precipitation: Optional[float] = None # RN1
    humidity: Optional[float] = None     # REH
    windSpeed: Optional[float] = None    # WSD

class CharacterEmotion(BaseModel):
    mood: str              # typhoon, windy, sunny, calm, dusty, rainy
    characterName: str = "바우 (Bowoo)"
    title: str
    description: str
    tip: str

class StationDetailResponse(BaseModel):
    station: WindObservation
    change: WindChangeAnalysis
    airQuality: Optional[AirQualityObservation] = None
    weather: Optional[WeatherObservation] = None
    character: CharacterEmotion
    history: List[Dict[str, Any]] = []

class StationListResponse(BaseModel):
    totalCount: int
    normalCount: int
    abnormalCount: int
    staleCount: int
    latestQueryTime: str
    isSampleData: bool = False
    dataSourceStatus: str = "live"  # live, cached, sample
    stations: List[WindObservation]
    summaryCharacter: CharacterEmotion

class ChatRequest(BaseModel):
    question: str
    selectedSiteCode: Optional[str] = None
    history: Optional[List[Dict[str, str]]] = None

class ChatResponse(BaseModel):
    answer: str
    targetStation: Optional[str] = None
    dataBasis: Optional[Dict[str, Any]] = None
    isAiGenerated: bool = True
    reliabilityNotice: str

class LocationAnalysisResponse(BaseModel):
    lat: float
    lng: float
    locationName: str
    nearestStation: WindObservation
    distanceKm: float
    change: WindChangeAnalysis
    airQuality: Optional[AirQualityObservation] = None
    weather: Optional[WeatherObservation] = None
    character: CharacterEmotion
    aiSummary: str

