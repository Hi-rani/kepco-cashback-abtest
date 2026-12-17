import { useEffect, useMemo, useState } from 'react';
import {
  ShieldCheck,
  Clock,
  Target,
  Star,
  Users,
  Sparkles,
  Trash2,
  CheckCircle2,
  XCircle,
  AlertTriangle,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import {
  EXPERIMENT_DESIGN_META,
  STAGE_FRICTION_COMPARISONS,
  preTestSessions,
  type ExperimentSessionRecord,
} from '../data/analysisData';
import {
  LIVE_UPDATE_EVENT,
  clearLiveExperimentSessions,
  loadLiveExperimentSessions,
} from '../utils/experimentStorage';

type DataScopeFilter = 'pretest' | 'combined';

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

interface Tab3ExperimentReportProps {
  presentationMode?: boolean;
}

export function Tab3ExperimentReport({
  presentationMode = false,
}: Tab3ExperimentReportProps) {
  const [scope, setScope] = useState<DataScopeFilter>('pretest');
  const [liveSessions, setLiveSessions] = useState<ExperimentSessionRecord[]>(
    () => loadLiveExperimentSessions()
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

  const activeSessions = useMemo(() => {
    if (scope === 'pretest') return preTestSessions;
    return [...preTestSessions, ...liveSessions];
  }, [scope, liveSessions]);

  const metrics = useMemo(() => {
    const count = activeSessions.length || 1;
    const totalA = activeSessions.reduce((acc, s) => acc + s.aDurationSec, 0);
    const totalB = activeSessions.reduce((acc, s) => acc + s.bDurationSec, 0);
    const avgA = round1(totalA / count);
    const avgB = round1(totalB / count);
    const timeReductionPct =
      avgA > 0 ? round1(((avgA - avgB) / avgA) * 100) : 0;

    const correctACount = activeSessions.filter((s) => s.aCorrect).length;
    const correctBCount = activeSessions.filter((s) => s.bCorrect).length;
    const accA = round1((correctACount / count) * 100);
    const accB = round1((correctBCount / count) * 100);
    const accGainPp = round1(accB - accA);

    const ratingA = round1(
      activeSessions.reduce((acc, s) => acc + s.aRating, 0) / count
    );
    const ratingB = round1(
      activeSessions.reduce((acc, s) => acc + s.bRating, 0) / count
    );
    const ratingGain = round1(ratingB - ratingA);

    const group1Count = activeSessions.filter(
      (s) => s.group === 'group1'
    ).length;
    const group2Count = activeSessions.filter(
      (s) => s.group === 'group2'
    ).length;
    const fasterCount = activeSessions.filter(
      (s) => s.aDurationSec > s.bDurationSec
    ).length;

    return {
      participantCount: activeSessions.length,
      sessionCount: activeSessions.length * 2,
      avgA,
      avgB,
      timeReductionPct,
      accA,
      accB,
      accGainPp,
      ratingA,
      ratingB,
      ratingGain,
      group1Count,
      group2Count,
      fasterCount,
    };
  }, [activeSessions]);

  const participantChartData = useMemo(
    () =>
      activeSessions.map((s) => {
        const reduction =
          s.aDurationSec > 0
            ? round1(((s.aDurationSec - s.bDurationSec) / s.aDurationSec) * 100)
            : 0;
        return {
          ...s,
          reductionPct: reduction,
        };
      }),
    [activeSessions]
  );

  const summaryDimensionData = useMemo(
    () => [
      {
        metric: '자격 판별 정확도 (%)',
        A안: metrics.accA,
        B안: metrics.accB,
      },
      {
        metric: '편의성 만족도 (100점 환산)',
        A안: round1((metrics.ratingA / 5) * 100),
        B안: round1((metrics.ratingB / 5) * 100),
      },
      {
        metric: '시간 효율 점수 (100 기준)',
        A안: round1(100 - metrics.timeReductionPct),
        B안: 100,
      },
    ],
    [metrics]
  );

  const handleClearLive = () => {
    clearLiveExperimentSessions();
  };

  return (
    <div className="space-y-6">
      {/* 상단 필터 토글 & 실험 설계 신뢰도 배너 */}
      <section className="space-y-4">
        <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-md bg-[#0052A4]/10 px-2 py-0.5 text-xs font-bold text-[#0052A4]">
                <Users className="h-3.5 w-3.5" />
                실증 실험 결과 리포트
              </span>
              <span className="tabular-nums text-xs font-semibold text-slate-500">
                현재 집계: N={metrics.participantCount}명 (총{' '}
                {metrics.sessionCount}세션)
              </span>
            </div>
            <h2 className="mt-1.5 text-lg font-extrabold text-[#0F172A] sm:text-xl">
              피험자 내 교차 실험(Within-Subjects) 정량 검증 결과
            </h2>
          </div>

          {/* 데이터 필터 토글 */}
          <div className="flex flex-wrap items-center gap-2">
            <div
              role="tablist"
              aria-label="실험 데이터 범위 필터"
              className="flex w-full flex-wrap rounded-xl border border-slate-200 bg-[#F8FAFC] p-1 sm:w-auto"
            >
              <button
                type="button"
                role="tab"
                aria-selected={scope === 'pretest'}
                onClick={() => setScope('pretest')}
                className={`flex-1 rounded-lg px-3 py-2 text-xs font-bold transition-all cursor-pointer sm:flex-initial sm:text-sm ${
                  scope === 'pretest'
                    ? 'bg-[#0F172A] text-white shadow-xs'
                    : 'text-slate-600 hover:text-[#0F172A]'
                }`}
              >
                사전 정밀 실험단 (N={preTestSessions.length},{' '}
                {preTestSessions.length * 2}세션)
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={scope === 'combined'}
                onClick={() => setScope('combined')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition-all cursor-pointer sm:text-sm ${
                  scope === 'combined'
                    ? 'bg-[#0052A4] text-white shadow-xs'
                    : 'text-slate-600 hover:text-[#0F172A]'
                }`}
              >
                <span>현재 기기·현장 추가 참여 합산 보기</span>
                <span
                  className={`tabular-nums rounded-full px-2 py-0.5 text-[11px] font-extrabold ${
                    scope === 'combined'
                      ? 'bg-white/20 text-white'
                      : 'bg-[#0EA5E9]/15 text-[#0284C7]'
                  }`}
                >
                  +{liveSessions.length}
                </span>
              </button>
            </div>

            {liveSessions.length > 0 && (
              <button
                type="button"
                onClick={handleClearLive}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition-colors hover:border-[#F43F5E]/40 hover:text-[#F43F5E] cursor-pointer"
                title="현재 기기에 저장된 현장 추가 테스트 기록 초기화"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>현장 기록 초기화</span>
              </button>
            )}
          </div>
        </div>

        {/* 실험 설계 신뢰도 배지 배너 */}
        <div className="flex flex-col gap-3 rounded-2xl border border-[#0052A4]/20 bg-[#0052A4]/[0.04] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0052A4] text-white">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <div className="text-xs font-extrabold text-[#0052A4] sm:text-sm">
                {EXPERIMENT_DESIGN_META.badgeTitle}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                {EXPERIMENT_DESIGN_META.description}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2 text-xs font-bold">
            <span className="rounded-lg bg-white px-2.5 py-1.5 text-[#0F172A] ring-1 ring-slate-200 tabular-nums">
              그룹1 (A→B): {metrics.group1Count}명
            </span>
            <span className="rounded-lg bg-white px-2.5 py-1.5 text-[#0052A4] ring-1 ring-[#0052A4]/20 tabular-nums">
              그룹2 (B→A): {metrics.group2Count}명
            </span>
          </div>
        </div>
      </section>

      {/* 핵심 KPI 비교 카드 3개 */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3 lg:gap-5">
        {/* KPI 1: 평균 과업 완료 시간 단축률 */}
        <article className="rounded-2xl border border-slate-200/90 border-t-4 border-t-[#0052A4] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#0052A4]/10 px-2.5 py-1 text-xs font-bold text-[#0052A4]">
              <Clock className="h-3.5 w-3.5" />
              평균 과업 완료 시간
            </span>
            <span className="tabular-nums rounded-full bg-[#10B981]/10 px-2.5 py-1 text-xs font-extrabold text-[#047857]">
              {metrics.timeReductionPct}% 단축
            </span>
          </div>

          <div className="mt-4 flex items-baseline gap-2.5">
            <span className="tabular-nums text-lg font-bold text-slate-400 line-through">
              {metrics.avgA.toFixed(1)}초
            </span>
            <span className="text-slate-400">→</span>
            <span
              className={`tabular-nums font-extrabold tracking-tight text-[#0052A4] ${
                presentationMode ? 'text-4xl sm:text-5xl' : 'text-3xl'
              }`}
            >
              {metrics.avgB.toFixed(1)}초
            </span>
          </div>

          <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
            현행 안내문(A안) 대비 AI 3단계 자가진단(B안) 이용 시 평균{' '}
            <strong className="tabular-nums text-[#0F172A]">
              {round1(metrics.avgA - metrics.avgB).toFixed(1)}초 단축
            </strong>
            되었습니다. ({metrics.fasterCount}/{metrics.participantCount}명 전원
            시간 단축)
          </p>
        </article>

        {/* KPI 2: 자격 판별 정확도 상승폭 */}
        <article className="rounded-2xl border border-slate-200/90 border-t-4 border-t-[#10B981] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#10B981]/10 px-2.5 py-1 text-xs font-bold text-[#047857]">
              <Target className="h-3.5 w-3.5" />
              자격 판별 정확도
            </span>
            <span className="tabular-nums rounded-full bg-[#10B981]/15 px-2.5 py-1 text-xs font-extrabold text-[#047857]">
              +{metrics.accGainPp}%p 상승
            </span>
          </div>

          <div className="mt-4 flex items-baseline gap-2.5">
            <span className="tabular-nums text-lg font-bold text-slate-400 line-through">
              {metrics.accA}%
            </span>
            <span className="text-slate-400">→</span>
            <span
              className={`tabular-nums font-extrabold tracking-tight text-[#10B981] ${
                presentationMode ? 'text-4xl sm:text-5xl' : 'text-3xl'
              }`}
            >
              {metrics.accB}%
            </span>
          </div>

          <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
            관리비 합산 세대 자취생이 A안에서는 약관 오독으로 오판이 발생한
            반면, B안에서는{' '}
            <strong className="text-[#0F172A]">
              오답·오인 이탈을 획기적으로 해소
            </strong>
            했습니다.
          </p>
        </article>

        {/* KPI 3: 체감 사용 편의성 점수 (5점 만점) */}
        <article className="rounded-2xl border border-slate-200/90 border-t-4 border-t-[#0EA5E9] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#0EA5E9]/10 px-2.5 py-1 text-xs font-bold text-[#0284C7]">
              <Star className="h-3.5 w-3.5" />
              체감 사용 편의성 (5점 만점)
            </span>
            <span className="tabular-nums rounded-full bg-[#0EA5E9]/15 px-2.5 py-1 text-xs font-extrabold text-[#0284C7]">
              +{metrics.ratingGain.toFixed(1)}점 상승
            </span>
          </div>

          <div className="mt-4 flex items-baseline gap-2.5">
            <span className="tabular-nums text-lg font-bold text-slate-400 line-through">
              {metrics.ratingA.toFixed(1)}점
            </span>
            <span className="text-slate-400">→</span>
            <span
              className={`tabular-nums font-extrabold tracking-tight text-[#0F172A] ${
                presentationMode ? 'text-4xl sm:text-5xl' : 'text-3xl'
              }`}
            >
              {metrics.ratingB.toFixed(1)}점
            </span>
          </div>

          <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
            5점 척도 기준 체감 만족도가{' '}
            <strong className="tabular-nums text-[#0052A4]">
              {round1((metrics.ratingB / Math.max(metrics.ratingA, 0.1)) * 100) /
                100}
              배
            </strong>{' '}
            향상되어 즉각적인 서비스 전환 수용성을 확인했습니다.
          </p>
        </article>
      </section>

      {/* 시각화 차트 2종 */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* 좌측: 피험자별 A안 vs B안 소요 시간 비교 그룹 막대 차트 */}
        <div className="flex min-w-0 flex-col rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs sm:p-6 xl:col-span-6">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <span className="inline-flex items-center gap-1 rounded-md bg-[#0052A4]/10 px-2 py-0.5 text-xs font-bold text-[#0052A4]">
                개인별 교차 실험 데이터
              </span>
              <h3 className="mt-2 text-lg font-bold text-[#0F172A]">
                피험자별 A안 vs B안 소요 시간 비교 (초)
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                모든 참여자({metrics.fasterCount}/{metrics.participantCount}명)에서
                일관된 소요 시간 단축 경향을 확인했습니다.
              </p>
            </div>
            <span className="rounded-xl border border-[#10B981]/30 bg-[#10B981]/10 px-3 py-1.5 text-xs font-extrabold text-[#047857] tabular-nums">
              일관 단축률 {metrics.fasterCount}/{metrics.participantCount}명
            </span>
          </div>

          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={participantChartData}
                margin={{ top: 12, right: 12, left: -10, bottom: 4 }}
                barGap={4}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#E2E8F0"
                />
                <XAxis
                  dataKey="participantLabel"
                  tick={{
                    fill: '#0F172A',
                    fontSize: presentationMode ? 13 : 11,
                    fontWeight: 600,
                  }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#64748B', fontSize: 11 }}
                  tickFormatter={(v) => `${v}s`}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: '#F1F5F9' }}
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const item = payload[0].payload as ExperimentSessionRecord & {
                      reductionPct: number;
                    };
                    return (
                      <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-lg">
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-xs font-extrabold text-[#0F172A]">
                            피험자 {item.participantLabel}
                          </span>
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600">
                            {item.group === 'group1'
                              ? '그룹1 (A→B)'
                              : '그룹2 (B→A)'}
                          </span>
                        </div>
                        <div className="mt-2 space-y-1 text-xs">
                          <div className="flex justify-between gap-4">
                            <span className="text-slate-500">A안 (Control)</span>
                            <span className="tabular-nums font-bold text-[#0F172A]">
                              {item.aDurationSec.toFixed(1)}초 (
                              {item.aCorrect ? '정답' : '오답'})
                            </span>
                          </div>
                          <div className="flex justify-between gap-4">
                            <span className="text-slate-500">
                              B안 (Treatment)
                            </span>
                            <span className="tabular-nums font-bold text-[#0052A4]">
                              {item.bDurationSec.toFixed(1)}초 (
                              {item.bCorrect ? '정답' : '오답'})
                            </span>
                          </div>
                          <div className="border-t border-slate-100 pt-1 flex justify-between gap-4">
                            <span className="font-semibold text-[#047857]">
                              시간 단축률
                            </span>
                            <span className="tabular-nums font-extrabold text-[#047857]">
                              -{item.reductionPct}%
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  }}
                />
                <Legend
                  wrapperStyle={{ fontSize: 12, paddingTop: 8 }}
                  formatter={(value) =>
                    value === 'aDurationSec'
                      ? 'A안 (현행 안내문)'
                      : 'B안 (AI 자가진단)'
                  }
                />
                <Bar
                  dataKey="aDurationSec"
                  fill="#64748B"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={22}
                />
                <Bar
                  dataKey="bDurationSec"
                  fill="#0052A4"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={22}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-3 rounded-xl border border-slate-200/80 bg-[#F8FAFC] px-3.5 py-2.5 text-xs leading-relaxed text-slate-600">
            <strong className="text-[#0F172A]">역균형화 검증:</strong> 그룹
            1(A→B)과 그룹 2(B→A) 모두에서 B안 소요시간이 크게 단축되어, 학습
            효과가 아닌 <strong className="text-[#0052A4]">UX 구조 개선</strong>
            에 의한 효과임이 입증됩니다.
          </div>
        </div>

        {/* 우측: 정확도·만족도 비교 차트 + 단계별 이탈/혼란 지점 분석 */}
        <div className="flex min-w-0 flex-col rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs sm:p-6 xl:col-span-6">
          <div>
            <span className="inline-flex items-center gap-1 rounded-md bg-[#0EA5E9]/10 px-2 py-0.5 text-xs font-bold text-[#0284C7]">
              <Sparkles className="h-3.5 w-3.5" />
              정확도 · 만족도 &amp; 병목 해소 분석
            </span>
            <h3 className="mt-2 text-lg font-bold text-[#0F172A]">
              사용성 지표 비교 및 단계별 혼란 지점 해소
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              자격 판별 정확도·체감 만족도 비교와 A안 이탈 유발 지점의 개선
              효과입니다.
            </p>
          </div>

          {/* 정확도 & 만족도 & 시간 효율 차트 */}
          <div className="mt-4 h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={summaryDimensionData}
                margin={{ top: 8, right: 16, left: -12, bottom: 0 }}
                barGap={8}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#E2E8F0"
                />
                <XAxis
                  dataKey="metric"
                  tick={{ fill: '#0F172A', fontSize: 11, fontWeight: 600 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fill: '#64748B', fontSize: 11 }}
                  tickFormatter={(v) => `${v}`}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: '#F1F5F9' }}
                  formatter={(value: number, name: string) => [
                    `${value}점(%)`,
                    name === 'A안' ? 'A안 (Control)' : 'B안 (Treatment)',
                  ]}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar
                  dataKey="A안"
                  fill="#94A3B8"
                  radius={[6, 6, 0, 0]}
                  barSize={30}
                />
                <Bar
                  dataKey="B안"
                  fill="#10B981"
                  radius={[6, 6, 0, 0]}
                  barSize={30}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* 단계별 이탈/혼란 지점 비교 카드 */}
          <div className="mt-5 space-y-2.5 border-t border-slate-100 pt-4">
            <div className="flex items-center justify-between text-xs font-bold text-[#0F172A]">
              <span>단계별 이탈·혼란 지점 비교 (A안 혼란율 vs B안 해소율)</span>
              <span className="text-[11px] font-medium text-slate-400">
                실증 관찰 기반
              </span>
            </div>

            {STAGE_FRICTION_COMPARISONS.map((row) => (
              <div
                key={row.stage}
                className="rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#0F172A]">
                    {row.stage}
                  </span>
                  <div className="flex items-center gap-2 text-[11px] font-bold">
                    <span className="inline-flex items-center gap-1 text-[#F43F5E] tabular-nums">
                      <AlertTriangle className="h-3 w-3" />
                      A안 혼란 {row.controlConfusionRate}%
                    </span>
                    <span className="text-slate-300">|</span>
                    <span className="inline-flex items-center gap-1 text-[#047857] tabular-nums">
                      <CheckCircle2 className="h-3 w-3" />
                      B안 해소 {row.treatmentResolutionRate}%
                    </span>
                  </div>
                </div>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <div className="h-2 overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-[#F43F5E]"
                      style={{ width: `${row.controlConfusionRate}%` }}
                    />
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-[#10B981]"
                      style={{ width: `${row.treatmentResolutionRate}%` }}
                    />
                  </div>
                </div>
                <p className="mt-1.5 text-[11px] text-slate-500">{row.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 하단: 피험자별 원데이터 상세 로그 테이블 */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[#0F172A] sm:text-base">
              피험자별 실험 원데이터 로그 (총 {metrics.participantCount}명 ·{' '}
              {metrics.sessionCount}세션)
            </h3>
            <p className="text-xs text-slate-500">
              사전 정밀 실험단(P01~P10)과 현장 참여 세션(LIVE)의 개별 측정
              기록입니다.
            </p>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-[#F8FAFC] text-slate-600">
                <th className="px-3.5 py-2.5 font-bold">참여자</th>
                <th className="px-3.5 py-2.5 font-bold">배정 그룹</th>
                <th className="px-3.5 py-2.5 font-bold">A안 시간</th>
                <th className="px-3.5 py-2.5 font-bold">B안 시간</th>
                <th className="px-3.5 py-2.5 font-bold">시간 단축률</th>
                <th className="px-3.5 py-2.5 font-bold">A안 판별</th>
                <th className="px-3.5 py-2.5 font-bold">B안 판별</th>
                <th className="px-3.5 py-2.5 font-bold">만족도 (A → B)</th>
              </tr>
            </thead>
            <tbody>
              {participantChartData.map((row) => {
                const isLive = row.participantLabel.startsWith('LIVE');
                return (
                  <tr
                    key={row.id}
                    className={`border-b border-slate-100 last:border-b-0 ${
                      isLive ? 'bg-[#0EA5E9]/[0.04]' : 'bg-white'
                    }`}
                  >
                    <td className="px-3.5 py-2.5 font-bold text-[#0F172A]">
                      <span className="inline-flex items-center gap-1.5">
                        {row.participantLabel}
                        {isLive && (
                          <span className="rounded bg-[#0EA5E9] px-1.5 py-0.5 text-[10px] font-bold text-white">
                            LIVE
                          </span>
                        )}
                      </span>
                    </td>
                    <td className="px-3.5 py-2.5 text-slate-600">
                      {row.group === 'group1' ? '그룹1 (A→B)' : '그룹2 (B→A)'}
                    </td>
                    <td className="px-3.5 py-2.5 tabular-nums font-semibold text-slate-700">
                      {row.aDurationSec.toFixed(1)}초
                    </td>
                    <td className="px-3.5 py-2.5 tabular-nums font-bold text-[#0052A4]">
                      {row.bDurationSec.toFixed(1)}초
                    </td>
                    <td className="px-3.5 py-2.5 tabular-nums font-extrabold text-[#047857]">
                      -{row.reductionPct}%
                    </td>
                    <td className="px-3.5 py-2.5">
                      {row.aCorrect ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-[#10B981]">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          정답
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-semibold text-[#F43F5E]">
                          <XCircle className="h-3.5 w-3.5" />
                          오답
                        </span>
                      )}
                    </td>
                    <td className="px-3.5 py-2.5">
                      {row.bCorrect ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-[#10B981]">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          정답
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-semibold text-[#F43F5E]">
                          <XCircle className="h-3.5 w-3.5" />
                          오답
                        </span>
                      )}
                    </td>
                    <td className="px-3.5 py-2.5 tabular-nums font-semibold text-[#0F172A]">
                      {row.aRating}점 →{' '}
                      <span className="font-extrabold text-[#0052A4]">
                        {row.bRating}점
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
