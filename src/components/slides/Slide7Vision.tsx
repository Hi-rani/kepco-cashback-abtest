import {
  MessageCircle,
  ShieldAlert,
  Building2,
  ArrowRight,
  CheckCircle2,
  Zap,
} from 'lucide-react';
import {
  EXPANSION_ROADMAP_PHASES,
  PRESENTATION_CONFIG,
  type ExpansionPhaseItem,
} from '../../data/analysisData';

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

export function Slide7Vision() {
  return (
    <div className="flex h-full min-h-0 flex-col justify-between gap-5">
      {/* 상단 헤드라인 */}
      <div className="shrink-0">
        <span className="inline-flex items-center rounded-md bg-[#10B981]/15 px-2.5 py-0.5 text-xs font-extrabold text-[#047857]">
          SLIDE 7 · 실용성 및 한전 전사 수평적 확장 로드맵
        </span>
        <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-[#0F172A] lg:text-3xl">
          경량 웹뷰 즉시 결합에서 전력 사업 전반의 AI 자가진단 표준으로
        </h2>
      </div>

      {/* 중앙 3단계 확장 카드 */}
      <div className="grid min-h-0 flex-1 grid-cols-3 gap-5">
        {EXPANSION_ROADMAP_PHASES.map((item, idx) => {
          const style = PHASE_STYLES[item.tone];
          const Icon = style.icon;
          return (
            <article
              key={item.phase}
              className={`relative flex flex-col justify-between rounded-2xl border border-slate-200 border-t-4 ${style.borderTop} bg-white p-6 shadow-xs`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-lg px-3 py-1 text-xs font-extrabold ${style.badgeBg}`}
                    >
                      {item.phase}
                    </span>
                    <span className="text-xs font-bold text-slate-500">
                      {item.horizonBadge}
                    </span>
                  </div>
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl ${style.iconBg}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                </div>

                <h3 className="mt-5 text-xl font-extrabold leading-snug text-[#0F172A]">
                  {item.title}
                </h3>
                <div className="mt-1.5 text-sm font-bold text-[#0052A4]">
                  {item.subtitle}
                </div>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  {item.description}
                </p>
              </div>

              <div className="space-y-3 border-t border-slate-100 pt-4">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>연계 채널</span>
                  <span className="font-bold text-[#0F172A]">
                    {item.targetChannel}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-extrabold ${style.pillBg}`}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {item.coreBenefit}
                  </span>
                  {idx < EXPANSION_ROADMAP_PHASES.length - 1 && (
                    <ArrowRight className="h-5 w-5 text-slate-300" />
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* 하단 클로징 배너 */}
      <div className="flex shrink-0 items-center justify-between rounded-2xl bg-[#0F172A] px-7 py-5 text-white shadow-md">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0052A4] text-white">
            <Zap className="h-6 w-6" />
          </div>
          <div>
            <div className="text-xs font-bold text-[#38BDF8]">
              청년층 체감 혜택 강화 × 한전 행정 자원 최적화
            </div>
            <div className="text-lg font-extrabold text-white">
              경청해 주셔서 감사합니다 · Q&amp;A
            </div>
          </div>
        </div>
        <div className="text-right">
          <div className="text-xs text-slate-400">
            {PRESENTATION_CONFIG.projectTitle}
          </div>
          <div className="text-sm font-extrabold text-[#38BDF8]">
            발표자: {PRESENTATION_CONFIG.presenterName}
          </div>
        </div>
      </div>
    </div>
  );
}
