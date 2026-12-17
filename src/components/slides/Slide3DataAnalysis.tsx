import { useState } from 'react';
import {
  Zap,
  TrendingUp,
  Sparkles,
  CheckCircle2,
  Snowflake,
} from 'lucide-react';
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  Cell,
} from 'recharts';
import {
  MONTHLY_2024_HOUSEHOLD_DATA,
  MONTHLY_2024_SUMMARY,
} from '../../data/analysisData';

export function Slide3DataAnalysis() {
  const [showWinterSavings, setShowWinterSavings] = useState<boolean>(false);

  return (
    <div className="flex h-full min-h-0 flex-col gap-4">
      {/* 상단 헤드라인 + 인터랙티브 토글 버튼 */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1 rounded-md bg-[#0EA5E9]/10 px-2.5 py-0.5 text-xs font-extrabold text-[#0284C7]">
            SLIDE 3 · 2024년 1인 가구 전력 실데이터 분석
          </span>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-[#0F172A] lg:text-3xl">
            연중 11개월 누진 2구간 진입 — 동절기 10% 절감 체감 임팩트
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setShowWinterSavings((prev) => !prev)}
          aria-pressed={showWinterSavings}
          className={`inline-flex items-center gap-2 rounded-2xl border-2 px-5 py-2.5 text-sm font-extrabold shadow-xs transition-all cursor-pointer ${
            showWinterSavings
              ? 'border-[#10B981] bg-[#10B981] text-white'
              : 'border-[#0052A4] bg-white text-[#0052A4] hover:bg-[#0052A4] hover:text-white'
          }`}
        >
          <Sparkles className="h-4 w-4" />
          <span>
            {showWinterSavings
              ? '동절기 10% 절감 캐시백 효과 적용 중'
              : '동절기 10% 절감 시 캐시백 효과 보기'}
          </span>
        </button>
      </div>

      {/* 상단 3대 요약 KPI */}
      <div className="grid shrink-0 grid-cols-3 gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white px-5 py-3.5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">
              2024년 1인 가구 연간 누적
            </span>
            <Zap className="h-4 w-4 text-[#0052A4]" />
          </div>
          <div className="mt-1 flex items-baseline gap-2.5">
            <span className="tabular-nums text-2xl font-extrabold text-[#0F172A] lg:text-3xl">
              {MONTHLY_2024_SUMMARY.annualTotalKwh.toLocaleString()} kWh
            </span>
            <span className="tabular-nums text-sm font-bold text-[#0052A4]">
              ({MONTHLY_2024_SUMMARY.annualTotalBillWon.toLocaleString()}원)
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white px-5 py-3.5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">
              누진 2구간(200kWh 초과) 진입
            </span>
            <TrendingUp className="h-4 w-4 text-[#F43F5E]" />
          </div>
          <div className="mt-1 flex items-baseline gap-2.5">
            <span className="tabular-nums text-2xl font-extrabold text-[#F43F5E] lg:text-3xl">
              연 {MONTHLY_2024_SUMMARY.tier2MonthsCount}개월
            </span>
            <span className="text-xs font-semibold text-slate-600">
              5월(200kWh) 제외 연중 전월 초과
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white px-5 py-3.5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">
              동절기(12~2월) 월평균
            </span>
            <Snowflake className="h-4 w-4 text-[#0EA5E9]" />
          </div>
          <div className="mt-1 flex items-baseline gap-2.5">
            <span className="tabular-nums text-2xl font-extrabold text-[#0052A4] lg:text-3xl">
              {MONTHLY_2024_SUMMARY.winterAvgKwh} kWh
            </span>
            <span className="tabular-nums text-sm font-bold text-slate-600">
              (평균 {MONTHLY_2024_SUMMARY.winterAvgBillWon.toLocaleString()}원/월)
            </span>
          </div>
        </div>
      </div>

      {/* 메인 차트 + 동절기 하이라이트 패널 */}
      <div className="grid min-h-0 flex-1 grid-cols-12 gap-5">
        <div
          className={`flex min-h-0 flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-all ${
            showWinterSavings ? 'col-span-8' : 'col-span-12'
          }`}
        >
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="text-sm font-extrabold text-[#0F172A]">
              2024년 월별 전력 사용량(kWh) 및 누진 2구간(200kWh) 기준선
            </span>
            <div className="flex items-center gap-4 font-semibold text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-xs bg-[#0052A4]" />
                동절기(12~2월)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-xs bg-[#94A3B8]" />
                일반 월
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#F43F5E]">
                <span className="h-0.5 w-4 border-t-2 border-dashed border-[#F43F5E]" />
                200kWh 누진 2구간 기준
              </span>
              {showWinterSavings && (
                <span className="inline-flex items-center gap-1.5 text-[#10B981]">
                  <span className="h-3 w-3 rounded-xs bg-[#10B981]" />
                  10% 절감 목표선
                </span>
              )}
            </div>
          </div>

          <div className="min-h-0 flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={MONTHLY_2024_HOUSEHOLD_DATA}
                margin={{ top: 18, right: 20, left: -4, bottom: 4 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#E2E8F0"
                />
                <XAxis
                  dataKey="month"
                  tick={{ fill: '#0F172A', fontSize: 13, fontWeight: 700 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 350]}
                  tickFormatter={(v) => `${v}`}
                  tick={{ fill: '#64748B', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <ReferenceLine
                  y={MONTHLY_2024_SUMMARY.tier2ThresholdKwh}
                  stroke="#F43F5E"
                  strokeWidth={2.5}
                  strokeDasharray="6 4"
                  label={{
                    value: '누진 2구간 진입선 (200 kWh)',
                    position: 'insideTopRight',
                    fill: '#E11D48',
                    fontSize: 12,
                    fontWeight: 800,
                  }}
                />
                <Tooltip
                  cursor={{ fill: '#F1F5F9' }}
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const pt = payload[0]
                      .payload as (typeof MONTHLY_2024_HOUSEHOLD_DATA)[number];
                    return (
                      <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-lg">
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-sm font-extrabold text-[#0F172A]">
                            2024년 {pt.month}
                          </span>
                          {pt.isWinter && (
                            <span className="rounded bg-[#0052A4] px-2 py-0.5 text-[10px] font-bold text-white">
                              동절기
                            </span>
                          )}
                        </div>
                        <div className="mt-2 space-y-1 text-xs">
                          <div className="flex justify-between gap-5">
                            <span className="text-slate-500">월 사용량</span>
                            <span className="tabular-nums font-extrabold text-[#0052A4]">
                              {pt.kwh} kWh
                            </span>
                          </div>
                          <div className="flex justify-between gap-5">
                            <span className="text-slate-500">예상 전기요금</span>
                            <span className="tabular-nums font-bold text-[#0F172A]">
                              {pt.billWon.toLocaleString()}원
                            </span>
                          </div>
                          {showWinterSavings && pt.isWinter && (
                            <div className="mt-1 border-t border-slate-100 pt-1 text-[#047857] font-bold">
                              10% 절감 시: {pt.saved10Kwh}kWh (월 약{' '}
                              {pt.winterCashbackBenefitWon.toLocaleString()}원
                              혜택)
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  }}
                />
                <Bar dataKey="kwh" radius={[6, 6, 0, 0]} maxBarSize={36}>
                  {MONTHLY_2024_HOUSEHOLD_DATA.map((entry) => (
                    <Cell
                      key={entry.month}
                      fill={
                        entry.isWinter
                          ? '#0052A4'
                          : entry.isTier2
                            ? '#64748B'
                            : '#CBD5E1'
                      }
                    />
                  ))}
                </Bar>
                {showWinterSavings && (
                  <Line
                    type="monotone"
                    dataKey="saved10Kwh"
                    stroke="#10B981"
                    strokeWidth={3}
                    dot={{ r: 5, fill: '#10B981', stroke: '#fff', strokeWidth: 2 }}
                  />
                )}
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 토글 활성화 시 동절기 10% 절감 하이라이트 카드 */}
        {showWinterSavings && (
          <div className="col-span-4 flex min-h-0 flex-col justify-between rounded-2xl border-2 border-[#10B981] bg-[#0F172A] p-5 text-white shadow-lg animate-fadeIn">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#10B981]/20 px-3 py-1 text-xs font-extrabold text-[#34D399]">
                <CheckCircle2 className="h-4 w-4" />
                <span>동절기(12~2월) 10% 절감 효과</span>
              </div>
              <h3 className="mt-3 text-xl font-extrabold leading-snug text-white">
                평균 270 kWh → 243 kWh 절감 시
              </h3>
              <p className="mt-1 text-xs text-slate-300">
                누진 2구간(200kWh 초과) 단가 절감분 + 에너지캐시백 환급액이
                이중으로 적용됩니다.
              </p>

              <div className="mt-4 space-y-2.5">
                <div className="rounded-xl bg-white/10 p-3.5">
                  <div className="text-xs text-slate-300">월 절감 전력량</div>
                  <div className="mt-0.5 tabular-nums text-2xl font-extrabold text-white">
                    -{MONTHLY_2024_SUMMARY.winter10PctSavedKwh} kWh / 월
                  </div>
                </div>
                <div className="rounded-xl bg-white/10 p-3.5">
                  <div className="text-xs text-slate-300">
                    월 체감 혜택 (캐시백 + 요금 절감)
                  </div>
                  <div className="mt-0.5 tabular-nums text-2xl font-extrabold text-[#38BDF8]">
                    약{' '}
                    {MONTHLY_2024_SUMMARY.winter10PctMonthlyBenefitWon.toLocaleString()}
                    원 / 월
                  </div>
                </div>
                <div className="rounded-xl border border-[#10B981]/40 bg-[#10B981]/15 p-3.5">
                  <div className="text-xs font-bold text-[#6EE7B7]">
                    동절기 3개월 누적 체감 혜택
                  </div>
                  <div className="mt-0.5 tabular-nums text-3xl font-extrabold text-[#34D399]">
                    약{' '}
                    {(
                      MONTHLY_2024_SUMMARY.winter10PctMonthlyBenefitWon * 3
                    ).toLocaleString()}
                    원
                  </div>
                  <div className="mt-1 text-[11px] text-emerald-200">
                    자취생 치킨 1마리 + 커피 상당의 실질 생활비 방어
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
