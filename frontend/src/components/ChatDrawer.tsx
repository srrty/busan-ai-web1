import React, { useState, useRef, useEffect } from 'react';
import { 
  X, 
  Send, 
  Bot, 
  User, 
  Sparkles, 
  RotateCcw, 
  MapPin, 
  ShieldCheck 
} from 'lucide-react';
import { ChatMessage, WindObservation } from '../types';
import { sendChatMessage } from '../services/api';

interface ChatDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  selectedStation: WindObservation | null;
  initialPrompt?: string | null;
}

export const ChatDrawer: React.FC<ChatDrawerProps> = ({
  isOpen,
  onClose,
  selectedStation,
  initialPrompt
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'ai',
      text: '안녕하세요! 부산 환경변화 해석 AI 어시스턴트입니다.\n\n지도에서 관측소를 선택하시거나, "광안리 바람 어때?", "이전보다 바람이 강해졌어?", "두 관측소 풍속 비교해줘"와 같이 편하게 질문해 주세요. 실제 공공 관측 데이터를 기반으로 꼼꼼히 해석해 드립니다!',
      timestamp: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }),
      reliabilityNotice: '공공데이터포털 부산광역시 바람정보 및 에어코리아 실시간 관측치 기반'
    }
  ]);
  const [input, setInput] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initial prompt trigger from StationDetailPanel
  useEffect(() => {
    if (initialPrompt && isOpen) {
      handleSend(initialPrompt);
    }
  }, [initialPrompt, isOpen]);

  // Scroll to bottom on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async (textToSend?: string) => {
    const question = (textToSend || input).trim();
    if (!question || loading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: question,
      targetStation: selectedStation?.siteName,
      timestamp: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setLoading(true);

    try {
      const res = await sendChatMessage(question, selectedStation?.siteCode);
      const aiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: res.answer,
        targetStation: res.targetStation,
        timestamp: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }),
        reliabilityNotice: res.reliabilityNotice,
        isAiGenerated: res.isAiGenerated
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (err: any) {
      const errorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: `⚠️ 오류가 발생했습니다: ${err.message || '데이터를 가져오지 못했습니다. 잠시 후 다시 시도해 주세요.'}`,
        timestamp: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setMessages([
      {
        id: 'welcome-reset',
        sender: 'ai',
        text: '대화 내용이 초기화되었습니다. 새로운 질문을 입력해 주세요!',
        timestamp: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  const quickQuestions = selectedStation
    ? [
        `[${selectedStation.siteName}] 이전보다 바람이 강해졌어?`,
        `[${selectedStation.siteName}] 현재 데이터 갱신됐어?`,
        `[${selectedStation.siteName}] 인근 대기질은 어때?`,
        `[${selectedStation.siteName}] 관측값을 쉽게 설명해줘.`
      ]
    : [
        "광안리해수욕장 바람 상태 알려줘.",
        "광안리와 다대포의 풍속을 비교해줘.",
        "현재 부산 전역에서 가장 바람이 센 곳은?",
        "오늘 야외활동하기에 바람은 어때?"
      ];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-y-0 right-0 w-full sm:w-[480px] z-50 flex flex-col bg-white shadow-2xl border-l border-slate-200 animate-in slide-in-from-right duration-300">
      {/* 1. 챗봇 상단 헤더 */}
      <div className="p-4 bg-gradient-to-r from-slate-900 to-busan-dark text-white flex items-center justify-between shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-sky-400 to-busan-blue flex items-center justify-center text-white shadow-sm">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-sm text-white">부산 환경 해석 AI</h3>
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                실시간 연동
              </span>
            </div>
            <p className="text-[11px] text-slate-300">공공데이터 기반 환경 자연어 질의응답</p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={handleClear}
            className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
            title="대화 초기화"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
            title="닫기"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* 2. 현재 선택된 관측소 맥락 바 */}
      <div className="px-4 py-2 bg-blue-50/70 border-b border-blue-100 flex items-center justify-between text-xs">
        <div className="flex items-center gap-1.5 text-slate-700">
          <MapPin className="w-3.5 h-3.5 text-busan-blue" />
          <span>현재 질문 대상 관측소:</span>
          {selectedStation ? (
            <span className="font-bold text-busan-blue bg-white px-2 py-0.5 rounded-full border border-blue-200">
              {selectedStation.siteName}
            </span>
          ) : (
            <span className="text-slate-500 italic">지정 없음 (질문 시 자동 식별)</span>
          )}
        </div>
        {selectedStation && (
          <span className="text-[10px] text-slate-400">
            풍속 {selectedStation.windSpeed1m ?? '-'}m/s
          </span>
        )}
      </div>

      {/* 3. 메시지 대화 목록 */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div className="flex items-start gap-2 max-w-[90%]">
              {msg.sender === 'ai' && (
                <div className="w-7 h-7 rounded-full bg-blue-100 text-busan-blue flex items-center justify-center flex-shrink-0 mt-1 shadow-sm">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div
                className={`p-3.5 rounded-2xl text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                  msg.sender === 'user'
                    ? 'bg-busan-blue text-white rounded-br-sm shadow-md'
                    : 'bg-white text-slate-800 rounded-bl-sm shadow-sm border border-slate-200/80'
                }`}
              >
                {msg.text}

                {/* 신뢰성 공지 안내문 (AI 답변일 경우) */}
                {msg.reliabilityNotice && (
                  <div className="mt-3 pt-2 border-t border-slate-100 text-[10px] text-slate-400 flex items-start gap-1">
                    <ShieldCheck className="w-3 h-3 text-emerald-600 flex-shrink-0 mt-0.5" />
                    <span>{msg.reliabilityNotice}</span>
                  </div>
                )}
              </div>

              {msg.sender === 'user' && (
                <div className="w-7 h-7 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center flex-shrink-0 mt-1">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
            <span className="text-[10px] text-slate-400 mt-1 px-1">
              {msg.timestamp}
            </span>
          </div>
        ))}

        {loading && (
          <div className="flex items-start gap-2 max-w-[85%]">
            <div className="w-7 h-7 rounded-full bg-blue-100 text-busan-blue flex items-center justify-center flex-shrink-0 mt-1">
              <Bot className="w-4 h-4 animate-spin" />
            </div>
            <div className="p-3.5 rounded-2xl bg-white text-slate-500 rounded-bl-sm shadow-sm border border-slate-200 flex items-center gap-2 text-xs">
              <div className="w-2 h-2 rounded-full bg-sky-500 animate-bounce" />
              <div className="w-2 h-2 rounded-full bg-sky-500 animate-bounce [animation-delay:0.2s]" />
              <div className="w-2 h-2 rounded-full bg-sky-500 animate-bounce [animation-delay:0.4s]" />
              <span>관측 데이터 확인 및 변화량 해석 중...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* 4. 추천 질문 칩 */}
      <div className="p-3 bg-white border-t border-slate-100 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        <span className="text-[11px] font-bold text-slate-500 flex-shrink-0 flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-amber-500" /> 추천:
        </span>
        {quickQuestions.map((q, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(q)}
            disabled={loading}
            className="flex-shrink-0 px-2.5 py-1 rounded-full bg-slate-100 hover:bg-blue-50 hover:text-busan-blue hover:border-blue-200 border border-slate-200 text-[11px] text-slate-600 transition-colors disabled:opacity-50"
          >
            {q}
          </button>
        ))}
      </div>

      {/* 5. 메시지 입력창 */}
      <div className="p-3 bg-white border-t border-slate-200">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              selectedStation
                ? `[${selectedStation.siteName}]에 관해 질문하세요...`
                : "부산 날씨나 관측소에 대해 질문하세요..."
            }
            disabled={loading}
            className="flex-1 px-4 py-2.5 rounded-2xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-busan-blue text-xs sm:text-sm bg-slate-50/50 disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="p-2.5 rounded-2xl bg-busan-blue text-white disabled:opacity-40 hover:bg-busan-dark transition-all flex items-center justify-center active:scale-95 shadow-md"
            title="전송"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
