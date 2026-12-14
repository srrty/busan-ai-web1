export interface WindObservation {
  siteCode: string;
  siteName: string;
  obsrDt?: string | null;
  windSpeed1m?: number | null;
  windDirection1m?: number | null;
  windDirectionNm1m?: string | null;
  windSpeed10m?: number | null;
  windDirection10m?: number | null;
  windDirectionNm10m?: string | null;
  windSpeedGust?: number | null;
  windDirectionGust?: number | null;
  windDirectionNmGust?: string | null;
  sttus?: string | null;
  sttusNm?: string | null;
  lat?: number | null;
  lng?: number | null;
  district?: string | null;
  address?: string | null;
  hasCoordinate: boolean;
  isStale: boolean;
  staleReason?: string | null;
}

export interface WindChangeAnalysis {
  hasPrevious: boolean;
  prevObsrDt?: string | null;
  currObsrDt?: string | null;
  speedDiff1m?: number | null;
  speedChangeStatus: string;
  gustDiff?: number | null;
  directionDiff?: number | null;
  isTimeUpdated: boolean;
  analysisSummary: string;
}

export interface AirQualityObservation {
  stationName: string;
  dataTime?: string | null;
  pm10Value?: string | null;
  pm25Value?: string | null;
  o3Value?: string | null;
  khaiValue?: string | null;
  khaiGrade?: string | null;
  lat?: number | null;
  lng?: number | null;
  district?: string | null;
}

export interface WeatherObservation {
  baseDate?: string | null;
  baseTime?: string | null;
  temperature?: number | null;
  precipitation?: number | null;
  humidity?: number | null;
  windSpeed?: number | null;
}

export interface CharacterEmotion {
  mood: 'typhoon' | 'windy' | 'sunny' | 'calm' | 'dusty' | 'rainy' | 'stale';
  characterName: string;
  title: string;
  description: string;
  tip: string;
}

export interface HistoryRecord {
  siteCode: string;
  siteName: string;
  obsrDt?: string;
  windSpeed1m?: number;
  windDirection1m?: number;
  windSpeedGust?: number;
  recordedAt?: string;
}

export interface StationDetailResponse {
  station: WindObservation;
  change: WindChangeAnalysis;
  airQuality?: AirQualityObservation | null;
  weather?: WeatherObservation | null;
  character: CharacterEmotion;
  history: HistoryRecord[];
}

export interface StationListResponse {
  totalCount: number;
  normalCount: number;
  abnormalCount: number;
  staleCount: number;
  latestQueryTime: string;
  isSampleData?: boolean;
  dataSourceStatus?: string;
  stations: WindObservation[];
  summaryCharacter: CharacterEmotion;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  targetStation?: string | null;
  timestamp: string;
  reliabilityNotice?: string;
  isAiGenerated?: boolean;
}

export interface LocationAnalysisResponse {
  lat: number;
  lng: number;
  locationName: string;
  nearestStation: WindObservation;
  distanceKm: number;
  change: WindChangeAnalysis;
  airQuality?: AirQualityObservation | null;
  weather?: WeatherObservation | null;
  character: CharacterEmotion;
  aiSummary: string;
}

