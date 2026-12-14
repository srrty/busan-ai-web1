import React, { useState, useEffect } from 'react';
import { 
  X, 
  Wind, 
  Compass, 
  Clock, 
  TrendingUp, 
  TrendingDown, 
  Minus, 
  AlertTriangle, 
  Sparkles, 
  Activity, 
  Thermometer, 
  Layers
} from 'lucide-react';
import { WindObservation, StationDetailResponse } from '../types';
import { fetchStationDetail } from '../services/api';
import { CharacterStatus } from './CharacterStatus';

interface StationDetailPanelProps {
  station: WindObservation | null;
  onClose: () => void;
  onAskAi: (stationName: string, prompt?: string) => void;
}

export const StationDetailPanel: React.FC<StationDetailPanelProps> = ({
  station,
  onClose,
  onAskAi
}) => {
  const [detail, setDetail] = useState<StationDetailResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!station) {
      setDetail(null);
      return;
    }

    let isMounted = true;
    setLoading(true);
    setError(null);

    fetchStationDetail(station.siteCode)
      .then((data) => {
        if (isMounted) setDetail(data);
      })
      .catch((err) => {
        if (isMounted) setError(err.message || '상세 정보 로드 중 오류 발생');
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [station]);

  if (!station) return null;

  const currentSt = detail?.station || station;
  const change = detail?.change;
  const air = detail?.airQuality;
  const weather = detail?.weather;
  const character = detail?.character;
  const history = detail?.history || [];

  return (
    <aside className="absolute top-20 right-4 bottom-6 w-full max-w-md z-20 flex flex-col bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl border border-slate-200/90 overflow-hidden transition-all duration-300 animate-in slide-in-from-right">
      {/* 1. 패널 상단 헤더 */}
      <div className="relative p-5 bg-gradient-to-r from-slate-900 via-blue-950 to-busan-dark text-white flex-shrink-0">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-slate-200 hover:text-white transition-colors"
          title="닫기"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 mb-1">
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wide uppercase bg-sky-500/20 text-sky-300 border border-sky-400/30">
            {currentSt.district || '부산광역시'}
          </span>
          {currentSt.isStale ? (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-400/30 flex items-center gap-1">
              <AlertTriangle className="w-3 h-3" /> 장기 미갱신
            </span>
          ) : (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 flex items-center gap-1">
              <Activity className="w-3 h-3" /> 실시간 정상 관측
            </span>
          )}
        </div>

        <h2 className="text-xl font-bold tracking-tight text-white mb-1">
          {currentSt.siteName}
        </h2>
        <p className="text-xs text-slate-300 line-clamp-1">
          {currentSt.address || '부산 연안 환경 관측소'}
        </p>

        <div className="mt-3 flex items-center gap-1.5 text-[11px] text-sky-200/80">
          <Clock className="w-3.5 h-3.5" />
          <span>관측 시각: <b>{currentSt.obsrDt || '관측 시각 미제공'}</b></span>
        </div>
      </div>

      {/* 2. 스크롤 가능한 본문 영역 */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        {loading && !detail && (
          <div className="py-12 flex flex-col items-center justify-center text-slate-400 gap-2">
            <div className="w-8 h-8 border-3 border-blue-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-xs">실시간 공공 환경 데이터 분석 중...</span>
          </div>
        )}

        {error && (
          <div className="p-3 bg-red-50 text-red-700 rounded-2xl border border-red-200 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* 장기 미갱신 안내 경고 배너 */}
        {currentSt.isStale && (
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-2xl flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="text-xs text-amber-900 leading-relaxed">
              <span className="font-bold">관측소 데이터 갱신 지연 안내:</span>
              <p className="mt-0.5 text-amber-800">{currentSt.staleReason || '최근 24시간 내 새로운 관측값이 수신되지 않았습니다.'}</p>
            </div>
          </div>
        )}

        {/* A. 현재 핵심 바람 지표 카드 */}
        <div className="bg-slate-50/80 p-4 rounded-3xl border border-slate-200/80">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Wind className="w-4 h-4 text-busan-blue" />
              실시간 풍향 · 풍속 관측치
            </span>
            <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-200 font-medium text-slate-700">
              상태: {currentSt.sttusNm || '정상'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* 풍속 */}
            <div className="bg-white p-3.5 rounded-2xl border border-slate-200/60 shadow-sm">
              <span className="text-[11px] text-slate-500 font-medium">지상 1m 풍속</span>
              <div className="mt-1 flex items-baseline gap-1">
                <span className="text-2xl font-black text-slate-900">
                  {currentSt.windSpeed1m !== null && currentSt.windSpeed1m !== undefined ? currentSt.windSpeed1m : '-'}
                </span>
                <span className="text-xs font-semibold text-slate-500">m/s</span>
              </div>
              <div className="mt-1 text-[10px] text-slate-400">
                10m 고도: {currentSt.windSpeed10m ?? '-'} m/s
              </div>
            </div>

            {/* 풍향 */}
            <div className="bg-white p-3.5 rounded-2xl border border-slate-200/60 shadow-sm">
              <span className="text-[11px] text-slate-500 font-medium">풍향</span>
              <div className="mt-1 flex items-center gap-2">
                <div 
                  className="w-7 h-7 rounded-full bg-blue-50 flex items-center justify-center text-busan-blue transition-transform"
                  style={{ transform: `rotate(${currentSt.windDirection1m || 0}deg)` }}
                  title={`${currentSt.windDirection1m || 0}°`}
                >
                  <Compass className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-sm font-bold text-slate-800">
                    {currentSt.windDirectionNm1m || (currentSt.windDirection1m !== null ? `${currentSt.windDirection1m}°` : '-')}
                  </span>
                </div>
              </div>
              <div className="mt-1 text-[10px] text-slate-400">
                순간돌풍: <b>{currentSt.windSpeedGust ?? '-'} m/s</b>
              </div>
            </div>
          </div>
        </div>

        {/* B. 환경 변화 분석 카드 (이전 관측값 비교) */}
        <div className="bg-gradient-to-br from-blue-50/70 via-indigo-50/40 to-white p-4 rounded-3xl border border-blue-200/70 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-busan-dark flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-busan-blue" />
              관측값 환경 변화 분석
            </span>
            {change?.hasPrevious && (
              <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full flex items-center gap-0.5 ${
                change.speedDiff1m && change.speedDiff1m > 0
                  ? 'bg-rose-100 text-rose-700'
                  : change.speedDiff1m && change.speedDiff1m < 0
                  ? 'bg-emerald-100 text-emerald-700'
                  : 'bg-slate-200 text-slate-700'
              }`}>
                {change.speedDiff1m && change.speedDiff1m > 0 && <TrendingUp className="w-3 h-3" />}
                {change.speedDiff1m && change.speedDiff1m < 0 && <TrendingDown className="w-3 h-3" />}
                {change.speedDiff1m === 0 && <Minus className="w-3 h-3" />}
                {change.speedChangeStatus} ({change.speedDiff1m ? `${change.speedDiff1m > 0 ? '+' : ''}${change.speedDiff1m}m/s` : '0m/s'})
              </span>
            )}
          </div>

          <div className="text-xs text-slate-700 leading-relaxed bg-white/80 p-3 rounded-2xl border border-blue-100">
            {change ? (
              <>
                <p className="font-semibold text-slate-800 mb-1">
                  {change.analysisSummary}
                </p>
                <div className="text-[11px] text-slate-500 space-y-0.5 pt-1 border-t border-slate-100">
                  <div>이전 관측 시각: {change.prevObsrDt || '이력 수집 대기'}</div>
                  {change.gustDiff !== null && change.gustDiff !== undefined && (
                    <div>돌풍 변동: {change.gustDiff > 0 ? `+${change.gustDiff}` : change.gustDiff} m/s</div>
                  )}
                </div>
              </>
            ) : (
              <span className="text-slate-400">변화량 분석 데이터를 불러오는 중...</span>
            )}
          </div>

          {/* 최근 수집된 시계열 이력 미니 바 */}
          {history.length > 1 && (
            <div className="mt-3 pt-2 border-t border-blue-100">
              <div className="text-[10px] text-slate-500 font-semibold mb-1 flex justify-between">
                <span>최근 관측 풍속 추이 (최신순)</span>
                <span>총 {history.length}건 기록</span>
              </div>
              <div className="flex items-end gap-1.5 h-12 bg-white/60 p-1.5 rounded-xl border border-slate-100">
                {history.slice(0, 10).reverse().map((rec, i) => {
                  const spd = rec.windSpeed1m ?? 0;
                  const heightPct = Math.min(100, Math.max(15, (spd / 10) * 100));
                  return (
                    <div 
                      key={i} 
                      className="flex-1 bg-sky-400 hover:bg-busan-blue rounded-t transition-all relative group flex flex-col justify-end"
                      style={{ height: `${heightPct}%` }}
                    >
                      <div className="opacity-0 group-hover:opacity-100 absolute bottom-full mb-1 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-[9px] px-1 py-0.5 rounded whitespace-nowrap z-30 pointer-events-none">
                        {spd}m/s
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* C. 인근 대기질 및 기상청 날씨 복합 환경 */}
        <div className="grid grid-cols-2 gap-3">
          {/* 에어코리아 대기질 */}
          <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200/80">
            <span className="text-[11px] font-bold text-slate-700 flex items-center gap-1 mb-2">
              <Layers className="w-3.5 h-3.5 text-teal-600" />
              대기질 ({air?.stationName || '인근'})
            </span>
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-slate-500">미세먼지(PM10)</span>
                <span className="font-bold text-slate-800">{air?.pm10Value ?? '-'} ㎍/㎥</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">초미세(PM2.5)</span>
                <span className="font-bold text-slate-800">{air?.pm25Value ?? '-'} ㎍/㎥</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">통합대기지수</span>
                <span className="font-bold text-teal-700">{air?.khaiValue ?? '-'}</span>
              </div>
            </div>
          </div>

          {/* 기상청 날씨 */}
          <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200/80">
            <span className="text-[11px] font-bold text-slate-700 flex items-center gap-1 mb-2">
              <Thermometer className="w-3.5 h-3.5 text-amber-500" />
              기상 실황 (기온·강수)
            </span>
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-slate-500">기온</span>
                <span className="font-bold text-slate-800">
                  {weather?.temperature !== null && weather?.temperature !== undefined ? `${weather.temperature} ℃` : '정보 없음'}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">강수량</span>
                <span className="font-bold text-blue-600">
                  {weather?.precipitation !== null && weather?.precipitation !== undefined ? `${weather.precipitation} mm` : '정보 없음'}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">습도</span>
                <span className="font-bold text-slate-800">
                  {weather?.humidity !== null && weather?.humidity !== undefined ? `${weather.humidity} %` : '정보 없음'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* D. 대표 캐릭터 '바우' 상태 카드 */}
        {character && (
          <CharacterStatus emotion={character} />
        )}
      </div>

      {/* 3. 패널 하단 고정 액션 버튼 */}
      <div className="p-4 bg-slate-50 border-t border-slate-200/80 flex-shrink-0">
        <button
          onClick={() => onAskAi(currentSt.siteName, `[${currentSt.siteName}]의 현재 바람 및 환경 상태를 알기 쉽게 설명해 줘.`)}
          className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-busan-blue to-sky-600 text-white font-bold text-sm shadow-lg shadow-sky-500/25 hover:shadow-sky-500/40 hover:from-busan-dark hover:to-busan-blue transition-all flex items-center justify-center gap-2 active:scale-98"
        >
          <Sparkles className="w-4 h-4 text-amber-300" />
          <span>AI 챗봇에게 이 관측소 해석 요청</span>
        </button>
      </div>
    </aside>
  );
};
