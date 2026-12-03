import { useEffect, useRef, useState } from 'react';
import {
  FileText,
  AlertCircle,
  MousePointerClick,
  ArrowDownUp,
  RotateCcw,
} from 'lucide-react';
import {
  AB_MISSION_SCENARIO,
  PLAN_A_POLICY_DATA,
} from '../../data/analysisData';
import type { JudgmentChoice, VariantCompletionPayload } from './types';

interface Tab2ControlPlanAProps {
  mode: 'experiment' | 'compare';
  onComplete?: (payload: VariantCompletionPayload) => void;
}

export function Tab2ControlPlanA({ mode, onComplete }: Tab2ControlPlanAProps) {
  const startTimeRef = useRef<number>(performance.now());
  const lastScrollMarkRef = useRef<number>(0);

  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [clickCount, setClickCount] = useState<number>(0);
  const [scrollCount, setScrollCount] = useState<number>(0);
  const [compareOutcome, setCompareOutcome] =
    useState<VariantCompletionPayload | null>(null);

  useEffect(() => {
    startTimeRef.current = performance.now();
    setElapsedSec(0);
    setClickCount(0);
    setScrollCount(0);
    setCompareOutcome(null);

    const intervalId = window.setInterval(() => {
      const diffSec = (performance.now() - startTimeRef.current) / 1000;
      setElapsedSec(Math.round(diffSec * 10) / 10);
    }, 100);

    return () => window.clearInterval(intervalId);
  }, [mode]);

  const handleContainerClick = () => {
    setClickCount((prev) => prev + 1);
  };

  const handlePolicyScroll = () => {
    const now = performance.now();
    // 350ms 단위로 스크롤 탐색 횟수 집계
    if (now - lastScrollMarkRef.current > 350) {
      lastScrollMarkRef.current = now;
      setScrollCount((prev) => prev + 1);
    }
  };

  const handleDecision = (judgment: JudgmentChoice) => {
    const finalClicks = clickCount + 1;
    const durationSec = Math.max(
      0.1,
      Math.round(((performance.now() - startTimeRef.current) / 1000) * 10) / 10
    );

    const payload: VariantCompletionPayload = {
      variant: 'A',
      judgment,
      isCorrect: judgment === AB_MISSION_SCENARIO.correctJudgment,
      durationSec,
      clickCount: finalClicks,
      scrollCount,
    };

    if (mode === 'compare') {
      setCompareOutcome(payload);
      return;
    }

    onComplete?.(payload);
  };

  const handleResetCompare = () => {
    startTimeRef.current = performance.now();
    setElapsedSec(0);
    setClickCount(0);
    setScrollCount(0);
    setCompareOutcome(null);
  };

  return (
    <div
      onClick={handleContainerClick}
      className="flex flex-col overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-xs"
    >
      {/* 상단 Control 배지 + 백그라운드 측정 상태바 */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-100 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="rounded-md bg-[#0F172A] px-2 py-0.5 text-[11px] font-bold text-white">
            A안 (Control)
          </span>
          <span className="text-xs font-semibold text-slate-700">
            현행 공공기관 약관·표 안내문 방식
          </span>
        </div>

        <div className="flex items-center gap-3 text-[11px] font-medium text-slate-500">
          <span className="inline-flex items-center gap-1 tabular-nums">
            <ArrowDownUp className="h-3.5 w-3.5" />
            스크롤 {scrollCount}회
          </span>
          <span className="inline-flex items-center gap-1 tabular-nums">
            <MousePointerClick className="h-3.5 w-3.5" />
            클릭 {clickCount}회
          </span>
          <span className="rounded bg-white px-2 py-0.5 tabular-nums font-bold text-[#0F172A] ring-1 ring-slate-200">
            {mode === 'compare'
              ? `${elapsedSec.toFixed(1)}s`
              : '과업 측정 중'}
          </span>
        </div>
      </div>

      {/* 공공기관 포털 헤더 모사 */}
      <div className="border-b border-slate-200 bg-[#F8FAFC] px-4 py-3 sm:px-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-slate-600" />
            <h3 className="text-sm font-bold text-[#0F172A]">
              {PLAN_A_POLICY_DATA.portalHeader}
            </h3>
          </div>
          <span className="rounded border border-slate-300 bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-600">
            {PLAN_A_POLICY_DATA.noticeTag}
          </span>
        </div>
      </div>

      {/* 빽빽한 줄글 + 예외 조항 표 스크롤 영역 */}
      <div
        onScroll={handlePolicyScroll}
        className="max-h-[430px] space-y-4 overflow-y-auto px-4 py-4 text-xs leading-relaxed text-slate-700 sm:px-5"
      >
        {/* 섹션 1: 참여 대상 줄글 */}
        <div className="space-y-2 rounded-lg border border-slate-200 bg-white p-3.5">
          <div className="text-xs font-bold text-[#0F172A]">
            [제1조] 참여 자격 및 적용 범위
          </div>
          {PLAN_A_POLICY_DATA.eligibilityParagraphs.map((para, idx) => (
            <p key={idx} className="text-[12px] leading-[1.65] text-slate-700">
              {para}
            </p>
          ))}
        </div>

        {/* 섹션 2: 복잡한 예외 조항 표 */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#0F172A]">
            <AlertCircle className="h-3.5 w-3.5 text-[#F43F5E]" />
            <span>[제2조] 참여 제외 대상 및 예외 유의사항</span>
          </div>
          <div className="overflow-x-auto rounded-lg border border-slate-300">
            <table className="w-full border-collapse text-left text-[11px]">
              <thead>
                <tr className="border-b border-slate-300 bg-slate-100 text-[#0F172A]">
                  <th className="w-1/3 border-r border-slate-200 px-3 py-2 font-bold">
                    제외 구분
                  </th>
                  <th className="px-3 py-2 font-bold">
                    세부 판단 기준 및 예외 단서
                  </th>
                </tr>
              </thead>
              <tbody>
                {PLAN_A_POLICY_DATA.exclusionTable.map((row) => (
                  <tr
                    key={row.category}
                    className="border-b border-slate-200 last:border-b-0"
                  >
                    <td className="border-r border-slate-200 bg-slate-50/70 px-3 py-2.5 align-top font-semibold text-[#0F172A]">
                      {row.category}
                    </td>
                    <td className="px-3 py-2.5 align-top leading-relaxed text-slate-600">
                      {row.criteria}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* 섹션 3: 고객번호 확인 및 산정 기준 안내 */}
        <div className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3.5">
          <div className="text-xs font-bold text-[#0F172A]">
            [제3조] 한전 10자리 고객번호 확인 및 절감량 산정 기준
          </div>
          <ul className="space-y-1.5 text-[11.5px] leading-relaxed text-slate-700">
            {PLAN_A_POLICY_DATA.customerNumberGuide.map((line, i) => (
              <li key={i}>{line}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* 비교 시연 모드 결과 배너 */}
      {mode === 'compare' && compareOutcome && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-[#0F172A] px-4 py-2.5 text-xs text-white">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded px-1.5 py-0.5 text-[11px] font-bold ${
                compareOutcome.isCorrect
                  ? 'bg-[#10B981] text-white'
                  : 'bg-[#F43F5E] text-white'
              }`}
            >
              {compareOutcome.isCorrect ? '정답 (신청 가능)' : '오답 판단'}
            </span>
            <span className="tabular-nums font-semibold">
              소요 {compareOutcome.durationSec.toFixed(1)}초 · 클릭{' '}
              {compareOutcome.clickCount}회 · 스크롤{' '}
              {compareOutcome.scrollCount}회
            </span>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleResetCompare();
            }}
            className="inline-flex items-center gap-1 rounded bg-white/15 px-2 py-1 text-[11px] font-semibold hover:bg-white/25 cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" />
            초기화
          </button>
        </div>
      )}

      {/* 하단 최종 판단 버튼 */}
      <div className="border-t border-slate-200 bg-white p-4">
        <div className="mb-2 text-center text-[11px] font-semibold text-slate-500">
          위 약관 안내를 바탕으로 최종 신청 가능 여부를 선택하세요
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => handleDecision('eligible')}
            className="rounded-xl border border-[#0052A4] bg-[#0052A4] px-4 py-3 text-xs font-bold text-white transition-colors hover:bg-[#004182] cursor-pointer sm:text-sm"
          >
            신청 가능 대상입니다 (신청 이동)
          </button>
          <button
            type="button"
            onClick={() => handleDecision('ineligible')}
            className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-100 cursor-pointer sm:text-sm"
          >
            신청 불가 제외 대상입니다
          </button>
        </div>
      </div>
    </div>
  );
}
