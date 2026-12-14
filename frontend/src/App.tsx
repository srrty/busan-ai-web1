import React, { useState, useEffect } from 'react';
import { MapView } from './components/MapView';
import { StationDetailPanel } from './components/StationDetailPanel';
import { PointAnalysisPanel } from './components/PointAnalysisPanel';
import { FloatingControls } from './components/FloatingControls';
import { ChatDrawer } from './components/ChatDrawer';
import { AboutModal } from './components/AboutModal';
import { fetchStationList, fetchLocationAnalysis } from './services/api';
import { StationListResponse, WindObservation, LocationAnalysisResponse } from './types';

export const App: React.FC = () => {
  const [stationData, setStationData] = useState<StationListResponse | null>(null);
  const [selectedStation, setSelectedStation] = useState<WindObservation | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isChatOpen, setIsChatOpen] = useState<boolean>(false);
  const [isAboutOpen, setIsAboutOpen] = useState<boolean>(false);
  const [chatInitialPrompt, setChatInitialPrompt] = useState<string | null>(null);

  // GPS 내 위치 및 임의 지점 분석 상태
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [clickedPoint, setClickedPoint] = useState<{ lat: number; lng: number } | null>(null);
  const [pointData, setPointData] = useState<LocationAnalysisResponse | null>(null);
  const [pointLoading, setPointLoading] = useState<boolean>(false);
  const [isCurrentLocationPoint, setIsCurrentLocationPoint] = useState<boolean>(false);

  // 1. 관측소 데이터 로드 함수 (백그라운드 갱신 시 silent 지원)
  const loadStations = async (refresh: boolean = false, silent: boolean = false) => {
    try {
      if (!silent) setLoading(true);
      const res = await fetchStationList(refresh);
      setStationData(res);

      if (selectedStation) {
        const updated = res.stations.find((s) => s.siteCode === selectedStation.siteCode);
        if (updated) setSelectedStation(updated);
      }
    } catch (err) {
      console.error('Failed to load stations:', err);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    loadStations(false, false);

    const interval = setInterval(() => {
      loadStations(false, true); // silent refresh
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  // 2. 지도 임의 지점 클릭 핸들러
  const handleMapClick = async (lat: number, lng: number, isUserGps: boolean = false) => {
    setSelectedStation(null); // 관측소 패널 닫기
    setClickedPoint({ lat, lng });
    setIsCurrentLocationPoint(isUserGps);
    setPointLoading(true);

    try {
      const res = await fetchLocationAnalysis(
        lat, 
        lng, 
        isUserGps ? '내 현재 위치 (GPS)' : `선택 지점 (${lat.toFixed(3)}, ${lng.toFixed(3)})`
      );
      setPointData(res);
    } catch (err) {
      console.error('Failed to analyze location:', err);
    } finally {
      setPointLoading(false);
    }
  };

  // 3. GPS 내 위치 찾기 핸들러
  const handleFindMyLocation = () => {
    if (!navigator.geolocation) {
      alert('현재 브라우저 환경에서 Geolocation(GPS)을 지원하지 않습니다.');
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setUserLocation({ lat: latitude, lng: longitude });
        setIsLocating(false);
        // 내 위치 기점 환경 분석 즉시 실행
        handleMapClick(latitude, longitude, true);
      },
      (err) => {
        console.warn('GPS Error, fallback to Busan City Hall center:', err);
        setIsLocating(false);
        // 위치 권한 거부 시 부산 시청 기준 좌표로 가이드
        const fallbackLat = 35.1796;
        const fallbackLng = 129.0756;
        setUserLocation({ lat: fallbackLat, lng: fallbackLng });
        handleMapClick(fallbackLat, fallbackLng, true);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  // 관측소 선택 시 지점 분석 패널 닫기
  const handleSelectStation = (station: WindObservation | null) => {
    setSelectedStation(station);
    if (station) {
      setClickedPoint(null);
      setPointData(null);
    }
  };

  // AI 챗봇 해석 요청 핸들러
  const handleAskAi = (_targetName: string, prompt?: string) => {
    setChatInitialPrompt(prompt || null);
    setIsChatOpen(true);
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-slate-900 font-sans">
      {/* 1. 배경 전체 화면 지도 */}
      <MapView
        stations={stationData?.stations || []}
        selectedStation={selectedStation}
        onSelectStation={handleSelectStation}
        clickedPoint={clickedPoint}
        onMapClick={(lat, lng) => handleMapClick(lat, lng, false)}
        userLocation={userLocation}
        onFindMyLocation={handleFindMyLocation}
        isLocating={isLocating}
      />

      {/* 2. 상단 헤더, 검색창, 요약 바, 좌측 바우 라이브 카드 & 우측 챗봇 버튼 */}
      <FloatingControls
        data={stationData}
        loading={loading}
        onRefresh={() => loadStations(true)}
        onSelectStation={handleSelectStation}
        onToggleChat={() => setIsChatOpen((prev) => !prev)}
        isChatOpen={isChatOpen}
        onOpenAboutModal={() => setIsAboutOpen(true)}
      />

      {/* 3. 관측소 마커 선택 시 상세 패널 */}
      <StationDetailPanel
        station={selectedStation}
        onClose={() => setSelectedStation(null)}
        onAskAi={handleAskAi}
      />

      {/* 4. 지도를 클릭했거나 내 위치(GPS) 기준 분석 패널 */}
      <PointAnalysisPanel
        data={pointData}
        loading={pointLoading}
        onClose={() => {
          setClickedPoint(null);
          setPointData(null);
        }}
        onAskAi={handleAskAi}
        isCurrentLocation={isCurrentLocationPoint}
      />

      {/* 5. AI 챗봇 슬라이드오버 */}
      <ChatDrawer
        isOpen={isChatOpen}
        onClose={() => {
          setIsChatOpen(false);
          setChatInitialPrompt(null);
        }}
        selectedStation={selectedStation}
        initialPrompt={chatInitialPrompt}
      />

      {/* 6. 서비스 안내 모달 */}
      <AboutModal
        isOpen={isAboutOpen}
        onClose={() => setIsAboutOpen(false)}
      />
    </div>
  );
};

export default App;
