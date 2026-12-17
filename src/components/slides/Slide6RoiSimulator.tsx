import { useEffect, useMemo, useState } from 'react';
import {
  PhoneOff,
  Clock,
  Wallet,
  HeartHandshake,
  RotateCcw,
  Link2,
  SlidersHorizontal,
} from 'lucide-react';
import {
  ROI_SIMULATOR_DEFAULTS,
  preTestSessions,
  type ExperimentSessionRecord,
} from '../../data/analysisData';
import {
  LIVE_UPDATE_EVENT,
  loadLiveExperimentSessions,
} from '../../utils/experimentStorage';
import { useCountUp } from '../../hooks/useCountUp';

function round1(v: number): number {
  return Math.round(v * 10) / 10;
}

export function Slide6RoiSimulator() {
  const [liveSessions, setLiveSessions] = useState<ExperimentSessionRecord[]>(
    () => loadLiveExperimentSessions()
  );

  const [annualInflow, setAnnualInflow] = useState<number>(
    ROI_SIMULATOR_DEFAULTS.annualInflowDefault
  );
  const [inquiryRatePct, setInquiryRatePct] = useState<number>(
    ROI_SIMULATOR_DEFAULTS.inquiryRateDefaultPct
  );
  const [costPerCallWon, setCostPerCallWon] = useState<number>(
    ROI_SIMULATOR_DEFAULTS.costPerCallDefaultWon
  );

  useEffect(() => {
    const sync = () => setLiveSessions(loadLiveExperimentSessions());
    window.addEventListener(LIVE_UPDATE_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(LIVE_UPDATE_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  // Slide 5(Tab 3) 실측 데이터 연동: 판별 오류 해소율(10%->0% = 100%) + 만족도 향상률 기반 단순 문의 방어율
  const empiricalDeflection = useMemo(() => {
    const sessions = [...preTestSessions, ...liveSessions];
    const n = sessions.length || 1;
    const errA = (sessions.filter((s) => !s.aCorrect).length / n) * 100;
    const errB = (sessions.filter((s) => !s.bCorrect).length / n) * 100;
    const errorReductionPct =
      errA > 0
        ? Math.max(0, Math.min(100, round1(((errA - errB) / errA) * 100)))
        : 100;

    const avgRatingA = sessions.reduce((a, s) => a + s.aRating, 0) / n;
    const avgRatingB = sessions.reduce((a, s) => a + s.bRating, 0) / n;
    const ratingGainPct =
      avgRatingA > 0
        ? Math.max(
            0,
            Math.min(100, round1(((avgRatingB - avgRatingA) / avgRatingA) * 100))
          )
        : 0;

    const deflectionRatePct = round1(
      errorReductionPct * 0.5 + ratingGainPct * 0.5
    );

    return {
      n,
      errA: round1(errA),
      errB: round1(errB),
      avgRatingA: avgRatingA.toFixed(2),
      avgRatingB: avgRatingB.toFixed(2),
      deflectionRatePct,
    };
  }, [liveSessions]);

  const roi = useMemo(() => {
    const baselineCalls = Math.round(annualInflow * (inquiryRatePct / 100));
    const reducedCalls = Math.round(
      baselineCalls * (empiricalDeflection.deflectionRatePct / 100)
    );
    const savedHours =
      (reducedCalls * ROI_SIMULATOR_DEFAULTS.callMinutesDefault) / 60;
    const fteCount = savedHours / ROI_SIMULATOR_DEFAULTS.fteAnnualHours;
    const savedBudgetWon = reducedCalls * costPerCallWon;
    const households = Math.round(
      savedBudgetWon / ROI_SIMULATOR_DEFAULTS.reallocationCostPerHouseholdWon
    );

    return {
      baselineCalls,
      reducedCalls,
      savedHours,
      fteCount,
      savedBudgetWon,
      households,
    };
  }, [
    annualInflow,
    inquiryRatePct,
    costPerCallWon,
    empiricalDeflection.deflectionRatePct,
  ]);

  const animCalls = useCountUp(roi.reducedCalls);
  const animHours = useCountUp(roi.savedHours);
  const animFte = useCountUp(roi.fteCount);
  const animBudget = useCountUp(roi.savedBudgetWon);
  const animHouseholds = useCountUp(roi.households);

  const handleReset = () => {
    setAnnualInflow(ROI_SIMULATOR_DEFAULTS.annualInflowDefault);
    setInquiryRatePct(ROI_SIMULATOR_DEFAULTS.inquiryRateDefaultPct);
    setCostPerCallWon(ROI_SIMULATOR_DEFAULTS.costPerCallDefaultWon);
  };

  return (
    <div className="flex h-full min-h-0 flex-col gap-4">
      {/* 상단 헤드라인 + 실측 연동 배지 */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center rounded-md bg-[#0052A4]/10 px-2.5 py-0.5 text-xs font-extrabold text-[#0052A4]">
            SLIDE 6 · 한전 행정 자원 ROI 시뮬레이터
          </span>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-[#0F172A] lg:text-3xl">
            단순 민원 방어가 만드는 행정 예산 절감 및 에너지 복지 재배치
          </h2>
        </div>

        <div className="inline-flex items-center gap-2 rounded-xl border border-[#10B981]/30 bg-white px-3.5 py-2 text-xs font-bold text-[#047857] shadow-xs">
          <Link2 className="h-4 w-4" />
          <span className="tabular-nums">
            Slide 5 연동(N={empiricalDeflection.n}): 오답률{' '}
            {empiricalDeflection.errA}%→{empiricalDeflection.errB}% · 별점{' '}
            {empiricalDeflection.avgRatingA}→{empiricalDeflection.avgRatingB} ⇒
            방어율 {empiricalDeflection.deflectionRatePct}%
          </span>
        </div>
      </div>

      {/* 본문 2열 */}
      <div className="grid min-h-0 flex-1 grid-cols-12 gap-5">
        {/* 좌측: 대형 슬라이더 3개 */}
        <div className="col-span-5 flex min-h-0 flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-[#0052A4]" />
              <h3 className="text-base font-extrabold text-[#0F172A]">
                시뮬레이션 변수 조절
              </h3>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              기본값
            </button>
          </div>

          <div className="space-y-4">
            {/* 슬라이더 1 */}
            <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4">
              <div className="flex items-baseline justify-between">
                <label
                  htmlFor="s6-inflow"
                  className="text-sm font-bold text-[#0F172A]"
                >
                  1. 연간 청년·1인 가구 유입 규모
                </label>
                <span className="tabular-nums text-xl font-extrabold text-[#0052A4]">
                  {(annualInflow / 10000).toLocaleString()}만 명
                </span>
              </div>
              <input
                id="s6-inflow"
                type="range"
                min={ROI_SIMULATOR_DEFAULTS.annualInflowMin}
                max={ROI_SIMULATOR_DEFAULTS.annualInflowMax}
                step={ROI_SIMULATOR_DEFAULTS.annualInflowStep}
                value={annualInflow}
                onChange={(e) => setAnnualInflow(Number(e.target.value))}
                className="mt-3 h-2.5 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-[#0052A4]"
              />
              <div className="mt-1 flex justify-between text-[11px] font-semibold text-slate-400 tabular-nums">
                <span>5만 명</span>
                <span>기본 30만 명</span>
                <span>100만 명</span>
              </div>
            </div>

            {/* 슬라이더 2 */}
            <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4">
              <div className="flex items-baseline justify-between">
                <label
                  htmlFor="s6-rate"
                  className="text-sm font-bold text-[#0F172A]"
                >
                  2. 이해 실패 시 123·지사 문의 전환율
                </label>
                <span className="tabular-nums text-xl font-extrabold text-[#0052A4]">
                  {inquiryRatePct}%
                </span>
              </div>
              <input
                id="s6-rate"
                type="range"
                min={ROI_SIMULATOR_DEFAULTS.inquiryRateMinPct}
                max={ROI_SIMULATOR_DEFAULTS.inquiryRateMaxPct}
                step={ROI_SIMULATOR_DEFAULTS.inquiryRateStepPct}
                value={inquiryRatePct}
                onChange={(e) => setInquiryRatePct(Number(e.target.value))}
                className="mt-3 h-2.5 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-[#0052A4]"
              />
              <div className="mt-1 flex justify-between text-[11px] font-semibold text-slate-400 tabular-nums">
                <span>5%</span>
                <span>기본 15% ({roi.baselineCalls.toLocaleString()}콜)</span>
                <span>30%</span>
              </div>
            </div>

            {/* 슬라이더 3 */}
            <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4">
              <div className="flex items-baseline justify-between">
                <label
                  htmlFor="s6-cost"
                  className="text-sm font-bold text-[#0F172A]"
                >
                  3. 콜당 행정 처리 단가 (평균 {ROI_SIMULATOR_DEFAULTS.callMinutesDefault}분)
                </label>
                <span className="tabular-nums text-xl font-extrabold text-[#0052A4]">
                  {costPerCallWon.toLocaleString()}원
                </span>
              </div>
              <input
                id="s6-cost"
                type="range"
                min={ROI_SIMULATOR_DEFAULTS.costPerCallMinWon}
                max={ROI_SIMULATOR_DEFAULTS.costPerCallMaxWon}
                step={ROI_SIMULATOR_DEFAULTS.costPerCallStepWon}
                value={costPerCallWon}
                onChange={(e) => setCostPerCallWon(Number(e.target.value))}
                className="mt-3 h-2.5 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-[#0EA5E9]"
              />
              <div className="mt-1 flex justify-between text-[11px] font-semibold text-slate-400 tabular-nums">
                <span>2,000원</span>
                <span>기본 3,800원/콜</span>
                <span>6,000원</span>
              </div>
            </div>
          </div>

          <div className="text-[11px] text-slate-500">
            * 전담 상담사 연간 1,920시간 · 취약가구 안전점검 재배치 단가 4.5만
            원/가구 기준
          </div>
        </div>

        {/* 우측: 초대형 카운터 4개 + 재배치 임팩트 */}
        <div className="col-span-7 flex min-h-0 flex-col justify-between gap-4">
          <div className="grid flex-1 grid-cols-2 gap-4">
            <div className="flex flex-col justify-center rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex items-center gap-2 text-sm font-bold text-[#0052A4]">
                <PhoneOff className="h-5 w-5" />
                <span>감축 민원 콜 수</span>
              </div>
              <div className="mt-2 tabular-nums text-4xl font-extrabold tracking-tight text-[#0F172A] lg:text-5xl">
                {Math.round(animCalls).toLocaleString()}
                <span className="ml-1.5 text-lg font-bold text-slate-500">
                  건/년
                </span>
              </div>
              <p className="mt-1.5 text-xs text-slate-500">
                기존 예상 문의 {roi.baselineCalls.toLocaleString()}건 중{' '}
                <strong className="text-[#047857]">
                  {empiricalDeflection.deflectionRatePct}%
                </strong>{' '}
                사전 방어
              </p>
            </div>

            <div className="flex flex-col justify-center rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex items-center gap-2 text-sm font-bold text-[#0284C7]">
                <Clock className="h-5 w-5" />
                <span>확보 상담 인력 시간</span>
              </div>
              <div className="mt-2 tabular-nums text-4xl font-extrabold tracking-tight text-[#0F172A] lg:text-5xl">
                {Math.round(animHours).toLocaleString()}
                <span className="ml-1.5 text-lg font-bold text-slate-500">
                  시간
                </span>
              </div>
              <p className="mt-1.5 tabular-nums text-xs font-bold text-[#0052A4]">
                전담 상담사 약 {animFte.toFixed(1)}명분 연간 근로시간 환산
              </p>
            </div>

            <div className="flex flex-col justify-center rounded-2xl border-2 border-[#0052A4]/30 bg-[#0052A4]/[0.04] p-5 shadow-xs">
              <div className="flex items-center gap-2 text-sm font-bold text-[#0052A4]">
                <Wallet className="h-5 w-5" />
                <span>연간 절감 행정 예산</span>
              </div>
              <div className="mt-2 tabular-nums text-4xl font-extrabold tracking-tight text-[#0052A4] lg:text-5xl">
                {Math.round(animBudget / 10000).toLocaleString()}
                <span className="ml-1.5 text-lg font-bold text-[#0052A4]">
                  만 원
                </span>
              </div>
              <p className="mt-1.5 tabular-nums text-xs font-extrabold text-[#0F172A]">
                약 {(animBudget / 100000000).toFixed(2)}억 원 행정 비용 절감
              </p>
            </div>

            <div className="flex flex-col justify-center rounded-2xl border-2 border-[#10B981] bg-[#0F172A] p-5 text-white shadow-md">
              <div className="flex items-center gap-2 text-sm font-bold text-[#34D399]">
                <HeartHandshake className="h-5 w-5" />
                <span>동절기 단전·전기안전 추가 점검</span>
              </div>
              <div className="mt-2 tabular-nums text-4xl font-extrabold tracking-tight text-[#34D399] lg:text-5xl">
                {Math.round(animHouseholds).toLocaleString()}
                <span className="ml-1.5 text-lg font-bold text-emerald-200">
                  가구
                </span>
              </div>
              <p className="mt-1.5 text-xs text-slate-300">
                절감 예산·인력 재배치 시 노후 다세대 집중 관리 가능 규모
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
