import React from 'react';
import { X, ShieldCheck, Database, Wind, Sparkles } from 'lucide-react';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AboutModal: React.FC<AboutModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-lg w-full overflow-hidden">
        <div className="p-5 bg-gradient-to-r from-slate-900 to-busan-dark text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-busan-blue flex items-center justify-center text-white">
              <Wind className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm">부산 환경변화 해석 AI 서비스 안내</h3>
              <p className="text-[11px] text-slate-300">공공데이터 기반 실시간 시민 환경 대시보드</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/10 text-slate-300 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4 text-xs sm:text-sm text-slate-700 leading-relaxed max-h-[75vh] overflow-y-auto">
          <div>
            <h4 className="font-bold text-slate-900 flex items-center gap-1.5 text-sm mb-1.5">
              <Sparkles className="w-4 h-4 text-busan-blue" />
              개발 목적 및 콘셉트
            </h4>
            <p className="text-slate-600 text-xs">
              부산 시민과 방문 관광객이 부산 지역의 실제 환경 관측 데이터를 직관적인 지도와 마스코트 캐릭터 '바우'를 통해 쉽게 확인하고, AI 챗봇의 자연어 분석을 통해 환경 변화의 의미를 파악할 수 있도록 돕는 웹 서비스입니다.
            </p>
          </div>

          <div className="border-t border-slate-100 pt-3">
            <h4 className="font-bold text-slate-900 flex items-center gap-1.5 text-sm mb-2">
              <Database className="w-4 h-4 text-emerald-600" />
              연동 공공데이터 및 출처
            </h4>
            <ul className="space-y-1.5 text-xs text-slate-600 list-disc list-inside">
              <li><b>부산광역시 실시간 풍향풍속 정보 서비스</b>: 20개 관측소 풍속, 풍향, 돌풍, 관측시각, 가동상태</li>
              <li><b>한국환경공단 에어코리아 대기오염정보</b>: 36개 측정소 미세먼지(PM10), 초미세먼지(PM2.5), 통합대기환경지수</li>
              <li><b>기상청 초단기실황 조회서비스</b>: 부산 실시간 기온, 강수량, 습도</li>
            </ul>
          </div>

          <div className="border-t border-slate-100 pt-3">
            <h4 className="font-bold text-slate-900 flex items-center gap-1.5 text-sm mb-1.5">
              <ShieldCheck className="w-4 h-4 text-blue-600" />
              데이터 신뢰성 및 AI 답변 원칙
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              본 서비스는 확인되지 않은 임의의 수치나 환각(Hallucination)을 생성하지 않으며, 실제 공공 API의 최신 실측값과 이전 관측값 간의 차이(diff)를 엄밀히 계산하여 전달합니다. 장기 미갱신 관측소는 별도 경고 표시를 제공합니다.
            </p>
          </div>

          <div className="bg-blue-50 p-3.5 rounded-2xl border border-blue-100 text-[11px] text-blue-900">
            💡 <b>알림:</b> 기상 특보나 공식 안전 조치 사항은 기상청 및 부산광역시 공식 재난안전문자를 최우선으로 확인해 주시기 바랍니다.
          </div>
        </div>

        <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs rounded-xl transition-all"
          >
            확인 및 닫기
          </button>
        </div>
      </div>
    </div>
  );
};
