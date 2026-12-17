import { useEffect, useMemo, useState } from 'react';
import {
  Calculator,
  SlidersHorizontal,
  PhoneOff,
  Clock,
  Wallet,
  HeartHandshake,
  RotateCcw,
  Link2,
  ArrowRight,
  MessageCircle,
  ShieldAlert,
  Building2,
  CheckCircle2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
  LabelList,
} from 'recharts';
import {
  EXPANSION_ROADMAP_PHASES,
  ROI_SIMULATOR_DEFAULTS,
  preTestSessions,
  type ExperimentSessionRecord,
  type ExpansionPhaseItem,
} from '../data/analysisData';
import {
  LIVE_UPDATE_EVENT,
  loadLiveExperimentSessions,
} from '../utils/experimentStorage';
import { useCountUp } from '../hooks/useCountUp';

function round1(v: number): number {
  return Math.round(v * 10) / 10;
}

function formatManWon(won: number): string {
  return `${Math.round(won / 10000).toLocaleString()}만 원`;
}

function formatEokWon(won: number): string {
  return `약 ${(won / 100000000).toFixed(2)}억 원`;
}

const PHASE_STYLES: Record<
  ExpansionPhaseItem['tone'],
  {
    icon: typeof MessageCircle;
    borderTop: string;
    badgeBg: string;
    iconBg: string;
    pillBg: string;
  }
> = {
  blue: {
    icon: MessageCircle,
    borderTop: 'border-t-[#0052A4]',
    badgeBg: 'bg-[#0052A4] text-white',
    iconBg: 'bg-[#0052A4]/10 text-[#0052A4]',
    pillBg: 'bg-[#0052A4]/10 text-[#0052A4]',
  },
  cyan: {
    icon: ShieldAlert,
    borderTop: 'border-t-[#0EA5E9]',
    badgeBg: 'bg-[#0EA5E9] text-white',
    iconBg: 'bg-[#0EA5E9]/10 text-[#0284C7]',
    pillBg: 'bg-[#0EA5E9]/10 text-[#0284C7]',
  },
  emerald: {
    icon: Building2,
    borderTop: 'border-t-[#10B981]',
    badgeBg: 'bg-[#10B981] text-white',
    iconBg: 'bg-[#10B981]/10 text-[#047857]',
    pillBg: 'bg-[#10B981]/10 text-[#047857]',
  },
};

interface Tab4RoiSimulatorProps {
  presentationMode?: boolean;
}

export function Tab4RoiSimulator({
  presentationMode = false,
}: Tab4RoiSimulatorProps) {
  const [liveSessions, setLiveSessions] = useState<ExperimentSessionRecord[]>(
    () => loadLiveExperimentSessions()
  );
  const [includeLive, setIncludeLive] = useState<boolean>(true);

  // 슬라이더 상태 3종
  const [annualInflow, setAnnualInflow] = useState<number>(
    ROI_SIMULATOR_DEFAULTS.annualInflowDefault
  );
  const [inquiryRatePct, setInquiryRatePct] = useState<number>(
    ROI_SIMULATOR_DEFAULTS.inquiryRateDefaultPct
  );
  const [callMinutes, setCallMinutes] = useState<number>(
    ROI_SIMULATOR_DEFAULTS.callMinutesDefault
  );
  const [costPerCallWon, setCostPerCallWon] = useState<number>(
    ROI_SIMULATOR_DEFAULTS.costPerCallDefaultWon
  );

  useEffect(() => {
    const syncLive = () => {
      setLiveSessions(loadLiveExperimentSessions());
    };
    window.addEventListener(LIVE_UPDATE_EVENT, syncLive);
    window.addEventListener('storage', syncLive);
    return () => {
      window.removeEventListener(LIVE_UPDATE_EVENT, syncLive);
      window.removeEventListener('storage', syncLive);
    };
  }, []);

  // Tab 3 실측 데이터 기반 B안 도입 효과(판별 오류 감소율 + 중도 이탈/시간 단축률) 자동 계산
  const tab3LinkedMetrics = useMemo(() => {
    const sessions = includeLive
      ? [...preTestSessions, ...liveSessions]
      : preTestSessions;
    const n = sessions.length || 1;

    const avgA = sessions.reduce((acc, s) => acc + s.aDurationSec, 0) / n;
    const avgB = sessions.reduce((acc, s) => acc + s.bDurationSec, 0) / n;
    const timeReductionPct =
      avgA > 0 ? Math.max(0, round1(((avgA - avgB) / avgA) * 100)) : 0;

    const aErrorRate =
      (sessions.filter((s) => !s.aCorrect).length / n) * 100;
    const bErrorRate =
      (sessions.filter((s) => !s.bCorrect).length / n) * 100;
    const errorReductionPct =
      aErrorRate > 0
        ? Math.max(
            0,
            Math.min(100, round1(((aErrorRate - bErrorRate) / aErrorRate) * 100))
          )
        : bErrorRate === 0
          ? 100
          : 0;

    // 판별 오류 해소율(50%) + 과업 시간/이탈 피로 단축률(50%) 결합 방어율
    const compositeDeflectionPct = round1(
      errorReductionPct * 0.5 + timeReductionPct * 0.5
    );

    return {
      sampleSize: n,
      liveAddedCount: includeLive ? liveSessions.length : 0,
      aErrorRatePct: round1(aErrorRate),
      bErrorRatePct: round1(bErrorRate),
      errorReductionPct,
      timeReductionPct,
      compositeDeflectionPct,
    };
  }, [includeLive, liveSessions]);

  // ROI 시뮬레이션 계산
  const simulation = useMemo(() => {
    const baselineCalls = Math.round(annualInflow * (inquiryRatePct / 100));
    const reducedCalls = Math.round(
      baselineCalls * (tab3LinkedMetrics.compositeDeflectionPct / 100)
    );
    const remainingCalls = Math.max(0, baselineCalls - reducedCalls);

    const savedHours = (reducedCalls * callMinutes) / 60;
    const fteCount = savedHours / ROI_SIMULATOR_DEFAULTS.fteAnnualHours;
    const savedBudgetWon = reducedCalls * costPerCallWon;

    const reallocatedHouseholds = Math.round(
      savedBudgetWon / ROI_SIMULATOR_DEFAULTS.reallocationCostPerHouseholdWon
    );

    return {
      baselineCalls,
      reducedCalls,
      remainingCalls,
      savedHours,
      fteCount,
      savedBudgetWon,
      reallocatedHouseholds,
    };
  }, [
    annualInflow,
    inquiryRatePct,
    callMinutes,
    costPerCallWon,
    tab3LinkedMetrics.compositeDeflectionPct,
  ]);

  // 카운트업 애니메이션 적용 값
  const animatedReducedCalls = useCountUp(simulation.reducedCalls);
  const animatedSavedHours = useCountUp(simulation.savedHours);
  const animatedFte = useCountUp(simulation.fteCount);
  const animatedBudgetWon = useCountUp(simulation.savedBudgetWon);
  const animatedHouseholds = useCountUp(simulation.reallocatedHouseholds);

  const callComparisonData = useMemo(
    () => [
      {
        label: '기존 예상 단순 문의(A안)',
        calls: simulation.baselineCalls,
        fill: '#64748B',
      },
      {
        label: 'AI 도입 후 잔여 문의(B안)',
        calls: simulation.remainingCalls,
        fill: '#0EA5E9',
      },
      {
        label: '연간 감축 민원 콜 수',
        calls: simulation.reducedCalls,
        fill: '#10B981',
      },
    ],
    [simulation]
  );

  const handleResetDefaults = () => {
    setAnnualInflow(ROI_SIMULATOR_DEFAULTS.annualInflowDefault);
    setInquiryRatePct(ROI_SIMULATOR_DEFAULTS.inquiryRateDefaultPct);
    setCallMinutes(ROI_SIMULATOR_DEFAULTS.callMinutesDefault);
    setCostPerCallWon(ROI_SIMULATOR_DEFAULTS.costPerCallDefaultWon);
  };

  return (
    <div className="space-y-6">
      {/* 상단 헤더 & Tab 3 실측 데이터 자동 연동 배너 */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-md bg-[#0052A4]/10 px-2 py-0.5 text-xs font-bold text-[#0052A4]">
                <Calculator className="h-3.5 w-3.5" />
                한전 행정 자원 ROI 시뮬레이터
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#10B981]/10 px-2.5 py-0.5 text-xs font-bold text-[#047857]">
                <Link2 className="h-3 w-3" />
                Tab 3 실측 데이터 자동 연동 (N={tab3LinkedMetrics.sampleSize}
                {tab3LinkedMetrics.liveAddedCount > 0
                  ? `, 현장 +${tab3LinkedMetrics.liveAddedCount}`
                  : ''}
                )
              </span>
            </div>
            <h2 className="mt-1.5 text-lg font-extrabold text-[#0F172A] sm:text-xl">
              단순 반복 민원 감축 효과 및 에너지 복지 자원 재배치 시뮬레이션
            </h2>
          </div>

          {liveSessions.length > 0 && (
            <button
              type="button"
              onClick={() => setIncludeLive((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-colors cursor-pointer ${
                includeLive
                  ? 'border-[#0052A4] bg-[#0052A4]/5 text-[#0052A4]'
                  : 'border-slate-200 bg-white text-slate-600'
              }`}
            >
              <span>
                {includeLive
                  ? `현장 추가 참여(+${liveSessions.length}) 포함 연동 중`
                  : '사전 실험단(N=10) 기준만 연동'}
              </span>
            </button>
          )}
        </div>

        {/* Tab 3 연동 공식 투명 공개 바 */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#0052A4]/20 bg-[#0052A4]/[0.04] px-4 py-3 text-xs">
          <div className="flex flex-wrap items-center gap-2 text-slate-700">
            <span className="font-bold text-[#0052A4]">
              Tab 3 실측 연동 계수:
            </span>
            <span>
              판별 오류율{' '}
              <strong className="tabular-nums text-[#0F172A]">
                {tab3LinkedMetrics.aErrorRatePct}% →{' '}
                {tab3LinkedMetrics.bErrorRatePct}%
              </strong>{' '}
              (감소율{' '}
              <strong className="tabular-nums text-[#047857]">
                {tab3LinkedMetrics.errorReductionPct}%
              </strong>
              )
            </span>
            <span className="text-slate-300">|</span>
            <span>
              과업 소요시간 단축률{' '}
              <strong className="tabular-nums text-[#0052A4]">
                {tab3LinkedMetrics.timeReductionPct}%
              </strong>
            </span>
          </div>
          <div className="rounded-lg bg-white px-3 py-1 font-extrabold text-[#0052A4] ring-1 ring-[#0052A4]/20 tabular-nums">
            적용된 단순 문의 방어율 = {tab3LinkedMetrics.compositeDeflectionPct}%
          </div>
        </div>
      </section>

      {/* 1. 인터랙티브 행정 자원 절감 시뮬레이터 (좌측 컨트롤 / 우측 결과 보드) */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* 좌측 컨트롤 패널 (슬라이더 3개) */}
        <div className="flex min-w-0 flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs sm:p-6 xl:col-span-5">
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0F172A] text-white">
                  <SlidersHorizontal className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#0F172A]">
                    시뮬레이션 변수 설정
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    슬라이더를 움직여 가정치별 ROI 변화를 즉시 확인하세요
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleResetDefaults}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>기본값</span>
              </button>
            </div>

            <div className="mt-5 space-y-5">
              {/* 슬라이더 1: 연간 유입 규모 */}
              <div className="rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-4">
                <div className="flex items-baseline justify-between gap-2">
                  <label
                    htmlFor="slider-inflow"
                    className="text-xs font-bold text-[#0F172A] sm:text-sm"
                  >
                    1. 연간 청년·1인 가구 페이지 유입 규모
                  </label>
                  <span className="tabular-nums text-base font-extrabold text-[#0052A4]">
                    {(annualInflow / 10000).toLocaleString()}만 명
                  </span>
                </div>
                <input
                  id="slider-inflow"
                  type="range"
                  min={ROI_SIMULATOR_DEFAULTS.annualInflowMin}
                  max={ROI_SIMULATOR_DEFAULTS.annualInflowMax}
                  step={ROI_SIMULATOR_DEFAULTS.annualInflowStep}
                  value={annualInflow}
                  onChange={(e) => setAnnualInflow(Number(e.target.value))}
                  className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-[#0052A4]"
                />
                <div className="mt-1.5 flex justify-between text-[11px] text-slate-400 tabular-nums">
                  <span>5만 명</span>
                  <span>기본 30만 명</span>
                  <span>100만 명</span>
                </div>
              </div>

              {/* 슬라이더 2: 123·지사 문의 전환율 */}
              <div className="rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-4">
                <div className="flex items-baseline justify-between gap-2">
                  <label
                    htmlFor="slider-conversion"
                    className="text-xs font-bold text-[#0F172A] sm:text-sm"
                  >
                    2. 안내문 이해 실패 시 123·지사 문의 전환율
                  </label>
                  <span className="tabular-nums text-base font-extrabold text-[#0052A4]">
                    {inquiryRatePct}%
                  </span>
                </div>
                <input
                  id="slider-conversion"
                  type="range"
                  min={ROI_SIMULATOR_DEFAULTS.inquiryRateMinPct}
                  max={ROI_SIMULATOR_DEFAULTS.inquiryRateMaxPct}
                  step={ROI_SIMULATOR_DEFAULTS.inquiryRateStepPct}
                  value={inquiryRatePct}
                  onChange={(e) => setInquiryRatePct(Number(e.target.value))}
                  className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-[#0052A4]"
                />
                <div className="mt-1.5 flex justify-between text-[11px] text-slate-400 tabular-nums">
                  <span>5%</span>
                  <span>기본 15% ({simulation.baselineCalls.toLocaleString()}콜)</span>
                  <span>30%</span>
                </div>
              </div>

              {/* 슬라이더 3: 1콜당 평균 상담 시간 및 행정 처리 단가 */}
              <div className="rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-4 space-y-3.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-xs font-bold text-[#0F172A] sm:text-sm">
                    3. 단순 문의 1콜당 상담 시간 &amp; 행정 단가
                  </span>
                  <span className="tabular-nums text-xs font-extrabold text-[#0052A4]">
                    {callMinutes.toFixed(1)}분 /{' '}
                    {costPerCallWon.toLocaleString()}원
                  </span>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] font-semibold text-slate-600">
                    <label htmlFor="slider-minutes">콜당 평균 상담 시간</label>
                    <span className="tabular-nums font-bold text-[#0F172A]">
                      {callMinutes.toFixed(1)}분 (기본 4.5분)
                    </span>
                  </div>
                  <input
                    id="slider-minutes"
                    type="range"
                    min={ROI_SIMULATOR_DEFAULTS.callMinutesMin}
                    max={ROI_SIMULATOR_DEFAULTS.callMinutesMax}
                    step={ROI_SIMULATOR_DEFAULTS.callMinutesStep}
                    value={callMinutes}
                    onChange={(e) => setCallMinutes(Number(e.target.value))}
                    className="mt-1.5 h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-[#0EA5E9]"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-[11px] font-semibold text-slate-600">
                    <label htmlFor="slider-cost">건당 행정 처리 단가</label>
                    <span className="tabular-nums font-bold text-[#0F172A]">
                      {costPerCallWon.toLocaleString()}원 (기본 3,800원)
                    </span>
                  </div>
                  <input
                    id="slider-cost"
                    type="range"
                    min={ROI_SIMULATOR_DEFAULTS.costPerCallMinWon}
                    max={ROI_SIMULATOR_DEFAULTS.costPerCallMaxWon}
                    step={ROI_SIMULATOR_DEFAULTS.costPerCallStepWon}
                    value={costPerCallWon}
                    onChange={(e) => setCostPerCallWon(Number(e.target.value))}
                    className="mt-1.5 h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-[#0EA5E9]"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-[11px] leading-relaxed text-slate-500">
            * 전담 상담사 1인 연간 근로시간{' '}
            <strong className="tabular-nums text-[#0F172A]">
              {ROI_SIMULATOR_DEFAULTS.fteAnnualHours.toLocaleString()}시간
            </strong>
            , 취약가구 사전 안전점검 재배치 단가{' '}
            <strong className="tabular-nums text-[#0F172A]">
              {(
                ROI_SIMULATOR_DEFAULTS.reallocationCostPerHouseholdWon / 10000
              ).toFixed(1)}
              만 원/가구
            </strong>{' '}
            기준 산출
          </div>
        </div>

        {/* 우측 실시간 시뮬레이션 결과 보드 */}
        <div className="flex min-w-0 flex-col justify-between space-y-5 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs sm:p-6 xl:col-span-7">
          {/* 상단 3대 ROI 카운트업 카드 */}
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200/90 bg-[#F8FAFC] p-4">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#0052A4]">
                <PhoneOff className="h-4 w-4" />
                <span>연간 감축 민원 콜</span>
              </div>
              <div
                className={`mt-2 tabular-nums font-extrabold tracking-tight text-[#0F172A] ${
                  presentationMode ? 'text-3xl sm:text-4xl' : 'text-2xl'
                }`}
              >
                {Math.round(animatedReducedCalls).toLocaleString()}
                <span className="ml-1 text-sm font-bold text-slate-500">
                  건
                </span>
              </div>
              <div className="mt-1 tabular-nums text-[11px] text-slate-500">
                기존 {simulation.baselineCalls.toLocaleString()}건 중{' '}
                <strong className="text-[#047857]">
                  {tab3LinkedMetrics.compositeDeflectionPct}%
                </strong>{' '}
                방어
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200/90 bg-[#F8FAFC] p-4">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#0284C7]">
                <Clock className="h-4 w-4" />
                <span>절감 상담 인력 시간</span>
              </div>
              <div
                className={`mt-2 tabular-nums font-extrabold tracking-tight text-[#0F172A] ${
                  presentationMode ? 'text-3xl sm:text-4xl' : 'text-2xl'
                }`}
              >
                {Math.round(animatedSavedHours).toLocaleString()}
                <span className="ml-1 text-sm font-bold text-slate-500">
                  시간
                </span>
              </div>
              <div className="mt-1 tabular-nums text-[11px] font-semibold text-[#0052A4]">
                전담 상담사 약 {animatedFte.toFixed(1)}명분 연간 근로시간
              </div>
            </div>

            <div className="rounded-2xl border border-[#0052A4]/25 bg-[#0052A4]/[0.04] p-4">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#0052A4]">
                <Wallet className="h-4 w-4" />
                <span>연간 행정 예산 절감</span>
              </div>
              <div
                className={`mt-2 tabular-nums font-extrabold tracking-tight text-[#0052A4] ${
                  presentationMode ? 'text-3xl sm:text-4xl' : 'text-2xl'
                }`}
              >
                {formatManWon(animatedBudgetWon)}
              </div>
              <div className="mt-1 tabular-nums text-[11px] font-bold text-[#0F172A]">
                {formatEokWon(animatedBudgetWon)} 절감 추정
              </div>
            </div>
          </div>

          {/* 민원 콜 감축 비교 시각화 차트 */}
          <div className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC] p-4">
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="font-bold text-[#0F172A]">
                123·지사 단순 문의 콜 감축 구조 시뮬레이션 (건/년)
              </span>
              <span className="tabular-nums font-semibold text-slate-500">
                잔여 문의: {simulation.remainingCalls.toLocaleString()}건
              </span>
            </div>
            <div className="h-40 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={callComparisonData}
                  layout="vertical"
                  margin={{ top: 4, right: 64, left: 0, bottom: 4 }}
                  barCategoryGap={10}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    horizontal={false}
                    stroke="#E2E8F0"
                  />
                  <XAxis
                    type="number"
                    tickFormatter={(v) => `${Math.round(v / 1000)}k`}
                    tick={{ fill: '#64748B', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="label"
                    width={132}
                    tick={{ fill: '#0F172A', fontSize: 10.5, fontWeight: 600 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: '#E2E8F0', fillOpacity: 0.35 }}
                    formatter={(val: number) => [
                      `${val.toLocaleString()}건`,
                      '연간 콜 수',
                    ]}
                  />
                  <Bar dataKey="calls" radius={[0, 6, 6, 0]} barSize={20}>
                    {callComparisonData.map((item) => (
                      <Cell key={item.label} fill={item.fill} />
                    ))}
                    <LabelList
                      dataKey="calls"
                      position="right"
                      formatter={(val: number) => `${val.toLocaleString()}건`}
                      style={{
                        fill: '#0F172A',
                        fontSize: 11,
                        fontWeight: 700,
                      }}
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 자원 재배치 임팩트 시각화 카드 */}
          <div className="rounded-2xl border border-[#10B981]/35 bg-[#0F172A] p-5 text-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 rounded-lg bg-[#10B981]/20 px-3 py-1 text-xs font-extrabold text-[#34D399]">
                <HeartHandshake className="h-4 w-4" />
                <span>한전 행정 자원 재배치 임팩트 (KEPCO ESG 가치 전환)</span>
              </div>
              <span className="tabular-nums rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-[#38BDF8]">
                연간 약 {Math.round(animatedHouseholds).toLocaleString()}가구
                집중 관리
              </span>
            </div>

            <p className="mt-3.5 text-sm leading-relaxed text-slate-200 sm:text-[15px]">
              “절감된 행정 예산(
              <strong className="tabular-nums text-white">
                {formatEokWon(animatedBudgetWon)}
              </strong>
              )과 인력 시간(
              <strong className="tabular-nums text-white">
                {Math.round(animatedSavedHours).toLocaleString()}시간
              </strong>
              )을 동절기 에너지 복지 사각지대 발굴 및 노후 다세대 주택 전기안전
              사전 점검으로 재배치할 경우, 연간{' '}
              <strong className="tabular-nums text-[#34D399]">
                약 {Math.round(animatedHouseholds).toLocaleString()}가구
              </strong>
              의 단전·화재 위험 가구를 추가 집중 관리할 수 있습니다.”
            </p>

            <div className="mt-4 grid grid-cols-3 gap-2.5 border-t border-white/10 pt-3.5 text-center">
              <div className="rounded-xl bg-white/5 px-2.5 py-2">
                <div className="text-[11px] text-slate-400">재배치 가용 예산</div>
                <div className="mt-0.5 tabular-nums text-sm font-extrabold text-white">
                  {formatManWon(animatedBudgetWon)}
                </div>
              </div>
              <div className="rounded-xl bg-white/5 px-2.5 py-2">
                <div className="text-[11px] text-slate-400">전환 상담 공수</div>
                <div className="mt-0.5 tabular-nums text-sm font-extrabold text-[#38BDF8]">
                  약 {animatedFte.toFixed(1)}명/년
                </div>
              </div>
              <div className="rounded-xl bg-[#10B981]/15 px-2.5 py-2">
                <div className="text-[11px] text-[#6EE7B7]">
                  추가 안전 점검 가구
                </div>
                <div className="mt-0.5 tabular-nums text-sm font-extrabold text-[#34D399]">
                  {Math.round(animatedHouseholds).toLocaleString()}가구
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. 하단: 실용성 및 수평적 확장 로드맵 (3단 카드) */}
      <section aria-labelledby="roadmap-heading">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3
              id="roadmap-heading"
              className="text-base font-bold text-[#0F172A] sm:text-lg"
            >
              실용성 및 한전 전사 수평적 확장 로드맵
            </h3>
            <p className="text-xs text-slate-500 sm:text-sm">
              즉시 적용 가능한 경량 웹뷰 결합부터 에너지 복지·전력 사업 행정
              전반으로 단계적 확산이 가능합니다.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 lg:gap-5">
          {EXPANSION_ROADMAP_PHASES.map((item, idx) => {
            const style = PHASE_STYLES[item.tone];
            const Icon = style.icon;

            return (
              <article
                key={item.phase}
                className={`flex flex-col justify-between rounded-2xl border border-slate-200/90 border-t-4 ${style.borderTop} bg-white p-5 shadow-xs`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-lg px-2.5 py-1 text-xs font-extrabold ${style.badgeBg}`}
                      >
                        {item.phase}
                      </span>
                      <span className="text-xs font-bold text-slate-500">
                        {item.horizonBadge}
                      </span>
                    </div>
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-xl ${style.iconBg}`}
                    >
                      <Icon className="h-4.5 w-4.5" />
                    </div>
                  </div>

                  <h4 className="mt-3.5 text-base font-bold text-[#0F172A]">
                    {item.title}
                  </h4>
                  <div className="mt-1 text-xs font-semibold text-[#0052A4]">
                    {item.subtitle}
                  </div>
                  <p className="mt-2.5 text-xs leading-relaxed text-slate-600 sm:text-[13px]">
                    {item.description}
                  </p>
                </div>

                <div className="mt-4 space-y-2 border-t border-slate-100 pt-3">
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>연계 채널</span>
                    <span className="font-bold text-[#0F172A]">
                      {item.targetChannel}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-bold ${style.pillBg}`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {item.coreBenefit}
                    </span>
                    {idx < EXPANSION_ROADMAP_PHASES.length - 1 && (
                      <ArrowRight className="hidden h-4 w-4 text-slate-300 lg:block" />
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
