import { StationListResponse, StationDetailResponse, LocationAnalysisResponse } from '../types';

const BASE_URL = '/api';

export async function fetchStationList(refresh: boolean = false): Promise<StationListResponse> {
  const url = `${BASE_URL}/stations${refresh ? '?refresh=true' : ''}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`관측소 목록 조회 실패 (${res.status})`);
  }
  return res.json();
}

export async function fetchStationDetail(siteCode: string): Promise<StationDetailResponse> {
  const url = `${BASE_URL}/stations/${encodeURIComponent(siteCode)}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`관측소 상세 조회 실패 (${res.status})`);
  }
  return res.json();
}

export async function fetchLocationAnalysis(lat: number, lng: number, name?: string): Promise<LocationAnalysisResponse> {
  const params = new URLSearchParams({ lat: lat.toString(), lng: lng.toString() });
  if (name) params.append('name', name);
  const res = await fetch(`${BASE_URL}/location/analysis?${params.toString()}`);
  if (!res.ok) {
    throw new Error(`위치 기반 환경 분석 실패 (${res.status})`);
  }
  return res.json();
}

export async function sendChatMessage(
  question: string,
  selectedSiteCode?: string | null
): Promise<{
  answer: string;
  targetStation?: string | null;
  reliabilityNotice: string;
  isAiGenerated: boolean;
}> {
  const res = await fetch(`${BASE_URL}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      question,
      selectedSiteCode: selectedSiteCode || null
    })
  });
  if (!res.ok) {
    throw new Error(`AI 질의 응답 실패 (${res.status})`);
  }
  return res.json();
}
