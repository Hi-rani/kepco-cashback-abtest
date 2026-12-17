import { useEffect, useMemo, useState } from 'react';
import {
  Clock,
  Target,
  Star,
  ShieldCheck,
  Users,
  Trash2,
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
  PAIRED_T_TEST_SUMMARY,
  STAGE_FRICTION_COMPARISONS,
  preTestSessions,
  type ExperimentSessionRecord,
} from '../../data/analysisData';
import {
  LIVE_UPDATE_EVENT,
  clearLiveExperimentSessions,
  loadLiveExperimentSessions,
} from '../../utils/experimentStorage';

type ChartViewTab = 'individual' | 'gap' | 'live';

function round1(val: number): number {
  return Math.round(val * 10) / 10;
}

function round2(val: number): number {
  return Math.round(val * 100) / 100;
}

export function Slide5EmpiricalReport() {
  const [viewTab, setViewTab] = useState<ChartViewTab>('individual');
  const [liveSessions, setLiveSessions] = useState<ExperimentSessionRecord[]>(
    () => loadLiveExperimentSessions()
  );

  useEffect(() => {
    const syncLive = () => setLiveSessions(loadLiveExperimentSessions());
    window.addEventListener(LIVE_UPDATE_EVENT, syncLive);
    window.addEventListener('storage', syncLive);
    return () => {
      window.removeEventListener(LIVE_UPDATE_EVENT, syncLive);
      window.removeEventListener('storage', syncLive);
    };
  }, []);

  const activeSessions = useMemo(
    () =>
      viewTab === 'live'
        ? [...preTestSessions, ...liveSessions]
        : preTestSessions,
    [viewTab, liveSessions]
  );

  const metrics = useMemo(() => {
    const n = activeSessions.length || 1;
    const avgA = round1(
      activeSessions.reduce((acc, s) => acc + s.aDurationSec, 0) / n
    );
    const avgB = round1(
      activeSessions.reduce((acc, s) => acc + s.bDurationSec, 0) / n
    );
    const timeReductionPct =
      avgA > 0 ? round1(((avgA - avgB) / avgA) * 100) : 0;

    const accA = round1(
      (activeSessions.filter((s) => s.aCorrect).length / n) * 100
    );
    const accB = round1(
      (activeSessions.filter((s) => s.bCorrect).length / n) * 100
    );
    const accGainPp = round1(accB - accA);

    const ratingA = round2(
      activeSessions.reduce((acc, s) => acc + s.aRating, 0) / n
    );
    const ratingB = round2(
      activeSessions.reduce((acc, s) => acc + s.bRating, 0) / n
    );

    return {
      n,
      sessions: n * 2,
      avgA,
      avgB,
      timeReductionPct,
      accA,
      accB,
      accGainPp,
      ratingA,
      ratingB,
      ratingGain: round2(ratingB - ratingA),
    };
  }, [activeSessions]);

  const gapChartData = useMemo(
    () => [
      {
        dimension: '자격 판별 정확도 (%)',
        A안: metrics.accA,
        B안: metrics.accB,
      },
      {
        dimension: '체감 만족도 (100점 환산)',
        A안: round1((metrics.ratingA / 5) * 100),
        B안: round1((metrics.ratingB / 5) * 100),
      },
    ],
    [metrics]
  );

  return (
    <div className="flex h-full min-h-0 flex-col gap-3.5">
      {/* 상단 헤드라인 + Paired t-test p-value 배지 */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center rounded-md bg-[#0052A4]/10 px-2.5 py-0.5 text-xs font-extrabold text-[#0052A4]">
            SLIDE 5 · N={metrics.n} 교차 실험({metrics.sessions}세션) 실증
            리포트
          </span>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-[#0F172A] lg:text-3xl">
            역균형화(Within-Subjects) 실측 검증 — 정확도 100%·만족도 +1.30점
          </h2>
        </div>

        <div className="inline-flex items-center gap-2 rounded-xl border border-[#0052A4]/30 bg-white px-3.5 py-2 text-xs font-extrabold text-[#0F172A] shadow-xs">
          <ShieldCheck className="h-4 w-4 text-[#0052A4]" />
          <span className="tabular-nums">
            Paired t-test (시간): t = {PAIRED_T_TEST_SUMMARY.pairedTStat}, p ={' '}
            {PAIRED_T_TEST_SUMMARY.pValue}
          </span>
        </div>
      </div>

      {/* 상단 KPI 숫자 3개 */}
      <div className="grid shrink-0 grid-cols-3 gap-4">
        <div className="rounded-2xl border border-slate-200 border-t-4 border-t-[#0F172A] bg-white px-5 py-3 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600">
              <Clock className="h-3.5 w-3.5 text-[#0F172A]" />
              평균 과업 시간 비교
            </span>
            <span className="tabular-nums rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-extrabold text-[#0F172A]">
              단축률 {metrics.timeReductionPct}%
            </span>
          </div>
          <div className="mt-1.5 flex items-baseline gap-2.5">
            <span className="tabular-nums text-2xl font-extrabold text-slate-700 lg:text-3xl">
              {metrics.avgA.toFixed(1)}초
            </span>
            <span className="text-slate-400">vs</span>
            <span className="tabular-nums text-2xl font-extrabold text-[#0052A4] lg:text-3xl">
              {metrics.avgB.toFixed(1)}초
            </span>
          </div>
          <p className="mt-1 text-[11px] text-slate-500">
            B안 내 예상 환급액·고객번호 가이드 정독 및 그룹2 순서효과 반영
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 border-t-4 border-t-[#10B981] bg-white px-5 py-3 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#047857]">
              <Target className="h-3.5 w-3.5" />
              자격 판별 정확도
            </span>
            <span className="tabular-nums rounded-full bg-[#10B981]/15 px-2.5 py-0.5 text-xs font-extrabold text-[#047857]">
              +{metrics.accGainPp.toFixed(1)}%p
            </span>
          </div>
          <div className="mt-1.5 flex items-baseline gap-2.5">
            <span className="tabular-nums text-xl font-bold text-slate-400 line-through">
              {metrics.accA.toFixed(1)}%
            </span>
            <span className="text-slate-400">→</span>
            <span className="tabular-nums text-3xl font-extrabold text-[#10B981] lg:text-4xl">
              {metrics.accB.toFixed(1)}%
            </span>
          </div>
          <p className="mt-1 text-[11px] text-slate-500">
            B안 실험군 전원 오답 0건으로 100% 정확한 자격 판별 달성
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 border-t-4 border-t-[#0EA5E9] bg-white px-5 py-3 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0284C7]">
              <Star className="h-3.5 w-3.5" />
              체감 사용 편의성 (5점)
            </span>
            <span className="tabular-nums rounded-full bg-[#0EA5E9]/15 px-2.5 py-0.5 text-xs font-extrabold text-[#0284C7]">
              +{metrics.ratingGain.toFixed(2)}점
            </span>
          </div>
          <div className="mt-1.5 flex items-baseline gap-2.5">
            <span className="tabular-nums text-xl font-bold text-slate-400 line-through">
              {metrics.ratingA.toFixed(2)}점
            </span>
            <span className="text-slate-400">→</span>
            <span className="tabular-nums text-3xl font-extrabold text-[#0052A4] lg:text-4xl">
              {metrics.ratingB.toFixed(2)}점
            </span>
          </div>
          <p className="mt-1 text-[11px] text-slate-500">
            직관적 3단계 카드 UX로 체감 만족도 대폭 상승
          </p>
        </div>
      </div>

      {/* 중앙 메인 액티비티: 차트 뷰 전환 탭 3종 */}
      <div className="flex min-h-0 flex-1 flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-xs lg:p-5">
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="inline-flex rounded-xl border border-slate-200 bg-[#F8FAFC] p-1">
            <button
              type="button"
              onClick={() => setViewTab('individual')}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                viewTab === 'individual'
                  ? 'bg-[#0052A4] text-white shadow-xs'
                  : 'text-slate-600 hover:text-[#0F172A]'
              }`}
            >
              10명 개별 시간 단축 비교
            </button>
            <button
              type="button"
              onClick={() => setViewTab('gap')}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                viewTab === 'gap'
                  ? 'bg-[#0052A4] text-white shadow-xs'
                  : 'text-slate-600 hover:text-[#0F172A]'
              }`}
            >
              정확도·만족도 격차
            </button>
            <button
              type="button"
              onClick={() => setViewTab('live')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                viewTab === 'live'
                  ? 'bg-[#0052A4] text-white shadow-xs'
                  : 'text-slate-600 hover:text-[#0F172A]'
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              <span>현장 QR 참여 실시간 합산 (+{liveSessions.length})</span>
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500">
            {viewTab === 'live' && liveSessions.length > 0 && (
              <button
                type="button"
                onClick={() => clearLiveExperimentSessions()}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 font-semibold text-slate-600 hover:text-[#F43F5E] cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>현장 기록 초기화</span>
              </button>
            )}
            <span className="font-semibold">
              그룹1(P01~P05: A→B) · 그룹2(P06~P10: B→A)
            </span>
          </div>
        </div>

        {/* 동적 차트 영역 */}
        <div className="mt-3 min-h-0 flex-1">
          {viewTab === 'gap' ? (
            <div className="grid h-full min-h-0 grid-cols-12 gap-5">
              <div className="col-span-6 min-h-0">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={gapChartData}
                    margin={{ top: 16, right: 20, left: -8, bottom: 4 }}
                    barGap={12}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#E2E8F0"
                    />
                    <XAxis
                      dataKey="dimension"
                      tick={{ fill: '#0F172A', fontSize: 13, fontWeight: 700 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      domain={[0, 105]}
                      tick={{ fill: '#64748B', fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      formatter={(val: number, name: string) => [
                        `${val}점(%)`,
                        name === 'A안' ? 'A안 (Control)' : 'B안 (Treatment)',
                      ]}
                    />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Bar
                      dataKey="A안"
                      fill="#94A3B8"
                      radius={[8, 8, 0, 0]}
                      barSize={44}
                    />
                    <Bar
                      dataKey="B안"
                      fill="#10B981"
                      radius={[8, 8, 0, 0]}
                      barSize={44}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="col-span-6 flex flex-col justify-center gap-3">
                {STAGE_FRICTION_COMPARISONS.map((row) => (
                  <div
                    key={row.stage}
                    className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5"
                  >
                    <div className="flex items-center justify-between text-xs font-extrabold">
                      <span className="text-[#0F172A]">{row.stage}</span>
                      <span className="text-[#047857]">
                        A안 혼란 {row.controlConfusionRate}% → B안 해소{' '}
                        {row.treatmentResolutionRate}%
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">{row.note}</p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={activeSessions}
                margin={{ top: 12, right: 16, left: -8, bottom: 4 }}
                barGap={4}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#E2E8F0"
                />
                <XAxis
                  dataKey="participantLabel"
                  tick={{ fill: '#0F172A', fontSize: 12, fontWeight: 700 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(v) => `${v}s`}
                  tick={{ fill: '#64748B', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: '#F1F5F9' }}
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const item = payload[0].payload as ExperimentSessionRecord;
                    return (
                      <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-lg text-xs">
                        <div className="font-extrabold text-[#0F172A]">
                          {item.participantLabel} (
                          {item.group === 'group1'
                            ? '그룹1: A→B'
                            : '그룹2: B→A'}
                          )
                        </div>
                        <div className="mt-1.5 space-y-1">
                          <div>
                            A안:{' '}
                            <strong className="tabular-nums">
                              {item.aDurationSec.toFixed(1)}초
                            </strong>{' '}
                            · {item.aCorrect ? '정답' : '오답'} · ★{item.aRating}
                          </div>
                          <div className="text-[#0052A4]">
                            B안:{' '}
                            <strong className="tabular-nums">
                              {item.bDurationSec.toFixed(1)}초
                            </strong>{' '}
                            · {item.bCorrect ? '정답' : '오답'} · ★{item.bRating}
                          </div>
                        </div>
                      </div>
                    );
                  }}
                />
                <Legend
                  wrapperStyle={{ fontSize: 12 }}
                  formatter={(value) =>
                    value === 'aDurationSec'
                      ? 'A안 (현행 약관)'
                      : 'B안 (AI 자가진단)'
                  }
                />
                <Bar
                  dataKey="aDurationSec"
                  fill="#64748B"
                  radius={[5, 5, 0, 0]}
                  maxBarSize={26}
                />
                <Bar
                  dataKey="bDurationSec"
                  fill="#0052A4"
                  radius={[5, 5, 0, 0]}
                  maxBarSize={26}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
