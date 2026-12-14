import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { WindObservation } from '../types';
import { LocateFixed } from 'lucide-react';

interface MapViewProps {
  stations: WindObservation[];
  selectedStation: WindObservation | null;
  onSelectStation: (station: WindObservation | null) => void;
  clickedPoint: { lat: number; lng: number } | null;
  onMapClick: (lat: number, lng: number) => void;
  userLocation: { lat: number; lng: number } | null;
  onFindMyLocation: () => void;
  isLocating: boolean;
}

export const MapView: React.FC<MapViewProps> = ({
  stations,
  selectedStation,
  onSelectStation,
  clickedPoint,
  onMapClick,
  userLocation,
  onFindMyLocation,
  isLocating
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersRef = useRef<{ [key: string]: L.Marker }>({});
  const clickedMarkerRef = useRef<L.Marker | null>(null);
  const userMarkerRef = useRef<L.Marker | null>(null);
  const isDraggingRef = useRef<boolean>(false);

  // 1. 지도 인스턴스 초기화
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [35.1650, 129.1000],
      zoom: 11,
      minZoom: 9,
      maxZoom: 18,
      zoomControl: false,
      preferCanvas: true // 하드웨어 가속 캔버스 렌더러
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap | 부산 공공데이터',
      maxZoom: 19
    }).addTo(map);

    L.control.zoom({ position: 'bottomleft' }).addTo(map);

    // 드래그 중 클릭 오발동 방지
    map.on('movestart', () => { isDraggingRef.current = true; });
    map.on('moveend', () => { setTimeout(() => { isDraggingRef.current = false; }, 100); });

    map.on('click', (e) => {
      if (isDraggingRef.current) return;
      const target = e.originalEvent.target as HTMLElement;
      if (target.closest('.custom-marker') || target.closest('.user-location-marker')) {
        return;
      }
      onMapClick(e.latlng.lat, e.latlng.lng);
    });

    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // 2. 관측소 마커 렌더링 (stations 변경 시에만 DOM 재생성)
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || stations.length === 0) return;

    // 기존 마커 유지 및 갱신
    Object.values(markersRef.current).forEach((m) => m.remove());
    markersRef.current = {};

    stations.forEach((station) => {
      if (!station.lat || !station.lng) return;

      const speed = station.windSpeed1m !== null && station.windSpeed1m !== undefined ? station.windSpeed1m : '-';
      const isStale = station.isStale;
      const isStrong = typeof speed === 'number' && speed >= 10.0;

      let bgColor = '#0284c7'; // blue
      if (isStale) bgColor = '#f59e0b'; // amber
      else if (isStrong) bgColor = '#e11d48'; // rose

      const customIcon = L.divIcon({
        className: `station-marker-wrapper station-${station.siteCode}`,
        html: `
          <div class="station-badge" style="display:flex; flex-direction:column; align-items:center; cursor:pointer; transform:translate3d(0,0,0); will-change:transform;">
            <div style="background-color:${bgColor}; color:white; font-size:11px; font-weight:700; padding:2px 8px; border-radius:9999px; box-shadow:0 2px 4px rgba(0,0,0,0.15); display:flex; align-items:center; gap:2px;">
              <span>🌬️</span>
              <span>${speed}${typeof speed === 'number' ? 'm/s' : ''}</span>
            </div>
            <div style="background:rgba(255,255,255,0.95); font-size:10px; font-weight:600; color:#1e293b; padding:1px 6px; border-radius:4px; margin-top:2px; box-shadow:0 1px 2px rgba(0,0,0,0.1); white-space:nowrap; border:1px solid rgba(226,232,240,0.8);">
              ${station.siteName}
            </div>
          </div>
        `,
        iconSize: [60, 42],
        iconAnchor: [30, 21]
      });

      const marker = L.marker([station.lat, station.lng], { icon: customIcon });

      marker.on('click', (e) => {
        L.DomEvent.stopPropagation(e);
        onSelectStation(station);
      });

      marker.addTo(map);
      markersRef.current[station.siteCode] = marker;
    });
  }, [stations]);

  // 3. 선택된 관측소 하이라이트 (DOM을 파괴하지 않고 스타일만 빠르게 전환)
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    // 모든 마커의 선택 링 초기화
    document.querySelectorAll('.station-badge').forEach((el) => {
      (el as HTMLElement).style.transform = 'scale(1)';
      (el as HTMLElement).style.filter = 'none';
    });

    if (selectedStation) {
      const selectedEl = document.querySelector(`.station-${selectedStation.siteCode} .station-badge`) as HTMLElement;
      if (selectedEl) {
        selectedEl.style.transform = 'scale(1.25)';
        selectedEl.style.filter = 'drop-shadow(0 0 6px #0066B3)';
      }
      if (selectedStation.lat && selectedStation.lng) {
        map.panTo([selectedStation.lat, selectedStation.lng], { animate: true, duration: 0.5 });
      }
    }
  }, [selectedStation]);

  // 4. 클릭 지점 타깃 마커
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (clickedMarkerRef.current) {
      clickedMarkerRef.current.remove();
      clickedMarkerRef.current = null;
    }

    if (clickedPoint) {
      const clickIcon = L.divIcon({
        className: 'clicked-point-marker',
        html: `
          <div style="display:flex; flex-direction:column; align-items:center; cursor:pointer;">
            <div style="width:28px; height:28px; border-radius:9999px; background:#e11d48; color:white; display:flex; align-items:center; justify-content:center; box-shadow:0 4px 8px rgba(0,0,0,0.25); border:2px solid white;">
              📍
            </div>
            <div style="background:#0f172a; color:white; font-size:10px; font-weight:700; padding:1px 6px; border-radius:9999px; margin-top:2px; white-space:nowrap;">
              선택 지점
            </div>
          </div>
        `,
        iconSize: [40, 48],
        iconAnchor: [20, 44]
      });

      const marker = L.marker([clickedPoint.lat, clickedPoint.lng], { icon: clickIcon, zIndexOffset: 1000 });
      marker.addTo(map);
      clickedMarkerRef.current = marker;

      map.panTo([clickedPoint.lat, clickedPoint.lng], { animate: true, duration: 0.5 });
    }
  }, [clickedPoint]);

  // 5. GPS 사용자 현재 위치 마커
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (userMarkerRef.current) {
      userMarkerRef.current.remove();
      userMarkerRef.current = null;
    }

    if (userLocation) {
      const userIcon = L.divIcon({
        className: 'user-location-marker',
        html: `
          <div style="display:flex; flex-direction:column; align-items:center; cursor:pointer;">
            <div style="width:32px; height:32px; border-radius:9999px; background:#059669; color:white; display:flex; align-items:center; justify-content:center; box-shadow:0 4px 8px rgba(0,0,0,0.25); border:2px solid white;">
              🧭
            </div>
            <div style="background:#065f46; color:white; font-size:10px; font-weight:700; padding:1px 6px; border-radius:9999px; margin-top:2px; white-space:nowrap;">
              내 위치 (GPS)
            </div>
          </div>
        `,
        iconSize: [44, 50],
        iconAnchor: [22, 46]
      });

      const marker = L.marker([userLocation.lat, userLocation.lng], { icon: userIcon, zIndexOffset: 999 });
      marker.on('click', () => {
        onMapClick(userLocation.lat, userLocation.lng);
      });
      marker.addTo(map);
      userMarkerRef.current = marker;

      map.panTo([userLocation.lat, userLocation.lng], { animate: true, duration: 0.6 });
    }
  }, [userLocation]);

  return (
    <div className="relative w-full h-full">
      <div ref={mapContainerRef} className="w-full h-full z-0" />

      {/* GPS 내 위치 찾기 플로팅 버튼 */}
      <div className="absolute bottom-20 left-4 z-20 flex flex-col gap-2 pointer-events-auto">
        <button
          onClick={onFindMyLocation}
          disabled={isLocating}
          className="flex items-center gap-2 px-3.5 py-2.5 bg-white/95 backdrop-blur-md rounded-2xl shadow-xl border border-slate-200/90 text-slate-800 font-bold text-xs hover:bg-slate-100 hover:text-busan-blue active:scale-95 transition-all disabled:opacity-60"
          title="내 현재 GPS 위치로 이동"
        >
          <LocateFixed className={`w-4 h-4 text-emerald-600 ${isLocating ? 'animate-spin' : ''}`} />
          <span>{isLocating ? 'GPS 수신 중...' : '내 위치 (GPS)'}</span>
        </button>

        <div className="hidden sm:block px-3 py-1.5 bg-slate-900/80 backdrop-blur-md text-white rounded-xl text-[10px] shadow-lg pointer-events-none">
          💡 지도의 아무 곳이나 클릭하면 해당 지점의 날씨·환경변화를 분석합니다!
        </div>
      </div>
    </div>
  );
};
