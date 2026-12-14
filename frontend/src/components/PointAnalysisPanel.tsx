import React from 'react';
import { 
  X, 
  MapPin, 
  Thermometer, 
  Wind, 
  Layers, 
  Sparkles, 
  Compass, 
  TrendingUp, 
  TrendingDown, 
  Minus,
  Navigation
} from 'lucide-react';
import { LocationAnalysisResponse } from '../types';
import { CharacterStatus } from './CharacterStatus';

interface PointAnalysisPanelProps {
  data: LocationAnalysisResponse | null;
  loading: boolean;
  onClose: () => void;
  onAskAi: (locationName: string, prompt?: string) => void;
  isCurrentLocation?: boolean;
}

export const PointAnalysisPanel: React.FC<PointAnalysisPanelProps> = ({
  data,
  loading,
  onClose,
  onAskAi,
  isCurrentLocation = false
}) => {
  if (!data && !loading) return null;

  return (
    <aside className="absolute top-20 right-4 bottom-6 w-full max-w-md z-30 flex flex-col bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl border border-slate-200/90 overflow-hidden animate-in slide-in-from-right duration-300">
      {/* 1. 패널 상단 헤더 */}
      <div className="relative p-5 bg-gradient-to-r from-slate-900 via-sky-950 to-busan-dark text-white flex-shrink-0">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-slate-200 hover:text-white transition-colors"
          title="닫기"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 mb-1.5">
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wide flex items-center gap-1 ${
            isCurrentLocation ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30' : 'bg-sky-500/20 text-sky-300 border border-sky-400/30'
          }`}>
            {isCurrentLocation ? <Navigation className="w-3 h-3 text-emerald-400" /> : <MapPin className="w-3 h-3 text-sky-400" />}
            {isCurrentLocation ? 'GPS 실시간 내 위치 환경' : '지도 선택 지점 환경 해석'}
          </span>
          <span className="text-[10px] text-slate-300">
            좌표: {data ? `${round(data.lat, 4)}, ${round(data.lng, 4)}` : ''}
          </span>
        </div>

        <h2 className="text-xl font-black text-white flex items-center gap-2">
          {data?.locationName || '선택 지점 분석 중...'}
        </h2>
        <p className="text-xs text-sky-200/80 mt-1">
          가장 가까운 관측소: <b>{data?.nearestStation.siteName || '-'}</b> (약 {data?.distanceKm ?? '-'}km 거리)
        </p>
      </div>

      {/* 2. 패널 본문 영역 */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        {loading && (
          <div className="py-16 flex flex-col items-center justify-center text-slate-400 gap-2">
            <div className="w-8 h-8 border-3 border-blue-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-xs font-semibold">공공 API 연동 지점 환경 데이터 종합 분석 중...</span>
          </div>
        )}

        {data && !loading && (
          <>
            {/* A. AI 환경 종합 요약 카드 */}
            <div className="bg-gradient-to-br from-blue-50 via-sky-50/60 to-indigo-50/40 p-4 rounded-3xl border border-blue-200/80 shadow-sm">
              <div className="flex items-center gap-1.5 text-xs font-bold text-busan-blue mb-1.5">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span>AI 환경 분석 브리핑</span>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed font-medium bg-white/80 p-3 rounded-2xl border border-blue-100/60 shadow-2xs">
                {data.aiSummary}
              </p>
            </div>

            {/* B. 실시간 기상청 날씨 (기온 및 강수량 강조) */}
            <div className="bg-slate-50/80 p-4 rounded-3xl border border-slate-200/80">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Thermometer className="w-4 h-4 text-rose-500" />
                  실시간 기온 및 강수 정보 (기상청)
                </span>
                <span className="text-[10px] text-slate-400">
                  {data.weather?.baseDate ? `기준: ${data.weather.baseDate} ${data.weather.baseTime}` : '기준 시각 정보 없음'}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="bg-white p-3 rounded-2xl border border-slate-200/60 shadow-2xs text-center">
                  <span className="text-[10px] text-slate-500 block">현재 기온</span>
                  <span className="text-lg font-black text-slate-900 block mt-0.5">
                    {data.weather?.temperature !== null && data.weather?.temperature !== undefined ? `${data.weather.temperature}℃` : '정보 없음'}
                  </span>
                </div>
                <div className="bg-white p-3 rounded-2xl border border-slate-200/60 shadow-2xs text-center">
                  <span className="text-[10px] text-slate-500 block">1시간 강수량</span>
                  <span className={`text-lg font-black block mt-0.5 ${
                    data.weather?.precipitation && data.weather.precipitation > 0 ? 'text-blue-600' : 'text-slate-900'
                  }`}>
                    {data.weather?.precipitation !== null && data.weather?.precipitation !== undefined ? `${data.weather.precipitation}mm` : '정보 없음'}
                  </span>
                </div>
                <div className="bg-white p-3 rounded-2xl border border-slate-200/60 shadow-2xs text-center">
                  <span className="text-[10px] text-slate-500 block">습도</span>
                  <span className="text-lg font-black text-slate-900 block mt-0.5">
                    {data.weather?.humidity !== null && data.weather?.humidity !== undefined ? `${data.weather.humidity}%` : '정보 없음'}
                  </span>
                </div>
              </div>
            </div>

            {/* C. 가장 가까운 바람 관측소 변화 분석 */}
            <div className="bg-slate-50/80 p-4 rounded-3xl border border-slate-200/80">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Wind className="w-4 h-4 text-busan-blue" />
                  연계 바람 관측치 ({data.nearestStation.siteName})
                </span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-0.5 ${
                  data.change.speedDiff1m && data.change.speedDiff1m > 0
                    ? 'bg-rose-100 text-rose-700'
                    : data.change.speedDiff1m && data.change.speedDiff1m < 0
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-slate-200 text-slate-700'
                }`}>
                  {data.change.speedDiff1m && data.change.speedDiff1m > 0 && <TrendingUp className="w-3 h-3" />}
                  {data.change.speedDiff1m && data.change.speedDiff1m < 0 && <TrendingDown className="w-3 h-3" />}
                  {data.change.speedDiff1m === 0 && <Minus className="w-3 h-3" />}
                  {data.change.speedChangeStatus} ({data.change.speedDiff1m ? `${data.change.speedDiff1m > 0 ? '+' : ''}${data.change.speedDiff1m}m/s` : '0m/s'})
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 mt-2">
                <div className="bg-white p-2.5 rounded-2xl border border-slate-200/60">
                  <span className="text-[10px] text-slate-500">실시간 풍속</span>
                  <div className="text-base font-bold text-slate-900 mt-0.5">
                    {data.nearestStation.windSpeed1m ?? '-'} m/s
                    <span className="text-[10px] font-normal text-slate-400 ml-1">
                      (돌풍: {data.nearestStation.windSpeedGust ?? '-'}m/s)
                    </span>
                  </div>
                </div>
                <div className="bg-white p-2.5 rounded-2xl border border-slate-200/60">
                  <span className="text-[10px] text-slate-500">풍향</span>
                  <div className="text-base font-bold text-slate-900 mt-0.5 flex items-center gap-1">
                    <Compass className="w-4 h-4 text-busan-blue" />
                    <span>{data.nearestStation.windDirectionNm1m || `${data.nearestStation.windDirection1m}°`}</span>
                  </div>
                </div>
              </div>

              {data.change.analysisSummary && (
                <p className="mt-2 text-[11px] text-slate-600 bg-white/70 p-2 rounded-xl">
                  {data.change.analysisSummary}
                </p>
              )}
            </div>

            {/* D. 인근 대기질 */}
            {data.airQuality && (
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200/80 flex items-center justify-between text-xs">
                <span className="font-bold text-slate-700 flex items-center gap-1">
                  <Layers className="w-3.5 h-3.5 text-teal-600" />
                  인근 대기질 ({data.airQuality.stationName})
                </span>
                <div className="flex items-center gap-2 text-[11px]">
                  <span>미세먼지 <b>{data.airQuality.pm10Value ?? '-'}㎍/㎥</b></span>
                  <span className="text-slate-300">|</span>
                  <span>초미세 <b>{data.airQuality.pm25Value ?? '-'}㎍/㎥</b></span>
                </div>
              </div>
            )}

            {/* E. 대표 마스코트 캐릭터 '바우' 현 위치 상태 카드 */}
            <div>
              <div className="text-xs font-bold text-slate-800 mb-1.5 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>이 위치의 환경 상태와 캐릭터 바우</span>
              </div>
              <CharacterStatus emotion={data.character} />
            </div>
          </>
        )}
      </div>

      {/* 3. 패널 하단 고정 액션 버튼 */}
      {data && !loading && (
        <div className="p-4 bg-slate-50 border-t border-slate-200/80 flex-shrink-0">
          <button
            onClick={() => onAskAi(data.locationName, `[${data.locationName}] 지점의 현재 온도, 강수량 및 환경 변화 상태를 알기 쉽게 설명해 줘.`)}
            className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-busan-blue to-sky-600 text-white font-bold text-sm shadow-lg shadow-sky-500/25 hover:shadow-sky-500/40 hover:from-busan-dark hover:to-busan-blue transition-all flex items-center justify-center gap-2 active:scale-98"
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>AI 챗봇에게 이 위치 해석 요청</span>
          </button>
        </div>
      )}
    </aside>
  );
};

function round(val: number, decimals: number): number {
  return Number(Math.round(Number(val + 'e' + decimals)) + 'e-' + decimals);
}
