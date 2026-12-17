import { useState } from 'react';
import {
  CalendarClock,
  AlertTriangle,
  PhoneCall,
  Database,
  MessageSquareQuote,
  ArrowRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Cell,
  LabelList,
} from 'recharts';
import {
  FIRECRAWL_DROPOFF_REASONS,
  FIRECRAWL_VOC_META,
  FIRECRAWL_VOC_QUOTES,
  TAB1_SUMMARY_CARDS,
} from '../../data/analysisData';
import { DataPipelineModal } from '../DataPipelineModal';

const CARD_ICONS = [CalendarClock, AlertTriangle, PhoneCall] as const;
const CARD_ACCENTS = [
  { border: 'border-l-[#0052A4]', badge: 'bg-[#0052A4]/10 text-[#0052A4]' },
  { border: 'border-l-[#F43F5E]', badge: 'bg-[#F43F5E]/10 text-[#E11D48]' },
  { border: 'border-l-[#0F172A]', badge: 'bg-[#0F172A]/10 text-[#0F172A]' },
];

export function Slide2ProblemVoc() {
  const [activeRank, setActiveRank] = useState<number>(1);
  const [isPipelineOpen, setIsPipelineOpen] = useState<boolean>(false);

  const selectedReason =
    FIRECRAWL_DROPOFF_REASONS.find((r) => r.rank === activeRank) ??
    FIRECRAWL_DROPOFF_REASONS[0];

  const matchedQuote =
    FIRECRAWL_VOC_QUOTES.find((q) => q.relatedReasonRank === activeRank) ??
    FIRECRAWL_VOC_QUOTES[2];

  return (
    <div className="flex h-full min-h-0 flex-col gap-4">
      {/* 상단 헤드라인 */}
      <div className="flex shrink-0 items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center rounded-md bg-[#F43F5E]/10 px-2.5 py-0.5 text-xs font-extrabold text-[#E11D48]">
            SLIDE 2 · 핵심 문제 정의 &amp; VOC 실증
          </span>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-[#0F172A] lg:text-3xl">
            “자취방 관리비 속 숨은 환급금, 왜 20대는 신청 창에서 이탈할까?”
          </h2>
        </div>
        <button
          type="button"
          onClick={() => setIsPipelineOpen(true)}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#0052A4]/30 bg-white px-3.5 py-2 text-xs font-bold text-[#0052A4] shadow-xs transition-colors hover:bg-[#0052A4] hover:text-white cursor-pointer"
        >
          <Database className="h-4 w-4" />
          <span>데이터 수집·AI 구조화 근거 보기</span>
        </button>
      </div>

      {/* 본문 2열 (무스크롤 풀스크린 비율) */}
      <div className="grid min-h-0 flex-1 grid-cols-12 gap-5">
        {/* 좌측: 3대 문제 정의 카드 */}
        <div className="col-span-5 flex min-h-0 flex-col justify-between gap-3">
          {TAB1_SUMMARY_CARDS.map((card, idx) => {
            const Icon = CARD_ICONS[idx] ?? AlertTriangle;
            const style = CARD_ACCENTS[idx] ?? CARD_ACCENTS[0];
            return (
              <article
                key={card.id}
                className={`flex flex-1 flex-col justify-center rounded-2xl border border-slate-200 border-l-4 ${style.border} bg-white p-4 shadow-xs`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-0.5 text-xs font-extrabold ${style.badge}`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {card.badge}
                  </span>
                  <span className="tabular-nums text-sm font-extrabold text-[#0F172A]">
                    {card.headlineMetric}
                  </span>
                </div>
                <h3 className="mt-2 text-base font-extrabold text-[#0F172A]">
                  {card.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {card.description}
                </p>
              </article>
            );
          })}

          <div className="flex shrink-0 items-center justify-between rounded-xl bg-[#0F172A] px-4 py-2.5 text-xs font-bold text-white">
            <span>온라인 약관 이탈</span>
            <ArrowRight className="h-4 w-4 text-[#F43F5E]" />
            <span className="text-[#FB7185]">123 단순 문의 폭주</span>
            <ArrowRight className="h-4 w-4 text-[#38BDF8]" />
            <span className="text-[#34D399]">지사 행정 자원 낭비</span>
          </div>
        </div>

        {/* 우측: Firecrawl VOC 이탈 원인 차트 + 클릭/호버 말풍선 팝업 */}
        <div className="col-span-7 flex min-h-0 flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-[#0052A4]/10 px-2 py-0.5 text-xs font-bold text-[#0052A4]">
                  Firecrawl N={FIRECRAWL_VOC_META.totalCrawled}건
                </span>
                <span className="text-xs text-slate-500">
                  막대를 클릭하거나 마우스를 올려 실제 자취생 VOC를 확인하세요
                </span>
              </div>
              <h3 className="mt-1 text-lg font-extrabold text-[#0F172A]">
                자취생 신청 포기 원인 Top 4
              </h3>
            </div>
            <div className="rounded-xl bg-[#0052A4]/5 px-3.5 py-2 text-right">
              <div className="text-[11px] font-semibold text-slate-500">Top 2 합계</div>
              <div className="tabular-nums text-xl font-extrabold text-[#0052A4]">
                {FIRECRAWL_VOC_META.top2CombinedShare}%
              </div>
            </div>
          </div>

          {/* 가로 막대 차트 */}
          <div className="min-h-0 flex-1 py-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={FIRECRAWL_DROPOFF_REASONS}
                layout="vertical"
                margin={{ top: 6, right: 74, left: 4, bottom: 6 }}
                barCategoryGap={12}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  horizontal={false}
                  stroke="#E2E8F0"
                />
                <XAxis
                  type="number"
                  domain={[0, 50]}
                  tickFormatter={(v) => `${v}%`}
                  tick={{ fill: '#64748B', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="shortLabel"
                  width={165}
                  tick={{ fill: '#0F172A', fontSize: 13, fontWeight: 700 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Bar
                  dataKey="percentage"
                  radius={[0, 8, 8, 0]}
                  barSize={28}
                  className="cursor-pointer"
                  onMouseEnter={(entry) => {
                    if (entry?.rank) setActiveRank(entry.rank as number);
                  }}
                  onClick={(entry) => {
                    if (entry?.rank) setActiveRank(entry.rank as number);
                  }}
                >
                  {FIRECRAWL_DROPOFF_REASONS.map((entry) => (
                    <Cell
                      key={entry.rank}
                      fill={entry.color}
                      fillOpacity={entry.rank === activeRank ? 1 : 0.35}
                    />
                  ))}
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
                          y={y + height / 2 + 5}
                          fill="#0F172A"
                          fontSize={13}
                          fontWeight={800}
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

          {/* 인터랙티브 실제 자취생 불만 말풍선 팝업 카드 */}
          <div className="shrink-0 rounded-2xl border-2 border-[#0052A4]/30 bg-[#F8FAFC] p-4 transition-all">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <MessageSquareQuote className="h-4 w-4 text-[#0052A4]" />
                <span className="rounded-md bg-[#0052A4] px-2.5 py-0.5 text-xs font-bold text-white">
                  {selectedReason.rank}위 · {selectedReason.fullLabel} (
                  {selectedReason.percentage}%)
                </span>
                <span className="rounded-md bg-white px-2 py-0.5 text-xs font-semibold text-slate-600 ring-1 ring-slate-200">
                  {matchedQuote.source} · {matchedQuote.persona}
                </span>
              </div>
              <span className="rounded-md bg-[#F43F5E]/10 px-2 py-0.5 text-xs font-bold text-[#E11D48]">
                {matchedQuote.painPointTag}
              </span>
            </div>
            <p className="mt-2 text-sm leading-relaxed font-bold text-[#0F172A]">
              {matchedQuote.quote}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              분석 요약: {selectedReason.insight}
            </p>
          </div>
        </div>
      </div>

      <DataPipelineModal
        isOpen={isPipelineOpen}
        onClose={() => setIsPipelineOpen(false)}
      />
    </div>
  );
}
