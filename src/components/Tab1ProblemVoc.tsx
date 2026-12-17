import { useState } from 'react';
import {
  CalendarClock,
  AlertTriangle,
  PhoneCall,
  MessageSquareQuote,
  Database,
  Activity,
  TrendingUp,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Info,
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
  ComposedChart,
  Area,
  Line,
  ReferenceArea,
} from 'recharts';
import {
  TAB1_SUMMARY_CARDS,
  FIRECRAWL_VOC_META,
  FIRECRAWL_DROPOFF_REASONS,
  FIRECRAWL_VOC_QUOTES,
  KAGGLE_POWER_META,
  KAGGLE_MONTHLY_PROFILE,
  KAGGLE_CASHBACK_BENEFITS,
  PRESENTATION_HERO_HOOK,
  type SummaryCardItem,
} from '../data/analysisData';
import { DataPipelineModal } from './DataPipelineModal';

const SUMMARY_CARD_STYLES: Record<
  SummaryCardItem['tone'],
  {
    icon: typeof CalendarClock;
    topAccent: string;
    badgeBg: string;
    iconBg: string;
    metricColor: string;
    tagBg: string;
  }
> = {
  blue: {
    icon: CalendarClock,
    topAccent: 'border-t-[#0052A4]',
    badgeBg: 'bg-[#0052A4]/10 text-[#0052A4]',
    iconBg: 'bg-[#0052A4]/10 text-[#0052A4]',
    metricColor: 'text-[#0052A4]',
    tagBg: 'bg-[#0EA5E9]/10 text-[#0284C7]',
  },
  coral: {
    icon: AlertTriangle,
    topAccent: 'border-t-[#F43F5E]',
    badgeBg: 'bg-[#F43F5E]/10 text-[#F43F5E]',
    iconBg: 'bg-[#F43F5E]/10 text-[#F43F5E]',
    metricColor: 'text-[#F43F5E]',
    tagBg: 'bg-[#F43F5E]/10 text-[#E11D48]',
  },
  navy: {
    icon: PhoneCall,
    topAccent: 'border-t-[#0F172A]',
    badgeBg: 'bg-[#0F172A]/10 text-[#0F172A]',
    iconBg: 'bg-[#0F172A]/10 text-[#0F172A]',
    metricColor: 'text-[#0F172A]',
    tagBg: 'bg-slate-100 text-[#0F172A]',
  },
};

interface Tab1ProblemVocProps {
  presentationMode?: boolean;
}

export function Tab1ProblemVoc({
  presentationMode = false,
}: Tab1ProblemVocProps) {
  const [selectedReasonRank, setSelectedReasonRank] = useState<number | null>(
    null
  );
  const [selectedBenefitId, setSelectedBenefitId] = useState<string>('tier-10');
  const [isPipelineOpen, setIsPipelineOpen] = useState<boolean>(false);

  const activeReason =
    FIRECRAWL_DROPOFF_REASONS.find((r) => r.rank === selectedReasonRank) ??
    FIRECRAWL_DROPOFF_REASONS[0];

  const activeBenefit =
    KAGGLE_CASHBACK_BENEFITS.find((b) => b.id === selectedBenefitId) ??
    KAGGLE_CASHBACK_BENEFITS[1];

  return (
    <div className="space-y-6">
      {/* 발표 모드 전용: 오프닝 훅 풀폭 히어로 배너 */}
      {presentationMode && (
        <section
          aria-label="발표 오프닝 훅"
          className="rounded-2xl border border-[#0052A4]/30 bg-[#0F172A] p-6 text-white shadow-md sm:p-8"
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0052A4] px-3 py-1 text-xs font-bold text-white">
              <Sparkles className="h-3.5 w-3.5 text-[#38BDF8]" />
              {PRESENTATION_HERO_HOOK.eyebrow}
            </span>
          </div>
          <h2 className="mt-4 text-2xl leading-snug font-extrabold tracking-tight text-white sm:text-3xl lg:text-4xl">
            “{PRESENTATION_HERO_HOOK.mainCopy}”
          </h2>
          <p className="mt-3 max-w-4xl text-sm leading-relaxed text-slate-300 sm:text-lg">
            {PRESENTATION_HERO_HOOK.subCopy}
          </p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            {PRESENTATION_HERO_HOOK.highlightPills.map((pill) => (
              <span
                key={pill}
                className="rounded-xl border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-bold text-[#38BDF8] sm:text-sm"
              >
                {pill}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* 1. 상단 핵심 요약 카드 3개 (Bento Grid) */}
      <section aria-labelledby="bento-summary-heading">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2
              id="bento-summary-heading"
              className={`font-bold text-[#0F172A] ${
                presentationMode ? 'text-xl sm:text-2xl' : 'text-base sm:text-lg'
              }`}
            >
              핵심 문제 정의 (Problem Statement)
            </h2>
            <p className="text-xs text-slate-500 sm:text-sm">
              정책 전환기 이탈 리스크, 20대 1인 가구 UX 병목, 123 고객센터 행정
              전이 구조를 데이터로 진단합니다.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setIsPipelineOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#0052A4]/30 bg-[#0052A4]/5 px-3 py-1.5 text-xs font-bold text-[#0052A4] transition-colors hover:bg-[#0052A4] hover:text-white cursor-pointer"
            >
              <Database className="h-3.5 w-3.5" />
              <span>데이터 수집 &amp; AI 구조화 근거 보기</span>
            </button>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-600">
              <span className="h-2 w-2 rounded-full bg-[#10B981]" />
              Tab 1 · 문제 정의 &amp; VOC 근거
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 lg:gap-5">
          {TAB1_SUMMARY_CARDS.map((card) => {
            const style = SUMMARY_CARD_STYLES[card.tone];
            const Icon = style.icon;
            const isAdminCard = card.id === 'admin-waste-123';

            return (
              <article
                key={card.id}
                className={`flex flex-col justify-between rounded-2xl border border-slate-200/90 border-t-4 ${style.topAccent} bg-white p-5 shadow-xs transition-shadow hover:shadow-md`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center rounded-lg px-2.5 py-1 text-xs font-bold ${style.badgeBg}`}
                    >
                      {card.badge}
                    </span>
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-xl ${style.iconBg}`}
                    >
                      <Icon className="h-4.5 w-4.5" />
                    </div>
                  </div>

                  <h3 className="mt-3.5 text-base font-bold leading-snug text-[#0F172A]">
                    {card.title}
                  </h3>

                  <div className="mt-2.5 flex items-baseline gap-2">
                    <span
                      className={`tabular-nums font-extrabold tracking-tight ${
                        presentationMode ? 'text-3xl sm:text-4xl' : 'text-2xl'
                      } ${style.metricColor}`}
                    >
                      {card.headlineMetric}
                    </span>
                    <span className="text-xs font-medium text-slate-500">
                      {card.headlineSubtext}
                    </span>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-slate-600">
                    {card.description}
                  </p>
                </div>

                <div className="mt-4 border-t border-slate-100 pt-3">
                  {isAdminCard ? (
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold text-[#0F172A]">
                      <span className="rounded-md bg-slate-100 px-2 py-1">
                        온라인 약관 이탈
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-[#F43F5E]" />
                      <span className="rounded-md bg-[#F43F5E]/10 px-2 py-1 text-[#E11D48]">
                        123 단순 문의 폭주
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                      <span className="rounded-md bg-[#0F172A] px-2 py-1 text-white">
                        행정 비용 낭비
                      </span>
                    </div>
                  ) : (
                    <span
                      className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold ${style.tagBg}`}
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      {card.impactTag}
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 2. 중단 2-Column: 좌측 Firecrawl VOC 분석 / 우측 Kaggle 1인 가구 인사이트 */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* 좌측: Firecrawl 비정형 VOC 분석 차트 & 대표 말풍선 */}
        <div className="flex min-w-0 flex-col rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs sm:p-6 xl:col-span-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-md bg-[#0052A4]/10 px-2 py-0.5 text-xs font-bold text-[#0052A4]">
                  <Database className="h-3.5 w-3.5" />
                  Firecrawl 비정형 VOC 분석
                </span>
                <span className="tabular-nums text-xs font-semibold text-slate-500">
                  N={FIRECRAWL_VOC_META.totalCrawled}건
                </span>
              </div>
              <h3 className="mt-2 text-lg font-bold text-[#0F172A]">
                자취생 신청 포기 원인 Top 4
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                {FIRECRAWL_VOC_META.sourcesLabel} ·{' '}
                {FIRECRAWL_VOC_META.analysisScope}
              </p>
            </div>

            <div className="rounded-xl border border-[#0052A4]/20 bg-[#0052A4]/5 px-3 py-2 text-right">
              <div className="text-[11px] font-medium text-slate-500">
                Top 2 원인 비중
              </div>
              <div className="tabular-nums text-lg font-extrabold text-[#0052A4]">
                {FIRECRAWL_VOC_META.top2CombinedShare}%
              </div>
            </div>
          </div>

          {/* 가로 막대 차트 */}
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={FIRECRAWL_DROPOFF_REASONS}
                layout="vertical"
                margin={{ top: 6, right: 64, left: 4, bottom: 6 }}
                barCategoryGap={14}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  horizontal={false}
                  stroke="#E2E8F0"
                />
                <XAxis
                  type="number"
                  domain={[0, 50]}
                  tickFormatter={(val) => `${val}%`}
                  tick={{ fill: '#64748B', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="shortLabel"
                  width={presentationMode ? 156 : 136}
                  tick={{
                    fill: '#0F172A',
                    fontSize: presentationMode ? 13 : 11,
                    fontWeight: 600,
                  }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: '#F1F5F9' }}
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const item = payload[0]
                      .payload as (typeof FIRECRAWL_DROPOFF_REASONS)[number];
                    return (
                      <div className="max-w-xs rounded-xl border border-slate-200 bg-white p-3 shadow-lg">
                        <div className="text-xs font-bold text-[#0052A4]">
                          {item.rank}위 · {item.fullLabel}
                        </div>
                        <div className="mt-1 tabular-nums text-sm font-extrabold text-[#0F172A]">
                          {item.percentage}% ({item.count}건 /{' '}
                          {FIRECRAWL_VOC_META.totalCrawled}건)
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                          {item.insight}
                        </p>
                      </div>
                    );
                  }}
                />
                <Bar
                  dataKey="percentage"
                  radius={[0, 8, 8, 0]}
                  barSize={26}
                  onClick={(entry) => {
                    const rank = entry?.rank as number | undefined;
                    if (!rank) return;
                    setSelectedReasonRank((prev) =>
                      prev === rank ? null : rank
                    );
                  }}
                  className="cursor-pointer"
                >
                  {FIRECRAWL_DROPOFF_REASONS.map((entry) => {
                    const isDimmed =
                      selectedReasonRank !== null &&
                      selectedReasonRank !== entry.rank;
                    return (
                      <Cell
                        key={entry.rank}
                        fill={entry.color}
                        fillOpacity={isDimmed ? 0.35 : 1}
                      />
                    );
                  })}
                  <LabelList
                    dataKey="percentage"
                    position="right"
                    content={(props) => {
                      const { x, y, width, height, index } = props;
                      if (
                        typeof x !== 'number' ||
                        typeof y !== 'number' ||
                        typeof width !== 'number' ||
                        typeof height !== 'number' ||
                        typeof index !== 'number'
                      ) {
                        return null;
                      }
                      const row = FIRECRAWL_DROPOFF_REASONS[index];
                      return (
                        <text
                          x={x + width + 8}
                          y={y + height / 2 + 4}
                          fill="#0F172A"
                          fontSize={12}
                          fontWeight={700}
                        >
                          {`${row.percentage}% (${row.count}건)`}
                        </text>
                      );
                    }}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* 선택된 원인 상세 인사이트 바 */}
          <div className="mt-2 flex items-start gap-2.5 rounded-xl border border-slate-200/80 bg-[#F8FAFC] px-3.5 py-2.5">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0052A4]" />
            <div className="text-xs leading-relaxed text-slate-600">
              <span className="font-bold text-[#0F172A]">
                {activeReason.rank}위 · {activeReason.fullLabel}:
              </span>{' '}
              {activeReason.insight}
              <span className="ml-1.5 text-[11px] text-slate-400">
                (막대 클릭 시 관련 VOC 강조)
              </span>
            </div>
          </div>

          {/* 실제 수집된 대표 VOC 말풍선 카드 3개 */}
          <div className="mt-5">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-sm font-bold text-[#0F172A]">
                <MessageSquareQuote className="h-4 w-4 text-[#0052A4]" />
                <span>실제 수집 대표 VOC 말풍선</span>
              </div>
              {selectedReasonRank !== null && (
                <button
                  type="button"
                  onClick={() => setSelectedReasonRank(null)}
                  className="text-xs font-semibold text-[#0052A4] hover:underline cursor-pointer"
                >
                  필터 초기화
                </button>
              )}
            </div>

            <div className="space-y-3">
              {FIRECRAWL_VOC_QUOTES.map((voc) => {
                const isHighlighted =
                  selectedReasonRank === null ||
                  selectedReasonRank === voc.relatedReasonRank ||
                  (selectedReasonRank === 4 && voc.relatedReasonRank === 3);

                return (
                  <div
                    key={voc.id}
                    className={`relative rounded-2xl rounded-tl-sm border p-3.5 transition-all ${
                      isHighlighted
                        ? 'border-slate-200 bg-[#F8FAFC] opacity-100'
                        : 'border-slate-100 bg-slate-50/50 opacity-45'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-md bg-[#0052A4] px-2 py-0.5 text-[11px] font-bold text-white">
                          {voc.category}
                        </span>
                        <span className="rounded-md bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600 ring-1 ring-slate-200">
                          {voc.source} · {voc.persona}
                        </span>
                      </div>
                      <span className="rounded-md bg-[#F43F5E]/10 px-2 py-0.5 text-[11px] font-semibold text-[#E11D48]">
                        {voc.painPointTag}
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed font-medium text-[#0F172A] sm:text-[13px]">
                      {voc.quote}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* 우측: Kaggle 전력 데이터 기반 1인 가구 인사이트 */}
        <div className="flex min-w-0 flex-col rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs sm:p-6 xl:col-span-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-md bg-[#0EA5E9]/10 px-2 py-0.5 text-xs font-bold text-[#0284C7]">
                  <Activity className="h-3.5 w-3.5" />
                  Kaggle 전력 데이터 기반 인사이트
                </span>
              </div>
              <h3 className="mt-2 text-lg font-bold text-[#0F172A]">
                {KAGGLE_POWER_META.segmentTitle}
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                {KAGGLE_POWER_META.datasetName} · 동절기 핵심 소비 구간 분석
              </p>
            </div>

            <div className="rounded-xl border border-[#0EA5E9]/25 bg-[#0EA5E9]/5 px-3 py-2 text-right">
              <div className="text-[11px] font-medium text-slate-500">
                동절기 월 사용 구간
              </div>
              <div className="tabular-nums text-lg font-extrabold text-[#0052A4]">
                {KAGGLE_POWER_META.winterBandMinKwh}~
                {KAGGLE_POWER_META.winterBandMaxKwh} kWh
              </div>
            </div>
          </div>

          {/* Kaggle 핵심 지표 3단 Strip */}
          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-3">
              <div className="text-[11px] font-medium text-slate-500">
                동절기(11~2월) 평균
              </div>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="tabular-nums text-lg font-extrabold text-[#0F172A]">
                  {KAGGLE_POWER_META.winterAverageKwh} kWh
                </span>
                <span className="tabular-nums inline-flex items-center text-[11px] font-bold text-[#F43F5E]">
                  <TrendingUp className="mr-0.5 h-3 w-3" />+
                  {KAGGLE_POWER_META.winterIncreaseRatePercent}%
                </span>
              </div>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-3">
              <div className="text-[11px] font-medium text-slate-500">
                비동절기 평균 대비
              </div>
              <div className="mt-1 tabular-nums text-lg font-extrabold text-[#0052A4]">
                +{KAGGLE_POWER_META.winterAverageKwh - KAGGLE_POWER_META.nonWinterAverageKwh}{' '}
                kWh/월
              </div>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-3">
              <div className="text-[11px] font-medium text-slate-500">
                주간 피크 시간대
              </div>
              <div className="mt-1 text-xs font-bold leading-snug text-[#0F172A]">
                {KAGGLE_POWER_META.peakHoursLabel}
              </div>
            </div>
          </div>

          {/* 월별 소비 패턴 + 180~240kWh 동절기 음영 차트 */}
          <div className="mt-4">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-slate-600">
                월별 1인 가구 소비량 vs 10% 절감 목표 (kWh)
              </span>
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5 text-slate-600">
                  <span className="h-2.5 w-2.5 rounded-xs bg-[#0052A4]" />
                  기존 소비 패턴
                </span>
                <span className="inline-flex items-center gap-1.5 text-slate-600">
                  <span className="h-0.5 w-3.5 border-t-2 border-dashed border-[#10B981]" />
                  10% 절감 목표
                </span>
              </div>
            </div>

            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={KAGGLE_MONTHLY_PROFILE}
                  margin={{ top: 10, right: 16, left: -12, bottom: 0 }}
                >
                  <defs>
                    <linearGradient
                      id="kepcoBlueFill"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="5%" stopColor="#0052A4" stopOpacity={0.22} />
                      <stop
                        offset="95%"
                        stopColor="#0EA5E9"
                        stopOpacity={0.02}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#E2E8F0"
                  />
                  <ReferenceArea
                    y1={KAGGLE_POWER_META.winterBandMinKwh}
                    y2={KAGGLE_POWER_META.winterBandMaxKwh}
                    fill="#0EA5E9"
                    fillOpacity={0.09}
                    strokeOpacity={0.2}
                    label={{
                      value: '동절기 핵심 구간 (180~240 kWh)',
                      position: 'insideTopRight',
                      fill: '#0284C7',
                      fontSize: 11,
                      fontWeight: 700,
                    }}
                  />
                  <XAxis
                    dataKey="month"
                    tick={{ fill: '#475569', fontSize: 12, fontWeight: 600 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[120, 260]}
                    tick={{ fill: '#64748B', fontSize: 11 }}
                    tickFormatter={(v) => `${v}`}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    content={({ active, payload, label }) => {
                      if (!active || !payload?.length) return null;
                      const pt = payload[0]
                        .payload as (typeof KAGGLE_MONTHLY_PROFILE)[number];
                      const diff = pt.baselineKwh - pt.targetSavedKwh;
                      return (
                        <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-lg">
                          <div className="flex items-center justify-between gap-3">
                            <span className="text-xs font-bold text-[#0F172A]">
                              {label} 1인 가구 소비량
                            </span>
                            {pt.isWinterPeak && (
                              <span className="rounded bg-[#0EA5E9]/10 px-1.5 py-0.5 text-[10px] font-bold text-[#0284C7]">
                                동절기 구간
                              </span>
                            )}
                          </div>
                          <div className="mt-1.5 space-y-1 text-xs">
                            <div className="flex justify-between gap-4">
                              <span className="text-slate-500">기준 사용량</span>
                              <span className="tabular-nums font-bold text-[#0052A4]">
                                {pt.baselineKwh} kWh
                              </span>
                            </div>
                            <div className="flex justify-between gap-4">
                              <span className="text-slate-500">
                                10% 절감 목표
                              </span>
                              <span className="tabular-nums font-bold text-[#10B981]">
                                {pt.targetSavedKwh} kWh (-{diff} kWh)
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="baselineKwh"
                    stroke="#0052A4"
                    strokeWidth={2.5}
                    fill="url(#kepcoBlueFill)"
                    dot={{ r: 3.5, fill: '#0052A4', strokeWidth: 0 }}
                    activeDot={{ r: 5, fill: '#0EA5E9' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="targetSavedKwh"
                    stroke="#10B981"
                    strokeWidth={2.25}
                    strokeDasharray="5 4"
                    dot={false}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 캐시백 달성 시 체감 혜택 요약 카드 */}
          <div className="mt-5 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4.5 w-4.5 text-[#10B981]" />
                <h4 className="text-sm font-bold text-[#0F172A]">
                  캐시백 달성 시 체감 혜택 요약 (월 220 kWh 기준)
                </h4>
              </div>

              {/* 절감률 티어 선택 */}
              <div className="inline-flex rounded-xl border border-slate-200 bg-white p-0.5">
                {KAGGLE_CASHBACK_BENEFITS.map((tier) => {
                  const isSelected = tier.id === selectedBenefitId;
                  return (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => setSelectedBenefitId(tier.id)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#0052A4] text-white'
                          : 'text-slate-600 hover:text-[#0F172A]'
                      }`}
                    >
                      {tier.savingRatePercent}% 절감
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <div className="rounded-xl border border-slate-200/80 bg-white p-3">
                <div className="text-[11px] font-medium text-slate-500">
                  절감 전력량
                </div>
                <div className="mt-1 tabular-nums text-base font-extrabold text-[#0F172A]">
                  -{activeBenefit.savedKwh} kWh
                </div>
                <div className="mt-0.5 text-[11px] text-slate-400">
                  {activeBenefit.baseUsageKwh} →{' '}
                  {activeBenefit.baseUsageKwh - activeBenefit.savedKwh} kWh
                </div>
              </div>

              <div className="rounded-xl border border-slate-200/80 bg-white p-3">
                <div className="text-[11px] font-medium text-slate-500">
                  캐시백 환급액
                </div>
                <div className="mt-1 tabular-nums text-base font-extrabold text-[#0052A4]">
                  {activeBenefit.monthlyCashbackWon.toLocaleString()}원
                </div>
                <div className="mt-0.5 tabular-nums text-[11px] text-slate-400">
                  {activeBenefit.unitRateStandard}원/kWh 적용
                </div>
              </div>

              <div className="rounded-xl border border-slate-200/80 bg-white p-3">
                <div className="text-[11px] font-medium text-slate-500">
                  전기요금 절감
                </div>
                <div className="mt-1 tabular-nums text-base font-extrabold text-[#0F172A]">
                  {activeBenefit.billReductionWon.toLocaleString()}원
                </div>
                <div className="mt-0.5 text-[11px] text-slate-400">
                  사용량 감소분
                </div>
              </div>

              <div className="rounded-xl border border-[#10B981]/30 bg-[#10B981]/10 p-3">
                <div className="text-[11px] font-bold text-[#047857]">
                  월 총 체감 혜택
                </div>
                <div className="mt-1 tabular-nums text-base font-extrabold text-[#047857]">
                  {activeBenefit.totalMonthlyBenefitWon.toLocaleString()}원
                </div>
                <div className="mt-0.5 text-[11px] font-medium text-[#059669]">
                  동절기 3개월 약{' '}
                  {(activeBenefit.totalMonthlyBenefitWon * 3).toLocaleString()}원
                </div>
              </div>
            </div>

            <div className="mt-3 rounded-xl border border-[#0052A4]/15 bg-white px-3.5 py-2.5 text-xs leading-relaxed text-slate-600">
              <span className="font-bold text-[#0052A4]">
                2026.12 정책 전환 시사점:
              </span>{' '}
              하반기 한시 확대(최대{' '}
              <span className="tabular-nums font-bold text-[#0F172A]">
                {activeBenefit.unitRateExpanded2026H2}원/kWh
              </span>
              ) 종료 후 기본 단가로 회귀하더라도, 자취생에게{' '}
              <span className="font-semibold text-[#0F172A]">
                ‘신청 즉시 확인 가능한 총 체감 절감액(캐시백+요금)’
              </span>
              을 직관적으로 제시하면 동절기 참여 이탈을 효과적으로 방어할 수
              있습니다.
            </div>
          </div>
        </div>
      </section>

      <DataPipelineModal
        isOpen={isPipelineOpen}
        onClose={() => setIsPipelineOpen(false)}
      />
    </div>
  );
}
