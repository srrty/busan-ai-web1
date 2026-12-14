import React, { useState } from 'react';
import { CharacterEmotion } from '../types';
import { Sparkles, Eye } from 'lucide-react';

interface CharacterStatusProps {
  emotion: CharacterEmotion;
  compact?: boolean;
  onClick?: () => void;
  allowMoodChange?: boolean;
}

export const CharacterStatus: React.FC<CharacterStatusProps> = ({
  emotion,
  compact = false,
  onClick,
  allowMoodChange = true
}) => {
  const [overrideMood, setOverrideMood] = useState<CharacterEmotion['mood'] | null>(null);

  const activeMood = overrideMood || emotion.mood;

  // SVG Graphic depending on mood
  const renderIllustration = (mood: CharacterEmotion['mood']) => {
    switch (mood) {
      case 'typhoon':
        return (
          // 태풍: 전봇대를 꼭 붙잡고 날아가는 바우
          <svg viewBox="0 0 160 140" className="w-full h-full drop-shadow-lg select-none">
            {/* 거센 바람 배경선 */}
            <path d="M 5 25 Q 75 15 155 35" stroke="#94a3b8" strokeWidth="3" strokeDasharray="6 4" fill="none" opacity="0.8" />
            <path d="M 15 55 Q 85 45 160 65" stroke="#475569" strokeWidth="3.5" strokeDasharray="8 4" fill="none" opacity="0.9" />
            <path d="M 0 90 Q 70 80 150 100" stroke="#94a3b8" strokeWidth="3" strokeDasharray="6 4" fill="none" opacity="0.8" />
            <path d="M 10 120 Q 80 110 155 125" stroke="#cbd5e1" strokeWidth="2.5" strokeDasharray="5 3" fill="none" opacity="0.7" />
            
            {/* 전봇대 (수직 기둥) */}
            <rect x="34" y="8" width="16" height="128" rx="3" fill="#475569" />
            <rect x="28" y="22" width="28" height="7" rx="2" fill="#334155" />
            <circle x="42" y="15" r="3.5" fill="#1e293b" />
            {/* 전봇대 전선 */}
            <path d="M 42 25 Q 90 35 155 18" stroke="#1e293b" strokeWidth="2.5" fill="none" />
            <path d="M 42 28 Q 100 48 155 35" stroke="#334155" strokeWidth="2" fill="none" />

            {/* 갈매기 바우: 전봇대에 매달려 바람에 붕 뜬 몸체 (수평 회전 흔들림 애니메이션) */}
            <g className="animate-typhoon-shake origin-[42px_65px]">
              {/* 날개 뒤편 (펄럭임) */}
              <path d="M 75 62 C 105 45 125 50 145 42 C 135 60 115 68 85 70 Z" fill="#93c5fd" stroke="#1d4ed8" strokeWidth="2.5" />
              
              {/* 전봇대를 꽉 감싸쥔 두 손/날개 앞부분 */}
              <ellipse cx="42" cy="56" rx="9" ry="6" fill="#f8fafc" stroke="#0284c7" strokeWidth="2.5" />
              <ellipse cx="42" cy="74" rx="9" ry="6" fill="#f8fafc" stroke="#0284c7" strokeWidth="2.5" />

              {/* 통통한 흰 갈매기 몸체 (바람에 뒤로 붕 뜸) */}
              <ellipse cx="78" cy="65" rx="26" ry="18" fill="#ffffff" stroke="#0284c7" strokeWidth="2.5" />
              
              {/* 동그란 머리 */}
              <circle cx="62" cy="55" r="15" fill="#ffffff" stroke="#0284c7" strokeWidth="2.5" />
              
              {/* 필사적으로 감은 눈 (> < 표정) */}
              <path d="M 53 51 L 60 55 L 53 59" stroke="#0f172a" strokeWidth="2.5" fill="none" strokeLinecap="round" />
              
              {/* 땀방울 */}
              <path d="M 49 43 C 49 40 53 36 55 40 C 55 43 49 45 49 43 Z" fill="#38bdf8" />
              
              {/* 벌리고 소리지르는 노란 부리 */}
              <polygon points="45,54 32,52 44,63" fill="#f59e0b" stroke="#b45309" strokeWidth="2" />
              <polygon points="44,57 37,58 44,62" fill="#ef4444" />

              {/* 흩날리는 꼬리 깃털 */}
              <path d="M 100 65 L 128 58 L 118 70 L 132 76 L 102 75 Z" fill="#38bdf8" stroke="#0284c7" strokeWidth="2" />

              {/* 날개 앞편 */}
              <path d="M 68 66 C 85 75 105 85 125 102 C 105 94 85 80 65 72 Z" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2.5" />

              {/* 펄럭이는 노란 발 */}
              <path d="M 92 78 L 110 92 M 110 92 L 118 90 M 110 92 L 115 98" stroke="#f59e0b" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M 86 80 L 102 98 M 102 98 L 109 97 M 102 98 L 106 103" stroke="#f59e0b" strokeWidth="2.5" strokeLinecap="round" />
            </g>
          </svg>
        );

      case 'windy':
        return (
          // 쌩쌩 바람: 모자 쥐고 스카프 휘날리는 바우
          <svg viewBox="0 0 160 140" className="w-full h-full drop-shadow-md select-none">
            <path d="M 15 35 Q 85 20 155 40" stroke="#94a3b8" strokeWidth="2.5" strokeDasharray="6 4" fill="none" opacity="0.7" />
            <path d="M 5 85 Q 75 75 145 90" stroke="#94a3b8" strokeWidth="2.5" strokeDasharray="6 4" fill="none" opacity="0.7" />
            
            <g className="animate-wind-blow origin-[80px_100px]">
              {/* 스카프 펄럭임 */}
              <path d="M 85 68 C 118 62 138 52 158 58 C 138 75 110 75 82 72 Z" fill="#ef4444" opacity="0.95" />
              
              {/* 갈매기 몸체 */}
              <ellipse cx="80" cy="80" rx="27" ry="23" fill="#ffffff" stroke="#0284c7" strokeWidth="2.5" />
              <circle cx="75" cy="52" r="17" fill="#ffffff" stroke="#0284c7" strokeWidth="2.5" />
              
              {/* 부리 */}
              <polygon points="58,52 40,50 56,60" fill="#f59e0b" stroke="#b45309" strokeWidth="2" />

              {/* 바람에 깜짝 놀란 눈 */}
              <circle cx="68" cy="48" r="4" fill="#0f172a" />
              <circle cx="69" cy="46" r="1.5" fill="#ffffff" />
              
              {/* 모자 날아갈까봐 붙잡은 날개 손 */}
              <ellipse cx="74" cy="35" rx="10" ry="5.5" fill="#f8fafc" stroke="#0284c7" strokeWidth="2" />
              <path d="M 62 37 Q 75 23 88 37 Z" fill="#0284c7" stroke="#0369a1" strokeWidth="2" />
              <rect x="58" y="35" width="34" height="4" rx="2" fill="#38bdf8" />

              {/* 가슴 깃털 */}
              <path d="M 75 75 Q 80 82 85 75" stroke="#bae6fd" strokeWidth="2" fill="none" />
              
              {/* 다리 */}
              <line x1="72" y1="102" x2="68" y2="122" stroke="#f59e0b" strokeWidth="3.5" strokeLinecap="round" />
              <line x1="86" y1="102" x2="88" y2="122" stroke="#f59e0b" strokeWidth="3.5" strokeLinecap="round" />
            </g>
          </svg>
        );

      case 'sunny':
        return (
          // 쾌청/상쾌: 선글라스 끼고 따봉 날리는 바우
          <svg viewBox="0 0 160 140" className="w-full h-full drop-shadow-md select-none">
            <circle cx="138" cy="22" r="18" fill="#fef08a" opacity="0.85" />
            <path d="M 15 125 Q 45 115 80 125 T 145 125" stroke="#38bdf8" strokeWidth="3.5" fill="none" opacity="0.6" />
            
            <g className="animate-gentle-float">
              {/* 몸체 */}
              <ellipse cx="80" cy="78" rx="28" ry="23" fill="#ffffff" stroke="#0284c7" strokeWidth="2.5" />
              <circle cx="80" cy="48" r="18" fill="#ffffff" stroke="#0284c7" strokeWidth="2.5" />
              
              {/* 멋진 선글라스 */}
              <rect x="64" y="43" width="15" height="10" rx="3" fill="#1e293b" />
              <rect x="83" y="43" width="15" height="10" rx="3" fill="#1e293b" />
              <line x1="78" y1="48" x2="84" y2="48" stroke="#1e293b" strokeWidth="2.5" />
              <line x1="66" y1="45" x2="72" y2="51" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" opacity="0.9" />
              <line x1="85" y1="45" x2="91" y2="51" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" opacity="0.9" />

              {/* 미소 부리 */}
              <polygon points="73,56 87,56 80,66" fill="#f59e0b" stroke="#b45309" strokeWidth="1.5" />

              {/* 볼터치 */}
              <circle cx="65" cy="56" r="3.5" fill="#f43f5e" opacity="0.45" />
              <circle cx="95" cy="56" r="3.5" fill="#f43f5e" opacity="0.45" />

              {/* 오른쪽 날개 따봉! */}
              <g transform="translate(102, 58)">
                <ellipse cx="10" cy="10" rx="10" ry="7" fill="#ffffff" stroke="#0284c7" strokeWidth="2" />
                <path d="M 12 3 L 12 -5 C 12 -8 16 -8 16 -5 L 16 5" stroke="#0284c7" strokeWidth="2.5" fill="#ffffff" strokeLinecap="round" />
              </g>

              {/* 왼쪽 날개 */}
              <path d="M 54 75 C 38 70 33 85 48 90 Z" fill="#ffffff" stroke="#0284c7" strokeWidth="2" />

              {/* 다리 */}
              <line x1="72" y1="101" x2="70" y2="122" stroke="#f59e0b" strokeWidth="3.5" strokeLinecap="round" />
              <line x1="88" y1="101" x2="90" y2="122" stroke="#f59e0b" strokeWidth="3.5" strokeLinecap="round" />
            </g>
          </svg>
        );

      case 'dusty':
        return (
          // 미세먼지: KF94 마스크 착용한 바우
          <svg viewBox="0 0 160 140" className="w-full h-full drop-shadow-md select-none">
            <circle cx="25" cy="35" r="5" fill="#fbbf24" opacity="0.6" />
            <circle cx="135" cy="40" r="6" fill="#f59e0b" opacity="0.6" />
            <circle cx="140" cy="85" r="4" fill="#d97706" opacity="0.5" />
            
            <g className="animate-gentle-float">
              <ellipse cx="80" cy="80" rx="28" ry="24" fill="#ffffff" stroke="#0284c7" strokeWidth="2.5" />
              <circle cx="80" cy="50" r="17" fill="#ffffff" stroke="#0284c7" strokeWidth="2.5" />
              
              {/* 눈 */}
              <ellipse cx="73" cy="44" rx="3" ry="4" fill="#0f172a" />
              <ellipse cx="87" cy="44" rx="3" ry="4" fill="#0f172a" />
              <circle cx="74" cy="43" r="1.2" fill="#ffffff" />
              <circle cx="88" cy="43" r="1.2" fill="#ffffff" />

              {/* 마스크 */}
              <path d="M 64 52 Q 80 50 96 52 L 92 68 Q 80 72 68 68 Z" fill="#f8fafc" stroke="#64748b" strokeWidth="2" />
              <path d="M 65 54 Q 60 52 65 60" stroke="#94a3b8" strokeWidth="1.5" fill="none" />
              <path d="M 95 54 Q 100 52 95 60" stroke="#94a3b8" strokeWidth="1.5" fill="none" />

              {/* 측정기 */}
              <rect x="100" y="70" width="24" height="32" rx="4" fill="#0284c7" stroke="#0369a1" strokeWidth="2" />
              <rect x="104" y="74" width="16" height="14" rx="2" fill="#1e293b" />
              <text x="106" y="85" fontSize="9" fill="#38bdf8" fontWeight="bold">AQI</text>

              {/* 다리 */}
              <line x1="72" y1="104" x2="70" y2="122" stroke="#f59e0b" strokeWidth="3.5" strokeLinecap="round" />
              <line x1="88" y1="104" x2="90" y2="122" stroke="#f59e0b" strokeWidth="3.5" strokeLinecap="round" />
            </g>
          </svg>
        );

      case 'rainy':
        return (
          // 비: 노란 우비와 우산을 든 바우
          <svg viewBox="0 0 160 140" className="w-full h-full drop-shadow-md select-none">
            <line x1="30" y1="15" x2="25" y2="35" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" opacity="0.8" />
            <line x1="135" y1="25" x2="130" y2="45" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" opacity="0.8" />
            <line x1="45" y1="55" x2="40" y2="75" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" opacity="0.8" />
            
            <g className="animate-gentle-float">
              {/* 우산 */}
              <path d="M 38 40 C 38 8 112 8 112 40 Z" fill="#38bdf8" stroke="#0284c7" strokeWidth="2.5" opacity="0.95" />
              <line x1="75" y1="8" x2="75" y2="65" stroke="#334155" strokeWidth="3" />
              <path d="M 75 65 Q 75 73 68 73" stroke="#334155" strokeWidth="2.5" fill="none" />

              {/* 노란 우비 바우 */}
              <ellipse cx="80" cy="85" rx="26" ry="22" fill="#facc15" stroke="#ca8a04" strokeWidth="2.5" />
              <circle cx="80" cy="55" r="16" fill="#fef08a" stroke="#ca8a04" strokeWidth="2" />
              <circle cx="80" cy="54" r="14" fill="#ffffff" />

              <circle cx="75" cy="50" r="3" fill="#0f172a" />
              <circle cx="85" cy="50" r="3" fill="#0f172a" />
              <polygon points="74,56 86,56 80,63" fill="#f59e0b" />

              {/* 장화 */}
              <rect x="68" y="105" width="9" height="16" rx="3" fill="#ef4444" />
              <rect x="85" y="105" width="9" height="16" rx="3" fill="#ef4444" />
            </g>
          </svg>
        );

      case 'stale':
        return (
          // 데이터 점검: 돋보기 든 탐정 바우
          <svg viewBox="0 0 160 140" className="w-full h-full drop-shadow-md select-none">
            <g className="animate-gentle-float">
              <ellipse cx="75" cy="80" rx="27" ry="23" fill="#ffffff" stroke="#0284c7" strokeWidth="2.5" />
              <circle cx="72" cy="50" r="17" fill="#ffffff" stroke="#0284c7" strokeWidth="2.5" />
              
              <path d="M 55 42 Q 72 30 89 42 Z" fill="#b45309" stroke="#78350f" strokeWidth="2" />
              <rect x="52" y="42" width="40" height="4" rx="2" fill="#d97706" />

              <circle cx="67" cy="49" r="3" fill="#0f172a" />
              <polygon points="56,53 68,53 62,60" fill="#f59e0b" />

              {/* 돋보기 */}
              <g transform="translate(85, 42)">
                <circle cx="20" cy="20" r="19" fill="#e0f2fe" stroke="#0369a1" strokeWidth="3" opacity="0.85" />
                <line x1="33" y1="33" x2="48" y2="48" stroke="#78350f" strokeWidth="5.5" strokeLinecap="round" />
                <path d="M 12 12 Q 20 8 28 12" stroke="#ffffff" strokeWidth="2" fill="none" strokeLinecap="round" />
                <text x="13" y="25" fontSize="12" fill="#0284c7" fontWeight="bold">?</text>
              </g>

              <line x1="68" y1="103" x2="66" y2="122" stroke="#f59e0b" strokeWidth="3.5" strokeLinecap="round" />
              <line x1="82" y1="103" x2="84" y2="122" stroke="#f59e0b" strokeWidth="3.5" strokeLinecap="round" />
            </g>
          </svg>
        );

      case 'calm':
      default:
        return (
          // 평온/무풍: 살랑바람에 부채질하는 바우
          <svg viewBox="0 0 160 140" className="w-full h-full drop-shadow-md select-none">
            <g className="animate-gentle-float">
              <ellipse cx="80" cy="80" rx="28" ry="23" fill="#ffffff" stroke="#0284c7" strokeWidth="2.5" />
              <circle cx="80" cy="50" r="17" fill="#ffffff" stroke="#0284c7" strokeWidth="2.5" />
              
              <path d="M 70 48 Q 74 44 78 48" stroke="#0f172a" strokeWidth="2" fill="none" strokeLinecap="round" />
              <path d="M 82 48 Q 86 44 90 48" stroke="#0f172a" strokeWidth="2" fill="none" strokeLinecap="round" />

              <polygon points="76,55 84,55 80,62" fill="#f59e0b" stroke="#b45309" strokeWidth="1" />
              
              <circle cx="68" cy="54" r="3.5" fill="#fb7185" opacity="0.4" />
              <circle cx="92" cy="54" r="3.5" fill="#fb7185" opacity="0.4" />

              <g transform="translate(100, 65) rotate(15)">
                <path d="M 0 0 C 5 -18 25 -18 30 0 Z" fill="#38bdf8" stroke="#0284c7" strokeWidth="1.5" />
                <line x1="15" y1="0" x2="15" y2="14" stroke="#78350f" strokeWidth="2.5" strokeLinecap="round" />
              </g>

              <line x1="74" y1="103" x2="72" y2="122" stroke="#f59e0b" strokeWidth="3.5" strokeLinecap="round" />
              <line x1="86" y1="103" x2="88" y2="122" stroke="#f59e0b" strokeWidth="3.5" strokeLinecap="round" />
            </g>
          </svg>
        );
    }
  };

  const getMoodTitle = (m: CharacterEmotion['mood']) => {
    switch (m) {
      case 'typhoon': return '태풍 강풍 (전봇대 매달림)';
      case 'windy': return '쌩쌩한 바닷바람';
      case 'sunny': return '쾌청하고 상쾌한 바람';
      case 'dusty': return '미세먼지 주의보';
      case 'rainy': return '비 내리는 부산';
      case 'stale': return '데이터 점검 중';
      default: return '고요하고 평온한 무풍';
    }
  };

  if (compact) {
    return (
      <div className="relative group">
        <button
          onClick={onClick}
          className="flex items-center gap-2.5 px-3 py-2 bg-white/95 backdrop-blur-md rounded-2xl shadow-xl border border-slate-200/90 hover:border-busan-blue transition-all hover:scale-105 active:scale-95"
        >
          <div className="w-12 h-12 relative flex-shrink-0">
            {renderIllustration(activeMood)}
          </div>
          <div className="text-left pr-1">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-slate-800">{emotion.characterName}</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded-full font-bold bg-blue-100 text-busan-blue">
                {getMoodTitle(activeMood)}
              </span>
            </div>
            <p className="text-[11px] text-slate-600 line-clamp-1 max-w-[170px]">
              {emotion.description}
            </p>
          </div>
        </button>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-white via-sky-50/50 to-blue-50/70 p-4 rounded-3xl border border-blue-200/80 shadow-md relative overflow-hidden transition-all">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
          <span className="text-xs font-black text-busan-dark tracking-wide uppercase flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            부산 환경 마스코트 • {emotion.characterName}
          </span>
        </div>
        <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-blue-600 text-white shadow-sm">
          {getMoodTitle(activeMood)}
        </span>
      </div>

      <div className="flex items-center gap-4">
        {/* 캐릭터 큼직한 일러스트 영역 (100px x 100px) */}
        <div className="w-28 h-28 flex-shrink-0 relative bg-white/80 rounded-2xl p-1 shadow-sm border border-blue-100/80">
          {renderIllustration(activeMood)}
        </div>
        <div className="flex-1">
          <h4 className="text-sm font-bold text-slate-900 mb-1 leading-snug">
            "{activeMood === 'typhoon' ? '와아악! 바람이 너무 세서 전봇대를 꽉 잡고 날아갈 뻔했어요!' : emotion.description}"
          </h4>
          <p className="text-xs text-slate-600 bg-white/90 p-2.5 rounded-xl border border-blue-100/80 leading-relaxed shadow-2xs">
            💡 <b>바우의 한마디:</b> {activeMood === 'typhoon' ? '외출을 자제하시고 간판과 시설물 낙하 사고에 각별히 유의하세요!' : emotion.tip}
          </p>
        </div>
      </div>

      {/* 상황별 캐릭터 모습 직접 체험/선택 탭 */}
      {allowMoodChange && (
        <div className="mt-3 pt-2.5 border-t border-blue-100/80">
          <div className="text-[10px] font-bold text-slate-500 mb-1.5 flex items-center gap-1">
            <Eye className="w-3 h-3 text-busan-blue" />
            <span>상황별 바우 모습 체험해보기:</span>
          </div>
          <div className="flex flex-wrap gap-1">
            {(['typhoon', 'windy', 'sunny', 'calm', 'dusty', 'rainy'] as const).map((m) => (
              <button
                key={m}
                onClick={() => setOverrideMood(m)}
                className={`text-[10px] px-2 py-0.5 rounded-lg font-semibold transition-all ${
                  activeMood === m
                    ? 'bg-busan-blue text-white shadow-xs'
                    : 'bg-white hover:bg-blue-100 text-slate-600 border border-slate-200'
                }`}
              >
                {m === 'typhoon' && '🌪️ 태풍(전봇대)'}
                {m === 'windy' && '🌬️ 강풍'}
                {m === 'sunny' && '☀️ 쾌청/상쾌'}
                {m === 'calm' && '🍃 무풍/평온'}
                {m === 'dusty' && '😷 미세먼지'}
                {m === 'rainy' && '🌧️ 비/우비'}
              </button>
            ))}
            {overrideMood && (
              <button
                onClick={() => setOverrideMood(null)}
                className="text-[10px] px-2 py-0.5 rounded-lg font-bold bg-amber-100 text-amber-800 hover:bg-amber-200"
              >
                실시간 복원
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
