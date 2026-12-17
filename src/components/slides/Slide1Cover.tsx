import {
  Zap,
  MessageSquareWarning,
  BarChart3,
  Calculator,
  User,
} from 'lucide-react';
import { PRESENTATION_CONFIG } from '../../data/analysisData';

interface Slide1CoverProps {
  onJumpToSlide: (idx: number) => void;
}

export function Slide1Cover({ onJumpToSlide }: Slide1CoverProps) {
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

      {/* 중앙 메인 타이틀 (가운데 정렬) */}
      <div className="mx-auto my-auto flex max-w-5xl flex-col items-center text-center">
        <div className="text-sm font-bold tracking-wider text-[#38BDF8] uppercase">
          Korea Electric Power Corporation · Customer Service Innovation
        </div>
        <h1 className="mt-4 text-4xl leading-tight font-extrabold tracking-tight text-white lg:text-6xl">
          {PRESENTATION_CONFIG.projectTitle}
        </h1>
        <p className="mt-5 text-xl font-semibold text-slate-300 lg:text-2xl">
          {PRESENTATION_CONFIG.projectSubtitle}
        </p>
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
