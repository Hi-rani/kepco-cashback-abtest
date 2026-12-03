import { useState } from 'react';
import {
  Star,
  CheckCircle2,
  XCircle,
  Clock,
  MousePointerClick,
  ArrowRight,
} from 'lucide-react';
import type { VariantCompletionPayload } from './types';

interface Tab2EvalModalProps {
  payload: VariantCompletionPayload | null;
  isSecondTask: boolean;
  onSubmitRating: (rating: number) => void;
}

const RATING_LABELS: Record<number, string> = {
  1: '1점 · 매우 복잡하고 어려웠어요',
  2: '2점 · 다소 헷갈렸어요',
  3: '3점 · 보통이에요',
  4: '4점 · 꽤 편리했어요',
  5: '5점 · 매우 직관적이고 쉬웠어요',
};

export function Tab2EvalModal({
  payload,
  isSecondTask,
  onSubmitRating,
}: Tab2EvalModalProps) {
  const [rating, setRating] = useState<number>(0);

  if (!payload) return null;

  const isPlanA = payload.variant === 'A';

  const handleConfirm = () => {
    if (rating === 0) return;
    const chosen = rating;
    setRating(0);
    onSubmitRating(chosen);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/65 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="eval-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between gap-2">
          <span
            className={`rounded-lg px-2.5 py-1 text-xs font-bold text-white ${
              isPlanA ? 'bg-[#0F172A]' : 'bg-[#0052A4]'
            }`}
          >
            {isPlanA
              ? 'A안 (Control · 현행 안내문)'
              : 'B안 (Treatment · AI 자가진단)'}{' '}
            과업 완료
          </span>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${
              payload.isCorrect
                ? 'bg-[#10B981]/10 text-[#047857]'
                : 'bg-[#F43F5E]/10 text-[#E11D48]'
            }`}
          >
            {payload.isCorrect ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>정답 (신청 가능)</span>
              </>
            ) : (
              <>
                <XCircle className="h-3.5 w-3.5" />
                <span>오답 선택 (정답: 신청 가능)</span>
              </>
            )}
          </span>
        </div>

        <h3
          id="eval-modal-title"
          className="mt-4 text-lg font-extrabold text-[#0F172A]"
        >
          방금 이용하신 화면은 얼마나 편했나요?
        </h3>
        <p className="mt-1 text-xs text-slate-500">
          측정된 소요시간과 체감 편의성 점수가 실시간 실험 데이터로 집계됩니다.
        </p>

        {/* 측정 텔레메트리 요약 */}
        <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl border border-slate-200 bg-[#F8FAFC] p-3 text-center">
          <div>
            <div className="flex items-center justify-center gap-1 text-[11px] text-slate-500">
              <Clock className="h-3 w-3" />
              <span>소요 시간</span>
            </div>
            <div className="mt-0.5 tabular-nums text-base font-extrabold text-[#0F172A]">
              {payload.durationSec.toFixed(1)}초
            </div>
          </div>
          <div>
            <div className="flex items-center justify-center gap-1 text-[11px] text-slate-500">
              <MousePointerClick className="h-3 w-3" />
              <span>클릭 수</span>
            </div>
            <div className="mt-0.5 tabular-nums text-base font-extrabold text-[#0F172A]">
              {payload.clickCount}회
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-500">스크롤 탐색</div>
            <div className="mt-0.5 tabular-nums text-base font-extrabold text-[#0F172A]">
              {payload.scrollCount}회
            </div>
          </div>
        </div>

        {/* 체감 편의성 별점 (1~5점) */}
        <div className="mt-5">
          <div className="text-center text-xs font-bold text-[#0F172A]">
            체감 편의성 별점 (1~5점 선택)
          </div>
          <div className="mt-3 flex items-center justify-center gap-2">
            {[1, 2, 3, 4, 5].map((starVal) => {
              const active = starVal <= rating;
              return (
                <button
                  key={starVal}
                  type="button"
                  onClick={() => setRating(starVal)}
                  className={`flex h-12 w-12 items-center justify-center rounded-xl border transition-all cursor-pointer ${
                    active
                      ? 'border-[#0052A4] bg-[#0052A4]/10 text-[#0052A4] scale-105'
                      : 'border-slate-200 bg-white text-slate-300 hover:border-slate-300 hover:text-slate-400'
                  }`}
                  aria-label={`${starVal}점`}
                >
                  <Star
                    className="h-6 w-6"
                    fill={active ? '#0052A4' : 'none'}
                  />
                </button>
              );
            })}
          </div>
          <div className="mt-2 min-h-[18px] text-center text-xs font-semibold text-[#0052A4]">
            {rating > 0
              ? RATING_LABELS[rating]
              : '별점을 탭해 평가를 완료해 주세요'}
          </div>
        </div>

        <button
          type="button"
          disabled={rating === 0}
          onClick={handleConfirm}
          className={`mt-5 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition-colors ${
            rating === 0
              ? 'cursor-not-allowed bg-slate-200 text-slate-400'
              : 'cursor-pointer bg-[#0052A4] text-white hover:bg-[#004182]'
          }`}
        >
          <span>
            {isSecondTask
              ? '평가 저장 & A vs B 최종 결과 비교'
              : `평가 저장 & 다음 화면(${isPlanA ? 'B안' : 'A안'}) 진행`}
          </span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
