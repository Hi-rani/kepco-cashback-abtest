import { ArrowRight, Zap, MessageSquareWarning, BarChart3, Calculator, User } from 'lucide-react';
import { PRESENTATION_CONFIG } from '../../data/analysisData';

interface Slide1CoverProps {
  onNextSlide: () => void;
  onJumpToSlide: (idx: number) => void;
}

export function Slide1Cover({ onNextSlide, onJumpToSlide }: Slide1CoverProps) {
  return (
    <div className="flex h-full flex-col justify-between overflow-hidden rounded-3xl bg-[#0F172A] p-8 text-white shadow-xl lg:p-12">
      {/* 상단 배지 & 발표자 */}
      <div className="flex items-center justify-between gap-4">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#0EA5E9]/30 bg-[#0052A4]/30 px-4 py-1.5 text-xs font-bold text-[#38BDF8]">
          <Zap className="h-4 w-4" />
          <span>{PRESENTATION_CONFIG.projectBadge}</span>
        </div>

        <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-sm font-bold text-white">
          <User className="h-4 w-4 text-[#38BDF8]" />
          <span>발표자: {PRESENTATION_CONFIG.presenterName}</span>
        </div>
      </div>

      {/* 중앙 메인 타이틀 */}
      <div className="my-auto max-w-5xl">
        <div className="text-sm font-bold tracking-wider text-[#38BDF8] uppercase">
          Korea Electric Power Corporation · AI Customer Service Innovation
        </div>
        <h1 className="mt-3 text-4xl leading-tight font-extrabold tracking-tight text-white lg:text-6xl">
          {PRESENTATION_CONFIG.projectTitle}
        </h1>
        <p className="mt-4 text-xl font-semibold text-slate-300 lg:text-2xl">
          {PRESENTATION_CONFIG.projectSubtitle}
        </p>

        <div className="mt-6 inline-flex items-center gap-3 rounded-2xl border border-[#0EA5E9]/25 bg-white/[0.06] px-5 py-3.5 text-base font-bold text-[#38BDF8]">
          <span>“자취방 관리비 속 숨은 환급금, 왜 20대는 신청 창에서 이탈할까?”</span>
        </div>

        <div className="mt-7 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={onNextSlide}
            className="inline-flex items-center gap-2.5 rounded-2xl bg-[#0052A4] px-6 py-3.5 text-base font-extrabold text-white shadow-lg transition-all hover:bg-[#0EA5E9] cursor-pointer"
          >
            <span>발표 시작하기</span>
            <ArrowRight className="h-5 w-5" />
          </button>
          <span className="text-xs font-medium text-slate-400">
            키보드 <kbd className="rounded border border-white/20 bg-white/10 px-1.5 py-0.5 font-mono text-white">→</kbd>{' '}
            <kbd className="rounded border border-white/20 bg-white/10 px-1.5 py-0.5 font-mono text-white">Space</kbd> 또는{' '}
            <kbd className="rounded border border-white/20 bg-white/10 px-1.5 py-0.5 font-mono text-white">1</kbd>–
            <kbd className="rounded border border-white/20 bg-white/10 px-1.5 py-0.5 font-mono text-white">7</kbd> 키로 전환
          </span>
        </div>
      </div>

      {/* 하단 3대 아젠다 요약 카드 */}
      <div className="grid grid-cols-3 gap-4 border-t border-white/10 pt-5">
        <button
          type="button"
          onClick={() => onJumpToSlide(1)}
          className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-3.5 text-left transition-colors hover:bg-white/10 cursor-pointer"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F43F5E]/20 text-[#FB7185]">
            <MessageSquareWarning className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs font-bold text-slate-400">PART 1 · Slide 2–3</div>
            <div className="text-sm font-extrabold text-white">VOC 병목 &amp; 2024 전력 패턴</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onJumpToSlide(3)}
          className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-3.5 text-left transition-colors hover:bg-white/10 cursor-pointer"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0EA5E9]/20 text-[#38BDF8]">
            <BarChart3 className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs font-bold text-slate-400">PART 2 · Slide 4–5</div>
            <div className="text-sm font-extrabold text-white">AI 3-Step 체험 &amp; N=10 실증</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onJumpToSlide(5)}
          className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-3.5 text-left transition-colors hover:bg-white/10 cursor-pointer"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#10B981]/20 text-[#34D399]">
            <Calculator className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs font-bold text-slate-400">PART 3 · Slide 6–7</div>
            <div className="text-sm font-extrabold text-white">행정 자원 ROI &amp; 확장 로드맵</div>
          </div>
        </button>
      </div>
    </div>
  );
}
