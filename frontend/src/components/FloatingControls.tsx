import React, { useState } from 'react';
import { 
  Search, 
  RefreshCw, 
  Bot,
  Clock, 
  Wind,
  Info,
  ChevronUp,
  ChevronDown,
  Sparkles
} from 'lucide-react';
import { StationListResponse, WindObservation } from '../types';
import { CharacterStatus } from './CharacterStatus';

interface FloatingControlsProps {
  data: StationListResponse | null;
  loading: boolean;
  onRefresh: () => void;
  onSelectStation: (station: WindObservation) => void;
  onToggleChat: () => void;
  isChatOpen: boolean;
  onOpenAboutModal: () => void;
}

export const FloatingControls: React.FC<FloatingControlsProps> = ({
  data,
  loading,
  onRefresh,
  onSelectStation,
  onToggleChat,
  isChatOpen,
  onOpenAboutModal
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isCharacterCardOpen, setIsCharacterCardOpen] = useState(true);

  const stations = data?.stations || [];
  const filtered = searchTerm.trim()
    ? stations.filter((s) => s.siteName.toLowerCase().includes(searchTerm.toLowerCase().trim()))
    : [];

  return (
    <>
      {/* 1. 상단 플로팅 헤더 바 */}
      <header className="absolute top-4 left-4 right-4 z-10 flex flex-wrap items-center justify-between gap-3 pointer-events-none">
        {/* 서비스 타이틀 & 검색 영역 */}
        <div className="flex items-center gap-2 pointer-events-auto">
          <div className="flex items-center gap-2.5 px-4 py-2.5 bg-white/95 backdrop-blur-md rounded-2xl shadow-lg border border-slate-200/80">
            <div className="w-8 h-8 rounded-xl bg-busan-blue flex items-center justify-center text-white shadow-sm">
              <Wind className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-sm font-black tracking-tight text-slate-900 flex items-center gap-1.5">
                <span>부산 환경변화 해석 AI</span>
                {data?.isSampleData ? (
                  <span className="text-[10px] px-1.5 py-0.2 rounded font-bold bg-amber-100 text-amber-800">
                    예시 데이터
                  </span>
                ) : (
                  <span className="text-[10px] px-1.5 py-0.2 rounded font-bold bg-sky-100 text-busan-blue">
                    실시간
                  </span>
                )}
              </h1>
              <p className="text-[10px] text-slate-500 hidden sm:block">
                부산 실시간 공공 관측망 기반 환경 해석 대시보드
              </p>
            </div>
          </div>

          {/* 관측소 검색창 */}
          <div className="relative">
            <div className="flex items-center bg-white/95 backdrop-blur-md rounded-2xl shadow-lg border border-slate-200/80 px-3 py-2 text-xs">
              <Search className="w-4 h-4 text-slate-400 mr-2 flex-shrink-0" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setIsSearchOpen(true);
                }}
                onFocus={() => setIsSearchOpen(true)}
                placeholder="관측소 검색 (예: 광안리, 다대포)..."
                className="w-36 sm:w-52 bg-transparent outline-none text-slate-800 placeholder-slate-400 text-xs"
              />
            </div>

            {/* 검색 자동완성 드롭다운 */}
            {isSearchOpen && filtered.length > 0 && (
              <div className="absolute top-full mt-1.5 left-0 w-64 bg-white/98 backdrop-blur-md rounded-2xl shadow-xl border border-slate-200 max-h-60 overflow-y-auto py-1 z-50">
                {filtered.map((st) => (
                  <button
                    key={st.siteCode}
                    onClick={() => {
                      onSelectStation(st);
                      setIsSearchOpen(false);
                      setSearchTerm('');
                    }}
                    className="w-full text-left px-3.5 py-2 hover:bg-blue-50 flex items-center justify-between text-xs transition-colors"
                  >
                    <div>
                      <div className="font-bold text-slate-800">{st.siteName}</div>
                      <div className="text-[10px] text-slate-400">{st.district || '부산광역시'}</div>
                    </div>
                    <span className="font-bold text-busan-blue">
                      {st.windSpeed1m !== null && st.windSpeed1m !== undefined ? `${st.windSpeed1m}m/s` : '-'}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* 우측 관측 요약 정보 칩 & 갱신 버튼 */}
        <div className="flex items-center gap-2 pointer-events-auto">
          {data && (
            <div className="hidden md:flex items-center gap-3 px-3.5 py-2 bg-white/95 backdrop-blur-md rounded-2xl shadow-lg border border-slate-200/80 text-xs">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                <span className="text-slate-500 font-medium">관측소:</span>
                <span className="font-bold text-slate-800">{data.totalCount}개소</span>
              </div>
              <div className="w-px h-3 bg-slate-200" />
              <div className="flex items-center gap-1">
                <span className="text-slate-500">정상:</span>
                <span className="font-bold text-emerald-600">{data.normalCount}</span>
              </div>
              <div className="w-px h-3 bg-slate-200" />
              <div className="flex items-center gap-1 text-[11px] text-slate-400">
                <Clock className="w-3.5 h-3.5" />
                <span>{data.latestQueryTime}</span>
              </div>
            </div>
          )}

          {/* 새로고침 버튼 */}
          <button
            onClick={onRefresh}
            disabled={loading}
            className="p-2.5 bg-white/95 backdrop-blur-md hover:bg-slate-100 rounded-2xl shadow-lg border border-slate-200/80 text-slate-700 transition-all active:scale-95 disabled:opacity-50"
            title="실시간 관측값 새로고침"
          >
            <RefreshCw className={`w-4 h-4 text-busan-blue ${loading ? 'animate-spin' : ''}`} />
          </button>

          {/* 서비스 안내 버튼 */}
          <button
            onClick={onOpenAboutModal}
            className="p-2.5 bg-white/95 backdrop-blur-md hover:bg-slate-100 rounded-2xl shadow-lg border border-slate-200/80 text-slate-700 transition-all active:scale-95"
            title="서비스 안내 및 데이터 출처"
          >
            <Info className="w-4 h-4 text-slate-600" />
          </button>
        </div>
      </header>

      {/* 2. 화면 좌측 상단: 대표 마스코트 캐릭터 '바우' 라이브 관측 카드 (상시 노출!) */}
      {data?.summaryCharacter && (
        <div className="absolute top-20 left-4 z-20 w-80 max-w-[calc(100vw-2rem)] pointer-events-auto transition-all duration-300">
          <div className="bg-white/95 backdrop-blur-md rounded-3xl shadow-xl border border-slate-200/90 overflow-hidden">
            <div 
              onClick={() => setIsCharacterCardOpen(!isCharacterCardOpen)}
              className="px-4 py-2.5 bg-gradient-to-r from-slate-900 to-busan-dark text-white flex items-center justify-between cursor-pointer hover:bg-slate-800 transition-colors"
            >
              <div className="flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span className="text-xs font-black tracking-wide">부산 마스코트 바우 라이브</span>
              </div>
              <button className="text-slate-300 hover:text-white">
                {isCharacterCardOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
            </div>

            {isCharacterCardOpen ? (
              <div className="p-3">
                <CharacterStatus
                  emotion={data.summaryCharacter}
                  allowMoodChange={true}
                />
              </div>
            ) : (
              <div className="p-2">
                <CharacterStatus
                  emotion={data.summaryCharacter}
                  compact={true}
                  onClick={() => setIsCharacterCardOpen(true)}
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3. 우측 하단: 플로팅 AI 챗봇 토글 버튼 */}
      <div className="absolute bottom-6 right-6 z-20 flex flex-col items-end gap-3 pointer-events-auto">
        <button
          onClick={onToggleChat}
          className={`group flex items-center gap-2.5 px-4 py-3 rounded-full shadow-2xl transition-all duration-300 active:scale-95 ${
            isChatOpen
              ? 'bg-slate-800 text-white hover:bg-slate-900'
              : 'bg-gradient-to-r from-busan-blue via-sky-600 to-busan-teal text-white hover:shadow-sky-500/50 hover:scale-105'
          }`}
        >
          <div className="relative">
            <Bot className="w-5 h-5 transition-transform group-hover:rotate-12" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-amber-400 rounded-full border-2 border-white animate-pulse" />
          </div>
          <span className="text-xs sm:text-sm font-bold tracking-wide">
            {isChatOpen ? '챗봇 창 닫기' : 'AI 환경 챗봇'}
          </span>
        </button>
      </div>
    </>
  );
};
