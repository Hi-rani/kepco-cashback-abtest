import { useEffect, useRef, useState } from 'react';
import {
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Smartphone,
  Zap,
  ChevronLeft,
  RotateCcw,
  Home,
  Receipt,
  Coins,
  MousePointerClick,
} from 'lucide-react';
import {
  AB_MISSION_SCENARIO,
  PLAN_B_QUESTIONS,
  PLAN_B_USAGE_SIMULATIONS,
} from '../../data/analysisData';
import type { JudgmentChoice, VariantCompletionPayload } from './types';

interface Tab2TreatmentPlanBProps {
  mode: 'experiment' | 'compare';
  onComplete?: (payload: VariantCompletionPayload) => void;
}

type AnswerMap = Partial<Record<'housing' | 'billing' | 'usage', string>>;

const QUESTION_ICONS = {
  housing: Home,
  billing: Receipt,
  usage: Coins,
} as const;

export function Tab2TreatmentPlanB({
  mode,
  onComplete,
}: Tab2TreatmentPlanBProps) {
  const startTimeRef = useRef<number>(performance.now());
  const touchStartXRef = useRef<number | null>(null);

  const [stepIndex, setStepIndex] = useState<number>(0); // 0, 1, 2 = Q1~Q3, 3 = AI 진단 결과
  const [answers, setAnswers] = useState<AnswerMap>({});
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [clickCount, setClickCount] = useState<number>(0);
  const [compareOutcome, setCompareOutcome] =
    useState<VariantCompletionPayload | null>(null);

  useEffect(() => {
    startTimeRef.current = performance.now();
    setStepIndex(0);
    setAnswers({});
    setElapsedSec(0);
    setClickCount(0);
    setCompareOutcome(null);

    const intervalId = window.setInterval(() => {
      const diffSec = (performance.now() - startTimeRef.current) / 1000;
      setElapsedSec(Math.round(diffSec * 10) / 10);
    }, 100);

    return () => window.clearInterval(intervalId);
  }, [mode]);

  const handleSelectOption = (
    questionId: 'housing' | 'billing' | 'usage',
    optionId: string
  ) => {
    setClickCount((prev) => prev + 1);
    setAnswers((prev) => ({ ...prev, [questionId]: optionId }));
    setStepIndex((prev) => Math.min(3, prev + 1));
  };

  const handlePrevStep = () => {
    setClickCount((prev) => prev + 1);
    setStepIndex((prev) => Math.max(0, prev - 1));
  };

  const handleRestartWizard = () => {
    setClickCount((prev) => prev + 1);
    setStepIndex(0);
    setAnswers({});
    setCompareOutcome(null);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartXRef.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
    const deltaX = endX - touchStartXRef.current;
    touchStartXRef.current = null;

    // 오른쪽 스와이프(이전 질문), 왼쪽 스와이프(이미 답한 다음 단계)
    if (deltaX > 55 && stepIndex > 0) {
      handlePrevStep();
    } else if (deltaX < -55 && stepIndex < 3) {
      const currentQ = PLAN_B_QUESTIONS[stepIndex];
      if (currentQ && answers[currentQ.id]) {
        setStepIndex((prev) => Math.min(3, prev + 1));
      }
    }
  };

  const handleFinalDecision = (judgment: JudgmentChoice) => {
    const finalClicks = clickCount + 1;
    const durationSec = Math.max(
      0.1,
      Math.round(((performance.now() - startTimeRef.current) / 1000) * 10) / 10
    );

    const payload: VariantCompletionPayload = {
      variant: 'B',
      judgment,
      isCorrect: judgment === AB_MISSION_SCENARIO.correctJudgment,
      durationSec,
      clickCount: finalClicks,
      scrollCount: 0,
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
    setStepIndex(0);
    setAnswers({});
    setCompareOutcome(null);
  };

  const isDiagnosisReady = stepIndex === 3;
  const currentQuestion = PLAN_B_QUESTIONS[Math.min(stepIndex, 2)];
  const CurrentIcon = QUESTION_ICONS[currentQuestion.id];

  const isFlatIncluded = answers.billing === 'flat_included';
  const billingDiagnosisBadge =
    answers.billing === 'individual'
      ? '신청 가능! (한전 직접 계약 개별 고지 대상)'
      : isFlatIncluded
        ? '신청 제외 가능성 높음 (정액 관리비 일괄 포함)'
        : '신청 가능! (관리비 내 세대별 실사용량 부과 대상)';

  const usageSpec =
    PLAN_B_USAGE_SIMULATIONS[answers.usage ?? 'tier_20_30k'] ??
    PLAN_B_USAGE_SIMULATIONS.tier_20_30k;

  const progressPercent = isDiagnosisReady
    ? 100
    : Math.round(((stepIndex + 1) / 3) * 75);

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="flex flex-col overflow-hidden rounded-2xl border-2 border-[#0052A4]/30 bg-white shadow-sm"
    >
      {/* 상단 Treatment 배지 + 0.1초 측정 상태바 */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#0052A4]/15 bg-[#0052A4]/[0.05] px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-md bg-[#0052A4] px-2 py-0.5 text-[11px] font-bold text-white">
            <Sparkles className="h-3 w-3" />
            B안 (Treatment)
          </span>
          <span className="text-xs font-semibold text-[#0F172A]">
            AI 에이전트 3단계 스와이프 자가진단
          </span>
        </div>

        <div className="flex items-center gap-2.5 text-[11px] font-medium text-slate-500">
          <span className="inline-flex items-center gap-1 tabular-nums">
            <MousePointerClick className="h-3.5 w-3.5 text-[#0052A4]" />
            클릭 {clickCount}회
          </span>
          <span className="rounded bg-white px-2 py-0.5 tabular-nums font-bold text-[#0052A4] ring-1 ring-[#0052A4]/20">
            {mode === 'compare'
              ? `${elapsedSec.toFixed(1)}s`
              : '과업 측정 중'}
          </span>
        </div>
      </div>

      {/* 상단 진행 바 */}
      <div className="border-b border-slate-100 bg-white px-4 pt-3 pb-2.5 sm:px-5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-[#0052A4]">
            {isDiagnosisReady
              ? 'AI 맞춤형 자가진단 완료'
              : `STEP ${stepIndex + 1} / 3 · 질문 선택`}
          </span>
          <span className="text-[11px] text-slate-400">
            스와이프 또는 탭 한 번으로 이동
          </span>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-[#0052A4] transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* 본문: 3단계 카드 질문 OR AI 진단 요약 카드 */}
      {!isDiagnosisReady ? (
        <div className="flex flex-1 flex-col justify-between p-4 sm:p-6">
          <div>
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-2 rounded-xl bg-[#0EA5E9]/10 px-3 py-1.5 text-xs font-bold text-[#0284C7]">
                <CurrentIcon className="h-4 w-4" />
                <span>질문 {currentQuestion.stepNumber}</span>
              </div>
              {stepIndex > 0 && (
                <button
                  type="button"
                  onClick={handlePrevStep}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-slate-500 transition-colors hover:bg-slate-100 hover:text-[#0F172A] cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                  이전 질문
                </button>
              )}
            </div>

            <h3 className="mt-4 text-lg font-extrabold tracking-tight text-[#0F172A] sm:text-xl">
              {currentQuestion.question}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-500 sm:text-sm">
              {currentQuestion.helperText}
            </p>

            {/* 큰 카드 선택 버튼들 */}
            <div className="mt-5 space-y-3">
              {currentQuestion.options.map((opt) => {
                const isSelected = answers[currentQuestion.id] === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      handleSelectOption(currentQuestion.id, opt.id)
                    }
                    className={`group flex w-full items-center justify-between gap-3 rounded-2xl border-2 p-4 text-left transition-all cursor-pointer active:scale-[0.99] ${
                      isSelected
                        ? 'border-[#0052A4] bg-[#0052A4]/[0.05] shadow-xs'
                        : 'border-slate-200 bg-[#F8FAFC] hover:border-[#0EA5E9] hover:bg-white'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-[#0F172A] sm:text-base">
                          {opt.label}
                        </span>
                        {opt.badge && (
                          <span className="rounded-md bg-[#0EA5E9]/15 px-2 py-0.5 text-[11px] font-bold text-[#0284C7]">
                            {opt.badge}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        {opt.sublabel}
                      </p>
                    </div>
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold transition-colors ${
                        isSelected
                          ? 'border-[#0052A4] bg-[#0052A4] text-white'
                          : 'border-slate-300 bg-white text-transparent group-hover:border-[#0EA5E9]'
                      }`}
                    >
                      ✓
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-3 text-[11px] text-slate-400">
            <span>약관 읽기 없이 3번의 터치만으로 자격 판별</span>
            <div className="flex items-center gap-1.5">
              {[0, 1, 2].map((idx) => (
                <span
                  key={idx}
                  className={`h-2 rounded-full transition-all ${
                    idx === stepIndex
                      ? 'w-5 bg-[#0052A4]'
                      : idx < stepIndex
                        ? 'w-2 bg-[#10B981]'
                        : 'w-2 bg-slate-200'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
          <div className="space-y-3.5">
            {/* AI 판정 배지 카드 */}
            <div
              className={`rounded-2xl border p-4 ${
                isFlatIncluded
                  ? 'border-[#F43F5E]/30 bg-[#F43F5E]/5'
                  : 'border-[#10B981]/35 bg-[#10B981]/10'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-extrabold ${
                    isFlatIncluded
                      ? 'bg-[#F43F5E] text-white'
                      : 'bg-[#10B981] text-white'
                  }`}
                >
                  {isFlatIncluded ? (
                    <AlertTriangle className="h-3.5 w-3.5" />
                  ) : (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  )}
                  AI 진단 결과
                </span>
                <button
                  type="button"
                  onClick={handleRestartWizard}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 hover:text-[#0F172A] cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                  답변 다시 고르기
                </button>
              </div>
              <div className="mt-2.5 text-base font-extrabold text-[#0F172A] sm:text-lg">
                {billingDiagnosisBadge}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                {isFlatIncluded
                  ? '사용량에 관계없이 정액 관리비로만 납부하는 구조는 세대별 검침 연동이 어려울 수 있습니다. 고지서에 세대 전기요금이 따로 표기된다면 2번 질문을 다시 확인해 주세요.'
                  : '고지서 명의가 관리사무소 또는 건물주여도, 관리비 내 세대별 실사용량 전기요금이 분리 부과된다면 에너지캐시백 신청이 가능합니다.'}
              </p>
            </div>

            {/* 오피스텔 자취생 전용 고객번호 10초 확인법 */}
            <div className="rounded-2xl border border-[#0EA5E9]/30 bg-[#F8FAFC] p-4">
              <div className="flex items-center gap-2 text-xs font-bold text-[#0052A4]">
                <Smartphone className="h-4 w-4" />
                <span>오피스텔 자취생 전용 · 고객번호 10초 확인법</span>
              </div>
              <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-700">
                <li>
                  <strong className="text-[#0F172A]">팁 1 (한전ON 앱):</strong>{' '}
                  관리사무소 전화 없이 앱 내{' '}
                  <span className="font-semibold text-[#0052A4]">
                    [고객번호 주소로 찾기]
                  </span>{' '}
                  → 도로명 주소·호수 입력으로 즉시 조회
                </li>
                <li>
                  <strong className="text-[#0F172A]">팁 2 (123 ARS):</strong>{' '}
                  한전 123 연결 후{' '}
                  <span className="font-semibold text-[#0052A4]">
                    1번(고객번호·요금 조회) → 주소 입력
                  </span>
                  으로 10초 확인 (단순 상담원 대기 불필요)
                </li>
              </ul>
            </div>

            {/* 동절기 예상 절감액 & 캐시백 환급 시뮬레이션 */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#0F172A]">
                  <Zap className="h-4 w-4 text-[#0EA5E9]" />
                  <span>동절기 10% 절감 시 예상 혜택 시뮬레이션</span>
                </div>
                <span className="rounded bg-[#0EA5E9]/10 px-2 py-0.5 text-[10px] font-bold text-[#0284C7]">
                  {usageSpec.kwhBandLabel}
                </span>
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2">
                <div className="rounded-xl bg-[#F8FAFC] p-2.5 text-center">
                  <div className="text-[11px] text-slate-500">예상 절감량</div>
                  <div className="mt-0.5 tabular-nums text-sm font-extrabold text-[#0F172A]">
                    -{usageSpec.savedKwh} kWh
                  </div>
                </div>
                <div className="rounded-xl bg-[#F8FAFC] p-2.5 text-center">
                  <div className="text-[11px] text-slate-500">캐시백 환급</div>
                  <div className="mt-0.5 tabular-nums text-sm font-extrabold text-[#0052A4]">
                    {usageSpec.cashbackWon.toLocaleString()}원
                  </div>
                </div>
                <div className="rounded-xl bg-[#10B981]/10 p-2.5 text-center">
                  <div className="text-[11px] font-semibold text-[#047857]">
                    월 총 체감 혜택
                  </div>
                  <div className="mt-0.5 tabular-nums text-sm font-extrabold text-[#047857]">
                    {usageSpec.totalMonthlyBenefitWon.toLocaleString()}원
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 비교 시연 모드 결과 배너 */}
          {mode === 'compare' && compareOutcome && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#0F172A] px-3.5 py-2.5 text-xs text-white">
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
                  {compareOutcome.clickCount}회
                </span>
              </div>
              <button
                type="button"
                onClick={handleResetCompare}
                className="inline-flex items-center gap-1 rounded bg-white/15 px-2 py-1 text-[11px] font-semibold hover:bg-white/25 cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                초기화
              </button>
            </div>
          )}

          {/* 하단 최종 확인 버튼 */}
          <div className="mt-4 grid grid-cols-1 gap-2 border-t border-slate-100 pt-3.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => handleFinalDecision('eligible')}
              className="rounded-xl bg-[#0052A4] px-4 py-3 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#004182] cursor-pointer sm:text-sm"
            >
              신청 가능 확인 완료 (원클릭 신청 이동)
            </button>
            <button
              type="button"
              onClick={() => handleFinalDecision('ineligible')}
              className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-50 cursor-pointer sm:text-sm"
            >
              신청 불가 대상
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
